import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  RotateCcw,
  Gamepad2,
  ClipboardCheck,
  Headphones,
  Clock,
  CheckCircle2,
  Sparkles,
  CalendarClock,
  Zap,
  Swords,
  Briefcase,
  Type,
  Radio,
  Compass,
  Flower2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { learningApi } from '../api/learningApi.ts';
import { v2Api } from '../api/v2Api.ts';
import { StreakCard } from '../components/streak/StreakCard.tsx';
import type { JLPTLevel, Lesson } from '../types/index.ts';

interface OverviewData {
  totalStudyMinutes: number;
  todayStudyMinutes: number;
  lessonsCompleted: number;
  totalLessonsCatalog: number;
  wordsLearned: number;
  wordsMastered: number;
  gamesPlayed: number;
  mockTestsCompleted: number;
  avgAccuracy: number;
  levelProgress: Array<{ code: string; completed: number; total: number; percent: number }>;
}

export const DashboardPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [levels, setLevels] = useState<JLPTLevel[]>([]);
  const [recommendedLesson, setRecommendedLesson] = useState<Lesson | null>(null);
  const [dueSrsCount, setDueSrsCount] = useState(0);
  const [examPlan, setExamPlan] = useState<Awaited<ReturnType<typeof v2Api.getExamPlan>>['plan'] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const currentLvl = user?.current_level || 'N5';
        const [levelsRes, lessonsRes] = await Promise.all([
          learningApi.getLevels(),
          learningApi.getAllLessons(currentLvl),
        ]);
        if (!active) return;
        setLevels(levelsRes.levels);
        const nextUnfinished =
          lessonsRes.lessons.find((l) => !l.is_completed) || lessonsRes.lessons[0] || null;
        setRecommendedLesson(nextUnfinished);

        if (isAuthenticated) {
          const [ovRes, srsRes, planRes] = await Promise.all([
            learningApi.getProgressOverview(),
            learningApi.getSRSQueue(),
            v2Api.getExamPlan().catch(() => null),
          ]);
          if (!active) return;
          setOverview(ovRes.overview);
          setDueSrsCount(srsRes.stats.dueCount);
          if (planRes?.plan) setExamPlan(planRes.plan);
        }
      } catch {
        // Keep safe defaults
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.current_level]);

  const dailyTarget = user?.daily_target_minutes || 20;
  const todayMinutes = overview?.todayStudyMinutes ?? 0;
  const dailyPercent = Math.min(100, Math.round((todayMinutes / Math.max(1, dailyTarget)) * 100));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
            Mỗi ngày một bước – Chinh phục tiếng Nhật từ N5 đến N1
          </p>
          <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
            Chào mừng trở lại, {user?.display_name || 'Học viên'}!
          </h1>
        </div>
        <Link
          to={recommendedLesson ? `/lessons/${recommendedLesson.id}` : '/courses'}
          className="px-5 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
        >
          Tiếp tục học ngay <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Daily Streak Card (Hero Priority) */}
      <StreakCard />

      {/* JLPT Countdown & Adaptive Daily KPI Banner */}
      <div className="bg-white rounded-2xl border border-red-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-hust-soft-red text-hust-primary flex items-center justify-center shrink-0">
            <CalendarClock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase text-hust-primary">
              Đếm ngược JLPT {examPlan?.targetExamLevel || user?.target_level || 'N5'} • KPI Hằng ngày
            </p>
            <p className="text-sm font-extrabold text-hust-text-primary mt-0.5">
              {examPlan
                ? `Còn ${examPlan.daysRemaining} ngày (${examPlan.targetExamDate}) — Mục tiêu: ${examPlan.dailyLessonKpi} bài + ${examPlan.dailySrsKpi} thẻ SRS/ngày`
                : 'Làm bài kiểm tra đầu vào N5–N1 để cá nhân hóa lộ trình & tính KPI theo ngày thi JLPT!'}
            </p>
          </div>
        </div>
        <Link
          to="/placement"
          className="px-4 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5"
        >
          {examPlan?.hasTakenPlacement ? 'Chỉnh lịch thi JLPT' : 'Kiểm tra đầu vào'} <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Daily Goal + Recommended Lesson + SRS Due */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Daily Goal */}
        <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase text-hust-text-secondary flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-hust-primary" /> Mục tiêu hôm nay
            </span>
            <span className="text-xs font-extrabold text-hust-primary">{dailyPercent}%</span>
          </div>
          <p className="text-2xl font-extrabold text-hust-text-primary">
            {todayMinutes}{' '}
            <span className="text-sm font-semibold text-hust-text-secondary">/ {dailyTarget} phút</span>
          </p>
          <div className="w-full h-2.5 rounded-full bg-hust-bg-secondary overflow-hidden mt-3">
            <div
              className="h-full rounded-full bg-hust-primary transition-all duration-500"
              style={{ width: `${dailyPercent}%` }}
            />
          </div>
          <p className="text-xs text-hust-text-secondary mt-2.5">
            {dailyPercent >= 100
              ? 'Xuất sắc! Bạn đã hoàn thành mục tiêu thời lượng hôm nay.'
              : `Còn ${Math.max(0, dailyTarget - todayMinutes)} phút nữa để hoàn thành mục tiêu ngày.`}
          </p>
        </div>

        {/* Recommended Lesson */}
        <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-hust-text-secondary flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-hust-primary" /> Bài học đề xuất
              </span>
              <span className="px-2 py-0.5 rounded-full bg-hust-soft-red text-hust-primary text-[11px] font-bold">
                {recommendedLesson?.level_code || user?.current_level || 'N5'}
              </span>
            </div>
            {loading ? (
              <div className="h-12 rounded-xl bg-hust-bg-secondary animate-pulse" />
            ) : recommendedLesson ? (
              <>
                <h3 className="text-sm font-extrabold text-hust-text-primary line-clamp-2">
                  {recommendedLesson.title}
                </h3>
                <p className="text-xs text-hust-text-secondary mt-1 line-clamp-1">
                  {recommendedLesson.unit_title} • +{recommendedLesson.xp_reward} XP
                </p>
              </>
            ) : (
              <p className="text-xs text-hust-text-secondary">Khám phá toàn bộ 348 bài học N5–N1.</p>
            )}
          </div>
          <Link
            to={recommendedLesson ? `/lessons/${recommendedLesson.id}` : '/courses'}
            className="mt-4 text-xs font-bold text-hust-primary inline-flex items-center gap-1 hover:underline"
          >
            Bắt đầu bài học <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* SRS Due Queue */}
        <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-hust-text-secondary flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-hust-primary" /> Ôn tập thông minh SRS
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold">
                SM-2
              </span>
            </div>
            <p className="text-2xl font-extrabold text-hust-text-primary">
              {dueSrsCount}{' '}
              <span className="text-sm font-semibold text-hust-text-secondary">từ cần ôn ngay</span>
            </p>
            <p className="text-xs text-hust-text-secondary mt-1">
              Đã tích lũy: <strong>{overview?.wordsLearned ?? user?.words_learned ?? 0}</strong> từ • Thành thạo:{' '}
              <strong>{overview?.wordsMastered ?? user?.words_mastered ?? 0}</strong> từ
            </p>
          </div>
          <Link
            to="/review"
            className="mt-4 text-xs font-bold text-hust-primary inline-flex items-center gap-1 hover:underline"
          >
            Vào phiên ôn tập SRS <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Level Progress N5 -> N1 */}
      <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-extrabold text-hust-text-primary">Tiến độ lộ trình JLPT N5 – N1</h2>
            <p className="text-xs text-hust-text-secondary">
              Đã hoàn thành {overview?.lessonsCompleted ?? 0} / {overview?.totalLessonsCatalog ?? 348} bài học trong toàn hệ thống.
            </p>
          </div>
          <Link to="/courses" className="text-xs font-bold text-hust-primary hover:underline">
            Xem tất cả bài học →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {levels.map((lv) => {
            const total = lv.actual_lessons || lv.total_units * 4;
            const done = lv.completed_lessons || 0;
            const pct = Math.min(100, Math.round((done / Math.max(1, total)) * 100));
            return (
              <Link
                key={lv.id}
                to={`/courses/${lv.code}`}
                className="p-4 rounded-2xl border border-hust-border hover:border-hust-primary hover:bg-hust-light-red/40 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-1 rounded-lg bg-hust-soft-red text-hust-primary font-extrabold text-xs">
                    {lv.code}
                  </span>
                  <span className="text-xs font-extrabold text-hust-text-primary">{pct}%</span>
                </div>
                <p className="text-xs font-bold text-hust-text-primary truncate">{lv.name}</p>
                <p className="text-[11px] text-hust-text-secondary mt-0.5">
                  {lv.actual_units} Unit • {done}/{total} bài
                </p>
                <div className="w-full h-1.5 rounded-full bg-hust-bg-secondary overflow-hidden mt-2.5">
                  <div className="h-full rounded-full bg-hust-primary" style={{ width: `${pct}%` }} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {[
          { to: '/kana', icon: <Type className="w-5 h-5" />, title: 'Bảng Kana', sub: 'Hiragana • Katakana' },
          { to: '/expressions', icon: <Radio className="w-5 h-5" />, title: 'Tượng thanh', sub: 'Thành ngữ • Nghe nhiễu' },
          { to: '/japan-life', icon: <Compass className="w-5 h-5" />, title: 'Sinh tồn & CV', sub: '履歴書 • In Phiếu A4' },
          { to: '/garden', icon: <Flower2 className="w-5 h-5" />, title: 'Vườn Sakura', sub: 'Pomodoro • Thẻ PNG' },
          { to: '/drills', icon: <Zap className="w-5 h-5" />, title: 'Chia thể & Lỗi', sub: 'Sổ lỗi SM-2' },
          { to: '/reader', icon: <BookOpen className="w-5 h-5" />, title: 'Đọc Báo', sub: 'Tra 1 chạm SRS' },
          { to: '/studio', icon: <Sparkles className="w-5 h-5" />, title: 'Studio AI', sub: 'X-Ray • OCR • Podcast' },
          { to: '/career', icon: <Briefcase className="w-5 h-5" />, title: 'Công sở Nhật', sub: 'Phỏng vấn • Kính ngữ' },
          { to: '/arena', icon: <Swords className="w-5 h-5" />, title: 'Đấu 1v1 Live', sub: 'Leagues • Clans' },
          { to: '/games', icon: <Gamepad2 className="w-5 h-5" />, title: '18 Trò chơi', sub: 'Luyện phản xạ' },
          { to: '/jlpt/mock-tests', icon: <ClipboardCheck className="w-5 h-5" />, title: 'Thi thử JLPT', sub: '10 đề + Radar' },
          { to: '/skills?tab=video', icon: <Headphones className="w-5 h-5" />, title: '25 Video N5', sub: 'A–B • Nói AI' },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="bg-white rounded-2xl border border-hust-border p-4 hover:border-hust-primary hover:shadow-sm transition-all flex flex-col items-start gap-2"
          >
            <div className="w-9 h-9 rounded-xl bg-hust-soft-red text-hust-primary flex items-center justify-center">
              {item.icon}
            </div>
            <div>
              <p className="text-sm font-bold text-hust-text-primary">{item.title}</p>
              <p className="text-[11px] text-hust-text-secondary">{item.sub}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Stat Summary */}
      {isAuthenticated && overview && (
        <div className="bg-white rounded-2xl border border-hust-border p-4 flex flex-wrap items-center justify-between gap-4 text-xs text-hust-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-hust-success" /> Tổng thời gian học:{' '}
            <strong className="text-hust-text-primary">{overview.totalStudyMinutes} phút</strong>
          </span>
          <span>
            Phiên Game đã chơi: <strong className="text-hust-text-primary">{overview.gamesPlayed}</strong>
          </span>
          <span>
            Bài thi thử JLPT: <strong className="text-hust-text-primary">{overview.mockTestsCompleted}</strong>
          </span>
          <span>
            Độ chính xác TB: <strong className="text-hust-text-primary">{overview.avgAccuracy}%</strong>
          </span>
        </div>
      )}
    </div>
  );
};
