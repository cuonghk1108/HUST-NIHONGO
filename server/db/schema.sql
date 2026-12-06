-- HUST Nihongo Relational Database Schema (SQLite / Node.js native)
-- Brand: White & Red | Slogan: Master Japanese. One Day at a Time.
-- Code by: Cuongdev1108

PRAGMA foreign_keys = ON;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
    is_verified INTEGER NOT NULL DEFAULT 1,
    profile_completed INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('pending', 'active', 'suspended', 'deleted')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. User Profiles
CREATE TABLE IF NOT EXISTS user_profiles (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL,
    avatar_url TEXT DEFAULT '',
    study_goal TEXT DEFAULT 'Chinh phục kỳ thi JLPT và giao tiếp tiếng Nhật tự tin',
    current_level TEXT NOT NULL DEFAULT 'N5' CHECK(current_level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    target_level TEXT NOT NULL DEFAULT 'N1' CHECK(target_level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    daily_target_minutes INTEGER NOT NULL DEFAULT 20,
    jlpt_target_date TEXT DEFAULT '',
    timezone TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
    timezone_updated_at TEXT DEFAULT NULL,
    xp INTEGER NOT NULL DEFAULT 0,
    coins INTEGER NOT NULL DEFAULT 0,
    learning_level INTEGER NOT NULL DEFAULT 1,
    total_study_minutes INTEGER NOT NULL DEFAULT 0,
    words_learned INTEGER NOT NULL DEFAULT 0,
    words_mastered INTEGER NOT NULL DEFAULT 0,
    lessons_completed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. User Sessions (Refresh Token Rotation & Device Management)
CREATE TABLE IF NOT EXISTS user_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    refresh_token TEXT NOT NULL,
    device_info TEXT DEFAULT 'Web Browser',
    ip_address TEXT DEFAULT '',
    last_active_at TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at TEXT NOT NULL,
    revoked_at TEXT DEFAULT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Email Verifications
CREATE TABLE IF NOT EXISTS email_verifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    email TEXT NOT NULL,
    code_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    verified_at TEXT DEFAULT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. Password Reset Tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    is_used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. JLPT Levels
CREATE TABLE IF NOT EXISTS jlpt_levels (
    id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL CHECK(code IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    name TEXT NOT NULL,
    tagline TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL,
    reference_note TEXT NOT NULL DEFAULT '',
    target_vocab INTEGER NOT NULL DEFAULT 800,
    target_kanji INTEGER NOT NULL DEFAULT 100,
    target_grammar INTEGER NOT NULL DEFAULT 75,
    total_units INTEGER NOT NULL DEFAULT 25,
    outcomes_json TEXT NOT NULL DEFAULT '[]',
    is_active INTEGER NOT NULL DEFAULT 1
);

-- 7. Curriculum Units
CREATE TABLE IF NOT EXISTS curriculum_units (
    id TEXT PRIMARY KEY,
    level_id TEXT NOT NULL,
    unit_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    topic TEXT NOT NULL DEFAULT '',
    source_attribution TEXT NOT NULL DEFAULT 'Giáo trình biên soạn nội bộ HUST Nihongo',
    dialogue_json TEXT NOT NULL DEFAULT '[]',
    order_index INTEGER NOT NULL,
    FOREIGN KEY (level_id) REFERENCES jlpt_levels(id) ON DELETE CASCADE
);

-- 8. Lessons
CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    unit_id TEXT NOT NULL,
    lesson_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    lesson_type TEXT NOT NULL CHECK(lesson_type IN ('vocabulary', 'grammar', 'kanji', 'listening', 'reading', 'unit_test')),
    estimated_minutes INTEGER NOT NULL DEFAULT 15,
    xp_reward INTEGER NOT NULL DEFAULT 25,
    completion_rule TEXT NOT NULL DEFAULT 'min_quiz_score_60',
    min_pass_score INTEGER NOT NULL DEFAULT 60,
    quiz_json TEXT NOT NULL DEFAULT '[]',
    order_index INTEGER NOT NULL,
    FOREIGN KEY (unit_id) REFERENCES curriculum_units(id) ON DELETE CASCADE
);

-- 9. Lesson Attempts (Server-tracked lesson sessions for anti-cheat validation)
CREATE TABLE IF NOT EXISTS lesson_attempts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'completed', 'abandoned')),
    score INTEGER NOT NULL DEFAULT 0,
    answers_json TEXT NOT NULL DEFAULT '{}',
    started_at TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at TEXT DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
);

-- 10. Lesson Completion Events (For Streak validation & Idempotency)
CREATE TABLE IF NOT EXISTS lesson_completion_events (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    attempt_id TEXT DEFAULT NULL,
    session_id TEXT NOT NULL,
    score INTEGER NOT NULL DEFAULT 100,
    study_minutes INTEGER NOT NULL DEFAULT 15,
    completed_at TEXT NOT NULL DEFAULT (datetime('now')),
    local_date TEXT NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
    validation_status TEXT NOT NULL DEFAULT 'valid' CHECK(validation_status IN ('valid', 'invalid', 'flagged')),
    idempotency_key TEXT UNIQUE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
);

-- 11. User Streaks
CREATE TABLE IF NOT EXISTS user_streaks (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL,
    current_streak INTEGER NOT NULL DEFAULT 0,
    longest_streak INTEGER NOT NULL DEFAULT 0,
    total_study_days INTEGER NOT NULL DEFAULT 0,
    last_active_date TEXT DEFAULT NULL,
    timezone TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
    streak_freezes_left INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 12. Streak Days (Daily local record)
CREATE TABLE IF NOT EXISTS streak_days (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    local_date TEXT NOT NULL,
    timezone_at_completion TEXT NOT NULL,
    completed_lessons_count INTEGER NOT NULL DEFAULT 1,
    study_minutes INTEGER NOT NULL DEFAULT 15,
    xp_earned INTEGER NOT NULL DEFAULT 0,
    words_learned_count INTEGER NOT NULL DEFAULT 0,
    games_played_count INTEGER NOT NULL DEFAULT 0,
    first_completed_at TEXT NOT NULL DEFAULT (datetime('now')),
    last_completed_at TEXT NOT NULL DEFAULT (datetime('now')),
    is_valid_study_day INTEGER NOT NULL DEFAULT 1,
    is_frozen INTEGER NOT NULL DEFAULT 0,
    UNIQUE(user_id, local_date),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 13. Streak Milestones
CREATE TABLE IF NOT EXISTS streak_milestones (
    id TEXT PRIMARY KEY,
    milestone_days INTEGER UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    xp_reward INTEGER NOT NULL,
    coin_reward INTEGER NOT NULL DEFAULT 0,
    badge_id TEXT NOT NULL,
    badge_icon TEXT NOT NULL,
    reward_config_json TEXT NOT NULL DEFAULT '{}',
    is_active INTEGER NOT NULL DEFAULT 1
);

-- 14. User Streak Milestones
CREATE TABLE IF NOT EXISTS user_streak_milestones (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    milestone_id TEXT NOT NULL,
    achieved_at TEXT NOT NULL DEFAULT (datetime('now')),
    reward_status TEXT NOT NULL DEFAULT 'pending' CHECK(reward_status IN ('pending', 'claimed')),
    claimed_at TEXT DEFAULT NULL,
    UNIQUE(user_id, milestone_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (milestone_id) REFERENCES streak_milestones(id) ON DELETE CASCADE
);

-- 15. Reward Transactions Ledger
CREATE TABLE IF NOT EXISTS reward_transactions (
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

-- 16. Vocabulary Items
CREATE TABLE IF NOT EXISTS vocabulary_items (
    id TEXT PRIMARY KEY,
    level_id TEXT NOT NULL,
    unit_id TEXT NOT NULL,
    kanji TEXT NOT NULL,
    hiragana TEXT NOT NULL,
    katakana TEXT DEFAULT '',
    furigana TEXT NOT NULL,
    romaji TEXT NOT NULL,
    vietnamese_meaning TEXT NOT NULL,
    part_of_speech TEXT NOT NULL,
    topic TEXT DEFAULT '',
    audio_url TEXT DEFAULT '',
    example_japanese TEXT NOT NULL,
    example_reading TEXT DEFAULT '',
    example_vietnamese TEXT NOT NULL,
    collocations TEXT DEFAULT '',
    related_words TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    FOREIGN KEY (level_id) REFERENCES jlpt_levels(id) ON DELETE CASCADE,
    FOREIGN KEY (unit_id) REFERENCES curriculum_units(id) ON DELETE CASCADE
);

-- 17. Vocabulary Progress (Spaced Repetition SM-2)
CREATE TABLE IF NOT EXISTS vocabulary_progress (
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

-- 18. Grammar Points
CREATE TABLE IF NOT EXISTS grammar_points (
    id TEXT PRIMARY KEY,
    level_id TEXT NOT NULL,
    unit_id TEXT NOT NULL,
    pattern TEXT NOT NULL,
    meaning_vi TEXT NOT NULL DEFAULT '',
    structure TEXT NOT NULL,
    vietnamese_explanation TEXT NOT NULL,
    context TEXT NOT NULL DEFAULT '',
    examples_json TEXT NOT NULL DEFAULT '[]',
    similar_patterns_json TEXT NOT NULL DEFAULT '[]',
    common_mistakes TEXT DEFAULT '',
    exercise_json TEXT NOT NULL DEFAULT '{}',
    order_index INTEGER NOT NULL,
    FOREIGN KEY (level_id) REFERENCES jlpt_levels(id) ON DELETE CASCADE,
    FOREIGN KEY (unit_id) REFERENCES curriculum_units(id) ON DELETE CASCADE
);

-- 19. Kanji Items
CREATE TABLE IF NOT EXISTS kanji_items (
    id TEXT PRIMARY KEY,
    level_id TEXT NOT NULL,
    unit_id TEXT DEFAULT NULL,
    kanji TEXT NOT NULL,
    han_viet TEXT NOT NULL DEFAULT '',
    onyomi TEXT NOT NULL,
    kunyomi TEXT NOT NULL,
    meaning_vi TEXT NOT NULL,
    radicals TEXT NOT NULL,
    stroke_count INTEGER NOT NULL,
    stroke_order_svg TEXT DEFAULT '',
    compound_words_json TEXT NOT NULL DEFAULT '[]',
    example_japanese TEXT DEFAULT '',
    example_vietnamese TEXT DEFAULT '',
    mnemonic_vi TEXT DEFAULT '',
    structure_type TEXT DEFAULT '',
    components_json TEXT NOT NULL DEFAULT '[]',
    book_unit INTEGER DEFAULT NULL,
    book_number INTEGER DEFAULT NULL,
    pictogram_key TEXT DEFAULT '',
    FOREIGN KEY (level_id) REFERENCES jlpt_levels(id) ON DELETE CASCADE
);

-- 20. Four-Skills Exercises (Listening, Reading, Writing, Speaking across N5-N1)
CREATE TABLE IF NOT EXISTS skill_exercises (
    id TEXT PRIMARY KEY,
    level_id TEXT NOT NULL,
    skill_type TEXT NOT NULL CHECK(skill_type IN ('listening', 'reading', 'writing', 'speaking')),
    title TEXT NOT NULL,
    topic TEXT NOT NULL DEFAULT '',
    payload_json TEXT NOT NULL,
    order_index INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (level_id) REFERENCES jlpt_levels(id) ON DELETE CASCADE
);

-- 21. JLPT Mock Tests (N5-N1)
CREATE TABLE IF NOT EXISTS mock_tests (
    id TEXT PRIMARY KEY,
    level_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    pass_score INTEGER NOT NULL DEFAULT 80,
    max_score INTEGER NOT NULL DEFAULT 180,
    questions_json TEXT NOT NULL DEFAULT '[]',
    is_active INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (level_id) REFERENCES jlpt_levels(id) ON DELETE CASCADE
);

-- 22. Mock Test Attempts
CREATE TABLE IF NOT EXISTS mock_test_attempts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    mock_test_id TEXT NOT NULL,
    score_estimated INTEGER NOT NULL,
    max_score INTEGER NOT NULL DEFAULT 180,
    accuracy INTEGER NOT NULL,
    correct_count INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    passed INTEGER NOT NULL DEFAULT 0,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    sections_json TEXT NOT NULL DEFAULT '[]',
    answers_json TEXT NOT NULL DEFAULT '{}',
    xp_earned INTEGER NOT NULL DEFAULT 0,
    idempotency_key TEXT UNIQUE NOT NULL,
    completed_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (mock_test_id) REFERENCES mock_tests(id) ON DELETE CASCADE
);

-- 23. Game Definitions (18 Official Interactive Modes)
CREATE TABLE IF NOT EXISTS game_definitions (
    id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    rules TEXT NOT NULL DEFAULT '',
    game_type TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'speed',
    icon TEXT NOT NULL,
    default_xp_reward INTEGER NOT NULL DEFAULT 20,
    counts_for_streak INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1
);

-- 24. Game Sessions
CREATE TABLE IF NOT EXISTS game_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    game_id TEXT NOT NULL,
    level_code TEXT NOT NULL DEFAULT 'N5',
    status TEXT NOT NULL DEFAULT 'completed' CHECK(status IN ('in_progress', 'completed', 'abandoned')),
    questions_json TEXT NOT NULL DEFAULT '[]',
    score INTEGER NOT NULL DEFAULT 0,
    max_streak INTEGER NOT NULL DEFAULT 0,
    accuracy REAL NOT NULL DEFAULT 0.0,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    xp_earned INTEGER NOT NULL DEFAULT 0,
    coins_earned INTEGER NOT NULL DEFAULT 0,
    mistakes_json TEXT DEFAULT '[]',
    idempotency_key TEXT UNIQUE DEFAULT NULL,
    started_at TEXT NOT NULL DEFAULT (datetime('now')),
    played_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (game_id) REFERENCES game_definitions(id) ON DELETE CASCADE
);

-- 25. Game Answers (Per-question server verification)
CREATE TABLE IF NOT EXISTS game_answers (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    submitted_answer TEXT NOT NULL,
    is_correct INTEGER NOT NULL DEFAULT 0,
    answered_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(session_id, question_id),
    FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE
);

-- 26. Achievements
CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    target_value INTEGER NOT NULL,
    xp_reward INTEGER NOT NULL,
    coin_reward INTEGER NOT NULL DEFAULT 10,
    badge_icon TEXT NOT NULL
);

-- 27. User Achievements
CREATE TABLE IF NOT EXISTS user_achievements (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    achievement_id TEXT NOT NULL,
    current_value INTEGER NOT NULL DEFAULT 0,
    is_unlocked INTEGER NOT NULL DEFAULT 0,
    unlocked_at TEXT DEFAULT NULL,
    UNIQUE(user_id, achievement_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE
);

-- 28. Learning Plans
CREATE TABLE IF NOT EXISTS learning_plans (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL,
    target_level TEXT NOT NULL DEFAULT 'N3',
    exam_date TEXT DEFAULT '',
    daily_minutes INTEGER NOT NULL DEFAULT 30,
    weekly_days INTEGER NOT NULL DEFAULT 6,
    focus_areas_json TEXT NOT NULL DEFAULT '["vocabulary","grammar","kanji","listening"]',
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 29. Study Sessions (Unified Learning History)
CREATE TABLE IF NOT EXISTS study_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    activity_type TEXT NOT NULL CHECK(activity_type IN ('lesson', 'vocab', 'grammar', 'kanji', 'game', 'mock_test', 'review', 'skill')),
    reference_id TEXT NOT NULL,
    title TEXT NOT NULL,
    level_code TEXT NOT NULL DEFAULT 'N5',
    score INTEGER NOT NULL DEFAULT 0,
    xp_earned INTEGER NOT NULL DEFAULT 0,
    coins_earned INTEGER NOT NULL DEFAULT 0,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    local_date TEXT NOT NULL,
    idempotency_key TEXT DEFAULT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 30. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('streak', 'milestone', 'reward', 'lesson', 'review', 'security', 'system')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 31. User Settings
CREATE TABLE IF NOT EXISTS user_settings (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL,
    streak_reminder_enabled INTEGER NOT NULL DEFAULT 1,
    reminder_time TEXT NOT NULL DEFAULT '20:00',
    quiet_hours_start TEXT NOT NULL DEFAULT '22:30',
    quiet_hours_end TEXT NOT NULL DEFAULT '07:00',
    reduce_motion INTEGER NOT NULL DEFAULT 0,
    haptic_enabled INTEGER NOT NULL DEFAULT 1,
    show_romaji INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 32. Admin Audit Logs (Immutable)
CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id TEXT PRIMARY KEY,
    admin_user_id TEXT,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    details_json TEXT DEFAULT '{}',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Indexes for fast queries & scalability
CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id, revoked_at);
CREATE INDEX IF NOT EXISTS idx_streak_days_user_date ON streak_days(user_id, local_date);
CREATE INDEX IF NOT EXISTS idx_lesson_events_user_lesson ON lesson_completion_events(user_id, lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_attempts_user ON lesson_attempts(user_id, lesson_id, status);
CREATE INDEX IF NOT EXISTS idx_vocab_level_unit ON vocabulary_items(level_id, unit_id);
CREATE INDEX IF NOT EXISTS idx_vocab_progress_due ON vocabulary_progress(user_id, due_date, status);
CREATE INDEX IF NOT EXISTS idx_grammar_level_unit ON grammar_points(level_id, unit_id);
CREATE INDEX IF NOT EXISTS idx_kanji_level_unit ON kanji_items(level_id, unit_id);
CREATE INDEX IF NOT EXISTS idx_reward_tx_user ON reward_transactions(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_lessons_unit ON lessons(unit_id, order_index);
CREATE INDEX IF NOT EXISTS idx_game_sessions_user ON game_sessions(user_id, played_at);
CREATE INDEX IF NOT EXISTS idx_study_sessions_user_date ON study_sessions(user_id, local_date, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read, created_at);

-- =========================================================================
-- HUST NIHONGO 2.0 TABLES (Smart Mistakes, Extended SRS, Placement, Journal,
-- Custom Decks, Live 1v1 Arena, Study Clans, Classrooms & Media Uploads)
-- =========================================================================

-- 33. Smart Mistake Notebook + Extended SM-2 SRS (Vocab, Kanji, Grammar, Speaking, Conjugation)
CREATE TABLE IF NOT EXISTS user_mistakes (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    item_type TEXT NOT NULL CHECK(item_type IN ('vocab', 'kanji', 'grammar', 'speaking', 'conjugation', 'exam')),
    item_key TEXT NOT NULL,
    prompt TEXT NOT NULL,
    expected_answer TEXT NOT NULL,
    user_answer TEXT NOT NULL DEFAULT '',
    explanation_vi TEXT NOT NULL DEFAULT '',
    level_code TEXT NOT NULL DEFAULT 'N5',
    source_type TEXT NOT NULL DEFAULT 'lesson',
    interval_days INTEGER NOT NULL DEFAULT 1,
    repetition INTEGER NOT NULL DEFAULT 0,
    ease_factor REAL NOT NULL DEFAULT 2.5,
    due_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'relearning' CHECK(status IN ('relearning', 'learning', 'reviewing', 'mastered')),
    wrong_count INTEGER NOT NULL DEFAULT 1,
    last_reviewed_at TEXT DEFAULT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, item_type, item_key),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 34. Adaptive Placement Test & JLPT Exam Countdown Plans
CREATE TABLE IF NOT EXISTS placement_plans (
    user_id TEXT PRIMARY KEY,
    recommended_level TEXT NOT NULL DEFAULT 'N5',
    placement_score INTEGER NOT NULL DEFAULT 0,
    accuracy INTEGER NOT NULL DEFAULT 0,
    breakdown_json TEXT NOT NULL DEFAULT '{}',
    target_exam_level TEXT NOT NULL DEFAULT 'N5',
    target_exam_date TEXT NOT NULL DEFAULT '2026-07-05',
    daily_lesson_kpi INTEGER NOT NULL DEFAULT 2,
    daily_srs_kpi INTEGER NOT NULL DEFAULT 20,
    taken_at TEXT DEFAULT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 35. Daily 3-Sentence Japanese Journal (AI Corrected)
CREATE TABLE IF NOT EXISTS journal_entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    topic_vi TEXT NOT NULL,
    content_jp TEXT NOT NULL,
    corrected_jp TEXT NOT NULL,
    ai_score INTEGER NOT NULL DEFAULT 80,
    feedback_vi TEXT NOT NULL DEFAULT '',
    errors_json TEXT NOT NULL DEFAULT '[]',
    level_code TEXT NOT NULL DEFAULT 'N5',
    local_date TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 36. Custom Specialty Flashcard Decks (Shareable QR + Anki CSV)
CREATE TABLE IF NOT EXISTS custom_decks (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    share_code TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'IT & Kỹ thuật',
    description TEXT NOT NULL DEFAULT '',
    level_code TEXT NOT NULL DEFAULT 'N5',
    is_public INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 37. Custom Deck Cards
CREATE TABLE IF NOT EXISTS custom_deck_cards (
    id TEXT PRIMARY KEY,
    deck_id TEXT NOT NULL,
    front_jp TEXT NOT NULL,
    reading TEXT NOT NULL DEFAULT '',
    meaning_vi TEXT NOT NULL,
    example_jp TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (deck_id) REFERENCES custom_decks(id) ON DELETE CASCADE
);

-- 38. Study Clans (Group Streak & Motivation Clubs)
CREATE TABLE IF NOT EXISTS study_clans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    slogan TEXT NOT NULL DEFAULT 'Cùng nhau chinh phục JLPT mỗi ngày!',
    owner_id TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 39. Study Clan Members
CREATE TABLE IF NOT EXISTS study_clan_members (
    clan_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('owner', 'member')),
    joined_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (clan_id, user_id),
    FOREIGN KEY (clan_id) REFERENCES study_clans(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 40. Live 1v1 Arena Matches & Weekly League Points
CREATE TABLE IF NOT EXISTS arena_matches (
    id TEXT PRIMARY KEY,
    room_code TEXT UNIQUE NOT NULL,
    level_code TEXT NOT NULL DEFAULT 'N5',
    mode TEXT NOT NULL DEFAULT 'vocab',
    player1_id TEXT NOT NULL,
    player2_id TEXT DEFAULT NULL,
    player2_name TEXT NOT NULL DEFAULT 'HUST Rival Bot',
    player1_score INTEGER NOT NULL DEFAULT 0,
    player2_score INTEGER NOT NULL DEFAULT 0,
    winner_id TEXT DEFAULT NULL,
    status TEXT NOT NULL DEFAULT 'waiting' CHECK(status IN ('waiting', 'active', 'completed')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    finished_at TEXT DEFAULT NULL,
    FOREIGN KEY (player1_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 41. Admin Classrooms & Homework Assignments
CREATE TABLE IF NOT EXISTS classrooms (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    teacher_id TEXT,
    level_code TEXT NOT NULL DEFAULT 'N5',
    description TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS classroom_assignments (
    id TEXT PRIMARY KEY,
    classroom_id TEXT NOT NULL,
    unit_id TEXT NOT NULL,
    title TEXT NOT NULL,
    due_date TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE
);

-- 42. Uploaded Kaiwa Videos (Admin CMS for N5-N1)
CREATE TABLE IF NOT EXISTS uploaded_kaiwa_videos (
    id TEXT PRIMARY KEY,
    level_code TEXT NOT NULL,
    unit_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    filename TEXT NOT NULL,
    file_size_bytes INTEGER NOT NULL DEFAULT 0,
    uploaded_by TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(level_code, unit_number),
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_mistakes_user_due ON user_mistakes(user_id, due_date, status);
CREATE INDEX IF NOT EXISTS idx_journal_user_date ON journal_entries(user_id, local_date);
CREATE INDEX IF NOT EXISTS idx_deck_cards_deck ON custom_deck_cards(deck_id, order_index);
CREATE INDEX IF NOT EXISTS idx_arena_matches_status ON arena_matches(status, created_at);

-- =========================================================================
-- HUST NIHONGO 3.0 TABLES (Kana Mastery, Sakura Garden, Rirekisho CV, Survival)
-- =========================================================================

-- 43. Hiragana & Katakana Mastery Progress
CREATE TABLE IF NOT EXISTS kana_progress (
    user_id TEXT NOT NULL,
    kana_char TEXT NOT NULL,
    script_type TEXT NOT NULL CHECK(script_type IN ('hiragana', 'katakana')),
    mastery_level INTEGER NOT NULL DEFAULT 1,
    practice_count INTEGER NOT NULL DEFAULT 1,
    last_practiced_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, kana_char),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 44. Sakura Garden Unlocked Items (Purchased with earned Coins)
CREATE TABLE IF NOT EXISTS sakura_garden_items (
    user_id TEXT NOT NULL,
    item_code TEXT NOT NULL,
    unlocked_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, item_code),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 45. Japanese Rirekisho CV Builder Persistence
CREATE TABLE IF NOT EXISTS japanese_resumes (
    user_id TEXT PRIMARY KEY,
    full_name_kanji TEXT NOT NULL DEFAULT '',
    full_name_furigana TEXT NOT NULL DEFAULT '',
    birth_date TEXT NOT NULL DEFAULT '2003-01-15',
    gender TEXT NOT NULL DEFAULT '男',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT 'ハノイ市ハイバーチュン区ダイコーヴィエット通り1番',
    education_json TEXT NOT NULL DEFAULT '[]',
    licenses_json TEXT NOT NULL DEFAULT '[]',
    jiko_pr TEXT NOT NULL DEFAULT '',
    shibo_doki TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 46. Japan Survival Simulator Completed Stages
CREATE TABLE IF NOT EXISTS survival_progress (
    user_id TEXT NOT NULL,
    stage_id TEXT NOT NULL,
    completed_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, stage_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
