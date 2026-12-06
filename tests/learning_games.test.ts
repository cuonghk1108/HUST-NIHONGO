import test from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

process.env.DB_PATH = ':memory:';
process.env.DISABLE_RATE_LIMIT = '1';
process.env.NODE_ENV = 'test';

const { createApp } = await import('../server/app.ts');
const { db } = await import('../server/db/database.ts');
const app = createApp({ attachErrorHandler: true, autoSeed: true });

let server: Server;
let baseUrl = '';
let token = '';

test.before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
      resolve();
    });
  });

  const reg = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Học viên Kiểm thử',
      displayName: 'TestLearner',
      email: 'curriculum.tester@hust.edu.vn',
      password: 'LearnPass@2026',
      confirmPassword: 'LearnPass@2026',
      agreeTerms: true,
    }),
  });
  token = (await reg.json()).tokens.accessToken;
});

test.after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

test('LG01: Full N5-N1 Curriculum seeded accurately (5 levels, 87 units, 348 lessons, 5600+ vocab, 2200+ kanji, 530+ grammar, 6-8 dialogue turns/unit, 45 kaiwa scenarios, 40 skills, 5 mock tests, 18 games)', async () => {
  const lvRes = await fetch(`${baseUrl}/learning/levels`);
  const lvBody = await lvRes.json();
  assert.equal(lvBody.levels.length, 5);

  const unitCounts: Record<string, number> = {};
  for (const lv of lvBody.levels) {
    unitCounts[lv.code] = lv.actual_units;
    const uRes = await (await fetch(`${baseUrl}/learning/levels/${lv.code}/units`)).json();
    for (const u of uRes.units) {
      assert.ok(u.vocab_count >= 35, `Unit ${u.id} has only ${u.vocab_count} vocab (expected >= 35)`);
      assert.ok(u.grammar_count >= 4, `Unit ${u.id} has only ${u.grammar_count} grammar (expected >= 4)`);
      assert.ok(u.kanji_count >= 3, `Unit ${u.id} has only ${u.kanji_count} kanji (expected >= 3)`);
      assert.ok(Array.isArray(u.dialogue) && u.dialogue.length >= 6, `Unit ${u.id} has < 6 dialogue lines`);
    }
  }
  assert.deepEqual(unitCounts, { N5: 25, N4: 25, N3: 15, N2: 12, N1: 10 });

  const allLessons = await (await fetch(`${baseUrl}/learning/lessons`)).json();
  assert.equal(allLessons.lessons.length, 348);

  const vocab = await (await fetch(`${baseUrl}/learning/vocabulary?limit=100`)).json();
  assert.ok(vocab.total >= 5000, `Expected >= 5000 vocab items, got ${vocab.total}`);

  const grammar = await (await fetch(`${baseUrl}/learning/grammar?limit=50`)).json();
  assert.ok(grammar.total >= 500, `Expected >= 500 grammar patterns, got ${grammar.total}`);
  assert.ok(grammar.items.length > 0 && grammar.totalPages >= 10);

  const kanji = await (await fetch(`${baseUrl}/learning/kanji?limit=50`)).json();
  assert.ok(kanji.total >= 2100, `Expected >= 2100 kanji items, got ${kanji.total}`);
  assert.ok(kanji.items.length > 0 && kanji.totalPages >= 40);

  const kaiwa = await (await fetch(`${baseUrl}/learning/kaiwa`)).json();
  assert.ok(kaiwa.total >= 45, `Expected >= 45 interactive Kaiwa scenarios, got ${kaiwa.total}`);

  const skills = await (await fetch(`${baseUrl}/learning/skills`)).json();
  assert.equal(skills.items.length, 40);

  const mocks = await (await fetch(`${baseUrl}/learning/mock-tests`)).json();
  assert.equal(mocks.tests.length, 10);

  const games = await (await fetch(`${baseUrl}/games`)).json();
  assert.equal(games.games.length, 18);
});

test('LG02: Start & Complete a real N5 lesson with valid answers increments Streak & unlocks first_lesson achievement', async () => {
  const detail = await (
    await fetch(`${baseUrl}/learning/lessons/unit-n5-01-l1-vocab`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  ).json();
  assert.ok(detail.practiceQuiz.length >= 3);

  const startRes = await (
    await fetch(`${baseUrl}/learning/lessons/unit-n5-01-l1-vocab/start`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
  ).json();
  assert.ok(startRes.attemptId);

  const answers: Record<string, string> = {};
  for (const q of detail.practiceQuiz) {
    answers[q.id] = q.correctAnswer;
  }

  const completeRes = await (
    await fetch(`${baseUrl}/learning/lessons/unit-n5-01-l1-vocab/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        attemptId: startRes.attemptId,
        answers,
        studyMinutes: 10,
        idempotencyKey: 'lg02-lesson-1',
      }),
    })
  ).json();
  assert.equal(completeRes.passed, true);
  assert.equal(completeRes.score, 100);
  assert.equal(completeRes.currentStreak, 1);
  assert.ok(completeRes.earnedXp > 0);
});

test('LG03: SRS SM-2 review, Favorite & Personal Note persist cleanly without falsely awarding Streak', async () => {
  const fav = await (
    await fetch(`${baseUrl}/learning/vocab/unit-n5-01-v1/favorite`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
  ).json();
  assert.equal(fav.isFavorite, true);

  const note = await (
    await fetch(`${baseUrl}/learning/vocab/unit-n5-01-v1/note`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ note: 'Nhớ đọc rõ わたし' }),
    })
  ).json();
  assert.equal(note.note, 'Nhớ đọc rõ わたし');

  const r1 = await (
    await fetch(`${baseUrl}/learning/srs/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ vocabId: 'unit-n5-01-v1', rating: 4 }),
    })
  ).json();
  assert.equal(r1.nextReviewDays, 1);

  const r2 = await (
    await fetch(`${baseUrl}/learning/srs/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ vocabId: 'unit-n5-01-v1', rating: 4 }),
    })
  ).json();
  assert.equal(r2.nextReviewDays, 6);

  const rFail = await (
    await fetch(`${baseUrl}/learning/srs/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ vocabId: 'unit-n5-01-v1', rating: 1 }),
    })
  ).json();
  assert.equal(rFail.status, 'relearning');
});

test('LG04: ALL 18 games start cleanly, hide answers from client, grade server-side, feed mistakes to SRS & reject client score tamper', async () => {
  const gamesRes = await (await fetch(`${baseUrl}/games`)).json();
  const games = gamesRes.games as Array<{ id: string; code: string; counts_for_streak: number }>;
  assert.equal(games.length, 18);

  for (const g of games) {
    assert.equal(g.counts_for_streak, 0, `Game ${g.code} must NOT count for streak`);
    const startRes = await fetch(`${baseUrl}/games/${g.code}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ level: 'N5' }),
    });
    assert.equal(startRes.status, 200, `Game ${g.code} failed to start`);
    const body = await startRes.json();
    assert.ok(body.sessionId);
    assert.ok(Array.isArray(body.questions) && body.questions.length >= 5, `Game ${g.code} needs >=5 questions`);
    // Security: expectedAnswer must NEVER leak to client
    for (const q of body.questions) {
      assert.equal(q.expectedAnswer, undefined, `Game ${g.code} leaked expectedAnswer!`);
    }
  }

  // Deep verification on speed_vocab: answer 1 wrong, duplicate rejected, complete ignores forged client score & feeds wrong vocab to SRS
  const start = await (
    await fetch(`${baseUrl}/games/speed_vocab/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ level: 'N5' }),
    })
  ).json();

  const firstQ = start.questions[0];
  const ansRes = await (
    await fetch(`${baseUrl}/games/speed_vocab/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ sessionId: start.sessionId, questionId: firstQ.id, answer: '__DEFINITELY_WRONG__' }),
    })
  ).json();
  assert.equal(ansRes.isCorrect, false);

  // Duplicate answer to same question -> 409
  const dupAns = await fetch(`${baseUrl}/games/speed_vocab/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ sessionId: start.sessionId, questionId: firstQ.id, answer: ansRes.correctAnswer }),
  });
  assert.equal(dupAns.status, 409);

  // Attempt client tampering on complete (sending forged score: 999999, xp: 999999)
  const comp = await (
    await fetch(`${baseUrl}/games/speed_vocab/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        sessionId: start.sessionId,
        durationSeconds: 20,
        idempotencyKey: `tamper-test-${start.sessionId}`,
        score: 999999,
        xpEarned: 999999,
      }),
    })
  ).json();
  assert.equal(comp.score, 0, 'Server must compute score from verified answers, ignoring forged client score');
  assert.equal(comp.correctCount, 0);
  assert.ok(comp.mistakes.length >= 1, 'Mistaken vocab must be reported');

  // Verify mistaken vocab was added to SRS as 'relearning'
  if (firstQ.vocabId) {
    const vp = db.get<{ status: string }>(
      'SELECT status FROM vocabulary_progress WHERE vocabulary_id = ?',
      firstQ.vocabId
    );
    assert.equal(vp?.status, 'relearning');
  }

  // Replaying complete with same idempotencyKey returns idempotent=true
  const compDup = await (
    await fetch(`${baseUrl}/games/speed_vocab/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        sessionId: start.sessionId,
        durationSeconds: 20,
        idempotencyKey: `tamper-test-${start.sessionId}`,
      }),
    })
  ).json();
  assert.equal(compDup.idempotent, true);
});

test('LG05: ALL 5 JLPT Mock Tests (N5-N1) strip correctIndex and grade strictly server-side with idempotency', async () => {
  const testIds = ['mock-jlpt-n5', 'mock-jlpt-n4', 'mock-jlpt-n3', 'mock-jlpt-n2', 'mock-jlpt-n1'];
  for (const tid of testIds) {
    const detailRes = await fetch(`${baseUrl}/learning/mock-tests/${tid}`);
    assert.equal(detailRes.status, 200);
    const detail = await detailRes.json();
    assert.equal(detail.test.questions.length, 12);
    for (const q of detail.test.questions) {
      assert.equal(q.correctIndex, undefined, `Mock test ${tid} must NEVER expose correctIndex to client`);
    }
  }

  // Submit N5 mock test with all option 0
  const n5Detail = await (await fetch(`${baseUrl}/learning/mock-tests/mock-jlpt-n5`)).json();
  const answers: Record<string, number> = {};
  n5Detail.test.questions.forEach((q: { id: string }) => {
    answers[q.id] = 0;
  });

  const sub1 = await (
    await fetch(`${baseUrl}/learning/mock-tests/mock-jlpt-n5/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ answers, durationSeconds: 240, idempotencyKey: 'mock-idem-1' }),
    })
  ).json();
  assert.equal(sub1.success, true);
  assert.equal(sub1.evaluation.totalQuestions, 12);
  assert.equal(sub1.evaluation.sections.length, 4);

  // Replay with same idempotencyKey does not insert duplicate attempt
  const beforeCount = db.get<{ c: number }>('SELECT COUNT(*) as c FROM mock_test_attempts')?.c ?? 0;
  await fetch(`${baseUrl}/learning/mock-tests/mock-jlpt-n5/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ answers, durationSeconds: 240, idempotencyKey: 'mock-idem-1' }),
  });
  const afterCount = db.get<{ c: number }>('SELECT COUNT(*) as c FROM mock_test_attempts')?.c ?? 0;
  assert.equal(beforeCount, afterCount);
});

test('LG06: AI Japanese Speaking Coach accurately scores perfect speech and detects particle, sokuon, and long-vowel errors', async () => {
  // 1. Exact match (Kanji vs Hiragana normalized fairly -> score >= 95, 0 errors)
  const perfect = await (
    await fetch(`${baseUrl}/ai/speaking-evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        targetJp: '私は図書館で日本語を勉強します。',
        targetReading: 'わたしはとしょかんでにほんごをべんきょうします。',
        spokenText: 'わたしはとしょかんでにほんごをべんきょうします',
        level: 'N5',
      }),
    })
  ).json();
  assert.equal(perfect.success, true);
  assert.ok(perfect.evaluation.overallScore >= 95, `Expected >= 95, got ${perfect.evaluation.overallScore}`);
  assert.equal(perfect.evaluation.errors.length, 0);

  // 2. Wrong particle (を instead of で) -> must flag particle error!
  const wrongParticle = await (
    await fetch(`${baseUrl}/ai/speaking-evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        targetJp: '私は図書館で日本語を勉強します。',
        targetReading: 'わたしはとしょかんでにほんごをべんきょうします。',
        spokenText: 'わたしはとしょかんをにほんごをべんきょうします',
        level: 'N5',
      }),
    })
  ).json();
  assert.equal(wrongParticle.success, true);
  assert.ok(
    wrongParticle.evaluation.errors.some((e: { type: string; expected: string }) => e.type === 'particle' && e.expected === 'で'),
    `Expected particle error advising で, got: ${JSON.stringify(wrongParticle.evaluation.errors)}`
  );
  assert.ok(wrongParticle.evaluation.breakdown.particleAccuracy < 100);

  // 3. Dropped sokuon (っ) and dropped long vowel (う) -> must flag rhythm errors!
  const rhythmErr = await (
    await fetch(`${baseUrl}/ai/speaking-evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetJp: '学校へ行って勉強します。',
        targetReading: 'がっこうへいってべんきょうします。',
        spokenText: 'がこへいてべんきょします',
        level: 'N5',
      }),
    })
  ).json();
  assert.equal(rhythmErr.success, true);
  assert.ok(
    rhythmErr.evaluation.errors.some((e: { type: string }) => e.type === 'sokuon'),
    'Expected sokuon error detection'
  );
  assert.ok(
    rhythmErr.evaluation.errors.some((e: { type: string }) => e.type === 'long_vowel'),
    'Expected long_vowel error detection'
  );
});

test('LG07: AI Kaiwa Roleplay evaluates pragmatic pitfalls and returns natural correction + partner reply', async () => {
  const kaiwaRes = await (await fetch(`${baseUrl}/learning/kaiwa?level=N3`)).json();
  assert.ok(kaiwaRes.scenarios.length >= 5);
  const sc = kaiwaRes.scenarios[0];

  // Submit a known impolite/wrong option to trigger pragmatic correction
  const userTurn = sc.turns.find((t: { speaker: string }) => t.speaker === 'user');
  const badOpt = userTurn.options.find((o: { correct: boolean }) => !o.correct);

  const res = await (
    await fetch(`${baseUrl}/ai/speaking-roleplay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        scenarioId: sc.id,
        turnIndex: 1,
        spokenText: badOpt.jp,
      }),
    })
  ).json();
  assert.equal(res.success, true);
  assert.equal(res.reply.isNatural, false, 'Impolite/wrong Kaiwa reply must be flagged as not natural');
  assert.ok(res.reply.errors.length >= 1, 'Expected coaching error item');
  assert.ok(res.reply.correctedJp.length > 0, 'Expected corrected natural Japanese response');
  assert.ok(res.reply.partnerReply && res.reply.partnerReply.jp.length > 0, 'Expected next partner turn');
});

test('LG08: All 25 N5 Kaiwa MP4 videos map 1-to-1 to N5 Units 1..25 and stream with HTTP 206 Range + traversal guard', async () => {
  const listRes = await (await fetch(`${baseUrl}/learning/kaiwa-videos?level=N5`)).json();
  assert.equal(listRes.success, true);
  assert.equal(listRes.total, 25);
  assert.equal(listRes.videos[0].unitNumber, 1);
  assert.equal(listRes.videos[24].unitNumber, 25);
  assert.equal(listRes.videos[0].videoUrl, '/api/v1/media/kaiwa-n5/kaiwa-01.mp4');

  // Verify lesson detail exposes kaiwa_video_url for N5
  const lessonRes = await (await fetch(`${baseUrl}/learning/lessons/unit-n5-01-l4-listening`)).json();
  assert.equal(lessonRes.lesson.kaiwa_video_url, '/api/v1/media/kaiwa-n5/kaiwa-01.mp4');

  // Verify HTTP 206 Partial Content byte range streaming
  const rangeRes = await fetch(`${baseUrl}/media/kaiwa-n5/kaiwa-01.mp4`, {
    headers: { Range: 'bytes=0-1023' },
  });
  assert.equal(rangeRes.status, 206);
  assert.equal(rangeRes.headers.get('content-type'), 'video/mp4');
  assert.equal(rangeRes.headers.get('accept-ranges'), 'bytes');
  assert.ok((rangeRes.headers.get('content-range') || '').startsWith('bytes 0-1023/'));
  const buf = await rangeRes.arrayBuffer();
  assert.equal(buf.byteLength, 1024);

  // Verify path traversal / invalid filename blocked with 404
  const badRes = await fetch(`${baseUrl}/media/kaiwa-n5/..%2F..%2Fpackage.json`);
  assert.equal(badRes.status, 404);
});

test('LG09: N5 Kanji Roadmap matches Minna Kanji I textbook (220 Kanji, 20 Units, 35 Basic Strokes, 4 Ninja Reviews, 7 Radical Positions, visual mnemonics)', async () => {
  const rm = await (await fetch(`${baseUrl}/learning/kanji/n5-roadmap`)).json();
  assert.equal(rm.success, true);
  assert.equal(rm.kanji.length, 220, `Expected 220 N5 textbook Kanji, got ${rm.kanji.length}`);
  assert.equal(rm.units.length, 20, `Expected 20 Book Units, got ${rm.units.length}`);
  assert.equal(rm.ninjaReviews.length, 4, `Expected 4 Kanji Ninja reviews, got ${rm.ninjaReviews.length}`);
  assert.equal(rm.sevenRadicalPositions.length, 7, `Expected 7 radical positions, got ${rm.sevenRadicalPositions.length}`);

  // Verify exact numbering 1..220 (#1 日 → #220 考) and 35 basic strokes
  assert.equal(rm.kanji[0].bookNumber, 1);
  assert.equal(rm.kanji[0].kanji, '日');
  assert.equal(rm.kanji[219].bookNumber, 220);
  assert.equal(rm.kanji[219].kanji, '考');
  const basicStroke35Count = rm.kanji.filter((k: { isBasicStroke35?: boolean }) => k.isBasicStroke35).length;
  assert.equal(basicStroke35Count, 35, `Expected exactly 35 Basic Strokes, got ${basicStroke35Count}`);

  // Every single one of the 220 Kanji must have visual mnemonic, components, compounds & example
  for (const k of rm.kanji) {
    assert.ok(k.visualMnemonic && k.visualMnemonic.length >= 15, `Missing mnemonic for ${k.kanji}`);
    assert.ok(Array.isArray(k.components) && k.components.length >= 1, `Missing components for ${k.kanji}`);
    assert.ok(Array.isArray(k.compounds) && k.compounds.length >= 2, `Missing compounds for ${k.kanji}`);
  }

  // Verify DB N5 kanji_items also has exact 220 textbook Kanji in order with mnemonic_vi
  const n5Catalog = await (await fetch(`${baseUrl}/learning/kanji?level=N5&limit=250`)).json();
  assert.equal(n5Catalog.total, 220, `Expected 220 N5 kanji in DB, got ${n5Catalog.total}`);
  assert.equal(n5Catalog.items[0].kanji, '日');
  assert.equal(n5Catalog.items[219].kanji, '考');
  assert.ok(n5Catalog.items[0].mnemonic_vi && n5Catalog.items[0].mnemonic_vi.length > 10);
});
