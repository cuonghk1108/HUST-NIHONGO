import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { learningApi } from '../api/learningApi.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';
import type { VocabularyItem } from '../types/index.ts';

const LEVELS = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const;

export const SmartReviewPage: React.FC = () => {
  const { isAuthenticated, settings, showToast, refreshUser } = useAuth();
  const [level, setLevel] = useState<string>('ALL');
  const [queue, setQueue] = useState<VocabularyItem[]>([]);
  const [stats, setStats] = useState({
    dueCount: 0,
    learningCount: 0,
    reviewingCount: 0,
    masteredCount: 0,
    difficultCount: 0,
  });
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reviewedCount, setReviewedCount] = useState(0);

  const loadQueue = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await learningApi.getSRSQueue(level);
      setQueue(res.queue);
      setStats(res.stats);
      setIdx(0);
      setFlipped(false);
    } catch {
      setQueue([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, level]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const handleRate = async (rating: number) => {
    const card = queue[idx];
    if (!card) return;
    try {
      const res = await learningApi.reviewWordSRS(card.id, rating);
      setReviewedCount((c) => c + 1);
      showToast(`Hẹn ôn lại sau ${res.nextReviewDays} ngày (+${res.xpEarned} XP)`, 'success');
      void refreshUser();
      setFlipped(false);
      setIdx((i) => i + 1);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi cập nhật SRS', 'error');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-3xl border border-hust-border p-8 text-center shadow-xs space-y-3">
        <Lock className="w-10 h-10 text-hust-primary mx-auto" />
        <h2 className="text-xl font-extrabold text-hust-text-primary">Đăng nhập để dùng Ôn tập SRS SM-2</h2>
        <p className="text-sm text-hust-text-secondary">
          Thuật toán lặp lại cách quãng SM-2 đồng bộ lịch ôn từng từ theo tài khoản của bạn.
        </p>
        <Link
          to="/login"
          className="inline-block px-5 py-2.5 rounded-xl bg-hust-primary text-white text-sm font-bold"
        >
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  const current = queue[idx];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
            Thuật toán lặp lại cách quãng SM-2
          </p>
          <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">Ôn tập Thông minh (Smart Review)</h1>
          <p className="text-sm text-hust-text-secondary mt-1">
            Ưu tiên từ đến hạn và từ trả lời sai từ các trò chơi để khắc sâu trí nhớ dài hạn.
          </p>
        </div>
        <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-hust-border">
          {LEVELS.map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setLevel(lv)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                level === lv ? 'bg-hust-primary text-white' : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
              }`}
            >
              {lv === 'ALL' ? 'Tất cả' : lv}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Đến hạn ngay', value: stats.dueCount, tone: 'text-hust-primary' },
          { label: 'Đang học', value: stats.learningCount, tone: 'text-blue-700' },
          { label: 'Đang ôn', value: stats.reviewingCount, tone: 'text-amber-700' },
          { label: 'Thành thạo', value: stats.masteredCount, tone: 'text-emerald-700' },
          { label: 'Hay quên', value: stats.difficultCount, tone: 'text-red-700' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-hust-border p-3.5 text-center shadow-xs">
            <p className={`text-2xl font-extrabold ${s.tone}`}>{s.value}</p>
            <p className="text-xs text-hust-text-secondary font-semibold mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="max-w-lg mx-auto h-72 rounded-3xl bg-white border border-hust-border animate-pulse" />
      ) : !current ? (
        <div className="max-w-lg mx-auto bg-white rounded-3xl border border-hust-border p-8 text-center shadow-xs space-y-3">
          <CheckCircle2 className="w-12 h-12 text-hust-success mx-auto" />
          <h3 className="text-xl font-extrabold text-hust-text-primary">Bạn đã hoàn thành phiên ôn tập!</h3>
          <p className="text-sm text-hust-text-secondary">
            Bạn vừa ôn xong <strong>{reviewedCount}</strong> thẻ từ vựng. Hãy quay lại sau hoặc tải lô thẻ mới.
          </p>
          <button
            type="button"
            onClick={() => void loadQueue()}
            className="px-5 py-2.5 rounded-xl bg-hust-primary text-white text-sm font-bold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" /> Tải thêm thẻ ôn
          </button>
        </div>
      ) : (
        <div className="max-w-lg mx-auto space-y-4">
          <div className="flex items-center justify-between text-xs text-hust-text-secondary">
            <span>
              Thẻ {idx + 1} / {queue.length}
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-hust-primary">
              <Sparkles className="w-3.5 h-3.5" /> {current.level_code} • {current.srs_status || 'new'}
            </span>
          </div>

          <div
            onClick={() => setFlipped((f) => !f)}
            className="cursor-pointer bg-white rounded-3xl border-2 border-hust-border hover:border-hust-primary p-8 min-h-[290px] flex flex-col items-center justify-center text-center shadow-sm transition-all"
          >
            {!flipped ? (
              <>
                <span className="text-[11px] font-bold uppercase text-hust-text-secondary mb-3">
                  Nhấn vào thẻ để xem đáp án
                </span>
                <p className="text-5xl font-extrabold text-hust-text-primary">{current.kanji}</p>
                <p className="text-lg font-bold text-hust-primary mt-3">{current.hiragana}</p>
                {settings.showRomaji && (
                  <p className="text-xs text-hust-text-secondary mt-1">{current.romaji}</p>
                )}
                <div className="mt-4">
                  <AudioSpeakerButton text={current.hiragana} label="Nghe phát âm" />
                </div>
              </>
            ) : (
              <>
                <p className="text-2xl font-extrabold text-hust-text-primary">{current.vietnamese_meaning}</p>
                <p className="text-xs font-bold text-hust-primary mt-1">{current.part_of_speech}</p>
                <div className="mt-4 p-4 rounded-2xl bg-hust-bg-secondary text-xs w-full space-y-1">
                  <p className="font-bold text-hust-text-primary">{current.example_japanese}</p>
                  <p className="text-hust-text-secondary">{current.example_vietnamese}</p>
                </div>
                {current.personal_note && (
                  <p className="text-xs text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg mt-3">
                    Ghi chú: {current.personal_note}
                  </p>
                )}
              </>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[
              { rating: 1, label: 'Quên', sub: 'Ôn lại sớm', cls: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' },
              { rating: 3, label: 'Khó', sub: '1 ngày', cls: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100' },
              { rating: 4, label: 'Tốt', sub: 'Đúng nhịp', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
              { rating: 5, label: 'Rất dễ', sub: 'Giãn rộng', cls: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100' },
            ].map((b) => (
              <button
                key={b.rating}
                type="button"
                onClick={() => void handleRate(b.rating)}
                className={`py-2.5 px-2 rounded-xl border text-center transition-colors ${b.cls}`}
              >
                <p className="text-xs font-extrabold">{b.label}</p>
                <p className="text-[10px] opacity-80">{b.sub}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
