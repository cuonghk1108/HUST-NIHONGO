import { apiRequest } from './client.ts';
import type { GameDefinition } from '../types/index.ts';

export interface GameQuestionClient {
  id: string;
  vocabId?: string;
  prompt: string;
  subPrompt?: string;
  kanji?: string;
  hiragana?: string;
  romaji?: string;
  audioText?: string;
  imageIcon?: string;
  options?: string[];
  tiles?: string[];
  pairs?: Array<{ id: string; left: string; right: string }>;
  grid?: string[][];
  targetWord?: string;
  clue?: string;
  doorNumber?: number;
}

export const gameApi = {
  getGames: () => apiRequest<{ success: boolean; games: GameDefinition[] }>('/games'),

  getGameDetail: (gameId: string) =>
    apiRequest<{ success: boolean; game: GameDefinition }>(`/games/${encodeURIComponent(gameId)}`),

  startGame: (gameId: string, level: string = 'N5') =>
    apiRequest<{
      success: boolean;
      sessionId: string;
      game: GameDefinition;
      level: string;
      questions: GameQuestionClient[];
      timeLimitSeconds: number;
    }>(`/games/${encodeURIComponent(gameId)}/start`, {
      method: 'POST',
      body: JSON.stringify({ level }),
    }),

  submitAnswer: (gameId: string, sessionId: string, questionId: string, answer: string) =>
    apiRequest<{
      success: boolean;
      isCorrect: boolean;
      correctAnswer: string;
      explanation: string;
      currentScore: number;
      currentStreak: number;
    }>(`/games/${encodeURIComponent(gameId)}/answer`, {
      method: 'POST',
      body: JSON.stringify({ sessionId, questionId, answer }),
    }),

  completeGame: (
    gameId: string,
    data: { sessionId: string; durationSeconds: number; idempotencyKey: string }
  ) =>
    apiRequest<{
      success: boolean;
      idempotent?: boolean;
      score: number;
      accuracy: number;
      correctCount: number;
      totalQuestions: number;
      maxStreak: number;
      xpEarned: number;
      coinsEarned: number;
      mistakes: Array<{ vocabId: string; kanji: string; hiragana: string; meaning: string }>;
      rankLabel: string;
    }>(`/games/${encodeURIComponent(gameId)}/complete`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getUserHistory: () =>
    apiRequest<{
      success: boolean;
      history: Array<{
        id: string;
        game_id: string;
        game_title: string;
        game_code: string;
        level_code: string;
        score: number;
        max_streak: number;
        accuracy: number;
        duration_seconds: number;
        xp_earned: number;
        played_at: string;
      }>;
    }>('/games/user/history'),
};
