import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardCheck,
  Clock,
  Flag,
  CheckCircle2,
  XCircle,
  Trophy,
  ArrowLeft,
  Info,
  Lock,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { learningApi } from '../api/learningApi.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';

interface MockTestSummary {
  id: string;
  level_code: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  title: string;
  description: string;
  duration_minutes: number;
  pass_score: number;
  max_score: number;
  question_count: number;
}

interface MockQuestion {
  id: string;
  section: 'vocabulary' | 'grammar' | 'reading' | 'listening';
  prompt: string;
  passage?: string;
  audioScript?: string;
  options: string[];
}

interface ActiveTest {
  id: string;
  level_code: string;
  title: string;
  duration_minutes: number;
  pass_score: number;
  max_score: number;
  questions: MockQuestion[];
}

interface EvaluationResult {
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  accuracy: number;
  estimatedScore: number;
  maxEstimatedScore: number;
  passedEstimated: boolean;
  sectionalFailed?: boolean;
  sectionalWarnings?: string[];
  jlptGroups?: Array<{ key: string; label: string; score60: number; cutoff: number }>;
  formulaNote: string;
  xpEarned: number;
  coinsEarned: number;
  durationSeconds: number;
  sections: Array<{ section: string; correct: number; total: number; accuracy: number }>;
  questionResults: Array<{
    questionId: string;
    selectedIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
    explanationVi: string;
  }>;
  recommendations: string[];
}

const SECTION_LABELS: Record<string, string> = {
  vocabulary: 'Từ vựng & Chữ Hán',
  grammar: 'Ngữ pháp',
  reading: 'Đọc hiểu',
  listening: 'Nghe hiểu',
};

export const MockTestPage: React.FC = () => {
  const { isAuthenticated, showToast, refreshUser } = useAuth();
  const [tests, setTests] = useState<MockTestSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTest, setActiveTest] = useState<ActiveTest | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  useEffect(() => {
    learningApi
      .getMockTests()
      .then((res) => setTests(res.tests))
      .catch(() => setTests([]))
      .finally(() => setLoading(false));
  }, []);

  // Persist draft answers in sessionStorage for safe page refresh
  useEffect(() => {
    if (!activeTest || evaluation) return;
    sessionStorage.setItem(`hust_mock_draft_${activeTest.id}`, JSON.stringify(answers));
  }, [activeTest, answers, evaluation]);

  useEffect(() => {
    if (!activeTest || evaluation) return;
    if (secondsLeft <= 0) {
      void handleSubmitExam();
      return;
    }
    const timer = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTest, evaluation, secondsLeft]);

  const startTest = async (testId: string) => {
    if (!isAuthenticated) {
      showToast('Vui lòng đăng nhập để làm bài thi thử và chấm điểm lưu hồ sơ!', 'info');
      return;
    }
    try {
      const res = await learningApi.getMockTestDetail(testId);
      setActiveTest(res.test);
      setCurrentIdx(0);
      setEvaluation(null);
      setFlagged({});
      setSecondsLeft(res.test.duration_minutes * 60);
      setStartedAtMs(Date.now());
      const saved = sessionStorage.getItem(`hust_mock_draft_${testId}`);
      if (saved) {
        try {
          setAnswers(JSON.parse(saved));
        } catch {
          setAnswers({});
        }
      } else {
        setAnswers({});
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể tải đề thi', 'error');
    }
  };

  const handleSubmitExam = async () => {
    if (!activeTest || submitting || evaluation) return;
    setSubmitting(true);
    try {
      const durationSeconds = Math.max(10, Math.round((Date.now() - startedAtMs) / 1000));
      const res = await learningApi.submitMockTest(activeTest.id, {
        answers,
        durationSeconds,
        idempotencyKey: `mock_${activeTest.id}_${startedAtMs}`,
      });
      sessionStorage.removeItem(`hust_mock_draft_${activeTest.id}`);
      setEvaluation(res.evaluation);
      showToast(
        `Đã chấm xong đề ${activeTest.level_code}! Điểm quy đổi: ${res.evaluation.estimatedScore}/${res.evaluation.maxEstimatedScore}`,
        'success'
      );
      void refreshUser();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể nộp bài thi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // ============================================================================
  // RESULT REPORT SCREEN
  // ============================================================================
  if (activeTest && evaluation) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="bg-white rounded-3xl border border-hust-border p-6 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${
                  evaluation.passedEstimated ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-hust-primary'
                }`}
              >
                <Trophy className="w-8 h-8" />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-hust-soft-red text-hust-primary text-xs font-extrabold">
                  {activeTest.level_code} • {evaluation.passedEstimated ? 'ĐẠT NGƯỠNG THAM KHẢO' : 'CẦN CỦNG CỐ THÊM'}
                </span>
                <h2 className="text-2xl font-extrabold text-hust-text-primary mt-1">
                  {evaluation.estimatedScore} / {evaluation.maxEstimatedScore} điểm
                </h2>
                <p className="text-xs text-hust-text-secondary">
                  Đúng {evaluation.correctCount}/{evaluation.totalQuestions} câu ({evaluation.accuracy}%) • +
                  {evaluation.xpEarned} XP • +{evaluation.coinsEarned} Coin
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTest(null);
                setEvaluation(null);
              }}
              className="px-5 py-2.5 rounded-xl bg-hust-primary text-white text-xs font-extrabold"
            >
              Quay lại danh sách đề thi
            </button>
          </div>

          <div className="p-3.5 rounded-2xl bg-hust-bg-secondary text-xs text-hust-text-secondary flex items-start gap-2">
            <Info className="w-4 h-4 text-hust-primary shrink-0 mt-0.5" />
            <span>{evaluation.formulaNote}</span>
          </div>

          {/* Điểm liệt JLPT (<19/60) Sectional Warning */}
          {evaluation.sectionalWarnings && evaluation.sectionalWarnings.length > 0 && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-300 text-xs text-red-900 space-y-1.5">
              <p className="font-extrabold flex items-center gap-1.5 text-red-700">
                <AlertTriangle className="w-4 h-4" /> Cảnh báo Điểm liệt JLPT (&lt; 19/60 điểm phần thi)
              </p>
              <ul className="list-disc pl-5 space-y-0.5">
                {evaluation.sectionalWarnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Skill Radar Chart + JLPT 3-Group Scores (/60) */}
          <div className="grid lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5 h-60 bg-hust-bg-secondary/50 rounded-2xl p-2 border border-hust-border">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart
                  data={evaluation.sections.map((s) => ({
                    skill: SECTION_LABELS[s.section] || s.section,
                    accuracy: s.accuracy,
                  }))}
                >
                  <PolarGrid stroke="#E8EAED" />
                  <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: '#202124', fontWeight: 700 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar name="Độ chính xác (%)" dataKey="accuracy" stroke="#C8102E" fill="#C8102E" fillOpacity={0.25} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="lg:col-span-7 space-y-3">
              {evaluation.jlptGroups && (
                <div className="grid sm:grid-cols-3 gap-2.5">
                  {evaluation.jlptGroups.map((g) => (
                    <div
                      key={g.key}
                      className={`p-3 rounded-2xl border text-xs ${
                        g.score60 < g.cutoff ? 'bg-red-50 border-red-300' : 'bg-emerald-50/50 border-emerald-200'
                      }`}
                    >
                      <p className="font-bold text-hust-text-secondary line-clamp-1">{g.label}</p>
                      <p className={`text-lg font-black mt-0.5 ${g.score60 < g.cutoff ? 'text-red-700' : 'text-emerald-700'}`}>
                        {g.score60} / 60
                      </p>
                      <p className="text-[10px] font-bold">
                        {g.score60 < g.cutoff ? '⚠️ Dưới điểm liệt 19' : '✓ Đạt ngưỡng ≥ 19'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-2.5">
                {evaluation.sections.map((sec) => (
                  <div key={sec.section} className="p-3.5 rounded-2xl border border-hust-border">
                    <p className="text-xs font-bold text-hust-text-secondary">
                      {SECTION_LABELS[sec.section] || sec.section}
                    </p>
                    <p className="text-lg font-extrabold text-hust-text-primary mt-0.5">
                      {sec.correct}/{sec.total} ({sec.accuracy}%)
                    </p>
                    <div className="w-full h-1.5 rounded-full bg-hust-bg-secondary overflow-hidden mt-1.5">
                      <div className="h-full bg-hust-primary" style={{ width: `${sec.accuracy}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            <p className="font-extrabold">Gợi ý lộ trình ôn tập tiếp theo:</p>
            <ul className="list-disc pl-4 space-y-0.5">
              {evaluation.recommendations.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Detailed Answer Review */}
        <div className="space-y-3">
          <h3 className="text-base font-extrabold text-hust-text-primary">Xem lại chi tiết đáp án từng câu</h3>
          {activeTest.questions.map((q, idx) => {
            const res = evaluation.questionResults.find((r) => r.questionId === q.id);
            return (
              <div key={q.id} className="bg-white rounded-2xl border border-hust-border p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-hust-text-primary">
                    <span className="text-hust-primary">Câu {idx + 1}.</span> {q.prompt}
                  </p>
                  {res?.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  )}
                </div>
                <div className="grid sm:grid-cols-2 gap-2 text-xs">
                  {q.options.map((opt, oi) => {
                    const isCorrect = res?.correctIndex === oi;
                    const isPicked = res?.selectedIndex === oi;
                    return (
                      <div
                        key={opt}
                        className={`px-3 py-2 rounded-xl border ${
                          isCorrect
                            ? 'bg-emerald-50 border-emerald-400 font-bold text-emerald-800'
                            : isPicked
                            ? 'bg-red-50 border-red-400 font-bold text-red-700'
                            : 'border-hust-border text-hust-text-secondary'
                        }`}
                      >
                        {opt}
                      </div>
                    );
                  })}
                </div>
                {res?.explanationVi && (
                  <p className="text-xs text-hust-text-secondary bg-hust-bg-secondary p-3 rounded-xl">
                    <strong>Giải thích:</strong> {res.explanationVi}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================================================
  // ACTIVE EXAM ROOM
  // ============================================================================
  if (activeTest) {
    const q = activeTest.questions[currentIdx];
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="space-y-5 animate-fade-in">
        <div className="bg-white rounded-2xl border border-hust-border p-4 flex flex-wrap items-center justify-between gap-3 sticky top-16 z-10 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTest(null)}
              className="p-2 rounded-xl border border-hust-border hover:bg-hust-bg-secondary"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-hust-text-primary">{activeTest.title}</h2>
              <p className="text-xs text-hust-text-secondary">
                Đã làm {answeredCount}/{activeTest.questions.length} câu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-xl bg-hust-soft-red text-hust-primary text-xs font-extrabold inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> {formatTimer(secondsLeft)}
            </span>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSubmitExam()}
              className="px-4 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold disabled:opacity-60"
            >
              {submitting ? 'Đang chấm...' : 'Nộp bài thi'}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          {/* Question Card */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-hust-border p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-hust-soft-red text-hust-primary text-xs font-extrabold">
                Câu {currentIdx + 1} • {SECTION_LABELS[q.section] || q.section}
              </span>
              <button
                type="button"
                onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                className={`px-3 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1 ${
                  flagged[q.id] ? 'bg-amber-50 border-amber-400 text-amber-800' : 'border-hust-border text-hust-text-secondary'
                }`}
              >
                <Flag className="w-3.5 h-3.5" /> {flagged[q.id] ? 'Đã gắn cờ' : 'Gắn cờ'}
              </button>
            </div>

            {q.passage && (
              <div className="p-4 rounded-2xl bg-hust-bg-secondary border border-hust-border text-sm leading-relaxed whitespace-pre-line">
                {q.passage}
              </div>
            )}

            {q.audioScript && (
              <div className="p-4 rounded-2xl bg-hust-light-red border border-red-200 flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-hust-text-primary">
                  Câu hỏi Nghe hiểu — nhấn để nghe đoạn hội thoại:
                </span>
                <AudioSpeakerButton text={q.audioScript} size="lg" label="Phát âm thanh" />
              </div>
            )}

            <h3 className="text-base font-extrabold text-hust-text-primary">{q.prompt}</h3>

            <div className="space-y-2.5">
              {q.options.map((opt, oi) => {
                const picked = answers[q.id] === oi;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                      picked
                        ? 'bg-hust-soft-red border-hust-primary text-hust-primary font-bold'
                        : 'bg-white border-hust-border hover:border-hust-primary'
                    }`}
                  >
                    <span className="font-extrabold mr-2">{String.fromCharCode(65 + oi)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-hust-border">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="px-4 py-2 rounded-xl border border-hust-border text-xs font-bold disabled:opacity-40"
              >
                ← Câu trước
              </button>
              <button
                type="button"
                disabled={currentIdx + 1 >= activeTest.questions.length}
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="px-4 py-2 rounded-xl bg-hust-primary text-white text-xs font-bold disabled:opacity-40"
              >
                Câu sau →
              </button>
            </div>
          </div>

          {/* Navigator Grid */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-hust-border p-5 shadow-xs h-fit space-y-3">
            <h4 className="text-sm font-extrabold text-hust-text-primary">Bảng điều hướng câu hỏi</h4>
            <div className="grid grid-cols-4 gap-2">
              {activeTest.questions.map((item, idx) => {
                const isDone = answers[item.id] !== undefined;
                const isFlag = flagged[item.id];
                const isCurr = idx === currentIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-10 rounded-xl border text-xs font-extrabold relative ${
                      isCurr
                        ? 'bg-hust-primary text-white border-hust-primary'
                        : isDone
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-hust-bg-secondary border-hust-border text-hust-text-secondary'
                    }`}
                  >
                    {idx + 1}
                    {isFlag && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // MOCK TEST CATALOG (N5 -> N1)
  // ============================================================================
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
          Mô phỏng kỳ thi năng lực Nhật ngữ
        </p>
        <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">Phòng thi thử JLPT N5 – N1</h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Đề thi đủ 4 phần Từ vựng, Ngữ pháp, Đọc hiểu, Nghe hiểu — đáp án lưu và chấm điểm hoàn toàn phía máy chủ.
        </p>
      </div>

      {!isAuthenticated && (
        <div className="p-4 rounded-2xl bg-hust-light-red border border-red-200 flex items-center justify-between gap-3 flex-wrap text-xs">
          <span className="inline-flex items-center gap-2 font-semibold">
            <Lock className="w-4 h-4 text-hust-primary" /> Đăng nhập để vào phòng thi thử và nhận báo cáo phân tích điểm yếu.
          </span>
          <Link to="/login" className="px-3.5 py-1.5 rounded-lg bg-hust-primary text-white font-bold">
            Đăng nhập
          </Link>
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-white border border-hust-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tests.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-hust-primary transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-1 rounded-lg bg-hust-primary text-white text-xs font-extrabold">
                    JLPT {t.level_code}
                  </span>
                  <span className="text-xs font-semibold text-hust-text-secondary">
                    ⏱ {t.duration_minutes} phút • {t.question_count} câu
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-hust-text-primary">{t.title}</h3>
                <p className="text-xs text-hust-text-secondary mt-1 leading-relaxed">{t.description}</p>
              </div>
              <div className="pt-3 border-t border-hust-border flex items-center justify-between">
                <span className="text-[11px] text-hust-text-secondary">
                  Ngưỡng đạt: <strong>{t.pass_score}/{t.max_score}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => void startTest(t.id)}
                  className="px-4 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <ClipboardCheck className="w-4 h-4" /> Bắt đầu thi
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
