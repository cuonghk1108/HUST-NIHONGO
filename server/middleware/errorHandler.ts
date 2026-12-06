import { type Request, type Response, type NextFunction } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, message: string, code = 'APP_ERROR', details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    this.name = 'AppError';
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.status).json({
      success: false,
      message: err.message,
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    res.status(400).json({
      success: false,
      message: firstIssue?.message || 'Dữ liệu đầu vào không hợp lệ.',
      code: 'VALIDATION_ERROR',
      details: err.flatten().fieldErrors,
    });
    return;
  }

  // Handle malformed JSON bodies safely without leaking internal parser details (SEC-011)
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      success: false,
      message: 'Định dạng JSON không hợp lệ.',
      code: 'INVALID_JSON',
    });
    return;
  }

  if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.too.large') {
    res.status(413).json({
      success: false,
      message: 'Dung lượng dữ liệu gửi lên vượt quá giới hạn cho phép.',
      code: 'PAYLOAD_TOO_LARGE',
    });
    return;
  }

  if (err && typeof err === 'object' && 'status' in err && 'message' in err) {
    const customErr = err as { status: number; message: string; code?: string };
    const status = Number(customErr.status) || 500;
    if (status >= 400 && status < 500) {
      res.status(status).json({
        success: false,
        message: status === 413 ? 'Dung lượng dữ liệu gửi lên vượt quá giới hạn cho phép.' : customErr.message,
        code: customErr.code || 'CLIENT_ERROR',
      });
      return;
    }
  }

  // Handle SQLite unique constraint gracefully
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('UNIQUE constraint failed')) {
    res.status(409).json({
      success: false,
      message: 'Dữ liệu đã tồn tại hoặc thao tác đã được ghi nhận trước đó.',
      code: 'CONFLICT',
    });
    return;
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error('🔥 Server Error:', err instanceof Error ? err.message : 'Unexpected server error');
  }

  res.status(500).json({
    success: false,
    message: 'Đã có lỗi xảy ra phía máy chủ. Vui lòng thử lại sau.',
    code: 'SERVER_ERROR',
  });
}
