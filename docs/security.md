# Security Architecture & Audit Controls — HUST Nihongo

This document details the security controls implemented in **HUST Nihongo**, verified directly against the codebase and automated regression tests (`tests/admin_security.test.ts` and `tests/security_audit_regression.test.ts`). No system is claimed to be 100% invulnerable; all statements reflect verifiable code-level controls and clearly identify out-of-scope production infrastructure prerequisites.

---

## 1. Security Control Matrix

| Security Control | Implementation Details | Source Location | Status |
| --- | --- | --- | --- |
| **Authentication & JWT Integrity** | HS256-pinned JWT (`algorithms: ['HS256']`, `issuer: 'hust-nihongo'`, `audience: 'hust-nihongo-web'`). Access tokens expire in `2h` and stay strictly in frontend JS RAM (`src/api/client.ts`); never persisted in `localStorage` (also guarded by `scripts/lint.mjs`). | `server/middleware/auth.ts`, `src/api/client.ts`, `scripts/lint.mjs` | `IMPLEMENTED` |
| **Session Management & Token Reuse Detection** | Refresh tokens (`30d`) are stored in `HttpOnly; SameSite=Lax; Path=/api/v1/auth` cookies (`Secure` when `NODE_ENV=production`) and hashed with SHA-256 in `user_sessions`. Every authenticated request verifies session presence, non-revocation, and `expires_at`. Reusing a rotated refresh token revokes all user sessions immediately. | `server/middleware/auth.ts`, `server/routes/authRoutes.ts`, `server/services/authService.ts` | `IMPLEMENTED` |
| **Password Policy & Hashing** | Minimum 8 chars (max 128), letter + digit required; hashed with `bcryptjs` (cost factor `10`). Reset & email verification tokens are stored as SHA-256 hashes. Changing or resetting passwords revokes prior sessions. | `server/services/authService.ts` | `IMPLEMENTED` |
| **User Enumeration & Brute-Force Protection** | `/auth/login` returns identical generic `401` for non-existent email and wrong password; `/auth/forgot-password` and `/auth/resend-verification` return uniform `200`; account lockout + `authRateLimit` (`25 req / 15m`) protect auth endpoints. | `server/routes/authRoutes.ts`, `server/services/authService.ts` | `IMPLEMENTED` |
| **RBAC & BOLA / IDOR Defenses** | Two DB roles (`user`, `admin`) enforced via `authMiddleware` + `adminOnly`. User endpoints scope strictly to `req.user.id`. Custom Deck edits enforce owner-or-admin checks (protecting `user_id IS NULL` system starter decks) and block exporting another user's private decks (`is_public=0`). Admins cannot self-delete. | `server/middleware/auth.ts`, `server/routes/adminRoutes.ts`, `server/services/advancedLearningService.ts` | `IMPLEMENTED` |
| **CORS Strict Allowlist** | Rejects arbitrary cross-origin reflection with credentials. Only origins in `CORS_ALLOWED_ORIGINS` are permitted (plus `localhost` / `127.0.0.1` automatically when `NODE_ENV !== 'production'`). | `server/middleware/auth.ts` (`isAllowedOrigin`), `server/app.ts` | `IMPLEMENTED` |
| **CSRF Protection** | `verifySameOriginMiddleware` validates `Origin` and `Referer` against `isAllowedOrigin()` on cookie-authenticated `POST /api/v1/auth/refresh`, combined with `SameSite=Lax`. | `server/middleware/auth.ts`, `server/routes/authRoutes.ts` | `IMPLEMENTED` |
| **HTTP Security Headers & CSP** | Disables `X-Powered-By`; sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `COOP`, `CORP`, `Permissions-Policy`, `Content-Security-Policy`, production `HSTS`, and `Cache-Control: no-store` on `/auth`, `/users`, `/admin`, `/v2/admin`. | `server/app.ts` | `IMPLEMENTED` |
| **SQL Injection Prevention** | 100% of queries use parameterized placeholders (`?`) via `DatabaseSync.prepare()`. Foreign keys enabled (`PRAGMA foreign_keys = ON`). | `server/db/database.ts`, `server/services/*.ts` | `IMPLEMENTED` |
| **XSS & CSV Formula Injection Prevention** | Zero `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, `eval()`, or `new Function()` in `src/`. `avatarUrl` validates URL schemes (`http:`, `https:`, or internal `/...`). Anki CSV exports prefix cells starting with `=`, `+`, `-`, `@` with `'`. | `server/services/authService.ts`, `server/services/advancedLearningService.ts`, `src/` | `IMPLEMENTED` |
| **File Upload & Media Streaming Guards** | Pre-auth `55 MB` DoS guard rejects unauthenticated large payloads before parsing; `/v2/admin/videos/upload` runs `authMiddleware` + `adminOnly` first, checks `video/mp4` MIME, valid Base64, MP4 `ftyp` magic bytes at offset `4..7`, and `path.resolve` containment. Media streamer enforces strict filename regexes and `stream.on('error')`. | `server/app.ts`, `server/routes/v2Routes.ts`, `server/routes/mediaRoutes.ts`, `server/services/advancedLearningService.ts` | `IMPLEMENTED` |
| **WebSocket Security & Anti-Cheat** | `/ws/arena` verifies `Origin` (`verifyClient`), enforces `maxPayload: 16 KB`, caps rooms at `200` with 30-min TTL, clamps `deltaScore` to `0` or `100`, and limits updates to question count. Lesson, Game, Mock Test, Arena, and Pomodoro endpoints enforce server-side grading, Zod bounds, and idempotency keys. | `server/services/arenaWsServer.ts`, `server/services/gameService.ts`, `server/services/streakService.ts`, `server/routes/v2Routes.ts`, `server/routes/v3Routes.ts` | `IMPLEMENTED` |
| **Rate Limiting (Bounded Memory)** | In-memory bucket map capped at `5,000` keys with automatic expiry pruning; sets `X-RateLimit-*` and `Retry-After` headers. Global `300/min` + route buckets for Auth, Refresh, AI, Speaking, OCR, Drills, Arena, Kana, Pomodoro. Only skippable when `NODE_ENV=test` AND `DISABLE_RATE_LIMIT=true`. | `server/middleware/auth.ts`, `server/app.ts`, `server/routes/*.ts` | `IMPLEMENTED` |
| **PWA Service Worker Privacy** | `public/sw.js` caches ONLY an explicit allowlist of public, read-only catalog routes and static assets; bypasses any request containing `Authorization`, `/auth`, `/users`, `/admin`, `/srs`, `/mistakes`, `/journal`, `/resume`, `/progress`, `/streak`, `/rewards`, or `/media`. | `public/sw.js` | `IMPLEMENTED` |
| **Error Sanitization** | Normalizes JSON parser `SyntaxError` → `400 INVALID_JSON`, oversized bodies → `413 PAYLOAD_TOO_LARGE`, SQLite `UNIQUE` → `409 CONFLICT`, and generic `500 SERVER_ERROR` without stack traces. | `server/middleware/errorHandler.ts` | `IMPLEMENTED` |
| **Secrets & Production Seed Safety** | `.env*` (except `.env.example`), `hust_nihongo.db*`, `media/kaiwa-uploads/`, and `cache/` are excluded via `.gitignore`. Production refuses startup if `JWT_SECRET` < 16 chars and refuses seeding default admin/demo credentials unless `SEED_ADMIN_PASSWORD` / `SEED_DEMO_PASSWORD` (>= 12 chars) are explicitly supplied. | `.gitignore`, `server/middleware/auth.ts`, `server/db/seeds.ts` | `IMPLEMENTED` |
| **Admin Audit Trail** | User status changes, milestone edits, CMS CRUD, classroom/assignment creation, and video uploads write immutable records to `admin_audit_logs`. | `server/services/adminService.ts`, `server/services/advancedLearningService.ts` | `IMPLEMENTED` |

---

## 2. Verified Security Audit & Dependency Hygiene

- **Automated Security Regression Tests:** 10 dedicated security test cases (`SEC01`–`SEC04` in `tests/admin_security.test.ts` and `SA01`–`SA06` in `tests/security_audit_regression.test.ts`) pass alongside 47 functional tests (**57/57 PASS**).
- **Supply Chain (`npm audit`):** Unused `firebase` dependency was removed and transitive advisories patched (`0` vulnerabilities across 350 packages at audit time).
- **Full White-Box Audit Report:** See [HUST_Nihongo_Cybersecurity_Audit_Report.pdf](../HUST_Nihongo_Cybersecurity_Audit_Report.pdf) in the repository root for detailed finding-by-finding remediation evidence (`SEC-001` through `SEC-018`).

---

## 3. Production Security Prerequisites (Outside Local Repository Scope)

Before exposing HUST Nihongo to the public internet, deployers **must** configure:

1. **TLS / HTTPS Reverse Proxy** (Nginx, Caddy, or Cloudflare) so `HttpOnly; Secure` cookies and `WSS` (`/ws/arena`) operate over encrypted transport.
2. **Production Environment Variables:** `NODE_ENV=production`, `TRUST_PROXY=true`, cryptographically random `JWT_SECRET` (32+ bytes), exact `CORS_ALLOWED_ORIGINS`, and strong `SEED_ADMIN_PASSWORD` (>= 12 chars).
3. **Real Email Delivery (SMTP / Resend / SES):** Currently, email verification and password reset tokens are generated and hashed in SQLite; external SMTP dispatch is not yet wired in the repository.
4. **External Logging, Monitoring & Backups:** Automated encrypted daily backups of `hust_nihongo.db` and centralized alerting on `429` / `403` / `5xx` spikes.
5. **Multi-Instance Rate Limiting (if horizontally scaled):** Replace the single-process in-memory rate limiter map (`server/middleware/auth.ts`) with Redis if running multiple Node.js replicas.
