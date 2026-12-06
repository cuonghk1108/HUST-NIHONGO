import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Target, CalendarClock, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { v2Api } from '../api/v2Api.ts';
import { useAuth } from '../context/AuthContext.tsx';

export const PlacementPlanPage: React.FC = () => {
  const { isAuthenticated, showToast, refreshUser } = useAuth();
  const [questions, setQuestions] = useState<Awaited<ReturnType<typeof v2Api.getPlacementQuestions>>['questions']>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [targetDate, setTargetDate] = useState('2026-07-05');
  const [targetLevel, setTargetLevel] = useState('N5');
  const [plan, setPlan] = useState<Awaited<ReturnType<typeof v2Api.getExamPlan>>['plan'] | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof v2Api.submitPlacement>>['result'] | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void v2Api.getPlacementQuestions().then((r) => setQuestions(r.questions)).catch(() => {});
    if (isAuthenticated) {
      void v2Api.getExamPlan().then((r) => {
        setPlan(r.plan);
        setTargetDate(r.plan.targetExamDate);
        setTargetLevel(r.plan.targetExamLevel);
      }).catch(() => {});
    }
  }, [isAuthenticated]);

  const handleSaveExamPlan = async () => {
    if (!isAuthenticated) {
      showToast('Đăng nhập để lưu kế hoạch đếm ngược JLPT cá nhân!', 'info');
      return;
    }
    try {
      const res = await v2Api.updateExamPlan(targetLevel, targetDate);
      setPlan(res.plan);
      showToast(`Đã cập nhật lịch đếm ngược JLPT ${targetLevel} (${res.plan.daysRemaining} ngày còn lại)!`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể lưu lịch thi', 'error');
    }
  };

  const handleSubmitPlacement = async () => {
    if (!isAuthenticated) {
      showToast('Đăng nhập để lưu kết quả xếp lớp và cá nhân hóa lộ trình!', 'info');
      return;
    }
    if (Object.keys(answers).length < questions.length) {
      showToast(`Hãy hoàn thành đủ ${questions.length} câu hỏi trước khi chấm điểm nhé!`, 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await v2Api.submitPlacement(answers, targetDate);
      setResult(res.result);
      setTargetLevel(res.result.recommendedLevel);
      showToast(`Hoàn thành kiểm tra đầu vào! Trình độ đề xuất: ${res.result.recommendedLevel}`, 'success');
      void refreshUser();
      const updatedPlan = await v2Api.getExamPlan();
      setPlan(updatedPlan.plan);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể chấm bài đầu vào', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
          Cá nhân hóa Lộ trình JLPT
        </p>
        <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
          Kiểm Tra Đầu Vào (N5 → N1) & Đếm Ngược Kỳ Thi JLPT
        </h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Đo chính xác năng lực hiện tại qua 15 câu phân tầng N5–N1 và tự động tính KPI số bài + thẻ SRS mỗi ngày theo kỳ thi mục tiêu.
        </p>
      </div>

      {/* JLPT Exam Countdown Planner Card */}
      <div className="bg-white rounded-3xl border border-red-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-hust-soft-red text-hust-primary flex items-center justify-center">
              <CalendarClock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-hust-text-primary">Lịch Đếm Ngược Kỳ Thi JLPT</h2>
              <p className="text-xs text-hust-text-secondary">
                {plan ? `Còn ${plan.daysRemaining} ngày tới kỳ thi ${plan.targetExamLevel} (${plan.targetExamDate})` : 'Chọn kỳ thi mục tiêu để tính KPI tự động mỗi ngày'}
              </p>
            </div>
          </div>

          {plan && (
            <div className="flex items-center gap-2 text-xs">
              <span className="px-3 py-1.5 rounded-xl bg-hust-light-red text-hust-primary font-extrabold">
                📚 {plan.dailyLessonKpi} bài/ngày
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 font-extrabold">
                ⚡ {plan.dailySrsKpi} thẻ SRS/ngày
              </span>
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-hust-text-secondary mb-1">Cấp độ thi mục tiêu</label>
            <select
              value={targetLevel}
              onChange={(e) => setTargetLevel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-hust-border text-sm font-bold"
            >
              {['N5', 'N4', 'N3', 'N2', 'N1'].map((lv) => (
                <option key={lv} value={lv}>JLPT {lv}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-hust-text-secondary mb-1">Ngày thi JLPT dự kiến</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-hust-border text-sm font-bold"
            />
          </div>
          <button
            type="button"
            onClick={() => void handleSaveExamPlan()}
            className="px-5 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold"
          >
            Lưu kế hoạch & Tính KPI
          </button>
        </div>
      </div>

      {/* Placement Result Banner */}
      {result && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              <div>
                <p className="text-xs font-extrabold uppercase text-emerald-700">Kết quả xếp trình độ thích ứng</p>
                <h3 className="text-2xl font-black text-hust-text-primary">
                  Đề xuất bắt đầu từ: JLPT {result.recommendedLevel}
                </h3>
                <p className="text-xs text-hust-text-secondary">
                  Đúng {result.totalCorrect}/{result.totalQuestions} câu ({result.accuracy}%) • KPI gợi ý: {result.dailyLessonKpi} bài + {result.dailySrsKpi} thẻ SRS/ngày ({result.daysRemaining} ngày tới kỳ thi).
                </p>
              </div>
            </div>
            <Link
              to={`/courses/${result.recommendedLevel}`}
              className="px-5 py-2.5 rounded-xl bg-hust-primary text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              Vào ngay lộ trình {result.recommendedLevel} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {Object.entries(result.breakdown).map(([lv, st]) => (
              <div key={lv} className="bg-white rounded-xl p-3 text-center border border-emerald-200">
                <p className="text-xs font-extrabold text-hust-primary">{lv}</p>
                <p className="text-base font-black text-hust-text-primary">{st.correct}/{st.total}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 15-Question Adaptive Ladder */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-hust-text-primary inline-flex items-center gap-1.5">
            <Target className="w-5 h-5 text-hust-primary" /> Bài Kiểm Tra Phân Tầng N5 → N1 ({Object.keys(answers).length}/{questions.length} câu)
          </h2>
        </div>

        {questions.map((q, idx) => (
          <div key={q.id} className="bg-white rounded-2xl border border-hust-border p-4 space-y-2.5 shadow-xs">
            <div className="flex items-center gap-2 text-[11px]">
              <span className="px-2 py-0.5 rounded bg-hust-primary text-white font-extrabold">{q.level}</span>
              <span className="font-bold text-hust-text-secondary">{q.skill}</span>
            </div>
            <p className="text-sm font-bold text-hust-text-primary">
              Câu {idx + 1}. {q.prompt}
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              {q.options.map((opt, oi) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                  className={`p-2.5 rounded-xl border text-xs text-left font-semibold transition-all ${
                    answers[q.id] === oi
                      ? 'bg-hust-soft-red border-hust-primary text-hust-primary font-extrabold'
                      : 'bg-white border-hust-border hover:border-hust-primary'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="flex justify-end">
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleSubmitPlacement()}
            className="px-6 py-3 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-sm font-extrabold inline-flex items-center gap-2 shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            {submitting ? 'Đang phân tích trình độ...' : 'Chấm điểm & Tạo lộ trình cá nhân'}
          </button>
        </div>
      </div>
    </div>
  );
};
