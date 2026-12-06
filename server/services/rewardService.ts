import crypto from 'node:crypto';
import { db } from '../db/database.ts';
import { AppError } from '../middleware/errorHandler.ts';

interface MilestoneRow {
  id: string;
  milestone_days: number;
  title: string;
  description: string;
  xp_reward: number;
  coin_reward: number;
  badge_id: string;
  badge_icon: string;
  reward_config_json: string;
  is_active: number;
}

interface UserMilestoneRow {
  id: string;
  milestone_id: string;
  achieved_at: string;
  reward_status: 'pending' | 'claimed';
  claimed_at: string | null;
}

export class RewardService {
  public static getMilestonesForUser(userId: string) {
    const milestones = db.all<MilestoneRow>(
      'SELECT * FROM streak_milestones WHERE is_active = 1 ORDER BY milestone_days ASC'
    );
    const userMs = db.all<UserMilestoneRow>(
      'SELECT * FROM user_streak_milestones WHERE user_id = ?',
      userId
    );
    const streak = db.get<{ current_streak: number; longest_streak: number }>(
      'SELECT current_streak, longest_streak FROM user_streaks WHERE user_id = ?',
      userId
    );
    const maxAchieved = Math.max(streak?.current_streak ?? 0, streak?.longest_streak ?? 0);
    const map = new Map(userMs.map((u) => [u.milestone_id, u]));

    return milestones.map((m) => {
      const rec = map.get(m.id);
      let status: 'locked' | 'unlocked' | 'claimed' = 'locked';
      if (rec?.reward_status === 'claimed') {
        status = 'claimed';
      } else if (rec?.reward_status === 'pending' || maxAchieved >= m.milestone_days) {
        status = 'unlocked';
      }

      return {
        id: m.id,
        milestoneDays: m.milestone_days,
        title: m.title,
        description: m.description,
        xpReward: m.xp_reward,
        coinReward: m.coin_reward,
        badgeId: m.badge_id,
        badgeIcon: m.badge_icon,
        isActive: m.is_active === 1,
        status,
        achievedAt: rec?.achieved_at ?? null,
        claimedAt: rec?.claimed_at ?? null,
      };
    });
  }

  /**
   * Atomically claims an unlocked Streak Milestone reward.
   * - Allowed if user has an existing `pending` unlock record OR `longest_streak >= milestone_days`
   *   (even if current streak later broke — once earned, user can claim it!).
   * - Strictly prevents double-claiming inside a BEGIN IMMEDIATE transaction.
   */
  public static claimMilestone(userId: string, milestoneId: string) {
    return db.transaction(() => {
      const ms = db.get<MilestoneRow>(
        'SELECT * FROM streak_milestones WHERE id = ? AND is_active = 1',
        milestoneId
      );
      if (!ms) {
        throw new AppError(404, 'Không tìm thấy cột mốc phần thưởng.');
      }

      const existing = db.get<UserMilestoneRow>(
        'SELECT * FROM user_streak_milestones WHERE user_id = ? AND milestone_id = ?',
        userId,
        milestoneId
      );

      if (existing?.reward_status === 'claimed') {
        throw new AppError(409, 'Bạn đã nhận phần thưởng của cột mốc này rồi.');
      }

      const streak = db.get<{ current_streak: number; longest_streak: number }>(
        'SELECT current_streak, longest_streak FROM user_streaks WHERE user_id = ?',
        userId
      );
      const maxStreak = Math.max(streak?.current_streak ?? 0, streak?.longest_streak ?? 0);

      if (!existing && maxStreak < ms.milestone_days) {
        throw new AppError(
          400,
          `Bạn cần đạt chuỗi ${ms.milestone_days} ngày học liên tiếp để mở khóa phần thưởng này.`
        );
      }

      const nowIso = new Date().toISOString();
      if (existing) {
        const res = db.run(
          `UPDATE user_streak_milestones
           SET reward_status = 'claimed', claimed_at = ?
           WHERE id = ? AND reward_status = 'pending'`,
          nowIso,
          existing.id
        );
        if (Number(res.changes) === 0) {
          throw new AppError(409, 'Phần thưởng này đã được nhận trước đó.');
        }
      } else {
        db.run(
          `INSERT INTO user_streak_milestones (id, user_id, milestone_id, achieved_at, reward_status, claimed_at)
           VALUES (?, ?, ?, ?, 'claimed', ?)`,
          crypto.randomUUID(),
          userId,
          milestoneId,
          nowIso,
          nowIso
        );
      }

      // Check bonus freeze in reward_config_json
      let bonusFreeze = 0;
      try {
        const cfg = JSON.parse(ms.reward_config_json || '{}') as { bonusFreeze?: number };
        bonusFreeze = Number(cfg.bonusFreeze ?? 0);
      } catch {
        bonusFreeze = 0;
      }

      // Credit XP & Coins to user_profiles
      const prof = db.get<{ xp: number; coins: number }>(
        'SELECT xp, coins FROM user_profiles WHERE user_id = ?',
        userId
      );
      const newXp = (prof?.xp ?? 0) + ms.xp_reward;
      const newCoins = (prof?.coins ?? 0) + ms.coin_reward;
      const newLevel = Math.max(1, Math.floor(newXp / 200) + 1);

      db.run(
        `UPDATE user_profiles
         SET xp = ?, coins = ?, learning_level = ?, updated_at = datetime('now')
         WHERE user_id = ?`,
        newXp,
        newCoins,
        newLevel,
        userId
      );

      if (bonusFreeze > 0) {
        db.run(
          `UPDATE user_streaks SET streak_freezes_left = streak_freezes_left + ?, updated_at = datetime('now') WHERE user_id = ?`,
          bonusFreeze,
          userId
        );
        db.run(
          `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
           VALUES (?, ?, 'freeze', 'streak_milestone', ?, ?, ?)`,
          crypto.randomUUID(),
          userId,
          ms.id,
          bonusFreeze,
          `Tặng +${bonusFreeze} Streak Freeze mốc ${ms.title}`
        );
      }

      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'xp', 'streak_milestone', ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        ms.id,
        ms.xp_reward,
        `Nhận thưởng cột mốc ${ms.title}`
      );
      if (ms.coin_reward > 0) {
        db.run(
          `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
           VALUES (?, ?, 'coins', 'streak_milestone', ?, ?, ?)`,
          crypto.randomUUID(),
          userId,
          ms.id,
          ms.coin_reward,
          `Nhận Coin cột mốc ${ms.title}`
        );
      }

      db.run(
        `INSERT INTO notifications (id, user_id, type, title, message)
         VALUES (?, ?, 'reward', ?, ?)`,
        crypto.randomUUID(),
        userId,
        `Đã nhận thưởng ${ms.title}`,
        `Bạn đã nhận +${ms.xp_reward} XP${ms.coin_reward > 0 ? ` và +${ms.coin_reward} Coin` : ''}${bonusFreeze > 0 ? ` (+${bonusFreeze} Streak Freeze)` : ''}.`
      );

      return {
        message: `Nhận thành công +${ms.xp_reward} XP${ms.coin_reward > 0 ? ` và +${ms.coin_reward} Coin` : ''}!`,
        milestone: {
          id: ms.id,
          title: ms.title,
          xpReward: ms.xp_reward,
          coinReward: ms.coin_reward,
          badgeId: ms.badge_id,
        },
        currentXp: newXp,
        currentCoins: newCoins,
      };
    });
  }

  /**
   * Recomputes and unlocks all 12 achievements based strictly on verified DB metrics.
   * Grants XP/Coins once per newly unlocked achievement.
   */
  public static syncUserAchievements(userId: string) {
    return db.transaction(() => {
      const prof = db.get<{ lessons_completed: number; words_learned: number; xp: number; coins: number }>(
        'SELECT lessons_completed, words_learned, xp, coins FROM user_profiles WHERE user_id = ?',
        userId
      );
      const stk = db.get<{ current_streak: number; longest_streak: number }>(
        'SELECT current_streak, longest_streak FROM user_streaks WHERE user_id = ?',
        userId
      );
      const mockCount =
        db.get<{ c: number }>('SELECT COUNT(*) as c FROM mock_test_attempts WHERE user_id = ?', userId)?.c ?? 0;
      const gameCount =
        db.get<{ c: number }>(
          "SELECT COUNT(*) as c FROM game_sessions WHERE user_id = ? AND status = 'completed'",
          userId
        )?.c ?? 0;
      const kanjiLessonCount =
        db.get<{ c: number }>(
          `SELECT COUNT(DISTINCT lce.lesson_id) as c
           FROM lesson_completion_events lce
           JOIN lessons l ON l.id = lce.lesson_id
           WHERE lce.user_id = ? AND l.lesson_type = 'kanji'`,
          userId
        )?.c ?? 0;
      const grammarLessonCount =
        db.get<{ c: number }>(
          `SELECT COUNT(DISTINCT lce.lesson_id) as c
           FROM lesson_completion_events lce
           JOIN lessons l ON l.id = lce.lesson_id
           WHERE lce.user_id = ? AND l.lesson_type = 'grammar'`,
          userId
        )?.c ?? 0;

      const maxStreak = Math.max(stk?.current_streak ?? 0, stk?.longest_streak ?? 0);
      const lessonsCount = prof?.lessons_completed ?? 0;
      const vocabCount = prof?.words_learned ?? 0;

      const metricByCode: Record<string, number> = {
        first_lesson: lessonsCount,
        streak_7: maxStreak,
        streak_30: maxStreak,
        streak_100: maxStreak,
        streak_365: maxStreak,
        vocab_100: vocabCount,
        vocab_500: vocabCount,
        vocab_1000: vocabCount,
        first_mock_test: mockCount,
        kanji_starter: kanjiLessonCount,
        grammar_master: grammarLessonCount,
        game_master: gameCount,
      };

      const allAchievements = db.all<{
        id: string;
        code: string;
        title: string;
        description: string;
        category: string;
        target_value: number;
        xp_reward: number;
        coin_reward: number;
        badge_icon: string;
      }>('SELECT * FROM achievements ORDER BY category, target_value ASC');

      const results = [];
      for (const ach of allAchievements) {
        const currentVal = metricByCode[ach.code] ?? 0;
        const shouldUnlock = currentVal >= ach.target_value;

        const existing = db.get<{ id: string; is_unlocked: number; unlocked_at: string | null }>(
          'SELECT id, is_unlocked, unlocked_at FROM user_achievements WHERE user_id = ? AND achievement_id = ?',
          userId,
          ach.id
        );

        let isUnlocked = existing?.is_unlocked ?? 0;
        let unlockedAt = existing?.unlocked_at ?? null;

        if (!existing) {
          unlockedAt = shouldUnlock ? new Date().toISOString() : null;
          isUnlocked = shouldUnlock ? 1 : 0;
          db.run(
            `INSERT INTO user_achievements (id, user_id, achievement_id, current_value, is_unlocked, unlocked_at)
             VALUES (?, ?, ?, ?, ?, ?)`,
            crypto.randomUUID(),
            userId,
            ach.id,
            Math.min(currentVal, ach.target_value),
            isUnlocked,
            unlockedAt
          );
          if (shouldUnlock) {
            this.creditAchievementReward(userId, ach);
          }
        } else {
          if (shouldUnlock && existing.is_unlocked === 0) {
            unlockedAt = new Date().toISOString();
            isUnlocked = 1;
            db.run(
              `UPDATE user_achievements SET current_value = ?, is_unlocked = 1, unlocked_at = ? WHERE id = ?`,
              Math.min(currentVal, ach.target_value),
              unlockedAt,
              existing.id
            );
            this.creditAchievementReward(userId, ach);
          } else {
            db.run(
              `UPDATE user_achievements SET current_value = ? WHERE id = ?`,
              Math.min(currentVal, ach.target_value),
              existing.id
            );
          }
        }

        results.push({
          ...ach,
          current_value: Math.min(currentVal, ach.target_value),
          is_unlocked: isUnlocked,
          unlocked_at: unlockedAt,
        });
      }

      return results;
    });
  }

  private static creditAchievementReward(
    userId: string,
    ach: { id: string; title: string; xp_reward: number; coin_reward: number }
  ): void {
    db.run(
      `UPDATE user_profiles
       SET xp = xp + ?, coins = coins + ?, learning_level = MAX(1, CAST((xp + ?) / 200 AS INTEGER) + 1), updated_at = datetime('now')
       WHERE user_id = ?`,
      ach.xp_reward,
      ach.coin_reward,
      ach.xp_reward,
      userId
    );
    db.run(
      `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
       VALUES (?, ?, 'xp', 'achievement', ?, ?, ?)`,
      crypto.randomUUID(),
      userId,
      ach.id,
      ach.xp_reward,
      `Mở khóa thành tựu: ${ach.title}`
    );
    if (ach.coin_reward > 0) {
      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'coins', 'achievement', ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        ach.id,
        ach.coin_reward,
        `Thưởng Coin thành tựu: ${ach.title}`
      );
    }
    db.run(
      `INSERT INTO notifications (id, user_id, type, title, message)
       VALUES (?, ?, 'reward', ?, ?)`,
      crypto.randomUUID(),
      userId,
      `Đạt thành tựu: ${ach.title}`,
      `Chúc mừng! Bạn vừa nhận +${ach.xp_reward} XP và +${ach.coin_reward} Coin từ thành tựu "${ach.title}".`
    );
  }

  public static getXPHistory(userId: string) {
    return db.all(
      `SELECT id, reward_type, reward_source, source_id, amount, description, status, created_at
       FROM reward_transactions
       WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 80`,
      userId
    );
  }

  public static getLeaderboard() {
    return db.all(
      `SELECT u.id, u.display_name, COALESCE(p.avatar_url, '') as avatar_url,
              p.xp, p.current_level, COALESCE(s.current_streak, 0) as current_streak
       FROM users u
       JOIN user_profiles p ON p.user_id = u.id
       LEFT JOIN user_streaks s ON s.user_id = u.id
       WHERE u.status = 'active'
       ORDER BY p.xp DESC, s.current_streak DESC
       LIMIT 30`
    );
  }

  public static exchangeStreakFreeze(userId: string) {
    const COST_COINS = 50;
    const MAX_FREEZES = 5;
    return db.transaction(() => {
      const prof = db.get<{ coins: number }>('SELECT coins FROM user_profiles WHERE user_id = ?', userId);
      const stk = db.get<{ streak_freezes_left: number }>(
        'SELECT streak_freezes_left FROM user_streaks WHERE user_id = ?',
        userId
      );
      if (!prof || !stk) {
        throw new AppError(404, 'Không tìm thấy hồ sơ người dùng.');
      }
      if (stk.streak_freezes_left >= MAX_FREEZES) {
        throw new AppError(400, `Bạn đã đạt giới hạn tối đa ${MAX_FREEZES} Streak Freeze dự trữ.`);
      }
      if (prof.coins < COST_COINS) {
        throw new AppError(400, `Bạn cần ít nhất ${COST_COINS} Coin để đổi 1 Streak Freeze (hiện có ${prof.coins} Coin).`);
      }

      const newCoins = prof.coins - COST_COINS;
      const newFreezes = stk.streak_freezes_left + 1;

      db.run('UPDATE user_profiles SET coins = ?, updated_at = datetime(\'now\') WHERE user_id = ?', newCoins, userId);
      db.run(
        'UPDATE user_streaks SET streak_freezes_left = ?, updated_at = datetime(\'now\') WHERE user_id = ?',
        newFreezes,
        userId
      );
      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'coins', 'streak_freeze_use', 'exchange', ?, 'Đổi 50 Coin lấy 1 Streak Freeze')`,
        crypto.randomUUID(),
        userId,
        -COST_COINS
      );
      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'freeze', 'streak_freeze_use', 'exchange', 1, 'Nhận +1 Streak Freeze từ đổi Coin')`,
        crypto.randomUUID(),
        userId
      );

      return {
        message: 'Đã đổi thành công +1 Streak Freeze!',
        coins: newCoins,
        freezesLeft: newFreezes,
      };
    });
  }
}
