import { Router } from 'express';
import { authMiddleware, type AuthRequest } from '../middleware/auth.ts';
import { LearningService } from '../services/learningService.ts';

const router = Router();

router.use(authMiddleware);

router.get('/overview', (req: AuthRequest, res, next) => {
  try {
    const overview = LearningService.getProgressOverview(req.user!.id);
    res.json({ success: true, overview });
  } catch (err) {
    next(err);
  }
});

router.get('/weekly', (req: AuthRequest, res, next) => {
  try {
    const days = LearningService.getProgressWeekly(req.user!.id, 7);
    res.json({ success: true, days });
  } catch (err) {
    next(err);
  }
});

router.get('/monthly', (req: AuthRequest, res, next) => {
  try {
    const days = LearningService.getProgressWeekly(req.user!.id, 30);
    res.json({ success: true, days });
  } catch (err) {
    next(err);
  }
});

router.get('/history', (req: AuthRequest, res, next) => {
  try {
    const history = LearningService.getHistory(req.user!.id, {
      type: typeof req.query.type === 'string' ? req.query.type : undefined,
      level: typeof req.query.level === 'string' ? req.query.level : undefined,
      range: typeof req.query.range === 'string' ? req.query.range : undefined,
    });
    res.json({ success: true, history });
  } catch (err) {
    next(err);
  }
});

export default router;
