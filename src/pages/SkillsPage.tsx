import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Headphones,
  BookOpen,
  PenTool,
  Mic,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Bot,
  MessageSquare,
  Film,
} from 'lucide-react';
import { learningApi } from '../api/learningApi.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';
import { AiSpeakingCoach } from '../components/speaking/AiSpeakingCoach.tsx';
import { AiRoleplayTrainer } from '../components/speaking/AiRoleplayTrainer.tsx';
import { AiVoiceCallPanel } from '../components/speaking/AiVoiceCallPanel.tsx';
import { KaiwaVideoGallery } from '../components/learning/KaiwaVideoGallery.tsx';

type SkillType = 'listening' | 'reading' | 'writing' | 'speaking' | 'video';
const LEVELS = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const;

interface SkillItem {
  id: string;
  level_code: string;
  skill_type: SkillType;
  title: string;
  topic: string;
  payload: Record<string, unknown>;
}

interface SkillMCQ {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const SkillsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { isAuthenticated, showToast, refreshUser } = useAuth();
  const initTab = searchParams.get('tab');
  const [skillType, setSkillType] = useState<SkillType>(
    initTab === 'reading' || initTab === 'writing' || initTab === 'speaking' || initTab === 'video'
      ? initTab
      : 'listening'
  );
  const [level, setLevel] = useState<string>('ALL');
  const [items, setItems] = useState<SkillItem[]>([]);
  const [activeItem, setActiveItem] = useState<SkillItem | null>(null);
  const [loading, setLoading] = useState(true);

  // Interactive states
  const [audioRate, setAudioRate] = useState<number>(1.0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [dictationInput, setDictationInput] = useState('');
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  const [selectedTokens, setSelectedTokens] = useState<string[]>([]);
  const [speakingMode, setSpeakingMode] = useState<'shadowing' | 'roleplay' | 'voicecall'>(
    searchParams.get('mode') === 'roleplay'
      ? 'roleplay'
      : searchParams.get('mode') === 'voicecall'
        ? 'voicecall'
        : 'shadowing'
  );

  useEffect(() => {
    if (skillType === 'video') {
      setLoading(false);
      return;
    }
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await learningApi.getSkills({ skillType, level });
        if (!mounted) return;
        setItems(res.items);
        setActiveItem(res.items[0] || null);
        resetExerciseState();
      } catch {
        if (mounted) {
          setItems([]);
          setActiveItem(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [skillType, level]);

  const resetExerciseState = () => {
    setShowTranscript(false);
    setDictationInput('');
    setMcqAnswers({});
    setChecked(false);
    setSelectedTokens([]);
  };

  const recordCompletion = async (exerciseId: string, score: number) => {
    if (!isAuthenticated) {
      showToast('Đăng nhập để lưu XP luyện kỹ năng vào hồ sơ!', 'info');
      return;
    }
    try {
      const res = await learningApi.recordSkillPractice(exerciseId, {
        score,
        durationSeconds: 90,
        idempotencyKey: `skill_${exerciseId}_${Date.now()}`,
      });
      showToast(`Hoàn thành luyện kỹ năng (+${res.xpEarned} XP, +${res.coinsEarned} Coin)!`, 'success');
      void refreshUser();
    } catch {
      // Non-blocking
    }
  };

  const handleCheckMcq = () => {
    if (!activeItem) return;
    const qs = (activeItem.payload.questions as SkillMCQ[] | undefined) || [];
    let correct = 0;
    qs.forEach((q) => {
      if (mcqAnswers[q.id] === q.correctIndex) correct += 1;
    });
    const score = qs.length > 0 ? Math.round((correct / qs.length) * 100) : 100;
    setChecked(true);
    void recordCompletion(activeItem.id, score);
  };

  const handleCheckWriting = () => {
    if (!activeItem) return;
    const built = selectedTokens.join('');
    const accepted = (activeItem.payload.acceptedAnswers as string[] | undefined) || [];
    const ok = accepted.some((a) => a.replace(/\s+/g, '') === built.replace(/\s+/g, ''));
    setChecked(true);
    void recordCompletion(activeItem.id, ok ? 100 : 40);
  };

  const p = activeItem?.payload || {};
  const questions = (p.questions as SkillMCQ[] | undefined) || [];
  const tokens = (p.tokens as string[] | undefined) || [];
  const vocabNotes = (p.vocabNotes as Array<{ word: string; meaning: string }> | undefined) || [];
  const focusPoints = (p.focusPoints as string[] | undefined) || [];

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
          Rèn luyện toàn diện 4 Kỹ năng N5 – N1
        </p>
        <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
          Nghe • Đọc • Viết • Luyện Nói AI • Video Kaiwa N5
        </h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          40 bài luyện 4 kỹ năng + AI phát hiện sửa lỗi phát âm/trợ từ + 45 kịch bản đối đáp Kaiwa + 25 Video Kaiwa N5.
        </p>
      </div>

      {/* Skill Type Tabs + Level Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-hust-border overflow-x-auto">
          {[
            { id: 'listening' as const, label: 'Luyện Nghe', icon: <Headphones className="w-4 h-4" /> },
            { id: 'reading' as const, label: 'Luyện Đọc', icon: <BookOpen className="w-4 h-4" /> },
            { id: 'writing' as const, label: 'Luyện Viết', icon: <PenTool className="w-4 h-4" /> },
            { id: 'speaking' as const, label: 'Luyện Nói AI', icon: <Mic className="w-4 h-4" /> },
            { id: 'video' as const, label: 'Video Kaiwa N5 (25)', icon: <Film className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSkillType(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                skillType === tab.id ? 'bg-hust-primary text-white' : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-hust-border overflow-x-auto">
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

      {/* Sub-mode switcher inside AI Speaking tab */}
      {skillType === 'speaking' && (
        <div className="bg-white rounded-2xl border border-red-200 p-2 flex flex-wrap items-center gap-2 shadow-xs">
          <button
            type="button"
            onClick={() => setSpeakingMode('shadowing')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors ${
              speakingMode === 'shadowing'
                ? 'bg-hust-primary text-white shadow-xs'
                : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
            }`}
          >
            <Bot className="w-4 h-4" />
            Luyện đọc Shadowing & Sửa lỗi AI (Phát âm / Trợ từ / Trường âm)
          </button>
          <button
            type="button"
            onClick={() => setSpeakingMode('roleplay')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors ${
              speakingMode === 'roleplay'
                ? 'bg-hust-primary text-white shadow-xs'
                : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Đối đáp Hội thoại Kaiwa AI (45 kịch bản N5–N1)
          </button>
          <button
            type="button"
            onClick={() => setSpeakingMode('voicecall')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors ${
              speakingMode === 'voicecall'
                ? 'bg-hust-primary text-white shadow-xs'
                : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
            }`}
          >
            <Mic className="w-4 h-4" />
            Gọi thoại Rảnh tay AI Sensei
          </button>
        </div>
      )}

      {skillType === 'video' ? (
        <KaiwaVideoGallery
          onEarnedXp={() => {
            if (isAuthenticated) void refreshUser();
          }}
        />
      ) : skillType === 'speaking' && speakingMode === 'voicecall' ? (
        <AiVoiceCallPanel level={(level === 'ALL' ? 'N5' : level) as 'N5' | 'N4' | 'N3' | 'N2' | 'N1'} />
      ) : skillType === 'speaking' && speakingMode === 'roleplay' ? (
        <AiRoleplayTrainer
          levelFilter={level}
          onEarnedXp={() => {
            if (isAuthenticated) void refreshUser();
          }}
        />
      ) : loading ? (
        <div className="h-64 rounded-2xl bg-white border border-hust-border animate-pulse" />
      ) : (
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Exercise Selector List */}
          <div className="lg:col-span-4 space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
            {items.map((item) => {
              const isSelected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveItem(item);
                    resetExerciseState();
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-hust-light-red border-hust-primary shadow-xs'
                      : 'bg-white border-hust-border hover:border-hust-primary'
                  }`}
                >
                  <span className="px-2 py-0.5 rounded bg-hust-primary text-white text-[10px] font-extrabold">
                    {item.level_code}
                  </span>
                  <h3 className="text-sm font-extrabold text-hust-text-primary mt-1.5">{item.title}</h3>
                  <p className="text-xs text-hust-text-secondary mt-1 line-clamp-2">{item.topic}</p>
                </button>
              );
            })}
          </div>

          {/* Active Exercise Workspace */}
          <div className="lg:col-span-8">
            {activeItem && (
              <div className="bg-white rounded-2xl border border-hust-border p-5 sm:p-6 shadow-xs space-y-5">
                <div>
                  <span className="px-2.5 py-0.5 rounded-lg bg-hust-soft-red text-hust-primary text-xs font-extrabold">
                    {activeItem.level_code} • {skillType.toUpperCase()}
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold text-hust-text-primary mt-1.5">
                    {activeItem.title}
                  </h2>
                  <p className="text-xs text-hust-text-secondary mt-1">{activeItem.topic}</p>
                </div>

                {/* LISTENING */}
                {skillType === 'listening' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-hust-light-red border border-red-200 flex flex-wrap items-center justify-between gap-3">
                      <AudioSpeakerButton
                        text={String(p.audioText || '')}
                        rate={audioRate}
                        size="lg"
                        label="Phát đoạn hội thoại"
                      />
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="font-bold text-hust-text-secondary">Tốc độ:</span>
                        {[0.75, 1.0, 1.25].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setAudioRate(r)}
                            className={`px-2.5 py-1 rounded-lg font-bold ${
                              audioRate === r ? 'bg-hust-primary text-white' : 'bg-white border border-hust-border'
                            }`}
                          >
                            {r}x
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-hust-text-primary mb-1.5">
                        Nghe chép chính tả câu khóa (Dictation):
                      </label>
                      <input
                        type="text"
                        value={dictationInput}
                        onChange={(e) => setDictationInput(e.target.value)}
                        placeholder="Gõ câu Hiragana bạn nghe được..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-hust-border text-sm focus:outline-none focus:border-hust-primary"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowTranscript((s) => !s)}
                      className="text-xs font-bold text-hust-primary inline-flex items-center gap-1.5"
                    >
                      {showTranscript ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      {showTranscript ? 'Ẩn lời thoại & bản dịch' : 'Hiện lời thoại (Transcript) & bản dịch'}
                    </button>

                    {showTranscript && (
                      <div className="p-4 rounded-2xl bg-hust-bg-secondary text-xs space-y-1.5">
                        <p className="font-bold text-sm text-hust-text-primary">{String(p.transcript || '')}</p>
                        <p className="text-hust-text-secondary">{String(p.translation || '')}</p>
                        {typeof p.dictationTarget === 'string' && (
                          <p className="text-hust-primary font-semibold pt-1">
                            Câu chính tả chuẩn: {p.dictationTarget}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* READING */}
                {skillType === 'reading' && (
                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl bg-hust-bg-secondary border border-hust-border text-base leading-loose font-medium text-hust-text-primary whitespace-pre-line">
                      {String(p.passage || '')}
                    </div>
                    {vocabNotes.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {vocabNotes.map((vn, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 rounded-full bg-hust-soft-red text-hust-primary text-xs font-semibold"
                          >
                            <strong>{vn.word}</strong>: {vn.meaning}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Shared MCQ for Listening & Reading */}
                {(skillType === 'listening' || skillType === 'reading') && questions.length > 0 && (
                  <div className="space-y-4 pt-3 border-t border-hust-border">
                    {questions.map((q, idx) => (
                      <div key={q.id} className="space-y-2">
                        <p className="text-sm font-bold text-hust-text-primary">
                          Câu {idx + 1}. {q.prompt}
                        </p>
                        <div className="grid sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oi) => {
                            const isPicked = mcqAnswers[q.id] === oi;
                            const isRight = oi === q.correctIndex;
                            let cls = 'border-hust-border hover:border-hust-primary bg-white';
                            if (checked && isRight) cls = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold';
                            else if (checked && isPicked && !isRight) cls = 'border-red-500 bg-red-50 text-red-700 font-bold';
                            else if (isPicked) cls = 'border-hust-primary bg-hust-soft-red text-hust-primary font-bold';
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => !checked && setMcqAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                                className={`px-3.5 py-2.5 rounded-xl border text-xs text-left ${cls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {checked && (
                          <p className="text-xs text-hust-text-secondary bg-hust-bg-secondary p-2.5 rounded-xl">
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={checked}
                        onClick={handleCheckMcq}
                        className="px-5 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold disabled:opacity-60"
                      >
                        {checked ? 'Đã chấm điểm & Lưu XP' : 'Kiểm tra đáp án'}
                      </button>
                    </div>
                  </div>
                )}

                {/* WRITING */}
                {skillType === 'writing' && (
                  <div className="space-y-4">
                    <p className="text-sm font-bold text-hust-text-primary">{String(p.instruction || '')}</p>
                    <div className="min-h-[64px] p-3.5 rounded-2xl border-2 border-dashed border-hust-border bg-hust-bg-secondary flex flex-wrap gap-2 items-center">
                      {selectedTokens.length === 0 ? (
                        <span className="text-xs text-hust-text-secondary">Chạm các mảnh từ bên dưới để ghép câu...</span>
                      ) : (
                        selectedTokens.map((tok, i) => (
                          <button
                            key={`${tok}-${i}`}
                            type="button"
                            onClick={() => !checked && setSelectedTokens((prev) => prev.filter((_, idx) => idx !== i))}
                            className="px-3 py-1.5 rounded-xl bg-hust-primary text-white text-sm font-bold"
                          >
                            {tok}
                          </button>
                        ))
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {tokens.map((tok, i) => {
                        const used = selectedTokens.includes(tok);
                        return (
                          <button
                            key={`${tok}-${i}`}
                            type="button"
                            disabled={used || checked}
                            onClick={() => setSelectedTokens((prev) => [...prev, tok])}
                            className="px-3.5 py-2 rounded-xl border border-hust-border bg-white hover:border-hust-primary text-sm font-bold disabled:opacity-35"
                          >
                            {tok}
                          </button>
                        );
                      })}
                    </div>
                    {checked && (
                      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                        <p className="font-bold text-emerald-800">Câu chuẩn: {String(p.sampleAnswer || '')}</p>
                        <p className="text-emerald-700">{String(p.tips || '')}</p>
                      </div>
                    )}
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={resetExerciseState}
                        className="px-4 py-2 rounded-xl border border-hust-border text-xs font-bold inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Làm lại
                      </button>
                      <button
                        type="button"
                        disabled={checked || selectedTokens.length === 0}
                        onClick={handleCheckWriting}
                        className="px-5 py-2 rounded-xl bg-hust-primary text-white text-xs font-extrabold disabled:opacity-50"
                      >
                        Kiểm tra câu
                      </button>
                    </div>
                  </div>
                )}

                {/* SPEAKING — AI Japanese Pronunciation, Particle & Rhythm Error Detection */}
                {skillType === 'speaking' && (
                  <div className="space-y-4">
                    <AiSpeakingCoach
                      targetJp={String(p.promptJp || '')}
                      targetReading={String(p.reading || '')}
                      meaningVi={String(p.meaningVi || '')}
                      level={(activeItem.level_code as 'N5' | 'N4' | 'N3' | 'N2' | 'N1') || 'N5'}
                      context={activeItem.title}
                      onEvaluated={(score) => {
                        if (score >= 70) {
                          void recordCompletion(activeItem.id, score);
                        }
                      }}
                    />

                    {focusPoints.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-hust-bg-secondary text-xs space-y-1">
                        <p className="font-bold text-hust-text-primary">Điểm trọng tâm cần chú ý khi nói câu này:</p>
                        <ul className="list-disc pl-4 text-hust-text-secondary space-y-0.5">
                          {focusPoints.map((fp, i) => (
                            <li key={i}>{fp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => void recordCompletion(activeItem.id, 100)}
                        className="px-4 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-700 text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Đánh dấu hoàn thành bài luyện nói
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
