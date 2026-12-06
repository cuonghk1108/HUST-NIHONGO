import { Router } from 'express';
import { authMiddleware, optionalAuthMiddleware, type AuthRequest } from '../middleware/auth.ts';
import { GameService } from '../services/gameService.ts';

const router = Router();

router.get('/', optionalAuthMiddleware, (_req, res, next) => {
  try {
    const games = GameService.getGames();
    res.json({ success: true, games });
  } catch (err) {
    next(err);
  }
});

router.get('/user/history', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const history = GameService.getUserHistory(req.user!.id);
    res.json({ success: true, history });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', optionalAuthMiddleware, (req, res, next) => {
  try {
    const game = GameService.getGameDetail(String(req.params.id));
    res.json({ success: true, game });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/start', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const level = typeof req.body?.level === 'string' ? req.body.level : 'N5';
    const data = GameService.startGame(req.user!.id, String(req.params.id), level);
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/answer', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const sessionId = String(req.body?.sessionId || '');
    const questionId = String(req.body?.questionId || '');
    const answer = String(req.body?.answer ?? '');
    const result = GameService.submitAnswer(req.user!.id, String(req.params.id), sessionId, questionId, answer);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/complete', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const result = GameService.completeGame(req.user!.id, String(req.params.id), {
      sessionId: String(req.body?.sessionId || ''),
      durationSeconds: Number(req.body?.durationSeconds ?? 30),
      idempotencyKey: String(req.body?.idempotencyKey || ''),
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

export default router;
