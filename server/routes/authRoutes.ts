import { Router, type Response } from 'express';
import { AuthService } from '../services/authService.ts';
import {
  authMiddleware,
  createRateLimiter,
  verifySameOriginMiddleware,
  type AuthRequest,
} from '../middleware/auth.ts';

const router = Router();

const REFRESH_COOKIE_NAME = 'hust_refresh_token';
const authRateLimit = createRateLimiter('auth', 25, 15 * 60 * 1000);
const refreshRateLimit = createRateLimiter('auth-refresh', 60, 15 * 60 * 1000);

function setRefreshCookie(res: Response, token: string, rememberMe = true): void {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/v1/auth',
    ...(rememberMe ? { maxAge: 30 * 24 * 60 * 60 * 1000 } : {}),
  });
}

function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/v1/auth',
  });
}

router.post('/register', authRateLimit, async (req, res, next) => {
  try {
    const result = await AuthService.register(req.body, {
      deviceInfo: (req.headers['user-agent'] || 'Web Browser').slice(0, 180),
      ipAddress: req.ip || '',
    });
    setRefreshCookie(res, result.tokens.refreshToken, true);
    res.status(201).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.post('/login', authRateLimit, async (req, res, next) => {
  try {
    const result = await AuthService.login(req.body, {
      deviceInfo: (req.headers['user-agent'] || 'Web Browser').slice(0, 180),
      ipAddress: req.ip || '',
    });
    setRefreshCookie(res, result.tokens.refreshToken, req.body?.rememberMe !== false);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', verifySameOriginMiddleware, refreshRateLimit, (req, res, next) => {
  try {
    const cookieToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    const bodyToken = typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : undefined;
    const result = AuthService.refreshSession(cookieToken || bodyToken || '');
    setRefreshCookie(res, result.tokens.refreshToken, true);
    res.json({ success: true, ...result });
  } catch (err) {
    clearRefreshCookie(res);
    next(err);
  }
});

router.post('/logout', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const cookieToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    const result = AuthService.logout(req.user!.id, req.user!.sessionId, cookieToken);
    clearRefreshCookie(res);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/logout-all', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const result = AuthService.logoutAllDevices(req.user!.id);
    clearRefreshCookie(res);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', authRateLimit, (req, res, next) => {
  try {
    const result = AuthService.requestPasswordReset(req.body?.email);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', authRateLimit, async (req, res, next) => {
  try {
    const result = await AuthService.resetPassword(req.body?.token, req.body?.newPassword);
    clearRefreshCookie(res);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/verify-email', authRateLimit, (req, res, next) => {
  try {
    const result = AuthService.verifyEmail(req.body?.email, req.body?.code);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/resend-verification', authRateLimit, (req, res, next) => {
  try {
    const result = AuthService.resendVerification(req.body?.email);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/sessions', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const sessions = AuthService.getSessions(req.user!.id, req.user!.sessionId);
    res.json({ success: true, sessions });
  } catch (err) {
    next(err);
  }
});

router.delete('/sessions/:id', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const result = AuthService.revokeSession(req.user!.id, String(req.params.id));
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/guest-merge', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const result = AuthService.mergeGuestProgress(req.user!.id, req.body || {});
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// Compatibility aliases for /api/v1/auth/me
router.get('/me', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const user = AuthService.getUserSummary(req.user!.id);
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

router.put('/me', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const user = AuthService.updateProfile(req.user!.id, req.body);
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

router.put('/me/password', authMiddleware, async (req: AuthRequest, res, next) => {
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

export default router;
