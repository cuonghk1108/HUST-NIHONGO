import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  MessageSquareQuote,
  Radio,
  Volume2,
  Square,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sliders,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import {
  v3Api,
  type IdiomItem,
  type NoiseScenario,
  type OnomatopoeiaItem,
} from '../api/v3Api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';

type ExprTab = 'onomatopoeia' | 'idioms' | 'noise';

interface AmbientController {
  stop: () => void;
  setVolume: (vol: number) => void;
}

function createAmbientNoise(env: NoiseScenario['env'], volumePercent: number): AmbientController | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  const sampleRate = ctx.sampleRate;
  const durationSec = 3;
  const buffer = ctx.createBuffer(1, sampleRate * durationSec, sampleRate);
  const data = buffer.getChannelData(0);

  // Pink-ish noise generation for natural ambient floor (never harsh white noise)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < data.length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
    b6 = white * 0.115926;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  if (env === 'train') {
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    filter.Q.value = 1.6;
  } else if (env === 'airport') {
    filter.type = 'bandpass';
    filter.frequency.value = 550;
    filter.Q.value = 0.7;
  } else if (env === 'cafe') {
    filter.type = 'bandpass';
    filter.frequency.value = 950;
    filter.Q.value = 0.9;
  } else {
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    filter.Q.value = 0.5;
  }

  const gainNode = ctx.createGain();
  const mappedGain = Math.max(0, Math.min(0.45, (volumePercent / 100) * 0.85));
  gainNode.gain.setValueAtTime(mappedGain, ctx.currentTime);

  // Subtle low-frequency train rail rumble modulation for train environment
  let lfo: OscillatorNode | null = null;
  if (env === 'train') {
    lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 2.6;
    lfoGain.gain.value = 80;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
  }

  source.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);
  source.start();

  return {
    setVolume: (volPct: number) => {
      try {
        const nextGain = Math.max(0, Math.min(0.45, (volPct / 100) * 0.85));
        gainNode.gain.setTargetAtTime(nextGain, ctx.currentTime, 0.05);
      } catch {
        // context already closed
      }
    },
    stop: () => {
      try {
        source.stop();
        lfo?.stop();
        void ctx.close();
      } catch {
        // already stopped
      }
    },
  };
}

export const ExpressionsAndNoisePage: React.FC = () => {
  const { showToast } = useAuth();
  const [tab, setTab] = useState<ExprTab>('onomatopoeia');
  const [loading, setLoading] = useState(true);

  const [onomatopoeia, setOnomatopoeia] = useState<OnomatopoeiaItem[]>([]);
  const [idioms, setIdioms] = useState<IdiomItem[]>([]);
  const [scenarios, setScenarios] = useState<NoiseScenario[]>([]);

  // Onomatopoeia filters & quiz
  const [onoCategory, setOnoCategory] = useState<string>('ALL');
  const [onoQuizOpen, setOnoQuizOpen] = useState(false);
  const [onoQuizIdx, setOnoQuizIdx] = useState(0);
  const [onoPicked, setOnoPicked] = useState<string | null>(null);

  // Idiom quiz
  const [idiomQuizOpen, setIdiomQuizOpen] = useState(false);
  const [idiomQuizIdx, setIdiomQuizIdx] = useState(0);
  const [idiomPicked, setIdiomPicked] = useState<string | null>(null);

  // Noise Listening Trainer state
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const [noiseLevel, setNoiseLevel] = useState(22);
  const [speechRate, setSpeechRate] = useState(0.9);
  const [isPlayingNoise, setIsPlayingNoise] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [noisePickedIdx, setNoisePickedIdx] = useState<number | null>(null);
  const ambientRef = useRef<AmbientController | null>(null);

  const stopNoisePlayback = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    ambientRef.current?.stop();
    ambientRef.current = null;
    setIsPlayingNoise(false);
  }, []);

  useEffect(() => {
    return () => {
      stopNoisePlayback();
    };
  }, [stopNoisePlayback]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const [oRes, iRes, nRes] = await Promise.all([
          v3Api.getOnomatopoeia(),
          v3Api.getIdioms(),
          v3Api.getNoiseListening(),
        ]);
        if (!mounted) return;
        setOnomatopoeia(oRes.items);
        setIdioms(iRes.items);
        setScenarios(nRes.scenarios);
      } catch {
        showToast('Không thể tải dữ liệu Tượng thanh, Thành ngữ & Luyện nghe.', 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [showToast]);

  const categories = useMemo(() => {
    const set = new Set(onomatopoeia.map((o) => o.category));
    return ['ALL', ...Array.from(set)];
  }, [onomatopoeia]);

  const filteredOno = useMemo(() => {
    if (onoCategory === 'ALL') return onomatopoeia;
    return onomatopoeia.filter((o) => o.category === onoCategory);
  }, [onomatopoeia, onoCategory]);

  // Deterministic quiz options for current index
  const onoQuizItem = onomatopoeia[onoQuizIdx % Math.max(1, onomatopoeia.length)] ?? null;
  const onoQuizOptions = useMemo(() => {
    if (!onoQuizItem || onomatopoeia.length < 4) return [];
    const others = onomatopoeia
      .filter((x) => x.id !== onoQuizItem.id)
      .slice((onoQuizIdx * 3) % Math.max(1, onomatopoeia.length - 3), ((onoQuizIdx * 3) % Math.max(1, onomatopoeia.length - 3)) + 3);
    const list = [onoQuizItem, ...others];
    // Deterministic rotate
    const rot = onoQuizIdx % list.length;
    return [...list.slice(rot), ...list.slice(0, rot)];
  }, [onoQuizItem, onomatopoeia, onoQuizIdx]);

  const idiomQuizItem = idioms[idiomQuizIdx % Math.max(1, idioms.length)] ?? null;
  const idiomQuizOptions = useMemo(() => {
    if (!idiomQuizItem || idioms.length < 4) return [];
    const others = idioms.filter((x) => x.id !== idiomQuizItem.id);
    const start = (idiomQuizIdx * 2) % Math.max(1, others.length - 2);
    const list = [idiomQuizItem, others[start], others[(start + 1) % others.length], others[(start + 2) % others.length]];
    const rot = idiomQuizIdx % list.length;
    return [...list.slice(rot), ...list.slice(0, rot)];
  }, [idiomQuizItem, idioms, idiomQuizIdx]);

  const currentScenario = scenarios[activeScenarioIdx] ?? null;

  const handlePlayNoiseScenario = () => {
    if (!currentScenario) return;
    stopNoisePlayback();

    const ambient = noiseLevel > 0 ? createAmbientNoise(currentScenario.env, noiseLevel) : null;
    ambientRef.current = ambient;
    setIsPlayingNoise(true);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(currentScenario.audioJp);
      utter.lang = 'ja-JP';
      utter.rate = speechRate;
      const voices = window.speechSynthesis.getVoices();
      const ja = voices.find((v) => v.lang.toLowerCase().includes('ja'));
      if (ja) utter.voice = ja;
      utter.onend = () => {
        window.setTimeout(() => stopNoisePlayback(), 450);
      };
      utter.onerror = () => {
        stopNoisePlayback();
      };
      window.speechSynthesis.speak(utter);
    } else {
      showToast('Trình duyệt không hỗ trợ Web Speech TTS, đang phát âm thanh môi trường.', 'info');
    }
  };

  useEffect(() => {
    ambientRef.current?.setVolume(noiseLevel);
  }, [noiseLevel]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6 space-y-4">
        <div className="h-32 rounded-2xl bg-hust-bg-secondary animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-44 rounded-2xl bg-hust-bg-secondary animate-pulse" />
          <div className="h-44 rounded-2xl bg-hust-bg-secondary animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-white border border-hust-border rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-hust-soft-red text-hust-primary text-xs font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Tiếng Nhật Tự Nhiên Như Người Bản Xứ
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-hust-text-primary tracking-tight">
          Tượng Thanh – Thành Ngữ &amp; Nghe Môi Trường Thực Tế
        </h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Chinh phục 3 rào cản khó nhất của người Việt học tiếng Nhật: từ tượng thanh (擬音語), thành ngữ nghĩa bóng (慣用句) và nghe loa thông báo có nhiễu nền thực tế tại Nhật.
        </p>

        {/* Main 3 Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: 'onomatopoeia' as const, label: `Tượng thanh – Tượng hình (${onomatopoeia.length})`, icon: <Sparkles className="w-4 h-4" /> },
            { id: 'idioms' as const, label: `Thành ngữ & Tục ngữ (${idioms.length})`, icon: <MessageSquareQuote className="w-4 h-4" /> },
            { id: 'noise' as const, label: `Luyện nghe Nhiễu nền (${scenarios.length})`, icon: <Radio className="w-4 h-4" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                if (tab === 'noise' && t.id !== 'noise') stopNoisePlayback();
                setTab(t.id);
              }}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 border transition-all ${
                tab === t.id
                  ? 'bg-hust-primary text-white border-hust-primary shadow-sm'
                  : 'bg-hust-bg-secondary text-hust-text-secondary border-hust-border hover:text-hust-text-primary'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: ONOMATOPOEIA LAB */}
      {tab === 'onomatopoeia' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setOnoCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                    onoCategory === cat
                      ? 'bg-hust-primary text-white border-hust-primary'
                      : 'bg-white text-hust-text-secondary border-hust-border hover:border-hust-primary'
                  }`}
                >
                  {cat === 'ALL' ? 'Tất cả chủ đề' : cat}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setOnoQuizOpen((v) => !v);
                setOnoPicked(null);
              }}
              className="px-4 py-2 rounded-xl bg-hust-soft-red text-hust-primary border border-red-200 text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-red-100"
            >
              <HelpCircle className="w-4 h-4" />
              {onoQuizOpen ? 'Đóng bài Quiz nhanh' : 'Luyện Quiz chọn từ theo ngữ cảnh'}
            </button>
          </div>

          {onoQuizOpen && onoQuizItem && (
            <div className="bg-hust-light-red border-2 border-hust-primary/20 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase text-hust-primary">
                  Quiz Ngữ Cảnh Tượng Thanh ({(onoQuizIdx % onomatopoeia.length) + 1}/{onomatopoeia.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOnoQuizIdx((i) => i + 1);
                    setOnoPicked(null);
                  }}
                  className="text-xs font-bold text-hust-primary inline-flex items-center gap-1 hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Câu tiếp theo
                </button>
              </div>
              <div className="bg-white rounded-xl p-4 border border-red-100">
                <div className="text-sm font-bold text-hust-text-primary">
                  Từ tượng thanh nào mang nghĩa: <span className="text-hust-primary">“{onoQuizItem.meaningVi}”</span>?
                </div>
                <div className="text-xs text-hust-text-secondary mt-1">Gợi ý sắc thái: {onoQuizItem.nuanceVi}</div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {onoQuizOptions.map((opt) => {
                  const isCorrect = opt.id === onoQuizItem.id;
                  const isPicked = onoPicked === opt.id;
                  let cls = 'bg-white border-hust-border hover:border-hust-primary';
                  if (onoPicked) {
                    if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-800';
                    else if (isPicked) cls = 'bg-red-50 border-red-500 text-red-700';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(onoPicked)}
                      onClick={() => setOnoPicked(opt.id)}
                      className={`p-3 rounded-xl border-2 font-jp font-extrabold text-base transition-all ${cls}`}
                    >
                      {opt.icon} {opt.word}
                    </button>
                  );
                })}
              </div>
              {onoPicked && (
                <div className="text-xs font-semibold text-hust-text-primary bg-white rounded-xl p-3 border border-hust-border">
                  Ví dụ thực tế: <span className="font-jp font-bold text-hust-primary">{onoQuizItem.exampleJp}</span> — {onoQuizItem.exampleVi}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOno.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-hust-border rounded-2xl p-5 shadow-sm hover:border-hust-primary/40 transition-all space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-hust-light-red flex items-center justify-center text-2xl shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-jp font-black text-hust-primary">{item.word}</h3>
                        <span className="px-2 py-0.5 rounded-md bg-hust-soft-red text-hust-primary text-[11px] font-bold">
                          {item.level}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-hust-text-secondary">{item.category}</div>
                    </div>
                  </div>
                  <AudioSpeakerButton text={item.word.split('/')[0].trim()} size="sm" />
                </div>

                <div className="text-sm font-bold text-hust-text-primary">{item.meaningVi}</div>
                <p className="text-xs text-hust-text-secondary leading-relaxed">{item.nuanceVi}</p>

                <div className="p-3 rounded-xl bg-hust-bg-secondary border border-hust-border flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-jp font-semibold text-hust-text-primary">{item.exampleJp}</div>
                    <div className="text-xs text-hust-text-secondary mt-1">{item.exampleVi}</div>
                  </div>
                  <AudioSpeakerButton text={item.exampleJp} size="sm" className="shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: IDIOMS & BODY-PART EXPRESSIONS */}
      {tab === 'idioms' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-hust-text-secondary">
              So sánh trực quan <strong>Nghĩa đen (từng chữ)</strong> ↔ <strong>Nghĩa bóng bản xứ</strong> giúp nhớ lâu không nhầm lẫn trong đề đọc hiểu JLPT N3–N2.
            </p>
            <button
              type="button"
              onClick={() => {
                setIdiomQuizOpen((v) => !v);
                setIdiomPicked(null);
              }}
              className="px-4 py-2 rounded-xl bg-hust-soft-red text-hust-primary border border-red-200 text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 hover:bg-red-100"
            >
              <HelpCircle className="w-4 h-4" />
              {idiomQuizOpen ? 'Đóng Quiz' : 'Quiz Giải mã Nghĩa bóng'}
            </button>
          </div>

          {idiomQuizOpen && idiomQuizItem && (
            <div className="bg-hust-light-red border-2 border-hust-primary/20 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase text-hust-primary">
                  Thử thách Thành ngữ Nhật Bản ({(idiomQuizIdx % idioms.length) + 1}/{idioms.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIdiomQuizIdx((i) => i + 1);
                    setIdiomPicked(null);
                  }}
                  className="text-xs font-bold text-hust-primary inline-flex items-center gap-1 hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Câu tiếp theo
                </button>
              </div>
              <div className="bg-white rounded-xl p-4 border border-red-100 flex items-center justify-between">
                <div>
                  <div className="text-2xl font-jp font-black text-hust-primary">{idiomQuizItem.jp}</div>
                  <div className="text-xs text-hust-text-secondary">
                    ({idiomQuizItem.reading}) — Nghĩa đen: “{idiomQuizItem.literalVi}”
                  </div>
                </div>
                <AudioSpeakerButton text={idiomQuizItem.jp} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {idiomQuizOptions.map((opt) => {
                  const isCorrect = opt.id === idiomQuizItem.id;
                  const isPicked = idiomPicked === opt.id;
                  let cls = 'bg-white border-hust-border hover:border-hust-primary';
                  if (idiomPicked) {
                    if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                    else if (isPicked) cls = 'bg-red-50 border-red-500 text-red-800';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(idiomPicked)}
                      onClick={() => setIdiomPicked(opt.id)}
                      className={`p-3.5 rounded-xl border-2 text-left text-sm font-bold transition-all ${cls}`}
                    >
                      {opt.figurativeVi}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {idioms.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-hust-border rounded-2xl p-5 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xl font-jp font-black text-hust-text-primary">{item.jp}</span>
                      <span className="px-2 py-0.5 rounded-md bg-hust-soft-red text-hust-primary text-[11px] font-bold">
                        {item.level}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-hust-bg-secondary border border-hust-border text-[11px] font-semibold text-hust-text-secondary">
                        {item.bodyPart}
                      </span>
                    </div>
                    <div className="text-xs font-jp text-hust-text-secondary mt-0.5">{item.reading}</div>
                  </div>
                  <AudioSpeakerButton text={item.jp} size="sm" />
                </div>

                {/* Literal vs Figurative contrast */}
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1.4fr] items-center gap-2 p-3 rounded-xl bg-hust-light-red border border-red-100">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-hust-text-secondary">Nghĩa đen</div>
                    <div className="text-xs font-semibold text-hust-text-primary">{item.literalVi}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-hust-primary hidden sm:block" />
                  <div>
                    <div className="text-[10px] font-bold uppercase text-hust-primary">Nghĩa bóng bản xứ</div>
                    <div className="text-sm font-extrabold text-hust-primary">{item.figurativeVi}</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-hust-bg-secondary border border-hust-border flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-jp font-semibold text-hust-text-primary">{item.exampleJp}</div>
                    <div className="text-xs text-hust-text-secondary mt-1">{item.exampleVi}</div>
                  </div>
                  <AudioSpeakerButton text={item.exampleJp} size="sm" className="shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: REAL-LIFE AMBIENT NOISE LISTENING TRAINER */}
      {tab === 'noise' && currentScenario && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Scenario selector list */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="text-xs font-extrabold uppercase text-hust-text-secondary px-1">
              Chọn tình huống thực tế tại Nhật
            </div>
            {scenarios.map((sc, idx) => {
              const active = idx === activeScenarioIdx;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    stopNoisePlayback();
                    setActiveScenarioIdx(idx);
                    setShowTranscript(false);
                    setNoisePickedIdx(null);
                  }}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                    active
                      ? 'bg-hust-light-red border-hust-primary shadow-sm'
                      : 'bg-white border-hust-border hover:border-hust-primary/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-hust-soft-red text-hust-primary">
                      {sc.level}
                    </span>
                    <span className="text-[11px] font-semibold text-hust-text-secondary">{sc.envLabelVi}</span>
                  </div>
                  <div className="text-sm font-extrabold text-hust-text-primary mt-1.5">{sc.title}</div>
                </button>
              );
            })}
          </div>

          {/* Active Noise Audio Lab & Quiz */}
          <div className="lg:col-span-8 bg-white border border-hust-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-hust-primary uppercase tracking-wider">
                  {currentScenario.envLabelVi} • Trình độ {currentScenario.level}
                </div>
                <h2 className="text-xl font-extrabold text-hust-text-primary mt-1">{currentScenario.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="px-3.5 py-2 rounded-xl border border-hust-border bg-hust-bg-secondary text-xs font-bold text-hust-text-primary inline-flex items-center gap-1.5 hover:border-hust-primary"
              >
                {showTranscript ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showTranscript ? 'Ẩn kịch bản' : 'Xem kịch bản & Dịch Việt'}
              </button>
            </div>

            {/* Web Audio Mixer Controls */}
            <div className="p-4 sm:p-5 rounded-2xl bg-hust-bg-secondary border border-hust-border space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePlayNoiseScenario}
                    className="px-5 py-3 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm active:scale-95 transition-all"
                  >
                    <Volume2 className="w-4 h-4" />
                    {isPlayingNoise ? 'Đang phát loa + nhiễu nền...' : 'Phát loa thông báo + Nhiễu nền'}
                  </button>
                  {isPlayingNoise && (
                    <button
                      type="button"
                      onClick={stopNoisePlayback}
                      className="px-4 py-3 rounded-xl bg-white border border-hust-border text-hust-text-primary font-bold text-sm inline-flex items-center gap-1.5 hover:bg-red-50 hover:text-hust-primary"
                    >
                      <Square className="w-4 h-4 fill-current" />
                      Dừng
                    </button>
                  )}
                </div>

                {/* Speed Pills */}
                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-hust-border">
                  {[0.75, 0.9, 1.05].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSpeechRate(r)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        speechRate === r
                          ? 'bg-hust-primary text-white'
                          : 'text-hust-text-secondary hover:text-hust-text-primary'
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Ambient Noise Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5 text-hust-text-primary">
                    <Sliders className="w-3.5 h-3.5 text-hust-primary" />
                    Mức âm thanh nhiễu môi trường (Web Audio API)
                  </span>
                  <span className="text-hust-primary tabular-nums">
                    {noiseLevel}% {noiseLevel === 0 ? '(Phòng yên tĩnh)' : noiseLevel <= 15 ? '(Nhiễu nhẹ)' : noiseLevel <= 28 ? '(Thực tế)' : '(Giờ cao điểm!)'}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={2}
                  value={noiseLevel}
                  onChange={(e) => setNoiseLevel(Number(e.target.value))}
                  className="w-full accent-[#C8102E] cursor-pointer"
                />
              </div>
            </div>

            {/* Optional Transcript Reveal */}
            {showTranscript && (
              <div className="p-4 rounded-2xl bg-hust-light-red border border-red-100 space-y-2 animate-fade-in">
                <div className="text-xs font-extrabold uppercase text-hust-primary">Kịch bản thông báo</div>
                <p className="text-base font-jp font-bold text-hust-text-primary leading-relaxed">
                  {currentScenario.audioJp}
                </p>
                <p className="text-xs font-jp text-hust-text-secondary leading-relaxed">
                  {currentScenario.reading}
                </p>
                <p className="text-sm text-hust-text-primary pt-1 border-t border-red-100">
                  <strong>Dịch tiếng Việt:</strong> {currentScenario.translationVi}
                </p>
              </div>
            )}

            {/* Listening Comprehension Check */}
            <div className="space-y-3 pt-2">
              <div className="text-sm font-extrabold text-hust-text-primary">
                Câu hỏi nghe hiểu: {currentScenario.question}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentScenario.options.map((opt, idx) => {
                  const isCorrect = idx === currentScenario.correctIndex;
                  const isPicked = noisePickedIdx === idx;
                  let style = 'bg-white border-hust-border hover:border-hust-primary';
                  if (noisePickedIdx !== null) {
                    if (isCorrect) style = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                    else if (isPicked) style = 'bg-red-50 border-red-500 text-red-800';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setNoisePickedIdx(idx)}
                      className={`p-3.5 rounded-xl border-2 text-left text-sm font-bold flex items-center justify-between gap-2 transition-all ${style}`}
                    >
                      <span>{opt}</span>
                      {noisePickedIdx !== null && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      {noisePickedIdx !== null && isPicked && !isCorrect && <XCircle className="w-4 h-4 text-red-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {noisePickedIdx !== null && (
                <div className="text-xs font-semibold text-hust-text-secondary">
                  {noisePickedIdx === currentScenario.correctIndex
                    ? 'Chuẩn xác! Bạn đã bắt đúng thông tin quan trọng giữa môi trường nhiễu nền.'
                    : 'Chưa chính xác — Hãy thử giảm thanh trượt nhiễu hoặc mở kịch bản để nghe lại nhé!'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
