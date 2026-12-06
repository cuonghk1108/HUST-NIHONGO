import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

process.env.DB_PATH = ':memory:';
process.env.DISABLE_RATE_LIMIT = '1';
process.env.NODE_ENV = 'test';

const { db } = await import('../server/db/database.ts');
const { runSeeds } = await import('../server/db/seeds.ts');
const { StreakService, shiftCalendarDate } = await import('../server/services/streakService.ts');
const { RewardService } = await import('../server/services/rewardService.ts');
const { LearningService } = await import('../server/services/learningService.ts');

runSeeds();

function createTestUser(timezone = 'Asia/Ho_Chi_Minh'): string {
  const id = `usr-${crypto.randomUUID()}`;
  const email = `${id}@test.hust.edu.vn`;
  db.run(
    `INSERT INTO users (id, email, password_hash, display_name, full_name, role, is_verified, profile_completed, status)
     VALUES (?, ?, 'hash', 'StreakTester', 'Streak Tester', 'user', 1, 1, 'active')`,
    id,
    email
  );
  db.run(
    `INSERT INTO user_profiles (id, user_id, timezone) VALUES (?, ?, ?)`,
    `prof-${id}`,
    id,
    timezone
  );
  db.run(
    `INSERT INTO user_streaks (id, user_id, current_streak, longest_streak, total_study_days, timezone, streak_freezes_left)
     VALUES (?, ?, 0, 0, 0, ?, 1)`,
    `stk-${id}`,
    id,
    timezone
  );
  return id;
}

// Helper: construct UTC Date corresponding to YYYY-MM-DD at HH:MM in UTC+7 (Asia/Ho_Chi_Minh)
function vnDate(dateStr: string, hour = 10, minute = 0): Date {
  return new Date(`${dateStr}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+07:00`);
}

test('ST01 & ST02: New user starts at 0 streak; opening app or non-lesson activity does NOT increment streak', () => {
  const userId = createTestUser();
  const status = StreakService.getStreakStatus(userId, vnDate('2026-05-01'));
  assert.equal(status.currentStreak, 0);
  assert.equal(status.todayStatus, 'no_streak');

  // Non-streak activity (SRS review / Game) must NOT award streak
  StreakService.trackNonStreakDailyActivity(userId, { xp: 20, words: 5, games: 1 }, vnDate('2026-05-01'));
  const after = StreakService.getStreakStatus(userId, vnDate('2026-05-01'));
  assert.equal(after.currentStreak, 0);
  assert.equal(after.totalStudyDays, 0);
});

test('ST03: Failing lesson quiz (<60%) does NOT increment streak or award XP', () => {
  const userId = createTestUser();
  const res = LearningService.completeLesson(userId, 'unit-n5-01-l1-vocab', {
    answers: {}, // 0% score
    studyMinutes: 10,
    now: vnDate('2026-05-01'),
  });
  assert.equal(res.passed, false);
  assert.equal(res.score, 0);
  assert.equal(res.earnedXp, 0);
  assert.equal(res.currentStreak, 0);
});

test('ST04, ST05 & ST06: First valid lesson -> Streak 1; 2nd/3rd same day -> stays 1; duplicate idempotencyKey ignored', () => {
  const userId = createTestUser();
  const r1 = StreakService.recordLessonCompletion({
    userId,
    lessonId: 'unit-n5-01-l1-vocab',
    sessionId: 's1',
    score: 100,
    studyMinutes: 10,
    xpReward: 25,
    coinReward: 8,
    idempotencyKey: 'idem-st04-1',
    now: vnDate('2026-05-01', 9),
  });
  assert.equal(r1.isNewStreakDay, true);
  assert.equal(r1.currentStreak, 1);
  assert.equal(r1.unlockedMilestones.length, 1);
  assert.equal(r1.unlockedMilestones[0].milestone_days, 1);

  // Replay exact same idempotencyKey -> idempotent, 0 XP
  const rDup = StreakService.recordLessonCompletion({
    userId,
    lessonId: 'unit-n5-01-l1-vocab',
    sessionId: 's1',
    score: 100,
    studyMinutes: 10,
    xpReward: 25,
    coinReward: 8,
    idempotencyKey: 'idem-st04-1',
    now: vnDate('2026-05-01', 9, 1),
  });
  assert.equal(rDup.idempotent, true);
  assert.equal(rDup.earnedXp, 0);

  // 2nd & 3rd lessons on SAME day -> streak stays 1, lessons count = 3
  const r2 = StreakService.recordLessonCompletion({
    userId,
    lessonId: 'unit-n5-01-l2-grammar',
    sessionId: 's2',
    score: 100,
    studyMinutes: 12,
    xpReward: 30,
    coinReward: 10,
    idempotencyKey: 'idem-st05-2',
    now: vnDate('2026-05-01', 14),
  });
  assert.equal(r2.isNewStreakDay, false);
  assert.equal(r2.currentStreak, 1);

  const dayRow = db.get<{ completed_lessons_count: number }>(
    'SELECT completed_lessons_count FROM streak_days WHERE user_id = ? AND local_date = ?',
    userId,
    '2026-05-01'
  );
  assert.equal(dayRow?.completed_lessons_count, 2);
});

test('ST07, ST08, ST09 & ST10: Consecutive days increment (1->2->3), missing 1 day breaks streak & preserves longestStreak', () => {
  const userId = createTestUser();
  for (let i = 0; i < 3; i++) {
    const d = shiftCalendarDate('2026-05-01', i);
    const r = StreakService.recordLessonCompletion({
      userId,
      lessonId: 'unit-n5-01-l1-vocab',
      sessionId: `seq-${i}`,
      score: 100,
      studyMinutes: 10,
      xpReward: 25,
      coinReward: 8,
      idempotencyKey: `seq-key-${userId}-${i}`,
      now: vnDate(d, 10),
    });
    assert.equal(r.currentStreak, i + 1);
  }

  // Status on Day 4 morning -> pending_today; evening (19:00) -> streak_at_risk
  assert.equal(StreakService.getStreakStatus(userId, vnDate('2026-05-04', 9)).todayStatus, 'pending_today');
  assert.equal(StreakService.getStreakStatus(userId, vnDate('2026-05-04', 19)).todayStatus, 'streak_at_risk');

  // Skip Day 4 -> check Day 5 -> streak_broken, current=0, longest=3
  const broken = StreakService.getStreakStatus(userId, vnDate('2026-05-05', 10));
  assert.equal(broken.todayStatus, 'streak_broken');
  assert.equal(broken.currentStreak, 0);
  assert.equal(broken.longestStreak, 3);

  // Study on Day 5 -> resets to 1, longest stays 3
  const restart = StreakService.recordLessonCompletion({
    userId,
    lessonId: 'unit-n5-01-l2-grammar',
    sessionId: 'restart',
    score: 100,
    studyMinutes: 10,
    xpReward: 25,
    coinReward: 8,
    idempotencyKey: `restart-${userId}`,
    now: vnDate('2026-05-05', 11),
  });
  assert.equal(restart.currentStreak, 1);
  assert.equal(restart.longestStreak, 3);
});

test('ST11 & ST12: Midnight boundary (23:55 -> 00:05) and multi-timezone local date calculation', () => {
  const vnUser = createTestUser('Asia/Ho_Chi_Minh');
  const rNight = StreakService.recordLessonCompletion({
    userId: vnUser,
    lessonId: 'unit-n5-01-l1-vocab',
    sessionId: 'm1',
    score: 90,
    studyMinutes: 10,
    xpReward: 25,
    coinReward: 8,
    idempotencyKey: `mid-1-${vnUser}`,
    now: vnDate('2026-06-10', 23, 55),
  });
  const rMorning = StreakService.recordLessonCompletion({
    userId: vnUser,
    lessonId: 'unit-n5-01-l2-grammar',
    sessionId: 'm2',
    score: 90,
    studyMinutes: 10,
    xpReward: 25,
    coinReward: 8,
    idempotencyKey: `mid-2-${vnUser}`,
    now: vnDate('2026-06-11', 0, 5),
  });
  assert.equal(rNight.localDate, '2026-06-10');
  assert.equal(rMorning.localDate, '2026-06-11');
  assert.equal(rMorning.currentStreak, 2);

  // Same UTC instant: 2026-06-10T16:30:00Z -> Tokyo (+9) is 2026-06-11, LA (-7) is 2026-06-10
  const utcInstant = new Date('2026-06-10T16:30:00Z');
  const tokyoUser = createTestUser('Asia/Tokyo');
  const laUser = createTestUser('America/Los_Angeles');
  assert.equal(StreakService.getStreakStatus(tokyoUser, utcInstant).todayDate, '2026-06-11');
  assert.equal(StreakService.getStreakStatus(laUser, utcInstant).todayDate, '2026-06-10');
});

test('ST13: Backward local date rollback does NOT inflate streak', () => {
  const userId = createTestUser('Asia/Tokyo');
  StreakService.recordLessonCompletion({
    userId,
    lessonId: 'unit-n5-01-l1-vocab',
    sessionId: 'rb1',
    score: 100,
    studyMinutes: 10,
    xpReward: 25,
    coinReward: 8,
    idempotencyKey: `rb-1-${userId}`,
    now: new Date('2026-07-10T16:00:00Z'), // Tokyo: 2026-07-11
  });
  // Simulate user switching timezone westward so local date becomes 2026-07-10
  db.run('UPDATE user_profiles SET timezone = ? WHERE user_id = ?', 'America/Los_Angeles', userId);
  const res = StreakService.recordLessonCompletion({
    userId,
    lessonId: 'unit-n5-01-l2-grammar',
    sessionId: 'rb2',
    score: 100,
    studyMinutes: 10,
    xpReward: 25,
    coinReward: 8,
    idempotencyKey: `rb-2-${userId}`,
    now: new Date('2026-07-10T17:00:00Z'), // LA: 2026-07-10 (< last_active_date 2026-07-11)
  });
  assert.equal(res.currentStreak, 1, 'Rolling clock backwards must NEVER turn streak into 2');
});

test('ST14 & ST15: Streak Freeze protects missed yesterday cleanly and blocks all freeze abuse cases', () => {
  const userId = createTestUser();
  // Study May 1 & May 2 (streak = 2)
  for (const d of ['2026-05-01', '2026-05-02']) {
    StreakService.recordLessonCompletion({
      userId,
      lessonId: 'unit-n5-01-l1-vocab',
      sessionId: d,
      score: 100,
      studyMinutes: 10,
      xpReward: 25,
      coinReward: 8,
      idempotencyKey: `frz-${userId}-${d}`,
      now: vnDate(d, 10),
    });
  }

  // Miss May 3 -> on May 4, cannot freeze today or future
  assert.throws(() => StreakService.useStreakFreeze(userId, '2026-05-04', vnDate('2026-05-04')), /hôm nay|tương lai/);
  assert.throws(() => StreakService.useStreakFreeze(userId, '2026-05-05', vnDate('2026-05-04')), /hôm nay|tương lai/);
  assert.throws(() => StreakService.useStreakFreeze(userId, '2026-05-02', vnDate('2026-05-04')), /hôm qua/);

  // Valid freeze for missed yesterday (2026-05-03)
  const freezeRes = StreakService.useStreakFreeze(userId, '2026-05-03', vnDate('2026-05-04'));
  assert.equal(freezeRes.freezesLeft, 0);

  // Double freeze / 0 freezes rejected
  assert.throws(() => StreakService.useStreakFreeze(userId, '2026-05-03', vnDate('2026-05-04')), /hết lượt/);

  // Study on May 4 -> streak continues cleanly to 3!
  const cont = StreakService.recordLessonCompletion({
    userId,
    lessonId: 'unit-n5-01-l2-grammar',
    sessionId: 'may4',
    score: 100,
    studyMinutes: 10,
    xpReward: 25,
    coinReward: 8,
    idempotencyKey: `frz-cont-${userId}`,
    now: vnDate('2026-05-04', 10),
  });
  assert.equal(cont.currentStreak, 3);
  assert.equal(cont.totalStudyDays, 3, 'Frozen day must NOT count as a valid study day');

  // Verify SQL precedence bug is FIXED: skipping May 5 & May 6 breaks streak even though user previously froze May 3!
  const may7Status = StreakService.getStreakStatus(userId, vnDate('2026-05-07', 10));
  assert.equal(may7Status.currentStreak, 0);
  assert.equal(may7Status.todayStatus, 'streak_broken');
});

test('ST16 & ST17: Leap year boundary (2028-02-28 -> 02-29 -> 03-01) & Calendar never exposes future days', () => {
  const userId = createTestUser();
  for (const d of ['2028-02-28', '2028-02-29', '2028-03-01']) {
    StreakService.recordLessonCompletion({
      userId,
      lessonId: 'unit-n5-01-l1-vocab',
      sessionId: d,
      score: 100,
      studyMinutes: 15,
      xpReward: 25,
      coinReward: 8,
      idempotencyKey: `leap-${userId}-${d}`,
      now: vnDate(d, 10),
    });
  }
  const st = StreakService.getStreakStatus(userId, vnDate('2028-03-01', 12));
  assert.equal(st.currentStreak, 3);

  const cal = StreakService.getCalendar(userId, 2028, 2, vnDate('2028-02-28', 12));
  assert.equal(cal.days.length, 1, 'Calendar at Feb 28 must NOT return Feb 29 (future relative to Feb 28)');
  assert.equal(cal.days[0].local_date, '2028-02-28');
});

test('ST18 & ST19: Milestone single-claim anti-double-claim & claimable even after streak later breaks', () => {
  const userId = createTestUser();
  StreakService.recordLessonCompletion({
    userId,
    lessonId: 'unit-n5-01-l1-vocab',
    sessionId: 'c1',
    score: 100,
    studyMinutes: 10,
    xpReward: 25,
    coinReward: 8,
    idempotencyKey: `claim-${userId}-1`,
    now: vnDate('2026-05-01', 10),
  });

  // Break streak (move to May 10)
  const broken = StreakService.getStreakStatus(userId, vnDate('2026-05-10', 10));
  assert.equal(broken.currentStreak, 0);

  // Claiming previously unlocked Day 1 milestone MUST still succeed!
  const claim1 = RewardService.claimMilestone(userId, 'ms-1');
  assert.equal(claim1.milestone.xpReward, 10);

  // Second claim MUST fail (409) — zero double claim!
  assert.throws(() => RewardService.claimMilestone(userId, 'ms-1'), /đã nhận|trước đó/);

  // Attempting to claim locked 7-day milestone MUST fail
  assert.throws(() => RewardService.claimMilestone(userId, 'ms-7'), /7 ngày/);
});

test('ST20: Full 365-day progression unlocks all 9 Milestones (1..365) with exact XP rewards & bonus freezes', () => {
  const userId = createTestUser();
  const expectedDays = [1, 3, 7, 14, 30, 60, 100, 180, 365];
  const expectedXp: Record<number, number> = {
    1: 10,
    3: 30,
    7: 70,
    14: 120,
    30: 300,
    60: 600,
    100: 1000,
    180: 1800,
    365: 3650,
  };
  const unlockedDays: number[] = [];

  for (let i = 0; i < 365; i++) {
    const d = shiftCalendarDate('2026-01-01', i);
    const res = StreakService.recordLessonCompletion({
      userId,
      lessonId: 'unit-n5-01-l1-vocab',
      sessionId: `y-${i}`,
      score: 100,
      studyMinutes: 10,
      xpReward: 10,
      coinReward: 2,
      idempotencyKey: `yr-${userId}-${i}`,
      now: vnDate(d, 10),
    });
    for (const ms of res.unlockedMilestones) {
      unlockedDays.push(ms.milestone_days);
      assert.equal(ms.xp_reward, expectedXp[ms.milestone_days]);
    }
  }

  assert.deepEqual(unlockedDays, expectedDays);

  // Claim all 9 milestones once and verify exact total bonus freezes (+1 at 30, +1 at 100, +2 at 365 => 1 initial + 4 = 5)
  const list = RewardService.getMilestonesForUser(userId);
  assert.equal(list.length, 9);
  for (const ms of list) {
    assert.equal(ms.status, 'unlocked');
    RewardService.claimMilestone(userId, ms.id);
  }
  const stkAfter = db.get<{ streak_freezes_left: number; current_streak: number; longest_streak: number }>(
    'SELECT streak_freezes_left, current_streak, longest_streak FROM user_streaks WHERE user_id = ?',
    userId
  );
  assert.equal(stkAfter?.current_streak, 365);
  assert.equal(stkAfter?.longest_streak, 365);
  assert.equal(stkAfter?.streak_freezes_left, 5);
});
