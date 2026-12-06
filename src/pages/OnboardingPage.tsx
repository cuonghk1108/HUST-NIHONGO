import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Clock, GraduationCap, Target } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { authApi } from '../api/authApi.ts';
import type { JlptLevelCode } from '../types/index.ts';

const STUDY_GOALS = [
  'Thi đỗ chứng chỉ JLPT (N5 → N1)',
  'Du học hoặc làm việc tại doanh nghiệp Nhật Bản',
  'Giao tiếp tiếng Nhật trôi chảy hằng ngày',
  'Đọc tài liệu kỹ thuật & chuyên ngành bằng tiếng Nhật',
];

const TIMEZONES = [
  'Asia/Ho_Chi_Minh',
  'Asia/Tokyo',
  'Asia/Singapore',
  'Asia/Seoul',
  'UTC',
  'Europe/London',
  'America/New_York',
];

export function OnboardingPage() {
  const { user, updateUserLocal, showToast } = useAuth();
  const navigate = useNavigate();

  const [currentLevel, setCurrentLevel] = useState<JlptLevelCode>(user?.current_level || 'N5');
  const [targetLevel, setTargetLevel] = useState<JlptLevelCode>(user?.target_level || 'N3');
  const [studyGoal, setStudyGoal] = useState(user?.study_goal || STUDY_GOALS[0]);
  const [dailyMinutes, setDailyMinutes] = useState<number>(user?.daily_target_minutes || 20);
  const [examDate, setExamDate] = useState(user?.jlpt_target_date || '2026-12-06');
  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Ho_Chi_Minh');
  const [saving, setSaving] = useState(false);

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authApi.updateProfile({
        currentLevel,
        targetLevel,
        studyGoal,
        dailyTargetMinutes: dailyMinutes,
        jlptTargetDate: examDate,
        timezone,
        profileCompleted: true,
      });
      updateUserLocal(res.user);
      showToast('Hồ sơ học tập đã sẵn sàng! Chúc bạn chinh phục tiếng Nhật mỗi ngày.', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Không thể lưu thiết lập hồ sơ.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col">
      <header className="bg-white border-b border-[#E8EAED] px-4 sm:px-8 h-16 flex items-center justify-between">
        <BrandLogo to="/dashboard" />
        <span className="text-xs font-bold text-[#C8102E] bg-[#FCEBED] px-3 py-1 rounded-full">
          Thiết lập lộ trình cá nhân
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <form
          onSubmit={(e) => void handleFinish(e)}
          className="max-w-2xl w-full bg-white border border-[#E8EAED] rounded-2xl p-6 sm:p-8 shadow-hust-card space-y-6 animate-fade-in"
        >
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-[#202124]">
              Chào mừng, {user?.display_name || 'học viên HUST'}!
            </h1>
            <p className="text-sm text-[#737780]">
              Hoàn thiện hồ sơ học tập để hệ thống cá nhân hóa lộ trình N5–N1 và tính Daily Streak chuẩn theo múi giờ của bạn.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#202124] flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-[#C8102E]" />
                Trình độ hiện tại
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {(['N5', 'N4', 'N3', 'N2', 'N1'] as JlptLevelCode[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setCurrentLevel(lvl)}
                    className={`py-2 rounded-xl text-xs font-extrabold border transition-colors ${
                      currentLevel === lvl
                        ? 'bg-[#C8102E] text-white border-[#C8102E]'
                        : 'bg-[#F7F8FA] text-[#202124] border-[#E8EAED] hover:border-[#C8102E]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#202124] flex items-center gap-1.5">
                <Target className="w-4 h-4 text-[#C8102E]" />
                Trình độ mục tiêu
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {(['N5', 'N4', 'N3', 'N2', 'N1'] as JlptLevelCode[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setTargetLevel(lvl)}
                    className={`py-2 rounded-xl text-xs font-extrabold border transition-colors ${
                      targetLevel === lvl
                        ? 'bg-[#202124] text-white border-[#202124]'
                        : 'bg-[#F7F8FA] text-[#202124] border-[#E8EAED] hover:border-[#C8102E]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-[#202124]">Mục tiêu học tiếng Nhật</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {STUDY_GOALS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setStudyGoal(g)}
                  className={`p-3 rounded-xl border text-left text-xs font-medium flex items-center gap-2 transition-colors ${
                    studyGoal === g
                      ? 'border-[#C8102E] bg-[#FFF5F6] text-[#C8102E] font-bold'
                      : 'border-[#E8EAED] bg-[#F7F8FA] text-[#202124]'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      studyGoal === g ? 'text-[#C8102E]' : 'text-[#B8BDC6]'
                    }`}
                  />
                  <span>{g}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="ob-min" className="text-xs font-bold text-[#202124] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#C8102E]" />
                Thời lượng / ngày
              </label>
              <select
                id="ob-min"
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
              >
                {[10, 15, 20, 30, 45, 60, 90, 120].map((m) => (
                  <option key={m} value={m}>
                    {m} phút / ngày
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ob-date" className="text-xs font-bold text-[#202124] flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#C8102E]" />
                Ngày thi JLPT dự kiến
              </label>
              <input
                id="ob-date"
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ob-tz" className="text-xs font-bold text-[#202124]">
                Múi giờ Daily Streak
              </label>
              <select
                id="ob-tz"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 bg-[#C8102E] hover:bg-[#A80E27] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <span>{saving ? 'Đang lưu lộ trình...' : 'Hoàn tất & Vào trang học tập'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </main>
    </div>
  );
}
