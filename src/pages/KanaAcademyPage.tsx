import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  HelpCircle,
  Sparkles,
  Volume2,
  Award,
  RotateCcw,
  PenTool,
  AlertCircle,
} from 'lucide-react';
import { v3Api, type KanaEntry } from '../api/v3Api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';

type ScriptType = 'hiragana' | 'katakana';
type SubTab = 'basic' | 'dakuten' | 'yoon' | 'quiz';
type QuizMode = 'kana_to_romaji' | 'listen_to_kana' | 'romaji_to_kana';

const GOJUON_ROWS: Array<{ rowKey: string; label: string; cols: Array<string | null> }> = [
  { rowKey: 'a', label: 'Hàng A', cols: ['a', 'i', 'u', 'e', 'o'] },
  { rowKey: 'ka', label: 'Hàng K', cols: ['ka', 'ki', 'ku', 'ke', 'ko'] },
  { rowKey: 'sa', label: 'Hàng S', cols: ['sa', 'shi', 'su', 'se', 'so'] },
  { rowKey: 'ta', label: 'Hàng T', cols: ['ta', 'chi', 'tsu', 'te', 'to'] },
  { rowKey: 'na', label: 'Hàng N', cols: ['na', 'ni', 'nu', 'ne', 'no'] },
  { rowKey: 'ha', label: 'Hàng H', cols: ['ha', 'hi', 'fu', 'he', 'ho'] },
  { rowKey: 'ma', label: 'Hàng M', cols: ['ma', 'mi', 'mu', 'me', 'mo'] },
  { rowKey: 'ya', label: 'Hàng Y', cols: ['ya', null, 'yu', null, 'yo'] },
  { rowKey: 'ra', label: 'Hàng R', cols: ['ra', 'ri', 'ru', 're', 'ro'] },
  { rowKey: 'wa', label: 'Hàng W', cols: ['wa', null, null, null, 'wo'] },
  { rowKey: 'n', label: 'Âm N', cols: ['n', null, null, null, null] },
];

const CONFUSABLE_HINTS: Record<string, string> = {
  'シ': 'Cẩn thận nhầm với ツ (tsu): chữ シ (shi) hai dấu chấm xếp dọc và nét dài hất từ DƯỚI LÊN!',
  'ツ': 'Cẩn thận nhầm với シ (shi): chữ ツ (tsu) hai dấu chấm xếp ngang trên đầu và nét dài phẩy từ TRÊN XUỐNG!',
  'ソ': 'Cẩn thận nhầm với ン (n): chữ ソ (so) nét dài kéo từ TRÊN XUỐNG!',
  'ン': 'Cẩn thận nhầm với ソ (so): chữ ン (n) nét dài hất từ DƯỚI LÊN!',
  'ぬ': 'Phân biệt với め (me): chữ ぬ (nu) có vòng thắt tròn ở đuôi giống sợi mì (Noodles), còn め thì không!',
  'め': 'Phân biệt với ぬ (nu): chữ め (me) KHÔNG có nút thắt ở đuôi.',
  'る': 'Phân biệt với ろ (ro): chữ る (ru) có vòng tròn ở đuôi như viên ngọc Ruby, còn ろ thì trơn!',
  'ろ': 'Phân biệt với る (ru): chữ ろ (ro) trơn mượt không có vòng tròn.',
  'ね': 'Bộ ba dễ nhầm ね / れ / わ: ね (neko - mèo) cuộn đuôi tròn, れ đá đuôi ra ngoài, わ cong tròn mượt.',
  'れ': 'Bộ ba dễ nhầm ね / れ / わ: れ đá chân phải ra ngoài, không cuộn vòng.',
  'わ': 'Bộ ba dễ nhầm ね / れ / わ: わ lưng cong tròn như thiên nga trắng (Swan).',
};

function speakJpText(text: string, rate = 0.85) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP';
  u.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const ja = voices.find((v) => v.lang.toLowerCase().includes('ja'));
  if (ja) u.voice = ja;
  window.speechSynthesis.speak(u);
}

interface QuizQuestion {
  target: KanaEntry;
  options: KanaEntry[];
}

function buildQuizQuestion(pool: KanaEntry[]): QuizQuestion | null {
  if (pool.length < 4) return null;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const distractors: KanaEntry[] = [];
  const usedRomaji = new Set([target.romaji]);
  let guard = 0;
  while (distractors.length < 3 && guard < 120) {
    guard += 1;
    const cand = pool[Math.floor(Math.random() * pool.length)];
    if (!usedRomaji.has(cand.romaji)) {
      usedRomaji.add(cand.romaji);
      distractors.push(cand);
    }
  }
  const options = [target, ...distractors].sort(() => Math.random() - 0.5);
  return { target, options };
}

export const KanaAcademyPage: React.FC = () => {
  const { isAuthenticated, showToast, refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [hiragana, setHiragana] = useState<KanaEntry[]>([]);
  const [katakana, setKatakana] = useState<KanaEntry[]>([]);
  const [masteredSet, setMasteredSet] = useState<Set<string>>(new Set());

  const [script, setScript] = useState<ScriptType>('hiragana');
  const [subTab, setSubTab] = useState<SubTab>('basic');
  const [selectedChar, setSelectedChar] = useState<string>('あ');
  const [savingMastery, setSavingMastery] = useState(false);

  // Canvas writing pad state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [showGhost, setShowGhost] = useState(true);
  const [hasInk, setHasInk] = useState(false);

  // 2-way Quiz state
  const [quizMode, setQuizMode] = useState<QuizMode>('kana_to_romaji');
  const [quizScope, setQuizScope] = useState<'basic' | 'all'>('basic');
  const [quizQ, setQuizQ] = useState<QuizQuestion | null>(null);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0, combo: 0 });

  const loadKana = useCallback(async () => {
    try {
      setLoading(true);
      const res = await v3Api.getKana();
      setHiragana(res.hiragana);
      setKatakana(res.katakana);
      setMasteredSet(new Set(res.masteredChars));
      if (res.hiragana.length > 0) {
        setSelectedChar((prev) => prev || res.hiragana[0].char);
      }
    } catch {
      showToast('Không thể tải dữ liệu bảng chữ cái Kana.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadKana();
  }, [loadKana]);

  const currentCatalog = script === 'hiragana' ? hiragana : katakana;
  const twinCatalog = script === 'hiragana' ? katakana : hiragana;

  const selectedEntry = useMemo(() => {
    return currentCatalog.find((k) => k.char === selectedChar) ?? currentCatalog[0] ?? null;
  }, [currentCatalog, selectedChar]);

  const twinEntry = useMemo(() => {
    if (!selectedEntry) return null;
    return twinCatalog.find((k) => k.romaji === selectedEntry.romaji && k.group === selectedEntry.group) ?? null;
  }, [twinCatalog, selectedEntry]);

  // Switch selected character smoothly when changing script
  const handleSwitchScript = (nextScript: ScriptType) => {
    if (nextScript === script) return;
    setScript(nextScript);
    const nextList = nextScript === 'hiragana' ? hiragana : katakana;
    if (selectedEntry) {
      const twin = nextList.find((k) => k.romaji === selectedEntry.romaji && k.group === selectedEntry.group);
      if (twin) {
        setSelectedChar(twin.char);
        return;
      }
    }
    if (nextList[0]) setSelectedChar(nextList[0].char);
  };

  // Clear canvas whenever selected character changes
  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasInk(false);
  }, []);

  useEffect(() => {
    clearCanvas();
  }, [selectedChar, script, clearCanvas]);

  const getPointerCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerCoords(e);
    isDrawingRef.current = true;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#C8102E';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x, y);
    setHasInk(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };

  const handleMarkMastered = async (entry: KanaEntry, silent = false) => {
    if (!isAuthenticated) {
      setMasteredSet((prev) => new Set(prev).add(entry.char));
      if (!silent) {
        showToast('Đã đánh dấu thuộc tạm thời! Đăng nhập để lưu tiến độ & nhận +3 XP.', 'info');
      }
      return;
    }
    try {
      setSavingMastery(true);
      await v3Api.practiceKana({
        kanaChar: entry.char,
        scriptType: script,
        mastered: true,
      });
      setMasteredSet((prev) => new Set(prev).add(entry.char));
      if (!silent) {
        showToast(`Đã lưu thuộc chữ「${entry.char}」(${entry.romaji})! +3 XP`, 'success');
      }
      void refreshUser();
    } catch {
      if (!silent) showToast('Không thể lưu trạng thái luyện tập Kana.', 'error');
    } finally {
      setSavingMastery(false);
    }
  };

  // Quiz pool & generator
  const quizPool = useMemo(() => {
    return quizScope === 'basic'
      ? currentCatalog.filter((k) => k.group === 'basic')
      : currentCatalog;
  }, [currentCatalog, quizScope]);

  const nextQuizQuestion = useCallback(() => {
    const q = buildQuizQuestion(quizPool);
    setQuizQ(q);
    setQuizPicked(null);
    if (q && quizMode === 'listen_to_kana') {
      window.setTimeout(() => speakJpText(q.target.char, 0.8), 150);
    }
  }, [quizPool, quizMode]);

  useEffect(() => {
    if (subTab === 'quiz' && quizPool.length >= 4) {
      nextQuizQuestion();
    }
  }, [subTab, script, quizMode, quizScope, quizPool.length, nextQuizQuestion]);

  const handleQuizAnswer = (opt: KanaEntry) => {
    if (!quizQ || quizPicked) return;
    setQuizPicked(opt.char);
    const isCorrect = opt.char === quizQ.target.char;
    setQuizScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
      combo: isCorrect ? prev.combo + 1 : 0,
    }));
    speakJpText(quizQ.target.char, 0.85);
    if (isCorrect) {
      void handleMarkMastered(quizQ.target, true);
    }
  };

  // Computed mastery stats
  const hiraganaBasic = useMemo(() => hiragana.filter((k) => k.group === 'basic'), [hiragana]);
  const katakanaBasic = useMemo(() => katakana.filter((k) => k.group === 'basic'), [katakana]);
  const hiraBasicDone = useMemo(
    () => hiraganaBasic.filter((k) => masteredSet.has(k.char)).length,
    [hiraganaBasic, masteredSet]
  );
  const kataBasicDone = useMemo(
    () => katakanaBasic.filter((k) => masteredSet.has(k.char)).length,
    [katakanaBasic, masteredSet]
  );

  const basicByRowAndRomaji = useMemo(() => {
    const map = new Map<string, KanaEntry>();
    for (const k of currentCatalog) {
      if (k.group === 'basic') {
        map.set(`${k.row}:${k.romaji}`, k);
      }
    }
    return map;
  }, [currentCatalog]);

  const dakutenItems = useMemo(() => currentCatalog.filter((k) => k.group === 'dakuten'), [currentCatalog]);
  const yoonItems = useMemo(() => currentCatalog.filter((k) => k.group === 'yoon'), [currentCatalog]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="h-36 rounded-2xl bg-hust-bg-secondary animate-pulse mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-96 rounded-2xl bg-hust-bg-secondary animate-pulse" />
          <div className="lg:col-span-5 h-96 rounded-2xl bg-hust-bg-secondary animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header Hero */}
      <div className="bg-white border border-hust-border rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-hust-soft-red text-hust-primary text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Học viện Chữ cái Nhật Bản (Nền tảng Số 0 → N5)
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-hust-text-primary tracking-tight">
              Bảng chữ cái Hiragana &amp; Katakana
            </h1>
            <p className="text-sm text-hust-text-secondary mt-1">
              Đầy đủ 46 âm cơ bản (Gojuon), 25 âm đục/bán đục, 33 âm ghép kèm mẹo nhớ tiếng Việt, tập viết tay trực tiếp và Quiz 2 chiều.
            </p>
          </div>

          {/* Mastery Progress Cards */}
          <div className="flex flex-wrap gap-3">
            <div className="bg-hust-light-red border border-red-100 rounded-xl px-4 py-2.5 min-w-[140px]">
              <div className="text-[11px] font-semibold text-hust-text-secondary uppercase">Hiragana cơ bản</div>
              <div className="text-lg font-extrabold text-hust-primary tabular-nums">
                {hiraBasicDone} / {hiraganaBasic.length || 46}
              </div>
              <div className="w-full h-1.5 bg-red-100 rounded-full mt-1 overflow-hidden">
                <div
                  className="h-full bg-hust-primary transition-all"
                  style={{ width: `${Math.round((hiraBasicDone / (hiraganaBasic.length || 46)) * 100)}%` }}
                />
              </div>
            </div>
            <div className="bg-hust-bg-secondary border border-hust-border rounded-xl px-4 py-2.5 min-w-[140px]">
              <div className="text-[11px] font-semibold text-hust-text-secondary uppercase">Katakana cơ bản</div>
              <div className="text-lg font-extrabold text-hust-text-primary tabular-nums">
                {kataBasicDone} / {katakanaBasic.length || 46}
              </div>
              <div className="w-full h-1.5 bg-gray-200 rounded-full mt-1 overflow-hidden">
                <div
                  className="h-full bg-hust-primary transition-all"
                  style={{ width: `${Math.round((kataBasicDone / (katakanaBasic.length || 46)) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Script Switcher + Sub-tabs */}
        <div className="mt-5 pt-4 border-t border-hust-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="inline-flex bg-hust-bg-secondary p-1 rounded-xl border border-hust-border">
            <button
              type="button"
              onClick={() => handleSwitchScript('hiragana')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                script === 'hiragana'
                  ? 'bg-hust-primary text-white shadow-sm'
                  : 'text-hust-text-secondary hover:text-hust-text-primary'
              }`}
            >
              <span className="font-jp mr-1.5">あ</span> Hiragana (104)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchScript('katakana')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                script === 'katakana'
                  ? 'bg-hust-primary text-white shadow-sm'
                  : 'text-hust-text-secondary hover:text-hust-text-primary'
              }`}
            >
              <span className="font-jp mr-1.5">ア</span> Katakana (104)
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'basic' as const, label: '46 Âm cơ bản' },
              { id: 'dakuten' as const, label: '25 Âm đục' },
              { id: 'yoon' as const, label: '33 Âm ghép' },
              { id: 'quiz' as const, label: 'Luyện Quiz 2 chiều' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                  subTab === t.id
                    ? 'bg-hust-soft-red border-hust-primary text-hust-primary'
                    : 'bg-white border-hust-border text-hust-text-secondary hover:border-hust-primary/40'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {subTab === 'quiz' ? (
        <div className="bg-white border border-hust-border rounded-2xl p-6 shadow-sm max-w-2xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-hust-border">
            <div>
              <h2 className="text-lg font-extrabold text-hust-text-primary flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-hust-primary" />
                Kiểm tra phản xạ {script === 'hiragana' ? 'Hiragana' : 'Katakana'}
              </h2>
              <p className="text-xs text-hust-text-secondary mt-0.5">
                Trả lời đúng tự động lưu tiến độ thuộc chữ cái và cộng +3 XP!
              </p>
            </div>
            <div className="flex items-center gap-3 text-sm font-bold">
              <span className="px-3 py-1 rounded-full bg-hust-soft-red text-hust-primary tabular-nums">
                Đúng: {quizScore.correct}/{quizScore.total}
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 tabular-nums">
                Combo: {quizScore.combo}🔥
              </span>
            </div>
          </div>

          {/* Mode & Scope selectors */}
          <div className="flex flex-wrap gap-2 mt-4">
            {[
              { id: 'kana_to_romaji' as const, label: 'Nhìn chữ → Chọn Romaji' },
              { id: 'romaji_to_kana' as const, label: 'Nhìn Romaji → Chọn chữ' },
              { id: 'listen_to_kana' as const, label: 'Nghe phát âm → Chọn chữ' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setQuizMode(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  quizMode === m.id
                    ? 'bg-hust-primary text-white border-hust-primary'
                    : 'bg-hust-bg-secondary text-hust-text-secondary border-hust-border hover:text-hust-text-primary'
                }`}
              >
                {m.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setQuizScope((s) => (s === 'basic' ? 'all' : 'basic'))}
              className="ml-auto px-3 py-1.5 rounded-lg text-xs font-bold border border-hust-border bg-white text-hust-text-primary hover:bg-hust-bg-secondary"
            >
              Phạm vi: {quizScope === 'basic' ? '46 âm cơ bản' : 'Cả 104 âm'}
            </button>
          </div>

          {quizQ ? (
            <div className="mt-6 text-center">
              <div className="bg-hust-light-red border border-red-100 rounded-2xl py-8 px-4 mb-6">
                {quizMode === 'kana_to_romaji' && (
                  <>
                    <div className="text-xs font-semibold text-hust-text-secondary mb-2">
                      Chữ này đọc là gì?
                    </div>
                    <div className="text-7xl font-jp font-black text-hust-primary">{quizQ.target.char}</div>
                  </>
                )}
                {quizMode === 'romaji_to_kana' && (
                  <>
                    <div className="text-xs font-semibold text-hust-text-secondary mb-2">
                      Chọn đúng ký tự {script === 'hiragana' ? 'Hiragana' : 'Katakana'} cho âm:
                    </div>
                    <div className="text-6xl font-extrabold text-hust-primary tracking-wide">{quizQ.target.romaji}</div>
                  </>
                )}
                {quizMode === 'listen_to_kana' && (
                  <div className="flex flex-col items-center gap-3">
                    <div className="text-xs font-semibold text-hust-text-secondary">
                      Bấm nút loa để nghe và chọn đúng chữ cái:
                    </div>
                    <button
                      type="button"
                      onClick={() => speakJpText(quizQ.target.char, 0.8)}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-hust-primary text-white font-bold shadow-md hover:bg-hust-primary-hover active:scale-95 transition-all"
                    >
                      <Volume2 className="w-5 h-5" />
                      Nghe lại phát âm
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {quizQ.options.map((opt) => {
                  const isTarget = opt.char === quizQ.target.char;
                  const isSelected = quizPicked === opt.char;
                  let btnStyle = 'bg-white border-hust-border hover:border-hust-primary hover:bg-hust-light-red';
                  if (quizPicked) {
                    if (isTarget) btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-800';
                    else if (isSelected) btnStyle = 'bg-red-50 border-red-500 text-red-700 animate-shake';
                    else btnStyle = 'bg-hust-bg-secondary border-hust-border opacity-55';
                  }

                  return (
                    <button
                      key={opt.char}
                      type="button"
                      disabled={Boolean(quizPicked)}
                      onClick={() => handleQuizAnswer(opt)}
                      className={`p-5 rounded-2xl border-2 font-extrabold transition-all ${btnStyle}`}
                    >
                      <div className={quizMode === 'kana_to_romaji' ? 'text-2xl' : 'text-4xl font-jp'}>
                        {quizMode === 'kana_to_romaji' ? opt.romaji : opt.char}
                      </div>
                    </button>
                  );
                })}
              </div>

              {quizPicked && (
                <div className="mt-5 p-4 rounded-xl bg-hust-bg-secondary border border-hust-border text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-hust-text-primary">
                      {quizPicked === quizQ.target.char ? 'Chính xác! 🎉' : `Chưa đúng — Đáp án là「${quizQ.target.char}」(${quizQ.target.romaji})`}
                    </div>
                    <div className="text-xs text-hust-text-secondary mt-0.5">
                      Mẹo nhớ: {quizQ.target.mnemonicVi}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={nextQuizQuestion}
                    className="px-5 py-2.5 rounded-xl bg-hust-primary text-white text-sm font-bold hover:bg-hust-primary-hover inline-flex items-center gap-1.5 shrink-0"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Câu tiếp theo
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive Kana Grid */}
          <div className="lg:col-span-7 bg-white border border-hust-border rounded-2xl p-4 sm:p-5 shadow-sm">
            {subTab === 'basic' && (
              <>
                <div className="grid grid-cols-6 gap-2 mb-2 text-center text-[11px] font-bold uppercase text-hust-text-secondary">
                  <div />
                  <div>a</div>
                  <div>i</div>
                  <div>u</div>
                  <div>e</div>
                  <div>o</div>
                </div>
                <div className="space-y-2">
                  {GOJUON_ROWS.map((r) => (
                    <div key={r.rowKey} className="grid grid-cols-6 gap-2 items-center">
                      <div className="text-[11px] font-bold text-hust-text-secondary text-right pr-1">
                        {r.label}
                      </div>
                      {r.cols.map((romaji, idx) => {
                        if (!romaji) {
                          return <div key={`${r.rowKey}-empty-${idx}`} className="h-14 sm:h-16 rounded-xl bg-hust-bg-secondary/40" />;
                        }
                        const item = basicByRowAndRomaji.get(`${r.rowKey}:${romaji}`);
                        if (!item) {
                          return <div key={`${r.rowKey}-miss-${idx}`} className="h-14 sm:h-16" />;
                        }
                        const active = selectedEntry?.char === item.char;
                        const mastered = masteredSet.has(item.char);
                        return (
                          <button
                            key={item.char}
                            type="button"
                            onClick={() => {
                              setSelectedChar(item.char);
                              speakJpText(item.char, 0.85);
                            }}
                            className={`relative h-14 sm:h-16 rounded-xl border-2 flex flex-col items-center justify-center transition-all active:scale-95 ${
                              active
                                ? 'bg-hust-primary text-white border-hust-primary shadow-md'
                                : mastered
                                  ? 'bg-emerald-50/70 border-emerald-300 text-hust-text-primary hover:border-hust-primary'
                                  : 'bg-white border-hust-border text-hust-text-primary hover:border-hust-primary hover:bg-hust-light-red'
                            }`}
                          >
                            {mastered && (
                              <CheckCircle2
                                className={`w-3.5 h-3.5 absolute top-1 right-1 ${
                                  active ? 'text-white' : 'text-emerald-600'
                                }`}
                              />
                            )}
                            <span className="text-xl sm:text-2xl font-jp font-bold leading-none">{item.char}</span>
                            <span className={`text-[10px] font-semibold mt-1 ${active ? 'text-red-100' : 'text-hust-text-secondary'}`}>
                              {item.romaji}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </>
            )}

            {subTab === 'dakuten' && (
              <div>
                <p className="text-xs text-hust-text-secondary mb-3">
                  25 âm đục (thêm dấu <strong>゛</strong> tenten) &amp; âm bán đục (thêm dấu <strong>゜</strong> maru). Bấm từng ô để nghe và luyện viết!
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {dakutenItems.map((item) => {
                    const active = selectedEntry?.char === item.char;
                    const mastered = masteredSet.has(item.char);
                    return (
                      <button
                        key={item.char}
                        type="button"
                        onClick={() => {
                          setSelectedChar(item.char);
                          speakJpText(item.char, 0.85);
                        }}
                        className={`relative h-16 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                          active
                            ? 'bg-hust-primary text-white border-hust-primary shadow-md'
                            : mastered
                              ? 'bg-emerald-50/70 border-emerald-300 text-hust-text-primary hover:border-hust-primary'
                              : 'bg-white border-hust-border hover:border-hust-primary hover:bg-hust-light-red'
                        }`}
                      >
                        {mastered && (
                          <CheckCircle2 className={`w-3.5 h-3.5 absolute top-1 right-1 ${active ? 'text-white' : 'text-emerald-600'}`} />
                        )}
                        <span className="text-2xl font-jp font-bold leading-none">{item.char}</span>
                        <span className={`text-[10px] font-semibold mt-1 ${active ? 'text-red-100' : 'text-hust-text-secondary'}`}>
                          {item.romaji}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {subTab === 'yoon' && (
              <div>
                <p className="text-xs text-hust-text-secondary mb-3">
                  33 âm ghép (拗音 Yoon): ghép cột い với chữ nhỏ ゃ/ゅ/ょ (hoặc ャ/ュ/ョ) đọc liền thành 1 âm tiết.
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {yoonItems.map((item) => {
                    const active = selectedEntry?.char === item.char;
                    const mastered = masteredSet.has(item.char);
                    return (
                      <button
                        key={item.char}
                        type="button"
                        onClick={() => {
                          setSelectedChar(item.char);
                          speakJpText(item.char, 0.85);
                        }}
                        className={`relative h-16 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                          active
                            ? 'bg-hust-primary text-white border-hust-primary shadow-md'
                            : mastered
                              ? 'bg-emerald-50/70 border-emerald-300 text-hust-text-primary hover:border-hust-primary'
                              : 'bg-white border-hust-border hover:border-hust-primary hover:bg-hust-light-red'
                        }`}
                      >
                        {mastered && (
                          <CheckCircle2 className={`w-3.5 h-3.5 absolute top-1 right-1 ${active ? 'text-white' : 'text-emerald-600'}`} />
                        )}
                        <span className="text-2xl font-jp font-bold leading-none">{item.char}</span>
                        <span className={`text-xs font-semibold mt-1 ${active ? 'text-red-100' : 'text-hust-text-secondary'}`}>
                          {item.romaji}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right: Detail Inspector + Mnemonic + Freehand Writing Studio */}
          {selectedEntry && (
            <div className="lg:col-span-5 bg-white border border-hust-border rounded-2xl p-5 shadow-sm lg:sticky lg:top-20 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-hust-light-red border-2 border-hust-primary/20 flex items-center justify-center text-5xl font-jp font-black text-hust-primary">
                    {selectedEntry.char}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-extrabold text-hust-text-primary">{selectedEntry.romaji}</span>
                      <span className="px-2 py-0.5 rounded-md bg-hust-bg-secondary border border-hust-border text-[11px] font-bold text-hust-text-secondary">
                        {selectedEntry.strokes} nét
                      </span>
                    </div>
                    {twinEntry && (
                      <button
                        type="button"
                        onClick={() => handleSwitchScript(script === 'hiragana' ? 'katakana' : 'hiragana')}
                        className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-hust-primary hover:underline"
                      >
                        Cặp {script === 'hiragana' ? 'Katakana' : 'Hiragana'}:{' '}
                        <span className="font-jp text-sm font-extrabold">{twinEntry.char}</span>
                      </button>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      <AudioSpeakerButton text={selectedEntry.char} rate={0.85} size="sm" label="Nghe chuẩn" />
                      <AudioSpeakerButton text={selectedEntry.char} rate={0.55} size="sm" label="Chậm" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Mnemonic */}
              <div className="p-3.5 rounded-xl bg-hust-light-red border border-red-100">
                <div className="text-[11px] font-bold uppercase tracking-wider text-hust-primary mb-1">
                  Mẹo ghi nhớ siêu tốc
                </div>
                <p className="text-sm text-hust-text-primary leading-relaxed">{selectedEntry.mnemonicVi}</p>
              </div>

              {/* Confusable pair alert if applicable */}
              {CONFUSABLE_HINTS[selectedEntry.char] && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-900 font-medium">{CONFUSABLE_HINTS[selectedEntry.char]}</p>
                </div>
              )}

              {/* Example Word */}
              <div className="p-3.5 rounded-xl bg-hust-bg-secondary border border-hust-border flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase text-hust-text-secondary">Từ vựng minh họa</div>
                  <div className="text-base font-jp font-extrabold text-hust-text-primary mt-0.5">
                    {selectedEntry.exampleWord}
                  </div>
                  <div className="text-xs text-hust-text-secondary">{selectedEntry.exampleMeaningVi}</div>
                </div>
                <AudioSpeakerButton text={selectedEntry.exampleWord.split(' ')[0]} rate={0.85} size="md" />
              </div>

              {/* Interactive Freehand Writing Canvas */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-extrabold text-hust-text-primary flex items-center gap-1.5">
                    <PenTool className="w-4 h-4 text-hust-primary" />
                    Bảng tập viết trực tiếp (Vẽ bằng chuột / ngón tay)
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowGhost((g) => !g)}
                      className="p-1.5 rounded-lg border border-hust-border text-hust-text-secondary hover:text-hust-primary"
                      title={showGhost ? 'Ẩn chữ mẫu mờ' : 'Hiện chữ mẫu mờ'}
                    >
                      {showGhost ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="px-2.5 py-1 rounded-lg border border-hust-border text-xs font-bold text-hust-text-secondary hover:text-hust-primary inline-flex items-center gap-1"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      Xóa
                    </button>
                  </div>
                </div>

                <div className="relative mx-auto w-[240px] h-[240px] rounded-2xl border-2 border-dashed border-hust-border bg-[#FFFDFD] overflow-hidden select-none touch-none">
                  {/* Crosshair guide lines */}
                  <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-red-200" />
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-red-200" />
                  {/* Ghost watermark */}
                  {showGhost && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-jp font-bold text-[150px] text-hust-primary/12 select-none leading-none">
                      {selectedEntry.char}
                    </div>
                  )}
                  <canvas
                    ref={canvasRef}
                    width={240}
                    height={240}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                    className="relative z-10 w-full h-full cursor-crosshair"
                  />
                </div>
                {!hasInk && (
                  <p className="text-[11px] text-center text-hust-text-secondary mt-1.5">
                    Hãy tô theo nét chữ mẫu mờ ở trên để ghi nhớ bằng trí nhớ cơ bắp.
                  </p>
                )}
              </div>

              {/* Save Mastery Button */}
              <button
                type="button"
                disabled={savingMastery}
                onClick={() => void handleMarkMastered(selectedEntry)}
                className={`w-full py-3 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${
                  masteredSet.has(selectedEntry.char)
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-hust-primary hover:bg-hust-primary-hover text-white shadow-sm'
                }`}
              >
                {masteredSet.has(selectedEntry.char) ? (
                  <>
                    <Award className="w-4 h-4" />
                    Đã thuộc「{selectedEntry.char}」— Luyện thêm (+3 XP)
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Đánh dấu đã thuộc「{selectedEntry.char}」(+3 XP)
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
