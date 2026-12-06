import test from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

process.env.DB_PATH = ':memory:';
process.env.DISABLE_RATE_LIMIT = '1';
process.env.NODE_ENV = 'test';

const { createApp } = await import('../server/app.ts');
const app = createApp({ attachErrorHandler: true, autoSeed: true });

let server: Server;
let baseUrl = '';
let userToken = '';
let adminToken = '';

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
        fullName: 'Học viên 2.0',
        displayName: 'V2Tester',
        email: 'v2.tester@hust.edu.vn',
        password: 'TestV2@2026',
        confirmPassword: 'TestV2@2026',
        agreeTerms: true,
      }),
    })
  ).json();
  userToken = reg.tokens.accessToken;

  const adm = await (
    await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@hust.edu.vn',
        password: 'Admin@123456',
      }),
    })
  ).json();
  adminToken = adm.tokens.accessToken;
});

test.after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

test('V2-01: Conjugation Drill Engine checks Group 1/2/3 forms accurately & auto-logs mistakes into Smart Mistake Notebook (SM-2)', async () => {
  const drillRes = await (await fetch(`${baseUrl}/v2/tools/conjugation-drill?form=te`)).json();
  assert.equal(drillRes.success, true);
  assert.ok(drillRes.drills.length >= 10);

  // Correct exception: 行く -> 行って
  const ok = await (
    await fetch(`${baseUrl}/v2/tools/conjugation-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ wordId: 'c3', targetForm: 'te', userAnswer: 'いって' }),
    })
  ).json();
  assert.equal(ok.correct, true);

  // Wrong answer -> must auto-insert into Smart Mistake Notebook
  const bad = await (
    await fetch(`${baseUrl}/v2/tools/conjugation-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ wordId: 'c3', targetForm: 'te', userAnswer: 'いいて' }),
    })
  ).json();
  assert.equal(bad.correct, false);

  const mistakes = await (
    await fetch(`${baseUrl}/v2/tools/mistakes`, { headers: { Authorization: `Bearer ${userToken}` } })
  ).json();
  assert.ok(mistakes.items.length >= 1, 'Mistake must be recorded automatically');
  assert.ok(mistakes.extendedKanji.length >= 10 && mistakes.extendedGrammar.length >= 10);

  const rev = await (
    await fetch(`${baseUrl}/v2/tools/mistakes/${mistakes.items[0].id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ rating: 5 }),
    })
  ).json();
  assert.equal(rev.success, true);
  assert.ok(rev.nextReviewDays >= 1);
});

test('V2-02: Pitch Accent, KanjiVG Strokes, Sentence X-Ray, Counters, Confusables & Graded Reader 1-Tap SRS', async () => {
  const pitch = await (await fetch(`${baseUrl}/v2/tools/pitch?reading=${encodeURIComponent('はし')}`)).json();
  assert.equal(pitch.pitch.downstep, 1);
  assert.ok(pitch.pitch.minimalPairNote.includes('Đũa'));

  const strokes = await (await fetch(`${baseUrl}/v2/tools/kanji-strokes/${encodeURIComponent('学')}?strokes=8`)).json();
  assert.equal(strokes.success, true);
  assert.ok(strokes.paths.length >= 1);

  const xray = await (
    await fetch(`${baseUrl}/v2/tools/parse-sentence`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sentence: '私は図書館で日本語を勉強しています。' }),
    })
  ).json();
  assert.equal(xray.success, true);
  assert.ok(xray.analysis.particleCount >= 3);

  const counters = await (await fetch(`${baseUrl}/v2/tools/counters`)).json();
  assert.ok(counters.families.length >= 8);

  const conf = await (await fetch(`${baseUrl}/v2/tools/confusables`)).json();
  assert.ok(conf.clusters.length >= 4 && conf.pairs.length >= 8);

  const readers = await (await fetch(`${baseUrl}/v2/tools/readers`)).json();
  assert.ok(readers.articles.length >= 5);

  const saveSrs = await (
    await fetch(`${baseUrl}/v2/tools/readers/save-srs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ word: '図書館', reading: 'としょかん', meaningVi: 'Thư viện' }),
    })
  ).json();
  assert.equal(saveSrs.success, true);
});

test('V2-03: Adaptive Placement Test, JLPT Countdown KPI, Daily Journal AI, OCR Extractor & Podcast/Voice Call AI', async () => {
  const plQs = await (await fetch(`${baseUrl}/v2/tools/placement/questions`)).json();
  assert.equal(plQs.questions.length, 15);
  const ans: Record<string, number> = {};
  plQs.questions.slice(0, 6).forEach((q: { id: string }) => {
    ans[q.id] = 0; // Ace N5 + N4 -> recommended N3!
  });
  const plSub = await (
    await fetch(`${baseUrl}/v2/tools/placement/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ answers: ans, targetExamDate: '2026-12-06' }),
    })
  ).json();
  assert.equal(plSub.result.recommendedLevel, 'N3');
  assert.ok(plSub.result.dailyLessonKpi >= 1 && plSub.result.dailySrsKpi >= 10);

  const journal = await (
    await fetch(`${baseUrl}/v2/tools/journal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        topicVi: 'Hôm nay tôi học tiếng Nhật',
        contentJp: '今日は図書館を勉強しました。楽しかったです',
        levelCode: 'N5',
      }),
    })
  ).json();
  assert.equal(journal.success, true);
  assert.ok(journal.entry.errors.length >= 1, 'Should detect missing period & particle error');
  assert.ok(journal.entry.correctedJp.includes('図書館で勉強'));

  const ocr = await (
    await fetch(`${baseUrl}/v2/tools/ocr-extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '図書館で日本語の新聞を読みます。' }),
    })
  ).json();
  assert.ok(ocr.matchedVocab.length >= 2 && ocr.matchedKanji.length >= 4);

  const pod = await (await fetch(`${baseUrl}/v2/tools/podcast-playlist?level=N5`)).json();
  assert.ok(pod.tracks.length >= 20);

  const vc = await (
    await fetch(`${baseUrl}/v2/ai/voice-call-turn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level: 'N5', topic: 'Tự giới thiệu', spokenText: 'はじめまして、ミンです。よろしくお願いします。' }),
    })
  ).json();
  assert.equal(vc.success, true);
  assert.ok(vc.turn.aiReplyJp.length > 0);
});

test('V2-04: Career Studio (Interview, Business Email, Keigo 3-Level), Custom Decks/Anki CSV, Live Arena/Clans & Admin Classrooms/Upload', async () => {
  // Interview detects 貴社 mistake
  const intEval = await (
    await fetch(`${baseUrl}/v2/career/interviews/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ trackId: 'int-it-brse', questionId: 'q2', answerJp: '貴社に入りたいです。了解です。' }),
    })
  ).json();
  assert.ok(intEval.evaluation.businessWarnings.length >= 2);

  // Email check & Keigo transform
  const emailRes = await (
    await fetch(`${baseUrl}/v2/career/email-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: '【ご報告】進捗連絡',
        body: '佐藤様\nいつもお世話になっております。確認いたしました。よろしくお願いいたします。',
      }),
    })
  ).json();
  assert.equal(emailRes.evaluation.score, 100);

  const keigo = await (
    await fetch(`${baseUrl}/v2/career/keigo-transform`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '見る' }),
    })
  ).json();
  assert.ok(keigo.result.honorific.includes('ご覧になる') && keigo.result.humble.includes('拝見'));

  // Custom Deck CRUD + Share Code + Anki CSV Export & Import
  const createdDeck = await (
    await fetch(`${baseUrl}/v2/decks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ title: 'Từ vựng AI Bách Khoa', category: 'IT', description: 'AI', levelCode: 'N3' }),
    })
  ).json();
  assert.equal(createdDeck.success, true);
  const imp = await (
    await fetch(`${baseUrl}/v2/decks/${createdDeck.deck.id}/import-csv`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ csvText: '人工知能,じんこうちのう,Trí tuệ nhân tạo\n機械学習,きかいがくしゅう,Học máy' }),
    })
  ).json();
  assert.equal(imp.importedCount, 2);

  const csvRes = await fetch(`${baseUrl}/v2/decks/${createdDeck.deck.id}/export-csv`);
  assert.equal(csvRes.status, 200);
  const csvBody = await csvRes.text();
  assert.ok(csvBody.includes('人工知能'));

  // Arena, Weekly Leagues & Study Clans
  const clanRes = await (
    await fetch(`${baseUrl}/v2/arena/clans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ name: 'Team HUST JLPT', slogan: 'Đỗ N2 trong năm nay' }),
    })
  ).json();
  assert.equal(clanRes.success, true);

  const arenaComp = await (
    await fetch(`${baseUrl}/v2/arena/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ levelCode: 'N5', mode: 'vocab', player1Score: 500, player2Score: 360 }),
    })
  ).json();
  assert.equal(arenaComp.won, true);

  // Admin Classrooms + Assignment + Video Upload RBAC check
  const forbiddenCls = await fetch(`${baseUrl}/v2/admin/classrooms`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  assert.equal(forbiddenCls.status, 403);

  const cls = await (
    await fetch(`${baseUrl}/v2/admin/classrooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ name: 'Lớp N5 K68', levelCode: 'N5', description: 'Học kỳ 1' }),
    })
  ).json();
  assert.equal(cls.success, true);

  const assign = await (
    await fetch(`${baseUrl}/v2/admin/classrooms/${cls.classroom.id}/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ unitId: 'unit-n5-01', title: 'Hoàn thành Bài 1', dueDate: '2026-12-20' }),
    })
  ).json();
  assert.equal(assign.success, true);
});
