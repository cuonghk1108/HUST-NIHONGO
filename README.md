<div align="center">
  <img src="./public/logo.png" alt="HUST Nihongo Logo" width="112" height="112" />
  <h1>HUST Nihongo</h1>
  <p><strong>Master Japanese. One Day at a Time.</strong><br /><em>Mỗi ngày một bước – Chinh phục tiếng Nhật từ JLPT N5 đến N1.</em></p>

  <p>
    <img src="https://img.shields.io/badge/React-19.3.1-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19.3.1" />
    <img src="https://img.shields.io/badge/TypeScript-7.0.2_Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 7.0.2" />
    <img src="https://img.shields.io/badge/Express-4.22.3-000000?style=flat-square&logo=express&logoColor=white" alt="Express 4.22.3" />
    <img src="https://img.shields.io/badge/SQLite-node%3Asqlite_WAL-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite WAL" />
    <img src="https://img.shields.io/badge/Vite-8.3.8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8.3.8" />
    <img src="https://img.shields.io/badge/Tests-57%2F57_Passing-16A34A?style=flat-square" alt="Tests 57/57 Passing" />
    <img src="https://img.shields.io/badge/npm_audit-0_CVEs-16A34A?style=flat-square" alt="npm audit 0 CVEs" />
  </p>

  <p>
    <a href="#project-overview">Overview</a> •
    <a href="#key-features">Features</a> •
    <a href="#system-architecture">Architecture</a> •
    <a href="#installation-guide">Installation</a> •
    <a href="#api-documentation">API</a> •
    <a href="#database-schema--erd">Database</a> •
    <a href="#security-architecture">Security</a> •
    <a href="#-author--contact">Author</a>
  </p>
</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement & Project Objectives](#problem-statement--project-objectives)
- [Key Features](#key-features)
- [Feature Matrix](#feature-matrix)
- [Visual Assets & Screenshots](#visual-assets--screenshots)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Requirements](#requirements)
- [Installation Guide](#installation-guide)
- [Environment Variables](#environment-variables)
- [Configuration & Startup Commands](#configuration--startup-commands)
- [Getting Started & User Guide](#getting-started--user-guide)
- [User Roles & Permission Matrix](#user-roles--permission-matrix)
- [Main Business Workflows](#main-business-workflows)
- [API Documentation](#api-documentation)
- [Database Schema & ERD](#database-schema--erd)
- [Security Architecture](#security-architecture)
- [Testing & Quality Assurance](#testing--quality-assurance)
- [CI/CD & Deployment](#cicd--deployment)
- [Performance, Scalability & Maintenance](#performance-scalability--maintenance)
- [Troubleshooting](#troubleshooting)
- [Known Limitations & Roadmap](#known-limitations--roadmap)
- [Contributing & Development Guidelines](#contributing--development-guidelines)
- [Versioning & Changelog](#versioning--changelog)
- [License & Acknowledgements](#license--acknowledgements)
- [👨‍💻 Author & Contact](#-author--contact)
- [Copyright](#copyright)

---

## Project Overview

**HUST Nihongo** is a full-stack, mobile-first Japanese learning EdTech web platform and Progressive Web App (PWA) designed specifically for Vietnamese learners progressing from **JLPT N5 to N1**. Built with **React 19**, **TypeScript (strict mode)**, **Express 4**, **WebSocket (`ws`)**, and **Node.js native SQLite (`node:sqlite`, WAL mode)**, the platform combines a complete structured curriculum (**87 Units / 348 Lessons / 5,637 Vocabulary / 2,330 Kanji / 554 Grammar points**) with server-verified Daily Streaks, SM-2 Spaced Repetition, 18 anti-cheat interactive games, 10 JLPT mock exams, synchronized N5 Kaiwa MP4 videos, AI speaking/tutoring tools, real-time 1v1 Arena duels, practical Japan survival & `履歴書` (Rirekisho) CV tools, and an RBAC-protected Admin CMS.

### Target Audience

- **Vietnamese Japanese Learners (Beginner → N1):** Self-learners, university students, and IT/engineering professionals preparing for JLPT exams or life and work in Japan.
- **Japanese Teachers & Platform Administrators:** Managing learners, classrooms, unit homework assignments, Kaiwa MP4 video uploads, curriculum items, and streak reward policies via `/admin`.
- **Developers & Technical Reviewers:** Engineers inspecting, deploying, extending, or auditing a modular full-stack TypeScript web application.

---

## Problem Statement & Project Objectives

### Problems Addressed

1. **Fragmented Study Ecosystem:** Learners typically split study across disconnected apps for Kana, Kanji stroke order, SRS flashcards, conjugation drills, mock tests, and Kaiwa listening.
2. **Client-Side Cheating & Inflated Progress:** Many gamified platforms validate scores or streaks on the client, breaking habit integrity and leaderboards.
3. **Gap Between Textbook Japanese and Living/Working in Japan:** Standard JLPT drills rarely cover ambient-noise listening, 3-level Keigo transformations, Japanese job interviews, `履歴書` CV era conversions (`昭和/平成/令和`), or day-to-day municipal procedures in Japan.
4. **High Barrier for Vietnamese Kanji & Verb Conjugation Mastery:** Vietnamese learners benefit from Han-Viet readings, structured radical slicing, visual pictograms, and explicit Group I/II/III sound-change explanations.

### Core Objectives

- Deliver a unified **N5–N1 curriculum** backed by a normalized relational SQLite database (**47 tables**, **17 indexes**).
- Enforce **server-side grading, idempotency, timezone-aware Daily Streak validation, and atomic reward ledgers**.
- Provide **defense-in-depth application security** (in-memory JWT access tokens, `HttpOnly` rotating refresh cookies with reuse detection, strict CORS/CSRF/CSP, RBAC/BOLA guards, MP4 magic-byte validation, and zero npm CVEs).
- Operate smoothly out-of-the-box on a single Node.js instance with zero mandatory paid third-party services (Gemini AI is optional with graceful fallback).

---

## Key Features

### 1. Core Curriculum & 220 N5 Kanji Academy
- **JLPT N5–N1 Roadmap (`/courses`, `/lessons/:lessonId`):** 5 JLPT levels, **87 Units** (`N5: 25`, `N4: 25`, `N3: 15`, `N2: 12`, `N1: 10`), **348 server-verified Lessons**, **5,637 Vocabulary items**, **554 Grammar points**, **552 Dialogue turns**, **45 Kaiwa roleplay scenarios**, and **40 four-skills exercises**.
- **220 N5 Kanji Textbook Academy & 2,330 Total Kanji (`/kanji`):** Structured 20-unit N5 Kanji roadmap aligned with *Minna no Nihongo Shokyu I Kanji I* (35 basic strokes, 4 Ninja Reviews, 7 radical positions, visual mnemonic plates, KanjiVG stroke animation) plus full N4–N1 Kanji catalogs (`N5: 220`, `N4: 178`, `N3: 356`, `N2: 370`, `N1: 1,206`).
- **Synchronized N5 Kaiwa Videos (`/courses/N5`, `/skills`):** 25 bundled MP4 videos (`media/kaiwa-n5/kaiwa-01.mp4`..`25.mp4`) streamed via HTTP `206 Partial Content` with synced Japanese/Furigana/Vietnamese subtitles, A–B shadowing loops, and on-line pronunciation evaluation.

### 2. Spaced Repetition, Verified Daily Streak & Gamification
- **SM-2 Smart Review & Mistake Notebook (`/review`, `/drills`):** Spaced repetition for vocabulary (`vocabulary_progress`) and unified mistake capture across lessons, 18 games, conjugation drills, speaking, and mock exams (`user_mistakes`).
- **Timezone-Aware Daily Streak (`/streak`, `/rewards`, `/achievements`):** Advances strictly on server-graded lesson completions (`>= 60%` pass score, unique `idempotencyKey`, 24h timezone change cooldown, anti-rollback check), with interactive monthly Calendar Heatmap, **Streak Freeze**, **9 Streak Milestones** (`1` → `365` days), and **12 Achievements**.
- **18 Interactive Anti-Cheat Games (`/games`):** Word Match, Flashcard Rush, Speed Vocabulary, Memory Card Flip, Listen & Pick, Word Builder, Kanji Match, Meaning Sprint, Sentence Master, Word Hunt, Image to Word, Survival Mode, Boss Battle, Daily Quest, Vocab Battle, Grammar Detective, Typo Spotter, and Word Snake (Shiritori). All graded per-question on the server (`counts_for_streak = 0`).
- **10 Full-Structure JLPT Mock Tests (`/jlpt/mock-tests`):** 2 full sets per level (`N5`–`N1`), answer keys stripped from client responses, server-side section scoring, failing-score warnings (`< 19/60`), and skill radar visualization.

### 3. AI Coaching, Linguistics Studio & Career Japanese (V2.0)
- **AI Sensei & Speaking Coach (`/ai-tutor`, `/studio`):** Optional Gemini-powered Q&A tutor (6 modes), speaking evaluation detecting particle/long-vowel/sokuon/politeness errors, interactive roleplay, hands-free Voice Call AI, Daily 3-Sentence AI Journal, Sentence X-Ray Parser, and 8 MB Image OCR Extractor.
- **Linguistics & Reading Tools (`/drills`, `/reader`, `/placement`):** Unlimited Group I/II/III Conjugation Drill, Pitch Accent contour display, Japanese Counters & Confusables, **6 Graded Readers** with 1-tap SRS saving, and Adaptive Placement Test + JLPT Exam Countdown KPIs.
- **Career, Custom Decks & Live 1v1 Arena (`/career`, `/decks`, `/arena`):** Japanese Job Interview practice, Business Email checker, 3-level Keigo transformer, Shareable Custom Flashcard Decks (3 starter IT/Mechanical/Service decks + sanitized Anki CSV Import/Export), real-time 1v1 WebSocket Arena (`/ws/arena`), Weekly Leagues, and Study Clans.

### 4. Practical Japan & Foundational Mastery (V3.0)
- **Hiragana & Katakana Academy (`/kana`):** Full **104 Hiragana + 104 Katakana** (Gojuon, Dakuten/Handakuten, Yoon), Vietnamese mnemonics, confusable pair drills, drawing canvas, normal/slow audio, and 2-way quiz.
- **Expressions & Ambient-Noise Listening (`/expressions`):** 14 onomatopoeia (`擬音語・擬態語`), 10 idioms (`慣用句`), and 4 real-world Web Audio API ambient-noise scenarios (JR station, Konbini, airport, office).
- **Japan Survival, `履歴書` CV Builder & Printable A4 Sheets (`/japan-life`):** 6 survival stages, persistent Japanese Rirekisho CV with automatic `昭和/平成/令和` era conversion and A4 print layout, plus printable A4 `原稿用紙` Kanji & grammar sheets generated from live DB data.
- **Sakura Garden & Pomodoro Timer (`/garden`):** SVG Sakura tree linked to real Daily Streak, 8-item atomic Coin Shop, 25/5 & 50/10 Japanese Pomodoro timer with Web Audio API ambient sounds, and 1200×630 PNG achievement card export.

### 5. Account Management, PWA & Admin CMS
- **Secure Accounts (`/login`, `/register`, `/profile`, `/onboarding`):** Password strength enforcement, multi-device session revocation, JSON data export, Guest Mode merge, and safe account deletion.
- **Admin CMS (`/admin`):** Real-time DAU/MAU analytics, user suspension/reactivation (revokes active sessions), milestone reward tuning, CMS content CRUD, Classrooms & Homework Assignments, validated MP4 Kaiwa Video Uploads (55 MB max), and immutable `admin_audit_logs`.

---

## Feature Matrix

| ID | Module | Feature | Description | Role | Status |
| --- | --- | --- | --- | --- | --- |
| `F-01` | Auth & Accounts | JWT + Rotating HttpOnly Cookie Auth | Register, login, refresh rotation, reuse detection, multi-device sessions, Guest merge | Guest / User / Admin | `IMPLEMENTED` |
| `F-02` | Auth & Accounts | External SMTP Email Delivery | Sending verification / reset codes via external SMTP provider (tokens are generated & hashed in DB) | System | `PARTIALLY IMPLEMENTED` |
| `F-03` | Core Curriculum | N5–N1 Catalog & Verified Lessons | 5 levels, 87 units, 348 server-graded lessons, 5,637 vocab, 554 grammar, 2,330 kanji | Guest (read) / User | `IMPLEMENTED` |
| `F-04` | Kanji Academy | N5 220-Kanji Textbook Roadmap + KanjiVG | 20 book units, 35 strokes, 4 Ninja Reviews, 7 radical positions, visual plates, SVG stroke animation | Guest / User | `IMPLEMENTED` |
| `F-05` | Kaiwa Media | 25 N5 Kaiwa MP4 Videos + Synced Subtitles | HTTP 206 streaming, interactive subtitle seek, A–B shadowing loop, pronunciation check | Guest / User | `IMPLEMENTED` |
| `F-06` | Retention | SM-2 Vocabulary SRS & Mistake Notebook | Adaptive SM-2 scheduling across vocabulary, kanji, grammar, speaking, conjugation, exams | User | `IMPLEMENTED` |
| `F-07` | Habit Engine | Timezone Daily Streak, Heatmap & 9 Milestones | Anti-cheat lesson-only streak, Freeze protection, 9 milestones (1..365d), 12 achievements | User | `IMPLEMENTED` |
| `F-08` | Gamification | 18 Interactive Server-Graded Games | 18 distinct modes, hidden answers, anti-tamper grading, automatic SRS mistake feed | User | `IMPLEMENTED` |
| `F-09` | Assessment | 10 JLPT Mock Tests (N5–N1) | 2 full sets per level, section grading, failing-score warnings, idempotency | Guest (view) / User | `IMPLEMENTED` |
| `F-10` | AI & Linguistics | AI Sensei, Speaking Coach, Voice Call, OCR, Journal | Gemini API integration (`GEMINI_API_KEY`) + deterministic speaking/X-Ray/conjugation engines | Guest / User | `IMPLEMENTED` |
| `F-11` | Social & Decks | Live 1v1 WebSocket Arena, Leagues, Clans & Anki CSV | `/ws/arena` real-time rooms, Weekly Leagues, Study Clans, 3 starter decks + CSV import/export | Guest (view) / User | `IMPLEMENTED` |
| `F-12` | Practical Japan V3 | Kana 104×2, Expressions, Survival, Rirekisho CV, Garden | Kana Academy, 14 onomatopoeia, 10 idioms, 4 noise scenes, 6 survival stages, CV, A4 sheets, Pomodoro | Guest (view) / User | `IMPLEMENTED` |
| `F-13` | Admin CMS | Analytics, User Moderation, Classrooms, Video Upload | RBAC-protected `/admin`, MP4 `ftyp` validation, mandatory reasons, immutable audit logs | Admin | `IMPLEMENTED` |
| `F-14` | Offline / Mobile | PWA Public Catalog Cache & Capacitor Android | Public catalog SW cache (`public/sw.js`) + `capacitor.config.ts` / `android/` Gradle wrapper | All | `CONFIGURED` |
| `F-15` | DevOps | Docker & CI/CD Workflows | Containerization (`Dockerfile`) and automated GitHub Actions pipelines | DevOps | `NOT IMPLEMENTED` |

---

## Visual Assets & Screenshots

The repository includes 6 custom N5 Kanji visual mnemonic plates located under `public/images/kanji/` (rendered inside `N5KanjiAcademyView.tsx`):

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./public/images/kanji/ninja-7-radicals.jpg" alt="7 Radical Positions Ninja Guide" width="100%" /><br />
      <sub><strong>7 Radical Positions</strong> — Visual guide to Japanese radical placements</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/kanji/kanji-slicing-structure.jpg" alt="Kanji Slicing Structure" width="100%" /><br />
      <sub><strong>Kanji Structure Slicing</strong> — Decomposing compound Kanji into components</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/kanji/nature-pictograms.jpg" alt="Nature Pictograms N5 Kanji" width="100%" /><br />
      <sub><strong>Nature Pictograms</strong> — Pictographic origin mnemonics for N5 Kanji</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="./public/images/kanji/human-pictograms.jpg" alt="Human Pictograms N5 Kanji" width="100%" /><br />
      <sub><strong>Human Pictograms</strong> — Body and action N5 Kanji visual cues</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/kanji/four-seasons-town.jpg" alt="Four Seasons and Town N5 Kanji" width="100%" /><br />
      <sub><strong>Four Seasons & Town</strong> — Contextual N5 vocabulary & Kanji scene</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/kanji/daily-life-japan.jpg" alt="Daily Life in Japan N5 Banner" width="100%" /><br />
      <sub><strong>Daily Life in Japan</strong> — Situational learning plate</sub>
    </td>
  </tr>
</table>

> **UI Screenshots Status:** Full-page browser UI screenshots are not committed inside the repository yet. To complete visual documentation, capture and add screenshots under `docs/screenshots/` for: Dashboard (`/dashboard`), N5–N1 Curriculum & Kaiwa Video Player (`/courses/N5`), 220 N5 Kanji Academy (`/kanji`), Daily Streak Heatmap (`/streak`), 18-Game Center (`/games`), Live 1v1 Arena (`/arena`), Kana Academy (`/kana`), Sakura Garden (`/garden`), and Admin CMS (`/admin`).

---

## System Architecture

HUST Nihongo uses a **Client–Server Modular Monolith** architecture. A single Node.js HTTP server (`server.ts`) serves the React 19 SPA (via Vite middleware in development or static `dist/` in production), 11 versioned Express REST routers (`/api/v1/*`), HTTP `206` MP4 media streaming (`/api/v1/media/*`), and a real-time WebSocket server (`/ws/arena`), backed by an embedded SQLite 3 database (`node:sqlite`, WAL mode).

```mermaid
flowchart LR
  subgraph Client["Client (Browser / PWA / Capacitor)"]
    SPA["React 19 SPA\n37 Routes • RAM Access Token"]
    SW["Service Worker\nPublic Catalog Only"]
    WS["WebSocket Client\n/ws/arena"]
  end

  subgraph Edge["Edge Security Layer"]
    CORS["CORS Allowlist + CSP\nSecurity Headers + no-store"]
    RL["Bounded Rate Limiters\n+ Payload Size Guards"]
    JWT["JWT HS256 (iss/aud)\nSession Check + RBAC + CSRF"]
  end

  subgraph Server["Express 4 Core + Services"]
    API["11 Express Routers\n+ 6 Health/AI Routes"]
    SVC["10 Domain Services\nZod + Idempotency + SM-2"]
    WSS["Arena WS Server\nOrigin Guard + 16KB Limit"]
    MEDIA["HTTP 206 Media Streamer"]
  end

  subgraph Storage["Persistence & External APIs"]
    DB[("SQLite 3 (WAL)\n47 Tables • 17 Indexes")]
    FS["Local Media Storage\nmedia/kaiwa-n5 & uploads"]
    EXT["Gemini API (Optional)\nKanjiVG SVG (Cached)"]
  end

  SPA -->|JSON + HttpOnly Cookie| CORS --> RL --> JWT --> API --> SVC
  SW -->|Public GET Only| CORS
  WS -->|WS Upgrade| WSS --> SVC
  JWT --> MEDIA --> FS
  SVC -->|Parameterized SQL| DB
  SVC -->|Validated ftyp MP4| FS
  SVC -.-> EXT
```

For full component design, authentication token rotation diagrams, Live Arena WebSocket flows, and Architecture Decision Records (ADRs), see [docs/architecture.md](./docs/architecture.md).

---

## Technology Stack

Every version below is verified directly against `package-lock.json` and the active Node.js runtime.

| Layer | Technology | Verified Version | Purpose | Evidence |
| --- | --- | --- | --- | --- |
| **Runtime** | Node.js / npm | `v24.19.0` / `11.17.0` (`v22.5+` req.) | Native `node:sqlite` + ESM server runtime | `server/db/database.ts`, `package.json` |
| **Language** | TypeScript | `7.0.2` (strict, `allowJs: false`) | End-to-end type safety across frontend, backend & tests | `tsconfig.json` |
| **Frontend UI** | React / React DOM | `19.3.1` | Component-driven SPA UI | `src/main.tsx`, `package-lock.json` |
| **Routing** | React Router DOM | `7.18.6` | 37 client routes with Auth/Guest/Admin route guards | `src/App.tsx` |
| **Styling & UI** | Tailwind CSS / Lucide / Recharts / Motion | `4.3.5` / `0.546.0` / `3.11.0` / `12.43.0` | Mobile-first responsive design, icons, analytics charts, animations | `vite.config.ts`, `src/pages/*` |
| **Build Tool** | Vite / esbuild | `8.3.8` / `0.25.0` | Dev HMR middleware & chunk-split production bundler (`dist/`) | `vite.config.ts`, `server.ts` |
| **Backend Web** | Express / tsx | `4.22.3` / `4.23.15` | REST API routing, middleware pipeline, TypeScript execution | `server/app.ts`, `package.json` |
| **Real-Time** | `ws` | `8.23.1` | Live 1v1 Vocab/Kanji Arena (`/ws/arena`) | `server/services/arenaWsServer.ts` |
| **Validation** | Zod | `4.6.7` | Strict runtime schema validation for auth, quizzes, AI, uploads | `server/services/*.ts`, `server/routes/*.ts` |
| **Auth & Crypto** | `jsonwebtoken` / `bcryptjs` / `cookie-parser` | `9.0.3` / `3.0.3` / `1.4.7` | HS256 JWTs, bcrypt cost-10 hashing, `HttpOnly` refresh cookies | `server/middleware/auth.ts`, `server/routes/authRoutes.ts` |
| **Database** | SQLite 3 (`node:sqlite`) | Built-in (`DatabaseSync`) | 47 relational tables, 17 indexes, WAL mode, `BEGIN IMMEDIATE` tx | `server/db/database.ts`, `server/db/schema.sql` |
| **AI Integration** | `@google/genai` | `3.6.1` (optional) | Optional Gemini 2.5 Flash AI Sensei, Journal, OCR & Voice Call | `server/app.ts`, `server/services/advancedLearningService.ts` |
| **PWA & Mobile** | Service Worker + Capacitor Android | Custom SW + Capacitor config | Offline public catalog caching & Android WebView wrapper | `public/sw.js`, `public/manifest.json`, `capacitor.config.ts` |
| **QA & Linting** | `node:test` (`tsx --test`) / ESLint | Built-in / `10.15.0` | 57 automated tests on `:memory:` SQLite + custom static/security lint | `tests/*.test.ts`, `scripts/lint.mjs` |

---

## Project Structure

```text
hust-nihongo/
├── docs/                                # Supplementary engineering documentation
│   ├── README.md                        # Documentation index
│   ├── architecture.md                  # System architecture, sequences & ADRs
│   ├── api.md                           # Full reference for 146 HTTP endpoints + /ws/arena
│   ├── database.md                      # 47-table SQLite schema, 17 indexes & ERD
│   ├── security.md                      # Security controls matrix & audit summary
│   ├── deployment.md                    # Local, VPS/Nginx, WAL backup & Capacitor guide
│   └── user-guide.md                    # Role-based user guide (Guest / User / Admin)
├── public/                              # Static web & PWA assets
│   ├── images/kanji/                    # 6 visual mnemonic plates for 220 N5 Kanji Academy
│   ├── logo.png                         # Official brand logo
│   ├── manifest.json                    # PWA web app manifest
│   └── sw.js                            # Public-only offline Service Worker
├── media/
│   ├── kaiwa-n5/                        # 25 bundled N5 Kaiwa MP4 videos (kaiwa-01..25.mp4)
│   └── kaiwa-uploads/                   # Git-ignored directory for Admin MP4 uploads
├── server/                              # Backend application (Express 4 + SQLite + WS)
│   ├── app.ts                           # Express factory, CORS/CSP/headers, routers, AI routes
│   ├── index.ts                         # Standalone API-only server entry point
│   ├── db/
│   │   ├── database.ts                  # DatabaseManager (WAL, 57 column migrations, tx)
│   │   ├── schema.sql                   # Authoritative 47-table + 17-index DDL
│   │   ├── seeds.ts                     # Idempotent N5–N1 curriculum & demo seeder
│   │   └── curriculum/                  # Structured N5–N1 vocab, kanji, grammar, readers, V3 data
│   ├── middleware/
│   │   ├── auth.ts                      # JWT HS256, session verification, RBAC, CSRF, rate limiter
│   │   └── errorHandler.ts              # AppError, ZodError, JSON/413/409/500 normalizer
│   ├── routes/                          # 11 modular Express routers (auth, users, learning,
│   │                                    # progress, streak, rewards, games, admin, media, v2, v3)
│   └── services/                        # 10 domain services + arenaWsServer.ts
├── src/                                 # React 19 + TypeScript SPA frontend
│   ├── App.tsx                          # 37 routes + ShellRoute / AuthOnlyRoute / AdminRoute
│   ├── main.tsx                         # App bootstrap & production SW registration
│   ├── api/                             # Typed fetch client (RAM JWT + silent refresh) & 8 APIs
│   ├── components/                      # AppShell, Kanji academy/animator, Kaiwa player, AI panels, Streak UI
│   ├── context/                         # AuthContext & StreakContext
│   ├── pages/                           # 30 page modules (Landing → Admin CMS)
│   └── types/                           # Shared TypeScript interfaces
├── tests/                               # 7 automated test suites (57 test cases on :memory:)
│   ├── auth.test.ts                     # 18 auth, session rotation & profile tests
│   ├── streak.test.ts                   # 20 streak, timezone, freeze & 365d milestone tests
│   ├── learning_games.test.ts           # 9 curriculum, SRS, 18 games, mock exams & N5 Kanji tests
│   ├── admin_security.test.ts           # 4 admin RBAC, moderation & audit log tests
│   ├── v2_features.test.ts              # 4 V2 tools, studio, career, decks & arena tests
│   ├── v3_features.test.ts              # 7 V3 Kana, expressions, survival, CV, garden & Pomodoro tests
│   └── security_audit_regression.test.ts# 6 deep security regression suites (SA01–SA06)
├── scripts/lint.mjs                     # Custom ESLint + localStorage/asset security linter
├── android/                             # Capacitor Android Gradle wrapper project
├── server.ts                            # Unified Full-Stack entry point (Express + Vite/dist + WS)
├── star.bat                             # Windows one-click local launcher
├── capacitor.config.ts                  # Capacitor appId & dist/ mobile wrapper config
├── vite.config.ts                       # Vite 8 + Tailwind CSS v4 + Rollup manual chunks
├── tsconfig.json                        # Strict TypeScript compiler config
├── package.json                         # Dependencies & npm scripts
├── .env.example                         # Environment configuration template (no secrets)
├── .gitignore                           # Excludes .env*, DB files, uploads, cache, dist
└── HUST_Nihongo_Cybersecurity_Audit_Report.pdf  # Full white-box security audit & retest report
```

---

## Requirements

- **Operating System:** Windows 10/11, Linux, or macOS.
- **Node.js:** `v22.5+` minimum (required for built-in `node:sqlite`), **`v22.14+` or `v24.x` LTS recommended** (verified on `v24.19.0`).
- **Package Manager:** `npm` (verified on `11.17.0`).
- **Database:** Embedded SQLite 3 (no external database server installation required).
- **Optional External Service:** Google Gemini API key (`GEMINI_API_KEY`) to enable generative responses on `/api/v1/ai/tutor` and enhanced AI corrections. All core N5–N1 lessons, SRS, 18 games, 10 mock tests, Kana, Kanji, and deterministic drills work without it.

---

## Installation Guide

```bash
# 1. Clone or navigate to the project directory
git clone https://github.com/cuonghk1108/HUST-NIHONGO.git
cd HUST-NIHONGO

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Create your local environment file from the template
cp .env.example .env
# (Windows PowerShell: Copy-Item .env.example .env)

# 4. Initialize SQLite schema and seed N5–N1 curriculum data (idempotent)
npm run seed

# 5. Start the full-stack development server (Express API + WebSocket + Vite HMR)
npm run dev
```

Open `http://localhost:5000` (when `PORT=5000` is set in `.env`; defaults to `3000` if `PORT` is omitted).

**Windows Quick Start:** You can also double-click [`star.bat`](./star.bat) in the project root to verify Node/npm, auto-install dependencies, seed `hust_nihongo.db` if absent, launch the server, and open the browser automatically.

**Verify the Server:**
```bash
curl http://localhost:5000/api/v1/health
```
Expected response (`200 OK`): JSON containing `"status": "healthy"`, `"ok": true`, and `"version": "1.0.0"`.

---

## Environment Variables

All variables below are verified directly against `process.env.*` / `import.meta.env.*` usages in the codebase. Never commit `.env` or real secrets.

| Variable | Required | Default / Behavior | Description | Example |
| --- | --- | --- | --- | --- |
| `PORT` | No | `3000` in `server.ts` (`5000` in `.env.example`) | HTTP & WebSocket server port for `npm run dev` / `npm start` | `5000` |
| `API_PORT` | No | Falls back to `PORT` or `3001` | Port for standalone API-only entry (`server/index.ts`) | `3001` |
| `NODE_ENV` | Prod: Yes | `development` | Enables static `dist/` serving, `Secure` cookies, HSTS, strict JWT/seed checks in `production` | `production` |
| `JWT_SECRET` | **Prod: Yes** | Dev fallback only when `NODE_ENV !== 'production'` | HS256 signing key (must be >= 16 chars in production; recommend 32+ random bytes) | `replace-with-32-byte-random-hex` |
| `CORS_ALLOWED_ORIGINS` | Prod: Yes | `localhost` / `127.0.0.1` allowed in non-prod | Comma-separated origin allowlist enforced across CORS, CSRF `/auth/refresh`, and `/ws/arena` | `https://app.example.com` |
| `TRUST_PROXY` | Prod behind proxy | `true` automatically in `production` | Enables Express `trust proxy` for accurate client IP & rate limiting behind Nginx/Caddy | `true` |
| `DB_PATH` | No | `./hust_nihongo.db` | Custom SQLite database file path (use `:memory:` for ephemeral testing) | `/var/lib/hust-nihongo/hust_nihongo.db` |
| `VITE_API_URL` | No | Empty (same-origin `/api/v1`) | Frontend API origin override for split deployments or Capacitor mobile builds | `https://api.example.com` |
| `REQUIRE_EMAIL_VERIFICATION` | No | `false` | When `true`, blocks login until email verification code is submitted | `false` |
| `GEMINI_API_KEY` | No | Disabled (`503` on `/ai/tutor`) | Optional Google Gemini API key for AI Sensei, Journal, OCR & Voice Call | `your-gemini-api-key` |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model ID passed to `@google/genai` | `gemini-2.5-flash` |
| `SEED_ADMIN_PASSWORD` | Prod seed: Yes | Dev-only fallback in non-prod | Password for seeded Admin account (`>= 12` chars required if seeding in `production`) | `ReplaceWithStrongAdminPass123` |
| `SEED_DEMO_PASSWORD` | Prod seed: Yes | Dev-only fallback in non-prod | Password for seeded Demo Learner account (`>= 12` chars required if seeding in `production`) | `ReplaceWithStrongDemoPass123` |
| `DISABLE_HMR` | No | `false` | Set `true` to disable Vite HMR in `vite.config.ts` | `false` |
| `DISABLE_RATE_LIMIT` | Test only | Active | Only honored when `NODE_ENV === 'test'` AND set to `true` or `1` | `true` |

---

## Configuration & Startup Commands

All scripts below are verified from `package.json`:

| Task | Command | Description |
| --- | --- | --- |
| **Install** | `npm install --legacy-peer-deps` | Installs frontend, backend, and test dependencies. |
| **Seed Database** | `npm run seed` | Runs `tsx server/db/seeds.ts` idempotently (N5–N1 curriculum, 18 games, 10 mock tests, 9 milestones, 3 starter decks). |
| **Development (Full-Stack)** | `npm run dev` | Starts `server.ts` with Express API, `/ws/arena`, and Vite HMR on one port. |
| **Development (API Only)** | `npm run server` | Starts standalone Express API via `server/index.ts` (without Vite middleware). |
| **Windows One-Click** | `.\star.bat` | Checks Node/npm, auto-installs/seeds if needed, starts server, opens browser. |
| **Type Check** | `npm run typecheck` | Runs `tsc --noEmit` in strict mode across `src/`, `server/`, and `tests/`. |
| **Static Lint & Guards** | `npm run lint` | Runs strict unused-symbol TS checks + `scripts/lint.mjs` (ESLint + `localStorage` token guard). |
| **Automated Tests** | `npm test` | Runs all 7 test suites (**57 tests**) against isolated SQLite `:memory:`. |
| **Production Build** | `npm run build` | Compiles optimized chunk-split frontend bundle into `dist/`. |
| **Preview Build** | `npm run preview` | Previews `dist/` locally via Vite. |
| **Production Start** | `npm start` | Starts `NODE_ENV=production tsx server.ts` serving `dist/` + API + WebSocket. *(Windows PowerShell: `$env:NODE_ENV="production"; npx tsx server.ts`)* |
| **Clean Build** | `npm run clean` | Deletes the `dist/` build output directory. |

---

## Getting Started & User Guide

1. **Quick Exploration (Guest Mode):** Visit `/` and enter Guest Mode to browse the N5–N1 curriculum, Kana tables, 220 N5 Kanji roadmap, Graded Readers, and conjugation drills immediately.
2. **Create a Learner Account:** Register at `/register` (password >= 8 chars with letter + digit) and complete `/onboarding` to set your target JLPT level, daily study minutes, and timezone. Any local Guest progress can be merged into your new account.
3. **Complete Your First Verified Lesson:** Open `/courses/N5` → pick a Unit → finish a Lesson quiz with `>= 60%` to activate Day 1 of your **Daily Streak** and claim your first Milestone reward at `/streak`.
4. **Daily Loop:** Review due SM-2 cards (`/review`), clear mistakes (`/drills`), practice speaking or N5 Kaiwa videos (`/courses/N5`, `/skills`), train with 18 games (`/games`) or Live 1v1 Arena (`/arena`), and track progress at `/analytics`.
5. **Administration:** Sign in with an account having `role = 'admin'` to open `/admin` for analytics, user moderation, CMS content management, classrooms, and MP4 Kaiwa video uploads.

For full step-by-step instructions across all 37 frontend routes, see [docs/user-guide.md](./docs/user-guide.md).

---

## User Roles & Permission Matrix

Exactly **three access tiers** exist in the source code (`users.role IN ('user', 'admin')` plus unauthenticated **Guest** access):

| Feature / Resource | Admin (`role='admin'`) | User (`role='user'`) | Guest (Unauthenticated) | Backend Enforcement |
| --- | --- | --- | --- | --- |
| Public Curriculum Catalog (N5–N1, 220 Kanji, Kana, Readers, Counters, Confusables, Idioms) | Read + Progress | Read + Progress | Read-Only | `optionalAuthMiddleware` |
| Auth Endpoints (Register, Login, Forgot/Reset Password, Verify Email, Refresh) | Allowed (Rate-limited) | Allowed (Rate-limited) | Allowed (Rate-limited) | `authRateLimit`, `verifySameOriginMiddleware` |
| Own Profile, Sessions, Settings, Notifications, JSON Export, Password/Email Change | Own Account (No self-delete) | Own Account | `401 Unauthorized` | `authMiddleware` + `user_id = req.user.id` |
| Verified Lessons, SM-2 SRS, Daily Streak, Freeze, 9 Milestones, 18 Games, 10 Mock Tests | Allowed (Own) | Allowed (Own) | `401 Unauthorized` | `authMiddleware` + Server grading + Idempotency |
| Custom Decks & Anki CSV Import/Export | Edit Own & System Starter Decks | Edit Own Only (`403` on System/Other) | Export Public Decks Only | `authMiddleware` + Owner/Admin BOLA check |
| Live Arena Match Save, Study Clans, Journals, Rirekisho CV, Sakura Coin Shop, Pomodoro | Allowed (Own) | Allowed (Own) | `401 Unauthorized` | `authMiddleware` + Atomic SQLite tx + Bounds |
| Admin CMS (`/admin`, Analytics, Users, Milestones, Content CRUD, Classrooms, MP4 Uploads, Audit Logs) | Full Access + Mandatory Audit Log | `403 Forbidden` | `401 Unauthorized` | `authMiddleware` + `adminOnly` |

---

## Main Business Workflows

### Verified Lesson Completion & Daily Streak Engine

```mermaid
flowchart TD
  A["Learner starts lesson\nPOST /api/v1/learning/lessons/:id/start"] --> B["Server creates lesson_attempts row\nQuiz answers hidden from client"]
  B --> C["Learner submits quiz + idempotencyKey\nPOST /api/v1/learning/lessons/:id/complete"]
  C --> D{"Duplicate\nidempotencyKey?"}
  D -->|Yes| E["Return prior completion\n(No double XP / Streak)"]
  D -->|No| F{"Server-graded score\n>= min_pass_score (60%)?"}
  F -->|No| G["Record failed attempt\n0 XP • Streak unchanged"]
  F -->|Yes| H["SQLite BEGIN IMMEDIATE tx\nCompute local_date via user timezone\nUpsert streak_days & user_streaks\nCredit XP/Coins & unlock Milestones"]
```

Additional workflows (Authentication & Refresh Token Rotation with Reuse Detection, and Real-Time 1v1 Arena WebSocket protocol) are documented with sequence diagrams in [docs/architecture.md](./docs/architecture.md).

---

## API Documentation

The backend exposes **146 HTTP endpoints** across **11 modular Express routers** + **6 direct health/AI endpoints** + **1 WebSocket endpoint (`/ws/arena`)**:

| Prefix / Endpoint | Source File | Count | Primary Responsibilities |
| --- | --- | --- | --- |
| `/api/health`, `/api/v1/health`, `/api/v1/ai/*` | `server/app.ts` | 6 | Health probes, AI Sensei Tutor, AI Speaking Evaluate & Roleplay |
| `/api/v1/auth/*` | `server/routes/authRoutes.ts` | 15 | Register, login, refresh rotation, logout/logout-all, reset/verify, sessions, guest-merge |
| `/api/v1/users/*` | `server/routes/userRoutes.ts` | 11 | Profile CRUD, password/email change, account deletion, JSON export, settings, notifications |
| `/api/v1/learning/*` | `server/routes/learningRoutes.ts` | 23 | N5–N1 levels/units/lessons, SM-2 SRS, vocab/grammar/kanji/N5 roadmap, Kaiwa, 4 skills, 10 mock tests, search |
| `/api/v1/progress/*` | `server/routes/progressRoutes.ts` | 4 | Overview, weekly/monthly series, unified study session history |
| `/api/v1/streak/*` | `server/routes/streakRoutes.ts` | 7 | Streak status, monthly heatmap calendar, milestones, rewards claim, history, Streak Freeze |
| `/api/v1/rewards/*` | `server/routes/rewardRoutes.ts` | 6 | Leaderboard, milestones claim, 12 achievements, reward ledger, coin-to-freeze exchange |
| `/api/v1/games/*` | `server/routes/gameRoutes.ts` | 6 | 18 game definitions, history, server-managed start/answer/complete |
| `/api/v1/v2/*` | `server/routes/v2Routes.ts` | 44 | Pitch, KanjiVG, conjugation, mistakes SM-2, readers, placement, X-Ray, OCR, journal, voice call, career, decks/CSV, arena/clans, admin classrooms & video upload |
| `/api/v1/v3/*` | `server/routes/v3Routes.ts` | 13 | Kana 104×2, onomatopoeia, idioms, noise listening, survival simulator, Rirekisho CV, A4 worksheets, Sakura Garden shop, Pomodoro |
| `/api/v1/admin/*` | `server/routes/adminRoutes.ts` | 9 | Admin analytics, user listing/status, milestones config, CMS content CRUD, streak & audit logs |
| `/api/v1/media/*` | `server/routes/mediaRoutes.ts` | 2 | HTTP `206 Partial Content` streaming for 25 bundled N5 Kaiwa videos & Admin uploads |
| `ws://<host>/ws/arena` | `server/services/arenaWsServer.ts` | 1 WS | Real-time 1v1 Vocab/Kanji Arena rooms (`Origin` verified, 16 KB maxPayload, server-clamped scores) |

See [docs/api.md](./docs/api.md) for the complete endpoint-by-endpoint table, Zod validation rules, rate limits, error codes, and request/response payloads.

---

## Database Schema & ERD

Persistence runs on SQLite 3 (`node:sqlite` `DatabaseSync`) with `PRAGMA foreign_keys = ON`, `PRAGMA journal_mode = WAL`, `PRAGMA busy_timeout = 5000`, **47 tables**, **17 secondary indexes**, and **57 idempotent column migrations**.

```mermaid
erDiagram
  users ||--|| user_profiles : "profile"
  users ||--o{ user_sessions : "sessions"
  users ||--|| user_streaks : "streak"
  users ||--o{ streak_days : "calendar"
  users ||--o{ lesson_completion_events : "validated_lessons"
  users ||--o{ vocabulary_progress : "sm2_vocab"
  users ||--o{ user_mistakes : "sm2_mistakes"
  users ||--o{ game_sessions : "18_games"
  users ||--o{ mock_test_attempts : "10_mock_tests"
  jlpt_levels ||--o{ curriculum_units : "87_units"
  curriculum_units ||--o{ lessons : "348_lessons"
  jlpt_levels ||--o{ vocabulary_items : "5637_words"
  jlpt_levels ||--o{ grammar_points : "554_grammar"
  jlpt_levels ||--o{ kanji_items : "2330_kanji"
  users ||--o{ custom_decks : "decks"
  custom_decks ||--o{ custom_deck_cards : "cards"
```

See [docs/database.md](./docs/database.md) for all 47 table specifications, index definitions, seeding behavior, and WAL backup/restore procedures.

---

## Security Architecture

| Security Control | Implementation Summary | Source Location | Status |
| --- | --- | --- | --- |
| **JWT & Session Integrity** | HS256 with `iss`/`aud` pinning; Access Token (`2h`) in browser RAM only; `HttpOnly; SameSite=Lax` Refresh Cookie (`30d`) with SHA-256 hash rotation & reuse revocation | `server/middleware/auth.ts`, `src/api/client.ts` | `IMPLEMENTED` |
| **Password & Brute-Force** | `bcryptjs` cost 10; min 8 chars (letter + digit); generic `401` login & non-enumerating forgot/resend endpoints; rate limit (`25/15m`) | `server/services/authService.ts`, `server/routes/authRoutes.ts` | `IMPLEMENTED` |
| **RBAC & BOLA/IDOR** | Strict `authMiddleware` + `adminOnly`; owner/admin checks on Custom Decks (protects `user_id IS NULL` starter decks) & private CSV export | `server/middleware/auth.ts`, `server/services/advancedLearningService.ts` | `IMPLEMENTED` |
| **CORS, CSRF & Headers** | Strict `isAllowedOrigin()` allowlist; CSRF Origin/Referer check on `/auth/refresh`; `X-Powered-By` disabled; CSP, COOP, CORP, `Permissions-Policy`, `no-store`, prod HSTS | `server/app.ts`, `server/middleware/auth.ts` | `IMPLEMENTED` |
| **Injection & Upload Defenses** | 100% parameterized SQL (`?`); zero `dangerouslySetInnerHTML`/`eval` in `src/`; `avatarUrl` URL-scheme guard; CSV formula sanitization; pre-auth 55 MB DoS guard + MP4 `ftyp` magic-byte check | `server/app.ts`, `server/routes/v2Routes.ts`, `server/routes/mediaRoutes.ts` | `IMPLEMENTED` |
| **WebSocket & Anti-Cheat** | CSWSH `Origin` guard, 16 KB `maxPayload`, 200-room cap/TTL, server-clamped `deltaScore` (`0\|100`); server-side grading & idempotency on lessons, games, exams, arena, Pomodoro | `server/services/arenaWsServer.ts`, `server/services/gameService.ts`, `server/routes/v3Routes.ts` | `IMPLEMENTED` |
| **PWA Cache Privacy** | Service Worker caches only public read-only catalog endpoints; bypasses authenticated and PII paths | `public/sw.js` | `IMPLEMENTED` |

Detailed security analysis and remediation evidence are available in [docs/security.md](./docs/security.md) and the full white-box audit report [HUST_Nihongo_Cybersecurity_Audit_Report.pdf](./HUST_Nihongo_Cybersecurity_Audit_Report.pdf).

---

## Testing & Quality Assurance

All verification checks below were executed directly against this repository on isolated SQLite `:memory:` databases:

| Verification Suite | Command | Scope | Execution Status |
| --- | --- | --- | --- |
| **TypeScript Strict Check** | `npm run typecheck` | Full-stack `src/`, `server/`, `tests/` | **Executed successfully** (`0` errors) |
| **Static & Security Linter** | `npm run lint` | TS unused checks + ESLint + token/logo static guards (`scripts/lint.mjs`) | **Executed successfully** (`111` files, `0` errors) |
| **Automated Test Suite** | `npm test` | 7 suites (`auth`, `streak`, `learning_games`, `admin_security`, `v2_features`, `v3_features`, `security_audit_regression`) | **Executed successfully** (`57/57 PASS` in `~2.9s`) |
| **Dependency Security Audit** | `npm audit` | 350 installed packages | **Verified** (`0` vulnerabilities) |
| **Production Build** | `npm run build` | Vite 8 + Rollup chunked SPA bundle (`dist/`) | **Verified** |
| **Load Testing / Production Pen-Test** | N/A | Live TLS/WAF/k6 distributed load testing | **Not executed / Out of local scope** |

---

## CI/CD & Deployment

- **CI/CD Pipelines:** `NOT IMPLEMENTED` — no `.github/workflows/` or GitLab CI configuration currently exists in the repository (no `.git` directory is initialized in this workspace).
- **Docker:** `NOT IMPLEMENTED` — no `Dockerfile` or `docker-compose.yml` exists in the repository.
- **Supported Production Path:** Single-node Node.js `v22.14+` / `v24.x` (`npm run build` → `npm start`) deployed behind an HTTPS reverse proxy (Nginx / Caddy / Cloudflare) with `NODE_ENV=production`, `TRUST_PROXY=true`, `CORS_ALLOWED_ORIGINS`, strong `JWT_SECRET` (32+ bytes), and WebSocket upgrade forwarding for `/ws/arena`.
- **Mobile Packaging:** `CONFIGURED` via `capacitor.config.ts` (`appId: vn.edu.hust.nihongo`, `webDir: dist`) and `android/`.

See [docs/deployment.md](./docs/deployment.md) for the complete Nginx TLS/WebSocket config, SQLite WAL backup/restore commands, health checks, and Capacitor steps.

---

## Performance, Scalability & Maintenance

- **Frontend Code Splitting:** `vite.config.ts` separates `vendor-react`, `vendor-router`, `vendor-icons`, and `vendor-charts` chunks to keep initial payloads lean.
- **SQLite Concurrency:** WAL mode (`PRAGMA journal_mode = WAL`), `busy_timeout = 5000`, and 17 composite indexes support fast single-node reads and atomic writes.
- **Media Efficiency:** Kaiwa MP4 videos stream via HTTP `206 Partial Content` capped at 2 MB chunks for instant scrubbing.
- **Scaling Path:** For horizontal multi-instance deployments (>500 concurrent writers), replace the in-memory rate limiter (`server/middleware/auth.ts`) and WebSocket room map (`server/services/arenaWsServer.ts`) with Redis, and migrate SQLite to PostgreSQL.
- **Health Monitoring:** Poll `GET /api/v1/health` (`200 OK`) and schedule daily online backups via SQLite `VACUUM INTO` (see [docs/deployment.md](./docs/deployment.md)).

---

## Troubleshooting

| Issue | Possible Cause | Solution |
| --- | --- | --- |
| **Installation failed (`ERESOLVE` peer dependency conflict)** | Strict peer resolution in newer `npm` versions against Vite/ESLint ecosystem packages | Run `npm install --legacy-peer-deps`. |
| **Runtime error: `Cannot find module 'node:sqlite'`** | Node.js version is older than `v22.5.0` | Upgrade to **Node.js v22.14+ or v24.x LTS** (`node -v` to verify). |
| **Server refuses to start in production (`JWT_SECRET` error)** | `NODE_ENV=production` requires `JWT_SECRET` with at least 16 characters | Generate a 32+ character cryptographically random `JWT_SECRET` in `.env`. |
| **Port already in use (`EADDRINUSE`)** | Another process is listening on `PORT` (`5000` or `3000`) | Change `PORT` in `.env` or stop the conflicting process; on Windows, `star.bat` detects an already-running server automatically. |
| **Database locked or corrupt backup (`SQLITE_BUSY` / missing writes)** | Backing up `hust_nihongo.db` without WAL checkpoint while writes are active | Use SQLite `VACUUM INTO './backup.db'` or stop the server before copying `hust_nihongo.db`, `-wal`, and `-shm`. |
| **`403 CSRF_ORIGIN_REJECTED` or CORS blocked in production** | Frontend domain is missing from `CORS_ALLOWED_ORIGINS` | Add the exact protocol + domain (e.g., `https://your-domain.example`) to `CORS_ALLOWED_ORIGINS` in `.env`. |
| **AI Sensei returns `503 Service Unavailable`** | `GEMINI_API_KEY` is unset or left as placeholder in `.env` | Set a valid `GEMINI_API_KEY` in `.env` and restart the server. All non-AI modules continue working without it. |
| **`npm start` fails on Windows (`NODE_ENV` not recognized)** | `package.json` `"start"` uses POSIX inline env syntax | On Windows PowerShell run `$env:NODE_ENV="production"; npx tsx server.ts`. |
| **Admin video upload returns `400 INVALID_MP4_SIGNATURE`** | Uploaded file is not a valid MP4 container (missing `ftyp` header bytes 4..7) or exceeds `55 MB` | Re-encode/export as standard `.mp4` (`video/mp4`) under 55 MB and retry with an Admin account. |

---

## Known Limitations & Roadmap

### Known Limitations (Verified)
- **No External SMTP Integration Yet:** Verification and password reset tokens are persisted and hashed in SQLite, but outbound email delivery via SMTP/Resend/SES is not yet connected.
- **Single-Process State:** Rate limiting (`server/middleware/auth.ts`) and Live Arena rooms (`server/services/arenaWsServer.ts`) reside in process memory and require Redis for multi-instance horizontal scaling.
- **Legacy Unused Config Files:** `firebase-applet-config.json`, `firebase-blueprint.json`, `firestore.rules`, and `public/assets/aistudio/*` remain in the directory from earlier prototyping even though the `firebase` package has been removed and the app runs exclusively on SQLite.
- **No Automated CI/CD or Container Files:** `Dockerfile`, `docker-compose.yml`, and `.github/workflows/` are not yet included.
- **No `LICENSE` File Present:** Software licensing terms are not yet formalized in a root `LICENSE` file.

### Roadmap (`PLANNED`)
- Integrate transactional email delivery (SMTP / Resend / SES) for production verification and password resets.
- Add `Dockerfile`, `docker-compose.yml`, and GitHub Actions CI (`typecheck` + `lint` + `test` + `build` + `npm audit`).
- Remove legacy unused Firebase configuration artifacts before public release packaging.
- Support optional Redis backing for multi-instance rate limiting and WebSocket Arena scaling, plus PostgreSQL adapter for high-concurrency deployments.

---

## Contributing & Development Guidelines

1. **Before Submitting Changes:** Ensure all quality gates pass cleanly with zero regressions:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```
2. **Coding & Security Standards:**
   - Maintain strict TypeScript (`strict: true`, no `any` escapes, no unused locals/parameters).
   - Never persist access/refresh tokens in `localStorage` (enforced by `scripts/lint.mjs`).
   - Use parameterized SQL queries (`?`) exclusively and validate all external input with `zod`.
   - Keep security-sensitive grading, streak increments, and reward ledgers strictly server-side with `idempotency_key` protection.
   - Add regression tests in `tests/` using isolated SQLite `:memory:` for every new endpoint or security fix.

---

## Versioning & Changelog

- **Current Version:** `1.0.0` (verified in `package.json` and `/api/v1/health`).
- **Highlights of Current Release (`1.0.0`):**
  - Full JLPT N5–N1 curriculum (87 Units, 348 Lessons, 5,637 Vocabulary, 2,330 Kanji including 220 N5 Kanji Academy with visual illustrations, 554 Grammar points, 25 N5 Kaiwa MP4 videos).
  - HUST Nihongo 2.0 & 3.0 suites (Kana 104×2 Academy, Conjugation Drill, Smart Mistake Notebook, 6 Graded Readers, Language Studio, Career Japanese, Custom Decks/Anki CSV, Live 1v1 WebSocket Arena, Expressions & Noise Listening, Japan Survival, `履歴書` CV Builder, Printable A4 Worksheets, Sakura Garden & Pomodoro).
  - Comprehensive white-box cybersecurity remediation (`SEC-001`–`SEC-018`), `0` npm CVEs, and `57/57` passing automated & security regression tests.

---

## License & Acknowledgements

### License

No `LICENSE` file is currently included in this repository (`Not verified` / unlicensed open-source distribution). Unless a separate license is explicitly granted in writing by the author, all rights remain reserved under the copyright notice below.

### Acknowledgements

- **Tatoeba Project (CC BY 2.0):** Referenced for selected Japanese–Vietnamese example sentences in the curriculum data.
- **KanjiVG Project:** Referenced for open vector stroke-order SVG rendering in the Kanji stroke animator.
- ***Minna no Nihongo Shokyu I Kanji I* Structure:** Used as the pedagogical roadmap reference for organizing the 220 N5 Kanji into 20 units, 35 basic strokes, and 4 review stages.

---

## 👨‍💻 Author & Contact

**Võ Xuân Cường**  
*Project Developer & Maintainer*

For project inquiries, technical discussions, collaboration opportunities, feedback, or support, feel free to contact the project author through the channels below.

| Platform | Contact |
| --- | --- |
| **Facebook** | [facebook.com/cuonghk1108](https://facebook.com/cuonghk1108) |
| **Gmail** | [cuonghk1108@gmail.com](mailto:cuonghk1108@gmail.com) |
| **Phone** | [0987995282](tel:0987995282) |

<p>
  <a href="https://facebook.com/cuonghk1108"><img src="https://img.shields.io/badge/Facebook-cuonghk1108-1877F2?style=for-the-badge&logo=facebook&logoColor=white" alt="Facebook Võ Xuân Cường" /></a>
  <a href="mailto:cuonghk1108@gmail.com"><img src="https://img.shields.io/badge/Gmail-cuonghk1108%40gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white" alt="Email Võ Xuân Cường" /></a>
  <a href="tel:0987995282"><img src="https://img.shields.io/badge/Phone-0987995282-16A34A?style=for-the-badge" alt="Phone Võ Xuân Cường" /></a>
</p>

---

## Copyright

Developed and maintained by **Võ Xuân Cường**.  
For questions, technical support, collaboration or project-related inquiries, please contact the author through the information above.

Copyright © 2026 Võ Xuân Cường. All rights reserved.
