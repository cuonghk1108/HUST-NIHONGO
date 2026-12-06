import express, { Router } from 'express';
import { z } from 'zod';
import { authMiddleware, optionalAuthMiddleware, adminOnly, createRateLimiter, type AuthRequest } from '../middleware/auth.ts';
import {
  CONJUGATION_WORDS,
  COUNTERS_CATALOG,
  KANJI_MINDMAP_CLUSTERS,
  CONFUSABLE_PAIRS,
  KEIGO_PRESETS,
  conjugateWord,
  getPitchAccent,
  parseJapaneseSentence,
  transformJapaneseKeigo,
  getKanjiStrokeData,
  type ConjugationTargetForm,
} from '../services/japaneseLinguisticsService.ts';
import { GRADED_READERS } from '../db/curriculum/gradedReadersData.ts';
import { AdvancedLearningService, recordUserMistake } from '../services/advancedLearningService.ts';
import { LearningService } from '../services/learningService.ts';
import { db } from '../db/database.ts';

const router = Router();
const drillRateLimit = createRateLimiter('v2-drill', 60, 60_000);
const aiV2RateLimit = createRateLimiter('v2-ai', 20, 60_000);
const ocrRateLimit = createRateLimiter('v2-ocr', 15, 60_000);
const arenaCompleteRateLimit = createRateLimiter('v2-arena-complete', 15, 10 * 60_000);

// =========================================================================
// 1. JAPANESE LINGUISTICS DRILLS & KANJIVG STROKE DATA
// =========================================================================
router.get('/tools/pitch', (req, res) => {
  const reading = String(req.query.reading || '').trim();
  res.json({ success: true, pitch: getPitchAccent(reading) });
});

router.get('/tools/kanji-strokes/:char', async (req, res, next) => {
  try {
    const ch = decodeURIComponent(String(req.params.char || '')).slice(0, 1);
    const strokes = Number(req.query.strokes) || 6;
    const data = await getKanjiStrokeData(ch, strokes);
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});

router.get('/tools/conjugation-drill', (req, res) => {
  const level = String(req.query.level || 'ALL').toUpperCase();
  const form = String(req.query.form || 'ALL') as ConjugationTargetForm | 'ALL';
  const pool = level === 'ALL' ? CONJUGATION_WORDS : CONJUGATION_WORDS.filter((w) => w.level === level);
  const forms: ConjugationTargetForm[] =
    form === 'ALL'
      ? ['masu', 'te', 'ta', 'nai', 'potential', 'volitional', 'passive', 'causative', 'honorific']
      : [form];

  const drills = pool.slice(0, 20).map((w, idx) => {
    const validForms =
      w.group === 'i_adj' || w.group === 'na_adj'
        ? (['masu', 'te', 'ta', 'nai'] as ConjugationTargetForm[])
        : forms;
    const pickedForm = validForms[idx % validForms.length];
    const conj = conjugateWord(w, pickedForm);
    return {
      id: `${w.id}-${pickedForm}`,
      wordId: w.id,
      dict: w.dict,
      reading: w.reading,
      meaningVi: w.meaningVi,
      group: w.group,
      level: w.level,
      targetForm: pickedForm,
      formLabelVi: conj.formLabelVi,
      expectedKanji: conj.answerKanji,
      expectedReading: conj.answerReading,
      ruleVi: conj.ruleVi,
    };
  });
  res.json({ success: true, drills, total: drills.length });
});

router.post('/tools/conjugation-check', drillRateLimit, optionalAuthMiddleware, (req: AuthRequest, res) => {
  const schema = z.object({
    wordId: z.string(),
    targetForm: z.enum(['masu', 'te', 'ta', 'nai', 'potential', 'volitional', 'passive', 'causative', 'honorific']),
    userAnswer: z.string().trim(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Dữ liệu kiểm tra chia thể không hợp lệ.' });
    return;
  }
  const word = CONJUGATION_WORDS.find((w) => w.id === parsed.data.wordId);
  if (!word) {
    res.status(404).json({ success: false, message: 'Không tìm thấy động từ/tính từ.' });
    return;
  }
  const expected = conjugateWord(word, parsed.data.targetForm);
  const cleanUser = parsed.data.userAnswer.replace(/\s+/g, '');
  const correct = cleanUser === expected.answerKanji || cleanUser === expected.answerReading;

  if (!correct && req.user?.id) {
    recordUserMistake({
      userId: req.user.id,
      itemType: 'conjugation',
      itemKey: `${word.id}-${parsed.data.targetForm}`,
      prompt: `Chia 「${word.dict}（${word.reading}）」 sang ${expected.formLabelVi}`,
      expectedAnswer: `${expected.answerKanji} (${expected.answerReading})`,
      userAnswer: cleanUser,
      explanationVi: expected.ruleVi,
      levelCode: word.level,
      sourceType: 'conjugation_drill',
    });
  } else if (correct && req.user?.id) {
    db.run(
      'UPDATE user_profiles SET xp = xp + 5, learning_level = MAX(1, CAST((xp + 5) / 200 AS INTEGER) + 1) WHERE user_id = ?',
      req.user.id
    );
  }

  res.json({
    success: true,
    correct,
    expectedKanji: expected.answerKanji,
    expectedReading: expected.answerReading,
    ruleVi: expected.ruleVi,
    xpEarned: correct && req.user?.id ? 5 : 0,
  });
});

router.get('/tools/counters', (_req, res) => {
  res.json({ success: true, families: COUNTERS_CATALOG });
});

router.get('/tools/confusables', (_req, res) => {
  res.json({ success: true, clusters: KANJI_MINDMAP_CLUSTERS, pairs: CONFUSABLE_PAIRS });
});

// =========================================================================
// 2. SMART MISTAKE NOTEBOOK & EXTENDED SRS (KANJI / GRAMMAR / MISTAKES)
// =========================================================================
router.get('/tools/mistakes', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const type = typeof req.query.type === 'string' ? req.query.type : 'ALL';
    const data = AdvancedLearningService.getMistakes(req.user!.id, type);
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});

router.post('/tools/mistakes', authMiddleware, (req: AuthRequest, res) => {
  const schema = z.object({
    itemType: z.enum(['vocab', 'kanji', 'grammar', 'speaking', 'conjugation', 'exam']),
    itemKey: z.string().min(1),
    prompt: z.string().min(1),
    expectedAnswer: z.string().min(1),
    userAnswer: z.string().optional(),
    explanationVi: z.string().optional(),
    levelCode: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Dữ liệu lỗi sai không hợp lệ.' });
    return;
  }
  recordUserMistake({ userId: req.user!.id, ...parsed.data });
  res.json({ success: true });
});

router.post('/tools/mistakes/:id/review', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const rating = Number(req.body?.rating ?? 4);
    const result = AdvancedLearningService.reviewMistakeSM2(req.user!.id, String(req.params.id), rating);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 3. GRADED READERS (1-TAP DICTIONARY -> SRS)
// =========================================================================
router.get('/tools/readers', (req, res) => {
  const level = String(req.query.level || 'ALL').toUpperCase();
  const articles = level === 'ALL' ? GRADED_READERS : GRADED_READERS.filter((a) => a.level === level);
  res.json({ success: true, articles, total: articles.length });
});

router.post('/tools/readers/save-srs', authMiddleware, (req: AuthRequest, res) => {
  const word = String(req.body?.word || '').trim();
  const reading = String(req.body?.reading || '').trim();
  const meaningVi = String(req.body?.meaningVi || '').trim();
  if (!word) {
    res.status(400).json({ success: false, message: 'Thiếu từ cần lưu.' });
    return;
  }
  // Try linking to exact vocabulary_items row first for SM-2 vocab progress
  const vocabRow = db.get<{ id: string }>(
    'SELECT id FROM vocabulary_items WHERE kanji = ? OR hiragana = ? LIMIT 1',
    word,
    reading || word
  );
  if (vocabRow) {
    const rev = LearningService.reviewWordSRS(req.user!.id, vocabRow.id, 2);
    res.json({ success: true, savedTo: 'vocabulary_srs', vocabId: vocabRow.id, ...rev });
    return;
  }
  // Otherwise store directly into Extended SRS Mistake/Study queue so EVERY word is reviewable!
  recordUserMistake({
    userId: req.user!.id,
    itemType: 'vocab',
    itemKey: `reader-${word}`,
    prompt: `${word}${reading ? `（${reading}）` : ''}`,
    expectedAnswer: meaningVi || word,
    explanationVi: 'Lưu 1 chạm từ Trình đọc Graded Reader / Quét OCR.',
    sourceType: 'graded_reader',
  });
  res.json({ success: true, savedTo: 'extended_srs', word });
});

// =========================================================================
// 4. ADAPTIVE PLACEMENT TEST & JLPT COUNTDOWN PLAN
// =========================================================================
router.get('/tools/placement/questions', (_req, res) => {
  const qs = AdvancedLearningService.getPlacementQuestions().map((q) => ({
    id: q.id,
    level: q.level,
    skill: q.skill,
    prompt: q.prompt,
    options: q.options,
  }));
  res.json({ success: true, questions: qs });
});

router.post('/tools/placement/submit', authMiddleware, (req: AuthRequest, res) => {
  const answers = typeof req.body?.answers === 'object' && req.body.answers ? req.body.answers : {};
  const targetExamDate = typeof req.body?.targetExamDate === 'string' ? req.body.targetExamDate : '2026-07-05';
  const result = AdvancedLearningService.submitPlacement(req.user!.id, answers, targetExamDate);
  res.json({ success: true, result });
});

router.get('/tools/exam-plan', authMiddleware, (req: AuthRequest, res) => {
  const plan = AdvancedLearningService.getExamPlan(req.user!.id);
  res.json({ success: true, plan });
});

router.put('/tools/exam-plan', authMiddleware, (req: AuthRequest, res) => {
  const schema = z.object({
    targetExamLevel: z.enum(['N5', 'N4', 'N3', 'N2', 'N1']).default('N5'),
    targetExamDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày thi phải theo định dạng YYYY-MM-DD').default('2026-07-05'),
  });
  const parsed = schema.safeParse({
    targetExamLevel: typeof req.body?.targetExamLevel === 'string' ? req.body.targetExamLevel.toUpperCase() : 'N5',
    targetExamDate: typeof req.body?.targetExamDate === 'string' ? req.body.targetExamDate : '2026-07-05',
  });
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Cấp độ hoặc ngày thi JLPT không hợp lệ.' });
    return;
  }
  const plan = AdvancedLearningService.updateExamPlan(req.user!.id, parsed.data.targetExamLevel, parsed.data.targetExamDate);
  res.json({ success: true, plan });
});

// =========================================================================
// 5. LANGUAGE STUDIO: SENTENCE X-RAY, OCR SCANNER, DAILY JOURNAL, PODCAST, VOICE CALL AI
// =========================================================================
router.post('/tools/parse-sentence', drillRateLimit, (req, res) => {
  const sentence = String(req.body?.sentence || '').trim();
  if (!sentence || sentence.length > 500) {
    res.status(400).json({ success: false, message: 'Vui lòng nhập câu tiếng Nhật hợp lệ (tối đa 500 ký tự).' });
    return;
  }
  const analysis = parseJapaneseSentence(sentence);
  res.json({ success: true, analysis });
});

router.post('/tools/ocr-extract', ocrRateLimit, express.json({ limit: '8mb' }), async (req, res, next) => {
  try {
    const schema = z.object({
      text: z.string().max(10_000).optional(),
      imageBase64: z.string().max(7_000_000).optional(),
      mimeType: z.enum(['image/png', 'image/jpeg', 'image/webp']).optional(),
    });
    const parsed = schema.safeParse(req.body || {});
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Dữ liệu ảnh hoặc văn bản OCR không hợp lệ.' });
      return;
    }
    const result = await AdvancedLearningService.extractVocabFromScan(parsed.data);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.get('/tools/journal', authMiddleware, (req: AuthRequest, res) => {
  const data = AdvancedLearningService.getJournalEntries(req.user!.id);
  res.json({ success: true, ...data });
});

router.post('/tools/journal', authMiddleware, aiV2RateLimit, async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({
      topicVi: z.string().trim().min(2).max(200),
      contentJp: z.string().trim().min(4, 'Hãy viết ít nhất 4 ký tự tiếng Nhật').max(1000),
      levelCode: z.enum(['N5', 'N4', 'N3', 'N2', 'N1']).default('N5'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Nội dung nhật ký chưa hợp lệ.' });
      return;
    }
    const entry = await AdvancedLearningService.submitJournalEntry(req.user!.id, parsed.data);
    res.json({ success: true, entry });
  } catch (err) {
    next(err);
  }
});

router.get('/tools/podcast-playlist', optionalAuthMiddleware, (req: AuthRequest, res) => {
  const level = typeof req.query.level === 'string' ? req.query.level : 'N5';
  const data = AdvancedLearningService.getPodcastPlaylist(req.user?.id, level);
  res.json({ success: true, ...data });
});

router.post('/ai/voice-call-turn', aiV2RateLimit, optionalAuthMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({
      level: z.enum(['N5', 'N4', 'N3', 'N2', 'N1']).default('N5'),
      topic: z.string().max(150).default('Giao tiếp hằng ngày'),
      spokenText: z.string().trim().min(1).max(400),
      history: z.array(z.object({ role: z.enum(['user', 'ai']), text: z.string() })).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Vui lòng nói hoặc nhập câu tiếng Nhật.' });
      return;
    }
    const turn = await AdvancedLearningService.voiceCallAiTurn({
      userId: req.user?.id,
      ...parsed.data,
    });
    res.json({ success: true, turn });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 6. CAREER JAPANESE STUDIO (INTERVIEW SIMULATOR, BUSINESS EMAIL, KEIGO 3-LEVEL)
// =========================================================================
router.get('/career/interviews', (_req, res) => {
  res.json({ success: true, tracks: AdvancedLearningService.getInterviewTracks() });
});

router.post('/career/interviews/evaluate', aiV2RateLimit, optionalAuthMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({
      trackId: z.string(),
      questionId: z.string(),
      answerJp: z.string().trim().min(2, 'Vui lòng nhập hoặc nói câu trả lời phỏng vấn'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Dữ liệu câu trả lời phỏng vấn không hợp lệ.' });
      return;
    }
    const evaluation = await AdvancedLearningService.evaluateInterviewAnswer({
      userId: req.user?.id,
      ...parsed.data,
    });
    res.json({ success: true, evaluation });
  } catch (err) {
    next(err);
  }
});

router.get('/career/email-templates', (_req, res) => {
  res.json({ success: true, templates: AdvancedLearningService.getBusinessEmailTemplates() });
});

router.post('/career/email-check', drillRateLimit, (req, res) => {
  const subject = String(req.body?.subject || '').slice(0, 200);
  const body = String(req.body?.body || '').slice(0, 4000);
  if (!body.trim()) {
    res.status(400).json({ success: false, message: 'Vui lòng nhập nội dung email tiếng Nhật.' });
    return;
  }
  const evaluation = AdvancedLearningService.evaluateBusinessEmail({ subject, body });
  res.json({ success: true, evaluation });
});

router.get('/career/keigo-presets', (_req, res) => {
  res.json({ success: true, presets: KEIGO_PRESETS });
});

router.post('/career/keigo-transform', drillRateLimit, (req, res) => {
  const text = String(req.body?.text || '').trim();
  if (!text || text.length > 300) {
    res.status(400).json({ success: false, message: 'Vui lòng nhập động từ hoặc câu tiếng Nhật hợp lệ (tối đa 300 ký tự).' });
    return;
  }
  res.json({ success: true, result: transformJapaneseKeigo(text) });
});

// =========================================================================
// 7. CUSTOM SPECIALTY DECKS + QR SHARE + ANKI CSV EXPORT/IMPORT
// =========================================================================
router.get('/decks', optionalAuthMiddleware, (req: AuthRequest, res) => {
  const decks = AdvancedLearningService.getCustomDecks(req.user?.id);
  res.json({ success: true, decks });
});

router.post('/decks', authMiddleware, (req: AuthRequest, res) => {
  const schema = z.object({
    title: z.string().trim().min(2).max(120),
    category: z.string().trim().min(2).max(60).default('Chuyên ngành'),
    description: z.string().max(300).default(''),
    levelCode: z.enum(['N5', 'N4', 'N3', 'N2', 'N1']).default('N5'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Tên bộ thẻ tối thiểu 2 ký tự.' });
    return;
  }
  const deck = AdvancedLearningService.createCustomDeck(req.user!.id, parsed.data);
  res.status(201).json({ success: true, deck });
});

router.post('/decks/:deckId/cards', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({
      frontJp: z.string().trim().min(1),
      reading: z.string().trim().default(''),
      meaningVi: z.string().trim().min(1),
      exampleJp: z.string().optional(),
      notes: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ mặt tiếng Nhật và nghĩa tiếng Việt.' });
      return;
    }
    const card = AdvancedLearningService.addCustomDeckCard(
      req.user!.id,
      String(req.params.deckId),
      parsed.data,
      req.user!.role === 'admin'
    );
    res.status(201).json({ success: true, card });
  } catch (err) {
    next(err);
  }
});

router.get('/decks/share/:code', (req, res, next) => {
  try {
    const deck = AdvancedLearningService.getDeckByShareCode(String(req.params.code));
    res.json({ success: true, deck });
  } catch (err) {
    next(err);
  }
});

router.get('/decks/:deckId/export-csv', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const { filename, csv } = AdvancedLearningService.exportDeckAnkiCsv(String(req.params.deckId), req.user?.id);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

router.post('/decks/:deckId/import-csv', authMiddleware, drillRateLimit, (req: AuthRequest, res, next) => {
  try {
    const csvText = String(req.body?.csvText || '');
    if (!csvText.trim()) {
      res.status(400).json({ success: false, message: 'Vui lòng dán nội dung CSV chuẩn Anki.' });
      return;
    }
    const result = AdvancedLearningService.importDeckAnkiCsv(
      req.user!.id,
      String(req.params.deckId),
      csvText,
      req.user!.role === 'admin'
    );
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 8. LIVE 1v1 ARENA, WEEKLY LEAGUES & STUDY CLANS
// =========================================================================
router.get('/arena/leagues', optionalAuthMiddleware, (req: AuthRequest, res) => {
  const data = AdvancedLearningService.getWeeklyLeagues(req.user?.id);
  res.json({ success: true, ...data });
});

router.get('/arena/clans', optionalAuthMiddleware, (req: AuthRequest, res) => {
  const clans = AdvancedLearningService.getStudyClans(req.user?.id);
  res.json({ success: true, clans });
});

router.post('/arena/clans', authMiddleware, (req: AuthRequest, res) => {
  const name = String(req.body?.name || '').trim();
  const slogan = String(req.body?.slogan || 'Cùng giữ Daily Streak mỗi ngày!').trim();
  if (name.length < 3) {
    res.status(400).json({ success: false, message: 'Tên nhóm học (Clan) tối thiểu 3 ký tự.' });
    return;
  }
  const clan = AdvancedLearningService.createStudyClan(req.user!.id, name, slogan);
  res.status(201).json({ success: true, clan });
});

router.post('/arena/clans/join', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const code = String(req.body?.code || '').trim();
    const clan = AdvancedLearningService.joinStudyClan(req.user!.id, code);
    res.json({ success: true, clan });
  } catch (err) {
    next(err);
  }
});

router.get('/arena/questions', (req, res) => {
  const level = String(req.query.level || 'N5');
  const mode = req.query.mode === 'kanji' ? 'kanji' : 'vocab';
  const questions = AdvancedLearningService.buildArenaQuestions(level, mode);
  res.json({ success: true, questions });
});

router.post('/arena/complete', authMiddleware, arenaCompleteRateLimit, (req: AuthRequest, res) => {
  const schema = z.object({
    roomCode: z.string().trim().max(32).optional(),
    levelCode: z.enum(['N5', 'N4', 'N3', 'N2', 'N1']).default('N5'),
    mode: z.enum(['vocab', 'kanji']).default('vocab'),
    player1Score: z.number().int().min(0).max(600),
    player2Score: z.number().int().min(0).max(600),
    opponentName: z.string().trim().max(60).optional(),
  });
  const parsed = schema.safeParse({
    roomCode: typeof req.body?.roomCode === 'string' ? req.body.roomCode : undefined,
    levelCode: typeof req.body?.levelCode === 'string' ? req.body.levelCode.toUpperCase() : 'N5',
    mode: req.body?.mode === 'kanji' ? 'kanji' : 'vocab',
    player1Score: Number(req.body?.player1Score ?? 0),
    player2Score: Number(req.body?.player2Score ?? 0),
    opponentName: typeof req.body?.opponentName === 'string' ? req.body.opponentName : undefined,
  });
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Dữ liệu kết quả Đấu trường không hợp lệ.' });
    return;
  }
  const result = AdvancedLearningService.recordArenaMatch(req.user!.id, parsed.data);
  res.json({ success: true, ...result });
});

// =========================================================================
// 9. ADMIN CMS EXTENSIONS: CLASSROOMS & VIDEO UPLOAD (N5-N1)
// =========================================================================
router.get('/admin/classrooms', authMiddleware, adminOnly, (_req, res) => {
  res.json({ success: true, classrooms: AdvancedLearningService.getClassrooms() });
});

router.post('/admin/classrooms', authMiddleware, adminOnly, (req: AuthRequest, res) => {
  const name = String(req.body?.name || '').trim();
  const levelCode = String(req.body?.levelCode || 'N5').toUpperCase();
  const description = String(req.body?.description || '').trim();
  if (name.length < 2 || !['N5', 'N4', 'N3', 'N2', 'N1'].includes(levelCode)) {
    res.status(400).json({ success: false, message: 'Tên lớp học hoặc cấp độ JLPT không hợp lệ.' });
    return;
  }
  const classroom = AdvancedLearningService.createClassroom(req.user!.id, { name, levelCode, description });
  res.status(201).json({ success: true, classroom });
});

router.post('/admin/classrooms/:id/assignments', authMiddleware, adminOnly, (req: AuthRequest, res, next) => {
  try {
    const assignment = AdvancedLearningService.addClassroomAssignment(
      String(req.params.id),
      {
        unitId: String(req.body?.unitId || 'unit-n5-01'),
        title: String(req.body?.title || 'Bài tập tuần'),
        dueDate: String(req.body?.dueDate || '2026-12-31'),
        notes: typeof req.body?.notes === 'string' ? req.body.notes : '',
      },
      req.user!.id
    );
    res.status(201).json({ success: true, assignment });
  } catch (err) {
    next(err);
  }
});

router.get('/admin/videos', authMiddleware, adminOnly, (_req, res) => {
  res.json({ success: true, videos: AdvancedLearningService.getUploadedKaiwaVideos() });
});

// SEC-003: Authenticate & authorize Admin BEFORE parsing 55 MB JSON payload!
router.post(
  '/admin/videos/upload',
  authMiddleware,
  adminOnly,
  express.json({ limit: '55mb' }),
  (req: AuthRequest, res, next) => {
    try {
      const schema = z.object({
        levelCode: z.enum(['N5', 'N4', 'N3', 'N2', 'N1']),
        unitNumber: z.number().int().min(1).max(50),
        title: z.string().trim().min(2).max(160),
        base64Data: z.string().min(10),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, message: 'Thông tin tải lên video chưa hợp lệ.' });
        return;
      }
      const video = AdvancedLearningService.saveUploadedKaiwaVideo(req.user!.id, parsed.data);
      res.status(201).json({ success: true, video });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
