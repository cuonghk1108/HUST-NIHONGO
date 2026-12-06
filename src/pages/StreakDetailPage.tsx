import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Trophy, CheckCircle2, Clock, Shield, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useStreak } from '../context/StreakContext.tsx';
import { streakApi } from '../api/streakApi.ts';
import { StreakCard } from '../components/streak/StreakCard.tsx';
import { StreakCalendar } from '../components/streak/StreakCalendar.tsx';

interface CompletionEvent {
  id: string;
  lesson_id: string;
  lesson_title: string;
  local_date: string;
  score: number;
  study_minutes: number;
  completed_at: string;
}

export const StreakDetailPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { milestones, claimMilestone } = useStreak();
  const [events, setEvents] = useState<CompletionEvent[]>([]);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    streakApi
      .getHistory()
      .then((res) => setEvents(res.events))
      .catch(() => setEvents([]));
  }, [isAuthenticated]);

  const handleClaim = async (id: string) => {
    setClaimingId(id);
    await claimMilestone(id);
    setClaimingId(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
            Hệ thống Chuỗi ngày học xác thực máy chủ
          </p>
          <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">Daily Streak & Lịch Học</h1>
          <p className="text-sm text-hust-text-secondary mt-1">
            Streak chỉ tính khi bạn hoàn thành bài học đạt ≥60% theo múi giờ địa phương — không cộng trùng, không đếm ảo.
          </p>
        </div>
        <Link
          to="/rewards"
          className="px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-extrabold inline-flex items-center gap-1.5"
        >
          <Trophy className="w-4 h-4 text-amber-600" /> Kho Phần thưởng & 9 Mốc <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Hero Streak Card */}
      <StreakCard compact />

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Monthly Heatmap */}
        <div className="lg:col-span-7">
          {isAuthenticated ? (
            <StreakCalendar />
          ) : (
            <div className="bg-white rounded-2xl border border-hust-border p-8 text-center">
              <Flame className="w-10 h-10 text-hust-primary mx-auto mb-2" />
              <p className="font-bold text-hust-text-primary">Đăng nhập để theo dõi lịch Heatmap hằng tháng</p>
            </div>
          )}
        </div>

        {/* Milestones Quick Panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-hust-text-primary">Lộ trình 9 Cột mốc Streak</h3>
            <Link to="/rewards" className="text-xs font-bold text-hust-primary hover:underline">
              Xem tất cả
            </Link>
          </div>
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {milestones.map((ms) => (
              <div
                key={ms.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                  ms.status === 'unlocked'
                    ? 'bg-amber-50 border-amber-300'
                    : ms.status === 'claimed'
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-hust-bg-secondary/50 border-hust-border'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-hust-text-primary truncate">{ms.title}</p>
                  <p className="text-[11px] text-hust-text-secondary">
                    +{ms.xpReward} XP • +{ms.coinReward} Coin
                  </p>
                </div>
                {ms.status === 'unlocked' ? (
                  <button
                    type="button"
                    disabled={claimingId === ms.id}
                    onClick={() => void handleClaim(ms.id)}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-extrabold shrink-0"
                  >
                    {claimingId === ms.id ? '...' : 'Nhận ngay'}
                  </button>
                ) : ms.status === 'claimed' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Đã nhận
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-hust-text-secondary shrink-0">
                    {ms.milestoneDays} ngày
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 flex items-start gap-2">
            <Shield className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <span>
              <strong>Cơ chế Streak Freeze minh bạch:</strong> Bảo vệ chuỗi nếu bạn lỡ bỏ qua 1 ngày hôm qua. Ngày đóng
              băng không cộng thành ngày học hợp lệ và không tăng số ngày Streak.
            </span>
          </div>
        </div>
      </div>

      {/* Verified Lesson Completion History */}
      {isAuthenticated && (
        <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs">
          <h3 className="text-base font-extrabold text-hust-text-primary mb-3">
            Nhật ký hoàn thành bài học hợp lệ (Nguồn tính Streak)
          </h3>
          {events.length === 0 ? (
            <p className="text-xs text-hust-text-secondary py-4 text-center">
              Chưa có bài học nào được hoàn thành. Hãy hoàn thành bài học đầu tiên trong Lộ trình N5–N1 để bắt đầu chuỗi!
            </p>
          ) : (
            <div className="divide-y divide-hust-border">
              {events.map((ev) => (
                <div key={ev.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-hust-text-primary">{ev.lesson_title}</p>
                    <p className="text-hust-text-secondary mt-0.5">
                      Ngày địa phương: <strong>{ev.local_date}</strong> • Điểm kiểm tra: <strong>{ev.score}%</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-hust-text-secondary">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {ev.study_minutes} phút
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">Hợp lệ</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
