import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Headphones,
  Info,
  Languages,
  PenTool,
  Search,
  Sparkles,
  AlertCircle,
  Trophy,
  Star,
  Layers,
  Mic,
  XCircle,
  Film,
} from 'lucide-react';
import { learningApi } from '../api/learningApi.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useStreak } from '../context/StreakContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';
import { AiSpeakingCoach } from '../components/speaking/AiSpeakingCoach.tsx';
import { KaiwaVideoPlayer } from '../components/learning/KaiwaVideoPlayer.tsx';
import { KanjiVisualIllustration } from '../components/kanji/KanjiVisualIllustration.tsx';
import type {
  CurriculumUnit,
  GrammarPoint,
  JLPTLevel,
  KanjiItem,
  Lesson,
  LessonQuizQuestion,
  VocabularyItem,
} from '../types/index.ts';

const LEVEL_CODES = ['N5', 'N4', 'N3', 'N2', 'N1'] as const;

const LESSON_TYPE_META: Record<string, { label: string; icon: React.ReactNode; badge: string }> = {
  vocabulary: { label: 'Từ vựng', icon: <Languages className="w-3.5 h-3.5" />, badge: 'bg-red-50 text-hust-primary' },
  grammar: { label: 'Ngữ pháp', icon: <FileText className="w-3.5 h-3.5" />, badge: 'bg-blue-50 text-blue-700' },
  kanji: { label: 'Kanji', icon: <PenTool className="w-3.5 h-3.5" />, badge: 'bg-amber-50 text-amber-800' },
  listening: { label: 'Hội thoại & Nghe', icon: <Headphones className="w-3.5 h-3.5" />, badge: 'bg-emerald-50 text-emerald-700' },
};

export const CurriculumPage: React.FC = () => {
  const { level: paramLevel } = useParams<{ level?: string }>();
  const navigate = useNavigate();
  const [selectedLevel, setSelectedLevel] = useState<string>((paramLevel || 'N5').toUpperCase());
  const [levels, setLevels] = useState<JLPTLevel[]>([]);
  const [units, setUnits] = useState<CurriculumUnit[]>([]);
  const [lessonsByUnit, setLessonsByUnit] = useState<Record<string, Lesson[]>>({});
  const [expandedUnitIds, setExpandedUnitIds] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (paramLevel) {
      const upper = paramLevel.toUpperCase();
      if (LEVEL_CODES.includes(upper as (typeof LEVEL_CODES)[number])) {
        setSelectedLevel(upper);
      }
    }
  }, [paramLevel]);

  useEffect(() => {
    learningApi
      .getLevels()
      .then((res) => setLevels(res.levels))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const loadLevelData = async () => {
      setLoading(true);
      try {
        const [unitsRes, lessonsRes] = await Promise.all([
          learningApi.getUnits(selectedLevel),
          learningApi.getAllLessons(selectedLevel),
        ]);
        if (!active) return;
        setUnits(unitsRes.units);
        const grouped: Record<string, Lesson[]> = {};
        for (const l of lessonsRes.lessons) {
          if (!grouped[l.unit_id]) grouped[l.unit_id] = [];
          grouped[l.unit_id].push(l);
        }
        setLessonsByUnit(grouped);
        // Auto-expand first 3 units for immediate visibility
        const initialExpand: Record<string, boolean> = {};
        unitsRes.units.slice(0, 3).forEach((u) => {
          initialExpand[u.id] = true;
        });
        setExpandedUnitIds(initialExpand);
      } catch {
        if (active) setUnits([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadLevelData();
    return () => {
      active = false;
    };
  }, [selectedLevel]);

  const activeLevelObj = levels.find((l) => l.code === selectedLevel);

  const filteredUnits = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return units;
    return units.filter(
      (u) =>
        u.title.toLowerCase().includes(q) ||
        u.topic.toLowerCase().includes(q) ||
        u.description.toLowerCase().includes(q)
    );
  }, [units, search]);

  const totalCatalogLessons = levels.reduce((acc, l) => acc + (l.actual_lessons ?? 0), 0);
  const totalCatalogUnits = levels.reduce((acc, l) => acc + (l.actual_units ?? 0), 0);

  const toggleUnit = (id: string) => {
    setExpandedUnitIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    filteredUnits.forEach((u) => {
      next[u.id] = true;
    });
    setExpandedUnitIds(next);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
            Hệ thống giáo trình chuẩn HUST Nihongo
          </p>
          <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
            Lộ trình học tiếng Nhật N5 – N1
          </h1>
          <p className="text-sm text-hust-text-secondary mt-1">
            Toàn hệ thống gồm <strong>{totalCatalogUnits || 87} Unit</strong> và{' '}
            <strong>{totalCatalogLessons || 348} bài học</strong> có từ vựng, ngữ pháp, Kanji, hội thoại và kiểm tra
            xác thực Streak.
          </p>
        </div>

        {/* Level Tabs */}
        <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-hust-border overflow-x-auto">
          {LEVEL_CODES.map((code) => {
            const lv = levels.find((x) => x.code === code);
            const active = selectedLevel === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setSelectedLevel(code);
                  navigate(`/courses/${code}`, { replace: true });
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-hust-primary text-white shadow-xs'
                    : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
                }`}
              >
                {code}{' '}
                <span className={active ? 'text-red-100' : 'text-gray-400'}>
                  ({lv?.actual_units ?? ''})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Level Overview Card */}
      {activeLevelObj && (
        <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-hust-primary text-white text-xs font-extrabold">
                  JLPT {activeLevelObj.code}
                </span>
                <h2 className="text-lg font-extrabold text-hust-text-primary">{activeLevelObj.name}</h2>
              </div>
              <p className="text-sm text-hust-text-secondary">{activeLevelObj.tagline}</p>
              <p className="text-xs text-hust-text-secondary flex items-start gap-1.5 pt-1">
                <Info className="w-3.5 h-3.5 text-hust-primary shrink-0 mt-0.5" />
                <span>{activeLevelObj.reference_note}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0 text-xs">
              <div className="px-3.5 py-2.5 rounded-xl bg-hust-bg-secondary text-center">
                <p className="font-extrabold text-base text-hust-text-primary">{activeLevelObj.actual_units}</p>
                <p className="text-hust-text-secondary">Unit</p>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl bg-hust-bg-secondary text-center">
                <p className="font-extrabold text-base text-hust-primary">
                  {activeLevelObj.completed_lessons ?? 0}/{activeLevelObj.actual_lessons}
                </p>
                <p className="text-hust-text-secondary">Bài hoàn thành</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search & Expand Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-hust-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Tìm Unit trong ${selectedLevel} (vd: Thể て, Kính ngữ, Bị động)...`}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-hust-border text-sm focus:outline-none focus:border-hust-primary"
          />
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-hust-text-secondary">
            Hiển thị <strong>{filteredUnits.length}</strong> / {units.length} Unit
          </span>
          <button
            type="button"
            onClick={expandAll}
            className="px-3 py-1.5 rounded-lg bg-white border border-hust-border hover:bg-hust-bg-secondary font-bold text-hust-text-primary"
          >
            Mở rộng tất cả
          </button>
        </div>
      </div>

      {/* Units & Lessons List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-white border border-hust-border animate-pulse" />
          ))}
        </div>
      ) : filteredUnits.length === 0 ? (
        <div className="bg-white rounded-2xl border border-hust-border p-10 text-center">
          <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-hust-text-primary">Không tìm thấy Unit phù hợp</p>
          <p className="text-xs text-hust-text-secondary mt-1">Thử từ khóa khác hoặc xóa bộ lọc tìm kiếm.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredUnits.map((unit) => {
            const unitLessons = lessonsByUnit[unit.id] || [];
            const isOpen = Boolean(expandedUnitIds[unit.id]);
            const doneCount = unit.completed_lessons ?? unitLessons.filter((l) => l.is_completed === 1).length;
            const totalCount = unitLessons.length || unit.total_lessons;
            const pct = Math.round((doneCount / Math.max(1, totalCount)) * 100);

            return (
              <div key={unit.id} className="bg-white rounded-2xl border border-hust-border overflow-hidden shadow-xs">
                <button
                  type="button"
                  onClick={() => toggleUnit(unit.id)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-hust-bg-secondary/40 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center font-extrabold text-sm shrink-0 ${
                        pct === 100
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-hust-soft-red text-hust-primary'
                      }`}
                    >
                      {pct === 100 ? <CheckCircle2 className="w-5 h-5" /> : `U${unit.unit_number}`}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center flex-wrap gap-2">
                        <h3 className="text-sm sm:text-base font-extrabold text-hust-text-primary">{unit.title}</h3>
                        <span className="px-2 py-0.5 rounded-full bg-hust-bg-secondary text-hust-text-secondary text-[10px] font-bold">
                          {unit.topic}
                        </span>
                        {unit.kaiwa_video_url && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-hust-soft-red text-hust-primary text-[10px] font-extrabold">
                            <Film className="w-3 h-3" /> Video Kaiwa
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-hust-text-secondary mt-1 line-clamp-2">{unit.description}</p>
                      <div className="flex items-center flex-wrap gap-3 mt-2 text-[11px] text-hust-text-secondary">
                        <span>{unit.vocab_count ?? 6} từ vựng</span>
                        <span>•</span>
                        <span>{unit.grammar_count ?? 2} ngữ pháp</span>
                        <span>•</span>
                        <span>{unit.kanji_count ?? 2} Kanji</span>
                        <span>•</span>
                        <span className="font-bold text-hust-primary">
                          {doneCount}/{totalCount} bài xong
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-hust-text-secondary">
                    {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-hust-border bg-hust-bg-secondary/40 p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {unitLessons.map((lesson) => {
                      const meta = LESSON_TYPE_META[lesson.lesson_type] || LESSON_TYPE_META.vocabulary;
                      const done = lesson.is_completed === 1;
                      return (
                        <Link
                          key={lesson.id}
                          to={`/lessons/${lesson.id}`}
                          className={`bg-white rounded-xl p-3.5 border transition-all flex flex-col justify-between gap-3 hover:border-hust-primary hover:shadow-xs ${
                            done ? 'border-emerald-200 bg-emerald-50/20' : 'border-hust-border'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${meta.badge}`}
                              >
                                {meta.icon}
                                {meta.label}
                              </span>
                              {done && <CheckCircle2 className="w-4 h-4 text-hust-success" />}
                            </div>
                            <p className="text-xs font-bold text-hust-text-primary line-clamp-2">{lesson.title}</p>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-hust-text-secondary pt-2 border-t border-hust-border">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {lesson.estimated_minutes} phút
                            </span>
                            <span className="font-bold text-hust-primary">+{lesson.xp_reward} XP</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// LESSON DETAIL PAGE — 5 Tabs + Backend-Verified Start & Complete + Streak
// ============================================================================
export const LessonDetailPage: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { isAuthenticated, settings, showToast, refreshUser } = useAuth();
  const { refreshStreak, refreshMilestones, triggerCelebration } = useStreak();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lesson, setLesson] = useState<
    (Lesson & {
      unit_title: string;
      unit_number: number;
      level_code: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
      source_attribution: string;
      dialogue: Array<{ speaker: string; jp: string; reading: string; vi: string }>;
      kaiwa_video_url?: string | null;
    }) | null
  >(null);
  const [vocab, setVocab] = useState<VocabularyItem[]>([]);
  const [grammar, setGrammar] = useState<GrammarPoint[]>([]);
  const [kanji, setKanji] = useState<KanjiItem[]>([]);
  const [quiz, setQuiz] = useState<LessonQuizQuestion[]>([]);

  const [activeTab, setActiveTab] = useState<'vocab' | 'grammar' | 'kanji' | 'dialogue' | 'quiz'>('vocab');
  const [vocabFilter, setVocabFilter] = useState('');
  const [vocabPosFilter, setVocabPosFilter] = useState<'ALL' | 'Danh từ' | 'Động từ' | 'Tính từ' | 'Khác'>('ALL');
  const [vocabFlashMode, setVocabFlashMode] = useState(false);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [kanjiFilter, setKanjiFilter] = useState('');
  const [grammarPicked, setGrammarPicked] = useState<Record<string, number>>({});
  const [practicingDialogueIdx, setPracticingDialogueIdx] = useState<number | null>(0);
  const [attemptId, setAttemptId] = useState<string | undefined>(undefined);
  const [startedAtMs, setStartedAtMs] = useState<number>(Date.now());
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    passed: boolean;
    score: number;
    earnedXp: number;
    earnedCoins: number;
    currentStreak?: number;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!lessonId) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      setAnswers({});
      setSubmitResult(null);
      try {
        const res = await learningApi.getLessonDetail(lessonId);
        if (!active) return;
        setLesson(res.lesson);
        setVocab(res.vocabulary);
        setGrammar(res.grammar);
        setKanji(res.kanji);
        setQuiz(res.practiceQuiz);
        setStartedAtMs(Date.now());

        // Focus initial tab matching lesson_type
        if (res.lesson.lesson_type === 'grammar') setActiveTab('grammar');
        else if (res.lesson.lesson_type === 'kanji') setActiveTab('kanji');
        else if (res.lesson.lesson_type === 'listening') setActiveTab('dialogue');
        else setActiveTab('vocab');

        if (isAuthenticated) {
          const started = await learningApi.startLesson(lessonId);
          if (active) setAttemptId(started.attemptId);
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Không thể tải bài học.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [lessonId, isAuthenticated]);

  const filteredLessonVocab = useMemo(() => {
    const q = vocabFilter.trim().toLowerCase();
    return vocab.filter((v) => {
      if (vocabPosFilter !== 'ALL') {
        const posLower = (v.part_of_speech || '').toLowerCase();
        if (vocabPosFilter === 'Danh từ' && !posLower.includes('danh từ')) return false;
        if (vocabPosFilter === 'Động từ' && !posLower.includes('động từ')) return false;
        if (vocabPosFilter === 'Tính từ' && !posLower.includes('tính từ')) return false;
        if (
          vocabPosFilter === 'Khác' &&
          (posLower.includes('danh từ') || posLower.includes('động từ') || posLower.includes('tính từ'))
        ) {
          return false;
        }
      }
      if (!q) return true;
      return (
        v.kanji.toLowerCase().includes(q) ||
        v.hiragana.toLowerCase().includes(q) ||
        v.romaji.toLowerCase().includes(q) ||
        v.vietnamese_meaning.toLowerCase().includes(q) ||
        (v.notes || '').toLowerCase().includes(q)
      );
    });
  }, [vocab, vocabFilter, vocabPosFilter]);

  const handleLessonToggleFav = async (v: VocabularyItem) => {
    if (!isAuthenticated) {
      showToast('Đăng nhập để lưu từ vựng yêu thích!', 'info');
      return;
    }
    try {
      const res = await learningApi.toggleFavorite(v.id);
      setVocab((prev) => prev.map((x) => (x.id === v.id ? { ...x, is_favorite: res.isFavorite ? 1 : 0 } : x)));
    } catch {
      // ignore
    }
  };

  const handleSubmitQuiz = async () => {
    if (!lesson) return;
    if (!isAuthenticated) {
      showToast('Vui lòng đăng nhập để ghi nhận hoàn thành bài học và tính Daily Streak!', 'info');
      return;
    }
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < quiz.length) {
      showToast(`Vui lòng trả lời đủ ${quiz.length} câu hỏi trước khi nộp bài.`, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const elapsedMinutes = Math.max(1, Math.round((Date.now() - startedAtMs) / 60000));
      const idempotencyKey = `lesson_${lesson.id}_${attemptId || Date.now()}`;
      const res = await learningApi.completeLesson(lesson.id, {
        attemptId,
        answers,
        studyMinutes: Math.max(elapsedMinutes, Math.min(lesson.estimated_minutes, 10)),
        idempotencyKey,
      });

      setSubmitResult({
        passed: Boolean(res.passed),
        score: res.score ?? 0,
        earnedXp: res.earnedXp ?? 0,
        earnedCoins: res.earnedCoins ?? 0,
        currentStreak: res.currentStreak,
        message: res.message || '',
      });

      if (res.passed) {
        showToast(res.message || 'Hoàn thành bài học thành công!', 'success');
        setLesson((prev) => (prev ? { ...prev, is_completed: 1 } : prev));
        await Promise.all([refreshUser(), refreshStreak(), refreshMilestones()]);
        if (res.isNewStreakDay || (res.unlockedMilestones && res.unlockedMilestones.length > 0)) {
          triggerCelebration(
            res.currentStreak ?? 1,
            res.unlockedMilestones?.[0],
            res.earnedXp
          );
        }
      } else {
        showToast(res.message || 'Điểm chưa đạt ngưỡng tối thiểu 60%.', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể nộp bài học.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-2xl bg-white border border-hust-border animate-pulse" />
        <div className="h-72 rounded-2xl bg-white border border-hust-border animate-pulse" />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="bg-white rounded-2xl border border-hust-border p-8 text-center">
        <AlertCircle className="w-10 h-10 text-hust-error mx-auto mb-2" />
        <p className="font-bold text-hust-text-primary">{error || 'Không tìm thấy bài học'}</p>
        <Link to="/courses" className="inline-block mt-4 px-4 py-2 rounded-xl bg-hust-primary text-white text-xs font-bold">
          Quay lại lộ trình
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs">
        <Link
          to={`/courses/${lesson.level_code}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-hust-text-secondary hover:text-hust-primary mb-3"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại lộ trình {lesson.level_code}
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center flex-wrap gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-hust-primary text-white text-xs font-extrabold">
                {lesson.level_code} • Unit {lesson.unit_number}
              </span>
              {lesson.is_completed === 1 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đã hoàn thành
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-hust-text-primary mt-1.5">{lesson.title}</h1>
            <p className="text-xs text-hust-text-secondary mt-1">{lesson.unit_title}</p>
            <p className="text-[11px] text-hust-text-secondary mt-1">{lesson.source_attribution}</p>
          </div>
          <div className="flex items-center gap-3 text-xs shrink-0">
            <span className="px-3 py-1.5 rounded-xl bg-hust-bg-secondary font-bold">
              ⏱ {lesson.estimated_minutes} phút
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 font-extrabold">
              +{lesson.xp_reward} XP
            </span>
          </div>
        </div>
      </div>

      {/* 5 Tabs */}
      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-hust-border overflow-x-auto">
        {[
          { key: 'vocab' as const, label: `Từ vựng (${vocab.length})`, icon: <Languages className="w-4 h-4" /> },
          { key: 'grammar' as const, label: `Ngữ pháp (${grammar.length})`, icon: <FileText className="w-4 h-4" /> },
          { key: 'kanji' as const, label: `Kanji (${kanji.length})`, icon: <PenTool className="w-4 h-4" /> },
          { key: 'dialogue' as const, label: `Hội thoại (${lesson.dialogue.length})`, icon: <Headphones className="w-4 h-4" /> },
          { key: 'quiz' as const, label: `Kiểm tra hoàn thành (${quiz.length})`, icon: <Sparkles className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === tab.key
                ? 'bg-hust-primary text-white shadow-xs'
                : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Vocabulary (35–120+ words per Unit with Filter, Hán Việt & Quick Flashcard) */}
      {activeTab === 'vocab' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-hust-border p-3.5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-hust-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={vocabFilter}
                onChange={(e) => {
                  setVocabFilter(e.target.value);
                  setFlashIdx(0);
                  setFlashFlipped(false);
                }}
                placeholder={`Tìm trong ${vocab.length} từ của bài (Kanji, Hiragana, nghĩa, Hán Việt)...`}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-hust-bg-secondary border border-hust-border text-xs focus:outline-none focus:border-hust-primary focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'Danh từ', 'Động từ', 'Tính từ', 'Khác'] as const).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => {
                    setVocabPosFilter(pos);
                    setFlashIdx(0);
                    setFlashFlipped(false);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                    vocabPosFilter === pos
                      ? 'bg-hust-primary text-white'
                      : 'bg-hust-bg-secondary text-hust-text-secondary hover:text-hust-text-primary'
                  }`}
                >
                  {pos === 'ALL' ? `Tất cả (${vocab.length})` : pos}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setVocabFlashMode((m) => !m);
                  setFlashIdx(0);
                  setFlashFlipped(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 border transition-colors ${
                  vocabFlashMode
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-white border-hust-border text-hust-primary hover:bg-hust-light-red'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {vocabFlashMode ? 'Xem danh sách' : 'Flashcard nhanh'}
              </button>
            </div>
          </div>

          {vocabFlashMode && filteredLessonVocab.length > 0 ? (
            (() => {
              const card = filteredLessonVocab[flashIdx % filteredLessonVocab.length];
              return (
                <div className="max-w-lg mx-auto space-y-3">
                  <div className="flex items-center justify-between text-xs text-hust-text-secondary">
                    <span>
                      Thẻ {(flashIdx % filteredLessonVocab.length) + 1} / {filteredLessonVocab.length}
                    </span>
                    <span className="font-bold text-hust-primary">{card.part_of_speech}</span>
                  </div>
                  <div
                    onClick={() => setFlashFlipped((f) => !f)}
                    className="cursor-pointer bg-white rounded-3xl border-2 border-hust-border hover:border-hust-primary p-7 min-h-[250px] flex flex-col items-center justify-center text-center shadow-sm transition-all"
                  >
                    {!flashFlipped ? (
                      <>
                        <p className="text-[11px] font-bold uppercase text-hust-text-secondary mb-2">
                          Chạm để lật nghĩa
                        </p>
                        <p className="text-4xl font-extrabold text-hust-text-primary">{card.kanji}</p>
                        <p className="text-base font-bold text-hust-primary mt-2">{card.hiragana}</p>
                        {settings.showRomaji && card.romaji && (
                          <p className="text-xs text-hust-text-secondary mt-1">{card.romaji}</p>
                        )}
                        <div className="mt-3">
                          <AudioSpeakerButton text={card.hiragana || card.kanji} label="Nghe phát âm" />
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-xl font-extrabold text-hust-text-primary">{card.vietnamese_meaning}</p>
                        {card.notes && (
                          <p className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full mt-2">
                            {card.notes}
                          </p>
                        )}
                        <div className="mt-4 p-3 rounded-xl bg-hust-bg-secondary text-xs w-full">
                          <p className="font-bold text-hust-text-primary">{card.example_japanese}</p>
                          <p className="text-hust-text-secondary mt-1">{card.example_vietnamese}</p>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="flex justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFlashFlipped(false);
                        setFlashIdx((i) => (i - 1 + filteredLessonVocab.length) % filteredLessonVocab.length);
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-white border border-hust-border text-xs font-bold"
                    >
                      ← Thẻ trước
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFlashFlipped(false);
                        setFlashIdx((i) => (i + 1) % filteredLessonVocab.length);
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-hust-primary text-white text-xs font-extrabold"
                    >
                      Thẻ tiếp theo →
                    </button>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="grid sm:grid-cols-2 gap-3.5">
              {filteredLessonVocab.map((v, idx) => (
                <div key={v.id} className="bg-white rounded-2xl border border-hust-border p-4 shadow-xs space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-[11px] font-bold text-hust-text-secondary">#{idx + 1}</span>
                        <span className="text-xl font-extrabold text-hust-text-primary">{v.kanji}</span>
                        <span className="text-sm font-semibold text-hust-primary">{v.hiragana}</span>
                        {settings.showRomaji && v.romaji && (
                          <span className="text-xs text-hust-text-secondary">({v.romaji})</span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-hust-text-primary mt-1">{v.vietnamese_meaning}</p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-hust-bg-secondary text-[10px] font-bold text-hust-text-secondary">
                          {v.part_of_speech}
                        </span>
                        {v.notes && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-[10px] font-bold text-amber-800">
                            {v.notes}
                          </span>
                        )}
                        {v.collocations && (
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[10px] font-semibold text-blue-700">
                            {v.collocations}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <AudioSpeakerButton text={v.hiragana || v.kanji} />
                      <button
                        type="button"
                        onClick={() => void handleLessonToggleFav(v)}
                        className={`p-1.5 rounded-full transition-colors ${
                          v.is_favorite === 1
                            ? 'text-amber-500 bg-amber-50'
                            : 'text-gray-400 hover:bg-hust-bg-secondary'
                        }`}
                        title="Lưu yêu thích"
                      >
                        <Star className={`w-4 h-4 ${v.is_favorite === 1 ? 'fill-amber-400' : ''}`} />
                      </button>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-hust-bg-secondary text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-hust-text-primary">{v.example_japanese}</p>
                      <AudioSpeakerButton text={v.example_japanese} size="sm" />
                    </div>
                    <p className="text-hust-text-secondary">{v.example_vietnamese}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Grammar (Full N5-N1 patterns with inline practice MCQ) */}
      {activeTab === 'grammar' && (
        <div className="space-y-4">
          {grammar.map((g, gIdx) => {
            const picked = grammarPicked[g.id];
            const ex = g.exercise;
            return (
              <div key={g.id} className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-hust-text-secondary">#{gIdx + 1}</span>
                  <span className="px-2.5 py-1 rounded-lg bg-hust-soft-red text-hust-primary text-sm font-extrabold">
                    {g.pattern}
                  </span>
                  <span className="text-sm font-bold text-hust-text-primary">— {g.meaning_vi}</span>
                </div>
                <div className="p-3 rounded-xl bg-hust-bg-secondary text-xs">
                  <span className="font-bold text-hust-text-secondary uppercase">Cấu trúc: </span>
                  <span className="font-semibold text-hust-text-primary">{g.structure}</span>
                </div>
                <p className="text-sm text-hust-text-primary leading-relaxed">{g.vietnamese_explanation}</p>
                {g.examples.map((example, i) => (
                  <div key={i} className="p-3 rounded-xl border border-hust-border flex items-start justify-between gap-3">
                    <div className="text-xs space-y-1">
                      <p className="font-bold text-hust-text-primary text-sm">{example.jp}</p>
                      <p className="text-hust-text-secondary">{example.vi}</p>
                    </div>
                    <AudioSpeakerButton text={example.jp} size="sm" />
                  </div>
                ))}
                {g.common_mistakes && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <strong>Lưu ý lỗi thường gặp:</strong> {g.common_mistakes}
                  </div>
                )}
                {g.similar_patterns && g.similar_patterns.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-bold text-hust-text-secondary">Mẫu liên quan / đối chiếu:</span>
                    {g.similar_patterns.map((sp) => (
                      <span
                        key={sp}
                        className="px-2.5 py-0.5 rounded-full bg-hust-bg-secondary border border-hust-border font-jp font-semibold text-hust-text-primary"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                )}
                {ex && ex.options.length > 0 && (
                  <div className="pt-3 border-t border-hust-border space-y-2">
                    <p className="text-[11px] font-extrabold uppercase text-hust-primary">Luyện tập nhanh mẫu này</p>
                    <p className="text-xs font-bold text-hust-text-primary">{ex.question}</p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {ex.options.map((opt, oi) => {
                        const isPicked = picked === oi;
                        const isRight = oi === ex.correctIndex;
                        let cls = 'border-hust-border bg-white hover:border-hust-primary text-hust-text-primary';
                        if (picked !== undefined && isRight) {
                          cls = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold';
                        } else if (picked !== undefined && isPicked && !isRight) {
                          cls = 'border-red-500 bg-red-50 text-red-700 font-bold';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setGrammarPicked((prev) => ({ ...prev, [g.id]: oi }))}
                            className={`px-3 py-2 rounded-xl border text-xs text-left transition-all ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {picked !== undefined && (
                      <p
                        className={`text-xs font-semibold inline-flex items-center gap-1 ${
                          picked === ex.correctIndex ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {picked === ex.correctIndex ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        {picked === ex.correctIndex
                          ? 'Chính xác!'
                          : `Đáp án đúng: "${ex.options[ex.correctIndex]}".`}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 3: Kanji (with visual illustrations, mnemonics & quick search) */}
      {activeTab === 'kanji' && (
        <div className="space-y-4">
          {lesson.level_code === 'N5' && (
            <div className="bg-gradient-to-r from-amber-50 via-white to-rose-50 rounded-2xl border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 text-xs">
                <p className="font-extrabold text-amber-900">
                  Lộ trình Kanji N5 chuẩn Sách Kanji Bài Học Tập 1 (220 chữ Hán)
                </p>
                <p className="text-hust-text-secondary">
                  Mỗi chữ Hán bên dưới đều đi kèm <strong>Hình minh họa Tượng hình / Sơ đồ Bổ chữ Hán</strong> và mẹo nhớ tiếng Việt dễ thuộc!
                </p>
              </div>
              <Link
                to="/kanji"
                className="px-3.5 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold whitespace-nowrap text-center shrink-0"
              >
                Mở Học viện Kanji N5 →
              </Link>
            </div>
          )}
          {kanji.length > 8 && (
            <div className="bg-white rounded-2xl border border-hust-border p-3.5 flex items-center justify-between gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="w-4 h-4 text-hust-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={kanjiFilter}
                  onChange={(e) => setKanjiFilter(e.target.value)}
                  placeholder={`Lọc trong ${kanji.length} chữ Kanji của Unit (Hán Việt, nghĩa, On/Kun)...`}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-hust-bg-secondary border border-hust-border text-xs focus:outline-none focus:border-hust-primary focus:bg-white"
                />
              </div>
              <span className="text-xs font-bold text-hust-text-secondary">
                Tổng <strong>{kanji.length}</strong> chữ Hán trong Unit
              </span>
            </div>
          )}
          <div className="grid md:grid-cols-2 gap-4">
            {kanji
              .filter((k) => {
                const q = kanjiFilter.trim().toLowerCase();
                if (!q) return true;
                return (
                  k.kanji.includes(q) ||
                  k.han_viet.toLowerCase().includes(q) ||
                  k.meaning_vi.toLowerCase().includes(q) ||
                  k.onyomi.toLowerCase().includes(q) ||
                  k.kunyomi.toLowerCase().includes(q)
                );
              })
              .map((k) => (
                <div key={k.id} className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3">
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-hust-light-red border border-red-200 flex items-center justify-center text-4xl font-extrabold text-hust-primary shrink-0">
                      {k.kanji}
                    </div>
                    <div className="space-y-1 text-xs flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-hust-primary text-white font-extrabold">
                          {k.han_viet}
                        </span>
                        <span className="font-bold text-sm text-hust-text-primary">{k.meaning_vi}</span>
                        {k.book_number && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                            Tập 1 • U{k.book_unit} (#{k.book_number})
                          </span>
                        )}
                      </div>
                      <p>
                        <strong>Onyomi:</strong> {k.onyomi} • <strong>Kunyomi:</strong> {k.kunyomi}
                      </p>
                      <p>
                        <strong>Bộ thủ:</strong> {k.radicals} • <strong>Số nét:</strong> {k.stroke_count}
                      </p>
                    </div>
                  </div>
                  {(k.mnemonic_vi || k.pictogram_key || (k.components && k.components.length > 0)) && (
                    <KanjiVisualIllustration
                      kanji={k.kanji}
                      hanViet={k.han_viet}
                      meaningVi={k.meaning_vi}
                      structureType={k.structure_type}
                      components={k.components}
                      visualMnemonic={k.mnemonic_vi}
                      pictogramKey={k.pictogram_key}
                      compact
                    />
                  )}
                  {k.compounds.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold uppercase text-hust-text-secondary">Từ ghép tiêu biểu</p>
                      <div className="flex flex-wrap gap-2">
                        {k.compounds.map((c, idx) => (
                          <div
                            key={idx}
                            className="px-3 py-1.5 rounded-xl bg-hust-bg-secondary text-xs flex items-center gap-2"
                          >
                            <span className="font-bold text-hust-text-primary">{c.kanji}</span>
                            <span className="text-hust-primary">{c.hiragana}</span>
                            <span className="text-hust-text-secondary">— {c.meaning}</span>
                            <AudioSpeakerButton text={c.hiragana} size="sm" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {k.example_japanese && (
                    <div className="p-3 rounded-xl border border-hust-border text-xs flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-hust-text-primary">{k.example_japanese}</p>
                        <p className="text-hust-text-secondary mt-0.5">{k.example_vietnamese}</p>
                      </div>
                      <AudioSpeakerButton text={k.example_japanese} size="sm" />
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Tab 4: Multi-turn Dialogue + N5 Video Kaiwa + Inline AI Japanese Speaking & Error Correction */}
      {activeTab === 'dialogue' && (
        <div className="space-y-4">
          {lesson.kaiwa_video_url && (
            <KaiwaVideoPlayer
              videoUrl={lesson.kaiwa_video_url}
              title={`Video Hội thoại Kaiwa — Bài ${lesson.unit_number}`}
              subtitle={lesson.unit_title}
              badgeText={`VIDEO KAIWA ${lesson.level_code} • BÀI ${lesson.unit_number}`}
              dialogue={lesson.dialogue}
              onPracticeCue={(idx) => setPracticingDialogueIdx(idx)}
            />
          )}
          <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-hust-text-primary">
                  Hội thoại ngữ cảnh Unit {lesson.unit_number} ({lesson.dialogue.length} lượt thoại)
                </h3>
                <p className="text-xs text-hust-text-secondary mt-0.5">
                  Nghe từng câu và bấm <strong>Luyện nói AI</strong> ngay tại từng dòng để AI phát hiện & sửa lỗi phát âm, trợ từ.
                </p>
              </div>
              <AudioSpeakerButton
                text={lesson.dialogue.map((d) => d.reading || d.jp).join('。')}
                label="Nghe cả đoạn"
              />
            </div>
            {lesson.dialogue.map((line, i) => {
              const isPracticing = practicingDialogueIdx === i;
              return (
                <div key={i} className="space-y-2.5">
                  <div
                    className={`p-4 rounded-2xl border flex items-start justify-between gap-3 transition-colors ${
                      isPracticing
                        ? 'bg-hust-light-red/50 border-hust-primary'
                        : 'bg-hust-bg-secondary border-transparent'
                    }`}
                  >
                    <div className="space-y-1 flex-1">
                      <span className="text-[11px] font-extrabold uppercase text-hust-primary">
                        Lượt {i + 1} • {line.speaker}
                      </span>
                      <p className="text-base font-bold text-hust-text-primary">{line.jp}</p>
                      <p className="text-xs text-hust-primary">{line.reading}</p>
                      <p className="text-xs text-hust-text-secondary">{line.vi}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <AudioSpeakerButton text={line.reading || line.jp} />
                      <button
                        type="button"
                        onClick={() => setPracticingDialogueIdx(isPracticing ? null : i)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 transition-colors ${
                          isPracticing
                            ? 'bg-hust-primary text-white'
                            : 'bg-white border border-hust-border text-hust-primary hover:border-hust-primary'
                        }`}
                      >
                        <Mic className="w-3.5 h-3.5" />
                        {isPracticing ? 'Ẩn AI' : 'Luyện nói AI'}
                      </button>
                    </div>
                  </div>
                  {isPracticing && (
                    <AiSpeakingCoach
                      compact
                      targetJp={line.jp}
                      targetReading={line.reading}
                      meaningVi={line.vi}
                      level={lesson.level_code}
                      context={lesson.unit_title}
                      onEvaluated={() => {
                        if (isAuthenticated) void refreshUser();
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 5: Completion Quiz */}
      {activeTab === 'quiz' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-hust-light-red border border-red-200 text-xs text-hust-text-primary flex items-center justify-between gap-3 flex-wrap">
            <span>
              <strong>Quy tắc xác thực hoàn thành:</strong> Trả lời đúng tối thiểu{' '}
              <strong>{lesson.min_pass_score}%</strong> câu hỏi để nhận +{lesson.xp_reward} XP và tính ngày học hợp lệ
              cho <strong>Daily Streak</strong>.
            </span>
          </div>

          {quiz.map((q, idx) => {
            const picked = answers[q.id];
            return (
              <div key={q.id} className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-hust-text-primary">
                    <span className="text-hust-primary mr-1.5">Câu {idx + 1}.</span>
                    {q.prompt}
                  </p>
                  {q.audioText && <AudioSpeakerButton text={q.audioText} size="sm" label="Nghe" />}
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt) => {
                    const isSelected = picked === opt;
                    const showResult = Boolean(submitResult);
                    const isRightOpt = opt === q.correctAnswer;
                    let btnClass = 'border-hust-border hover:border-hust-primary bg-white text-hust-text-primary';
                    if (showResult && isRightOpt) {
                      btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold';
                    } else if (showResult && isSelected && !isRightOpt) {
                      btnClass = 'border-red-500 bg-red-50 text-red-700 font-bold';
                    } else if (isSelected) {
                      btnClass = 'border-hust-primary bg-hust-soft-red text-hust-primary font-bold';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (submitResult?.passed) return;
                          setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                        }}
                        className={`text-left px-4 py-3 rounded-xl border text-sm transition-all ${btnClass}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitResult && (
                  <p className="text-xs text-hust-text-secondary bg-hust-bg-secondary p-3 rounded-xl">
                    <strong>Giải thích:</strong> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}

          {submitResult && (
            <div
              className={`p-5 rounded-2xl border ${
                submitResult.passed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <div className="flex items-center gap-3">
                {submitResult.passed ? (
                  <Trophy className="w-7 h-7 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-7 h-7 text-red-600 shrink-0" />
                )}
                <div>
                  <h4 className="text-base font-extrabold">
                    {submitResult.passed ? 'Chúc mừng! Bạn đã hoàn thành bài học!' : 'Chưa đạt ngưỡng hoàn thành'}
                  </h4>
                  <p className="text-xs mt-0.5">{submitResult.message}</p>
                  {submitResult.passed && (
                    <p className="text-xs font-bold mt-1">
                      Điểm: {submitResult.score}% • +{submitResult.earnedXp} XP • +{submitResult.earnedCoins} Coin •
                      Streak hiện tại: {submitResult.currentStreak ?? 0} ngày
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            {submitResult && !submitResult.passed && (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setSubmitResult(null);
                }}
                className="px-5 py-2.5 rounded-xl border border-hust-border bg-white text-sm font-bold text-hust-text-primary hover:bg-hust-bg-secondary"
              >
                Làm lại bài kiểm tra
              </button>
            )}
            <button
              type="button"
              disabled={submitting || Boolean(submitResult?.passed)}
              onClick={handleSubmitQuiz}
              className="px-6 py-3 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-sm font-extrabold disabled:opacity-60 shadow-sm transition-colors"
            >
              {submitting
                ? 'Đang chấm điểm & xác thực Streak...'
                : submitResult?.passed
                ? 'Đã hoàn thành bài học'
                : 'Nộp bài & Ghi nhận hoàn thành'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
