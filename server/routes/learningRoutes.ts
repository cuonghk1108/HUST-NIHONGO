import { Router } from 'express';
import { authMiddleware, optionalAuthMiddleware, type AuthRequest } from '../middleware/auth.ts';
import { LearningService } from '../services/learningService.ts';
import { getKaiwaScenarios } from '../services/speakingCoachService.ts';

const router = Router();

// Public / optional-auth curriculum & catalog reads
router.get('/levels', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const levels = LearningService.getLevels(req.user?.id);
    res.json({ success: true, levels });
  } catch (err) {
    next(err);
  }
});

router.get('/levels/:levelCode/units', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const units = LearningService.getUnits(String(req.params.levelCode), req.user?.id);
    res.json({ success: true, units });
  } catch (err) {
    next(err);
  }
});

router.get('/units/:unitId/lessons', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const lessons = LearningService.getLessons(String(req.params.unitId), req.user?.id);
    res.json({ success: true, lessons });
  } catch (err) {
    next(err);
  }
});

router.get('/lessons', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const level = typeof req.query.level === 'string' ? req.query.level : undefined;
    const lessons = LearningService.getAllLessons(level, req.user?.id);
    res.json({ success: true, lessons });
  } catch (err) {
    next(err);
  }
});

router.get('/lessons/:lessonId', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const detail = LearningService.getLessonDetail(String(req.params.lessonId), req.user?.id);
    res.json({ success: true, ...detail });
  } catch (err) {
    next(err);
  }
});

router.post('/lessons/:lessonId/start', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const data = LearningService.startLesson(req.user!.id, String(req.params.lessonId));
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});

router.post('/lessons/:lessonId/complete', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const result = LearningService.completeLesson(req.user!.id, String(req.params.lessonId), {
      attemptId: typeof req.body?.attemptId === 'string' ? req.body.attemptId : undefined,
      answers: typeof req.body?.answers === 'object' && req.body.answers !== null ? req.body.answers : {},
      studyMinutes: typeof req.body?.studyMinutes === 'number' ? req.body.studyMinutes : undefined,
      idempotencyKey: typeof req.body?.idempotencyKey === 'string' ? req.body.idempotencyKey : undefined,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// Vocabulary & SRS
router.get('/vocabulary', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const data = LearningService.getVocabulary(
      {
        level: typeof req.query.level === 'string' ? req.query.level : undefined,
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        status: typeof req.query.status === 'string' ? req.query.status : undefined,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 24,
      },
      req.user?.id
    );
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});

router.get('/srs/queue', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const level = typeof req.query.level === 'string' ? req.query.level : undefined;
    const data = LearningService.getSRSQueue(req.user!.id, level);
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});

router.post('/srs/review', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const vocabId = String(req.body?.vocabId || '');
    const rating = Number(req.body?.rating ?? 3);
    const result = LearningService.reviewWordSRS(req.user!.id, vocabId, rating);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.post('/vocab/:vocabId/favorite', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const result = LearningService.toggleFavorite(req.user!.id, String(req.params.vocabId));
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.put('/vocab/:vocabId/note', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const note = typeof req.body?.note === 'string' ? req.body.note : '';
    const result = LearningService.saveVocabNote(req.user!.id, String(req.params.vocabId), note);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// Grammar & Kanji (paginated for 500+ Grammar & 2,200+ Kanji)
router.get('/grammar', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const data = LearningService.getGrammar({
      level: typeof req.query.level === 'string' ? req.query.level : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 24,
    });
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});

router.get('/kanji', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const data = LearningService.getKanji({
      level: typeof req.query.level === 'string' ? req.query.level : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 48,
    });
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});

// N5 Authoritative Minna no Nihongo Kanji I Roadmap (220 Kanji, 20 Units, 35 Basic Strokes, 4 Ninja Reviews, 7 Radical Positions)
router.get('/kanji/n5-roadmap', optionalAuthMiddleware, (_req: AuthRequest, res, next) => {
  try {
    const roadmap = LearningService.getN5KanjiRoadmap();
    res.json({ success: true, ...roadmap });
  } catch (err) {
    next(err);
  }
});

// Interactive Kaiwa Roleplay Scenarios (45+ N5-N1 scenarios)
router.get('/kaiwa', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const level = typeof req.query.level === 'string' ? req.query.level : undefined;
    const scenarios = getKaiwaScenarios(level);
    res.json({ success: true, scenarios, total: scenarios.length });
  } catch (err) {
    next(err);
  }
});

// N5 Kaiwa Videos (25 real MP4 videos mapped 1-to-1 to Unit 1..25)
router.get('/kaiwa-videos', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const level = typeof req.query.level === 'string' ? req.query.level : undefined;
    const videos = LearningService.getKaiwaVideos(level);
    res.json({ success: true, videos, total: videos.length });
  } catch (err) {
    next(err);
  }
});

// 4 Skills
router.get('/skills', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const items = LearningService.getSkills({
      skillType: typeof req.query.type === 'string' ? req.query.type : undefined,
      level: typeof req.query.level === 'string' ? req.query.level : undefined,
    });
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

router.post('/skills/:exerciseId/complete', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const result = LearningService.recordSkillPractice(req.user!.id, String(req.params.exerciseId), {
      score: Number(req.body?.score ?? 100),
      durationSeconds: Number(req.body?.durationSeconds ?? 60),
      idempotencyKey: typeof req.body?.idempotencyKey === 'string' ? req.body.idempotencyKey : undefined,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// Mock Tests (N5-N1)
router.get('/mock-tests', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const level = typeof req.query.level === 'string' ? req.query.level : undefined;
    const tests = LearningService.getMockTests(level);
    res.json({ success: true, tests });
  } catch (err) {
    next(err);
  }
});

router.get('/mock-tests/:testId', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const test = LearningService.getMockTestDetail(String(req.params.testId));
    res.json({ success: true, test });
  } catch (err) {
    next(err);
  }
});

router.post('/mock-tests/:testId/submit', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const evaluation = LearningService.submitMockTest(req.user!.id, String(req.params.testId), {
      answers: typeof req.body?.answers === 'object' && req.body.answers !== null ? req.body.answers : {},
      durationSeconds: Number(req.body?.durationSeconds ?? 300),
      idempotencyKey: typeof req.body?.idempotencyKey === 'string' ? req.body.idempotencyKey : '',
    });
    res.json({ success: true, evaluation });
  } catch (err) {
    next(err);
  }
});

// Global search
router.get('/search', optionalAuthMiddleware, (req: AuthRequest, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const results = LearningService.globalSearch(q);
    res.json({ success: true, results });
  } catch (err) {
    next(err);
  }
});

export default router;
