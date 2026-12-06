# Database Schema & Persistence Architecture — HUST Nihongo

This document describes the complete relational database design verified directly from `server/db/schema.sql`, `server/db/database.ts`, and `server/db/seeds.ts`.

---

## 1. Engine & Runtime Configuration

- **Engine:** SQLite 3 via Node.js built-in `node:sqlite` (`DatabaseSync` — zero external C++ build toolchain).
- **Default File:** `./hust_nihongo.db` (overridable via `DB_PATH`; automated tests run against `:memory:`).
- **Active Pragmas (`server/db/database.ts`):**
  - `PRAGMA foreign_keys = ON;`
  - `PRAGMA journal_mode = WAL;` (enabled for file-backed DBs)
  - `PRAGMA busy_timeout = 5000;`
- **Transactions:** `db.transaction(cb)` opens `BEGIN IMMEDIATE TRANSACTION;` at top level and uses named `SAVEPOINT sp_<depth>` for nested calls, guaranteeing atomic updates on Streak calculations, Coin Shop purchases, and Milestone claims.
- **Schema Totals:** **47 tables** and **17 secondary indexes** in `server/db/schema.sql`, plus **57 idempotent `ALTER TABLE` column migrations** and 2 legacy `CHECK`-constraint rebuild migrations in `server/db/database.ts`.

---

## 2. Core Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
  users ||--|| user_profiles : "has profile"
  users ||--o{ user_sessions : "owns devices"
  users ||--o{ email_verifications : "verifies"
  users ||--o{ password_reset_tokens : "resets"
  users ||--|| user_streaks : "tracks streak"
  users ||--o{ streak_days : "daily log"
  users ||--o{ user_streak_milestones : "unlocks"
  streak_milestones ||--o{ user_streak_milestones : "defines"
  users ||--o{ reward_transactions : "ledger"
  users ||--o{ vocabulary_progress : "SRS SM-2"
  users ||--o{ user_mistakes : "mistake SRS"
  users ||--o{ lesson_attempts : "attempts"
  users ||--o{ lesson_completion_events : "validated completions"
  users ||--o{ game_sessions : "plays"
  game_definitions ||--o{ game_sessions : "defines 18 modes"
  game_sessions ||--o{ game_answers : "per-question"
  users ||--o{ mock_test_attempts : "takes exams"
  mock_tests ||--o{ mock_test_attempts : "defines 10 sets"

  jlpt_levels ||--o{ curriculum_units : "contains 87"
  curriculum_units ||--o{ lessons : "contains 348"
  jlpt_levels ||--o{ vocabulary_items : "5637 words"
  jlpt_levels ||--o{ grammar_points : "554 patterns"
  jlpt_levels ||--o{ kanji_items : "2330 kanji"
  vocabulary_items ||--o{ vocabulary_progress : "tracked by"

  users ||--o{ custom_decks : "creates"
  custom_decks ||--o{ custom_deck_cards : "contains"
  study_clans ||--o{ study_clan_members : "members"
  users ||--o{ study_clan_members : "joins"
  classrooms ||--o{ classroom_assignments : "assigns"
```

---

## 3. Complete Table Catalog (47 Tables)

### 3.1. Identity, Auth & Preferences (7 Tables)

| Table | Primary Key | Key Columns & Constraints | Purpose |
| --- | --- | --- | --- |
| `users` | `id TEXT` | `email UNIQUE`, `password_hash`, `role IN ('user','admin')`, `is_verified`, `profile_completed`, `status IN ('pending','active','suspended','deleted')` | Core account record (soft-status + bcryptjs cost 10 password hash). |
| `user_profiles` | `id TEXT` | `user_id UNIQUE FK->users`, `current_level`, `target_level`, `timezone`, `timezone_updated_at`, `xp`, `coins`, `learning_level`, `total_study_minutes`, `words_learned`, `words_mastered`, `lessons_completed` | Learner stats, goals, avatar URL, and timezone cooldown tracking. |
| `user_sessions` | `id TEXT` | `user_id FK->users`, `refresh_token` (SHA-256 hash), `device_info`, `ip_address`, `expires_at`, `revoked_at` | Multi-device session registry & refresh token rotation / reuse detection. |
| `email_verifications` | `id TEXT` | `user_id FK->users`, `email`, `code_hash` (SHA-256), `expires_at`, `attempts`, `verified_at` | Email verification codes (max 5 failed attempts). |
| `password_reset_tokens` | `id TEXT` | `user_id FK->users`, `token` (SHA-256), `expires_at`, `is_used` | Single-use password reset tokens. |
| `user_settings` | `id TEXT` | `user_id UNIQUE FK->users`, `streak_reminder_enabled`, `reminder_time`, `quiet_hours_start/end`, `reduce_motion`, `haptic_enabled`, `show_romaji` | Accessibility, motion, and reminder preferences. |
| `notifications` | `id TEXT` | `user_id FK->users`, `type IN ('streak','milestone','reward','lesson','review','security','system')`, `is_read` | In-app notification feed. |

### 3.2. JLPT N5–N1 Curriculum & Assessments (11 Tables)

| Table | Primary Key | Seeded Rows (Verified) | Purpose |
| --- | --- | --- | --- |
| `jlpt_levels` | `id TEXT` | `5` (`N5`–`N1`) | Level metadata, target vocab/kanji/grammar, learning outcomes JSON. |
| `curriculum_units` | `id TEXT` | `87` (`25/25/15/12/10`) | Structured study units with dialogue JSON (552 turns) & attribution. |
| `lessons` | `id TEXT` | `348` | 4 lessons/unit (`vocabulary`, `grammar`, `kanji`, `listening`, `reading`, `unit_test`), `min_pass_score`, `quiz_json`. |
| `lesson_attempts` | `id TEXT` | runtime | Server-tracked lesson attempt lifecycle (`in_progress`, `completed`, `abandoned`). |
| `lesson_completion_events` | `id TEXT` | runtime | Immutable validated lesson completions with `idempotency_key UNIQUE`, `local_date`, `timezone`. |
| `vocabulary_items` | `id TEXT` | `5,637` | Kanji, Hiragana, Katakana, Furigana, Romaji, Vietnamese meaning, POS, examples, collocations. |
| `vocabulary_progress` | `id TEXT` | runtime | Per-user SM-2 SRS state (`interval_days`, `repetition`, `ease_factor`, `due_date`, `status`, `is_favorite`, `personal_note`), `UNIQUE(user_id, vocabulary_id)`. |
| `grammar_points` | `id TEXT` | `554` | Patterns, structure, Vietnamese explanation, similar patterns, common mistakes, quizzes. |
| `kanji_items` | `id TEXT` | `2,330` (`220` N5) | Han-Viet, On/Kun, radicals, stroke count, compounds, N5 book unit/number/mnemonic/structure/pictogram fields. |
| `skill_exercises` | `id TEXT` | `40` | Four-skills exercises (`listening`, `reading`, `writing`, `speaking`) across N5–N1. |
| `mock_tests` & `mock_test_attempts` | `id TEXT` | `10` tests | 2 full JLPT mock sets per level N5–N1 + idempotent server-graded attempt history (`sections_json`, `score_estimated`). |

*(Note: `mock_tests` and `mock_test_attempts` are counted as 2 distinct tables, making 12 tables in this group alongside the 10 above — total across all groups = 47.)*

### 3.3. Daily Streak, Gamification, Rewards & History (11 Tables)

| Table | Primary Key | Key Constraints / Seeded Rows | Purpose |
| --- | --- | --- | --- |
| `user_streaks` | `id TEXT` | `user_id UNIQUE FK->users`, `current_streak`, `longest_streak`, `total_study_days`, `last_active_date`, `streak_freezes_left` | Authoritative learner streak state. |
| `streak_days` | `id TEXT` | `UNIQUE(user_id, local_date)`, `completed_lessons_count`, `study_minutes`, `xp_earned`, `is_valid_study_day`, `is_frozen` | Calendar heatmap day-by-day record. |
| `streak_milestones` | `id TEXT` | `9` rows (`1, 3, 7, 14, 30, 60, 100, 180, 365` days) | Milestone reward definitions (XP, Coins, bonus freeze config). |
| `user_streak_milestones` | `id TEXT` | `UNIQUE(user_id, milestone_id)`, `reward_status IN ('pending','claimed')` | Single-claim milestone tracking per user. |
| `reward_transactions` | `id TEXT` | `reward_type IN ('xp','coins','badge','freeze')`, `reward_source` | Append-only XP/Coin/Freeze reward ledger. |
| `game_definitions` | `id TEXT` | `18` rows (`counts_for_streak = 0`) | 18 official interactive game configurations. |
| `game_sessions` | `id TEXT` | `idempotency_key UNIQUE`, `questions_json`, `mistakes_json` | Server-managed game session records. |
| `game_answers` | `id TEXT` | `UNIQUE(session_id, question_id)` | Per-question server answer verification. |
| `achievements` | `id TEXT` | `12` rows | Achievement badge definitions. |
| `user_achievements` | `id TEXT` | `UNIQUE(user_id, achievement_id)` | Per-user achievement unlock progress. |
| `learning_plans` & `study_sessions` | `id TEXT` | `user_id UNIQUE` (`learning_plans`) | Personal study goal plans and unified activity log (`lesson`, `vocab`, `grammar`, `kanji`, `game`, `mock_test`, `review`, `skill`). |

### 3.4. Admin Governance (1 Table)

| Table | Primary Key | Key Constraints | Purpose |
| --- | --- | --- | --- |
| `admin_audit_logs` | `id TEXT` | `admin_user_id FK->users ON DELETE SET NULL`, `action`, `target_type`, `target_id`, `reason`, `details_json` | Immutable administrative action audit trail (user status, milestones, CMS CRUD, classrooms, assignments, video uploads). |

### 3.5. HUST Nihongo 2.0 Advanced Modules (11 Tables)

| Table | Primary Key | Key Constraints | Purpose |
| --- | --- | --- | --- |
| `user_mistakes` | `id TEXT` | `UNIQUE(user_id, item_type, item_key)`, SM-2 fields | Unified Smart Mistake Notebook across `vocab`, `kanji`, `grammar`, `speaking`, `conjugation`, `exam`. |
| `placement_plans` | `user_id TEXT` | `FK->users` | Adaptive placement result + JLPT exam countdown date & daily KPI targets. |
| `journal_entries` | `id TEXT` | `user_id FK->users`, `ai_score`, `errors_json` | Daily 3-sentence Japanese journal with AI corrections. |
| `custom_decks` | `id TEXT` | `share_code UNIQUE`, `user_id` (`NULL` for 3 system starter decks), `is_public` | Shareable specialty decks & Anki CSV sets. |
| `custom_deck_cards` | `id TEXT` | `deck_id FK->custom_decks CASCADE` | Cards inside each custom deck (capped at 500/deck). |
| `study_clans` | `id TEXT` | `code UNIQUE`, `owner_id FK->users` | Study groups for collective Streak motivation. |
| `study_clan_members` | `(clan_id, user_id)` | Composite PK, `role IN ('owner','member')` | Clan membership roster. |
| `arena_matches` | `id TEXT` | `room_code UNIQUE`, `status IN ('waiting','active','completed')` | Live 1v1 Arena match history & weekly league scoring. |
| `classrooms` | `id TEXT` | `code UNIQUE`, `teacher_id FK->users` | Admin/teacher managed Japanese classrooms. |
| `classroom_assignments` | `id TEXT` | `classroom_id FK->classrooms CASCADE` | Unit homework assignments linked to classrooms. |
| `uploaded_kaiwa_videos` | `id TEXT` | `UNIQUE(level_code, unit_number)` | Metadata for Admin-uploaded Kaiwa MP4 videos. |

### 3.6. HUST Nihongo 3.0 Practical Japan Modules (4 Tables)

| Table | Primary Key | Key Constraints | Purpose |
| --- | --- | --- | --- |
| `kana_progress` | `(user_id, kana_char)` | `script_type IN ('hiragana','katakana')` | Mastery & practice count across 104 Hiragana + 104 Katakana. |
| `sakura_garden_items` | `(user_id, item_code)` | Composite PK | Unlocked Sakura Garden items purchased atomically with Coins. |
| `japanese_resumes` | `user_id TEXT` | `FK->users`, `education_json`, `licenses_json` | Persistent Japanese `履歴書` (Rirekisho) CV data. |
| `survival_progress` | `(user_id, stage_id)` | Composite PK | Completed stages across the 6-stage Japan Survival Simulator. |

---

## 4. Secondary Indexes (17 Indexes)

Verified in `server/db/schema.sql`:

- `idx_user_sessions_user` (`user_sessions(user_id, revoked_at)`)
- `idx_streak_days_user_date` (`streak_days(user_id, local_date)`)
- `idx_lesson_events_user_lesson` (`lesson_completion_events(user_id, lesson_id)`)
- `idx_lesson_attempts_user` (`lesson_attempts(user_id, lesson_id, status)`)
- `idx_vocab_level_unit` (`vocabulary_items(level_id, unit_id)`)
- `idx_vocab_progress_due` (`vocabulary_progress(user_id, due_date, status)`)
- `idx_grammar_level_unit` (`grammar_points(level_id, unit_id)`)
- `idx_kanji_level_unit` (`kanji_items(level_id, unit_id)`)
- `idx_reward_tx_user` (`reward_transactions(user_id, created_at)`)
- `idx_lessons_unit` (`lessons(unit_id, order_index)`)
- `idx_game_sessions_user` (`game_sessions(user_id, played_at)`)
- `idx_study_sessions_user_date` (`study_sessions(user_id, local_date, created_at)`)
- `idx_notifications_user` (`notifications(user_id, is_read, created_at)`)
- `idx_mistakes_user_due` (`user_mistakes(user_id, due_date, status)`)
- `idx_journal_user_date` (`journal_entries(user_id, local_date)`)
- `idx_deck_cards_deck` (`custom_deck_cards(deck_id, order_index)`)
- `idx_arena_matches_status` (`arena_matches(status, created_at)`)

---

## 5. Migrations, Seeding & Backup/Restore

- **Auto-Migrations:** On startup, `DatabaseManager.init()` runs `migrateExistingTables()` (adds any missing columns from `COLUMN_MIGRATIONS`), executes `schema.sql`, and upgrades legacy `CHECK` constraints if needed.
- **Idempotent Seeding (`npm run seed`):** Executes `server/db/seeds.ts` inside a transaction (`ensureDatabaseSeeded()` also triggers automatically on server boot if core tables are empty). In `NODE_ENV=production`, default development accounts are **never** seeded unless `SEED_ADMIN_PASSWORD` / `SEED_DEMO_PASSWORD` (>= 12 chars) are explicitly provided via environment variables.
- **WAL Hot Backup & Restore:**
  - Because SQLite runs in `WAL` mode, stop the Node.js process (or run SQLite `VACUUM INTO 'backup.db'`) before copying the database so `hust_nihongo.db`, `hust_nihongo.db-wal`, and `hust_nihongo.db-shm` stay consistent.
  - To restore, stop the server, replace `hust_nihongo.db` (and remove stale `-wal`/`-shm` sidecars if restoring from a checkpointed snapshot), and restart the server.
