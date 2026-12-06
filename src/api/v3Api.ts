import { apiRequest } from './client.ts';

export interface KanaEntry {
  char: string;
  romaji: string;
  row: string;
  group: 'basic' | 'dakuten' | 'yoon';
  strokes: number;
  mnemonicVi: string;
  exampleWord: string;
  exampleMeaningVi: string;
}

export interface OnomatopoeiaItem {
  id: string;
  word: string;
  category: string;
  level: string;
  icon: string;
  meaningVi: string;
  nuanceVi: string;
  exampleJp: string;
  exampleVi: string;
}

export interface IdiomItem {
  id: string;
  jp: string;
  reading: string;
  level: string;
  bodyPart: string;
  literalVi: string;
  figurativeVi: string;
  exampleJp: string;
  exampleVi: string;
}

export interface NoiseScenario {
  id: string;
  level: string;
  env: 'train' | 'cafe' | 'airport' | 'office';
  envLabelVi: string;
  title: string;
  audioJp: string;
  reading: string;
  translationVi: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface SurvivalStage {
  id: string;
  step: number;
  title: string;
  icon: string;
  summaryVi: string;
  essentialPhrases: Array<{ jp: string; vi: string }>;
  formGuide: Array<{ fieldJp: string; meaningVi: string }>;
  quiz: {
    prompt: string;
    options: string[];
    correctIndex: number;
  };
}

export interface JapaneseEraInfo {
  eraJp: string;
  eraYear: number;
  eraYearLabel: string;
  westernYear: number;
  displayJp: string;
}

export interface ResumeData {
  fullNameKanji: string;
  fullNameFurigana: string;
  birthDate: string;
  gender: '男' | '女' | 'その他';
  email: string;
  phone: string;
  address: string;
  education: Array<{ yearMonth: string; detail: string }>;
  licenses: Array<{ yearMonth: string; detail: string }>;
  jikoPr: string;
  shiboDoki: string;
  updatedAt?: string | null;
}

export interface SakuraGardenItem {
  code: string;
  name: string;
  emoji: string;
  costCoins: number;
  descVi: string;
}

export interface TreeStageInfo {
  stage: number;
  title: string;
  descriptionVi: string;
  bloomPercent: number;
  nextStageDays: number;
}

export const v3Api = {
  // 1. Hiragana & Katakana Academy
  getKana: () =>
    apiRequest<{
      success: boolean;
      hiragana: KanaEntry[];
      katakana: KanaEntry[];
      masteredChars: string[];
      progressMap: Record<string, { masteryLevel: number; practiceCount: number }>;
      stats: {
        hiraganaBasicTotal: number;
        hiraganaBasicMastered: number;
        katakanaBasicTotal: number;
        katakanaBasicMastered: number;
        hiraganaTotal: number;
        katakanaTotal: number;
        totalMastered: number;
        totalCatalog: number;
      };
    }>('/v3/kana'),

  practiceKana: (data: { kanaChar: string; scriptType: 'hiragana' | 'katakana'; mastered?: boolean }) =>
    apiRequest<{
      success: boolean;
      kanaChar: string;
      scriptType: 'hiragana' | 'katakana';
      xpEarned: number;
      masteryLevel: number;
      practiceCount: number;
      totalMastered: number;
    }>('/v3/kana/practice', { method: 'POST', body: JSON.stringify(data) }),

  // 2, 3, 4. Onomatopoeia, Idioms & Ambient Noise Listening
  getOnomatopoeia: () =>
    apiRequest<{ success: boolean; total: number; items: OnomatopoeiaItem[] }>('/v3/onomatopoeia'),

  getIdioms: () =>
    apiRequest<{ success: boolean; total: number; items: IdiomItem[] }>('/v3/idioms'),

  getNoiseListening: () =>
    apiRequest<{ success: boolean; total: number; scenarios: NoiseScenario[] }>('/v3/noise-listening'),

  // 5. Japan Survival Simulator
  getSurvival: () =>
    apiRequest<{
      success: boolean;
      totalStages: number;
      completedStageIds: string[];
      stages: SurvivalStage[];
    }>('/v3/survival'),

  completeSurvivalStage: (stageId: string) =>
    apiRequest<{
      success: boolean;
      stageId: string;
      alreadyCompleted: boolean;
      xpEarned: number;
      coinsEarned: number;
      completedStageIds: string[];
    }>(`/v3/survival/${encodeURIComponent(stageId)}/complete`, { method: 'POST' }),

  // 6. Japanese Rirekisho (履歴書) CV Builder
  getResume: () =>
    apiRequest<{
      success: boolean;
      resume: ResumeData;
      birthEra: JapaneseEraInfo;
      todayEra: JapaneseEraInfo;
      templates: Array<{ id: string; labelVi: string; jikoPr: string; shiboDoki: string }>;
    }>('/v3/resume'),

  saveResume: (data: Omit<ResumeData, 'updatedAt'>) =>
    apiRequest<{
      success: boolean;
      resume: ResumeData;
      birthEra: JapaneseEraInfo;
      todayEra: JapaneseEraInfo;
    }>('/v3/resume', { method: 'PUT', body: JSON.stringify(data) }),

  // 7. Printable A4 Genkouyoushi Kanji & Grammar Cheat-Sheets
  getWorksheet: (type: 'kanji' | 'grammar' | 'mistakes', level = 'N5', limit = 20) =>
    apiRequest<{
      success: boolean;
      type: 'kanji' | 'grammar' | 'mistakes';
      levelCode: string;
      title: string;
      requiresAuth?: boolean;
      total: number;
      items: Array<Record<string, unknown>>;
    }>(`/v3/worksheets?type=${encodeURIComponent(type)}&level=${encodeURIComponent(level)}&limit=${limit}`),

  // 8. HUST Sakura Garden & Coin Shop
  getGarden: () =>
    apiRequest<{
      success: boolean;
      authenticated: boolean;
      catalog: SakuraGardenItem[];
      unlockedCodes: string[];
      coins: number;
      xp: number;
      totalStudyMinutes: number;
      currentStreak: number;
      longestStreak: number;
      treeStage: TreeStageInfo;
    }>('/v3/garden'),

  buyGardenItem: (itemCode: string) =>
    apiRequest<{
      success: boolean;
      item: SakuraGardenItem;
      coinsRemaining: number;
      unlockedCodes: string[];
    }>('/v3/garden/buy', { method: 'POST', body: JSON.stringify({ itemCode }) }),

  // 9. Pomodoro Focus Session Logging
  completePomodoro: (data: { minutes: number; modeLabel?: string; soundscape?: string }) =>
    apiRequest<{
      success: boolean;
      minutesLogged: number;
      xpEarned: number;
      coinsEarned: number;
      totalStudyMinutes: number;
      totalXp: number;
      totalCoins: number;
    }>('/v3/pomodoro/complete', { method: 'POST', body: JSON.stringify(data) }),
};
