import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const KAIWA_N5_MEDIA_DIR = path.resolve(__dirname, '..', '..', 'media', 'kaiwa-n5');
export const UPLOADED_KAIWA_MEDIA_DIR = path.resolve(__dirname, '..', '..', 'media', 'kaiwa-uploads');
const SAFE_KAIWA_FILENAME_RE = /^kaiwa-(0[1-9]|1[0-9]|2[0-5])\.mp4$/;
const SAFE_UPLOAD_FILENAME_RE = /^upload-n[1-5]-u\d{2}\.mp4$/;

export function getN5KaiwaVideoMeta(unitNumber: number): { videoUrl: string; fileSizeBytes: number } | null {
  if (!Number.isInteger(unitNumber) || unitNumber < 1 || unitNumber > 25) return null;
  const filename = `kaiwa-${String(unitNumber).padStart(2, '0')}.mp4`;
  const fullPath = path.join(KAIWA_N5_MEDIA_DIR, filename);
  if (!fs.existsSync(fullPath)) return null;
  const stat = fs.statSync(fullPath);
  return {
    videoUrl: `/api/v1/media/kaiwa-n5/${filename}`,
    fileSizeBytes: stat.size,
  };
}

const router = Router();

/**
 * Stream N5 Kaiwa MP4 videos with proper HTTP 206 Partial Content Range support
 * for instant seeking and smooth playback on Web & Mobile browsers.
 */
router.get('/kaiwa-n5/:filename', (req, res) => {
  const filename = String(req.params.filename || '');
  if (!SAFE_KAIWA_FILENAME_RE.test(filename)) {
    res.status(404).json({ success: false, message: 'Không tìm thấy tệp video Kaiwa.' });
    return;
  }

  const filePath = path.join(KAIWA_N5_MEDIA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ success: false, message: 'Video Kaiwa chưa sẵn sàng trên máy chủ.' });
    return;
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  res.setHeader('Content-Type', 'video/mp4');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'public, max-age=86400');

  if (range) {
    const match = range.match(/^bytes=(\d*)-(\d*)$/);
    if (!match) {
      res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
      return;
    }

    const start = match[1] ? Number.parseInt(match[1], 10) : 0;
    // Cap default open-ended chunk to 2 MB so scrubbing feels instant
    const requestedEnd = match[2] ? Number.parseInt(match[2], 10) : Math.min(start + 2 * 1024 * 1024 - 1, fileSize - 1);
    const end = Math.min(requestedEnd, fileSize - 1);

    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= fileSize) {
      res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
      return;
    }

    const chunkSize = end - start + 1;
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
    res.setHeader('Content-Length', String(chunkSize));

    const stream = fs.createReadStream(filePath, { start, end });
    stream.on('error', () => {
      if (!res.headersSent) res.status(500).end();
    });
    stream.pipe(res);
    return;
  }

  res.status(200);
  res.setHeader('Content-Length', String(fileSize));
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) res.status(500).end();
  });
  stream.pipe(res);
});

/** Stream Admin-uploaded Kaiwa videos (N5-N1) with HTTP 206 Partial Content Range support */
router.get('/uploads/:filename', (req, res) => {
  const filename = String(req.params.filename || '');
  if (!SAFE_UPLOAD_FILENAME_RE.test(filename)) {
    res.status(404).json({ success: false, message: 'Không tìm thấy video tải lên.' });
    return;
  }
  const filePath = path.resolve(UPLOADED_KAIWA_MEDIA_DIR, filename);
  if (!filePath.startsWith(path.resolve(UPLOADED_KAIWA_MEDIA_DIR) + path.sep) || !fs.existsSync(filePath)) {
    res.status(404).json({ success: false, message: 'Video chưa tồn tại trên máy chủ.' });
    return;
  }
  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;
  res.setHeader('Content-Type', 'video/mp4');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'public, max-age=3600');

  if (range) {
    const match = range.match(/^bytes=(\d*)-(\d*)$/);
    if (!match) {
      res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
      return;
    }
    const start = match[1] ? Number.parseInt(match[1], 10) : 0;
    const end = Math.min(match[2] ? Number.parseInt(match[2], 10) : Math.min(start + 2 * 1024 * 1024 - 1, fileSize - 1), fileSize - 1);
    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= fileSize) {
      res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
      return;
    }
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
    res.setHeader('Content-Length', String(end - start + 1));
    const stream = fs.createReadStream(filePath, { start, end });
    stream.on('error', () => {
      if (!res.headersSent) res.status(500).end();
    });
    stream.pipe(res);
    return;
  }

  res.status(200);
  res.setHeader('Content-Length', String(fileSize));
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) res.status(500).end();
  });
  stream.pipe(res);
});

export default router;
