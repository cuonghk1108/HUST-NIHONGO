import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, Trophy, Sparkles, X } from 'lucide-react';
import { useStreak } from '../../context/StreakContext.tsx';

export const CelebrationModal: React.FC = () => {
  const { celebration, closeCelebration } = useStreak();

  if (!celebration.isOpen) return null;

  const ms = celebration.milestone;
  const msXp = ms?.xpReward ?? ms?.xp_reward ?? 0;
  const msCoins = ms?.coinReward ?? ms?.coin_reward ?? 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center shadow-2xl border border-hust-border animate-fade-in relative">
        <button
          type="button"
          onClick={closeCelebration}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-hust-bg-secondary text-hust-text-secondary"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-20 h-20 rounded-3xl mx-auto mb-4 bg-gradient-to-br from-[#FFF5F6] to-[#FCEBED] border border-red-200 flex items-center justify-center">
          {ms ? (
            <Trophy className="w-10 h-10 text-amber-500" />
          ) : (
            <Flame className="w-10 h-10 text-hust-primary fill-orange-400 animate-flame" />
          )}
        </div>

        <p className="text-xs font-extrabold uppercase tracking-wider text-hust-primary">
          {ms ? 'Chạm cột mốc thưởng Streak!' : 'Thắp sáng chuỗi ngày học!'}
        </p>

        <h3 className="text-3xl font-extrabold text-hust-text-primary mt-1">
          {celebration.streakDays} Ngày Liên Tiếp
        </h3>

        {celebration.earnedXp ? (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mt-2">
            <Sparkles className="w-3.5 h-3.5" /> +{celebration.earnedXp} XP từ bài học
          </div>
        ) : null}

        {ms ? (
          <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-left">
            <p className="text-xs font-bold text-amber-800 uppercase">Phần thưởng mới mở khóa</p>
            <p className="text-base font-extrabold text-hust-text-primary mt-0.5">{ms.title}</p>
            <p className="text-xs text-hust-text-secondary mt-1">
              Nhận ngay <strong>+{msXp} XP</strong>
              {msCoins > 0 ? (
                <>
                  {' '}
                  và <strong>+{msCoins} Coin</strong>
                </>
              ) : null}{' '}
              trong mục Phần thưởng!
            </p>
          </div>
        ) : (
          <p className="text-sm text-hust-text-secondary mt-3">
            Mỗi ngày một bước – Chinh phục tiếng Nhật từ N5 đến N1. Hãy giữ vững phong độ vào ngày mai nhé!
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5 mt-6">
          {ms && (
            <Link
              to="/rewards"
              onClick={closeCelebration}
              className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold transition-colors"
            >
              Đi nhận thưởng ngay
            </Link>
          )}
          <button
            type="button"
            onClick={closeCelebration}
            className="flex-1 py-2.5 px-4 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-sm font-bold transition-colors"
          >
            Tiếp tục học
          </button>
        </div>
      </div>
    </div>
  );
};
