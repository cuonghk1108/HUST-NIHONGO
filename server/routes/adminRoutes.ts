import { Router } from 'express';
import { authMiddleware, adminOnly, type AuthRequest } from '../middleware/auth.ts';
import { AdminService } from '../services/adminService.ts';

const router = Router();

router.use(authMiddleware, adminOnly);

router.get('/analytics', (_req, res, next) => {
  try {
    const analytics = AdminService.getAnalytics();
    res.json({ success: true, analytics });
  } catch (err) {
    next(err);
  }
});

router.get('/users', (req, res, next) => {
  try {
    const result = AdminService.getUsers({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 25,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.post('/users/:userId/status', (req: AuthRequest, res, next) => {
  try {
    const result = AdminService.toggleUserStatus(
      req.user!.id,
      String(req.params.userId),
      req.body?.status,
      req.body?.reason
    );
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.get('/milestones', (_req, res, next) => {
  try {
    const milestones = AdminService.getMilestones();
    res.json({ success: true, milestones });
  } catch (err) {
    next(err);
  }
});

router.put('/milestones/:milestoneId', (req: AuthRequest, res, next) => {
  try {
    const result = AdminService.updateMilestone(req.user!.id, String(req.params.milestoneId), {
      xpReward: typeof req.body?.xpReward === 'number' ? req.body.xpReward : undefined,
      coinReward: typeof req.body?.coinReward === 'number' ? req.body.coinReward : undefined,
      isActive: typeof req.body?.isActive === 'boolean' ? req.body.isActive : undefined,
      reason: req.body?.reason,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.post('/content/:type', (req: AuthRequest, res, next) => {
  try {
    const type = String(req.params.type) as 'vocabulary' | 'grammar' | 'kanji' | 'unit';
    const result = AdminService.createContentItem(req.user!.id, type, req.body || {});
    res.status(201).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.delete('/content/:type/:id', (req: AuthRequest, res, next) => {
  try {
    const type = String(req.params.type) as 'vocabulary' | 'grammar' | 'kanji' | 'unit';
    const result = AdminService.deleteContentItem(req.user!.id, type, String(req.params.id), req.body?.reason);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.get('/streak-logs', (_req, res, next) => {
  try {
    const events = AdminService.getStreakLogs();
    res.json({ success: true, events });
  } catch (err) {
    next(err);
  }
});

router.get('/audit-logs', (_req, res, next) => {
  try {
    const logs = AdminService.getAuditLogs();
    res.json({ success: true, logs });
  } catch (err) {
    next(err);
  }
});

export default router;
