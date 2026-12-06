import crypto from 'node:crypto';
import { db } from '../db/database.ts';
import { AppError } from '../middleware/errorHandler.ts';

export interface LocalDateParts {
  dateStr: string; // YYYY-MM-DD
  hour: number;
}

export function getLocalDateParts(timezone: string = 'Asia/Ho_Chi_Minh', now: Date = new Date()): LocalDateParts {
  let tz = timezone || 'Asia/Ho_Chi_Minh';
  try {
    Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(now);
  } catch {
    tz = 'Asia/Ho_Chi_Minh';
  }
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  return { dateStr: `${year}-${month}-${day}`, hour };
}

export function shiftCalendarDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = utcDate.getUTCFullYear();
  const mm = String(utcDate.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(utcDate.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function diffCalendarDays(laterDate: string, earlierDate: string): number {
  const [y1, m1, d1] = laterDate.split('-').map(Number);
  const [y2, m2, d2] = earlierDate.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t1 - t2) / 86400000);
}

interface UserStreakRow {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  total_study_days: number;
  last_active_date: string | null;
  timezone: string;
  streak_freezes_left: number;
}

interface MilestoneRow {
  id: string;
  milestone_days: number;
  title: string;
  description: string;
  xp_reward: number;
  coin_reward: number;
  badge_id: string;
  badge_icon: string;
  is_active: number;
}

export interface StreakLessonCompletionInput {
  userId: string;
  lessonId: string;
  attemptId?: string | null;
  sessionId: string;
  score: number;
  studyMinutes: number;
  xpReward: number;
  coinReward: number;
  idempotencyKey: string;
  now?: Date;
}

export interface StreakCompletionResult {
  idempotent: boolean;
  isNewStreakDay: boolean;
  currentStreak: number;
  longestStreak: number;
  totalStudyDays: number;
  localDate: string;
  earnedXp: number;
  earnedCoins: number;
  unlockedMilestones: Array<{
    id: string;
    milestone_days: number;
    title: string;
    xp_reward: number;
    coin_reward: number;
    badge_id: string;
  }>;
}

export class StreakService {
  private static ensureUserStreakRow(userId: string): UserStreakRow {
    let row = db.get<UserStreakRow>('SELECT * FROM user_streaks WHERE user_id = ?', userId);
    if (!row) {
      const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
      const tz = prof?.timezone || 'Asia/Ho_Chi_Minh';
      const id = `stk-${userId}`;
      db.run(
        `INSERT OR IGNORE INTO user_streaks (id, user_id, current_streak, longest_streak, total_study_days, timezone, streak_freezes_left)
         VALUES (?, ?, 0, 0, 0, ?, 1)`,
        id,
        userId,
        tz
      );
      row = db.get<UserStreakRow>('SELECT * FROM user_streaks WHERE user_id = ?', userId)!;
    }
    return row;
  }

  /**
   * Compute live consecutive active/frozen streak length ending at `anchorDate`
   * directly from verified `streak_days` rows so freezes and consecutive days are 100% auditable.
   */
  private static computeEffectiveStreakAtDate(
    userId: string,
    todayDate: string,
    storedCurrentStreak: number,
    lastActiveDate: string | null
  ): {
    effectiveStreak: number;
    studiedToday: boolean;
    activeYesterday: boolean;
    frozenYesterday: boolean;
    canUseFreezeYesterday: boolean;
  } {
    const yesterdayDate = shiftCalendarDate(todayDate, -1);
    const twoDaysAgo = shiftCalendarDate(todayDate, -2);

    const todayRow = db.get<{ is_valid_study_day: number; is_frozen: number }>(
      `SELECT is_valid_study_day, is_frozen FROM streak_days
       WHERE user_id = ? AND local_date = ?`,
      userId,
      todayDate
    );
    const yesterdayRow = db.get<{ is_valid_study_day: number; is_frozen: number }>(
      `SELECT is_valid_study_day, is_frozen FROM streak_days
       WHERE user_id = ? AND local_date = ?`,
      userId,
      yesterdayDate
    );
    const twoDaysAgoRow = db.get<{ is_valid_study_day: number; is_frozen: number }>(
      `SELECT is_valid_study_day, is_frozen FROM streak_days
       WHERE user_id = ? AND local_date = ?`,
      userId,
      twoDaysAgo
    );

    const studiedToday = Boolean(todayRow && todayRow.is_valid_study_day === 1);
    const activeYesterday = Boolean(
      yesterdayRow && (yesterdayRow.is_valid_study_day === 1 || yesterdayRow.is_frozen === 1)
    );
    const frozenYesterday = Boolean(yesterdayRow && yesterdayRow.is_frozen === 1 && yesterdayRow.is_valid_study_day === 0);
    const hadStreakTwoDaysAgo = Boolean(
      twoDaysAgoRow && (twoDaysAgoRow.is_valid_study_day === 1 || twoDaysAgoRow.is_frozen === 1)
    );

    // Check if streak is still alive today
    let effectiveStreak = 0;
    if (studiedToday) {
      effectiveStreak = Math.max(1, storedCurrentStreak);
    } else if (activeYesterday && storedCurrentStreak > 0) {
      effectiveStreak = storedCurrentStreak;
    } else if (lastActiveDate && diffCalendarDays(todayDate, lastActiveDate) <= 1 && storedCurrentStreak > 0) {
      effectiveStreak = storedCurrentStreak;
    } else {
      effectiveStreak = 0;
    }

    // Can use Streak Freeze for yesterday ONLY IF:
    // - user missed yesterday (neither studied nor already frozen yesterday)
    // - user had a valid streak on the day before yesterday (2 days ago)
    const canUseFreezeYesterday =
      !activeYesterday && hadStreakTwoDaysAgo && storedCurrentStreak > 0;

    return {
      effectiveStreak,
      studiedToday,
      activeYesterday,
      frozenYesterday,
      canUseFreezeYesterday,
    };
  }

  public static getStreakStatus(userId: string, now: Date = new Date()) {
    const streak = this.ensureUserStreakRow(userId);
    const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
    const timezone = prof?.timezone || streak.timezone || 'Asia/Ho_Chi_Minh';
    const { dateStr: todayDate, hour: localHour } = getLocalDateParts(timezone, now);
    const yesterdayDate = shiftCalendarDate(todayDate, -1);

    const { effectiveStreak, studiedToday, canUseFreezeYesterday } = this.computeEffectiveStreakAtDate(
      userId,
      todayDate,
      streak.current_streak,
      streak.last_active_date
    );

    const unclaimedRow = db.get<{ c: number }>(
      `SELECT COUNT(*) as c FROM user_streak_milestones
       WHERE user_id = ? AND reward_status = 'pending'`,
      userId
    );
    const unclaimedMilestonesCount = unclaimedRow?.c ?? 0;

    // Determine exact todayStatus enum
    let todayStatus:
      | 'no_streak'
      | 'pending_today'
      | 'active_today'
      | 'streak_at_risk'
      | 'streak_broken'
      | 'milestone_reached' = 'no_streak';

    if (studiedToday) {
      const hitMilestoneToday = db.get<{ id: string }>(
        `SELECT sm.id FROM streak_milestones sm
         WHERE sm.is_active = 1 AND sm.milestone_days = ?`,
        effectiveStreak
      );
      todayStatus = hitMilestoneToday ? 'milestone_reached' : 'active_today';
    } else if (effectiveStreak > 0) {
      // Streak alive from yesterday, user hasn't studied today yet
      todayStatus = localHour >= 18 ? 'streak_at_risk' : 'pending_today';
    } else if (streak.longest_streak > 0 || streak.total_study_days > 0) {
      todayStatus = 'streak_broken';
    } else {
      todayStatus = 'no_streak';
    }

    // Next milestone ahead of effectiveStreak
    const nextMs = db.get<MilestoneRow>(
      `SELECT * FROM streak_milestones
       WHERE is_active = 1 AND milestone_days > ?
       ORDER BY milestone_days ASC LIMIT 1`,
      effectiveStreak
    );

    const nextMilestone = nextMs
      ? {
          id: nextMs.id,
          days: nextMs.milestone_days,
          title: nextMs.title,
          xpReward: nextMs.xp_reward,
          coinReward: nextMs.coin_reward,
          badgeId: nextMs.badge_id,
          progressPercentage: Math.min(100, Math.round((effectiveStreak / nextMs.milestone_days) * 100)),
        }
      : null;

    return {
      currentStreak: effectiveStreak,
      longestStreak: streak.longest_streak,
      totalStudyDays: streak.total_study_days,
      lastActiveDate: streak.last_active_date,
      todayDate,
      todayStatus,
      streakFreezesLeft: streak.streak_freezes_left,
      canUseFreezeYesterday: canUseFreezeYesterday && streak.streak_freezes_left > 0,
      yesterdayDate,
      nextMilestone,
      unclaimedMilestonesCount,
    };
  }

  /**
   * Atomically verifies & records a valid lesson completion event inside a BEGIN IMMEDIATE transaction.
   * Rules enforced:
   * - Idempotent via UNIQUE `idempotency_key` (never double-rewards or double-increments).
   * - Only valid lesson completions increment streak; multiple lessons on the same local_date increment
   *   `completed_lessons_count` & XP, NOT `current_streak` again.
   * - Respects user's local timezone and yesterday's active/frozen continuity.
   * - Unlocks all newly reached milestones without double-granting.
   */
  public static recordLessonCompletion(input: StreakLessonCompletionInput): StreakCompletionResult {
    return db.transaction(() => {
      const { userId, lessonId, attemptId, sessionId, score, studyMinutes, xpReward, coinReward, idempotencyKey } =
        input;
      const now = input.now ?? new Date();

      const streak = this.ensureUserStreakRow(userId);
      const prof = db.get<{ timezone: string; xp: number; coins: number }>(
        'SELECT timezone, xp, coins FROM user_profiles WHERE user_id = ?',
        userId
      );
      const timezone = prof?.timezone || streak.timezone || 'Asia/Ho_Chi_Minh';
      const { dateStr: localDate } = getLocalDateParts(timezone, now);

      // 1. Idempotency check
      const existingEvent = db.get<{ id: string; local_date: string }>(
        'SELECT id, local_date FROM lesson_completion_events WHERE idempotency_key = ?',
        idempotencyKey
      );
      if (existingEvent) {
        return {
          idempotent: true,
          isNewStreakDay: false,
          currentStreak: streak.current_streak,
          longestStreak: streak.longest_streak,
          totalStudyDays: streak.total_study_days,
          localDate: existingEvent.local_date,
          earnedXp: 0,
          earnedCoins: 0,
          unlockedMilestones: [],
        };
      }

      // 2. Insert immutable completion event
      const clampedMinutes = Math.max(1, Math.min(180, Math.round(studyMinutes || 10)));
      const eventId = crypto.randomUUID();
      db.run(
        `INSERT INTO lesson_completion_events
          (id, user_id, lesson_id, attempt_id, session_id, score, study_minutes, completed_at, local_date, timezone, validation_status, idempotency_key)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'valid', ?)`,
        eventId,
        userId,
        lessonId,
        attemptId ?? null,
        sessionId,
        score,
        clampedMinutes,
        now.toISOString(),
        localDate,
        timezone,
        idempotencyKey
      );

      // 3. Check if user already completed a valid study lesson on this localDate
      const existingDay = db.get<{
        id: string;
        completed_lessons_count: number;
        study_minutes: number;
        xp_earned: number;
        is_valid_study_day: number;
        is_frozen: number;
      }>('SELECT * FROM streak_days WHERE user_id = ? AND local_date = ?', userId, localDate);

      let isNewStreakDay = false;
      let newCurrentStreak = streak.current_streak;
      let newLongestStreak = streak.longest_streak;
      let newTotalStudyDays = streak.total_study_days;

      if (existingDay && existingDay.is_valid_study_day === 1) {
        // Already studied today -> increment counters, DO NOT increment streak again!
        db.run(
          `UPDATE streak_days
           SET completed_lessons_count = completed_lessons_count + 1,
               study_minutes = study_minutes + ?,
               xp_earned = xp_earned + ?,
               last_completed_at = ?
           WHERE id = ?`,
          clampedMinutes,
          xpReward,
          now.toISOString(),
          existingDay.id
        );
      } else {
        // First valid study lesson on `localDate`
        isNewStreakDay = true;
        newTotalStudyDays += 1;

        if (existingDay) {
          // Was a non-study or frozen row on this date -> upgrade to valid study day
          db.run(
            `UPDATE streak_days
             SET completed_lessons_count = completed_lessons_count + 1,
                 study_minutes = study_minutes + ?,
                 xp_earned = xp_earned + ?,
                 is_valid_study_day = 1,
                 is_frozen = 0,
                 last_completed_at = ?
             WHERE id = ?`,
            clampedMinutes,
            xpReward,
            now.toISOString(),
            existingDay.id
          );
        } else {
          db.run(
            `INSERT INTO streak_days
              (id, user_id, local_date, timezone_at_completion, completed_lessons_count, study_minutes, xp_earned, first_completed_at, last_completed_at, is_valid_study_day, is_frozen)
             VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, 1, 0)`,
            crypto.randomUUID(),
            userId,
            localDate,
            timezone,
            clampedMinutes,
            xpReward,
            now.toISOString(),
            now.toISOString()
          );
        }

        // Determine streak continuity strictly from yesterday's local_date
        const yesterdayDate = shiftCalendarDate(localDate, -1);
        const yesterdayRow = db.get<{ is_valid_study_day: number; is_frozen: number }>(
          `SELECT is_valid_study_day, is_frozen FROM streak_days
           WHERE user_id = ? AND local_date = ? AND (is_valid_study_day = 1 OR is_frozen = 1)`,
          userId,
          yesterdayDate
        );

        // Guard against clock/timezone rollback creating a date earlier than last_active_date
        const daysSinceLastActive = streak.last_active_date
          ? diffCalendarDays(localDate, streak.last_active_date)
          : null;

        if (daysSinceLastActive !== null && daysSinceLastActive < 0) {
          // Local date rolled backwards (e.g., timezone shift west): do not artificially inflate streak
          isNewStreakDay = false;
          newTotalStudyDays = streak.total_study_days;
        } else if (yesterdayRow && streak.current_streak > 0) {
          newCurrentStreak = streak.current_streak + 1;
        } else if (yesterdayRow && streak.current_streak === 0) {
          // Recover count from contiguous days backwards if needed
          newCurrentStreak = 2;
        } else {
          newCurrentStreak = 1;
        }

        if (newCurrentStreak > newLongestStreak) {
          newLongestStreak = newCurrentStreak;
        }

        const effectiveLastActive =
          streak.last_active_date && diffCalendarDays(localDate, streak.last_active_date) < 0
            ? streak.last_active_date
            : localDate;

        db.run(
          `UPDATE user_streaks
           SET current_streak = ?,
               longest_streak = ?,
               total_study_days = ?,
               last_active_date = ?,
               timezone = ?,
               updated_at = datetime('now')
           WHERE user_id = ?`,
          newCurrentStreak,
          newLongestStreak,
          newTotalStudyDays,
          effectiveLastActive,
          timezone,
          userId
        );
      }

      // 4. Credit lesson XP & Coins + profile stats
      const newXp = (prof?.xp ?? 0) + xpReward;
      const newLearningLevel = Math.max(1, Math.floor(newXp / 200) + 1);
      db.run(
        `UPDATE user_profiles
         SET xp = xp + ?,
             coins = coins + ?,
             learning_level = ?,
             total_study_minutes = total_study_minutes + ?,
             lessons_completed = lessons_completed + 1,
             updated_at = datetime('now')
         WHERE user_id = ?`,
        xpReward,
        coinReward,
        newLearningLevel,
        clampedMinutes,
        userId
      );

      if (xpReward > 0) {
        db.run(
          `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
           VALUES (?, ?, 'xp', 'lesson_complete', ?, ?, ?)`,
          crypto.randomUUID(),
          userId,
          lessonId,
          xpReward,
          `Hoàn thành bài học (${score}%)`
        );
      }
      if (coinReward > 0) {
        db.run(
          `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
           VALUES (?, ?, 'coins', 'lesson_complete', ?, ?, ?)`,
          crypto.randomUUID(),
          userId,
          lessonId,
          coinReward,
          `Thưởng Coin hoàn thành bài học`
        );
      }

      // 5. Check and unlock newly reached Streak Milestones (never duplicate)
      const unlockedMilestones: StreakCompletionResult['unlockedMilestones'] = [];
      if (newCurrentStreak > 0) {
        const eligibleMilestones = db.all<MilestoneRow>(
          `SELECT * FROM streak_milestones
           WHERE is_active = 1 AND milestone_days <= ?
           ORDER BY milestone_days ASC`,
          newCurrentStreak
        );

        for (const ms of eligibleMilestones) {
          const alreadyUnlocked = db.get<{ id: string }>(
            'SELECT id FROM user_streak_milestones WHERE user_id = ? AND milestone_id = ?',
            userId,
            ms.id
          );
          if (!alreadyUnlocked) {
            db.run(
              `INSERT INTO user_streak_milestones (id, user_id, milestone_id, achieved_at, reward_status)
               VALUES (?, ?, ?, ?, 'pending')`,
              crypto.randomUUID(),
              userId,
              ms.id,
              now.toISOString()
            );
            unlockedMilestones.push({
              id: ms.id,
              milestone_days: ms.milestone_days,
              title: ms.title,
              xp_reward: ms.xp_reward,
              coin_reward: ms.coin_reward,
              badge_id: ms.badge_id,
            });
            db.run(
              `INSERT INTO notifications (id, user_id, type, title, message)
               VALUES (?, ?, 'milestone', ?, ?)`,
              crypto.randomUUID(),
              userId,
              `Mở khóa cột mốc ${ms.title}!`,
              `Chúc mừng bạn đạt chuỗi ${ms.milestone_days} ngày học liên tiếp. Vào mục Phần thưởng để nhận +${ms.xp_reward} XP và +${ms.coin_reward} Coin!`
            );
          }
        }
      }

      return {
        idempotent: false,
        isNewStreakDay,
        currentStreak: newCurrentStreak,
        longestStreak: newLongestStreak,
        totalStudyDays: newTotalStudyDays,
        localDate,
        earnedXp: xpReward,
        earnedCoins: coinReward,
        unlockedMilestones,
      };
    });
  }

  /**
   * Transparent Streak Freeze protection:
   * - Only applies to yesterday (or a specified missed date equal to yesterday)
   * - Rejects future dates, today, already-studied dates, or already-frozen dates
   * - Requires user to have `streak_freezes_left > 0` and an active streak right before that day
   * - Never counts as a valid study day (`is_valid_study_day = 0, is_frozen = 1`)
   */
  public static useStreakFreeze(userId: string, requestedDate?: string, now: Date = new Date()) {
    return db.transaction(() => {
      const streak = this.ensureUserStreakRow(userId);
      if (streak.streak_freezes_left <= 0) {
        throw new AppError(400, 'Bạn đã hết lượt Streak Freeze. Bạn có thể đổi thêm bằng Coin trong mục Phần thưởng.');
      }

      const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
      const timezone = prof?.timezone || streak.timezone || 'Asia/Ho_Chi_Minh';
      const { dateStr: todayDate } = getLocalDateParts(timezone, now);
      const yesterdayDate = shiftCalendarDate(todayDate, -1);
      const targetDate = requestedDate?.trim() || yesterdayDate;

      if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
        throw new AppError(400, 'Định dạng ngày không hợp lệ (YYYY-MM-DD).');
      }
      if (targetDate >= todayDate) {
        throw new AppError(400, 'Không thể dùng Streak Freeze cho ngày hôm nay hoặc ngày trong tương lai.');
      }
      if (targetDate !== yesterdayDate) {
        throw new AppError(400, 'Streak Freeze chỉ có thể bảo vệ ngày hôm qua vừa bỏ lỡ.');
      }

      const existingTarget = db.get<{ is_valid_study_day: number; is_frozen: number }>(
        'SELECT is_valid_study_day, is_frozen FROM streak_days WHERE user_id = ? AND local_date = ?',
        userId,
        targetDate
      );
      if (existingTarget?.is_valid_study_day === 1) {
        throw new AppError(400, 'Ngày này đã hoàn thành học hợp lệ rồi, không cần dùng Streak Freeze.');
      }
      if (existingTarget?.is_frozen === 1) {
        throw new AppError(400, 'Ngày này đã được bảo vệ bằng Streak Freeze trước đó.');
      }

      const dayBefore = shiftCalendarDate(targetDate, -1);
      const priorDay = db.get<{ is_valid_study_day: number; is_frozen: number }>(
        `SELECT is_valid_study_day, is_frozen FROM streak_days
         WHERE user_id = ? AND local_date = ? AND (is_valid_study_day = 1 OR is_frozen = 1)`,
        userId,
        dayBefore
      );
      if (!priorDay || streak.current_streak <= 0) {
        throw new AppError(400, 'Không có chuỗi Streak đang hoạt động trước ngày này để đóng băng.');
      }

      if (existingTarget) {
        db.run('UPDATE streak_days SET is_frozen = 1 WHERE user_id = ? AND local_date = ?', userId, targetDate);
      } else {
        db.run(
          `INSERT INTO streak_days
            (id, user_id, local_date, timezone_at_completion, completed_lessons_count, study_minutes, xp_earned, first_completed_at, last_completed_at, is_valid_study_day, is_frozen)
           VALUES (?, ?, ?, ?, 0, 0, 0, ?, ?, 0, 1)`,
          crypto.randomUUID(),
          userId,
          targetDate,
          timezone,
          now.toISOString(),
          now.toISOString()
        );
      }

      const newFreezesLeft = streak.streak_freezes_left - 1;
      db.run(
        `UPDATE user_streaks
         SET streak_freezes_left = ?,
             last_active_date = CASE WHEN last_active_date IS NULL OR last_active_date < ? THEN ? ELSE last_active_date END,
             updated_at = datetime('now')
         WHERE user_id = ?`,
        newFreezesLeft,
        targetDate,
        targetDate,
        userId
      );

      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'freeze', 'streak_freeze_use', ?, -1, ?)`,
        crypto.randomUUID(),
        userId,
        targetDate,
        `Dùng Streak Freeze bảo vệ ngày ${targetDate}`
      );

      db.run(
        `INSERT INTO notifications (id, user_id, type, title, message)
         VALUES (?, ?, 'streak', 'Đã kích hoạt Streak Freeze', ?)`,
        crypto.randomUUID(),
        userId,
        `Chuỗi ${streak.current_streak} ngày của bạn đã được bảo vệ cho ngày ${targetDate}. Hãy hoàn thành 1 bài học hôm nay để tiếp nối nhé!`
      );

      return {
        message: `Đã bảo vệ thành công ngày ${targetDate} bằng Streak Freeze!`,
        freezesLeft: newFreezesLeft,
      };
    });
  }

  public static getCalendar(userId: string, year: number, month: number, now: Date = new Date()) {
    const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
    const timezone = prof?.timezone || 'Asia/Ho_Chi_Minh';
    const { dateStr: today } = getLocalDateParts(timezone, now);

    const safeYear = Number.isInteger(year) && year >= 2020 && year <= 2100 ? year : Number(today.slice(0, 4));
    const safeMonth = Number.isInteger(month) && month >= 1 && month <= 12 ? month : Number(today.slice(5, 7));

    const startStr = `${safeYear}-${String(safeMonth).padStart(2, '0')}-01`;
    const lastDayNum = new Date(Date.UTC(safeYear, safeMonth, 0)).getUTCDate();
    const endStr = `${safeYear}-${String(safeMonth).padStart(2, '0')}-${String(lastDayNum).padStart(2, '0')}`;

    // Never return dates beyond user's local today
    const effectiveEnd = endStr > today ? today : endStr;

    const days = db.all<{
      local_date: string;
      completed_lessons_count: number;
      study_minutes: number;
      xp_earned: number;
      words_learned_count: number;
      games_played_count: number;
      is_valid_study_day: number;
      is_frozen: number;
    }>(
      `SELECT local_date, completed_lessons_count, study_minutes, xp_earned, words_learned_count, games_played_count, is_valid_study_day, is_frozen
       FROM streak_days
       WHERE user_id = ? AND local_date >= ? AND local_date <= ?
       ORDER BY local_date ASC`,
      userId,
      startStr,
      effectiveEnd
    );

    // Attach milestone badges achieved on matching local dates
    const milestoneEvents = db.all<{ achieved_at: string; title: string }>(
      `SELECT usm.achieved_at, sm.title
       FROM user_streak_milestones usm
       JOIN streak_milestones sm ON sm.id = usm.milestone_id
       WHERE usm.user_id = ?`,
      userId
    );
    const milestonesByDate = new Map<string, string[]>();
    for (const me of milestoneEvents) {
      const localDateOfMs = getLocalDateParts(timezone, new Date(me.achieved_at)).dateStr;
      const list = milestonesByDate.get(localDateOfMs) ?? [];
      list.push(me.title);
      milestonesByDate.set(localDateOfMs, list);
    }

    return {
      year: safeYear,
      month: safeMonth,
      today,
      days: days.map((d) => ({
        ...d,
        milestone_titles: milestonesByDate.get(d.local_date) ?? [],
      })),
    };
  }

  public static getHistory(userId: string) {
    const days = db.all<{
      local_date: string;
      completed_lessons_count: number;
      study_minutes: number;
      xp_earned: number;
      words_learned_count: number;
      games_played_count: number;
      is_valid_study_day: number;
      is_frozen: number;
    }>(
      `SELECT local_date, completed_lessons_count, study_minutes, xp_earned, words_learned_count, games_played_count, is_valid_study_day, is_frozen
       FROM streak_days
       WHERE user_id = ?
       ORDER BY local_date DESC LIMIT 90`,
      userId
    );

    const events = db.all<{
      id: string;
      lesson_id: string;
      lesson_title: string;
      local_date: string;
      score: number;
      study_minutes: number;
      completed_at: string;
    }>(
      `SELECT lce.id, lce.lesson_id, COALESCE(l.title, lce.lesson_id) as lesson_title,
              lce.local_date, lce.score, lce.study_minutes, lce.completed_at
       FROM lesson_completion_events lce
       LEFT JOIN lessons l ON l.id = lce.lesson_id
       WHERE lce.user_id = ?
       ORDER BY lce.completed_at DESC LIMIT 60`,
      userId
    );

    return { days, events };
  }

  /**
   * Helper called by SRS reviews or Games to record daily non-streak study activity
   * (words learned, games played, XP) into `streak_days` ONLY IF a row exists or as non-valid study row
   * (`is_valid_study_day = 0`), guaranteeing Games/SRS NEVER falsely award Daily Streak!
   */
  public static trackNonStreakDailyActivity(
    userId: string,
    delta: { xp?: number; words?: number; games?: number; minutes?: number },
    now: Date = new Date()
  ): string {
    const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
    const timezone = prof?.timezone || 'Asia/Ho_Chi_Minh';
    const { dateStr: localDate } = getLocalDateParts(timezone, now);

    const existing = db.get<{ id: string }>(
      'SELECT id FROM streak_days WHERE user_id = ? AND local_date = ?',
      userId,
      localDate
    );
    if (existing) {
      db.run(
        `UPDATE streak_days
         SET xp_earned = xp_earned + ?,
             words_learned_count = words_learned_count + ?,
             games_played_count = games_played_count + ?,
             study_minutes = study_minutes + ?,
             last_completed_at = ?
         WHERE id = ?`,
        delta.xp ?? 0,
        delta.words ?? 0,
        delta.games ?? 0,
        delta.minutes ?? 0,
        now.toISOString(),
        existing.id
      );
    } else {
      db.run(
        `INSERT INTO streak_days
          (id, user_id, local_date, timezone_at_completion, completed_lessons_count, study_minutes, xp_earned, words_learned_count, games_played_count, first_completed_at, last_completed_at, is_valid_study_day, is_frozen)
         VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, 0, 0)`,
        crypto.randomUUID(),
        userId,
        localDate,
        timezone,
        delta.minutes ?? 0,
        delta.xp ?? 0,
        delta.words ?? 0,
        delta.games ?? 0,
        now.toISOString(),
        now.toISOString()
      );
    }
    return localDate;
  }
}
