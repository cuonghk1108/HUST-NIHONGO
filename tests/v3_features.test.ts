import test from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

process.env.DB_PATH = ':memory:';
process.env.DISABLE_RATE_LIMIT = '1';
process.env.NODE_ENV = 'test';

const { createApp } = await import('../server/app.ts');
const { toJapaneseEra } = await import('../server/routes/v3Routes.ts');
const { db } = await import('../server/db/database.ts');

const app = createApp({ attachErrorHandler: true, autoSeed: true });

let server: Server;
let baseUrl = '';
let userToken = '';
let userId = '';

test.before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
      resolve();
    });
  });

  const reg = await (
    await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Học viên 3.0',
        displayName: 'V3Tester',
        email: 'v3.tester@hust.edu.vn',
        password: 'TestV3@2026',
        confirmPassword: 'TestV3@2026',
        agreeTerms: true,
      }),
    })
  ).json();
  userToken = reg.tokens.accessToken;
  userId = reg.user.id;
});

test.after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

test('V3-01: Hiragana & Katakana Academy serves full 104+104 catalog and persists mastery without falsely bumping Daily Streak', async () => {
  const initial = await (
    await fetch(`${baseUrl}/v3/kana`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
  ).json();

  assert.equal(initial.success, true);
  assert.equal(initial.hiragana.length, 104);
  assert.equal(initial.katakana.length, 104);
  assert.equal(initial.stats.hiraganaBasicTotal, 46);
  assert.equal(initial.stats.katakanaBasicTotal, 46);
  assert.equal(initial.masteredChars.length, 0);

  // Reject invalid character
  const badRes = await fetch(`${baseUrl}/v3/kana/practice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ kanaChar: 'Z', scriptType: 'hiragana', mastered: true }),
  });
  assert.equal(badRes.status, 400);

  // Practice Hiragana あ & Katakana シ
  const p1 = await (
    await fetch(`${baseUrl}/v3/kana/practice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ kanaChar: 'あ', scriptType: 'hiragana', mastered: true }),
    })
  ).json();
  assert.equal(p1.success, true);
  assert.equal(p1.xpEarned, 3);
  assert.equal(p1.totalMastered, 1);

  const p2 = await (
    await fetch(`${baseUrl}/v3/kana/practice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ kanaChar: 'シ', scriptType: 'katakana', mastered: true }),
    })
  ).json();
  assert.equal(p2.success, true);
  assert.equal(p2.totalMastered, 2);

  // Verify persisted mastery & that Daily Streak stayed 0 (non-lesson activity!)
  const after = await (
    await fetch(`${baseUrl}/v3/kana`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
  ).json();
  assert.equal(after.stats.hiraganaBasicMastered, 1);
  assert.equal(after.stats.katakanaBasicMastered, 1);

  const streak = await (
    await fetch(`${baseUrl}/streak`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
  ).json();
  assert.equal(streak.currentStreak, 0);
});

test('V3-02: Onomatopoeia Lab, Body-Part Idioms & Ambient Noise Listening endpoints return complete curated datasets', async () => {
  const ono = await (await fetch(`${baseUrl}/v3/onomatopoeia`)).json();
  assert.equal(ono.success, true);
  assert.ok(ono.items.length >= 14);
  assert.ok(ono.items.some((i: { word: string }) => i.word === 'わくわく'));

  const idioms = await (await fetch(`${baseUrl}/v3/idioms`)).json();
  assert.equal(idioms.success, true);
  assert.ok(idioms.items.length >= 10);
  assert.ok(idioms.items.every((i: { literalVi: string; figurativeVi: string }) => i.literalVi && i.figurativeVi));

  const noise = await (await fetch(`${baseUrl}/v3/noise-listening`)).json();
  assert.equal(noise.success, true);
  assert.ok(noise.scenarios.length >= 4);
  assert.ok(noise.scenarios.some((s: { env: string }) => s.env === 'train'));
});

test('V3-03: Japan Survival Simulator persists 6 stages & enforces idempotent XP/Coin rewards', async () => {
  const list = await (
    await fetch(`${baseUrl}/v3/survival`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
  ).json();
  assert.equal(list.success, true);
  assert.equal(list.stages.length, 6);
  assert.equal(list.completedStageIds.length, 0);

  // First completion grants +20 XP & +10 Coin
  const first = await (
    await fetch(`${baseUrl}/v3/survival/surv-01-airport/complete`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
    })
  ).json();
  assert.equal(first.success, true);
  assert.equal(first.alreadyCompleted, false);
  assert.equal(first.xpEarned, 20);
  assert.equal(first.coinsEarned, 10);
  assert.deepEqual(first.completedStageIds, ['surv-01-airport']);

  // Duplicate completion is strictly idempotent (0 extra XP/Coin)
  const dup = await (
    await fetch(`${baseUrl}/v3/survival/surv-01-airport/complete`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
    })
  ).json();
  assert.equal(dup.success, true);
  assert.equal(dup.alreadyCompleted, true);
  assert.equal(dup.xpEarned, 0);
  assert.equal(dup.coinsEarned, 0);

  // Unknown stage returns 404
  const bad = await fetch(`${baseUrl}/v3/survival/unknown-stage/complete`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${userToken}` },
  });
  assert.equal(bad.status, 404);
});

test('V3-04: Japanese Rirekisho (履歴書) CV Builder saves to SQLite & accurately converts Western dates to Japanese Era (昭和/平成/令和)', async () => {
  assert.equal(toJapaneseEra('1985-04-10').displayJp, '昭和60年');
  assert.equal(toJapaneseEra('2003-01-15').displayJp, '平成15年');
  assert.equal(toJapaneseEra('2019-05-01').displayJp, '令和元年');
  assert.equal(toJapaneseEra('2026-06-01').displayJp, '令和8年');

  const putRes = await (
    await fetch(`${baseUrl}/v3/resume`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        fullNameKanji: 'グエン・ミン・クオン',
        fullNameFurigana: 'グエン ミン クオン',
        birthDate: '2003-01-15',
        gender: '男',
        email: 'v3.tester@hust.edu.vn',
        phone: '0988-111-222',
        address: 'ハノイ市ハイバーチュン区',
        education: [{ yearMonth: '2021-09', detail: 'ハノイ工科大学 入学' }],
        licenses: [{ yearMonth: '2026-07', detail: 'JLPT N2 合格' }],
        jikoPr: 'ITエンジニアとして粘り強く開発します。',
        shiboDoki: '日本の技術力に貢献したいです。',
      }),
    })
  ).json();
  assert.equal(putRes.success, true);
  assert.equal(putRes.birthEra.displayJp, '平成15年');

  const getRes = await (
    await fetch(`${baseUrl}/v3/resume`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
  ).json();
  assert.equal(getRes.success, true);
  assert.equal(getRes.resume.fullNameKanji, 'グエン・ミン・クオン');
  assert.equal(getRes.resume.education.length, 1);
  assert.ok(getRes.templates.length >= 4);
});

test('V3-05: Printable A4 Genkouyoushi Kanji & Grammar Cheat-Sheet Generator queries live N5-N1 database rows', async () => {
  const kanjiSheet = await (await fetch(`${baseUrl}/v3/worksheets?type=kanji&level=N5&limit=12`)).json();
  assert.equal(kanjiSheet.success, true);
  assert.equal(kanjiSheet.type, 'kanji');
  assert.equal(kanjiSheet.items.length, 12);
  assert.ok(kanjiSheet.items[0].kanji);
  assert.ok(kanjiSheet.items[0].meaning_vi);

  const grammarSheet = await (await fetch(`${baseUrl}/v3/worksheets?type=grammar&level=N4&limit=10`)).json();
  assert.equal(grammarSheet.success, true);
  assert.equal(grammarSheet.type, 'grammar');
  assert.equal(grammarSheet.items.length, 10);
  assert.ok(grammarSheet.items[0].pattern);
});

test('V3-06: HUST Sakura Garden Coin Shop enforces atomic coin deduction, insufficient balance rejection & anti-double-purchase', async () => {
  // Give test user 50 Coins directly in DB for deterministic shop test
  db.run('UPDATE user_profiles SET coins = 50 WHERE user_id = ?', userId);

  const gardenBefore = await (
    await fetch(`${baseUrl}/v3/garden`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
  ).json();
  assert.equal(gardenBefore.success, true);
  assert.equal(gardenBefore.coins, 50);
  assert.equal(gardenBefore.catalog.length, 8);

  // Buying an item costing 100 Coins must fail with 400 INSUFFICIENT_COINS
  const tooExpensive = await fetch(`${baseUrl}/v3/garden/buy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ itemCode: 'fuji_backdrop' }),
  });
  assert.equal(tooExpensive.status, 400);

  // Buying lantern_red (30 Coins) succeeds atomically -> 20 Coins left
  const buyOk = await (
    await fetch(`${baseUrl}/v3/garden/buy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ itemCode: 'lantern_red' }),
    })
  ).json();
  assert.equal(buyOk.success, true);
  assert.equal(buyOk.coinsRemaining, 20);
  assert.deepEqual(buyOk.unlockedCodes, ['lantern_red']);

  // Duplicate buy of lantern_red must fail with 409 ALREADY_OWNED
  const dupBuy = await fetch(`${baseUrl}/v3/garden/buy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ itemCode: 'lantern_red' }),
  });
  assert.equal(dupBuy.status, 409);
});

test('V3-07: Japanese Pomodoro Focus Timer persists real study minutes, XP & Coins without falsely incrementing Daily Streak', async () => {
  const pomo = await (
    await fetch(`${baseUrl}/v3/pomodoro/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ minutes: 25, modeLabel: 'Pomodoro 25/5', soundscape: 'rain' }),
    })
  ).json();

  assert.equal(pomo.success, true);
  assert.equal(pomo.minutesLogged, 25);
  assert.equal(pomo.xpEarned, 20);
  assert.equal(pomo.coinsEarned, 5);
  assert.ok(pomo.totalStudyMinutes >= 25);

  // Verify real study_sessions row was persisted
  const sessionRow = db.get<{ duration_seconds: number; activity_type: string }>(
    'SELECT duration_seconds, activity_type FROM study_sessions WHERE id = ?',
    pomo.sessionId
  );
  assert.equal(sessionRow?.duration_seconds, 1500);
  assert.equal(sessionRow?.activity_type, 'skill');

  // Daily Streak must STILL be 0 because Pomodoro is NOT a completed lesson!
  const streak = await (
    await fetch(`${baseUrl}/streak`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
  ).json();
  assert.equal(streak.currentStreak, 0);
});
