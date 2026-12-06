import { Router } from 'express';
import { authMiddleware, optionalAuthMiddleware, type AuthRequest } from '../middleware/auth.ts';
import { RewardService } from '../services/rewardService.ts';

const router = Router();

router.get('/leaderboard', optionalAuthMiddleware, (_req, res, next) => {
  try {
    const leaderboard = RewardService.getLeaderboard();
    res.json({ success: true, leaderboard });
  } catch (err) {
    next(err);
  }
});

router.get('/milestones', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const milestones = RewardService.getMilestonesForUser(req.user!.id);
    res.json({ success: true, milestones });
  } catch (err) {
    next(err);
  }
});

router.post('/milestones/:id/claim', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const result = RewardService.claimMilestone(req.user!.id, String(req.params.id));
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.get('/achievements', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const achievements = RewardService.syncUserAchievements(req.user!.id);
    res.json({ success: true, achievements });
  } catch (err) {
    next(err);
  }
});

router.get('/history', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const history = RewardService.getXPHistory(req.user!.id);
    res.json({ success: true, history });
  } catch (err) {
    next(err);
  }
});

router.post('/exchange-freeze', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const result = RewardService.exchangeStreakFreeze(req.user!.id);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

export default router;
