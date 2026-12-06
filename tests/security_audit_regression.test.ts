import test from 'node:test';
import assert from 'node:assert/strict';
import http, { type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import { WebSocket } from 'ws';

process.env.DB_PATH = ':memory:';
process.env.DISABLE_RATE_LIMIT = '1';
process.env.NODE_ENV = 'test';

const { createApp } = await import('../server/app.ts');
const { db } = await import('../server/db/database.ts');
const { getJwtSecret, clearRateLimits } = await import('../server/middleware/auth.ts');
const { attachArenaWebSocketServer } = await import('../server/services/arenaWsServer.ts');
const { UPLOADED_VIDEO_DIR } = await import('../server/services/advancedLearningService.ts');

const app = createApp({ attachErrorHandler: true, autoSeed: true });

let server: Server;
let port = 0;
let baseUrl = '';
let userAToken = '';
let userAId = '';
let userACookie = '';
let userBToken = '';
let adminToken = '';

function extractRefreshCookie(res: Response): string {
  const sc = res.headers.get('set-cookie') || '';
  const m = sc.match(/hust_refresh_token=[^;]+/);
  return m ? m[0] : '';
}

test.before(async () => {
  await new Promise<void>((resolve) => {
    server = http.createServer(app);
    attachArenaWebSocketServer(server);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      port = addr.port;
      baseUrl = `http://127.0.0.1:${port}/api/v1`;
      resolve();
    });
  });

  // Register User A (attempting mass assignment of role/xp/coins)
  const regA = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Security User A',
      displayName: 'SecUserA',
      email: 'sec.user.a@hust.edu.vn',
      password: 'SecUserA@2026',
      confirmPassword: 'SecUserA@2026',
      agreeTerms: true,
      role: 'admin',
      xp: 999999,
      coins: 999999,
    }),
  });
  assert.equal(regA.status, 201);
  userACookie = extractRefreshCookie(regA);
  const bodyA = await regA.json();
  userAToken = bodyA.tokens.accessToken;
  userAId = bodyA.user.id;
  assert.equal(bodyA.user.role, 'user', 'Mass assignment on role must be ignored');
  assert.equal(bodyA.user.xp, 0, 'Mass assignment on xp must be ignored');

  // Register User B
  const regB = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Security User B',
      displayName: 'SecUserB',
      email: 'sec.user.b@hust.edu.vn',
      password: 'SecUserB@2026',
      confirmPassword: 'SecUserB@2026',
      agreeTerms: true,
    }),
  });
  const bodyB = await regB.json();
  userBToken = bodyB.tokens.accessToken;

  // Login Admin
  const adm = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@hust.edu.vn',
      password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123456',
    }),
  });
  adminToken = (await adm.json()).tokens.accessToken;
});

test.after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  // Clean up test MP4 artifact if created
  const testMp4 = path.join(UPLOADED_VIDEO_DIR, 'upload-n4-u25.mp4');
  if (fs.existsSync(testMp4)) {
    fs.unlinkSync(testMp4);
  }
});

test('SA01: Strict CORS allowlist, full HTTP Security Headers, Cache-Control no-store & CSRF Origin guard on /auth/refresh', async () => {
  // Untrusted origin must NOT be reflected
  const evilCors = await fetch(`${baseUrl}/health`, {
    headers: { Origin: 'https://evil-attacker.example' },
  });
  assert.equal(evilCors.headers.get('access-control-allow-origin'), null);
  assert.equal(evilCors.headers.get('x-powered-by'), null);
  assert.equal(evilCors.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(evilCors.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.equal(evilCors.headers.get('cross-origin-opener-policy'), 'same-origin');
  assert.equal(evilCors.headers.get('cross-origin-resource-policy'), 'same-origin');
  assert.ok((evilCors.headers.get('content-security-policy') || '').includes("frame-ancestors 'self'"));
  assert.ok((evilCors.headers.get('permissions-policy') || '').includes('geolocation=()'));

  // Trusted local dev origin allowed
  const okCors = await fetch(`${baseUrl}/health`, {
    headers: { Origin: 'http://localhost:5000' },
  });
  assert.equal(okCors.headers.get('access-control-allow-origin'), 'http://localhost:5000');

  // Sensitive endpoints must carry Cache-Control: no-store
  const meRes = await fetch(`${baseUrl}/users/me`, {
    headers: { Authorization: `Bearer ${userAToken}` },
  });
  assert.ok((meRes.headers.get('cache-control') || '').includes('no-store'));

  // Cross-origin CSRF refresh attempt blocked with 403
  const csrfRefresh = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: {
      Origin: 'https://evil-attacker.example',
      Cookie: userACookie,
    },
  });
  assert.equal(csrfRefresh.status, 403);
  const csrfBody = await csrfRefresh.json();
  assert.equal(csrfBody.code, 'CSRF_ORIGIN_REJECTED');
});

test('SA02: BOLA/IDOR blocked on system starter decks & private deck exports + CSV Formula Injection neutralized', async () => {
  // Ensure starter decks exist
  await fetch(`${baseUrl}/v2/decks`);

  // Regular user must NOT be able to mutate system starter deck (user_id IS NULL)
  const mutateStarter = await fetch(`${baseUrl}/v2/decks/deck-hust-it/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
    body: JSON.stringify({ frontJp: 'テスト', reading: 'てすと', meaningVi: 'Chèn trái phép' }),
  });
  assert.equal(mutateStarter.status, 403);

  const importStarter = await fetch(`${baseUrl}/v2/decks/deck-hust-it/import-csv`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
    body: JSON.stringify({ csvText: 'テスト,てすと,Trái phép' }),
  });
  assert.equal(importStarter.status, 403);

  // User A creates a deck & adds a formula-like card to verify CSV neutralization
  const created = await (
    await fetch(`${baseUrl}/v2/decks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
      body: JSON.stringify({ title: 'Private Deck A', category: 'IT', description: 'Test', levelCode: 'N5' }),
    })
  ).json();
  const deckId = created.deck.id;

  // User B must NOT be able to add cards to User A's deck
  const crossUserAdd = await fetch(`${baseUrl}/v2/decks/${deckId}/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userBToken}` },
    body: JSON.stringify({ frontJp: '横取り', reading: 'よこどり', meaningVi: 'IDOR attempt' }),
  });
  assert.equal(crossUserAdd.status, 403);

  // Add formula-prefixed card as owner
  const addFormula = await fetch(`${baseUrl}/v2/decks/${deckId}/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
    body: JSON.stringify({ frontJp: '=1+1', reading: '+SUM(A1)', meaningVi: '@malicious' }),
  });
  assert.equal(addFormula.status, 201);

  // Mark deck private and verify User B / anonymous cannot export it, while Owner can
  db.run('UPDATE custom_decks SET is_public = 0 WHERE id = ?', deckId);
  const anonExp = await fetch(`${baseUrl}/v2/decks/${deckId}/export-csv`);
  assert.equal(anonExp.status, 403);
  const userBExp = await fetch(`${baseUrl}/v2/decks/${deckId}/export-csv`, {
    headers: { Authorization: `Bearer ${userBToken}` },
  });
  assert.equal(userBExp.status, 403);

  const ownerExp = await fetch(`${baseUrl}/v2/decks/${deckId}/export-csv`, {
    headers: { Authorization: `Bearer ${userAToken}` },
  });
  assert.equal(ownerExp.status, 200);
  const csv = await ownerExp.text();
  assert.ok(csv.includes("\"'=1+1\""), 'CSV cell starting with = must be neutralized with leading quote');
  assert.ok(csv.includes("\"'+SUM(A1)\""), 'CSV cell starting with + must be neutralized');
  assert.ok(csv.includes("\"'@malicious\""), 'CSV cell starting with @ must be neutralized');
});

test('SA03: Admin Video Upload enforces RBAC, MP4 magic-byte signature validation & writes Admin Audit Log', async () => {
  // Anonymous blocked before parsing
  const anonUp = await fetch(`${baseUrl}/v2/admin/videos/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ levelCode: 'N4', unitNumber: 25, title: 'Hack', base64Data: 'AAAA' }),
  });
  assert.equal(anonUp.status, 401);

  // Regular user blocked with 403
  const userUp = await fetch(`${baseUrl}/v2/admin/videos/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
    body: JSON.stringify({ levelCode: 'N4', unitNumber: 25, title: 'Hack', base64Data: 'AAAA' }),
  });
  assert.equal(userUp.status, 403);

  // Admin uploading spoofed HTML data URI rejected
  const htmlSpoof = await fetch(`${baseUrl}/v2/admin/videos/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      levelCode: 'N4',
      unitNumber: 25,
      title: 'Spoofed HTML',
      base64Data: 'data:text/html;base64,' + Buffer.from('<script>alert(1)</script>').toString('base64'),
    }),
  });
  assert.equal(htmlSpoof.status, 400);

  // Admin uploading random non-MP4 bytes rejected (missing ftyp box)
  const fakeBytes = await fetch(`${baseUrl}/v2/admin/videos/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      levelCode: 'N4',
      unitNumber: 25,
      title: 'Fake MP4',
      base64Data: Buffer.from('NOT_A_REAL_MP4_HEADER_BYTES').toString('base64'),
    }),
  });
  assert.equal(fakeBytes.status, 400);
  assert.equal((await fakeBytes.json()).code, 'INVALID_MP4_SIGNATURE');

  // Admin uploading genuine ISO-BMFF MP4 ftyp header succeeds & logs VIDEO_UPLOAD audit entry
  const validMp4Header = Buffer.from([
    0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, // size + 'ftyp'
    0x69, 0x73, 0x6f, 0x6d, 0x00, 0x00, 0x02, 0x00, // 'isom'
    0x69, 0x73, 0x6f, 0x6d, 0x6d, 0x70, 0x34, 0x31, // 'isommp41'
  ]);
  const goodUp = await fetch(`${baseUrl}/v2/admin/videos/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      levelCode: 'N4',
      unitNumber: 25,
      title: 'N4 Kaiwa Unit 25 Valid',
      base64Data: 'data:video/mp4;base64,' + validMp4Header.toString('base64'),
    }),
  });
  assert.equal(goodUp.status, 201);

  const logs = await (
    await fetch(`${baseUrl}/admin/audit-logs`, { headers: { Authorization: `Bearer ${adminToken}` } })
  ).json();
  assert.ok(logs.logs.some((l: { action: string }) => l.action === 'VIDEO_UPLOAD'));
});

test('SA04: Anti-Farming / Business Logic Bounds (Arena, Pomodoro) & WebSocket CSWSH + Anti-Cheat', async () => {
  // Arena complete rejects out-of-range client score
  const badArena = await fetch(`${baseUrl}/v2/arena/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
    body: JSON.stringify({ levelCode: 'N5', mode: 'vocab', player1Score: 99999, player2Score: 0 }),
  });
  assert.equal(badArena.status, 400);

  // Arena complete enforces idempotency on duplicate roomCode
  const a1 = await (
    await fetch(`${baseUrl}/v2/arena/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
      body: JSON.stringify({ roomCode: 'ROOM-IDEMP-01', levelCode: 'N5', mode: 'vocab', player1Score: 500, player2Score: 300 }),
    })
  ).json();
  assert.equal(a1.idempotent, false);
  assert.equal(a1.xpEarned, 35);

  const a2 = await (
    await fetch(`${baseUrl}/v2/arena/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
      body: JSON.stringify({ roomCode: 'ROOM-IDEMP-01', levelCode: 'N5', mode: 'vocab', player1Score: 500, player2Score: 300 }),
    })
  ).json();
  assert.equal(a2.idempotent, true);
  assert.equal(a2.xpEarned, 0);

  // Pomodoro complete enforces idempotency on duplicate idempotencyKey
  const p1 = await (
    await fetch(`${baseUrl}/v3/pomodoro/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
      body: JSON.stringify({ minutes: 25, idempotencyKey: 'pomo-unique-001' }),
    })
  ).json();
  const xpAfterP1 = p1.totalXp;
  const p2 = await (
    await fetch(`${baseUrl}/v3/pomodoro/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
      body: JSON.stringify({ minutes: 25, idempotencyKey: 'pomo-unique-001' }),
    })
  ).json();
  assert.equal(p2.idempotent, true);
  assert.equal(p2.totalXp, xpAfterP1, 'Duplicate Pomodoro key must not double-credit XP');

  // WebSocket CSWSH: untrusted origin rejected during handshake
  const evilWsRejected = await new Promise<boolean>((resolve) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws/arena`, {
      headers: { Origin: 'https://evil-attacker.example' },
    });
    ws.on('unexpected-response', (_req, res) => {
      resolve(res.statusCode === 401 || res.statusCode === 403);
    });
    ws.on('error', () => resolve(true));
    ws.on('open', () => {
      ws.close();
      resolve(false);
    });
  });
  assert.equal(evilWsRejected, true, 'WebSocket must reject untrusted cross-origin upgrade (CSWSH)');

  // WebSocket anti-cheat: score_update with deltaScore=999999 must be clamped to 100
  const clampedScore = await new Promise<number>((resolve, reject) => {
    const ws1 = new WebSocket(`ws://127.0.0.1:${port}/ws/arena`, {
      headers: { Origin: 'http://localhost:5000' },
    });
    let ws2: WebSocket | null = null;
    ws1.on('error', reject);
    ws1.on('open', () => {
      ws1.send(JSON.stringify({ type: 'create', name: 'P1', level: 'N5', mode: 'vocab' }));
    });
    ws1.on('message', (raw) => {
      const m = JSON.parse(String(raw)) as { type: string; roomCode?: string; players?: Array<{ name: string; score: number }> };
      if (m.type === 'room_created' && m.roomCode) {
        assert.equal(m.roomCode.length, 6, 'Room code should be 6 hex chars');
        ws2 = new WebSocket(`ws://127.0.0.1:${port}/ws/arena`, {
          headers: { Origin: 'http://localhost:5000' },
        });
        ws2.on('open', () => {
          ws2!.send(JSON.stringify({ type: 'join', roomCode: m.roomCode, name: 'P2' }));
        });
      } else if (m.type === 'match_start') {
        ws1.send(JSON.stringify({ type: 'score_update', deltaScore: 999999 }));
      } else if (m.type === 'scores' && m.players) {
        const p1 = m.players.find((p) => p.name === 'P1');
        ws1.close();
        ws2?.close();
        resolve(p1?.score ?? -1);
      }
    });
  });
  assert.equal(clampedScore, 100, 'WebSocket arena must clamp forged deltaScore to 100');
});

test('SA05: JWT iss/aud pinning, deleted session rejection, avatarUrl XSS filter, non-enumerating resend & clean JSON errors', async () => {
  // Forged/legacy JWT without iss/aud must be rejected
  const legacyNoClaims = jwt.sign({ userId: userAId, type: 'access' }, getJwtSecret(), { expiresIn: '1h' });
  const rLegacy = await fetch(`${baseUrl}/users/me`, {
    headers: { Authorization: `Bearer ${legacyNoClaims}` },
  });
  assert.equal(rLegacy.status, 401);

  // JWT pointing to a deleted/non-existent sessionId must be rejected (CWE-613 fix)
  const ghostSessToken = jwt.sign(
    { userId: userAId, sessionId: 'sess-deleted-ghost', type: 'access' },
    getJwtSecret(),
    { algorithm: 'HS256', issuer: 'hust-nihongo', audience: 'hust-nihongo-web', expiresIn: '1h' }
  );
  const rGhost = await fetch(`${baseUrl}/users/me`, {
    headers: { Authorization: `Bearer ${ghostSessToken}` },
  });
  assert.equal(rGhost.status, 401);

  // Stored XSS URL schemes in avatarUrl rejected
  for (const badUrl of ['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', '//evil.example/a.png']) {
    const res = await fetch(`${baseUrl}/users/me`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
      body: JSON.stringify({ avatarUrl: badUrl }),
    });
    assert.equal(res.status, 400, `avatarUrl "${badUrl}" must be rejected`);
  }

  // Valid avatarUrl accepted
  const goodAv = await fetch(`${baseUrl}/users/me`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
    body: JSON.stringify({ avatarUrl: '/logo.png' }),
  });
  assert.equal(goodAv.status, 200);

  // Non-enumerating resend-verification returns uniform 200 even for non-existent email
  const nonExistent = await fetch(`${baseUrl}/auth/resend-verification`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'does-not-exist-999@hust.edu.vn' }),
  });
  assert.equal(nonExistent.status, 200);

  // Malformed JSON returns clean 400 INVALID_JSON without raw stack/parser leak
  const badJson = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"email": broken',
  });
  assert.equal(badJson.status, 400);
  const badJsonBody = await badJson.json();
  assert.equal(badJsonBody.code, 'INVALID_JSON');
});

test('SA06: Leagues/Clans SQL fix, Input Bounds, Impossible Calendar Dates, Path Traversal & Rate Limiter Verification', async () => {
  // Weekly Leagues & Study Clans must return 200 (SEC-018 SQL fix)
  const leagues = await fetch(`${baseUrl}/v2/arena/leagues`, {
    headers: { Authorization: `Bearer ${userAToken}` },
  });
  assert.equal(leagues.status, 200);
  const leaguesBody = await leagues.json();
  assert.ok(Array.isArray(leaguesBody.leaderboard) && leaguesBody.leaderboard.length >= 2);

  const clans = await fetch(`${baseUrl}/v2/arena/clans`, {
    headers: { Authorization: `Bearer ${userAToken}` },
  });
  assert.equal(clans.status, 200);

  // Oversized sentence X-Ray rejected
  const hugeSent = await fetch(`${baseUrl}/v2/tools/parse-sentence`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sentence: 'あ'.repeat(600) }),
  });
  assert.equal(hugeSent.status, 400);

  // Invalid exam date rejected
  const badPlan = await fetch(`${baseUrl}/v2/tools/exam-plan`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
    body: JSON.stringify({ targetExamLevel: 'N5', targetExamDate: 'not-a-date' }),
  });
  assert.equal(badPlan.status, 400);

  // Impossible calendar date in Rirekisho CV rejected
  const badBirth = await fetch(`${baseUrl}/v3/resume`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userAToken}` },
    body: JSON.stringify({ birthDate: '2026-02-31' }),
  });
  assert.equal(badBirth.status, 400);

  // Path traversal on media routes blocked with 404
  const pt1 = await fetch(`${baseUrl}/media/uploads/..%2F..%2F.env`);
  assert.equal(pt1.status, 404);
  const pt2 = await fetch(`${baseUrl}/media/kaiwa-n5/..%2Fserver.ts`);
  assert.equal(pt2.status, 404);

  // Verify Rate Limiter actually enforces 429 + Retry-After when enabled
  process.env.DISABLE_RATE_LIMIT = '0';
  clearRateLimits();
  let got429 = false;
  let hasRetryAfter = false;
  try {
    for (let i = 0; i < 20; i++) {
      const r = await fetch(`${baseUrl}/v2/tools/ocr-extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: '日本語' }),
      });
      if (r.status === 429) {
        got429 = true;
        hasRetryAfter = Boolean(r.headers.get('retry-after'));
        break;
      }
    }
  } finally {
    process.env.DISABLE_RATE_LIMIT = '1';
    clearRateLimits();
  }
  assert.equal(got429, true, 'Rate limiter must enforce 429 on burst requests');
  assert.equal(hasRetryAfter, true, '429 response must include Retry-After header');
});
