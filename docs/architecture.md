# System Architecture — HUST Nihongo

This document provides a technical overview of the **HUST Nihongo** architecture verified directly from the repository source code (`server.ts`, `server/app.ts`, `server/db/`, `server/routes/`, `server/services/`, `src/`, `public/sw.js`, and `capacitor.config.ts`).

---

## 1. Architectural Style

HUST Nihongo is implemented as a **Client–Server Modular Monolith** combining:

1. **Single-Page Application (SPA) + Progressive Web App (PWA)** (`src/`, `public/manifest.json`, `public/sw.js`) built with React 19, TypeScript (Strict Mode), React Router v7, and Tailwind CSS v4.
2. **Layered REST API + Real-Time WebSocket Server** (`server.ts`, `server/app.ts`, `server/routes/`, `server/services/`, `server/middleware/`) built on Node.js native HTTP + Express 4 + `ws`.
3. **Embedded Relational Persistence Layer** (`server/db/database.ts`, `server/db/schema.sql`) powered by Node.js built-in `node:sqlite` (`DatabaseSync`) with WAL journaling, foreign keys enabled, and atomic `BEGIN IMMEDIATE` / `SAVEPOINT` transactions.
4. **Hybrid Mobile Packaging Target** (`capacitor.config.ts`, `android/`) configured to package `dist/` as an Android Capacitor application (`appId: vn.edu.hust.nihongo`).

In **development** (`npm run dev`), `server.ts` mounts Vite in `middlewareMode: true` directly inside the Express server so the SPA, REST API (`/api/v1/*`), media streamer (`/api/v1/media/*`), and WebSocket server (`/ws/arena`) share one port and origin. In **production** (`npm start`), `server.ts` serves static assets compiled into `dist/` alongside the API and WebSocket server.

---

## 2. High-Level System Architecture

The diagram below shows all runtime components, protocol boundaries, and external integrations present in the repository.

```mermaid
flowchart TB
  subgraph Client["Client Layer (Browser / PWA / Capacitor WebView)"]
    SPA["React 19 SPA\n37 Routes • In-Memory Access Token"]
    SW["PWA Service Worker (public/sw.js)\nPublic Catalog Offline Cache Only"]
    WSClient["Arena WebSocket Client\n/ws/arena"]
  end

  subgraph Edge["Edge Middleware Layer (server/app.ts & server/middleware/)"]
    CORS["CORS Allowlist\nisAllowedOrigin()"]
    Headers["Security Headers + CSP\nHSTS (prod) • no-store"]
    BodyGuard["Route-Scoped JSON Limits\n512KB / 8MB OCR / 55MB Auth Admin"]
    RateLimit["Bounded Rate Limiters\n300 req/min Global + Route Buckets"]
    AuthMW["JWT HS256 (iss/aud) + Session Check\n+ RBAC (adminOnly) + CSRF Origin Guard"]
  end

  subgraph Core["Application Core (server/routes/ & server/services/)"]
    Routers["11 Express v1 Routers\n+ 6 Direct Health/AI Endpoints"]
    Services["10 Domain Services\nAuth • Learning • Streak • Reward • Game\nAdmin • Advanced V2 • Linguistics • Speaking"]
    Media["HTTP 206 Range Streamer\nmediaRoutes.ts"]
    ArenaWS["WebSocket Server\narenaWsServer.ts (16KB maxPayload)"]
  end

  subgraph Data["Persistence & External Integrations"]
    SQLite[("SQLite 3 (node:sqlite)\nhust_nihongo.db\n47 Tables • 17 Indexes • WAL")]
    LocalMedia["Local File Storage\nmedia/kaiwa-n5/ (25 MP4)\nmedia/kaiwa-uploads/"]
    Gemini["Google Gemini API\n@google/genai (Optional)"]
    KanjiVG["KanjiVG SVG Upstream\n3.5s Timeout + Local Cache"]
  end

  SPA -->|HTTPS/JSON + HttpOnly Cookie| CORS
  SW -->|GET Public Catalog Only| CORS
  WSClient -->|WS/WSS Upgrade + Origin Check| ArenaWS

  CORS --> Headers --> BodyGuard --> RateLimit --> AuthMW
  AuthMW --> Routers
  AuthMW --> Media
  Routers --> Services
  ArenaWS --> Services

  Services -->|Parameterized SQL| SQLite
  Media -->|Strict Filename Regex + fs.createReadStream| LocalMedia
  Services -->|Save Validated ftyp MP4| LocalMedia
  Services -.->|If GEMINI_API_KEY set| Gemini
  Services -.->|Japanese Unicode Only| KanjiVG
```

---

## 3. Component Design & Responsibility Boundaries

### 3.1. Backend Layered Structure (`server/`)

| Layer | Files | Responsibility |
| --- | --- | --- |
| **Bootstrap** | `server.ts`, `server/index.ts`, `server/app.ts` | Loads `.env`, runs idempotent DB seeding (`ensureDatabaseSeeded`), mounts security middleware, registers 11 routers + 6 direct endpoints, binds Vite (dev) or `dist/` (prod), attaches `/ws/arena`. |
| **Middleware** | `server/middleware/auth.ts`, `server/middleware/errorHandler.ts` | JWT HS256 signing/verification (`iss`/`aud` pinned), `user_sessions` revocation/expiry lookup, `adminOnly` RBAC guard, `verifySameOriginMiddleware` CSRF guard, bounded in-memory rate limiting, centralized error normalization (`AppError`, `ZodError`, `INVALID_JSON`, `PAYLOAD_TOO_LARGE`, `CONFLICT`). |
| **Routes** | `server/routes/*.ts` (11 files) | HTTP binding, request parsing, Zod schema validation, route-level rate limiting and RBAC guards, cookie handling. |
| **Domain Services** | `server/services/*.ts` (10 files) | Pure business logic, server-side grading, SM-2 spaced repetition calculation, timezone-aware Daily Streak state machine, atomic Coin/Reward ledgers, anti-cheat enforcement, audit logging, linguistics & AI orchestration. |
| **Data & Curriculum** | `server/db/database.ts`, `schema.sql`, `seeds.ts`, `curriculum/*` | SQLite connection & WAL setup, 57 idempotent `ALTER TABLE` column migrations, transaction manager (`BEGIN IMMEDIATE` / `SAVEPOINT`), N5–N1 curriculum catalogs and idempotent seeder. |

### 3.2. Frontend Architecture (`src/`)

| Layer | Files | Responsibility |
| --- | --- | --- |
| **Entry & Shell** | `src/main.tsx`, `src/App.tsx`, `src/components/AppShell.tsx`, `ErrorBoundary.tsx`, `SplashGate.tsx` | Registers `/sw.js` in production builds, defines 37 client routes with `ShellRoute`, `AuthOnlyRoute`, `AdminRoute`, and `GuestOrPublicRoute` guards, renders mobile-first navigation shell. |
| **State Contexts** | `src/context/AuthContext.tsx`, `src/context/StreakContext.tsx` | Manages authenticated session hydration (via silent refresh cookie), Guest Mode state & merge flow, and synchronized Daily Streak state across views. |
| **Typed API Clients** | `src/api/client.ts` + 8 domain clients (`authApi`, `learningApi`, `streakApi`, `rewardApi`, `gameApi`, `adminApi`, `v2Api`, `v3Api`) | Keeps JWT Access Token strictly in JavaScript RAM (never `localStorage`), automatically sends `credentials: 'include'`, deduplicates concurrent 401 silent refreshes via `refreshPromise`. |
| **Pages & Modules** | `src/pages/*.tsx` (30 files) & `src/components/` | Feature views covering N5–N1 curriculum, 220 N5 Kanji Academy, SRS, 18 Games, JLPT Mock Tests, AI Tutor/Speaking Coach, V2 Advanced Studio/Career/Arena, V3 Kana/Expressions/Japan-Life/Sakura Garden, Profile, and Admin CMS. |

---

## 4. Authentication & Token Rotation Data Flow

Access tokens are stored exclusively in browser memory (`src/api/client.ts`). Long-lived sessions rely on an `HttpOnly`, `SameSite=Lax` cookie (`hust_refresh_token`, `Secure` in production, scoped to `/api/v1/auth`) backed by SHA-256 hashes in `user_sessions`.

```mermaid
sequenceDiagram
  actor User
  participant SPA as React SPA (src/api/client.ts)
  participant Auth as Express Auth Router (/api/v1/auth)
  participant DB as SQLite (users & user_sessions)

  User->>SPA: Submit email + password
  SPA->>Auth: POST /api/v1/auth/login (rate-limited 25/15m)
  Auth->>DB: Verify bcryptjs hash + status='active'
  Auth->>DB: INSERT user_sessions (SHA-256 refresh hash)
  Auth-->>SPA: 200 OK { accessToken (2h) } + Set-Cookie hust_refresh_token (HttpOnly, 30d)
  SPA->>SPA: Store accessToken in RAM only

  Note over SPA,Auth: Subsequent API call when accessToken expires
  SPA->>Auth: GET /api/v1/users/me (expired Bearer)
  Auth-->>SPA: 401 TOKEN_EXPIRED
  SPA->>Auth: POST /api/v1/auth/refresh (Origin checked + HttpOnly Cookie)
  Auth->>DB: Match SHA-256 hash in user_sessions
  alt Valid current refresh token
    Auth->>DB: Rotate refresh_token hash in user_sessions
    Auth-->>SPA: 200 OK { new accessToken } + rotated HttpOnly cookie
    SPA->>Auth: Retry original request with new Bearer
  else Reused / already rotated token detected
    Auth->>DB: Revoke ALL user_sessions for user_id
    Auth-->>SPA: 401 + Clear-Cookie (Token Reuse Detection)
  end
```

---

## 5. Core Business Workflow: Verified Lesson Completion & Daily Streak

To prevent streak inflation or replay attacks, Daily Streak can **only** advance through a server-tracked, server-graded lesson completion that passes the minimum score threshold (default `>= 60%`) with a unique `idempotencyKey`. Mini-games, Kana drills, SRS reviews, and Pomodoro sessions explicitly do **not** increment Daily Streak.

```mermaid
flowchart TD
  Start(["Learner opens Lesson (/lessons/:lessonId)"]) --> Init["POST /api/v1/learning/lessons/:id/start\nCreates lesson_attempts row (in_progress)"]
  Init --> Study["Learner studies Vocab / Grammar / Kanji\nand submits Quiz answers + idempotencyKey"]
  Study --> Submit["POST /api/v1/learning/lessons/:id/complete"]
  Submit --> CheckIdem{"idempotency_key\nalready recorded?"}
  CheckIdem -->|Yes| ReturnIdem["Return existing result\n(0 duplicate XP / 0 streak bump)"]
  CheckIdem -->|No| Grade["Server grades answers against\nlessons.quiz_json (client score ignored)"]
  Grade --> PassCheck{"Score >= min_pass_score\n(default 60%)?"}
  PassCheck -->|No| FailOut["Record attempt (failed)\n0 XP • Streak unchanged"]
  PassCheck -->|Yes| Tx["BEGIN IMMEDIATE Transaction"]
  Tx --> LocalDate["Compute user local_date using\nuser_profiles.timezone (anti-rollback check)"]
  LocalDate --> UpdateStreak["Upsert streak_days + update user_streaks\n(1st valid lesson today increments streak;\n2nd+ same day keeps streak constant)"]
  UpdateStreak --> Rewards["Award XP/Coins + reward_transactions\nUnlock eligible Milestones (1..365d) & Achievements"]
  Rewards --> Commit["COMMIT + Return updated streak & rewards"]
```

---

## 6. Real-Time Live Arena WebSocket Flow (`/ws/arena`)

```mermaid
sequenceDiagram
  participant P1 as Player 1 Browser
  participant WS as arenaWsServer.ts (/ws/arena)
  participant P2 as Player 2 Browser
  participant API as POST /api/v1/v2/arena/complete

  P1->>WS: WS Upgrade (verifyClient checks isAllowedOrigin)
  P1->>WS: { type: "create", level: "N5", mode: "vocab", name }
  WS-->>P1: { type: "room_created", roomCode (6 hex chars) }

  P2->>WS: WS Upgrade (Origin verified)
  P2->>WS: { type: "join", roomCode, name }
  WS-->>P1: { type: "match_start", players, questions }
  WS-->>P2: { type: "match_start", players, questions }

  loop Each question (max updates = questions.length)
    P1->>WS: { type: "score_update", deltaScore }
    Note over WS: Server clamps deltaScore to 0 or 100\nMax payload 16 KB • Max 200 rooms • 30m TTL
    WS-->>P1: { type: "scores", players }
    WS-->>P2: { type: "scores", players }
  end

  P1->>API: POST /api/v1/v2/arena/complete (Bearer JWT + roomCode)
  Note over API: Zod bounds (0..600) + Idempotency on roomCode\n+ Rate limit (15/15m)
  API-->>P1: 200 OK { xpEarned, coinsEarned, match }
```

---

## 7. Architecture Decisions (ADR Summary)

| ID | Decision | Rationale (Observed in Code) | Trade-Off / Scaling Path |
| --- | --- | --- | --- |
| **ADR-01** | Node.js native `node:sqlite` (`DatabaseSync`) with WAL | Zero native C++ build dependencies on Windows/Linux/macOS; single-file embedded deployment; supports `:memory:` for fast deterministic tests (57 tests in ~2.9s). | Single-writer SQLite suits single-node deployments; migrate to PostgreSQL if horizontal multi-instance write concurrency (>500 CCU) is required. |
| **ADR-02** | In-memory Access Token + `HttpOnly` Refresh Cookie | Prevents XSS exfiltration of tokens from `localStorage` (enforced by static guard in `scripts/lint.mjs`); supports multi-device revocation and token reuse detection. | Requires HTTPS reverse proxy in production so `Secure` cookies are sent over TLS. |
| **ADR-03** | Single Express process serving Vite (dev) or `dist/` (prod) + `/ws/arena` | Eliminates CORS complexity in same-origin deployments and simplifies local startup (`npm run dev` / `star.bat`). | Standalone API mode remains supported via `npm run server` (`server/index.ts`) and `VITE_API_URL` for Capacitor/cross-origin builds. |
| **ADR-04** | Optional Gemini AI with Graceful Degradation | Keeps all N5–N1 curriculum, SRS, 18 games, mock exams, conjugation drills, and deterministic speaking heuristics functional even without `GEMINI_API_KEY`. | Generative explanations on `/api/v1/ai/tutor` return HTTP `503` when `GEMINI_API_KEY` is unset. |
| **ADR-05** | Public-Only PWA Service Worker Allowlist | Prevents leaking authenticated user data (SRS queue, mistakes, journal, profile) on shared computers while retaining offline access to public curriculum catalogs. | Personalized offline mutation syncing is not implemented; authenticated operations require connectivity. |
