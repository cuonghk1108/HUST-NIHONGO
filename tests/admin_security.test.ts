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
let adminToken = '';
let learnerToken = '';
let learnerId = '';

test.before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
      resolve();
    });
  });

  const adminLogin = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@hust.edu.vn', password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123456' }),
  });
  adminToken = (await adminLogin.json()).tokens.accessToken;

  const reg = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Regular Learner',
      displayName: 'RegUser',
      email: 'regular.user@hust.edu.vn',
      password: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
      agreeTerms: true,
    }),
  });
  const regBody = await reg.json();
  learnerToken = regBody.tokens.accessToken;
  learnerId = regBody.user.id;
});

test.after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

test('SEC01: Security headers & RBAC enforce 401 for anonymous and 403 for non-admin on /admin/*', async () => {
  const health = await fetch(`${baseUrl}/health`);
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
  assert.ok(health.headers.get('referrer-policy'));

  const anonAdmin = await fetch(`${baseUrl}/admin/analytics`);
  assert.equal(anonAdmin.status, 401);

  const userAdmin = await fetch(`${baseUrl}/admin/analytics`, {
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  assert.equal(userAdmin.status, 403);
});

test('SEC02: Admin analytics & users list return real metrics and NEVER leak password_hash', async () => {
  const anRes = await fetch(`${baseUrl}/admin/analytics`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(anRes.status, 200);
  const anBody = await anRes.json();
  assert.equal(anBody.analytics.contentCounts.lessons, 348);
  assert.equal(anBody.analytics.contentCounts.games, 18);

  const uRes = await fetch(`${baseUrl}/admin/users`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(uRes.status, 200);
  const uBody = await uRes.json();
  assert.ok(uBody.users.length >= 3);
  for (const u of uBody.users) {
    assert.equal(u.password_hash, undefined, 'Admin user listing must NEVER expose password_hash');
  }
});

test('SEC03: Admin suspending user requires reason, revokes target sessions, blocks login & writes Audit Log', async () => {
  const noReason = await fetch(`${baseUrl}/admin/users/${learnerId}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ status: 'suspended', reason: '' }),
  });
  assert.equal(noReason.status, 400);

  const withReason = await fetch(`${baseUrl}/admin/users/${learnerId}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ status: 'suspended', reason: 'Vi phạm nội quy kiểm thử bảo mật' }),
  });
  assert.equal(withReason.status, 200);

  // Target user's existing token is immediately revoked!
  const targetCheck = await fetch(`${baseUrl}/users/me`, {
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  assert.equal(targetCheck.status, 401);

  // Target user cannot login while suspended
  const loginCheck = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'regular.user@hust.edu.vn', password: 'UserPass@2026' }),
  });
  assert.equal(loginCheck.status, 403);
});

test('SEC04: Admin CMS Content CRUD & Milestone update require reason and persist to Audit Logs', async () => {
  const createRes = await fetch(`${baseUrl}/admin/content/vocabulary`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      levelCode: 'N5',
      kanji: '工科大学',
      hiragana: 'こうかだいがく',
      vietnamese_meaning: 'Đại học Bách khoa',
      reason: 'Bổ sung từ vựng thương hiệu HUST',
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.ok(created.id);

  const delRes = await fetch(`${baseUrl}/admin/content/vocabulary/${created.id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ reason: 'Dọn dữ liệu kiểm thử CMS' }),
  });
  assert.equal(delRes.status, 200);

  const msRes = await fetch(`${baseUrl}/admin/milestones/ms-1`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ xpReward: 15, coinReward: 12, isActive: true, reason: 'Điều chỉnh thưởng sự kiện' }),
  });
  assert.equal(msRes.status, 200);

  const logsRes = await fetch(`${baseUrl}/admin/audit-logs`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const logsBody = await logsRes.json();
  const actions = logsBody.logs.map((l: { action: string }) => l.action);
  assert.ok(actions.includes('USER_STATUS_CHANGE'));
  assert.ok(actions.includes('CONTENT_CREATE'));
  assert.ok(actions.includes('CONTENT_DELETE'));
  assert.ok(actions.includes('MILESTONE_UPDATE'));
});
