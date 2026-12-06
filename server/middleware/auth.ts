import { type Request, type Response, type NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { db } from '../db/database.ts';

const DEFAULT_DEV_SECRET = 'hust-nihongo-dev-only-secret-change-in-prod';
const JWT_ISSUER = 'hust-nihongo';
const JWT_AUDIENCE = 'hust-nihongo-web';
const MAX_RATE_BUCKETS = 5000;

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set (min 16 chars) in production.');
  }
  return DEFAULT_DEV_SECRET;
}

/**
 * Strict origin allowlist shared across CORS, cookie-authenticated CSRF checks,
 * and WebSocket upgrade verification.
 */
export function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true; // Non-browser / same-origin requests without Origin header
  const configured = (process.env.CORS_ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (configured.includes(origin)) return true;

  // Allow localhost / 127.0.0.1 origins automatically in non-production environments
  if (process.env.NODE_ENV !== 'production') {
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
      return true;
    }
  }
  return false;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'user' | 'admin';
  displayName: string;
  sessionId?: string;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}

interface JwtPayload {
  userId: string;
  sessionId?: string;
  type?: 'access' | 'refresh';
}

export function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function generateTokens(userId: string, sessionId: string) {
  const secret = getJwtSecret();
  const accessToken = jwt.sign(
    { userId, sessionId, type: 'access' } satisfies JwtPayload,
    secret,
    {
      algorithm: 'HS256',
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      expiresIn: '2h',
    }
  );
  const refreshToken = jwt.sign(
    { userId, sessionId, type: 'refresh', jti: crypto.randomUUID() },
    secret,
    {
      algorithm: 'HS256',
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      expiresIn: '30d',
    }
  );
  return { accessToken, refreshToken };
}

export function verifyRefreshTokenJwt(token: string): JwtPayload {
  const decoded = jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  }) as JwtPayload;
  if (decoded.type !== 'refresh' || !decoded.userId || !decoded.sessionId) {
    throw new Error('Invalid refresh token');
  }
  return decoded;
}

function resolveUserFromBearer(authHeader?: string): AuthenticatedUser | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const decoded = jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  }) as JwtPayload;
  if (decoded.type !== 'access' || !decoded.userId) {
    return null;
  }

  // Strictly enforce session presence, non-revocation, and non-expiration (CWE-613)
  if (decoded.sessionId) {
    const sess = db.get<{ id: string; revoked_at: string | null; expires_at: string }>(
      'SELECT id, revoked_at, expires_at FROM user_sessions WHERE id = ? AND user_id = ?',
      decoded.sessionId,
      decoded.userId
    );
    if (!sess || sess.revoked_at) {
      return null;
    }
    const expMs = Date.parse(sess.expires_at);
    if (!Number.isNaN(expMs) && expMs < Date.now()) {
      return null;
    }
  }

  const user = db.get<{
    id: string;
    email: string;
    role: 'user' | 'admin';
    display_name: string;
    status: string;
  }>('SELECT id, email, role, display_name, status FROM users WHERE id = ?', decoded.userId);

  if (!user || user.status !== 'active') {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    displayName: user.display_name,
    sessionId: decoded.sessionId,
  };
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      code: 'UNAUTHORIZED',
      message: 'Yêu cầu đăng nhập để thực hiện thao tác này.',
    });
    return;
  }

  try {
    const user = resolveUserFromBearer(authHeader);
    if (!user) {
      res.status(401).json({
        success: false,
        code: 'SESSION_INVALID',
        message: 'Phiên đăng nhập không hợp lệ, đã đăng xuất hoặc tài khoản bị khóa.',
      });
      return;
    }
    req.user = user;
    next();
  } catch {
    res.status(401).json({
      success: false,
      code: 'TOKEN_EXPIRED',
      message: 'Phiên làm việc đã hết hạn hoặc không hợp lệ.',
    });
  }
}

export function optionalAuthMiddleware(req: AuthRequest, _res: Response, next: NextFunction): void {
  try {
    const user = resolveUserFromBearer(req.headers.authorization);
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional token and continue as anonymous/guest
  }
  next();
}

export function adminOnly(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({
      success: false,
      code: 'FORBIDDEN',
      message: 'Bạn không có quyền quản trị viên (Admin).',
    });
    return;
  }
  next();
}

/**
 * CSRF origin guard for cookie-authenticated endpoints (e.g. /auth/refresh).
 * Rejects cross-site browser requests whose Origin or Referer is outside the allowlist.
 */
export function verifySameOriginMiddleware(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  if (origin && !isAllowedOrigin(origin)) {
    res.status(403).json({
      success: false,
      code: 'CSRF_ORIGIN_REJECTED',
      message: 'Yêu cầu từ nguồn gốc (Origin) không được phép.',
    });
    return;
  }
  const referer = req.headers.referer;
  if (!origin && referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!isAllowedOrigin(refOrigin)) {
        res.status(403).json({
          success: false,
          code: 'CSRF_ORIGIN_REJECTED',
          message: 'Yêu cầu từ Referer không hợp lệ.',
        });
        return;
      }
    } catch {
      res.status(403).json({
        success: false,
        code: 'CSRF_ORIGIN_REJECTED',
        message: 'Referer không hợp lệ.',
      });
      return;
    }
  }
  next();
}

// Reusable bounded in-memory rate limiter (skip ONLY in test env when explicitly disabled)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function clearRateLimits(): void {
  rateBuckets.clear();
}

function pruneRateBuckets(now: number): void {
  if (rateBuckets.size <= MAX_RATE_BUCKETS) return;
  for (const [k, v] of rateBuckets.entries()) {
    if (now > v.resetAt) {
      rateBuckets.delete(k);
    }
  }
  if (rateBuckets.size > MAX_RATE_BUCKETS) {
    const excess = rateBuckets.size - MAX_RATE_BUCKETS;
    let deleted = 0;
    for (const k of rateBuckets.keys()) {
      rateBuckets.delete(k);
      deleted += 1;
      if (deleted >= excess) break;
    }
  }
}

export function createRateLimiter(bucketName: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const isTestDisabled =
      process.env.NODE_ENV === 'test' &&
      (process.env.DISABLE_RATE_LIMIT === 'true' || process.env.DISABLE_RATE_LIMIT === '1');
    if (isTestDisabled) {
      next();
      return;
    }
    const authUser = (req as AuthRequest).user?.id;
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${bucketName}:${authUser || ip}`;
    const now = Date.now();
    pruneRateBuckets(now);

    const entry = rateBuckets.get(key);
    if (!entry || now > entry.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - 1)));
      next();
      return;
    }
    if (entry.count >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.status(429).json({
        success: false,
        code: 'RATE_LIMITED',
        message: 'Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau ít phút.',
      });
      return;
    }
    entry.count += 1;
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - entry.count)));
    next();
  };
}
