import { apiRequest } from './client.ts';

export interface PitchInfo {
  reading: string;
  moras: string[];
  pattern: Array<'L' | 'H'>;
  downstep: number;
  typeLabelVi: string;
  minimalPairNote?: string;
}

export interface ParsedToken {
  surface: string;
  reading: string;
  role: 'particle' | 'grammar' | 'verb' | 'noun' | 'adjective' | 'punctuation' | 'other';
  roleVi: string;
  meaningVi: string;
  hanViet?: string;
  explanationVi: string;
  pitch?: PitchInfo;
}

export const v2Api = {
  // Pitch Accent & KanjiVG Strokes
  getPitch: (reading: string) =>
    apiRequest<{ success: boolean; pitch: PitchInfo }>(`/v2/tools/pitch?reading=${encodeURIComponent(reading)}`),

  getKanjiStrokes: (char: string, strokes?: number) =>
    apiRequest<{
      success: boolean;
      kanji: string;
      codeHex: string;
      source: 'kanjivg' | 'fallback_guide';
      strokeCount: number;
      paths: string[];
      rulesVi: string[];
    }>(`/v2/tools/kanji-strokes/${encodeURIComponent(char)}${strokes ? `?strokes=${strokes}` : ''}`),

  // Conjugation Drill
  getConjugationDrills: (level = 'ALL', form = 'ALL') =>
    apiRequest<{
      success: boolean;
      total: number;
      drills: Array<{
        id: string;
        wordId: string;
        dict: string;
        reading: string;
        meaningVi: string;
        group: string;
        level: string;
        targetForm: string;
        formLabelVi: string;
        expectedKanji: string;
        expectedReading: string;
        ruleVi: string;
      }>;
    }>(`/v2/tools/conjugation-drill?level=${encodeURIComponent(level)}&form=${encodeURIComponent(form)}`),

  checkConjugation: (data: { wordId: string; targetForm: string; userAnswer: string }) =>
    apiRequest<{
      success: boolean;
      correct: boolean;
      expectedKanji: string;
      expectedReading: string;
      ruleVi: string;
      xpEarned: number;
    }>('/v2/tools/conjugation-check', { method: 'POST', body: JSON.stringify(data) }),

  // Counters & Confusables / Kanji Mindmap
  getCounters: () =>
    apiRequest<{
      success: boolean;
      families: Array<{
        id: string;
        counter: string;
        reading: string;
        nameVi: string;
        usageVi: string;
        iconEmoji: string;
        items: Array<{ n: number; jp: string; reading: string; irregular: boolean }>;
        tipVi: string;
      }>;
    }>('/v2/tools/counters'),

  getConfusables: () =>
    apiRequest<{
      success: boolean;
      clusters: Array<{
        id: string;
        coreRadical: string;
        title: string;
        mnemonicVi: string;
        nodes: Array<{ kanji: string; hanViet: string; meaningVi: string; diffHint: string }>;
      }>;
      pairs: Array<{
        id: string;
        level: string;
        pairTitle: string;
        leftLabel: string;
        rightLabel: string;
        differenceVi: string;
        leftExample: string;
        rightExample: string;
        quizPrompt: string;
        quizOptions: string[];
        correctIndex: number;
      }>;
    }>('/v2/tools/confusables'),

  // Smart Mistake Notebook & Extended SM-2 SRS
  getMistakes: (type = 'ALL') =>
    apiRequest<{
      success: boolean;
      total: number;
      countMap: Record<string, number>;
      items: Array<{
        id: string;
        item_type: string;
        prompt: string;
        expected_answer: string;
        user_answer: string;
        explanation_vi: string;
        level_code: string;
        status: string;
        due_date: string;
        wrong_count: number;
      }>;
      extendedKanji: Array<{
        id: string;
        kanji: string;
        han_viet: string;
        meaning_vi: string;
        onyomi: string;
        kunyomi: string;
        level_code: string;
      }>;
      extendedGrammar: Array<{
        id: string;
        pattern: string;
        meaning_vi: string;
        structure: string;
        vietnamese_explanation: string;
        level_code: string;
      }>;
    }>(`/v2/tools/mistakes?type=${encodeURIComponent(type)}`),

  reviewMistake: (id: string, rating: number) =>
    apiRequest<{ success: boolean; status: string; nextReviewDays: number; dueDate: string; xpEarned: number }>(
      `/v2/tools/mistakes/${encodeURIComponent(id)}/review`,
      { method: 'POST', body: JSON.stringify({ rating }) }
    ),

  // Graded Readers + 1-Tap SRS
  getReaders: (level = 'ALL') =>
    apiRequest<{
      success: boolean;
      total: number;
      articles: Array<{
        id: string;
        level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
        category: string;
        titleJp: string;
        titleVi: string;
        estimatedMinutes: number;
        paragraphs: Array<{
          tokens: Array<{ surface: string; reading?: string; meaningVi?: string; hanViet?: string }>;
          translationVi: string;
        }>;
        comprehensionQuiz: {
          question: string;
          options: [string, string, string, string];
          correctIndex: number;
          explanationVi: string;
        };
      }>;
    }>(`/v2/tools/readers?level=${encodeURIComponent(level)}`),

  saveReaderWordSrs: (data: { word: string; reading?: string; meaningVi?: string }) =>
    apiRequest<{ success: boolean; savedTo: string }>('/v2/tools/readers/save-srs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Placement & JLPT Countdown
  getPlacementQuestions: () =>
    apiRequest<{
      success: boolean;
      questions: Array<{ id: string; level: string; skill: string; prompt: string; options: string[] }>;
    }>('/v2/tools/placement/questions'),

  submitPlacement: (answers: Record<string, number>, targetExamDate: string) =>
    apiRequest<{
      success: boolean;
      result: {
        recommendedLevel: string;
        totalCorrect: number;
        totalQuestions: number;
        accuracy: number;
        breakdown: Record<string, { correct: number; total: number }>;
        targetExamDate: string;
        daysRemaining: number;
        dailyLessonKpi: number;
        dailySrsKpi: number;
      };
    }>('/v2/tools/placement/submit', { method: 'POST', body: JSON.stringify({ answers, targetExamDate }) }),

  getExamPlan: () =>
    apiRequest<{
      success: boolean;
      plan: {
        hasTakenPlacement: boolean;
        recommendedLevel: string;
        accuracy: number;
        targetExamLevel: string;
        targetExamDate: string;
        daysRemaining: number;
        dailyLessonKpi: number;
        dailySrsKpi: number;
      };
    }>('/v2/tools/exam-plan'),

  updateExamPlan: (targetExamLevel: string, targetExamDate: string) =>
    apiRequest<{ success: boolean; plan: Awaited<ReturnType<typeof v2Api.getExamPlan>>['plan'] }>(
      '/v2/tools/exam-plan',
      { method: 'PUT', body: JSON.stringify({ targetExamLevel, targetExamDate }) }
    ),

  // Studio: Sentence X-Ray, OCR, Journal, Podcast, Voice Call AI
  parseSentence: (sentence: string) =>
    apiRequest<{
      success: boolean;
      analysis: {
        sentence: string;
        tokens: ParsedToken[];
        summaryVi: string;
        particleCount: number;
        grammarPatternsFound: string[];
      };
    }>('/v2/tools/parse-sentence', { method: 'POST', body: JSON.stringify({ sentence }) }),

  ocrExtract: (data: { text?: string; imageBase64?: string; mimeType?: string }) =>
    apiRequest<{
      success: boolean;
      engine: string;
      extractedText: string;
      matchedVocab: Array<{
        id: string;
        kanji: string;
        hiragana: string;
        meaningVi: string;
        levelCode: string;
        notes: string;
        pitch: PitchInfo;
      }>;
      matchedKanji: Array<{
        id: string;
        kanji: string;
        han_viet: string;
        meaning_vi: string;
        onyomi: string;
        kunyomi: string;
      }>;
      noteVi: string;
    }>('/v2/tools/ocr-extract', { method: 'POST', body: JSON.stringify(data) }),

  getJournal: () =>
    apiRequest<{
      success: boolean;
      dailyTopics: string[];
      entries: Array<{
        id: string;
        topic_vi: string;
        content_jp: string;
        corrected_jp: string;
        ai_score: number;
        feedback_vi: string;
        errors: Array<{ titleVi: string; tipVi: string }>;
        level_code: string;
        local_date: string;
      }>;
    }>('/v2/tools/journal'),

  submitJournal: (data: { topicVi: string; contentJp: string; levelCode: string }) =>
    apiRequest<{
      success: boolean;
      entry: {
        id: string;
        topicVi: string;
        contentJp: string;
        correctedJp: string;
        aiScore: number;
        feedbackVi: string;
        errors: Array<{ titleVi: string; tipVi: string }>;
        xpAwarded: number;
      };
    }>('/v2/tools/journal', { method: 'POST', body: JSON.stringify(data) }),

  getPodcastPlaylist: (level = 'N5') =>
    apiRequest<{
      success: boolean;
      level: string;
      total: number;
      tracks: Array<{
        id: string;
        index: number;
        jp: string;
        reading: string;
        meaningVi: string;
        exampleJp: string;
        exampleVi: string;
        levelCode: string;
        pitch: PitchInfo;
      }>;
    }>(`/v2/tools/podcast-playlist?level=${encodeURIComponent(level)}`),

  voiceCallTurn: (data: {
    level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
    topic: string;
    spokenText: string;
    history?: Array<{ role: 'user' | 'ai'; text: string }>;
  }) =>
    apiRequest<{
      success: boolean;
      turn: {
        aiReplyJp: string;
        aiReplyReading: string;
        aiReplyVi: string;
        userPitch: PitchInfo;
        errors: Array<{ titleVi: string; tipVi: string }>;
        aiEngine: string;
      };
    }>('/v2/ai/voice-call-turn', { method: 'POST', body: JSON.stringify(data) }),

  // Career Japanese Studio
  getInterviews: () =>
    apiRequest<{
      success: boolean;
      tracks: Array<{
        id: string;
        title: string;
        level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
        companyType: string;
        questions: Array<{
          id: string;
          interviewerJp: string;
          interviewerVi: string;
          modelAnswerJp: string;
          modelAnswerVi: string;
          keyPoints: string[];
        }>;
      }>;
    }>('/v2/career/interviews'),

  evaluateInterview: (data: { trackId: string; questionId: string; answerJp: string }) =>
    apiRequest<{
      success: boolean;
      evaluation: {
        score: number;
        keigoGrade: string;
        businessWarnings: string[];
        modelAnswerJp: string;
        modelAnswerVi: string;
        keyPoints: string[];
      };
    }>('/v2/career/interviews/evaluate', { method: 'POST', body: JSON.stringify(data) }),

  getEmailTemplates: () =>
    apiRequest<{
      success: boolean;
      templates: Array<{
        id: string;
        title: string;
        situationVi: string;
        sampleSubject: string;
        sampleBody: string;
        checklist: string[];
      }>;
    }>('/v2/career/email-templates'),

  checkEmail: (subject: string, body: string) =>
    apiRequest<{
      success: boolean;
      evaluation: {
        score: number;
        grade: string;
        checks: Array<{ label: string; passed: boolean }>;
        adviceVi: string;
      };
    }>('/v2/career/email-check', { method: 'POST', body: JSON.stringify({ subject, body }) }),

  getKeigoPresets: () =>
    apiRequest<{
      success: boolean;
      presets: Array<{
        id: string;
        category: string;
        meaningVi: string;
        plainJp: string;
        politeJp: string;
        honorificJp: string;
        humbleJp: string;
        noteVi: string;
      }>;
    }>('/v2/career/keigo-presets'),

  transformKeigo: (text: string) =>
    apiRequest<{
      success: boolean;
      result: {
        input: string;
        plain: string;
        polite: string;
        honorific: string;
        humble: string;
        explanationVi: string;
      };
    }>('/v2/career/keigo-transform', { method: 'POST', body: JSON.stringify({ text }) }),

  // Custom Decks & Anki CSV
  getDecks: () =>
    apiRequest<{
      success: boolean;
      decks: Array<{
        id: string;
        share_code: string;
        title: string;
        category: string;
        description: string;
        level_code: string;
        cardCount: number;
        cards: Array<{
          id: string;
          front_jp: string;
          reading: string;
          meaning_vi: string;
          example_jp: string;
          notes: string;
        }>;
      }>;
    }>('/v2/decks'),

  createDeck: (data: { title: string; category: string; description: string; levelCode: string }) =>
    apiRequest<{ success: boolean; deck: { id: string; shareCode: string } }>('/v2/decks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  addDeckCard: (
    deckId: string,
    data: { frontJp: string; reading: string; meaningVi: string; exampleJp?: string; notes?: string }
  ) =>
    apiRequest<{ success: boolean }>(`/v2/decks/${encodeURIComponent(deckId)}/cards`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  lookupDeckByShareCode: (code: string) =>
    apiRequest<{ success: boolean; deck: Awaited<ReturnType<typeof v2Api.getDecks>>['decks'][number] }>(
      `/v2/decks/share/${encodeURIComponent(code)}`
    ),

  importDeckCsv: (deckId: string, csvText: string) =>
    apiRequest<{ success: boolean; importedCount: number }>(`/v2/decks/${encodeURIComponent(deckId)}/import-csv`, {
      method: 'POST',
      body: JSON.stringify({ csvText }),
    }),

  // Arena, Weekly Leagues & Study Clans
  getLeagues: () =>
    apiRequest<{
      success: boolean;
      tiers: Array<{ name: string; minXp: number }>;
      leaderboard: Array<{
        rank: number;
        userId: string;
        displayName: string;
        xp: number;
        currentStreak: number;
        level: string;
        tier: { code: string; name: string; color: string };
        isMe: boolean;
      }>;
    }>('/v2/arena/leagues'),

  getClans: () =>
    apiRequest<{
      success: boolean;
      clans: Array<{
        id: string;
        name: string;
        code: string;
        slogan: string;
        memberCount: number;
        totalClanStreak: number;
        isMember: boolean;
        members: Array<{ user_id: string; display_name: string; current_streak: number; xp: number }>;
      }>;
    }>('/v2/arena/clans'),

  createClan: (name: string, slogan: string) =>
    apiRequest<{ success: boolean; clan: { id: string; code: string; name: string } }>('/v2/arena/clans', {
      method: 'POST',
      body: JSON.stringify({ name, slogan }),
    }),

  joinClan: (code: string) =>
    apiRequest<{ success: boolean; clan: { id: string; name: string } }>('/v2/arena/clans/join', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  getArenaQuestions: (level = 'N5', mode: 'vocab' | 'kanji' = 'vocab') =>
    apiRequest<{
      success: boolean;
      questions: Array<{ id: string; prompt: string; options: string[]; correctAnswer: string }>;
    }>(`/v2/arena/questions?level=${encodeURIComponent(level)}&mode=${mode}`),

  completeArenaMatch: (data: {
    roomCode?: string;
    levelCode: string;
    mode: string;
    player1Score: number;
    player2Score: number;
    opponentName?: string;
  }) =>
    apiRequest<{ success: boolean; won: boolean; xpEarned: number; coinsEarned: number }>('/v2/arena/complete', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Admin CMS Classrooms & Video Upload
  getAdminClassrooms: () =>
    apiRequest<{
      success: boolean;
      classrooms: Array<{
        id: string;
        name: string;
        code: string;
        level_code: string;
        description: string;
        assignments: Array<{ id: string; unit_id: string; title: string; due_date: string; notes: string }>;
      }>;
    }>('/v2/admin/classrooms'),

  createAdminClassroom: (data: { name: string; levelCode: string; description: string }) =>
    apiRequest<{ success: boolean }>('/v2/admin/classrooms', { method: 'POST', body: JSON.stringify(data) }),

  addAdminAssignment: (classroomId: string, data: { unitId: string; title: string; dueDate: string; notes?: string }) =>
    apiRequest<{ success: boolean }>(`/v2/admin/classrooms/${encodeURIComponent(classroomId)}/assignments`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getAdminVideos: () =>
    apiRequest<{
      success: boolean;
      videos: Array<{
        id: string;
        level_code: string;
        unit_number: number;
        title: string;
        videoUrl: string;
        fileSizeMb: number;
      }>;
    }>('/v2/admin/videos'),

  uploadAdminVideo: (data: { levelCode: 'N5' | 'N4' | 'N3' | 'N2' | 'N1'; unitNumber: number; title: string; base64Data: string }) =>
    apiRequest<{ success: boolean; video: { videoUrl: string; fileSizeMb: number } }>('/v2/admin/videos/upload', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
