import express, { type Express } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { z } from 'zod';
import { GoogleGenAI } from '@google/genai';
import authRoutes from './routes/authRoutes.ts';
import userRoutes from './routes/userRoutes.ts';
import learningRoutes from './routes/learningRoutes.ts';
import progressRoutes from './routes/progressRoutes.ts';
import streakRoutes from './routes/streakRoutes.ts';
import rewardRoutes from './routes/rewardRoutes.ts';
import gameRoutes from './routes/gameRoutes.ts';
import adminRoutes from './routes/adminRoutes.ts';
import mediaRoutes from './routes/mediaRoutes.ts';
import v2Routes from './routes/v2Routes.ts';
import v3Routes from './routes/v3Routes.ts';
import { errorHandler } from './middleware/errorHandler.ts';
import { createRateLimiter, isAllowedOrigin, optionalAuthMiddleware, type AuthRequest } from './middleware/auth.ts';
import { SpeakingCoachService } from './services/speakingCoachService.ts';
import { db } from './db/database.ts';
import { runSeeds } from './db/seeds.ts';

dotenv.config();

const aiTutorSchema = z.object({
  question: z.string().trim().min(2, 'Câu hỏi tối thiểu 2 ký tự').max(1200, 'Câu hỏi tối đa 1200 ký tự'),
  level: z.enum(['N5', 'N4', 'N3', 'N2', 'N1']).default('N5'),
  mode: z.enum(['short', 'detailed', 'breakdown', 'compare', 'examples', 'practice']).default('detailed'),
  lessonContext: z.string().max(600).optional(),
});

const MODE_LABELS: Record<string, string> = {
  short: 'Giải thích ngắn gọn, đi thẳng vào trọng tâm',
  detailed: 'Giải thích chi tiết có cấu trúc rõ ràng',
  breakdown: 'Phân tích từng thành phần (từ vựng, trợ từ, cách chia động từ/tính từ)',
  compare: 'So sánh với các cấu trúc ngữ pháp hoặc từ vựng gần nghĩa dễ nhầm',
  examples: 'Đưa 3–4 ví dụ thực tế kèm Kanji, Hiragana và dịch nghĩa tiếng Việt chuẩn xác',
  practice: 'Tạo 3 câu bài tập luyện tập phù hợp cấp độ kèm đáp án và giải thích vì sao đúng/sai',
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

export function ensureDatabaseSeeded(): void {
  const lessonCount = db.get<{ c: number }>('SELECT COUNT(*) as c FROM lessons')?.c ?? 0;
  const levelCount = db.get<{ c: number }>('SELECT COUNT(*) as c FROM jlpt_levels')?.c ?? 0;
  const vocabCount = db.get<{ c: number }>('SELECT COUNT(*) as c FROM vocabulary_items')?.c ?? 0;
  const kanjiCount = db.get<{ c: number }>('SELECT COUNT(*) as c FROM kanji_items')?.c ?? 0;
  const grammarCount = db.get<{ c: number }>('SELECT COUNT(*) as c FROM grammar_points')?.c ?? 0;
  if (levelCount < 5 || lessonCount < 300 || vocabCount < 4000 || kanjiCount < 1800 || grammarCount < 400) {
    runSeeds();
  }
}

export function createApp(options: { attachErrorHandler?: boolean; autoSeed?: boolean } = {}): Express {
  const { attachErrorHandler = true, autoSeed = true } = options;
  if (autoSeed) {
    ensureDatabaseSeeded();
  }

  const app = express();
  app.disable('x-powered-by');
  if (process.env.NODE_ENV === 'production' || process.env.TRUST_PROXY === 'true') {
    app.set('trust proxy', 1);
  }

  // Strict CORS origin allowlist (SEC-001: never reflect arbitrary origins with credentials: true)
  app.use(
    cors({
      origin: (origin, callback) => {
        if (isAllowedOrigin(origin)) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(cookieParser());

  // Body size limits: only grant elevated payload limits to specific routes,
  // and NEVER parse 55 MB payloads for unauthenticated callers (SEC-003 pre-auth DoS guard).
  app.use((req, res, next) => {
    const hasBearer = typeof req.headers.authorization === 'string' && req.headers.authorization.startsWith('Bearer ');
    const limit =
      req.path.includes('/admin/videos/upload') && hasBearer
        ? '55mb'
        : req.path.includes('/tools/ocr-extract')
          ? '8mb'
          : '512kb';
    express.json({ limit })(req, res, next);
  });

  // Defense-in-depth HTTP Security Headers (SEC-007)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), payment=(), usb=(), microphone=(self)');
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: blob: https:",
        "media-src 'self' blob: data:",
        "connect-src 'self' ws: wss: https://fonts.googleapis.com https://fonts.gstatic.com",
        "object-src 'none'",
        "base-uri 'self'",
        "frame-ancestors 'self'",
      ].join('; ')
    );
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    if (
      req.path.startsWith('/api/v1/auth') ||
      req.path.startsWith('/api/v1/users') ||
      req.path.startsWith('/api/v1/admin') ||
      req.path.startsWith('/api/v1/v2/admin')
    ) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
    }
    next();
  });

  // Global baseline API rate limiter (300 req/min per IP/user)
  app.use('/api/v1', createRateLimiter('api-global', 300, 60_000));

  // Health endpoints
  const healthHandler = (_req: express.Request, res: express.Response) => {
    res.json({
      success: true,
      ok: true,
      status: 'healthy',
      product: 'HUST Nihongo',
      slogan: 'Master Japanese. One Day at a Time.',
      version: '1.0.0',
      developer: 'Code by: Cuongdev1108',
      timestamp: new Date().toISOString(),
    });
  };
  app.get('/api/health', healthHandler);
  app.get('/api/v1/health', healthHandler);

  // Unified v1 API Routers
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', userRoutes);
  app.use('/api/v1/learning', learningRoutes);
  app.use('/api/v1/progress', progressRoutes);
  app.use('/api/v1/streak', streakRoutes);
  app.use('/api/v1/rewards', rewardRoutes);
  app.use('/api/v1/games', gameRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/media', mediaRoutes);
  app.use('/api/v1/v2', v2Routes);
  app.use('/api/v1/v3', v3Routes);

  // AI Tutor endpoint (mounted on both /api/v1/ai/tutor and /api/ai/tutor)
  const aiRateLimit = createRateLimiter('ai-tutor', 20, 60_000);
  const aiTutorHandler: express.RequestHandler = async (req, res) => {
    const parsed = aiTutorSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Dữ liệu câu hỏi không hợp lệ.',
        error: 'Dữ liệu câu hỏi không hợp lệ.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        success: false,
        message:
          'Dịch vụ AI Sensei chưa được cấu hình GEMINI_API_KEY trên máy chủ. Bạn vẫn có thể sử dụng đầy đủ toàn bộ bài học N5–N1, SRS, 18 trò chơi và đề thi thử JLPT.',
        error:
          'Dịch vụ AI Sensei chưa được cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập GEMINI_API_KEY trong tệp .env để kích hoạt trợ lý AI.',
      });
      return;
    }

    const { question, level, mode, lessonContext } = parsed.data;
    const systemInstruction = [
      'Bạn là HUST Nihongo AI Sensei — trợ lý học tiếng Nhật chuyên sâu cho người Việt Nam.',
      `Trình độ mục tiêu hiện tại của học viên: JLPT ${level}.`,
      `Chế độ trả lời bắt buộc: ${MODE_LABELS[mode]}.`,
      'Quy tắc bắt buộc:',
      '1. Luôn giải thích bằng tiếng Việt chuẩn mực, dễ hiểu.',
      '2. Viết chính xác Kanji, Hiragana (ghi furigana trong ngoặc tròn), Katakana và nghĩa tiếng Việt.',
      '3. Tuyệt đối không bịa đề thi JLPT chính thức hoặc tự cấp chứng chỉ.',
      '4. Nếu câu hỏi ngoài phạm vi học tiếng Nhật, nhẹ nhàng mời học viên quay lại chủ đề tiếng Nhật.',
    ].join('\n');

    const userPrompt = lessonContext
      ? `[Ngữ cảnh bài học HUST Nihongo]: ${lessonContext}\n\n[Câu hỏi (${level})]: ${question}`
      : `[Câu hỏi (${level})]: ${question}`;

    try {
      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        contents: userPrompt,
        config: { systemInstruction },
      });
      const answer = response.text?.trim();
      if (!answer) {
        res.status(502).json({
          success: false,
          error: 'AI Sensei chưa trả về nội dung. Vui lòng thử diễn đạt lại câu hỏi.',
        });
        return;
      }
      res.json({
        success: true,
        answer,
        level,
        mode,
        disclaimer:
          'Nội dung được tạo bởi HUST Nihongo AI Sensei để hỗ trợ tự học. Vui lòng đối chiếu giáo trình đã kiểm duyệt khi ôn thi.',
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Lỗi kết nối dịch vụ AI';
      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          success: false,
          error: 'Hệ thống AI tạm thời quá tải hạn mức. Vui lòng thử lại sau ít phút.',
        });
        return;
      }
      res.status(502).json({
        success: false,
        error: 'Không thể kết nối AI Sensei vào lúc này. Vui lòng thử lại sau.',
      });
    }
  };

  app.post('/api/v1/ai/tutor', aiRateLimit, aiTutorHandler);
  app.post('/api/ai/tutor', aiRateLimit, aiTutorHandler);

  // AI Japanese Speaking Coach — Pronunciation, Particle, Long Vowel, Sokuon & Politeness Error Detection
  const speakingEvalSchema = z.object({
    targetJp: z.string().trim().min(1, 'Thiếu câu tiếng Nhật mẫu').max(400),
    targetReading: z.string().trim().max(500).optional(),
    spokenText: z.string().trim().min(1, 'Vui lòng nói hoặc nhập câu tiếng Nhật bạn đã đọc').max(400),
    level: z.enum(['N5', 'N4', 'N3', 'N2', 'N1']).default('N5'),
    context: z.string().max(300).optional(),
  });

  const speakingRateLimit = createRateLimiter('ai-speaking', 60, 60_000);
  app.post('/api/v1/ai/speaking-evaluate', speakingRateLimit, optionalAuthMiddleware, async (req: AuthRequest, res, next) => {
    try {
      const parsed = speakingEvalSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: 'Dữ liệu luyện nói không hợp lệ.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }
      const evaluation = await SpeakingCoachService.evaluateSpeaking({
        userId: req.user?.id,
        ...parsed.data,
      });
      res.json({ success: true, evaluation });
    } catch (err) {
      next(err);
    }
  });

  // AI Japanese Interactive Roleplay Turn Evaluation & Partner Reply
  const speakingRoleplaySchema = z.object({
    scenarioId: z.string().trim().min(2).max(120),
    turnIndex: z.number().int().min(0).max(50).default(0),
    spokenText: z.string().trim().min(1, 'Vui lòng nói hoặc nhập câu trả lời tiếng Nhật').max(500),
  });

  app.post('/api/v1/ai/speaking-roleplay', speakingRateLimit, optionalAuthMiddleware, async (req: AuthRequest, res, next) => {
    try {
      const parsed = speakingRoleplaySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: 'Dữ liệu hội thoại Roleplay không hợp lệ.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }
      const reply = await SpeakingCoachService.evaluateRoleplayTurn({
        userId: req.user?.id,
        ...parsed.data,
      });
      res.json({ success: true, reply });
    } catch (err) {
      next(err);
    }
  });

  // API 404 handler for unknown /api/* endpoints
  app.use('/api', (_req, res) => {
    res.status(404).json({
      success: false,
      message: 'Endpoint API không tồn tại.',
      code: 'NOT_FOUND',
    });
  });

  if (attachErrorHandler) {
    app.use(errorHandler);
  }

  return app;
}
