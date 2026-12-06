import { Router } from 'express';
import { authMiddleware, type AuthRequest } from '../middleware/auth.ts';
import { StreakService } from '../services/streakService.ts';
import { RewardService } from '../services/rewardService.ts';

const router = Router();

router.use(authMiddleware);

router.get('/', (req: AuthRequest, res, next) => {
  try {
    const status = StreakService.getStreakStatus(req.user!.id);
    res.json({ success: true, ...status });
  } catch (err) {
    next(err);
  }
});

router.get('/calendar', (req: AuthRequest, res, next) => {
  try {
    const now = new Date();
    const year = Number(req.query.year) || now.getFullYear();
    const month = Number(req.query.month) || now.getMonth() + 1;
    const calendar = StreakService.getCalendar(req.user!.id, year, month);
    res.json({ success: true, calendar });
  } catch (err) {
    next(err);
  }
});

router.get('/milestones', (req: AuthRequest, res, next) => {
  try {
    const milestones = RewardService.getMilestonesForUser(req.user!.id);
    res.json({ success: true, milestones });
  } catch (err) {
    next(err);
  }
});

router.get('/rewards', (req: AuthRequest, res, next) => {
  try {
    const milestones = RewardService.getMilestonesForUser(req.user!.id);
    const history = RewardService.getXPHistory(req.user!.id);
    res.json({ success: true, milestones, history });
  } catch (err) {
    next(err);
  }
});

router.post('/rewards/:id/claim', (req: AuthRequest, res, next) => {
  try {
    const result = RewardService.claimMilestone(req.user!.id, String(req.params.id));
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.get('/history', (req: AuthRequest, res, next) => {
  try {
    const history = StreakService.getHistory(req.user!.id);
    res.json({ success: true, ...history });
  } catch (err) {
    next(err);
  }
});

router.post('/freeze', (req: AuthRequest, res, next) => {
  try {
    const date = typeof req.body?.date === 'string' ? req.body.date : undefined;
    const result = StreakService.useStreakFreeze(req.user!.id, date);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

export default router;
