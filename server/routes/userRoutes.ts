import { Router } from 'express';
import { AuthService } from '../services/authService.ts';
import { authMiddleware, type AuthRequest } from '../middleware/auth.ts';

const router = Router();
router.use(authMiddleware);

router.get('/me', (req: AuthRequest, res, next) => {
  try {
    const user = AuthService.getUserSummary(req.user!.id);
    const settings = AuthService.getSettings(req.user!.id);
    res.json({ success: true, user, settings });
  } catch (err) {
    next(err);
  }
});

router.put('/me', (req: AuthRequest, res, next) => {
  try {
    const user = AuthService.updateProfile(req.user!.id, req.body);
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

router.put('/me/password', async (req: AuthRequest, res, next) => {
  try {
    const result = await AuthService.changePassword(
      req.user!.id,
      req.body?.oldPassword,
      req.body?.newPassword,
      req.user!.sessionId
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.put('/me/email', async (req: AuthRequest, res, next) => {
  try {
    const result = await AuthService.changeEmail(
      req.user!.id,
      req.body?.newEmail,
      req.body?.password
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.delete('/me', async (req: AuthRequest, res, next) => {
  try {
    const result = await AuthService.deleteAccount(req.user!.id, req.body?.password);
    res.clearCookie('hust_refresh_token', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/api/v1/auth',
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/me/export', (req: AuthRequest, res, next) => {
  try {
    const data = AuthService.exportUserData(req.user!.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/me/settings', (req: AuthRequest, res, next) => {
  try {
    const settings = AuthService.getSettings(req.user!.id);
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
});

router.put('/me/settings', (req: AuthRequest, res, next) => {
  try {
    const settings = AuthService.updateSettings(req.user!.id, req.body);
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
});

router.get('/me/notifications', (req: AuthRequest, res, next) => {
  try {
    const notifications = AuthService.getNotifications(req.user!.id);
    res.json({ success: true, notifications });
  } catch (err) {
    next(err);
  }
});

router.put('/me/notifications/:id/read', (req: AuthRequest, res, next) => {
  try {
    const result = AuthService.markNotificationRead(req.user!.id, String(req.params.id));
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.delete('/me/notifications/:id', (req: AuthRequest, res, next) => {
  try {
    const result = AuthService.deleteNotification(req.user!.id, String(req.params.id));
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
