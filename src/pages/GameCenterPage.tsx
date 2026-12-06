import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Gamepad2,
  Timer,
  Flame,
  Heart,
  Swords,
  Trophy,
  RotateCcw,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Sparkles,
  Bot,
  Search,
  Eye,
  Waypoints,
  Microscope,
  Lock,
} from 'lucide-react';
import { gameApi, type GameQuestionClient } from '../api/gameApi.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';
import type { GameDefinition } from '../types/index.ts';

const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'] as const;
const CATEGORIES = [
  { key: 'ALL', label: 'Tất cả (18)' },
  { key: 'vocabulary', label: 'Từ vựng' },
  { key: 'speed', label: 'Tốc độ' },
  { key: 'memory', label: 'Trí nhớ' },
  { key: 'listening', label: 'Nghe hiểu' },
  { key: 'kanji', label: 'Kanji' },
  { key: 'grammar', label: 'Ngữ pháp' },
  { key: 'challenge', label: 'Thử thách' },
  { key: 'daily', label: 'Hằng ngày' },
] as const;

interface ActiveSession {
  sessionId: string;
  game: GameDefinition;
  level: string;
  questions: GameQuestionClient[];
  timeLimitSeconds: number;
}

interface CompletedSummary {
  score: number;
  accuracy: number;
  correctCount: number;
  totalQuestions: number;
  maxStreak: number;
  xpEarned: number;
  coinsEarned: number;
  mistakes: Array<{ vocabId: string; kanji: string; hiragana: string; meaning: string }>;
  rankLabel: string;
}

interface MemoryCard {
  uid: string;
  pairId: string;
  side: 'left' | 'right';
  text: string;
  matched: boolean;
}

export const GameCenterPage: React.FC = () => {
  const { isAuthenticated, showToast, refreshUser } = useAuth();
  const [games, setGames] = useState<GameDefinition[]>([]);
  const [history, setHistory] = useState<
    Array<{
      id: string;
      game_title: string;
      level_code: string;
      score: number;
      accuracy: number;
      xp_earned: number;
      played_at: string;
    }>
  >([]);
  const [selectedLevel, setSelectedLevel] = useState<string>('N5');
  const [category, setCategory] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

  // Active Gameplay State
  const [active, setActive] = useState<ActiveSession | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [liveScore, setLiveScore] = useState(0);
  const [liveCombo, setLiveCombo] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; correctAnswer: string; explanation: string } | null>(null);
  const [summary, setSummary] = useState<CompletedSummary | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Mode-specific gameplay states
  const [hearts, setHearts] = useState(3);
  const [bossHp, setBossHp] = useState(100);
  const [playerHp, setPlayerHp] = useState(100);
  const [botScore, setBotScore] = useState(0);
  const [pickedTiles, setPickedTiles] = useState<Array<{ idx: number; text: string }>>([]);

  // Match Board state
  const [selectedLeft, setSelectedLeft] = useState<{ pairId: string; text: string } | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [shuffledRights, setShuffledRights] = useState<Array<{ pairId: string; text: string }>>([]);

  // Memory Grid state
  const [memoryCards, setMemoryCards] = useState<MemoryCard[]>([]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);

  const finishingRef = useRef(false);

  const loadLobby = async () => {
    setLoading(true);
    try {
      const res = await gameApi.getGames();
      setGames(res.games);
      if (isAuthenticated) {
        const hist = await gameApi.getUserHistory();
        setHistory(hist.history);
      }
    } catch {
      setGames([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLobby();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const finishSession = async (session: ActiveSession) => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    try {
      const durationSeconds = Math.max(3, Math.round((Date.now() - startedAtMs) / 1000));
      const res = await gameApi.completeGame(session.game.id, {
        sessionId: session.sessionId,
        durationSeconds,
        idempotencyKey: `game_complete_${session.sessionId}`,
      });
      setSummary(res);
      showToast(`Hoàn thành ${session.game.title}! +${res.xpEarned} XP, +${res.coinsEarned} Coin`, 'success');
      void refreshUser();
      if (isAuthenticated) {
        const hist = await gameApi.getUserHistory();
        setHistory(hist.history);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi tổng kết phiên chơi', 'error');
    } finally {
      finishingRef.current = false;
    }
  };

  // Global countdown timer
  useEffect(() => {
    if (!active || summary) return;
    if (secondsLeft <= 0) {
      void finishSession(active);
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, summary, secondsLeft]);

  const startGameSession = async (game: GameDefinition) => {
    if (!isAuthenticated) {
      showToast('Vui lòng đăng nhập để chơi và lưu điểm, XP, từ sai vào SRS!', 'info');
      return;
    }
    try {
      const res = await gameApi.startGame(game.id, selectedLevel);
      finishingRef.current = false;
      setActive({
        sessionId: res.sessionId,
        game: res.game,
        level: res.level,
        questions: res.questions,
        timeLimitSeconds: res.timeLimitSeconds,
      });
      setQIdx(0);
      setLiveScore(0);
      setLiveCombo(0);
      setSecondsLeft(res.timeLimitSeconds);
      setStartedAtMs(Date.now());
      setFeedback(null);
      setSummary(null);
      setHearts(3);
      setBossHp(100);
      setPlayerHp(100);
      setBotScore(0);
      setPickedTiles([]);
      setSelectedLeft(null);
      setMatchedPairIds([]);
      setFlippedUids([]);

      // Initialize Match Board / Memory Grid pairs
      const pairs = res.questions[0]?.pairs || [];
      if (pairs.length > 0) {
        setShuffledRights(
          [...pairs]
            .map((p) => ({ pairId: p.id, text: p.right }))
            .sort((a, b) => a.text.localeCompare(b.text))
        );
        const cards: MemoryCard[] = [];
        pairs.forEach((p) => {
          cards.push({ uid: `${p.id}-L`, pairId: p.id, side: 'left', text: p.left, matched: false });
          cards.push({ uid: `${p.id}-R`, pairId: p.id, side: 'right', text: p.right, matched: false });
        });
        // Shuffle memory grid deterministically enough
        for (let i = cards.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [cards[i], cards[j]] = [cards[j], cards[i]];
        }
        setMemoryCards(cards);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể bắt đầu trò chơi', 'error');
    }
  };

  const handleSubmitSingleAnswer = async (answerValue: string) => {
    if (!active || submitting || feedback) return;
    const q = active.questions[qIdx];
    if (!q) return;

    setSubmitting(true);
    try {
      const res = await gameApi.submitAnswer(active.game.id, active.sessionId, q.id, answerValue);
      setLiveScore(res.currentScore);
      setLiveCombo(res.currentStreak);
      setFeedback({
        correct: res.isCorrect,
        correctAnswer: res.correctAnswer,
        explanation: res.explanation,
      });

      // Mode-specific HUD updates
      let shouldStopEarly = false;
      if (active.game.game_type === 'survival_hearts' && !res.isCorrect) {
        const nextHearts = Math.max(0, hearts - 1);
        setHearts(nextHearts);
        if (nextHearts === 0) shouldStopEarly = true;
      }
      if (active.game.game_type === 'boss_hp') {
        const dmg = Math.ceil(100 / Math.max(1, active.questions.length));
        if (res.isCorrect) setBossHp((hp) => Math.max(0, hp - dmg));
        else setPlayerHp((hp) => Math.max(0, hp - 20));
      }
      if (active.game.game_type === 'bot_duel') {
        setBotScore((s) => s + (Math.random() > 0.3 ? 95 : 0));
      }

      if (shouldStopEarly) {
        window.setTimeout(() => void finishSession(active), 700);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi gửi đáp án', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const goNextQuestion = () => {
    if (!active) return;
    setFeedback(null);
    setPickedTiles([]);
    if (qIdx + 1 >= active.questions.length) {
      void finishSession(active);
    } else {
      setQIdx((i) => i + 1);
    }
  };

  // Match Board handler
  const handleMatchRightClick = async (rightItem: { pairId: string; text: string }) => {
    if (!active || !selectedLeft || matchedPairIds.includes(rightItem.pairId)) return;
    const combined = `${selectedLeft.text}::${rightItem.text}`;
    if (selectedLeft.pairId === rightItem.pairId) {
      try {
        const res = await gameApi.submitAnswer(active.game.id, active.sessionId, selectedLeft.pairId, combined);
        setLiveScore(res.currentScore);
        setLiveCombo(res.currentStreak);
        const nextMatched = [...matchedPairIds, selectedLeft.pairId];
        setMatchedPairIds(nextMatched);
        setSelectedLeft(null);
        const totalPairs = active.questions[0]?.pairs?.length || active.questions.length;
        if (nextMatched.length >= totalPairs) {
          void finishSession(active);
        }
      } catch {
        setSelectedLeft(null);
      }
    } else {
      showToast('Chưa khớp! Hãy thử ghép cặp khác nhé.', 'error');
      setSelectedLeft(null);
      setLiveCombo(0);
    }
  };

  // Memory Grid handler
  const handleMemoryCardClick = async (card: MemoryCard) => {
    if (!active || card.matched || flippedUids.includes(card.uid) || flippedUids.length >= 2) return;
    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);
    if (nextFlipped.length === 2) {
      const first = memoryCards.find((c) => c.uid === nextFlipped[0]);
      const second = card;
      if (first && first.pairId === second.pairId && first.side !== second.side) {
        const leftText = first.side === 'left' ? first.text : second.text;
        const rightText = first.side === 'right' ? first.text : second.text;
        try {
          const res = await gameApi.submitAnswer(
            active.game.id,
            active.sessionId,
            first.pairId,
            `${leftText}::${rightText}`
          );
          setLiveScore(res.currentScore);
          setLiveCombo(res.currentStreak);
        } catch {
          // ignore
        }
        const updated = memoryCards.map((c) => (c.pairId === first.pairId ? { ...c, matched: true } : c));
        setMemoryCards(updated);
        setFlippedUids([]);
        if (updated.every((c) => c.matched)) {
          window.setTimeout(() => void finishSession(active), 500);
        }
      } else {
        setLiveCombo(0);
        window.setTimeout(() => setFlippedUids([]), 750);
      }
    }
  };

  const filteredGames = useMemo(
    () => (category === 'ALL' ? games : games.filter((g) => g.category === category)),
    [games, category]
  );

  // ============================================================================
  // SUMMARY VIEW
  // ============================================================================
  if (active && summary) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-hust-border p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in">
        <div className="text-center">
          <div className="w-20 h-20 rounded-3xl mx-auto bg-amber-50 border border-amber-200 flex items-center justify-center mb-3">
            <Trophy className="w-10 h-10 text-amber-500" />
          </div>
          <span className="px-3 py-1 rounded-full bg-hust-soft-red text-hust-primary text-xs font-extrabold">
            Hạng {summary.rankLabel} • {active.game.title} ({active.level})
          </span>
          <h2 className="text-3xl font-extrabold text-hust-text-primary mt-2">{summary.score} điểm</h2>
          <p className="text-xs text-hust-text-secondary mt-1">
            Chấm điểm xác thực hoàn toàn trên máy chủ • Đúng {summary.correctCount}/{summary.totalQuestions} câu (
            {summary.accuracy}%)
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3.5 rounded-2xl bg-hust-bg-secondary">
            <p className="text-xl font-extrabold text-hust-primary">+{summary.xpEarned} XP</p>
            <p className="text-[11px] text-hust-text-secondary font-semibold">Kinh nghiệm</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-hust-bg-secondary">
            <p className="text-xl font-extrabold text-amber-700">+{summary.coinsEarned}</p>
            <p className="text-[11px] text-hust-text-secondary font-semibold">Coin thưởng</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-hust-bg-secondary">
            <p className="text-xl font-extrabold text-emerald-700">{summary.maxStreak}x</p>
            <p className="text-[11px] text-hust-text-secondary font-semibold">Combo cao nhất</p>
          </div>
        </div>

        {summary.mistakes.length > 0 && (
          <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200 space-y-2">
            <p className="text-xs font-extrabold text-hust-primary">
              Từ trả lời sai đã được tự động đưa vào hàng đợi Ôn tập SRS ({summary.mistakes.length} từ):
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              {summary.mistakes.map((m) => (
                <div key={m.vocabId} className="bg-white rounded-xl p-2.5 text-xs border border-red-100">
                  <span className="font-bold text-hust-text-primary">{m.kanji}</span>{' '}
                  <span className="text-hust-primary">({m.hiragana})</span> — {m.meaning}
                </div>
              ))}
            </div>
            <Link to="/review" className="inline-block text-xs font-bold text-hust-primary hover:underline pt-1">
              Đi ôn tập SRS ngay →
            </Link>
          </div>
        )}

        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={() => void startGameSession(active.game)}
            className="px-5 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> Chơi lại
          </button>
          <button
            type="button"
            onClick={() => {
              setActive(null);
              setSummary(null);
            }}
            className="px-5 py-2.5 rounded-xl border border-hust-border text-sm font-bold text-hust-text-primary hover:bg-hust-bg-secondary"
          >
            Chọn trò chơi khác
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // ACTIVE GAMEPLAY ARENA (18 Distinct Game Types)
  // ============================================================================
  if (active) {
    const q = active.questions[qIdx];
    const gt = active.game.game_type;
    const pairs = active.questions[0]?.pairs || [];

    return (
      <div className="max-w-3xl mx-auto space-y-4 animate-fade-in">
        {/* Top Game HUD */}
        <div className="bg-white rounded-2xl border border-hust-border p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActive(null)}
              className="p-2 rounded-xl border border-hust-border hover:bg-hust-bg-secondary"
              aria-label="Thoát trò chơi"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-base font-extrabold text-hust-text-primary">{active.game.title}</h2>
              <p className="text-xs text-hust-text-secondary">
                Cấp {active.level} • {active.game.rules}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-extrabold">
            <span className="px-3 py-1.5 rounded-xl bg-hust-soft-red text-hust-primary inline-flex items-center gap-1">
              <Timer className="w-4 h-4" /> {secondsLeft}s
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> {liveScore}đ
            </span>
            {liveCombo > 1 && (
              <span className="px-3 py-1.5 rounded-xl bg-orange-50 text-orange-700 inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" /> {liveCombo}x
              </span>
            )}
          </div>
        </div>

        {/* Mode-Specific Special HUD Bars */}
        {gt === 'survival_hearts' && (
          <div className="bg-white rounded-2xl border border-hust-border p-3.5 flex items-center justify-between">
            <span className="text-xs font-bold text-hust-text-secondary">Mạng sinh tồn còn lại:</span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((i) => (
                <Heart
                  key={i}
                  className={`w-5 h-5 ${i <= hearts ? 'text-hust-primary fill-hust-primary' : 'text-gray-200'}`}
                />
              ))}
            </div>
          </div>
        )}

        {gt === 'boss_hp' && (
          <div className="bg-white rounded-2xl border border-hust-border p-4 grid sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-emerald-700">HP của bạn</span>
                <span>{playerHp}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all" style={{ width: `${playerHp}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-hust-primary inline-flex items-center gap-1">
                  <Swords className="w-3.5 h-3.5" /> Boss JLPT {active.level}
                </span>
                <span>{bossHp}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden">
                <div className="h-full bg-hust-primary transition-all" style={{ width: `${bossHp}%` }} />
              </div>
            </div>
          </div>
        )}

        {gt === 'bot_duel' && (
          <div className="bg-white rounded-2xl border border-hust-border p-4 flex items-center justify-between text-sm font-extrabold">
            <span className="text-hust-primary">Bạn: {liveScore}đ</span>
            <span className="text-xs font-bold text-hust-text-secondary">VS</span>
            <span className="text-indigo-700 inline-flex items-center gap-1.5">
              <Bot className="w-4 h-4" /> HUST-Bot: {botScore}đ
            </span>
          </div>
        )}

        {/* ARENA 1: Word Match Board */}
        {gt === 'match_board' ? (
          <div className="bg-white rounded-3xl border border-hust-border p-6 shadow-xs space-y-4">
            <p className="text-xs font-bold text-hust-text-secondary text-center">
              Đã ghép {matchedPairIds.length}/{pairs.length} cặp — Chọn 1 thẻ cột trái rồi chọn nghĩa khớp ở cột phải.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2.5">
                {pairs.map((p) => {
                  const matched = matchedPairIds.includes(p.id);
                  const isSel = selectedLeft?.pairId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={matched}
                      onClick={() => setSelectedLeft({ pairId: p.id, text: p.left })}
                      className={`w-full p-3.5 rounded-xl border text-sm font-bold text-left transition-all ${
                        matched
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700 opacity-60'
                          : isSel
                          ? 'bg-hust-primary text-white border-hust-primary'
                          : 'bg-white border-hust-border hover:border-hust-primary'
                      }`}
                    >
                      {p.left}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2.5">
                {shuffledRights.map((r) => {
                  const matched = matchedPairIds.includes(r.pairId);
                  return (
                    <button
                      key={r.pairId}
                      type="button"
                      disabled={matched || !selectedLeft}
                      onClick={() => void handleMatchRightClick(r)}
                      className={`w-full p-3.5 rounded-xl border text-sm font-semibold text-left transition-all ${
                        matched
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700 opacity-60'
                          : 'bg-white border-hust-border hover:border-hust-primary disabled:opacity-60'
                      }`}
                    >
                      {r.text}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : gt === 'memory_grid' ? (
          /* ARENA 2: Memory Card Flip Grid 4x3 */
          <div className="bg-white rounded-3xl border border-hust-border p-6 shadow-xs space-y-4">
            <p className="text-xs font-bold text-hust-text-secondary text-center">
              Lật tìm 6 cặp thẻ tiếng Nhật – Nghĩa tiếng Việt trùng khớp!
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {memoryCards.map((card) => {
                const isUp = card.matched || flippedUids.includes(card.uid);
                return (
                  <button
                    key={card.uid}
                    type="button"
                    onClick={() => void handleMemoryCardClick(card)}
                    className={`h-24 rounded-2xl border-2 p-2 text-xs font-bold flex items-center justify-center text-center transition-all ${
                      card.matched
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                        : isUp
                        ? 'bg-white border-hust-primary text-hust-text-primary'
                        : 'bg-hust-primary text-white border-hust-primary hover:bg-hust-primary-hover'
                    }`}
                  >
                    {isUp ? card.text : 'HUST'}
                  </button>
                );
              })}
            </div>
          </div>
        ) : q ? (
          /* ARENA 3: Question-based Distinct Mechanics */
          <div className="bg-white rounded-3xl border border-hust-border p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between text-xs text-hust-text-secondary">
              <span className="font-bold">
                Câu {qIdx + 1} / {active.questions.length}
              </span>
              <div className="w-32 h-2 rounded-full bg-hust-bg-secondary overflow-hidden">
                <div
                  className="h-full bg-hust-primary transition-all"
                  style={{ width: `${Math.round(((qIdx + 1) / active.questions.length) * 100)}%` }}
                />
              </div>
            </div>

            {/* Prompt Area customized per mode */}
            <div className="text-center space-y-2 py-2">
              {gt === 'visual_context' && q.imageIcon && (
                <div className="text-6xl mb-2">{q.imageIcon}</div>
              )}
              {gt === 'shiritori_chain' && q.clue && (
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-hust-soft-red text-hust-primary text-xs font-extrabold">
                  <Waypoints className="w-4 h-4" /> Nối âm bắt đầu bằng 「{q.clue}」
                </div>
              )}
              {gt === 'grammar_case' && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                  <Microscope className="w-3.5 h-3.5" /> Hồ sơ Thám tử Ngữ pháp
                </div>
              )}
              {gt === 'typo_find' && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold">
                  <Eye className="w-3.5 h-3.5" /> Tìm lỗi chính tả Kana
                </div>
              )}
              {gt === 'matrix_hunt' && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-hust-soft-red text-hust-primary text-xs font-bold">
                  <Search className="w-3.5 h-3.5" /> Ma trận truy tìm 4×4
                </div>
              )}

              <h3 className="text-lg sm:text-xl font-extrabold text-hust-text-primary">{q.prompt}</h3>
              {q.subPrompt && <p className="text-xs font-semibold text-hust-text-secondary">{q.subPrompt}</p>}
              {q.clue && gt !== 'shiritori_chain' && (
                <p className="text-xs text-hust-primary bg-hust-light-red px-3 py-1.5 rounded-xl inline-block">
                  Gợi ý: {q.clue}
                </p>
              )}

              {q.audioText && (
                <div className="pt-2 flex justify-center gap-2">
                  <AudioSpeakerButton text={q.audioText} size="lg" label="Nghe phát âm" />
                  {gt === 'blind_audio' && (
                    <AudioSpeakerButton text={q.audioText} rate={0.7} size="md" label="Nghe chậm 0.7x" />
                  )}
                </div>
              )}
            </div>

            {/* Matrix 4x4 Grid (Word Hunt) */}
            {gt === 'matrix_hunt' && q.grid ? (
              <div className="grid grid-cols-4 gap-2.5 max-w-xs mx-auto">
                {q.grid.flat().map((char, idx) => (
                  <button
                    key={`${char}-${idx}`}
                    type="button"
                    disabled={Boolean(feedback) || submitting}
                    onClick={() => void handleSubmitSingleAnswer(char)}
                    className={`h-16 rounded-2xl border-2 text-2xl font-extrabold transition-all ${
                      feedback && char === feedback.correctAnswer
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-white border-hust-border hover:border-hust-primary hover:bg-hust-light-red'
                    }`}
                  >
                    {char}
                  </button>
                ))}
              </div>
            ) : (gt === 'tile_builder' || gt === 'sentence_reorder') && q.tiles ? (
              /* Tile Builder / Sentence Reorder */
              <div className="space-y-4">
                <div className="min-h-[60px] p-3.5 rounded-2xl border-2 border-dashed border-hust-border bg-hust-bg-secondary flex flex-wrap justify-center gap-2 items-center">
                  {pickedTiles.length === 0 ? (
                    <span className="text-xs text-hust-text-secondary">Chạm các mảnh bên dưới theo đúng thứ tự...</span>
                  ) : (
                    pickedTiles.map((pt) => (
                      <button
                        key={pt.idx}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => setPickedTiles((prev) => prev.filter((x) => x.idx !== pt.idx))}
                        className="px-3.5 py-2 rounded-xl bg-hust-primary text-white text-base font-extrabold"
                      >
                        {pt.text}
                      </button>
                    ))
                  )}
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {q.tiles.map((tile, idx) => {
                    const used = pickedTiles.some((p) => p.idx === idx);
                    return (
                      <button
                        key={`${tile}-${idx}`}
                        type="button"
                        disabled={used || Boolean(feedback)}
                        onClick={() => setPickedTiles((prev) => [...prev, { idx, text: tile }])}
                        className="px-4 py-2.5 rounded-xl border border-hust-border bg-white hover:border-hust-primary text-base font-extrabold disabled:opacity-30"
                      >
                        {tile}
                      </button>
                    );
                  })}
                </div>
                {!feedback && (
                  <div className="flex justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setPickedTiles([])}
                      className="px-4 py-2 rounded-xl border border-hust-border text-xs font-bold"
                    >
                      Xóa xếp lại
                    </button>
                    <button
                      type="button"
                      disabled={pickedTiles.length === 0 || submitting}
                      onClick={() => void handleSubmitSingleAnswer(pickedTiles.map((p) => p.text).join(''))}
                      className="px-6 py-2 rounded-xl bg-hust-primary text-white text-xs font-extrabold disabled:opacity-50"
                    >
                      Kiểm tra đáp án
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Standard 4-Option Interactive Choices */
              <div className="grid sm:grid-cols-2 gap-3">
                {(q.options || []).map((opt) => {
                  let cls = 'bg-white border-hust-border hover:border-hust-primary text-hust-text-primary';
                  if (feedback && opt === feedback.correctAnswer) {
                    cls = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-extrabold';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(feedback) || submitting}
                      onClick={() => void handleSubmitSingleAnswer(opt)}
                      className={`p-4 rounded-2xl border-2 text-sm font-bold text-left transition-all ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Instant Verified Server Feedback */}
            {feedback && (
              <div
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  feedback.correct
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                <div className="flex items-start gap-2 text-xs">
                  {feedback.correct ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  )}
                  <div>
                    <p className="font-extrabold">
                      {feedback.correct ? 'Chính xác!' : `Chưa đúng — Đáp án: ${feedback.correctAnswer}`}
                    </p>
                    <p className="mt-0.5">{feedback.explanation}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={goNextQuestion}
                  className="px-4 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold shrink-0"
                >
                  {qIdx + 1 >= active.questions.length ? 'Xem tổng kết' : 'Tiếp theo →'}
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    );
  }

  // ============================================================================
  // GAME CENTER LOBBY (All 18 Games)
  // ============================================================================
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
            Hệ thống 18 trò chơi học tiếng Nhật xác thực Server
          </p>
          <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
            Trung tâm Trò chơi ({games.length} chế độ riêng biệt)
          </h1>
          <p className="text-sm text-hust-text-secondary mt-1">
            Mỗi câu trả lời đều chấm trên máy chủ; từ trả lời sai được tự động chuyển thẳng vào hàng đợi SRS để ôn lại.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-hust-border">
          <span className="text-xs font-bold text-hust-text-secondary px-2">Cấp độ:</span>
          {LEVELS.map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setSelectedLevel(lv)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                selectedLevel === lv ? 'bg-hust-primary text-white' : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
              }`}
            >
              {lv}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCategory(c.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
              category === c.key
                ? 'bg-hust-primary border-hust-primary text-white'
                : 'bg-white border-hust-border text-hust-text-secondary hover:border-hust-primary'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {!isAuthenticated && (
        <div className="p-4 rounded-2xl bg-hust-light-red border border-red-200 flex items-center justify-between gap-3 flex-wrap text-xs">
          <span className="inline-flex items-center gap-2 font-semibold text-hust-text-primary">
            <Lock className="w-4 h-4 text-hust-primary" /> Đăng nhập tài khoản để khởi động trò chơi, cộng XP/Coin và lưu từ sai vào SRS.
          </span>
          <Link to="/login" className="px-3.5 py-1.5 rounded-lg bg-hust-primary text-white font-bold">
            Đăng nhập
          </Link>
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-white border border-hust-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGames.map((g, idx) => (
            <div
              key={g.id}
              className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs hover:border-hust-primary transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="w-10 h-10 rounded-xl bg-hust-soft-red text-hust-primary flex items-center justify-center font-extrabold text-xs">
                    #{idx + 1}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-hust-bg-secondary text-hust-text-secondary text-[10px] font-bold uppercase">
                      {g.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-extrabold">
                      +{g.default_xp_reward} XP
                    </span>
                  </div>
                </div>
                <h3 className="text-base font-extrabold text-hust-text-primary">{g.title}</h3>
                <p className="text-xs text-hust-text-secondary mt-1 leading-relaxed">{g.description}</p>
              </div>

              <div className="pt-3 border-t border-hust-border flex items-center justify-between gap-2">
                <span className="text-[10px] text-hust-text-secondary font-medium">Cấp {selectedLevel}</span>
                <button
                  type="button"
                  onClick={() => void startGameSession(g)}
                  className="px-4 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <Gamepad2 className="w-3.5 h-3.5" /> Chơi ngay
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recent Game History */}
      {isAuthenticated && history.length > 0 && (
        <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs">
          <h3 className="text-base font-extrabold text-hust-text-primary mb-3">Lịch sử chơi gần đây</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {history.slice(0, 9).map((h) => (
              <div key={h.id} className="p-3 rounded-xl bg-hust-bg-secondary text-xs flex items-center justify-between">
                <div>
                  <p className="font-bold text-hust-text-primary">
                    {h.game_title} ({h.level_code})
                  </p>
                  <p className="text-[11px] text-hust-text-secondary">
                    {h.score}đ • {Math.round(h.accuracy)}% đúng
                  </p>
                </div>
                <span className="font-extrabold text-emerald-700">+{h.xp_earned} XP</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
