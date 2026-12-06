# User Guide — HUST Nihongo

This guide explains how **Guests**, **Learners (`user`)**, and **Administrators (`admin`)** use every implemented module in **HUST Nihongo**, aligned strictly with the 37 client routes in `src/App.tsx` and backend permissions.

---

## 1. Access Tiers Overview

| Role | How to Enter | Capabilities | Restrictions |
| --- | --- | --- | --- |
| **Guest** | Click **Guest Mode** from `/` or `/login` | Browse N5–N1 catalogs, Kana tables, 220 N5 Kanji roadmap, Graded Readers, Conjugation Drills, Pitch Accent, Counters/Confusables, Onomatopoeia/Idioms/Noise Listening, public custom deck exports. | Cannot persist server-side Daily Streak, SRS queues, game/exam attempts, journals, resumes, Sakura purchases, or access `/admin` (`401`). Local guest progress can be merged upon signup via `POST /api/v1/auth/guest-merge`. |
| **Learner (`user`)** | Register at `/register` or sign in at `/login` | Full access to all learning routes, verified lessons, Daily Streak & Milestones, SM-2 SRS & Mistake Notebook, 18 Games, 10 JLPT Mock Tests, AI Tutor/Speaking/Voice Call, V2 Studio/Career/Decks/Live Arena, V3 Kana/Survival/Rirekisho CV/Sakura Garden/Pomodoro, Profile & Data Export. | Cannot edit system starter decks (`user_id IS NULL`) or another user's private decks (`403`); cannot access `/admin` or `/api/v1/admin/*` (`403`). |
| **Administrator (`admin`)** | Sign in with an `admin` account (`users.role = 'admin'`) | All Learner capabilities plus full `/admin` CMS: Analytics, User status management, Milestone tuning, Content CRUD, Streak logs, Audit logs, Classrooms & Assignments, and MP4 Kaiwa Video Uploads. | Cannot self-delete own Admin account; destructive/status actions require a written `reason` recorded to `admin_audit_logs`. |

---

## 2. Learner Workflow Guide (Step by Step)

### 2.1. Account Registration, Onboarding & Security (`/register`, `/login`, `/onboarding`, `/profile`)

1. Navigate to `/register`.
2. Enter Full Name (`2–80` chars), Display Name (`2–50` chars), Email, Password (minimum `8` chars with both letters and numbers), confirm password, and check Terms agreement.
3. On first login, complete `/onboarding` to set current JLPT level (`N5`–`N1`), target level, daily study goal (`5–240` min), and IANA timezone (default `Asia/Ho_Chi_Minh`).
4. Manage active devices, revoke sessions, change password/email, update timezone (cooldown: once per 24 hours), export personal JSON data, or configure quiet hours and reduced motion at `/profile`.

### 2.2. Structured JLPT Curriculum & Daily Streak (`/courses`, `/lessons/:lessonId`, `/streak`)

1. Open `/courses` (or `/courses/N5` .. `/courses/N1`) to pick one of **87 Units / 348 Lessons**.
2. Open a lesson (`/lessons/:lessonId`), review Vocabulary, Grammar, Kanji, and Kaiwa dialogues/videos, then complete the embedded quiz.
3. Submit the quiz: the server grades answers and requires **at least 60%** (`min_pass_score`) to complete the lesson, earn XP/Coins, and count toward today's **Daily Streak**.
4. Visit `/streak`, `/rewards`, and `/achievements` to inspect the monthly Study Heatmap, claim unlocked **9 Streak Milestones** (1 → 365 days), unlock **12 Achievements**, or apply/exchange a **Streak Freeze** for a missed yesterday.

### 2.3. Hiragana, Katakana & 220 N5 Kanji Academy (`/kana`, `/kanji`, `/vocabulary`, `/grammar`, `/review`)

- **Kana Academy (`/kana`):** Study all 104 Hiragana + 104 Katakana characters with Vietnamese mnemonics, confusable pair warnings (`シ/ツ`, `ソ/ン`, `ぬ/め`, `る/ろ`), touch/mouse drawing pad, normal/slow pronunciation, and 2-way quiz.
- **Kanji Academy (`/kanji`):** Switch between the **N5 220-Kanji Textbook Roadmap** (20 Units, 35 Basic Strokes, 4 Ninja Reviews, 7 Radical Positions, 6 visual mnemonic plates) and the full **2,330 Kanji N5–N1** catalog with KanjiVG stroke animation.
- **Vocabulary & Smart SRS (`/vocabulary`, `/review`):** Browse 5,637 words, star favorites, add personal notes, and review due flashcards using the **SM-2 Spaced Repetition** algorithm.
- **Grammar (`/grammar`):** Filter 554 grammar patterns by level (`N5`–`N1`), inspect structure, nuances, common mistakes, and mini-exercises.

### 2.4. Speaking Coach, Kaiwa Videos, AI Sensei & Mock Exams (`/skills`, `/ai-tutor`, `/jlpt/mock-tests`)

- **4 Skills & Kaiwa Videos (`/skills`, `/courses/N5`):** Stream all 25 N5 Kaiwa MP4 videos with synchronized Japanese/Furigana/Vietnamese subtitles, A–B shadowing loops, and on-line pronunciation grading; practice 45 Kaiwa roleplay scenarios and 40 four-skills exercises.
- **AI Sensei (`/ai-tutor`):** Choose JLPT level (`N5`–`N1`) and explanation mode (`short`, `detailed`, `breakdown`, `compare`, `examples`, `practice`). *(Requires `GEMINI_API_KEY` on server; returns an informative message if unset.)*
- **JLPT Mock Tests (`/jlpt/mock-tests`):** Take any of the **10 full-structure mock tests** (2 sets per level N5–N1) with timed sections, server-side grading, failing-section warnings (`< 19/60`), and skill radar analytics.

### 2.5. 18 Interactive Games & Live 1v1 Arena (`/games`, `/arena`)

- **Game Center (`/games`):** Play 18 server-graded modes across Vocabulary, Speed, Memory, Listening, Kanji, Grammar, and Challenge categories. Wrong answers feed directly into SRS; mini-games earn XP/Coins without falsely inflating Daily Streak.
- **Live Arena & Study Clans (`/arena`):** Create or join a real-time 1v1 Vocab/Kanji room over WebSocket (`/ws/arena`) using a 6-character room code, climb Weekly Leagues, or create/join a Study Clan by invite code.

### 2.6. Advanced 2.0 & Practical Japan 3.0 Studios (`/drills`, `/reader`, `/placement`, `/studio`, `/career`, `/decks`, `/expressions`, `/japan-life`, `/garden`)

- **Drills & Smart Mistake Notebook (`/drills`):** Practice Group I/II/III verb & adjective conjugations, counters, and confusables; review unified mistakes from lessons, games, drills, and speaking via SM-2.
- **Graded Reader (`/reader`):** Read 6 N5–N1 short stories with toggleable Furigana, 1-tap vocabulary lookup, audio playback, and 1-tap "Add to SRS".
- **Adaptive Placement & Exam Countdown (`/placement`):** Take the placement check and set a target JLPT exam date to generate daily Lesson & SRS KPIs.
- **Language Studio (`/studio`):** Use Sentence X-Ray Parser, Image OCR Extractor, Daily 3-Sentence AI Journal, Podcast Playlist, and hands-free Voice Call AI.
- **Career Studio (`/career`):** Practice Japanese job interviews, business email etiquette, and 3-level Keigo transformations.
- **Custom Decks (`/decks`):** Study 3 starter decks (IT/BrSE, Mechanical, Service/Healthcare), create personal decks, share by code, and import/export Anki CSVs.
- **Expressions & Noise Listening (`/expressions`):** Master 14 onomatopoeia, 10 idioms, and 4 ambient-noise listening environments (JR station, Konbini, Airport, Office) using Web Audio API.
- **Japan Life, CV & Worksheets (`/japan-life`):** Complete 6 Japan Survival stages, build and print a standard A4 `履歴書` CV with automatic `昭和/平成/令和` era conversion, and generate printable A4 `原稿用紙` Kanji/grammar sheets.
- **Sakura Garden & Pomodoro (`/garden`):** Grow a Sakura tree tied to your real Daily Streak, spend earned Coins on 8 garden decorations, run 25/5 or 50/10 Pomodoro timers with ambient audio, and export a 1200×630 PNG achievement card.

---

## 3. Administrator Workflow Guide (`/admin`)

1. Sign in with an account having `role = 'admin'` and open `/admin`.
2. **Analytics Tab:** Inspect real-time DAU/MAU, active streaks, and curriculum counts (`GET /api/v1/admin/analytics`).
3. **User Management Tab:** Search/filter users and suspend or reactivate accounts (a non-empty `reason` is mandatory; suspending immediately revokes the target's active sessions).
4. **Milestones & CMS Content Tabs:** Adjust XP/Coin rewards for the 9 streak milestones or add/delete vocabulary, grammar, kanji, and unit entries (all actions require a `reason` and persist to `admin_audit_logs`).
5. **Classrooms & Video Uploads Tabs:** Create classrooms, assign unit homework, and upload MP4 Kaiwa videos (max `55 MB`, strictly validated for `video/mp4` MIME and `ftyp` binary signature).
6. **Streak & Audit Logs Tabs:** Review `lesson_completion_events` and immutable `admin_audit_logs`.
