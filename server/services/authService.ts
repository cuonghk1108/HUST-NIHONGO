import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db/database.ts';
import { generateTokens, hashToken, verifyRefreshTokenJwt } from '../middleware/auth.ts';
import { AppError } from '../middleware/errorHandler.ts';

const JLPT_LEVEL_ENUM = z.enum(['N5', 'N4', 'N3', 'N2', 'N1']);

const passwordSchema = z
  .string()
  .min(8, 'Mật khẩu phải có độ dài tối thiểu 8 ký tự.')
  .max(128, 'Mật khẩu không vượt quá 128 ký tự.')
  .refine(
    (val) => /[A-Za-z]/.test(val) && /[0-9]/.test(val),
    'Mật khẩu phải bao gồm cả chữ cái và chữ số.'
  );

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Họ và tên phải có ít nhất 2 ký tự.')
    .max(80, 'Họ và tên không vượt quá 80 ký tự.'),
  displayName: z
    .string()
    .trim()
    .min(2, 'Tên hiển thị phải có ít nhất 2 ký tự.')
    .max(50, 'Tên hiển thị không vượt quá 50 ký tự.'),
  email: z.string().trim().toLowerCase().email('Định dạng email không hợp lệ.').max(160),
  password: passwordSchema,
  confirmPassword: z.string().optional(),
  agreeTerms: z.boolean().refine((v) => v === true, 'Bạn cần đồng ý với Điều khoản sử dụng.'),
  agreePrivacy: z
    .boolean()
    .optional()
    .refine((v) => v !== false, 'Bạn cần đồng ý với Chính sách quyền riêng tư.'),
  targetLevel: JLPT_LEVEL_ENUM.optional().default('N3'),
  currentLevel: JLPT_LEVEL_ENUM.optional().default('N5'),
  timezone: z.string().trim().min(2).max(64).optional().default('Asia/Ho_Chi_Minh'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Định dạng email không hợp lệ.'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu.'),
  rememberMe: z.boolean().optional().default(true),
  deviceInfo: z.string().max(180).optional(),
});

const safeAvatarUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => {
    if (!val) return true;
    if (val.startsWith('/') && !val.startsWith('//')) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'Đường dẫn ảnh đại diện không hợp lệ (chỉ chấp nhận URL http/https hoặc đường dẫn nội bộ).');

export const updateProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(50).optional(),
  fullName: z.string().trim().min(2).max(80).optional(),
  avatarUrl: safeAvatarUrlSchema.optional(),
  studyGoal: z.string().trim().max(240).optional(),
  currentLevel: JLPT_LEVEL_ENUM.optional(),
  targetLevel: JLPT_LEVEL_ENUM.optional(),
  dailyTargetMinutes: z.number().int().min(5).max(240).optional(),
  jlptTargetDate: z.string().max(32).optional(),
  timezone: z.string().trim().min(2).max(64).optional(),
  profileCompleted: z.boolean().optional(),
});

export const updateSettingsSchema = z.object({
  streakReminderEnabled: z.boolean().optional(),
  reminderTime: z.string().regex(/^\d{2}:\d{2}$/, 'Giờ nhắc nhở phải theo định dạng HH:MM.').optional(),
  quietHoursStart: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  quietHoursEnd: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  reduceMotion: z.boolean().optional(),
  hapticEnabled: z.boolean().optional(),
  showRomaji: z.boolean().optional(),
});

function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

// Track consecutive login failures per email (anti-brute force)
const loginFailures = new Map<string, { count: number; lockedUntil: number }>();

export function clearLoginFailures(): void {
  loginFailures.clear();
}

export interface UserSummary {
  id: string;
  email: string;
  display_name: string;
  full_name: string;
  role: 'user' | 'admin';
  is_verified: number;
  profile_completed: number;
  status: string;
  created_at: string;
  avatar_url: string;
  study_goal: string;
  current_level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  target_level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  daily_target_minutes: number;
  jlpt_target_date: string;
  timezone: string;
  xp: number;
  coins: number;
  learning_level: number;
  total_study_minutes: number;
  words_learned: number;
  words_mastered: number;
  lessons_completed: number;
  current_streak: number;
  longest_streak: number;
  total_study_days: number;
  last_active_date: string | null;
  streak_freezes_left: number;
}

export class AuthService {
  private static createSession(
    userId: string,
    deviceInfo = 'Web Browser',
    ipAddress = ''
  ): { sessionId: string; accessToken: string; refreshToken: string } {
    const sessionId = `sess-${crypto.randomUUID()}`;
    const tokens = generateTokens(userId, sessionId);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    db.run(
      `INSERT INTO user_sessions (id, user_id, refresh_token, device_info, ip_address, last_active_at, expires_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'), ?)`,
      sessionId,
      userId,
      hashToken(tokens.refreshToken),
      deviceInfo.slice(0, 180),
      ipAddress.slice(0, 64),
      expiresAt
    );

    return { sessionId, ...tokens };
  }

  public static async register(
    rawInput: unknown,
    meta?: { deviceInfo?: string; ipAddress?: string; requireVerification?: boolean }
  ) {
    const data = registerSchema.parse(rawInput);

    if (data.confirmPassword !== undefined && data.password !== data.confirmPassword) {
      throw new AppError(400, 'Mật khẩu xác nhận không trùng khớp.', 'PASSWORD_MISMATCH');
    }

    const safeTz = isValidTimeZone(data.timezone) ? data.timezone : 'Asia/Ho_Chi_Minh';

    const existing = db.get<{ id: string }>('SELECT id FROM users WHERE email = ?', data.email);
    if (existing) {
      throw new AppError(
        409,
        'Email này đã được đăng ký tài khoản. Vui lòng đăng nhập hoặc sử dụng email khác.',
        'EMAIL_EXISTS'
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const userId = `usr-${crypto.randomUUID()}`;
    const requireVerify =
      meta?.requireVerification ?? process.env.REQUIRE_EMAIL_VERIFICATION === 'true';
    const initialStatus = requireVerify ? 'pending' : 'active';
    const initialVerified = requireVerify ? 0 : 1;
    const verificationCode = String(crypto.randomInt(100000, 999999));

    return db.transaction(() => {
      db.run(
        `INSERT INTO users (id, email, password_hash, display_name, full_name, role, is_verified, profile_completed, status)
         VALUES (?, ?, ?, ?, ?, 'user', ?, 0, ?)`,
        userId,
        data.email,
        passwordHash,
        data.displayName,
        data.fullName,
        initialVerified,
        initialStatus
      );

      db.run(
        `INSERT INTO user_profiles (id, user_id, current_level, target_level, daily_target_minutes, timezone, xp, coins, learning_level)
         VALUES (?, ?, ?, ?, 20, ?, 0, 20, 1)`,
        `prof-${crypto.randomUUID()}`,
        userId,
        data.currentLevel,
        data.targetLevel,
        safeTz
      );

      db.run(
        `INSERT INTO user_streaks (id, user_id, current_streak, longest_streak, total_study_days, timezone, streak_freezes_left)
         VALUES (?, ?, 0, 0, 0, ?, 1)`,
        `strk-${crypto.randomUUID()}`,
        userId,
        safeTz
      );

      db.run(
        `INSERT INTO user_settings (id, user_id) VALUES (?, ?)`,
        `set-${crypto.randomUUID()}`,
        userId
      );

      db.run(
        `INSERT INTO learning_plans (id, user_id, target_level, daily_minutes)
         VALUES (?, ?, ?, 20)`,
        `plan-${crypto.randomUUID()}`,
        userId,
        data.targetLevel
      );

      db.run(
        `INSERT INTO notifications (id, user_id, type, title, message)
         VALUES (?, ?, 'system', ?, ?)`,
        `notif-${crypto.randomUUID()}`,
        userId,
        'Chào mừng bạn đến với HUST Nihongo!',
        'Hoàn thành bài học hợp lệ đầu tiên để thắp sáng ngọn lửa Daily Streak ngày 1 và mở khóa mốc thưởng First Step.'
      );

      if (requireVerify) {
        const exp = new Date(Date.now() + 15 * 60 * 1000).toISOString();
        db.run(
          `INSERT INTO email_verifications (id, user_id, email, code_hash, expires_at)
           VALUES (?, ?, ?, ?, ?)`,
          `ev-${crypto.randomUUID()}`,
          userId,
          data.email,
          hashToken(verificationCode),
          exp
        );
      }

      const session = AuthService.createSession(
        userId,
        meta?.deviceInfo || 'Web Browser',
        meta?.ipAddress || ''
      );
      const user = AuthService.getUserSummary(userId);

      return {
        tokens: { accessToken: session.accessToken, refreshToken: session.refreshToken },
        sessionId: session.sessionId,
        user,
        requiresVerification: requireVerify,
        ...(requireVerify && process.env.NODE_ENV !== 'production'
          ? { devVerificationCode: verificationCode }
          : {}),
      };
    });
  }

  public static async login(
    rawInput: unknown,
    meta?: { deviceInfo?: string; ipAddress?: string }
  ) {
    const data = loginSchema.parse(rawInput);

    // Check brute-force lock
    const failInfo = loginFailures.get(data.email);
    if (failInfo && failInfo.lockedUntil > Date.now()) {
      throw new AppError(
        429,
        'Bạn đã nhập sai mật khẩu quá nhiều lần. Vui lòng thử lại sau 5 phút.',
        'ACCOUNT_TEMP_LOCKED'
      );
    }

    const userRecord = db.get<{
      id: string;
      email: string;
      password_hash: string;
      role: 'user' | 'admin';
      is_verified: number;
      status: string;
    }>('SELECT id, email, password_hash, role, is_verified, status FROM users WHERE email = ?', data.email);

    if (!userRecord || userRecord.status === 'deleted') {
      AuthService.recordLoginFailure(data.email);
      throw new AppError(401, 'Email hoặc mật khẩu không chính xác.', 'INVALID_CREDENTIALS');
    }

    const isMatch = await bcrypt.compare(data.password, userRecord.password_hash);
    if (!isMatch) {
      AuthService.recordLoginFailure(data.email);
      throw new AppError(401, 'Email hoặc mật khẩu không chính xác.', 'INVALID_CREDENTIALS');
    }

    if (userRecord.status === 'suspended') {
      throw new AppError(
        403,
        'Tài khoản của bạn đang bị tạm khóa. Vui lòng liên hệ Quản trị viên HUST Nihongo.',
        'ACCOUNT_SUSPENDED'
      );
    }

    if (userRecord.status === 'pending' && userRecord.is_verified === 0) {
      throw new AppError(
        403,
        'Tài khoản chưa xác minh email. Vui lòng hoàn tất xác minh email trước khi đăng nhập.',
        'EMAIL_NOT_VERIFIED'
      );
    }

    loginFailures.delete(data.email);

    const session = AuthService.createSession(
      userRecord.id,
      data.deviceInfo || meta?.deviceInfo || 'Web Browser',
      meta?.ipAddress || ''
    );
    const user = AuthService.getUserSummary(userRecord.id);

    return {
      tokens: { accessToken: session.accessToken, refreshToken: session.refreshToken },
      sessionId: session.sessionId,
      user,
    };
  }

  private static recordLoginFailure(email: string): void {
    const now = Date.now();
    if (loginFailures.size > 5000) {
      for (const [k, v] of loginFailures.entries()) {
        if (v.lockedUntil > 0 && v.lockedUntil < now) loginFailures.delete(k);
      }
      if (loginFailures.size > 5000) loginFailures.clear();
    }
    const prev = loginFailures.get(email);
    const count = (prev?.count || 0) + 1;
    const lockedUntil = count >= 6 ? now + 5 * 60 * 1000 : 0;
    loginFailures.set(email, { count, lockedUntil });
  }

  public static refreshSession(rawRefreshToken: string) {
    if (!rawRefreshToken) {
      throw new AppError(401, 'Thiếu refresh token.', 'MISSING_REFRESH_TOKEN');
    }

    let payload: { userId: string; sessionId?: string };
    try {
      payload = verifyRefreshTokenJwt(rawRefreshToken);
    } catch {
      throw new AppError(401, 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 'INVALID_REFRESH_TOKEN');
    }

    const tokenHash = hashToken(rawRefreshToken);
    const session = db.get<{
      id: string;
      user_id: string;
      refresh_token: string;
      expires_at: string;
      revoked_at: string | null;
    }>(
      'SELECT * FROM user_sessions WHERE id = ? AND user_id = ?',
      payload.sessionId || '',
      payload.userId
    );

    if (!session || session.revoked_at || session.refresh_token !== tokenHash) {
      // Possible token reuse attack -> revoke session defensively
      if (session) {
        db.run("UPDATE user_sessions SET revoked_at = datetime('now') WHERE id = ?", session.id);
      }
      throw new AppError(401, 'Phiên đăng nhập không còn hợp lệ.', 'SESSION_REVOKED');
    }

    if (new Date(session.expires_at).getTime() < Date.now()) {
      db.run("UPDATE user_sessions SET revoked_at = datetime('now') WHERE id = ?", session.id);
      throw new AppError(401, 'Phiên đăng nhập đã hết hạn.', 'SESSION_EXPIRED');
    }

    const userRow = db.get<{ status: string }>('SELECT status FROM users WHERE id = ?', session.user_id);
    if (!userRow || userRow.status !== 'active') {
      throw new AppError(401, 'Tài khoản không còn hoạt động.', 'ACCOUNT_INACTIVE');
    }

    // Rotate refresh token atomically
    const nextTokens = generateTokens(session.user_id, session.id);
    const nextExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    db.run(
      `UPDATE user_sessions
       SET refresh_token = ?, last_active_at = datetime('now'), expires_at = ?
       WHERE id = ?`,
      hashToken(nextTokens.refreshToken),
      nextExpiresAt,
      session.id
    );

    return {
      tokens: nextTokens,
      sessionId: session.id,
      user: AuthService.getUserSummary(session.user_id),
    };
  }

  public static logout(userId: string, sessionId?: string, rawRefreshToken?: string) {
    if (sessionId) {
      db.run(
        "UPDATE user_sessions SET revoked_at = datetime('now') WHERE id = ? AND user_id = ?",
        sessionId,
        userId
      );
    } else if (rawRefreshToken) {
      db.run(
        "UPDATE user_sessions SET revoked_at = datetime('now') WHERE refresh_token = ? AND user_id = ?",
        hashToken(rawRefreshToken),
        userId
      );
    }
    return { success: true, message: 'Đăng xuất thành công.' };
  }

  public static logoutAllDevices(userId: string) {
    db.run(
      "UPDATE user_sessions SET revoked_at = datetime('now') WHERE user_id = ? AND revoked_at IS NULL",
      userId
    );
    return { success: true, message: 'Đã đăng xuất khỏi tất cả các thiết bị.' };
  }

  public static getSessions(userId: string, currentSessionId?: string) {
    const rows = db.all<{
      id: string;
      device_info: string;
      ip_address: string;
      last_active_at: string;
      created_at: string;
      expires_at: string;
    }>(
      `SELECT id, device_info, ip_address, last_active_at, created_at, expires_at
       FROM user_sessions
       WHERE user_id = ? AND revoked_at IS NULL AND expires_at > datetime('now')
       ORDER BY last_active_at DESC`,
      userId
    );
    return rows.map((r) => ({
      ...r,
      isCurrent: r.id === currentSessionId,
    }));
  }

  public static revokeSession(userId: string, targetSessionId: string) {
    const res = db.run(
      "UPDATE user_sessions SET revoked_at = datetime('now') WHERE id = ? AND user_id = ?",
      targetSessionId,
      userId
    );
    if (Number(res.changes) === 0) {
      throw new AppError(404, 'Không tìm thấy phiên đăng nhập.', 'SESSION_NOT_FOUND');
    }
    return { success: true, message: 'Đã thu hồi phiên đăng nhập.' };
  }

  public static requestPasswordReset(rawEmail: string) {
    const email = z.string().trim().toLowerCase().email('Email không hợp lệ.').parse(rawEmail);
    const user = db.get<{ id: string; status: string }>(
      'SELECT id, status FROM users WHERE email = ?',
      email
    );

    const genericResponse = {
      success: true,
      message:
        'Nếu email tồn tại trong hệ thống HUST Nihongo, mã đặt lại mật khẩu có hiệu lực 30 phút đã được gửi đi.',
    };

    if (!user || user.status === 'deleted' || user.status === 'suspended') {
      return genericResponse;
    }

    const rawToken = crypto.randomBytes(20).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    db.transaction(() => {
      db.run('UPDATE password_reset_tokens SET is_used = 1 WHERE user_id = ? AND is_used = 0', user.id);
      db.run(
        `INSERT INTO password_reset_tokens (id, user_id, token, expires_at, is_used)
         VALUES (?, ?, ?, ?, 0)`,
        `prt-${crypto.randomUUID()}`,
        user.id,
        hashToken(rawToken),
        expiresAt
      );
    });

    return {
      ...genericResponse,
      ...(process.env.NODE_ENV !== 'production' ? { devResetToken: rawToken } : {}),
    };
  }

  public static async resetPassword(rawToken: string, newPassword: string) {
    const validPass = passwordSchema.parse(newPassword);
    if (!rawToken || rawToken.trim().length < 10) {
      throw new AppError(400, 'Mã đặt lại mật khẩu không hợp lệ.', 'INVALID_RESET_TOKEN');
    }

    const tokenRow = db.get<{
      id: string;
      user_id: string;
      expires_at: string;
      is_used: number;
    }>('SELECT * FROM password_reset_tokens WHERE token = ?', hashToken(rawToken.trim()));

    if (!tokenRow || tokenRow.is_used === 1) {
      throw new AppError(400, 'Liên kết hoặc mã đặt lại mật khẩu không hợp lệ hoặc đã sử dụng.', 'INVALID_RESET_TOKEN');
    }

    if (new Date(tokenRow.expires_at).getTime() < Date.now()) {
      throw new AppError(400, 'Mã đặt lại mật khẩu đã hết hạn. Vui lòng yêu cầu mã mới.', 'RESET_TOKEN_EXPIRED');
    }

    const newHash = await bcrypt.hash(validPass, 10);

    db.transaction(() => {
      db.run("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?", newHash, tokenRow.user_id);
      db.run('UPDATE password_reset_tokens SET is_used = 1 WHERE id = ?', tokenRow.id);
      db.run("UPDATE user_sessions SET revoked_at = datetime('now') WHERE user_id = ?", tokenRow.user_id);
      db.run(
        `INSERT INTO notifications (id, user_id, type, title, message)
         VALUES (?, ?, 'security', 'Mật khẩu vừa được đặt lại', 'Tất cả phiên đăng nhập cũ đã được thu hồi để bảo vệ tài khoản của bạn.')`,
        `notif-${crypto.randomUUID()}`,
        tokenRow.user_id
      );
    });

    return { success: true, message: 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.' };
  }

  public static resendVerification(emailInput: string) {
    const email = z.string().trim().toLowerCase().email('Email không hợp lệ.').parse(emailInput);
    const user = db.get<{ id: string; is_verified: number; status: string }>(
      'SELECT id, is_verified, status FROM users WHERE email = ?',
      email
    );

    const genericVerifyResponse = {
      success: true,
      message: 'Nếu email hợp lệ và chưa xác minh, mã xác minh mới (hiệu lực 15 phút) đã được gửi đi.',
    };

    if (!user || user.status === 'deleted' || user.status === 'suspended') {
      return genericVerifyResponse;
    }
    if (user.is_verified === 1 && user.status === 'active') {
      return genericVerifyResponse;
    }

    // Cooldown 60s between resends
    const latest = db.get<{ created_at: string }>(
      'SELECT created_at FROM email_verifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
      user.id
    );
    if (latest) {
      const elapsedMs = Date.now() - Date.parse(latest.created_at + 'Z');
      if (!Number.isNaN(elapsedMs) && elapsedMs < 60_000 && process.env.NODE_ENV === 'production') {
        throw new AppError(429, 'Vui lòng chờ 60 giây trước khi gửi lại mã xác minh.', 'RESEND_COOLDOWN');
      }
    }

    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    db.run(
      `INSERT INTO email_verifications (id, user_id, email, code_hash, expires_at)
       VALUES (?, ?, ?, ?, ?)`,
      `ev-${crypto.randomUUID()}`,
      user.id,
      email,
      hashToken(code),
      expiresAt
    );

    return {
      success: true,
      message: 'Mã xác minh mới (hiệu lực 15 phút) đã được gửi tới email của bạn.',
      ...(process.env.NODE_ENV !== 'production' ? { devVerificationCode: code } : {}),
    };
  }

  public static verifyEmail(emailInput: string, code: string) {
    const email = z.string().trim().toLowerCase().email('Email không hợp lệ.').parse(emailInput);
    const cleanCode = z.string().trim().min(4).max(12).parse(code);

    const user = db.get<{ id: string; is_verified: number }>(
      'SELECT id, is_verified FROM users WHERE email = ?',
      email
    );
    if (!user) {
      throw new AppError(400, 'Mã xác minh không hợp lệ.', 'INVALID_CODE');
    }

    const record = db.get<{
      id: string;
      code_hash: string;
      expires_at: string;
      attempts: number;
      verified_at: string | null;
    }>(
      'SELECT * FROM email_verifications WHERE user_id = ? AND verified_at IS NULL ORDER BY created_at DESC LIMIT 1',
      user.id
    );

    if (!record) {
      throw new AppError(400, 'Không tìm thấy yêu cầu xác minh đang chờ xử lý.', 'NO_PENDING_VERIFICATION');
    }

    if (record.attempts >= 5) {
      throw new AppError(429, 'Bạn đã nhập sai mã quá 5 lần. Vui lòng yêu cầu gửi lại mã mới.', 'MAX_ATTEMPTS');
    }

    if (new Date(record.expires_at).getTime() < Date.now()) {
      throw new AppError(400, 'Mã xác minh đã hết hạn. Vui lòng bấm gửi lại mã.', 'CODE_EXPIRED');
    }

    if (record.code_hash !== hashToken(cleanCode)) {
      db.run('UPDATE email_verifications SET attempts = attempts + 1 WHERE id = ?', record.id);
      throw new AppError(400, 'Mã xác minh không chính xác.', 'INVALID_CODE');
    }

    db.transaction(() => {
      db.run("UPDATE email_verifications SET verified_at = datetime('now') WHERE id = ?", record.id);
      db.run(
        "UPDATE users SET is_verified = 1, status = 'active', updated_at = datetime('now') WHERE id = ?",
        user.id
      );
    });

    return {
      success: true,
      message: 'Xác minh email thành công! Tài khoản đã được kích hoạt.',
      user: AuthService.getUserSummary(user.id),
    };
  }

  public static getUserSummary(userId: string): UserSummary {
    const user = db.get<UserSummary>(
      `SELECT u.id, u.email, u.display_name, u.full_name, u.role, u.is_verified,
              u.profile_completed, u.status, u.created_at,
              COALESCE(p.avatar_url, '') as avatar_url,
              COALESCE(p.study_goal, '') as study_goal,
              COALESCE(p.current_level, 'N5') as current_level,
              COALESCE(p.target_level, 'N1') as target_level,
              COALESCE(p.daily_target_minutes, 20) as daily_target_minutes,
              COALESCE(p.jlpt_target_date, '') as jlpt_target_date,
              COALESCE(p.timezone, 'Asia/Ho_Chi_Minh') as timezone,
              COALESCE(p.xp, 0) as xp,
              COALESCE(p.coins, 0) as coins,
              COALESCE(p.learning_level, 1) as learning_level,
              COALESCE(p.total_study_minutes, 0) as total_study_minutes,
              COALESCE(p.words_learned, 0) as words_learned,
              COALESCE(p.words_mastered, 0) as words_mastered,
              COALESCE(p.lessons_completed, 0) as lessons_completed,
              COALESCE(s.current_streak, 0) as current_streak,
              COALESCE(s.longest_streak, 0) as longest_streak,
              COALESCE(s.total_study_days, 0) as total_study_days,
              s.last_active_date,
              COALESCE(s.streak_freezes_left, 0) as streak_freezes_left
       FROM users u
       LEFT JOIN user_profiles p ON u.id = p.user_id
       LEFT JOIN user_streaks s ON u.id = s.user_id
       WHERE u.id = ?`,
      userId
    );

    if (!user) {
      throw new AppError(404, 'Không tìm thấy thông tin người dùng.', 'USER_NOT_FOUND');
    }

    // Compute learning_level dynamically from XP (every 200 XP = +1 level)
    user.learning_level = Math.max(1, Math.floor((user.xp || 0) / 200) + 1);
    return user;
  }

  public static updateProfile(userId: string, rawInput: unknown) {
    const data = updateProfileSchema.parse(rawInput);

    return db.transaction(() => {
      if (data.timezone !== undefined) {
        if (!isValidTimeZone(data.timezone)) {
          throw new AppError(400, 'Múi giờ (timezone) không hợp lệ.', 'INVALID_TIMEZONE');
        }
        // Anti-timezone-abuse policy: allow timezone change at most once every 24h
        const prof = db.get<{ timezone: string; timezone_updated_at: string | null }>(
          'SELECT timezone, timezone_updated_at FROM user_profiles WHERE user_id = ?',
          userId
        );
        if (prof && prof.timezone !== data.timezone && prof.timezone_updated_at) {
          const lastChangedMs = Date.parse(prof.timezone_updated_at + 'Z');
          if (!Number.isNaN(lastChangedMs) && Date.now() - lastChangedMs < 24 * 60 * 60 * 1000) {
            throw new AppError(
              429,
              'Để bảo vệ tính chính xác của Daily Streak, múi giờ chỉ có thể thay đổi 1 lần mỗi 24 giờ.',
              'TIMEZONE_COOLDOWN'
            );
          }
        }
      }

      if (data.displayName !== undefined || data.fullName !== undefined || data.profileCompleted !== undefined) {
        db.run(
          `UPDATE users SET
             display_name = COALESCE(?, display_name),
             full_name = COALESCE(?, full_name),
             profile_completed = COALESCE(?, profile_completed),
             updated_at = datetime('now')
           WHERE id = ?`,
          data.displayName ?? null,
          data.fullName ?? null,
          data.profileCompleted === undefined ? null : data.profileCompleted ? 1 : 0,
          userId
        );
      }

      const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
      const tzChanged = data.timezone !== undefined && prof && prof.timezone !== data.timezone;

      db.run(
        `UPDATE user_profiles SET
           avatar_url = COALESCE(?, avatar_url),
           study_goal = COALESCE(?, study_goal),
           target_level = COALESCE(?, target_level),
           current_level = COALESCE(?, current_level),
           daily_target_minutes = COALESCE(?, daily_target_minutes),
           jlpt_target_date = COALESCE(?, jlpt_target_date),
           timezone = COALESCE(?, timezone),
           timezone_updated_at = CASE WHEN ? = 1 THEN datetime('now') ELSE timezone_updated_at END,
           updated_at = datetime('now')
         WHERE user_id = ?`,
        data.avatarUrl ?? null,
        data.studyGoal ?? null,
        data.targetLevel ?? null,
        data.currentLevel ?? null,
        data.dailyTargetMinutes ?? null,
        data.jlptTargetDate ?? null,
        data.timezone ?? null,
        tzChanged ? 1 : 0,
        userId
      );

      if (tzChanged && data.timezone) {
        db.run(
          "UPDATE user_streaks SET timezone = ?, updated_at = datetime('now') WHERE user_id = ?",
          data.timezone,
          userId
        );
      }

      if (data.targetLevel || data.dailyTargetMinutes || data.jlptTargetDate !== undefined) {
        db.run(
          `INSERT INTO learning_plans (id, user_id, target_level, exam_date, daily_minutes)
           VALUES (?, ?, COALESCE(?, 'N3'), COALESCE(?, ''), COALESCE(?, 20))
           ON CONFLICT(user_id) DO UPDATE SET
             target_level = COALESCE(?, target_level),
             exam_date = COALESCE(?, exam_date),
             daily_minutes = COALESCE(?, daily_minutes),
             updated_at = datetime('now')`,
          `plan-${crypto.randomUUID()}`,
          userId,
          data.targetLevel ?? null,
          data.jlptTargetDate ?? null,
          data.dailyTargetMinutes ?? null,
          data.targetLevel ?? null,
          data.jlptTargetDate ?? null,
          data.dailyTargetMinutes ?? null
        );
      }

      return AuthService.getUserSummary(userId);
    });
  }

  public static async changePassword(
    userId: string,
    oldPass: string,
    newPass: string,
    currentSessionId?: string
  ) {
    if (!oldPass || !newPass) {
      throw new AppError(400, 'Vui lòng cung cấp mật khẩu hiện tại và mật khẩu mới.');
    }
    const validNewPass = passwordSchema.parse(newPass);

    const user = db.get<{ password_hash: string }>(
      'SELECT password_hash FROM users WHERE id = ?',
      userId
    );
    if (!user) throw new AppError(404, 'Người dùng không tồn tại.');

    const isMatch = await bcrypt.compare(oldPass, user.password_hash);
    if (!isMatch) {
      throw new AppError(400, 'Mật khẩu hiện tại không đúng.', 'WRONG_PASSWORD');
    }

    const newHash = await bcrypt.hash(validNewPass, 10);
    db.transaction(() => {
      db.run("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?", newHash, userId);
      // Revoke all other sessions (or all sessions if currentSessionId is missing)
      if (currentSessionId) {
        db.run(
          "UPDATE user_sessions SET revoked_at = datetime('now') WHERE user_id = ? AND id != ? AND revoked_at IS NULL",
          userId,
          currentSessionId
        );
      } else {
        db.run(
          "UPDATE user_sessions SET revoked_at = datetime('now') WHERE user_id = ? AND revoked_at IS NULL",
          userId
        );
      }
      db.run(
        `INSERT INTO notifications (id, user_id, type, title, message)
         VALUES (?, ?, 'security', 'Đổi mật khẩu thành công', 'Mật khẩu tài khoản của bạn đã được cập nhật.')`,
        `notif-${crypto.randomUUID()}`,
        userId
      );
    });

    return { success: true, message: 'Đổi mật khẩu thành công.' };
  }

  public static async changeEmail(userId: string, newEmailRaw: string, currentPassword: string) {
    const newEmail = z.string().trim().toLowerCase().email('Email mới không hợp lệ.').parse(newEmailRaw);
    const user = db.get<{ password_hash: string; email: string }>(
      'SELECT password_hash, email FROM users WHERE id = ?',
      userId
    );
    if (!user) throw new AppError(404, 'Người dùng không tồn tại.');

    const ok = await bcrypt.compare(currentPassword || '', user.password_hash);
    if (!ok) {
      throw new AppError(400, 'Mật khẩu xác nhận không chính xác.', 'WRONG_PASSWORD');
    }

    const exists = db.get<{ id: string }>('SELECT id FROM users WHERE email = ? AND id != ?', newEmail, userId);
    if (exists) {
      throw new AppError(409, 'Email này đã được sử dụng bởi tài khoản khác.', 'EMAIL_EXISTS');
    }

    db.run("UPDATE users SET email = ?, updated_at = datetime('now') WHERE id = ?", newEmail, userId);
    return { success: true, message: 'Cập nhật email thành công.', user: AuthService.getUserSummary(userId) };
  }

  public static async deleteAccount(userId: string, password: string) {
    const user = db.get<{ password_hash: string; role: string }>(
      'SELECT password_hash, role FROM users WHERE id = ?',
      userId
    );
    if (!user) throw new AppError(404, 'Tài khoản không tồn tại.');
    if (user.role === 'admin') {
      throw new AppError(400, 'Không thể tự xóa tài khoản quản trị viên.', 'ADMIN_DELETE_FORBIDDEN');
    }

    const ok = await bcrypt.compare(password || '', user.password_hash);
    if (!ok) {
      throw new AppError(400, 'Mật khẩu xác nhận không đúng.', 'WRONG_PASSWORD');
    }

    db.transaction(() => {
      const anonymizedEmail = `deleted_${userId}@deleted.hust.local`;
      db.run(
        "UPDATE users SET status = 'deleted', email = ?, display_name = 'Tài khoản đã xóa', updated_at = datetime('now') WHERE id = ?",
        anonymizedEmail,
        userId
      );
      db.run("UPDATE user_sessions SET revoked_at = datetime('now') WHERE user_id = ?", userId);
    });

    return { success: true, message: 'Tài khoản đã được xóa an toàn.' };
  }

  public static getSettings(userId: string) {
    let row = db.get<{
      streak_reminder_enabled: number;
      reminder_time: string;
      quiet_hours_start: string;
      quiet_hours_end: string;
      reduce_motion: number;
      haptic_enabled: number;
      show_romaji: number;
    }>('SELECT * FROM user_settings WHERE user_id = ?', userId);

    if (!row) {
      db.run('INSERT OR IGNORE INTO user_settings (id, user_id) VALUES (?, ?)', `set-${crypto.randomUUID()}`, userId);
      row = db.get('SELECT * FROM user_settings WHERE user_id = ?', userId);
    }

    return {
      streakReminderEnabled: Boolean(row?.streak_reminder_enabled ?? 1),
      reminderTime: row?.reminder_time || '20:00',
      quietHoursStart: row?.quiet_hours_start || '22:30',
      quietHoursEnd: row?.quiet_hours_end || '07:00',
      reduceMotion: Boolean(row?.reduce_motion ?? 0),
      hapticEnabled: Boolean(row?.haptic_enabled ?? 1),
      showRomaji: Boolean(row?.show_romaji ?? 1),
    };
  }

  public static updateSettings(userId: string, rawInput: unknown) {
    const data = updateSettingsSchema.parse(rawInput);
    db.run('INSERT OR IGNORE INTO user_settings (id, user_id) VALUES (?, ?)', `set-${crypto.randomUUID()}`, userId);

    db.run(
      `UPDATE user_settings SET
         streak_reminder_enabled = COALESCE(?, streak_reminder_enabled),
         reminder_time = COALESCE(?, reminder_time),
         quiet_hours_start = COALESCE(?, quiet_hours_start),
         quiet_hours_end = COALESCE(?, quiet_hours_end),
         reduce_motion = COALESCE(?, reduce_motion),
         haptic_enabled = COALESCE(?, haptic_enabled),
         show_romaji = COALESCE(?, show_romaji),
         updated_at = datetime('now')
       WHERE user_id = ?`,
      data.streakReminderEnabled === undefined ? null : data.streakReminderEnabled ? 1 : 0,
      data.reminderTime ?? null,
      data.quietHoursStart ?? null,
      data.quietHoursEnd ?? null,
      data.reduceMotion === undefined ? null : data.reduceMotion ? 1 : 0,
      data.hapticEnabled === undefined ? null : data.hapticEnabled ? 1 : 0,
      data.showRomaji === undefined ? null : data.showRomaji ? 1 : 0,
      userId
    );

    return AuthService.getSettings(userId);
  }

  public static getNotifications(userId: string) {
    return db.all<{
      id: string;
      type: string;
      title: string;
      message: string;
      is_read: number;
      created_at: string;
    }>(
      'SELECT id, type, title, message, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 40',
      userId
    );
  }

  public static markNotificationRead(userId: string, notifId: string) {
    db.run('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', notifId, userId);
    return { success: true };
  }

  public static deleteNotification(userId: string, notifId: string) {
    db.run('DELETE FROM notifications WHERE id = ? AND user_id = ?', notifId, userId);
    return { success: true };
  }

  public static exportUserData(userId: string) {
    const user = AuthService.getUserSummary(userId);
    const settings = AuthService.getSettings(userId);
    const streakDays = db.all('SELECT local_date, completed_lessons_count, study_minutes, is_valid_study_day, is_frozen FROM streak_days WHERE user_id = ? ORDER BY local_date DESC', userId);
    const milestones = db.all('SELECT m.milestone_days, m.title, um.reward_status, um.achieved_at, um.claimed_at FROM user_streak_milestones um JOIN streak_milestones m ON um.milestone_id = m.id WHERE um.user_id = ?', userId);
    const vocabProgress = db.all('SELECT vocabulary_id, status, interval_days, repetition, ease_factor, correct_count, incorrect_count, is_favorite, personal_note, due_date FROM vocabulary_progress WHERE user_id = ?', userId);
    const history = db.all('SELECT activity_type, reference_id, title, level_code, score, xp_earned, coins_earned, duration_seconds, local_date, created_at FROM study_sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 200', userId);
    const rewards = db.all('SELECT reward_type, reward_source, amount, description, created_at FROM reward_transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 200', userId);

    return {
      exportedAt: new Date().toISOString(),
      product: 'HUST Nihongo',
      developer: 'Code by: Cuongdev1108',
      profile: user,
      settings,
      streakDays,
      milestones,
      vocabularyProgress: vocabProgress,
      learningHistory: history,
      rewardTransactions: rewards,
    };
  }

  public static mergeGuestProgress(
    userId: string,
    payload: { viewedVocabIds?: string[]; favoriteVocabIds?: string[] }
  ) {
    const viewed = Array.isArray(payload?.viewedVocabIds) ? payload.viewedVocabIds.slice(0, 50) : [];
    const favorites = Array.isArray(payload?.favoriteVocabIds) ? payload.favoriteVocabIds.slice(0, 50) : [];
    const todayStr = new Date().toISOString().slice(0, 10);

    let mergedCount = 0;
    db.transaction(() => {
      for (const vocabId of viewed) {
        if (typeof vocabId !== 'string') continue;
        const validVocab = db.get<{ id: string }>('SELECT id FROM vocabulary_items WHERE id = ?', vocabId);
        if (!validVocab) continue;
        const res = db.run(
          `INSERT OR IGNORE INTO vocabulary_progress (id, user_id, vocabulary_id, interval_days, repetition, ease_factor, due_date, status, correct_count)
           VALUES (?, ?, ?, 1, 1, 2.5, ?, 'learning', 1)`,
          `vp-${crypto.randomUUID()}`,
          userId,
          vocabId,
          todayStr
        );
        if (Number(res.changes) > 0) mergedCount += 1;
      }

      for (const favId of favorites) {
        if (typeof favId !== 'string') continue;
        const validVocab = db.get<{ id: string }>('SELECT id FROM vocabulary_items WHERE id = ?', favId);
        if (!validVocab) continue;
        db.run(
          `INSERT INTO vocabulary_progress (id, user_id, vocabulary_id, due_date, status, is_favorite)
           VALUES (?, ?, ?, ?, 'learning', 1)
           ON CONFLICT(user_id, vocabulary_id) DO UPDATE SET is_favorite = 1`,
          `vp-${crypto.randomUUID()}`,
          userId,
          favId,
          todayStr
        );
      }

      if (mergedCount > 0) {
        const stats = db.get<{ learned: number; mastered: number }>(
          `SELECT COUNT(CASE WHEN status != 'new' THEN 1 END) as learned,
                  COUNT(CASE WHEN status = 'mastered' THEN 1 END) as mastered
           FROM vocabulary_progress WHERE user_id = ?`,
          userId
        );
        db.run(
          "UPDATE user_profiles SET words_learned = ?, words_mastered = ?, updated_at = datetime('now') WHERE user_id = ?",
          stats?.learned || 0,
          stats?.mastered || 0,
          userId
        );
      }
    });

    return { success: true, mergedVocabCount: mergedCount };
  }
}
