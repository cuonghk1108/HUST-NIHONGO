import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Shield, Trophy, AlertTriangle, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import { useStreak } from '../../context/StreakContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

interface StreakCardProps {
  compact?: boolean;
}

export const StreakCard: React.FC<StreakCardProps> = ({ compact = false }) => {
  const { streak, useFreeze } = useStreak();
  const { isAuthenticated, isGuest } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [freezing, setFreezing] = useState(false);

  if (!isAuthenticated || isGuest || !streak) {
    return (
      <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-sm">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-hust-soft-red text-hust-primary flex items-center justify-center">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-hust-text-primary">Chuỗi ngày học Daily Streak</h3>
              <p className="text-xs text-hust-text-secondary mt-0.5">
                Đăng nhập để lưu chuỗi học thực tế, lịch Heatmap và nhận thưởng 9 cột mốc (1 → 365 ngày).
              </p>
            </div>
          </div>
          <Link
            to="/register"
            className="px-4 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-bold transition-colors"
          >
            Tạo tài khoản ngay
          </Link>
        </div>
      </div>
    );
  }

  const statusMeta: Record<
    typeof streak.todayStatus,
    { label: string; tone: string; desc: string; icon: React.ReactNode }
  > = {
    active_today: {
      label: 'Đã giữ lửa hôm nay',
      tone: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      desc: 'Tuyệt vời! Bạn đã hoàn thành bài học hợp lệ hôm nay.',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    milestone_reached: {
      label: 'Chạm cột mốc thưởng!',
      tone: 'bg-amber-50 text-amber-800 border-amber-300',
      desc: 'Chúc mừng bạn vừa chạm cột mốc Streak! Hãy vào mục Phần thưởng để nhận quà.',
      icon: <Trophy className="w-3.5 h-3.5" />,
    },
    pending_today: {
      label: 'Chờ bài học hôm nay',
      tone: 'bg-orange-50 text-orange-700 border-orange-200',
      desc: 'Hoàn thành 1 bài học hôm nay để nâng chuỗi ngày học lên +1!',
      icon: <Flame className="w-3.5 h-3.5" />,
    },
    streak_at_risk: {
      label: 'Chuỗi có nguy cơ đứt!',
      tone: 'bg-red-50 text-hust-primary border-red-200',
      desc: 'Đã quá 18:00 theo múi giờ của bạn — hoàn thành 1 bài học trước 23:59 để giữ chuỗi!',
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
    },
    streak_broken: {
      label: 'Chuỗi tạm gián đoạn',
      tone: 'bg-gray-100 text-hust-text-secondary border-hust-border',
      desc: streak.canUseFreezeYesterday
        ? `Bạn bỏ lỡ ngày ${streak.yesterdayDate} nhưng có thể dùng Streak Freeze để khôi phục!`
        : 'Đừng nản! Hoàn thành 1 bài học ngay bây giờ để khởi động lại chuỗi mới.',
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
    },
    no_streak: {
      label: 'Sẵn sàng khởi hành',
      tone: 'bg-hust-light-red text-hust-primary border-hust-soft-red',
      desc: 'Hoàn thành bài học đầu tiên (đạt ≥60% bài kiểm tra) để thắp sáng Ngày 1!',
      icon: <Sparkles className="w-3.5 h-3.5" />,
    },
  };

  const meta = statusMeta[streak.todayStatus];

  const handleConfirmFreeze = async () => {
    setFreezing(true);
    await useFreeze(streak.yesterdayDate);
    setFreezing(false);
    setConfirmOpen(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-sm relative overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4">
          <div
            className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center shrink-0 border ${
              streak.currentStreak > 0
                ? 'bg-gradient-to-br from-[#FFF5F6] to-[#FCEBED] border-red-200 text-hust-primary'
                : 'bg-hust-bg-secondary border-hust-border text-hust-text-secondary'
            }`}
          >
            <Flame
              className={`w-7 h-7 ${
                streak.currentStreak > 0 ? 'text-hust-primary fill-orange-400 animate-flame' : 'text-gray-400'
              }`}
            />
            <span className="text-[10px] font-bold uppercase tracking-wider mt-0.5">Streak</span>
          </div>

          <div>
            <div className="flex items-center flex-wrap gap-2">
              <span className="text-3xl font-extrabold text-hust-text-primary leading-none">
                {streak.currentStreak}
              </span>
              <span className="text-sm font-bold text-hust-text-secondary">ngày liên tiếp</span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${meta.tone}`}
              >
                {meta.icon}
                {meta.label}
              </span>
            </div>
            <p className="text-xs text-hust-text-secondary mt-1.5">{meta.desc}</p>
            <div className="flex items-center flex-wrap gap-4 mt-2 text-xs text-hust-text-secondary">
              <span>
                Kỷ lục: <strong className="text-hust-text-primary">{streak.longestStreak} ngày</strong>
              </span>
              <span>
                Tổng ngày học: <strong className="text-hust-text-primary">{streak.totalStudyDays} ngày</strong>
              </span>
              <span className="inline-flex items-center gap-1 text-sky-700 font-semibold">
                <Shield className="w-3.5 h-3.5" /> Freeze còn: {streak.streakFreezesLeft}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {streak.canUseFreezeYesterday && (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Shield className="w-4 h-4" /> Bảo vệ hôm qua (Freeze)
            </button>
          )}
          {streak.unclaimedMilestonesCount > 0 && (
            <Link
              to="/rewards"
              className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs font-bold inline-flex items-center gap-1.5 transition-colors animate-glow"
            >
              <Trophy className="w-4 h-4" /> Nhận {streak.unclaimedMilestonesCount} phần thưởng
            </Link>
          )}
          {!compact && (
            <Link
              to="/streak"
              className="px-3.5 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              Xem lịch Streak <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {streak.nextMilestone && (
        <div className="mt-4 pt-3.5 border-t border-hust-border">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-hust-text-primary">
              Cột mốc kế tiếp: <span className="text-hust-primary">{streak.nextMilestone.title}</span> (+
              {streak.nextMilestone.xpReward} XP)
            </span>
            <span className="font-bold text-hust-text-secondary">
              {streak.currentStreak}/{streak.nextMilestone.days} ngày ({streak.nextMilestone.progressPercentage}%)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-hust-bg-secondary overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#C8102E] to-[#E53945] transition-all duration-500"
              style={{ width: `${streak.nextMilestone.progressPercentage}%` }}
            />
          </div>
        </div>
      )}

      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-hust-border">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-hust-text-primary">Xác nhận dùng Streak Freeze</h4>
            </div>
            <p className="text-sm text-hust-text-secondary leading-relaxed">
              Dùng <strong>1 lượt Streak Freeze</strong> (còn {streak.streakFreezesLeft} lượt) để bảo vệ chuỗi{' '}
              <strong>{streak.currentStreak} ngày</strong> cho ngày bỏ lỡ <strong>{streak.yesterdayDate}</strong>?
              Lưu ý: Ngày Freeze chỉ bảo vệ chuỗi không bị reset về 0, không tính là ngày học có bài hoàn thành.
            </p>
            <div className="flex justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-hust-border text-xs font-bold text-hust-text-secondary hover:bg-hust-bg-secondary"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={freezing}
                onClick={handleConfirmFreeze}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold disabled:opacity-60"
              >
                {freezing ? 'Đang xử lý...' : 'Xác nhận Freeze'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
