export type JlptLevelCode = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface User {
  id: string;
  email: string;
  display_name: string;
  full_name: string;
  role: 'user' | 'admin';
  is_verified: number;
  profile_completed: number;
  status: 'pending' | 'active' | 'suspended' | 'deleted';
  created_at: string;
  avatar_url: string;
  study_goal: string;
  current_level: JlptLevelCode;
  target_level: JlptLevelCode;
  daily_target_minutes: number;
  jlpt_target_date: string;
  timezone: string;
  xp: number;
  coins: number;
  learning_level: number;
  total_study_minutes: number;
  words_learned: number;
  words_mastered: number;
  lessons_completed: number;
  current_streak: number;
  longest_streak: number;
  total_study_days: number;
  last_active_date: string | null;
  streak_freezes_left: number;
}

export interface UserSettings {
  streakReminderEnabled: boolean;
  reminderTime: string;
  quietHoursStart: string;
  quietHoursEnd: string;
  reduceMotion: boolean;
  hapticEnabled: boolean;
  showRomaji: boolean;
}

export interface UserSessionInfo {
  id: string;
  device_info: string;
  ip_address: string;
  last_active_at: string;
  created_at: string;
  expires_at: string;
  isCurrent: boolean;
}

export interface NotificationItem {
  id: string;
  type: 'streak' | 'milestone' | 'reward' | 'lesson' | 'review' | 'security' | 'system';
  title: string;
  message: string;
  is_read: number;
  created_at: string;
}

export interface StreakStatus {
  currentStreak: number;
  longestStreak: number;
  totalStudyDays: number;
  lastActiveDate: string | null;
  todayDate: string;
  todayStatus:
    | 'no_streak'
    | 'pending_today'
    | 'active_today'
    | 'streak_at_risk'
    | 'streak_broken'
    | 'milestone_reached';
  streakFreezesLeft: number;
  canUseFreezeYesterday: boolean;
  yesterdayDate: string;
  nextMilestone: {
    id: string;
    days: number;
    title: string;
    xpReward: number;
    coinReward: number;
    badgeId: string;
    progressPercentage: number;
  } | null;
  unclaimedMilestonesCount: number;
}

export interface CalendarDay {
  local_date: string;
  completed_lessons_count: number;
  study_minutes: number;
  xp_earned: number;
  words_learned_count: number;
  games_played_count: number;
  is_valid_study_day: number;
  is_frozen: number;
  milestone_titles?: string[];
}

export interface Milestone {
  id: string;
  milestoneDays: number;
  title: string;
  description: string;
  xpReward: number;
  coinReward: number;
  badgeId: string;
  badgeIcon: string;
  isActive: boolean;
  status: 'locked' | 'unlocked' | 'claimed';
  achievedAt: string | null;
  claimedAt: string | null;
}

export interface AchievementItem {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  target_value: number;
  xp_reward: number;
  coin_reward: number;
  badge_icon: string;
  current_value: number;
  is_unlocked: number;
  unlocked_at: string | null;
}

export interface RewardTransaction {
  id: string;
  reward_type: 'xp' | 'coins' | 'badge' | 'freeze';
  reward_source: string;
  source_id: string;
  amount: number;
  description: string;
  status: string;
  created_at: string;
}

export interface JLPTLevel {
  id: string;
  code: JlptLevelCode;
  name: string;
  tagline: string;
  description: string;
  reference_note: string;
  target_vocab: number;
  target_kanji: number;
  target_grammar: number;
  total_units: number;
  actual_units?: number;
  actual_lessons?: number;
  completed_lessons?: number;
  outcomes: string[];
}

export interface DialogueLine {
  speaker: string;
  jp: string;
  reading: string;
  vi: string;
}

export interface CurriculumUnit {
  id: string;
  level_id: string;
  level_code?: JlptLevelCode;
  unit_number: number;
  title: string;
  description: string;
  topic: string;
  source_attribution: string;
  dialogue: DialogueLine[];
  kaiwa_video_url?: string | null;
  order_index: number;
  total_lessons: number;
  completed_lessons?: number;
  vocab_count?: number;
  grammar_count?: number;
  kanji_count?: number;
}

export interface LessonQuizQuestion {
  id: string;
  type: 'vocabulary' | 'grammar' | 'kanji' | 'listening';
  prompt: string;
  subtext?: string;
  audioText?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Lesson {
  id: string;
  unit_id: string;
  unit_title?: string;
  unit_number?: number;
  level_code?: JlptLevelCode;
  lesson_number: number;
  title: string;
  lesson_type: 'vocabulary' | 'grammar' | 'kanji' | 'listening' | 'reading' | 'unit_test';
  estimated_minutes: number;
  xp_reward: number;
  completion_rule: string;
  min_pass_score: number;
  order_index: number;
  is_completed?: number;
}

export interface VocabularyItem {
  id: string;
  level_id: string;
  level_code?: JlptLevelCode;
  unit_id: string;
  kanji: string;
  hiragana: string;
  katakana: string;
  furigana: string;
  romaji: string;
  vietnamese_meaning: string;
  part_of_speech: string;
  topic: string;
  audio_url: string;
  example_japanese: string;
  example_reading: string;
  example_vietnamese: string;
  collocations: string;
  related_words: string;
  notes: string;
  srs_status?: 'new' | 'learning' | 'reviewing' | 'relearning' | 'mastered';
  is_favorite?: number;
  personal_note?: string;
  interval_days?: number;
  repetition?: number;
  ease_factor?: number;
  due_date?: string;
  correct_count?: number;
  incorrect_count?: number;
}

export interface GrammarPoint {
  id: string;
  level_id: string;
  level_code?: JlptLevelCode;
  unit_id: string;
  pattern: string;
  meaning_vi: string;
  structure: string;
  vietnamese_explanation: string;
  context: string;
  examples: Array<{ jp: string; reading?: string; vi: string }>;
  similar_patterns: string[];
  common_mistakes: string;
  exercise?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanationVi: string;
  };
  order_index: number;
}

export type KanjiStructureType =
  | 'single'
  | 'left_right'
  | 'top_bottom'
  | 'top_left'
  | 'bottom_left'
  | 'full_enclose'
  | 'open_bottom'
  | 'open_top_right';

export interface KanjiComponentPart {
  symbol: string;
  labelVi: string;
}

export interface KanjiItem {
  id: string;
  level_id: string;
  level_code?: JlptLevelCode;
  unit_id?: string | null;
  kanji: string;
  han_viet: string;
  onyomi: string;
  kunyomi: string;
  meaning_vi: string;
  radicals: string;
  stroke_count: number;
  stroke_order_svg: string;
  compounds: Array<{ kanji: string; hiragana: string; meaning: string }>;
  example_japanese: string;
  example_vietnamese: string;
  mnemonic_vi?: string;
  structure_type?: KanjiStructureType | '';
  components?: KanjiComponentPart[];
  book_unit?: number | null;
  book_number?: number | null;
  pictogram_key?: string;
}

export interface N5BookKanjiEntry {
  bookNumber: number;
  bookUnit: number;
  n5UnitId: string;
  minnaLessonRef: string;
  kanji: string;
  hanViet: string;
  onyomi: string;
  kunyomi: string;
  meaningVi: string;
  strokeCount: number;
  radical: string;
  structureType: KanjiStructureType;
  radicalPosition: string;
  components: KanjiComponentPart[];
  visualMnemonic: string;
  pictogramKey?: string;
  isBasicStroke35?: boolean;
  basicStrokeGroup?: 1 | 2 | 3 | 4;
  compounds: Array<{ kanji: string; hiragana: string; meaning: string }>;
  exampleJp: string;
  exampleReading: string;
  exampleVi: string;
}

export interface N5KanjiRoadmapResponse {
  success: boolean;
  methodology: {
    bookTitle: string;
    author: string;
    totalKanji: number;
    totalUnits: number;
    totalBasicStrokes: number;
    totalNinjaReviews: number;
    corePhilosophy: string;
    fiveSteps: Array<{ step: number; jp: string; title: string; desc: string }>;
    minnaScheduleMap: Array<{ minnaRange: string; target: string; kanjiCount: string }>;
  };
  part1: {
    title: string;
    subtitle: string;
    scriptsComparison: Array<{ name: string; role: string; example: string; tip: string }>;
    pictogramBoards: Array<{ id: string; title: string; subtitle: string; imageUrl: string; chars: string[] }>;
    lookalikeDrills: Array<{ id: string; pair: [string, string]; prompt: string; targetChar: string; tip: string }>;
  };
  part2: {
    title: string;
    subtitle: string;
    slicingIllustrationUrl: string;
    basicStrokeGroups: Array<{ group: number; name: string; strokeTip: string; chars: string[] }>;
    structureFrames: Array<{ type: KanjiStructureType; nameVi: string; nameJp: string; desc: string; examples: string[] }>;
    sharedComponentGroups: Array<{ radical: string; nameVi: string; chars: string[] }>;
  };
  units: Array<{
    unitNumber: number;
    title: string;
    titleJp: string;
    minnaLessonRef: string;
    bannerImage: string;
    themeFocus: string;
    kanjiRange: [number, number];
    hakaseTitle: string;
    hakaseTips: string[];
    readingTitle: string;
    readingLines: Array<{ jp: string; reading: string; vi: string }>;
  }>;
  ninjaReviews: Array<{
    ninjaNumber: number;
    title: string;
    rangeLabel: string;
    minnaMilestone: string;
    badgeTitle: string;
    bannerImage: string;
    focusSkills: string[];
    readingPassage: { title: string; jp: string; reading: string; vi: string };
    quiz: Array<{ prompt: string; options: string[]; correctIndex: number; explanation: string }>;
  }>;
  sevenRadicalPositions: Array<{
    id: string;
    roman: string;
    nameJp: string;
    nameVi: string;
    description: string;
    radicals: Array<{ symbol: string; nameVi: string; meaningVi: string; examples: string[] }>;
  }>;
  kanji: N5BookKanjiEntry[];
}

export interface GameDefinition {
  id: string;
  code: string;
  title: string;
  description: string;
  rules: string;
  game_type: string;
  category: string;
  icon: string;
  default_xp_reward: number;
  counts_for_streak: number;
}

export interface StudyHistoryItem {
  id: string;
  activity_type: string;
  reference_id: string;
  title: string;
  level_code: JlptLevelCode;
  score: number;
  xp_earned: number;
  coins_earned: number;
  duration_seconds: number;
  local_date: string;
  created_at: string;
}
