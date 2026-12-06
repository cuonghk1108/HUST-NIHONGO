import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Zap,
  AlertTriangle,
  Hash,
  GitBranch,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { v2Api } from '../api/v2Api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';

type DrillTab = 'conjugation' | 'mistakes' | 'counters' | 'confusables';

const CONJ_FORMS = [
  { id: 'ALL', label: 'Tất cả 9 thể' },
  { id: 'masu', label: 'Thể ます' },
  { id: 'te', label: 'Thể て' },
  { id: 'ta', label: 'Thể た' },
  { id: 'nai', label: 'Thể ない' },
  { id: 'potential', label: 'Khả năng' },
  { id: 'volitional', label: 'Ý chí' },
  { id: 'passive', label: 'Bị động' },
  { id: 'causative', label: 'Sai khiến' },
  { id: 'honorific', label: 'Tôn kính' },
];

export const DrillsAndMistakesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { isAuthenticated, showToast, refreshUser } = useAuth();
  const initTab = searchParams.get('tab');
  const [tab, setTab] = useState<DrillTab>(
    initTab === 'mistakes' || initTab === 'counters' || initTab === 'confusables' ? initTab : 'conjugation'
  );

  // 1. Conjugation state
  const [conjForm, setConjForm] = useState('ALL');
  const [drills, setDrills] = useState<Awaited<ReturnType<typeof v2Api.getConjugationDrills>>['drills']>([]);
  const [drillIdx, setDrillIdx] = useState(0);
  const [conjInput, setConjInput] = useState('');
  const [conjResult, setConjResult] = useState<{ correct: boolean; expectedKanji: string; expectedReading: string; ruleVi: string } | null>(null);
  const [conjStreak, setConjStreak] = useState(0);

  // 2. Smart Mistake Notebook + Extended SRS state
  const [mistakesData, setMistakesData] = useState<Awaited<ReturnType<typeof v2Api.getMistakes>> | null>(null);
  const [mistakeType, setMistakeType] = useState('ALL');
  const [extSrsMode, setExtSrsMode] = useState<'mistakes' | 'kanji' | 'grammar'>('mistakes');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // 3. Counters state
  const [counters, setCounters] = useState<Awaited<ReturnType<typeof v2Api.getCounters>>['families']>([]);
  const [activeCounterIdx, setActiveCounterIdx] = useState(0);
  const [counterQuizIdx, setCounterQuizIdx] = useState<number | null>(null);
  const [counterQuizPicked, setCounterQuizPicked] = useState<string | null>(null);

  // 4. Confusables & Kanji Mindmap state
  const [clusters, setClusters] = useState<Awaited<ReturnType<typeof v2Api.getConfusables>>['clusters']>([]);
  const [pairs, setPairs] = useState<Awaited<ReturnType<typeof v2Api.getConfusables>>['pairs']>([]);
  const [pairPicked, setPairPicked] = useState<Record<string, number>>({});

  useEffect(() => {
    void (async () => {
      try {
        const res = await v2Api.getConjugationDrills('ALL', conjForm);
        setDrills(res.drills);
        setDrillIdx(0);
        setConjInput('');
        setConjResult(null);
      } catch {
        setDrills([]);
      }
    })();
  }, [conjForm]);

  const loadMistakes = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await v2Api.getMistakes(mistakeType);
      setMistakesData(res);
    } catch {
      setMistakesData(null);
    }
  };

  useEffect(() => {
    if (tab === 'mistakes') void loadMistakes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, mistakeType, isAuthenticated]);

  useEffect(() => {
    if (tab === 'counters' && counters.length === 0) {
      void v2Api.getCounters().then((r) => setCounters(r.families)).catch(() => {});
    }
    if (tab === 'confusables' && clusters.length === 0) {
      void v2Api.getConfusables().then((r) => {
        setClusters(r.clusters);
        setPairs(r.pairs);
      }).catch(() => {});
    }
  }, [tab, counters.length, clusters.length]);

  const curDrill = drills[drillIdx];

  const handleCheckConjugation = async () => {
    if (!curDrill || !conjInput.trim()) return;
    try {
      const res = await v2Api.checkConjugation({
        wordId: curDrill.wordId,
        targetForm: curDrill.targetForm,
        userAnswer: conjInput.trim(),
      });
      setConjResult(res);
      if (res.correct) {
        setConjStreak((s) => s + 1);
        if (res.xpEarned > 0) void refreshUser();
      } else {
        setConjStreak(0);
        if (isAuthenticated) showToast('Đã tự động lưu vào Sổ tay Lỗi sai để ôn SRS!', 'info');
      }
    } catch {
      // ignore
    }
  };

  const handleReviewMistake = async (id: string, rating: number) => {
    try {
      const res = await v2Api.reviewMistake(id, rating);
      showToast(`Đã cập nhật SM-2: ôn lại sau ${res.nextReviewDays} ngày (+${res.xpEarned} XP)`, 'success');
      void loadMistakes();
      void refreshUser();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể cập nhật SRS', 'error');
    }
  };

  const activeCounter = counters[activeCounterIdx];

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
          Phòng Luyện Tập Chuyên Sâu N5 – N1
        </p>
        <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
          Chia Thể • Sổ Lỗi SRS • Số Đếm • Bản Đồ Kanji
        </h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Giải quyết tận gốc 4 điểm yếu lớn nhất của người Việt học tiếng Nhật: chia thể động từ, ghi nhớ lỗi sai, biến âm lượng từ và cặp từ dễ nhầm.
        </p>
      </div>

      {/* 4 Tabs */}
      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-hust-border overflow-x-auto">
        {[
          { id: 'conjugation' as const, label: 'Máy Chia Thể Động Từ', icon: <Zap className="w-4 h-4" /> },
          { id: 'mistakes' as const, label: 'Sổ Lỗi & SRS Mở Rộng', icon: <AlertTriangle className="w-4 h-4" /> },
          { id: 'counters' as const, label: 'Số Đếm & Lượng Từ (助数詞)', icon: <Hash className="w-4 h-4" /> },
          { id: 'confusables' as const, label: 'Bản Đồ Kanji & Cặp Dễ Nhầm', icon: <GitBranch className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              tab === t.id ? 'bg-hust-primary text-white shadow-xs' : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CONJUGATION DRILL ENGINE */}
      {tab === 'conjugation' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5 bg-white p-3 rounded-2xl border border-hust-border">
            {CONJ_FORMS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setConjForm(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  conjForm === f.id ? 'bg-hust-primary text-white' : 'bg-hust-bg-secondary text-hust-text-secondary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {curDrill && (
            <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-hust-border p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-hust-soft-red text-hust-primary font-extrabold">
                  {curDrill.level} • Câu {drillIdx + 1}/{drills.length}
                </span>
                <span className="font-extrabold text-amber-700 bg-amber-50 px-3 py-1 rounded-full">
                  🔥 Chuỗi đúng: {conjStreak}
                </span>
              </div>

              <div className="text-center space-y-2 py-2">
                <p className="text-xs font-bold uppercase text-hust-text-secondary">
                  Hãy chuyển từ sau sang: <span className="text-hust-primary">{curDrill.formLabelVi}</span>
                </p>
                <div className="inline-flex items-center gap-3">
                  <p className="text-4xl font-black text-hust-text-primary">{curDrill.dict}</p>
                  <AudioSpeakerButton text={curDrill.reading} />
                </div>
                <p className="text-sm font-bold text-hust-primary">
                  {curDrill.reading} — {curDrill.meaningVi}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={conjInput}
                  onChange={(e) => setConjInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !conjResult) void handleCheckConjugation();
                  }}
                  placeholder="Nhập Hiragana hoặc Kanji đã chia (vd: かいて / 書いて)..."
                  className="flex-1 px-4 py-3 rounded-xl bg-hust-bg-secondary border border-hust-border text-base font-bold focus:outline-none focus:border-hust-primary focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => void handleCheckConjugation()}
                  disabled={Boolean(conjResult) || !conjInput.trim()}
                  className="px-6 py-3 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold disabled:opacity-45"
                >
                  Kiểm tra
                </button>
              </div>

              {conjResult && (
                <div
                  className={`p-4 rounded-2xl border space-y-2 text-xs ${
                    conjResult.correct
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm inline-flex items-center gap-1.5">
                      {conjResult.correct ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-red-600" />}
                      {conjResult.correct ? 'Chính xác tuyệt đối! (+5 XP)' : 'Chưa đúng — xem quy tắc chia bên dưới'}
                    </span>
                    <AudioSpeakerButton text={conjResult.expectedReading} size="sm" />
                  </div>
                  <p className="text-sm font-extrabold">
                    Đáp án chuẩn: {conjResult.expectedKanji}（{conjResult.expectedReading}）
                  </p>
                  <p className="leading-relaxed">📘 Quy tắc: {conjResult.ruleVi}</p>
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setDrillIdx((i) => (i + 1) % drills.length);
                        setConjInput('');
                        setConjResult(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-hust-primary text-white text-xs font-extrabold"
                    >
                      Câu tiếp theo →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SMART MISTAKE NOTEBOOK & EXTENDED SRS (KANJI / GRAMMAR) */}
      {tab === 'mistakes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded-2xl border border-hust-border">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'mistakes' as const, label: `Sổ tay Lỗi sai (${mistakesData?.total ?? 0})` },
                { id: 'kanji' as const, label: 'SRS Kanji (Hán Việt & On/Kun)' },
                { id: 'grammar' as const, label: 'SRS Ngữ pháp (Công thức)' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setExtSrsMode(m.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold ${
                    extSrsMode === m.id ? 'bg-hust-primary text-white' : 'bg-hust-bg-secondary text-hust-text-secondary'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {extSrsMode === 'mistakes' && (
              <select
                value={mistakeType}
                onChange={(e) => setMistakeType(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-hust-border text-xs font-bold"
              >
                <option value="ALL">Mọi nguồn lỗi</option>
                <option value="conjugation">Chia thể</option>
                <option value="exam">Đề thi thử JLPT</option>
                <option value="vocab">Từ vựng / Đọc hiểu</option>
                <option value="speaking">Luyện nói AI</option>
              </select>
            )}
          </div>

          {!isAuthenticated ? (
            <div className="bg-white rounded-2xl border border-hust-border p-8 text-center text-sm text-hust-text-secondary">
              Vui lòng đăng nhập để tự động lưu lỗi sai và ôn lại theo thuật toán SM-2 cá nhân.
            </div>
          ) : extSrsMode === 'mistakes' ? (
            mistakesData && mistakesData.items.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {mistakesData.items.map((item) => {
                  const open = Boolean(revealedIds[item.id]);
                  return (
                    <div key={item.id} className="bg-white rounded-2xl border border-hust-border p-4 space-y-3 shadow-xs">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-hust-soft-red text-hust-primary font-extrabold uppercase">
                          {item.level_code} • {item.item_type}
                        </span>
                        <span className="text-hust-text-secondary font-bold">
                          Sai {item.wrong_count} lần • Hạn: {item.due_date}
                        </span>
                      </div>
                      <p className="text-sm font-extrabold text-hust-text-primary">{item.prompt}</p>
                      {!open ? (
                        <button
                          type="button"
                          onClick={() => setRevealedIds((p) => ({ ...p, [item.id]: true }))}
                          className="w-full py-2.5 rounded-xl bg-hust-bg-secondary hover:bg-hust-soft-red text-xs font-extrabold text-hust-primary"
                        >
                          Lật xem đáp án & giải thích
                        </button>
                      ) : (
                        <div className="space-y-3 pt-2 border-t border-hust-border text-xs">
                          <p className="font-extrabold text-emerald-700">✓ Đáp án chuẩn: {item.expected_answer}</p>
                          {item.explanation_vi && <p className="text-hust-text-secondary">{item.explanation_vi}</p>}
                          <div className="grid grid-cols-3 gap-2">
                            <button
                              type="button"
                              onClick={() => void handleReviewMistake(item.id, 1)}
                              className="py-2 rounded-xl bg-red-50 text-red-700 font-extrabold hover:bg-red-100"
                            >
                              Quên (1 ngày)
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleReviewMistake(item.id, 3)}
                              className="py-2 rounded-xl bg-amber-50 text-amber-800 font-extrabold hover:bg-amber-100"
                            >
                              Nhớ tạm
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleReviewMistake(item.id, 5)}
                              className="py-2 rounded-xl bg-emerald-50 text-emerald-700 font-extrabold hover:bg-emerald-100"
                            >
                              Đã thuộc!
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-hust-border p-8 text-center space-y-2">
                <Sparkles className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="font-extrabold text-hust-text-primary">Sổ tay lỗi sai đang sạch bóng!</p>
                <p className="text-xs text-hust-text-secondary">
                  Mọi câu bạn làm sai trong Máy Chia Thể, Đề thi thử JLPT hoặc lưu từ Trình đọc Graded Reader sẽ tự động hiện tại đây để ôn tập SM-2.
                </p>
              </div>
            )
          ) : extSrsMode === 'kanji' ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(mistakesData?.extendedKanji || []).map((k) => {
                const open = Boolean(revealedIds[k.id]);
                return (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setRevealedIds((p) => ({ ...p, [k.id]: !p[k.id] }))}
                    className="bg-white rounded-2xl border border-hust-border hover:border-hust-primary p-5 text-center space-y-2 transition-all shadow-xs"
                  >
                    <span className="px-2 py-0.5 rounded bg-hust-primary text-white text-[10px] font-extrabold">{k.level_code}</span>
                    <p className="text-5xl font-black text-hust-primary py-2">{k.kanji}</p>
                    {open ? (
                      <div className="text-xs space-y-1 pt-2 border-t border-hust-border">
                        <p className="font-extrabold text-hust-text-primary">{k.han_viet} — {k.meaning_vi}</p>
                        <p className="text-hust-text-secondary">On: {k.onyomi} | Kun: {k.kunyomi}</p>
                      </div>
                    ) : (
                      <p className="text-xs font-bold text-hust-text-secondary">Chạm để lật Hán Việt & On/Kun</p>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {(mistakesData?.extendedGrammar || []).map((g) => {
                const open = Boolean(revealedIds[g.id]);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setRevealedIds((p) => ({ ...p, [g.id]: !p[g.id] }))}
                    className="bg-white rounded-2xl border border-hust-border hover:border-hust-primary p-5 text-left space-y-2 transition-all shadow-xs"
                  >
                    <span className="px-2 py-0.5 rounded bg-hust-primary text-white text-[10px] font-extrabold">{g.level_code}</span>
                    <p className="text-lg font-extrabold text-hust-text-primary">{g.pattern}</p>
                    {open ? (
                      <div className="text-xs space-y-1 pt-2 border-t border-hust-border">
                        <p className="font-extrabold text-hust-primary">{g.meaning_vi}</p>
                        <p className="font-semibold text-hust-text-primary">Cấu trúc: {g.structure}</p>
                        <p className="text-hust-text-secondary">{g.vietnamese_explanation}</p>
                      </div>
                    ) : (
                      <p className="text-xs font-bold text-hust-text-secondary">Chạm để lật nghĩa & công thức ngữ pháp</p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: JAPANESE COUNTERS VISUAL TRAINER (助数詞) */}
      {tab === 'counters' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2">
            {counters.map((fam, idx) => (
              <button
                key={fam.id}
                type="button"
                onClick={() => {
                  setActiveCounterIdx(idx);
                  setCounterQuizIdx(null);
                  setCounterQuizPicked(null);
                }}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center gap-3 ${
                  activeCounterIdx === idx
                    ? 'bg-hust-light-red border-hust-primary shadow-xs'
                    : 'bg-white border-hust-border hover:border-hust-primary'
                }`}
              >
                <span className="text-2xl">{fam.iconEmoji}</span>
                <div>
                  <p className="text-sm font-extrabold text-hust-text-primary">
                    {fam.counter} <span className="text-hust-primary">({fam.reading})</span>
                  </p>
                  <p className="text-xs text-hust-text-secondary">{fam.nameVi}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8">
            {activeCounter && (
              <div className="bg-white rounded-2xl border border-hust-border p-5 space-y-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-extrabold text-hust-text-primary">
                      {activeCounter.iconEmoji} {activeCounter.counter} — {activeCounter.nameVi}
                    </h2>
                    <p className="text-xs text-hust-text-secondary mt-0.5">{activeCounter.usageVi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const rand = Math.floor(Math.random() * activeCounter.items.length);
                      setCounterQuizIdx(rand);
                      setCounterQuizPicked(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-hust-primary text-white text-xs font-extrabold inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Đố nhanh biến âm
                  </button>
                </div>

                {counterQuizIdx !== null && (
                  <div className="p-4 rounded-2xl bg-hust-light-red border border-red-200 space-y-3">
                    <p className="text-sm font-extrabold text-hust-text-primary">
                      Cách đọc chuẩn của 「{activeCounter.items[counterQuizIdx].jp}」 là gì?
                    </p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {Array.from(
                        new Set([
                          activeCounter.items[counterQuizIdx].reading,
                          activeCounter.items[(counterQuizIdx + 2) % 10].reading,
                          activeCounter.items[(counterQuizIdx + 5) % 10].reading,
                          activeCounter.items[(counterQuizIdx + 7) % 10].reading,
                        ])
                      )
                        .sort()
                        .map((opt) => {
                          const right = opt === activeCounter.items[counterQuizIdx].reading;
                          const picked = counterQuizPicked === opt;
                          let cls = 'bg-white border-hust-border hover:border-hust-primary';
                          if (counterQuizPicked && right) cls = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-extrabold';
                          else if (counterQuizPicked && picked && !right) cls = 'bg-red-50 border-red-500 text-red-700 font-extrabold';
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setCounterQuizPicked(opt)}
                              className={`p-2.5 rounded-xl border text-xs text-left ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {activeCounter.items.map((it) => (
                    <div
                      key={it.n}
                      className={`p-3 rounded-xl border text-center space-y-1 ${
                        it.irregular ? 'bg-red-50/70 border-red-200' : 'bg-hust-bg-secondary border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-hust-text-secondary">#{it.n}</span>
                        <AudioSpeakerButton text={it.reading} size="sm" />
                      </div>
                      <p className="text-lg font-extrabold text-hust-text-primary">{it.jp}</p>
                      <p className={`text-xs font-bold ${it.irregular ? 'text-hust-primary' : 'text-hust-text-secondary'}`}>
                        {it.reading}
                      </p>
                      {it.irregular && (
                        <span className="inline-block px-1.5 py-0.5 rounded bg-hust-primary text-white text-[9px] font-extrabold">
                          BIẾN ÂM
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-semibold">
                  💡 Mẹo ghi nhớ: {activeCounter.tipVi}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: KANJI MINDMAP CLUSTERS & CONFUSABLE PAIR LAB */}
      {tab === 'confusables' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-hust-text-primary">
              1. Bản đồ Tư duy Kanji theo Gốc Bộ thủ (Nhớ 1 biết 5)
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {clusters.map((cl) => (
                <div key={cl.id} className="bg-white rounded-2xl border border-hust-border p-5 space-y-3 shadow-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-xl bg-hust-primary text-white text-xs font-extrabold">
                      Gốc: {cl.coreRadical}
                    </span>
                    <h3 className="text-sm font-extrabold text-hust-text-primary">{cl.title}</h3>
                  </div>
                  <p className="text-xs text-hust-text-secondary leading-relaxed">{cl.mnemonicVi}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                    {cl.nodes.map((node) => (
                      <div key={node.kanji} className="p-2.5 rounded-xl bg-hust-bg-secondary border border-hust-border space-y-0.5">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-2xl font-black text-hust-primary">{node.kanji}</span>
                          <span className="text-[11px] font-extrabold text-hust-text-primary">{node.hanViet}</span>
                        </div>
                        <p className="text-[11px] font-semibold text-hust-text-primary">{node.meaningVi}</p>
                        <p className="text-[10px] text-hust-text-secondary">{node.diffHint}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-hust-text-primary">
              2. Phòng Đối chiếu Cặp Trợ từ & Ngữ pháp Người Việt Hay Nhầm Nhất
            </h2>
            <div className="space-y-4">
              {pairs.map((p) => {
                const picked = pairPicked[p.id];
                return (
                  <div key={p.id} className="bg-white rounded-2xl border border-hust-border p-5 space-y-3 shadow-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-hust-primary text-white text-xs font-extrabold">{p.level}</span>
                      <h3 className="text-base font-extrabold text-hust-text-primary">{p.pairTitle}</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-hust-text-primary leading-relaxed">{p.differenceVi}</p>
                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-hust-light-red/60 border border-red-100">
                        <p className="font-extrabold text-hust-primary">{p.leftLabel}</p>
                        <p className="mt-1 font-semibold text-hust-text-primary">{p.leftExample}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100">
                        <p className="font-extrabold text-blue-700">{p.rightLabel}</p>
                        <p className="mt-1 font-semibold text-hust-text-primary">{p.rightExample}</p>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-hust-border space-y-2">
                      <p className="text-xs font-extrabold text-hust-text-primary">Kiểm tra phân biệt: {p.quizPrompt}</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {p.quizOptions.map((opt, oi) => {
                          const isRight = oi === p.correctIndex;
                          let cls = 'bg-white border-hust-border hover:border-hust-primary';
                          if (picked !== undefined && isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-extrabold';
                          else if (picked !== undefined && picked === oi && !isRight) cls = 'bg-red-50 border-red-500 text-red-700 font-extrabold';
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setPairPicked((prev) => ({ ...prev, [p.id]: oi }))}
                              className={`py-2 px-3 rounded-xl border text-xs font-bold ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
