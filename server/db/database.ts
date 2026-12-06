import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = process.env.DB_PATH || path.resolve(process.cwd(), 'hust_nihongo.db');
const SCHEMA_PATH = path.resolve(__dirname, 'schema.sql');

interface ColumnMigration {
  table: string;
  column: string;
  definition: string;
}

const COLUMN_MIGRATIONS: ColumnMigration[] = [
  { table: 'users', column: 'profile_completed', definition: 'INTEGER NOT NULL DEFAULT 1' },
  { table: 'user_profiles', column: 'study_goal', definition: "TEXT DEFAULT 'Chinh phục kỳ thi JLPT và giao tiếp tiếng Nhật tự tin'" },
  { table: 'user_profiles', column: 'timezone_updated_at', definition: 'TEXT DEFAULT NULL' },
  { table: 'user_profiles', column: 'total_study_minutes', definition: 'INTEGER NOT NULL DEFAULT 0' },
  { table: 'user_sessions', column: 'ip_address', definition: "TEXT DEFAULT ''" },
  { table: 'user_sessions', column: 'last_active_at', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'user_sessions', column: 'revoked_at', definition: 'TEXT DEFAULT NULL' },
  { table: 'jlpt_levels', column: 'tagline', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'jlpt_levels', column: 'reference_note', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'jlpt_levels', column: 'target_vocab', definition: 'INTEGER NOT NULL DEFAULT 800' },
  { table: 'jlpt_levels', column: 'target_kanji', definition: 'INTEGER NOT NULL DEFAULT 100' },
  { table: 'jlpt_levels', column: 'target_grammar', definition: 'INTEGER NOT NULL DEFAULT 75' },
  { table: 'jlpt_levels', column: 'outcomes_json', definition: "TEXT NOT NULL DEFAULT '[]'" },
  { table: 'curriculum_units', column: 'topic', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'curriculum_units', column: 'source_attribution', definition: "TEXT NOT NULL DEFAULT 'Giáo trình biên soạn nội bộ HUST Nihongo'" },
  { table: 'curriculum_units', column: 'dialogue_json', definition: "TEXT NOT NULL DEFAULT '[]'" },
  { table: 'lessons', column: 'estimated_minutes', definition: 'INTEGER NOT NULL DEFAULT 15' },
  { table: 'lessons', column: 'min_pass_score', definition: 'INTEGER NOT NULL DEFAULT 60' },
  { table: 'lessons', column: 'quiz_json', definition: "TEXT NOT NULL DEFAULT '[]'" },
  { table: 'lesson_completion_events', column: 'attempt_id', definition: 'TEXT DEFAULT NULL' },
  { table: 'lesson_completion_events', column: 'score', definition: 'INTEGER NOT NULL DEFAULT 100' },
  { table: 'lesson_completion_events', column: 'study_minutes', definition: 'INTEGER NOT NULL DEFAULT 15' },
  { table: 'streak_days', column: 'xp_earned', definition: 'INTEGER NOT NULL DEFAULT 0' },
  { table: 'streak_days', column: 'words_learned_count', definition: 'INTEGER NOT NULL DEFAULT 0' },
  { table: 'streak_days', column: 'games_played_count', definition: 'INTEGER NOT NULL DEFAULT 0' },
  { table: 'streak_milestones', column: 'coin_reward', definition: 'INTEGER NOT NULL DEFAULT 0' },
  { table: 'streak_milestones', column: 'reward_config_json', definition: "TEXT NOT NULL DEFAULT '{}'" },
  { table: 'reward_transactions', column: 'description', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'vocabulary_items', column: 'topic', definition: "TEXT DEFAULT ''" },
  { table: 'vocabulary_items', column: 'example_reading', definition: "TEXT DEFAULT ''" },
  { table: 'vocabulary_items', column: 'related_words', definition: "TEXT DEFAULT ''" },
  { table: 'vocabulary_progress', column: 'personal_note', definition: "TEXT DEFAULT ''" },
  { table: 'grammar_points', column: 'meaning_vi', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'grammar_points', column: 'context', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'grammar_points', column: 'similar_patterns_json', definition: "TEXT NOT NULL DEFAULT '[]'" },
  { table: 'grammar_points', column: 'exercise_json', definition: "TEXT NOT NULL DEFAULT '{}'" },
  { table: 'kanji_items', column: 'unit_id', definition: 'TEXT DEFAULT NULL' },
  { table: 'kanji_items', column: 'han_viet', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'kanji_items', column: 'example_japanese', definition: "TEXT DEFAULT ''" },
  { table: 'kanji_items', column: 'example_vietnamese', definition: "TEXT DEFAULT ''" },
  { table: 'kanji_items', column: 'mnemonic_vi', definition: "TEXT DEFAULT ''" },
  { table: 'kanji_items', column: 'structure_type', definition: "TEXT DEFAULT ''" },
  { table: 'kanji_items', column: 'components_json', definition: "TEXT NOT NULL DEFAULT '[]'" },
  { table: 'kanji_items', column: 'book_unit', definition: 'INTEGER DEFAULT NULL' },
  { table: 'kanji_items', column: 'book_number', definition: 'INTEGER DEFAULT NULL' },
  { table: 'kanji_items', column: 'pictogram_key', definition: "TEXT DEFAULT ''" },
  { table: 'game_definitions', column: 'rules', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'game_definitions', column: 'category', definition: "TEXT NOT NULL DEFAULT 'speed'" },
  { table: 'game_definitions', column: 'counts_for_streak', definition: 'INTEGER NOT NULL DEFAULT 0' },
  { table: 'game_sessions', column: 'level_code', definition: "TEXT NOT NULL DEFAULT 'N5'" },
  { table: 'game_sessions', column: 'status', definition: "TEXT NOT NULL DEFAULT 'completed'" },
  { table: 'game_sessions', column: 'questions_json', definition: "TEXT NOT NULL DEFAULT '[]'" },
  { table: 'game_sessions', column: 'coins_earned', definition: 'INTEGER NOT NULL DEFAULT 0' },
  { table: 'game_sessions', column: 'idempotency_key', definition: 'TEXT DEFAULT NULL' },
  { table: 'game_sessions', column: 'started_at', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'achievements', column: 'coin_reward', definition: 'INTEGER NOT NULL DEFAULT 10' },
  { table: 'admin_audit_logs', column: 'reason', definition: "TEXT NOT NULL DEFAULT ''" },
];

class DatabaseManager {
  private db: DatabaseSync;
  private txDepth = 0;

  constructor() {
    this.db = new DatabaseSync(DB_PATH);
    this.init();
  }

  private init(): void {
    this.db.exec('PRAGMA foreign_keys = ON;');
    if (DB_PATH !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL;');
    }
    this.db.exec('PRAGMA busy_timeout = 5000;');

    // Run idempotent column migrations BEFORE indexes that may reference new columns
    this.migrateExistingTables();

    if (fs.existsSync(SCHEMA_PATH)) {
      const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf-8');
      this.db.exec(schemaSql);
    }

    // Also run column migrations after schema creation (harmless no-op if already present)
    this.migrateExistingTables();
    this.migrateCheckConstraintsIfNeeded();
  }

  private migrateExistingTables(): void {
    for (const m of COLUMN_MIGRATIONS) {
      const tableExists = this.db
        .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?")
        .get(m.table) as { name: string } | undefined;
      if (!tableExists) continue;

      const cols = this.db.prepare(`PRAGMA table_info(${m.table})`).all() as Array<{ name: string }>;
      if (!cols.some((c) => c.name === m.column)) {
        this.db.exec(`ALTER TABLE ${m.table} ADD COLUMN ${m.column} ${m.definition};`);
      }
    }
  }

  private migrateCheckConstraintsIfNeeded(): void {
    // Ensure reward_transactions accepts expanded reward_source values on legacy DBs
    const row = this.db
      .prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='reward_transactions'")
      .get() as { sql?: string } | undefined;
    if (row?.sql && !row.sql.includes('mock_test')) {
      this.db.exec('PRAGMA foreign_keys = OFF;');
      this.db.exec(`
        BEGIN TRANSACTION;
        CREATE TABLE reward_transactions_new (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          reward_type TEXT NOT NULL CHECK(reward_type IN ('xp', 'coins', 'badge', 'freeze')),
          reward_source TEXT NOT NULL CHECK(reward_source IN ('streak_milestone', 'lesson_complete', 'game_session', 'mock_test', 'srs_review', 'skill_practice', 'achievement', 'streak_freeze_use', 'admin_adjustment')),
          source_id TEXT NOT NULL,
          amount INTEGER NOT NULL DEFAULT 0,
          description TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'completed' CHECK(status IN ('completed', 'cancelled')),
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        INSERT INTO reward_transactions_new (id, user_id, reward_type, reward_source, source_id, amount, description, status, created_at)
        SELECT id, user_id, reward_type, reward_source, source_id, amount, COALESCE(description, ''), status, created_at FROM reward_transactions;
        DROP TABLE reward_transactions;
        ALTER TABLE reward_transactions_new RENAME TO reward_transactions;
        CREATE INDEX IF NOT EXISTS idx_reward_tx_user ON reward_transactions(user_id, created_at);
        COMMIT;
      `);
      this.db.exec('PRAGMA foreign_keys = ON;');
    }

    // Ensure vocabulary_progress accepts 'relearning' status on legacy DBs
    const vpRow = this.db
      .prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='vocabulary_progress'")
      .get() as { sql?: string } | undefined;
    if (vpRow?.sql && !vpRow.sql.includes('relearning')) {
      this.db.exec('PRAGMA foreign_keys = OFF;');
      this.db.exec(`
        BEGIN TRANSACTION;
        CREATE TABLE vocabulary_progress_new (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          vocabulary_id TEXT NOT NULL,
          interval_days INTEGER NOT NULL DEFAULT 0,
          repetition INTEGER NOT NULL DEFAULT 0,
          ease_factor REAL NOT NULL DEFAULT 2.5,
          due_date TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'learning', 'reviewing', 'relearning', 'mastered')),
          last_reviewed_at TEXT DEFAULT NULL,
          correct_count INTEGER NOT NULL DEFAULT 0,
          incorrect_count INTEGER NOT NULL DEFAULT 0,
          is_favorite INTEGER NOT NULL DEFAULT 0,
          personal_note TEXT DEFAULT '',
          UNIQUE(user_id, vocabulary_id),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (vocabulary_id) REFERENCES vocabulary_items(id) ON DELETE CASCADE
        );
        INSERT INTO vocabulary_progress_new (id, user_id, vocabulary_id, interval_days, repetition, ease_factor, due_date, status, last_reviewed_at, correct_count, incorrect_count, is_favorite, personal_note)
        SELECT id, user_id, vocabulary_id, interval_days, repetition, ease_factor, due_date, status, last_reviewed_at, correct_count, incorrect_count, is_favorite, COALESCE(personal_note, '') FROM vocabulary_progress;
        DROP TABLE vocabulary_progress;
        ALTER TABLE vocabulary_progress_new RENAME TO vocabulary_progress;
        CREATE INDEX IF NOT EXISTS idx_vocab_progress_due ON vocabulary_progress(user_id, due_date, status);
        COMMIT;
      `);
      this.db.exec('PRAGMA foreign_keys = ON;');
    }
  }

  public getRawDb(): DatabaseSync {
    return this.db;
  }

  public exec(sql: string): void {
    this.db.exec(sql);
  }

  public run(
    sql: string,
    ...params: SQLInputValue[]
  ): { changes: number | bigint; lastInsertRowid: number | bigint } {
    const stmt = this.db.prepare(sql);
    return stmt.run(...params);
  }

  public get<T = Record<string, unknown>>(sql: string, ...params: SQLInputValue[]): T | undefined {
    const stmt = this.db.prepare(sql);
    return stmt.get(...params) as T | undefined;
  }

  public all<T = Record<string, unknown>>(sql: string, ...params: SQLInputValue[]): T[] {
    const stmt = this.db.prepare(sql);
    return stmt.all(...params) as T[];
  }

  public transaction<T>(callback: () => T): T {
    if (this.txDepth > 0) {
      // Nested transaction via savepoint
      const sp = `sp_${this.txDepth}`;
      this.txDepth += 1;
      this.db.exec(`SAVEPOINT ${sp};`);
      try {
        const res = callback();
        this.db.exec(`RELEASE SAVEPOINT ${sp};`);
        this.txDepth -= 1;
        return res;
      } catch (error) {
        this.db.exec(`ROLLBACK TO SAVEPOINT ${sp};`);
        this.db.exec(`RELEASE SAVEPOINT ${sp};`);
        this.txDepth -= 1;
        throw error;
      }
    }

    this.txDepth = 1;
    this.db.exec('BEGIN IMMEDIATE TRANSACTION;');
    try {
      const result = callback();
      this.db.exec('COMMIT;');
      this.txDepth = 0;
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK;');
      this.txDepth = 0;
      throw error;
    }
  }
}

export const db = new DatabaseManager();
