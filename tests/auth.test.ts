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

function extractRefreshCookie(res: Response): string {
  const setCookie = res.headers.get('set-cookie') || '';
  const match = setCookie.match(/hust_refresh_token=([^;]+)/);
  return match ? `hust_refresh_token=${match[1]}` : '';
}

test.before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

let primaryToken = '';
let primaryCookie = '';
const primaryEmail = 'learner.at01@hust.edu.vn';
const primaryPass = 'HustPass@2026';

test('AT01: Register valid account creates user, access token & HttpOnly refresh cookie', async () => {
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Nguyễn Minh An',
      displayName: 'MinhAnHUST',
      email: primaryEmail,
      password: primaryPass,
      confirmPassword: primaryPass,
      agreeTerms: true,
      agreePrivacy: true,
    }),
  });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.ok(body.tokens?.accessToken);
  assert.equal(body.user.email, primaryEmail);
  assert.equal(body.user.password_hash, undefined);
  const setCookie = res.headers.get('set-cookie') || '';
  assert.ok(setCookie.includes('HttpOnly'), 'Refresh cookie must be HttpOnly');
  primaryToken = body.tokens.accessToken;
  primaryCookie = extractRefreshCookie(res);
  assert.ok(primaryCookie.includes('hust_refresh_token='));
});

test('AT02: Register duplicate email (case-insensitive) returns 409', async () => {
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Duplicate User',
      displayName: 'Dup',
      email: primaryEmail.toUpperCase(),
      password: primaryPass,
      confirmPassword: primaryPass,
      agreeTerms: true,
    }),
  });
  assert.equal(res.status, 409);
});

test('AT03: Register invalid email format returns 400', async () => {
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Test Invalid',
      displayName: 'Inv',
      email: 'not-an-email',
      password: primaryPass,
      confirmPassword: primaryPass,
      agreeTerms: true,
    }),
  });
  assert.equal(res.status, 400);
});

test('AT04: Register weak password returns 400', async () => {
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Weak Pass',
      displayName: 'Weak',
      email: 'weak@hust.edu.vn',
      password: '123',
      confirmPassword: '123',
      agreeTerms: true,
    }),
  });
  assert.equal(res.status, 400);
});

test('AT05: Register mismatched confirmPassword returns 400', async () => {
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Mismatch',
      displayName: 'Mis',
      email: 'mismatch@hust.edu.vn',
      password: primaryPass,
      confirmPassword: 'OtherPass@999',
      agreeTerms: true,
    }),
  });
  assert.equal(res.status, 400);
});

test('AT06: Register without agreeing to terms returns 400', async () => {
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'No Terms',
      displayName: 'NoTerms',
      email: 'noterms@hust.edu.vn',
      password: primaryPass,
      confirmPassword: primaryPass,
      agreeTerms: false,
    }),
  });
  assert.equal(res.status, 400);
});

test('AT07: Login with valid credentials returns 200 & sets cookie', async () => {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail, password: primaryPass, rememberMe: true }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(body.tokens?.accessToken);
  primaryToken = body.tokens.accessToken;
  primaryCookie = extractRefreshCookie(res);
});

test('AT08 & AT09: Wrong password and non-existent email return identical generic 401', async () => {
  const rWrong = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail, password: 'WrongPassword@1' }),
  });
  const rMissing = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'doesnotexist@hust.edu.vn', password: 'WrongPassword@1' }),
  });
  assert.equal(rWrong.status, 401);
  assert.equal(rMissing.status, 401);
  const bWrong = await rWrong.json();
  const bMissing = await rMissing.json();
  assert.equal(bWrong.message, bMissing.message);
});

test('AT10: Refresh token rotation succeeds once and rejects replay of old refresh token', async () => {
  const oldCookie = primaryCookie;
  const r1 = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: { Cookie: oldCookie },
  });
  assert.equal(r1.status, 200);
  const b1 = await r1.json();
  assert.ok(b1.tokens?.accessToken);
  const newCookie = extractRefreshCookie(r1);
  assert.ok(newCookie && newCookie !== oldCookie);
  primaryToken = b1.tokens.accessToken;
  primaryCookie = newCookie;

  // Replay old refresh token must fail (401)
  const rReplay = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: { Cookie: oldCookie },
  });
  assert.equal(rReplay.status, 401);

  // Re-login to get clean session after reuse detection
  const rRelogin = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail, password: primaryPass }),
  });
  const bRelogin = await rRelogin.json();
  primaryToken = bRelogin.tokens.accessToken;
  primaryCookie = extractRefreshCookie(rRelogin);
});

test('AT11: Protected /users/me blocks unauthenticated (401) and returns safe profile for authenticated', async () => {
  const unauth = await fetch(`${baseUrl}/users/me`);
  assert.equal(unauth.status, 401);

  const auth = await fetch(`${baseUrl}/users/me`, {
    headers: { Authorization: `Bearer ${primaryToken}` },
  });
  assert.equal(auth.status, 200);
  const body = await auth.json();
  assert.equal(body.user.email, primaryEmail);
  assert.equal(body.user.password_hash, undefined);
});

test('AT12: Update profile persists data and enforces 24h timezone change cooldown', async () => {
  const r1 = await fetch(`${baseUrl}/users/me`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${primaryToken}` },
    body: JSON.stringify({
      displayName: 'MinhAnUpdated',
      studyGoal: 'Đỗ JLPT N2 năm 2027',
      currentLevel: 'N4',
      targetLevel: 'N2',
      dailyTargetMinutes: 30,
      timezone: 'Asia/Tokyo',
      profileCompleted: true,
    }),
  });
  assert.equal(r1.status, 200);
  const b1 = await r1.json();
  assert.equal(b1.user.display_name, 'MinhAnUpdated');
  assert.equal(b1.user.timezone, 'Asia/Tokyo');
  assert.equal(b1.user.profile_completed, 1);

  // Immediate second timezone change must be rejected by anti-abuse cooldown
  const r2 = await fetch(`${baseUrl}/users/me`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${primaryToken}` },
    body: JSON.stringify({ timezone: 'America/New_York' }),
  });
  assert.ok(r2.status === 400 || r2.status === 429, `Expected 400/429 on immediate timezone switch, got ${r2.status}`);
});

test('AT13: Change password rejects wrong current password and updates on valid password', async () => {
  const bad = await fetch(`${baseUrl}/users/me/password`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${primaryToken}` },
    body: JSON.stringify({
      oldPassword: 'WrongCurrent@1',
      newPassword: 'NewPass@2026',
    }),
  });
  assert.equal(bad.status, 400);

  const ok = await fetch(`${baseUrl}/users/me/password`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${primaryToken}` },
    body: JSON.stringify({
      oldPassword: primaryPass,
      newPassword: 'NewPass@2026',
    }),
  });
  assert.equal(ok.status, 200);

  // Re-login with new password
  const relog = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail, password: 'NewPass@2026' }),
  });
  assert.equal(relog.status, 200);
  const b = await relog.json();
  primaryToken = b.tokens.accessToken;
  primaryCookie = extractRefreshCookie(relog);
});

test('AT14: Forgot password is non-enumerating and reset password updates credentials & revokes sessions', async () => {
  const f1 = await fetch(`${baseUrl}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail }),
  });
  const f2 = await fetch(`${baseUrl}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'nobody@hust.edu.vn' }),
  });
  assert.equal(f1.status, 200);
  assert.equal(f2.status, 200);
  const b1 = await f1.json();
  const b2 = await f2.json();
  assert.equal(b1.message, b2.message);
  assert.ok(b1.devResetToken, 'Dev/test mode exposes reset token for verification');

  const resetRes = await fetch(`${baseUrl}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: b1.devResetToken,
      newPassword: 'ResetPass@2026',
      confirmPassword: 'ResetPass@2026',
    }),
  });
  assert.equal(resetRes.status, 200);

  // Old access token session should be revoked now
  const oldCheck = await fetch(`${baseUrl}/users/me`, {
    headers: { Authorization: `Bearer ${primaryToken}` },
  });
  assert.equal(oldCheck.status, 401);

  const relog = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail, password: 'ResetPass@2026' }),
  });
  assert.equal(relog.status, 200);
  const bLog = await relog.json();
  primaryToken = bLog.tokens.accessToken;
  primaryCookie = extractRefreshCookie(relog);
});

test('AT15: Email verification resend & verify code validation', async () => {
  // Simulate pending verification state to exercise full verification lifecycle
  db.run('UPDATE users SET is_verified = 0 WHERE email = ?', primaryEmail);

  const resend = await fetch(`${baseUrl}/auth/resend-verification`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail }),
  });
  assert.equal(resend.status, 200);
  const bResend = await resend.json();
  assert.ok(bResend.devVerificationCode);

  const badCode = await fetch(`${baseUrl}/auth/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail, code: '000000' }),
  });
  assert.equal(badCode.status, 400);

  const goodCode = await fetch(`${baseUrl}/auth/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail, code: bResend.devVerificationCode }),
  });
  assert.equal(goodCode.status, 200);
});

test('AT16: Session list, logout single device & logout all devices', async () => {
  const listRes = await fetch(`${baseUrl}/auth/sessions`, {
    headers: { Authorization: `Bearer ${primaryToken}` },
  });
  assert.equal(listRes.status, 200);
  const listBody = await listRes.json();
  assert.ok(Array.isArray(listBody.sessions) && listBody.sessions.length >= 1);

  const logoutRes = await fetch(`${baseUrl}/auth/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${primaryToken}`, Cookie: primaryCookie },
  });
  assert.equal(logoutRes.status, 200);

  const afterLogout = await fetch(`${baseUrl}/users/me`, {
    headers: { Authorization: `Bearer ${primaryToken}` },
  });
  assert.equal(afterLogout.status, 401);

  // Login on 2 devices then logout-all
  const d1 = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail, password: 'ResetPass@2026' }),
  });
  const d2 = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail, password: 'ResetPass@2026' }),
  });
  const t1 = (await d1.json()).tokens.accessToken;
  const t2 = (await d2.json()).tokens.accessToken;

  const logoutAllRes = await fetch(`${baseUrl}/auth/logout-all`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${t1}` },
  });
  assert.equal(logoutAllRes.status, 200);

  const checkT2 = await fetch(`${baseUrl}/users/me`, { headers: { Authorization: `Bearer ${t2}` } });
  assert.equal(checkT2.status, 401);

  // Re-login for remaining tests
  const d3 = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail, password: 'ResetPass@2026' }),
  });
  primaryToken = (await d3.json()).tokens.accessToken;
});

test('AT17: Export user data JSON and update notification/motion settings', async () => {
  const sRes = await fetch(`${baseUrl}/users/me/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${primaryToken}` },
    body: JSON.stringify({ reduceMotion: true, reminderTime: '19:30', showRomaji: false }),
  });
  assert.equal(sRes.status, 200);
  const sBody = await sRes.json();
  assert.equal(sBody.settings.reduceMotion, true);
  assert.equal(sBody.settings.showRomaji, false);

  const expRes = await fetch(`${baseUrl}/users/me/export`, {
    headers: { Authorization: `Bearer ${primaryToken}` },
  });
  assert.equal(expRes.status, 200);
  const expBody = await expRes.json();
  assert.equal(expBody.data.profile.email, primaryEmail);
  assert.equal(expBody.data.profile.password_hash, undefined);
  assert.equal(expBody.data.developer, 'Code by: Cuongdev1108');
});

test('AT18: Guest progress merge & Delete account with password confirmation', async () => {
  const mergeRes = await fetch(`${baseUrl}/auth/guest-merge`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${primaryToken}` },
    body: JSON.stringify({ viewedVocabIds: ['unit-n5-01-v1', 'unit-n5-01-v2'] }),
  });
  assert.equal(mergeRes.status, 200);
  const mergeBody = await mergeRes.json();
  assert.equal(mergeBody.success, true);
  assert.equal(mergeBody.mergedVocabCount, 2);

  // Wrong password delete rejected
  const delWrong = await fetch(`${baseUrl}/users/me`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${primaryToken}` },
    body: JSON.stringify({ password: 'WrongPassword@1' }),
  });
  assert.equal(delWrong.status, 400);

  // Correct password delete succeeds and blocks re-login
  const delOk = await fetch(`${baseUrl}/users/me`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${primaryToken}` },
    body: JSON.stringify({ password: 'ResetPass@2026' }),
  });
  assert.equal(delOk.status, 200);

  const relog = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primaryEmail, password: 'ResetPass@2026' }),
  });
  assert.equal(relog.status, 401);
});
