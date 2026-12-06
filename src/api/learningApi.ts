import { apiRequest } from './client.ts';
import type {
  CurriculumUnit,
  GrammarPoint,
  JLPTLevel,
  KanjiItem,
  Lesson,
  LessonQuizQuestion,
  N5KanjiRoadmapResponse,
  StudyHistoryItem,
  VocabularyItem,
} from '../types/index.ts';

export const learningApi = {
  getLevels: () => apiRequest<{ success: boolean; levels: JLPTLevel[] }>('/learning/levels'),

  getUnits: (levelCode: string) =>
    apiRequest<{ success: boolean; units: CurriculumUnit[] }>(
      `/learning/levels/${encodeURIComponent(levelCode)}/units`
    ),

  getLessons: (unitId: string) =>
    apiRequest<{ success: boolean; lessons: Lesson[] }>(
      `/learning/units/${encodeURIComponent(unitId)}/lessons`
    ),

  getAllLessons: (levelCode?: string) =>
    apiRequest<{ success: boolean; lessons: Lesson[] }>(
      `/learning/lessons${levelCode ? `?level=${encodeURIComponent(levelCode)}` : ''}`
    ),

  getLessonDetail: (lessonId: string) =>
    apiRequest<{
      success: boolean;
      lesson: Lesson & {
        unit_title: string;
        unit_number: number;
        level_code: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
        source_attribution: string;
        dialogue: Array<{ speaker: string; jp: string; reading: string; vi: string }>;
        kaiwa_video_url?: string | null;
      };
      vocabulary: VocabularyItem[];
      grammar: GrammarPoint[];
      kanji: KanjiItem[];
      practiceQuiz: LessonQuizQuestion[];
    }>(`/learning/lessons/${encodeURIComponent(lessonId)}`),

  startLesson: (lessonId: string) =>
    apiRequest<{ success: boolean; attemptId: string; startedAt: string }>(
      `/learning/lessons/${encodeURIComponent(lessonId)}/start`,
      { method: 'POST' }
    ),

  completeLesson: (
    lessonId: string,
    data: {
      attemptId?: string;
      answers?: Record<string, string>;
      studyMinutes?: number;
      idempotencyKey?: string;
    }
  ) =>
    apiRequest<{
      success: boolean;
      idempotent?: boolean;
      isNewStreakDay?: boolean;
      currentStreak?: number;
      longestStreak?: number;
      score?: number;
      passed?: boolean;
      earnedXp?: number;
      earnedCoins?: number;
      unlockedMilestones?: Array<{
        id: string;
        milestone_days: number;
        title: string;
        xp_reward: number;
        coin_reward: number;
        badge_id: string;
      }>;
      message?: string;
    }>(`/learning/lessons/${encodeURIComponent(lessonId)}/complete`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Vocabulary Catalog + SRS
  getVocabulary: (params?: {
    level?: string;
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.level && params.level !== 'ALL') qs.set('level', params.level);
    if (params?.search) qs.set('search', params.search);
    if (params?.status && params.status !== 'ALL') qs.set('status', params.status);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    return apiRequest<{
      success: boolean;
      items: VocabularyItem[];
      total: number;
      page: number;
      totalPages: number;
    }>(`/learning/vocabulary?${qs.toString()}`);
  },

  getSRSQueue: (level?: string) =>
    apiRequest<{
      success: boolean;
      queue: VocabularyItem[];
      stats: {
        dueCount: number;
        learningCount: number;
        reviewingCount: number;
        masteredCount: number;
        difficultCount: number;
      };
    }>(`/learning/srs/queue${level && level !== 'ALL' ? `?level=${encodeURIComponent(level)}` : ''}`),

  reviewWordSRS: (vocabId: string, rating: number) =>
    apiRequest<{
      success: boolean;
      nextReviewDays: number;
      dueDate: string;
      status: string;
      xpEarned: number;
    }>('/learning/srs/review', {
      method: 'POST',
      body: JSON.stringify({ vocabId, rating }),
    }),

  toggleFavorite: (vocabId: string) =>
    apiRequest<{ success: boolean; isFavorite: boolean }>(
      `/learning/vocab/${encodeURIComponent(vocabId)}/favorite`,
      { method: 'POST' }
    ),

  saveVocabNote: (vocabId: string, note: string) =>
    apiRequest<{ success: boolean; note: string }>(
      `/learning/vocab/${encodeURIComponent(vocabId)}/note`,
      { method: 'PUT', body: JSON.stringify({ note }) }
    ),

  // Grammar Catalog (paginated 530+ patterns N5-N1)
  getGrammar: (params?: { level?: string; search?: string; page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.level && params.level !== 'ALL') qs.set('level', params.level);
    if (params?.search) qs.set('search', params.search);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    return apiRequest<{
      success: boolean;
      items: GrammarPoint[];
      total: number;
      page: number;
      totalPages: number;
      levelCounts?: Record<string, number>;
    }>(`/learning/grammar?${qs.toString()}`);
  },

  // Kanji Catalog (paginated 2,200+ characters N5-N1)
  getKanji: (params?: { level?: string; search?: string; page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.level && params.level !== 'ALL') qs.set('level', params.level);
    if (params?.search) qs.set('search', params.search);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    return apiRequest<{
      success: boolean;
      items: KanjiItem[];
      total: number;
      page: number;
      totalPages: number;
      levelCounts?: Record<string, number>;
    }>(`/learning/kanji?${qs.toString()}`);
  },

  // Authoritative N5 Minna no Nihongo Kanji I Roadmap (220 Kanji + 20 Units + 35 Strokes + 4 Ninja Reviews)
  getN5KanjiRoadmap: () => apiRequest<N5KanjiRoadmapResponse>('/learning/kanji/n5-roadmap'),

  // Interactive Kaiwa Roleplay Scenarios (45+ N5-N1)
  getKaiwaScenarios: (level?: string) =>
    apiRequest<{
      success: boolean;
      total: number;
      scenarios: Array<{
        id: string;
        level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
        title: string;
        titleJa: string;
        sceneVi: string;
        roleVi: string;
        partnerName: string;
        turns: Array<{
          speaker: 'partner' | 'user';
          speakerName: string;
          jp: string;
          reading: string;
          vi: string;
          options?: Array<{
            jp: string;
            reading: string;
            vi: string;
            correct: boolean;
            feedbackVi: string;
          }>;
        }>;
      }>;
    }>(`/learning/kaiwa${level && level !== 'ALL' ? `?level=${encodeURIComponent(level)}` : ''}`),

  // N5 Kaiwa Videos (25 real MP4 videos mapped 1-to-1 to N5 Units 1..25)
  getKaiwaVideos: (level?: string) =>
    apiRequest<{
      success: boolean;
      total: number;
      videos: Array<{
        id: string;
        unitId: string;
        lessonId: string;
        levelCode: 'N5';
        unitNumber: number;
        title: string;
        topic: string;
        description: string;
        videoUrl: string;
        fileSizeMb: number;
        dialogue: Array<{ speaker: string; jp: string; reading: string; vi: string }>;
      }>;
    }>(`/learning/kaiwa-videos${level ? `?level=${encodeURIComponent(level)}` : ''}`),

  // AI Japanese Speaking Coach — Shadowing & Pronunciation/Particle Error Detection
  evaluateSpeaking: (data: {
    targetJp: string;
    targetReading?: string;
    spokenText: string;
    level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
    context?: string;
  }) =>
    apiRequest<{
      success: boolean;
      evaluation: {
        overallScore: number;
        grade: 'S' | 'A' | 'B' | 'C' | 'D';
        breakdown: {
          contentAccuracy: number;
          particleAccuracy: number;
          rhythmAccuracy: number;
        };
        targetJp: string;
        targetReading: string;
        spokenText: string;
        normalizedSpoken: string;
        normalizedTarget: string;
        diffSegments: Array<{
          text: string;
          expected?: string;
          status: 'match' | 'wrong' | 'missing' | 'extra';
        }>;
        errors: Array<{
          type: string;
          severity: 'high' | 'medium' | 'low';
          found: string;
          expected: string;
          titleVi: string;
          tipVi: string;
        }>;
        correctedJp: string;
        correctedReading: string;
        summaryVi: string;
        aiCoachingVi: string;
        aiEngine: 'linguistic_engine' | 'linguistic_engine+gemini';
        xpAwarded: number;
      };
    }>('/ai/speaking-evaluate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // AI Japanese Interactive Roleplay Turn Evaluation
  evaluateRoleplayTurn: (data: { scenarioId: string; turnIndex: number; spokenText: string }) =>
    apiRequest<{
      success: boolean;
      reply: {
        score: number;
        isNatural: boolean;
        errors: Array<{
          type: string;
          severity: 'high' | 'medium' | 'low';
          found: string;
          expected: string;
          titleVi: string;
          tipVi: string;
        }>;
        diffSegments: Array<{
          text: string;
          expected?: string;
          status: 'match' | 'wrong' | 'missing' | 'extra';
        }>;
        correctedJp: string;
        correctedReading: string;
        correctedVi: string;
        coachingVi: string;
        partnerReply: {
          speakerName: string;
          jp: string;
          reading: string;
          vi: string;
        } | null;
        nextTurnIndex: number;
        isScenarioComplete: boolean;
        aiEngine: 'linguistic_engine' | 'linguistic_engine+gemini';
        xpAwarded: number;
      };
    }>('/ai/speaking-roleplay', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // 4 Skills
  getSkills: (params?: { skillType?: string; level?: string }) => {
    const qs = new URLSearchParams();
    if (params?.skillType) qs.set('type', params.skillType);
    if (params?.level && params.level !== 'ALL') qs.set('level', params.level);
    return apiRequest<{
      success: boolean;
      items: Array<{
        id: string;
        level_code: string;
        skill_type: 'listening' | 'reading' | 'writing' | 'speaking';
        title: string;
        topic: string;
        payload: Record<string, unknown>;
      }>;
    }>(`/learning/skills?${qs.toString()}`);
  },

  recordSkillPractice: (
    exerciseId: string,
    data: { score: number; durationSeconds: number; idempotencyKey?: string }
  ) =>
    apiRequest<{ success: boolean; xpEarned: number; coinsEarned: number }>(
      `/learning/skills/${encodeURIComponent(exerciseId)}/complete`,
      { method: 'POST', body: JSON.stringify(data) }
    ),

  // Mock Tests (N5-N1)
  getMockTests: (level?: string) =>
    apiRequest<{
      success: boolean;
      tests: Array<{
        id: string;
        level_code: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
        title: string;
        description: string;
        duration_minutes: number;
        pass_score: number;
        max_score: number;
        question_count: number;
      }>;
    }>(`/learning/mock-tests${level && level !== 'ALL' ? `?level=${encodeURIComponent(level)}` : ''}`),

  getMockTestDetail: (testId: string) =>
    apiRequest<{
      success: boolean;
      test: {
        id: string;
        level_code: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
        title: string;
        description: string;
        duration_minutes: number;
        pass_score: number;
        max_score: number;
        questions: Array<{
          id: string;
          section: 'vocabulary' | 'grammar' | 'reading' | 'listening';
          prompt: string;
          passage?: string;
          audioScript?: string;
          options: string[];
        }>;
      };
    }>(`/learning/mock-tests/${encodeURIComponent(testId)}`),

  submitMockTest: (
    testId: string,
    data: { answers: Record<string, number>; durationSeconds: number; idempotencyKey: string }
  ) =>
    apiRequest<{
      success: boolean;
      evaluation: {
        correctCount: number;
        wrongCount: number;
        totalQuestions: number;
        accuracy: number;
        estimatedScore: number;
        maxEstimatedScore: number;
        passedEstimated: boolean;
        sectionalFailed?: boolean;
        sectionalWarnings?: string[];
        jlptGroups?: Array<{ key: string; label: string; score60: number; cutoff: number }>;
        formulaNote: string;
        xpEarned: number;
        coinsEarned: number;
        durationSeconds: number;
        sections: Array<{ section: string; correct: number; total: number; accuracy: number; scaledScore60?: number; belowCutoff?: boolean }>;
        questionResults: Array<{
          questionId: string;
          selectedIndex: number | null;
          correctIndex: number;
          isCorrect: boolean;
          explanationVi: string;
        }>;
        recommendations: string[];
      };
    }>(`/learning/mock-tests/${encodeURIComponent(testId)}/submit`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Progress & Analytics
  getProgressOverview: () =>
    apiRequest<{
      success: boolean;
      overview: {
        totalStudyMinutes: number;
        todayStudyMinutes: number;
        lessonsCompleted: number;
        totalLessonsCatalog: number;
        wordsLearned: number;
        wordsMastered: number;
        gamesPlayed: number;
        mockTestsCompleted: number;
        avgAccuracy: number;
        srsDistribution: {
          learning: number;
          reviewing: number;
          relearning: number;
          mastered: number;
        };
        levelProgress: Array<{
          code: string;
          completed: number;
          total: number;
          percent: number;
        }>;
      };
    }>('/progress/overview'),

  getProgressWeekly: () =>
    apiRequest<{
      success: boolean;
      days: Array<{ date: string; xp: number; minutes: number; lessons: number }>;
    }>('/progress/weekly'),

  getHistory: (params?: { type?: string; level?: string; range?: string }) => {
    const qs = new URLSearchParams();
    if (params?.type && params.type !== 'ALL') qs.set('type', params.type);
    if (params?.level && params.level !== 'ALL') qs.set('level', params.level);
    if (params?.range && params.range !== 'ALL') qs.set('range', params.range);
    return apiRequest<{ success: boolean; history: StudyHistoryItem[] }>(
      `/progress/history?${qs.toString()}`
    );
  },

  globalSearch: (q: string) =>
    apiRequest<{
      success: boolean;
      results: Array<{ category: string; title: string; subtitle: string; to: string }>;
    }>(`/learning/search?q=${encodeURIComponent(q)}`),
};
