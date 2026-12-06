# API Reference — HUST Nihongo

This document catalogs all **146 HTTP endpoints** across **11 Express routers** + **6 direct endpoints** in `server/app.ts`, plus the **WebSocket server (`/ws/arena`)**, verified directly from `server/routes/*.ts`, `server/app.ts`, and `server/services/arenaWsServer.ts`.

---

## 1. Conventions, Authentication & Error Format

- **Base URL (same-origin default):** `/api/v1` (configurable on frontend via `VITE_API_URL`).
- **Authentication:**
  - `None`: Public endpoint.
  - `Optional`: Uses `optionalAuthMiddleware`; enriches response with user progress if a valid `Authorization: Bearer <accessToken>` header is present.
  - `User`: Requires `authMiddleware` (valid HS256 JWT with `iss: hust-nihongo`, `aud: hust-nihongo-web`, active unrevoked `user_sessions` row, and `users.status = 'active'`).
  - `Admin`: Requires `authMiddleware` + `adminOnly` (`users.role === 'admin'`).
- **Global Baseline Rate Limit:** `300 requests / 60s` per user ID or IP on `/api/v1/*` (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `Retry-After` on `429`).
- **JSON Payload Limits:** `512 KB` default; `8 MB` on `/api/v1/v2/tools/ocr-extract`; `55 MB` on `/api/v1/v2/admin/videos/upload` (only parsed when an `Authorization: Bearer` header is present, then verified by `authMiddleware` + `adminOnly`).

### Standard Error Response (`server/middleware/errorHandler.ts`)

```json
{
  "success": false,
  "message": "Dữ liệu đầu vào không hợp lệ.",
  "code": "VALIDATION_ERROR",
  "details": {
    "email": ["Định dạng email không hợp lệ."]
  }
}
```

| HTTP Status | Error Code(s) | Trigger |
| --- | --- | --- |
| `400` | `VALIDATION_ERROR`, `INVALID_JSON`, `INVALID_MP4_SIGNATURE`, `CLIENT_ERROR` | Zod validation failure, malformed JSON body, invalid file signature, or invalid domain parameters. |
| `401` | `UNAUTHORIZED`, `SESSION_INVALID`, `TOKEN_EXPIRED` | Missing/expired Bearer token, revoked/deleted session, or invalid credentials. |
| `403` | `FORBIDDEN`, `CSRF_ORIGIN_REJECTED` | Insufficient RBAC role (`adminOnly`), BOLA ownership denial, suspended account, or disallowed `Origin`/`Referer`. |
| `404` | `NOT_FOUND` | Unknown `/api/*` route or missing resource/media file. |
| `409` | `CONFLICT` | Duplicate email, SQLite `UNIQUE` violation, or already-claimed resource. |
| `413` | `PAYLOAD_TOO_LARGE` | Request body exceeds route limit. |
| `416` | *(empty body + `Content-Range`)* | Unsatisfiable HTTP byte range on media streaming. |
| `429` | `RATE_LIMITED` | Rate limiter threshold exceeded (includes `Retry-After` header). |
| `500` | `SERVER_ERROR` | Sanitized internal error (never leaks stack traces or raw SQL errors). |
| `502` / `503` | *(JSON `error` message)* | Upstream Gemini API failure or missing `GEMINI_API_KEY`. |

---

## 2. System Health & Direct AI Endpoints (`server/app.ts` — 6 Endpoints)

| Method | Endpoint | Auth | Rate Limit | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | None | None | Health check returning status, product name, version, and ISO timestamp. |
| `GET` | `/api/v1/health` | None | Global | Versioned health check alias. |
| `POST` | `/api/v1/ai/tutor` | None | `20 / 1m` | AI Sensei Q&A (`question`, `level: N5..N1`, `mode: short\|detailed\|breakdown\|compare\|examples\|practice`, optional `lessonContext`). Requires `GEMINI_API_KEY` (returns `503` if unset). |
| `POST` | `/api/ai/tutor` | None | `20 / 1m` | Compatibility alias for `/api/v1/ai/tutor`. |
| `POST` | `/api/v1/ai/speaking-evaluate` | Optional | `60 / 1m` | Evaluates spoken Japanese (`targetJp`, `targetReading?`, `spokenText`, `level`, `context?`) for particles, long vowels, sokuon (`っ`), politeness, and pronunciation errors. |
| `POST` | `/api/v1/ai/speaking-roleplay` | Optional | `60 / 1m` | Evaluates a Kaiwa roleplay turn (`scenarioId`, `turnIndex`, `spokenText`) and returns natural corrections + partner reply. |

---

## 3. Authentication & Sessions (`/api/v1/auth` — 15 Endpoints)

Source: `server/routes/authRoutes.ts` (`authRateLimit = 25 / 15m`, `refreshRateLimit = 60 / 15m`).

| Method | Endpoint | Auth | Protection / Notes | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | None | `authRateLimit`, Zod | Register user (`fullName`, `displayName`, `email`, `password` min 8 chars with letter+digit, `agreeTerms: true`). Forces `role='user'`; sets `HttpOnly` refresh cookie. |
| `POST` | `/api/v1/auth/login` | None | `authRateLimit`, brute-force lockout | Authenticates user; returns generic `401` for both missing email and wrong password. |
| `POST` | `/api/v1/auth/refresh` | Cookie/Body | `verifySameOriginMiddleware`, `refreshRateLimit` | Rotates refresh token; revokes all user sessions on token reuse detection. |
| `POST` | `/api/v1/auth/logout` | User | Revokes current session | Logs out current session and clears `hust_refresh_token` cookie. |
| `POST` | `/api/v1/auth/logout-all` | User | Revokes all sessions | Logs out all active devices and clears cookie. |
| `POST` | `/api/v1/auth/forgot-password` | None | `authRateLimit`, non-enumerating | Creates SHA-256 hashed reset token (returns uniform `200`). |
| `POST` | `/api/v1/auth/reset-password` | None | `authRateLimit` | Validates reset token, updates password hash, revokes all prior sessions. |
| `POST` | `/api/v1/auth/verify-email` | None | `authRateLimit`, max 5 attempts | Verifies email code (`email`, `code`). |
| `POST` | `/api/v1/auth/resend-verification` | None | `authRateLimit`, non-enumerating | Re-issues verification code with uniform `200` response. |
| `GET` | `/api/v1/auth/sessions` | User | Owner only | Lists active device sessions (`device_info`, `ip_address`, `last_active_at`, `isCurrent`). |
| `DELETE` | `/api/v1/auth/sessions/:id` | User | Owner only | Revokes a specific device session. |
| `POST` | `/api/v1/auth/guest-merge` | User | Owner only | Safely merges local Guest Mode progress into the authenticated user account. |
| `GET` | `/api/v1/auth/me` | User | Compatibility alias | Returns authenticated user summary. |
| `PUT` | `/api/v1/auth/me` | User | Compatibility alias | Updates profile (`avatarUrl` scheme-filtered, 24h timezone cooldown). |
| `PUT` | `/api/v1/auth/me/password` | User | Compatibility alias | Changes password and revokes other sessions (or all if no `sessionId`). |

### Example: Register & Login Request / Response

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "fullName": "Nguyen Van A",
  "displayName": "MinhN5",
  "email": "learner@example.com",
  "password": "ExamplePass123",
  "confirmPassword": "ExamplePass123",
  "agreeTerms": true,
  "targetLevel": "N3",
  "timezone": "Asia/Ho_Chi_Minh"
}
```

```json
{
  "success": true,
  "user": {
    "id": "usr-...",
    "email": "learner@example.com",
    "display_name": "MinhN5",
    "role": "user",
    "current_level": "N5",
    "target_level": "N3"
  },
  "tokens": {
    "accessToken": "<JWT HS256 (2h)>",
    "refreshToken": "<JWT HS256 (30d)>"
  }
}
```

---

## 4. User Profile, Settings & Notifications (`/api/v1/users` — 11 Endpoints)

Source: `server/routes/userRoutes.ts` (all routes enforce `authMiddleware` and scope queries strictly to `req.user.id`).

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/users/me` | User | Returns user summary + settings. |
| `PUT` | `/api/v1/users/me` | User | Updates profile fields; validates `avatarUrl` (`http://`, `https://`, or `/...`); enforces 24h timezone cooldown. |
| `PUT` | `/api/v1/users/me/password` | User | Verifies `oldPassword`, updates bcrypt hash, revokes other sessions. |
| `PUT` | `/api/v1/users/me/email` | User | Changes email after verifying current password. |
| `DELETE` | `/api/v1/users/me` | User | Deletes user account after password confirmation (blocks self-deletion of `admin` accounts) and clears cookie. |
| `GET` | `/api/v1/users/me/export` | User | Exports complete personal data snapshot as JSON. |
| `GET` | `/api/v1/users/me/settings` | User | Retrieves notification, reminder, quiet hours, motion, haptic, and romaji settings. |
| `PUT` | `/api/v1/users/me/settings` | User | Updates settings (validated with `HH:MM` regex). |
| `GET` | `/api/v1/users/me/notifications` | User | Lists user notifications. |
| `PUT` | `/api/v1/users/me/notifications/:id/read` | User | Marks notification as read. |
| `DELETE` | `/api/v1/users/me/notifications/:id` | User | Deletes notification. |

---

## 5. Curriculum, SRS, Kanji, Skills & Mock Tests (`/api/v1/learning` — 23 Endpoints)

Source: `server/routes/learningRoutes.ts`.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/learning/levels` | Optional | Lists 5 JLPT levels (`N5`–`N1`) with completion stats if authenticated. |
| `GET` | `/api/v1/learning/levels/:levelCode/units` | Optional | Lists curriculum units for a JLPT level (`N5`: 25, `N4`: 25, `N3`: 15, `N2`: 12, `N1`: 10). |
| `GET` | `/api/v1/learning/units/:unitId/lessons` | Optional | Lists 4 lessons + dialogue & unit content for a unit. |
| `GET` | `/api/v1/learning/lessons` | Optional | Lists lessons with optional `level` / `unitId` filters. |
| `GET` | `/api/v1/learning/lessons/:lessonId` | Optional | Returns lesson detail, vocabulary/grammar/kanji items, and quiz questions (answers stripped). |
| `POST` | `/api/v1/learning/lessons/:lessonId/start` | User | Creates a server-tracked `lesson_attempts` session (`attemptId`). |
| `POST` | `/api/v1/learning/lessons/:lessonId/complete` | User | Server-grades submitted `answers` with `idempotencyKey`; updates Daily Streak, XP, Coins, Milestones & Achievements when score `>= min_pass_score`. |
| `GET` | `/api/v1/learning/vocabulary` | Optional | Paginated/searchable vocabulary catalog (`level`, `unitId`, `search`, `favoriteOnly`, `limit`, `offset`). |
| `GET` | `/api/v1/learning/srs/queue` | User | Returns SM-2 due/new vocabulary review queue for the user. |
| `POST` | `/api/v1/learning/srs/review` | User | Submits SM-2 rating (`vocabularyId`, `quality: 0..5`) and updates interval/ease factor. |
| `POST` | `/api/v1/learning/vocab/:vocabId/favorite` | User | Toggles favorite flag on a vocabulary item. |
| `PUT` | `/api/v1/learning/vocab/:vocabId/note` | User | Saves a personal study note on a vocabulary item. |
| `GET` | `/api/v1/learning/grammar` | Optional | Lists/searches 554 grammar points across N5–N1. |
| `GET` | `/api/v1/learning/kanji` | Optional | Lists/searches 2,330 Kanji items across N5–N1. |
| `GET` | `/api/v1/learning/kanji/n5-roadmap` | Optional | Returns the structured 220-Kanji N5 Academy payload (20 book units, 35 basic strokes, 4 Ninja Reviews, 7 radical positions, visual plates). |
| `GET` | `/api/v1/learning/kaiwa` | Optional | Lists 45 interactive Kaiwa roleplay scenarios (filterable by `level`). |
| `GET` | `/api/v1/learning/kaiwa-videos` | Optional | Lists N5 Kaiwa videos (`kaiwa-01`..`25`) + Admin-uploaded Kaiwa videos with synchronized subtitle cue metadata. |
| `GET` | `/api/v1/learning/skills` | Optional | Lists 40 four-skills exercises (`listening`, `reading`, `writing`, `speaking`). |
| `POST` | `/api/v1/learning/skills/:exerciseId/complete` | User | Submits/records a completed 4-skills exercise (idempotent). |
| `GET` | `/api/v1/learning/mock-tests` | Optional | Lists 10 JLPT mock tests (2 sets per level N5–N1) + user attempt history. |
| `GET` | `/api/v1/learning/mock-tests/:testId` | Optional | Fetches mock test questions with `correctIndex` stripped. |
| `POST` | `/api/v1/learning/mock-tests/:testId/submit` | User | Grades mock test strictly server-side with section scores, failing-score warnings (`< 19/60`), and idempotency. |
| `GET` | `/api/v1/learning/search` | Optional | Unified search across vocabulary, kanji, and grammar (`?q=...`). |

---

## 6. Progress, Daily Streak, Rewards & 18 Games (23 Endpoints)

### 6.1. Progress Analytics (`/api/v1/progress` — 4 Endpoints, `authMiddleware`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/progress/overview` | User | Aggregated XP, coins, lessons completed, words mastered, level progress, and streak summary. |
| `GET` | `/api/v1/progress/weekly` | User | 7-day rolling study minutes, lessons, and XP series. |
| `GET` | `/api/v1/progress/monthly` | User | 30-day rolling study series. |
| `GET` | `/api/v1/progress/history` | User | Filterable `study_sessions` ledger (`type`, `level`, `range`). |

### 6.2. Daily Streak (`/api/v1/streak` — 7 Endpoints, `authMiddleware`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/streak` | User | Current streak, longest streak, total study days, freezes remaining, studied-today flag, and local date. |
| `GET` | `/api/v1/streak/calendar` | User | Monthly heatmap (`?year=&month=`) with daily lessons, minutes, XP, words, games, and freeze status (never exposes future days). |
| `GET` | `/api/v1/streak/milestones` | User | User status across all 9 milestones (1..365 days). |
| `GET` | `/api/v1/streak/rewards` | User | Combined milestone states + XP/reward transaction history. |
| `POST` | `/api/v1/streak/rewards/:id/claim` | User | Atomically claims an unlocked milestone reward (single-claim enforced). |
| `GET` | `/api/v1/streak/history` | User | Detailed streak day history log. |
| `POST` | `/api/v1/streak/freeze` | User | Applies a Streak Freeze to protect missed yesterday (rejects abuse cases). |

### 6.3. Rewards & Leaderboard (`/api/v1/rewards` — 6 Endpoints)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/rewards/leaderboard` | Optional | Global learner leaderboard ordered by XP and streak. |
| `GET` | `/api/v1/rewards/milestones` | User | Lists 9 streak milestones and claim status. |
| `POST` | `/api/v1/rewards/milestones/:id/claim` | User | Claims milestone reward atomically. |
| `GET` | `/api/v1/rewards/achievements` | User | Lists 12 achievements with user unlock progress. |
| `GET` | `/api/v1/rewards/history` | User | Lists `reward_transactions` ledger entries. |
| `POST` | `/api/v1/rewards/exchange-freeze` | User | Exchanges earned Coins for an extra Streak Freeze atomically. |

### 6.4. Interactive Games (`/api/v1/games` — 6 Endpoints)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/games` | Optional | Lists all 18 official interactive game definitions. |
| `GET` | `/api/v1/games/user/history` | User | Returns authenticated user's past game sessions. |
| `GET` | `/api/v1/games/:id` | Optional | Returns metadata and rules for a single game. |
| `POST` | `/api/v1/games/:id/start` | User | Generates a server-stored game session (`sessionId`) and returns answer-stripped questions. |
| `POST` | `/api/v1/games/:id/answer` | User | Grades a single game answer on the server (`sessionId`, `questionId`, `answer`). |
| `POST` | `/api/v1/games/:id/complete` | User | Finalizes session, computes score/XP/Coins strictly server-side, logs mistakes to SRS, idempotent; never increments Daily Streak. |

---

## 7. HUST Nihongo 2.0 Advanced Endpoints (`/api/v1/v2` — 44 Endpoints)

Source: `server/routes/v2Routes.ts`. Route-specific rate limiters: `drillRateLimit` (`120/1m`), `aiV2RateLimit` (`25/1m`), `ocrRateLimit` (`15/5m`), `arenaCompleteRateLimit` (`15/15m`).

| Group | Method | Endpoint | Auth | Notes |
| --- | --- | --- | --- | --- |
| **Linguistics & Drills** | `GET` | `/api/v1/v2/tools/pitch` | None | Pitch accent contour lookup (`?word=`). |
| | `GET` | `/api/v1/v2/tools/kanji-strokes/:char` | None | KanjiVG vector stroke data (Japanese Unicode validated, cached). |
| | `GET` | `/api/v1/v2/tools/conjugation-drill` | None | Generates Group I/II/III verb & adjective conjugation drills (`?form=&level=&count=`). |
| | `POST` | `/api/v1/v2/tools/conjugation-check` | Optional | `drillRateLimit`; checks conjugation answer and logs errors into Smart Mistake Notebook if logged in. |
| | `GET` | `/api/v1/v2/tools/counters` | None | Japanese counters reference catalog. |
| | `GET` | `/api/v1/v2/tools/confusables` | None | Easily confused Japanese pairs reference catalog. |
| **Smart Mistakes (SM-2)** | `GET` | `/api/v1/v2/tools/mistakes` | User | Lists user's unified mistakes (`vocab`, `kanji`, `grammar`, `speaking`, `conjugation`, `exam`). |
| | `POST` | `/api/v1/v2/tools/mistakes` | User | Adds a custom/captured mistake into SM-2 review queue. |
| | `POST` | `/api/v1/v2/tools/mistakes/:id/review` | User | Submits SM-2 quality review for a mistake item. |
| **Graded Reader** | `GET` | `/api/v1/v2/tools/readers` | None | Lists 6 graded reader stories (N5–N1) with tap-to-lookup glossary tokens. |
| | `POST` | `/api/v1/v2/tools/readers/save-srs` | User | One-tap save of a reader vocabulary token into the user's SRS/mistake queue. |
| **Placement & Countdown** | `GET` | `/api/v1/v2/tools/placement/questions` | None | Fetches adaptive N5–N1 placement test questions. |
| | `POST` | `/api/v1/v2/tools/placement/submit` | User | Grades placement test and stores recommended JLPT level + KPIs. |
| | `GET` | `/api/v1/v2/tools/exam-plan` | User | Retrieves JLPT target exam countdown plan & daily KPIs. |
| | `PUT` | `/api/v1/v2/tools/exam-plan` | User | Updates target level & calendar-validated exam date (`YYYY-MM-DD`), recalculating daily lesson/SRS KPIs. |
| **Language Studio & AI** | `POST` | `/api/v1/v2/tools/parse-sentence` | None | `drillRateLimit`; X-Ray morphological/particle sentence breakdown (max 1,000 chars). |
| | `POST` | `/api/v1/v2/tools/ocr-extract` | None | `ocrRateLimit`, `8 MB` body limit; extracts Japanese text & glossary from uploaded image data. |
| | `GET` | `/api/v1/v2/tools/journal` | User | Lists user's daily 3-sentence Japanese journal history. |
| | `POST` | `/api/v1/v2/tools/journal` | User | `aiV2RateLimit`; scores and corrects a 3-sentence Japanese journal entry. |
| | `GET` | `/api/v1/v2/tools/podcast-playlist` | Optional | Generates hands-free Japanese listening/podcast playlist from curriculum. |
| | `POST` | `/api/v1/v2/ai/voice-call-turn` | Optional | `aiV2RateLimit`; processes one voice-call conversation turn with AI Sensei and summarizes grammar/particle feedback. |
| **Career Japanese** | `GET` | `/api/v1/v2/career/interviews` | None | Lists Japanese job interview scenarios. |
| | `POST` | `/api/v1/v2/career/interviews/evaluate` | Optional | `aiV2RateLimit`; evaluates interview answer for Keigo & clarity. |
| | `GET` | `/api/v1/v2/career/email-templates` | None | Lists Japanese business email templates. |
| | `POST` | `/api/v1/v2/career/email-check` | None | `drillRateLimit`; checks business email etiquette & honorifics. |
| | `GET` | `/api/v1/v2/career/keigo-presets` | None | Lists Keigo transformation presets. |
| | `POST` | `/api/v1/v2/career/keigo-transform` | None | `drillRateLimit`; transforms Japanese expressions across Casual / Polite (`丁寧語`) / Honorific (`尊敬語・謙譲語`). |
| **Custom Decks & Anki CSV** | `GET` | `/api/v1/v2/decks` | Optional | Lists public + starter decks (`deck-hust-it`, `deck-hust-mech`, `deck-hust-service`) + user's own decks. |
| | `POST` | `/api/v1/v2/decks` | User | Creates a new custom deck with share code. |
| | `POST` | `/api/v1/v2/decks/:deckId/cards` | User | Adds card; BOLA guard rejects non-owner edits to system (`user_id IS NULL`) or other users' decks (`403`); max 500 cards/deck. |
| | `GET` | `/api/v1/v2/decks/share/:code` | None | Looks up a public deck by share code. |
| | `GET` | `/api/v1/v2/decks/:deckId/export-csv` | Optional | Exports deck as Anki-compatible CSV with formula-injection neutralization (`'=` prefix); blocks private decks of other users (`403`). |
| | `POST` | `/api/v1/v2/decks/:deckId/import-csv` | User | `drillRateLimit`; imports up to 100 KB / 200 rows into an owned deck (BOLA checked). |
| **Live Arena, Leagues & Clans** | `GET` | `/api/v1/v2/arena/leagues` | Optional | Weekly League leaderboard (Bronze → HUST tier). |
| | `GET` | `/api/v1/v2/arena/clans` | Optional | Lists Study Clans with aggregated member streaks. |
| | `POST` | `/api/v1/v2/arena/clans` | User | Creates a Study Clan and assigns creator as owner. |
| | `POST` | `/api/v1/v2/arena/clans/join` | User | Joins a Study Clan by invite code. |
| | `GET` | `/api/v1/v2/arena/questions` | None | Returns practice/arena question set (`?level=&mode=`). |
| | `POST` | `/api/v1/v2/arena/complete` | User | `arenaCompleteRateLimit`; records match result (Zod score bounds `0..600`, idempotent by `roomCode`). |
| **Admin V2 (Classrooms & Videos)** | `GET` | `/api/v1/v2/admin/classrooms` | Admin | Lists classrooms & assignments. |
| | `POST` | `/api/v1/v2/admin/classrooms` | Admin | Creates classroom + writes `CLASSROOM_CREATE` to `admin_audit_logs`. |
| | `POST` | `/api/v1/v2/admin/classrooms/:id/assignments` | Admin | Assigns unit homework + writes `ASSIGNMENT_CREATE` audit log. |
| | `GET` | `/api/v1/v2/admin/videos` | Admin | Lists uploaded Kaiwa videos. |
| | `POST` | `/api/v1/v2/admin/videos/upload` | Admin | `authMiddleware` + `adminOnly` before `55 MB` parser; validates `video/mp4` MIME, Base64, MP4 `ftyp` magic bytes (offset 4..7), path containment, and writes `VIDEO_UPLOAD` audit log. |

---

## 8. HUST Nihongo 3.0 Practical Japan Endpoints (`/api/v1/v3` — 13 Endpoints)

Source: `server/routes/v3Routes.ts` (`kanaPracticeRateLimit = 120/1m`, `pomodoroRateLimit = 6/1h`).

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/v3/kana` | Optional | Returns full 104 Hiragana + 104 Katakana catalog, confusable pairs, and user mastery progress. |
| `POST` | `/api/v1/v3/kana/practice` | User | `kanaPracticeRateLimit`; records Kana quiz/writing mastery (never increments Daily Streak). |
| `GET` | `/api/v1/v3/onomatopoeia` | None | Returns 14 Japanese onomatopoeia/mimetic words (`擬音語・擬態語`). |
| `GET` | `/api/v1/v3/idioms` | None | Returns 10 Japanese body-part idioms (`慣用句・ことわざ`). |
| `GET` | `/api/v1/v3/noise-listening` | None | Returns 4 ambient-noise listening scenarios (JR Station, Konbini, Airport, Office). |
| `GET` | `/api/v1/v3/survival` | Optional | Returns 6 Japan Survival Simulator stages + user completion status. |
| `POST` | `/api/v1/v3/survival/:stageId/complete` | User | Marks survival stage completed with idempotent XP/Coin reward. |
| `GET` | `/api/v1/v3/resume` | User | Retrieves user's Japanese Rirekisho (`履歴書`) CV data with automatic `昭和/平成/令和` era conversion. |
| `PUT` | `/api/v1/v3/resume` | User | Saves/updates user's Rirekisho CV data to `japanese_resumes` (strict Zod bounds). |
| `GET` | `/api/v1/v3/worksheets` | Optional | Generates printable A4 `原稿用紙` Kanji practice or 1-page grammar cheat-sheet data from live N5–N1 DB rows. |
| `GET` | `/api/v1/v3/garden` | Optional | Returns Sakura tree growth stage (linked to real Daily Streak) + 8 Coin Shop items. |
| `POST` | `/api/v1/v3/garden/buy` | User | Atomically deducts Coins in a SQLite transaction to unlock a Sakura Garden item (rejects insufficient balance or duplicate purchase). |
| `POST` | `/api/v1/v3/pomodoro/complete` | User | `pomodoroRateLimit`; records Pomodoro focus session with `idempotencyKey` (minutes, XP, Coins; does not increment Daily Streak). |

---

## 9. Admin CMS (`/api/v1/admin` — 9 Endpoints) & Media Streaming (`/api/v1/media` — 2 Endpoints)

### 9.1. Admin CMS (`server/routes/adminRoutes.ts` — All require `authMiddleware` + `adminOnly`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/admin/analytics` | Real-time platform metrics (users, DAU/MAU, streaks, curriculum totals). |
| `GET` | `/api/v1/admin/users` | Paginated user management (`?search=&status=&page=&limit=`), strictly stripping `password_hash`. |
| `POST` | `/api/v1/admin/users/:userId/status` | Activates/suspends user with mandatory `reason`; revokes active sessions on suspension and writes `admin_audit_logs`. |
| `GET` | `/api/v1/admin/milestones` | Lists all 9 streak milestones configuration. |
| `PUT` | `/api/v1/admin/milestones/:milestoneId` | Updates milestone `xpReward`, `coinReward`, or `isActive` with mandatory `reason` + audit log. |
| `POST` | `/api/v1/admin/content/:type` | Creates CMS content (`vocabulary`, `grammar`, `kanji`, or `unit`) + audit log. |
| `DELETE` | `/api/v1/admin/content/:type/:id` | Deletes CMS content item with `reason` + audit log. |
| `GET` | `/api/v1/admin/streak-logs` | Lists recent `lesson_completion_events` for streak integrity auditing. |
| `GET` | `/api/v1/admin/audit-logs` | Lists immutable `admin_audit_logs` entries. |

### 9.2. Media Streaming (`server/routes/mediaRoutes.ts`)

| Method | Endpoint | Auth | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/media/kaiwa-n5/:filename` | None | Strict regex `^kaiwa-(0[1-9]\|1[0-9]\|2[0-5])\.mp4$`; streams 25 bundled N5 Kaiwa MP4 files with HTTP `206 Partial Content` (2 MB default chunk) and `416` guard. |
| `GET` | `/api/v1/media/uploads/:filename` | None | Strict regex `^upload-n[1-5]-u\d{2}\.mp4$` + `path.resolve` containment; streams Admin-uploaded Kaiwa MP4 files with HTTP `206` Range support. |

---

## 10. WebSocket Protocol (`/ws/arena`)

Source: `server/services/arenaWsServer.ts`.

- **Endpoint:** `ws://<host>:<port>/ws/arena` (use `wss://` behind TLS in production)
- **Guards:** `verifyClient` validates `Origin` via `isAllowedOrigin()`; `maxPayload = 16 KB`; `MAX_ROOMS = 200`; `ROOM_TTL_MS = 30 min`; 6-char hex random room codes.
- **Client → Server Frames (JSON):**
  - `{ "type": "create", "level": "N5", "mode": "vocab" | "kanji", "name": "Player 1" }`
  - `{ "type": "join", "roomCode": "A1B2C3", "name": "Player 2" }`
  - `{ "type": "score_update", "deltaScore": 100 }` *(server clamps delta to `0` or `100` and caps updates to `questions.length`)*
- **Server → Client Frames (JSON):**
  - `room_created`, `match_start`, `scores`, `opponent_left`, `error`
