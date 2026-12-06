import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Flower2,
  Timer,
  Share2,
  Coins,
  Flame,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Download,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  Check,
} from 'lucide-react';
import {
  v3Api,
  type SakuraGardenItem,
  type TreeStageInfo,
} from '../api/v3Api.ts';
import { useAuth } from '../context/AuthContext.tsx';

type GardenTab = 'garden' | 'pomodoro' | 'share';
type FocusSound = 'silent' | 'rain' | 'library';

interface FocusAudioEngine {
  stop: () => void;
}

function startFocusSoundscape(mode: FocusSound): FocusAudioEngine | null {
  if (mode === 'silent' || typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * 4, sampleRate);
  const out = buffer.getChannelData(0);

  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < out.length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
    b6 = white * 0.115926;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = mode === 'rain' ? 'bandpass' : 'lowpass';
  filter.frequency.value = mode === 'rain' ? 1100 : 380;
  filter.Q.value = mode === 'rain' ? 0.55 : 0.7;

  const gain = ctx.createGain();
  gain.gain.value = mode === 'rain' ? 0.22 : 0.16;

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();

  return {
    stop: () => {
      try {
        src.stop();
        void ctx.close();
      } catch {
        // closed
      }
    },
  };
}

export const GardenAndFocusPage: React.FC = () => {
  const { user, isAuthenticated, showToast, refreshUser } = useAuth();
  const [tab, setTab] = useState<GardenTab>('garden');

  // 1. Sakura Garden state
  const [catalog, setCatalog] = useState<SakuraGardenItem[]>([]);
  const [unlockedCodes, setUnlockedCodes] = useState<string[]>([]);
  const [coins, setCoins] = useState(0);
  const [xp, setXp] = useState(0);
  const [totalStudyMinutes, setTotalStudyMinutes] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [treeStage, setTreeStage] = useState<TreeStageInfo>({
    stage: 0,
    title: 'Hạt Mầm Anh Đào (種)',
    descriptionVi: 'Hoàn thành bài học đầu tiên để tưới nước cho cây anh đào nảy lộc!',
    bloomPercent: 5,
    nextStageDays: 1,
  });
  const [buyingCode, setBuyingCode] = useState<string | null>(null);

  // 2. Pomodoro Timer state
  const [preset, setPreset] = useState<'25_5' | '50_10'>('25_5');
  const [phase, setPhase] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [elapsedFocusSec, setElapsedFocusSec] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [soundscape, setSoundscape] = useState<FocusSound>('rain');
  const [loggingPomodoro, setLoggingPomodoro] = useState(false);
  const audioRef = useRef<FocusAudioEngine | null>(null);

  // 3. Shareable Achievement PNG Card state
  const cardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cardHeadline, setCardHeadline] = useState('Chinh phục Tiếng Nhật Bách Khoa');
  const [cardTheme, setCardTheme] = useState<'hust-red' | 'sakura-white'>('hust-red');

  const loadGarden = useCallback(async () => {
    try {
      const res = await v3Api.getGarden();
      setCatalog(res.catalog);
      setUnlockedCodes(res.unlockedCodes);
      setCoins(res.coins);
      setXp(res.xp);
      setTotalStudyMinutes(res.totalStudyMinutes);
      setCurrentStreak(res.currentStreak);
      setLongestStreak(res.longestStreak);
      setTreeStage(res.treeStage);
    } catch {
      showToast('Không thể tải dữ liệu Vườn Sakura.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    void loadGarden();
  }, [loadGarden]);

  // Stop ambient sound on unmount
  useEffect(() => {
    return () => {
      audioRef.current?.stop();
      audioRef.current = null;
    };
  }, []);

  // Control Web Audio focus soundscape while running
  useEffect(() => {
    audioRef.current?.stop();
    audioRef.current = null;
    if (isRunning && phase === 'focus' && soundscape !== 'silent') {
      audioRef.current = startFocusSoundscape(soundscape);
    }
  }, [isRunning, phase, soundscape]);

  const logCompletedMinutes = useCallback(
    async (minutesToLog: number) => {
      const safeMin = Math.max(1, Math.min(120, Math.round(minutesToLog)));
      if (!isAuthenticated) {
        showToast(`Hoàn thành ${safeMin} phút tập trung! Đăng nhập để lưu vào lịch sử học & nhận XP.`, 'info');
        return;
      }
      try {
        setLoggingPomodoro(true);
        const res = await v3Api.completePomodoro({
          minutes: safeMin,
          modeLabel: preset === '25_5' ? 'Pomodoro 25/5' : 'Chuyên sâu 50/10',
          soundscape,
        });
        setTotalStudyMinutes(res.totalStudyMinutes);
        setXp(res.totalXp);
        setCoins(res.totalCoins);
        showToast(
          `Đã lưu ${res.minutesLogged} phút tập trung! +${res.xpEarned} XP & +${res.coinsEarned} Coin 🍅`,
          'success'
        );
        void refreshUser();
      } catch {
        showToast('Không thể lưu phiên Pomodoro.', 'error');
      } finally {
        setLoggingPomodoro(false);
      }
    },
    [isAuthenticated, preset, soundscape, showToast, refreshUser]
  );

  // Countdown tick
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (phase === 'focus') {
            const fullMinutes = preset === '25_5' ? 25 : 50;
            void logCompletedMinutes(fullMinutes);
            setElapsedFocusSec(0);
            setPhase('break');
            return (preset === '25_5' ? 5 : 10) * 60;
          } else {
            showToast('Hết giờ nghỉ! Sẵn sàng cho phiên tập trung tiếp theo.', 'info');
            setPhase('focus');
            return (preset === '25_5' ? 25 : 50) * 60;
          }
        }
        return prev - 1;
      });
      if (phase === 'focus') {
        setElapsedFocusSec((e) => e + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, phase, preset, logCompletedMinutes, showToast]);

  const applyPreset = (nextPreset: '25_5' | '50_10', nextPhase: 'focus' | 'break' = 'focus') => {
    setIsRunning(false);
    setPreset(nextPreset);
    setPhase(nextPhase);
    setElapsedFocusSec(0);
    const mins =
      nextPhase === 'focus'
        ? nextPreset === '25_5'
          ? 25
          : 50
        : nextPreset === '25_5'
          ? 5
          : 10;
    setSecondsLeft(mins * 60);
  };

  const handleBuyItem = async (item: SakuraGardenItem) => {
    if (!isAuthenticated) {
      showToast('Vui lòng đăng nhập để dùng Coin mở khóa vật phẩm Vườn Sakura.', 'info');
      return;
    }
    try {
      setBuyingCode(item.code);
      const res = await v3Api.buyGardenItem(item.code);
      setCoins(res.coinsRemaining);
      setUnlockedCodes(res.unlockedCodes);
      showToast(`Đã mở khóa "${item.name}" trong Vườn Sakura! 🌸`, 'success');
      void refreshUser();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Không đủ Coin hoặc đã sở hữu vật phẩm này.';
      showToast(msg, 'error');
    } finally {
      setBuyingCode(null);
    }
  };

  // Draw High-Res 1200x630 PNG Achievement Card on Canvas
  const drawAchievementCard = useCallback(() => {
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1200;
    const H = 630;
    ctx.clearRect(0, 0, W, H);

    const isRedTheme = cardTheme === 'hust-red';

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (isRedTheme) {
      bg.addColorStop(0, '#C8102E');
      bg.addColorStop(1, '#8D0A1F');
    } else {
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(1, '#FFF1F3');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle decorative Sakura circles
    ctx.save();
    ctx.fillStyle = isRedTheme ? 'rgba(255,255,255,0.07)' : 'rgba(200,16,46,0.06)';
    ctx.beginPath();
    ctx.arc(1060, 110, 170, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(130, 540, 140, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Inner Card Frame
    ctx.save();
    ctx.fillStyle = isRedTheme ? 'rgba(255,255,255,0.97)' : '#FFFFFF';
    ctx.strokeStyle = isRedTheme ? 'rgba(255,255,255,0.2)' : '#C8102E';
    ctx.lineWidth = isRedTheme ? 2 : 4;
    const pad = 42;
    ctx.beginPath();
    ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, 28);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Top Red Accent Bar inside card
    ctx.fillStyle = '#C8102E';
    ctx.beginPath();
    ctx.roundRect(pad + 36, pad + 34, 188, 38, 19);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('HUST NIHONGO', pad + 60, pad + 59);

    ctx.fillStyle = '#737780';
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Master Japanese. One Day at a Time.', pad + 244, pad + 59);

    // Date on top-right
    const todayStr = new Date().toLocaleDateString('vi-VN');
    ctx.textAlign = 'right';
    ctx.fillStyle = '#737780';
    ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Ngày cấp: ${todayStr}`, W - pad - 36, pad + 59);
    ctx.textAlign = 'left';

    // Achievement Headline & Learner Name
    ctx.fillStyle = '#C8102E';
    ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(cardHeadline.toUpperCase(), pad + 36, pad + 146);

    const displayName = user?.display_name || user?.full_name || 'Học viên HUST Nihongo';
    ctx.fillStyle = '#202124';
    ctx.font = '900 54px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(displayName, pad + 36, pad + 216);

    const currentLv = user?.current_level || 'N5';
    const targetLv = user?.target_level || 'N1';
    ctx.fillStyle = '#737780';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      `Lộ trình JLPT ${currentLv} → ${targetLv}  •  ${treeStage.title}`,
      pad + 36,
      pad + 260
    );

    // 4 Stat Metric Boxes
    const stats = [
      { label: 'DAILY STREAK', value: `${currentStreak} ngày`, accent: '#C8102E' },
      { label: 'TỔNG ĐIỂM XP', value: `${xp.toLocaleString('vi-VN')} XP`, accent: '#202124' },
      { label: 'PHÚT TẬP TRUNG', value: `${totalStudyMinutes} phút`, accent: '#202124' },
      { label: 'KỶ LỤC STREAK', value: `${longestStreak} ngày`, accent: '#16A36A' },
    ];

    const boxY = pad + 305;
    const boxW = 248;
    const boxH = 135;
    const gap = 17;

    stats.forEach((st, idx) => {
      const bx = pad + 36 + idx * (boxW + gap);
      ctx.fillStyle = idx === 0 ? '#FFF5F6' : '#F7F8FA';
      ctx.strokeStyle = idx === 0 ? '#F7C7CF' : '#E8EAED';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, boxY, boxW, boxH, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#737780';
      ctx.font = '800 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(st.label, bx + 22, boxY + 42);

      ctx.fillStyle = st.accent;
      ctx.font = '900 36px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(st.value, bx + 22, boxY + 98);
    });

    // Footer Signature
    ctx.fillStyle = '#737780';
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Mỗi ngày một bước – Chinh phục tiếng Nhật từ N5 đến N1.', pad + 36, H - pad - 34);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#C8102E';
    ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Code by: Cuongdev1108', W - pad - 36, H - pad - 34);
    ctx.textAlign = 'left';
  }, [cardHeadline, cardTheme, user, currentStreak, longestStreak, xp, totalStudyMinutes, treeStage.title]);

  useEffect(() => {
    if (tab === 'share') {
      drawAchievementCard();
    }
  }, [tab, drawAchievementCard]);

  const handleDownloadPng = () => {
    drawAchievementCard();
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `hust-nihongo-achievement-${new Date().toISOString().slice(0, 10)}.png`;
    a.click();
    showToast('Đã tải xuống Thẻ Thành Tích PNG (1200×630)! 🎉', 'success');
  };

  const totalSecForPhase =
    phase === 'focus'
      ? (preset === '25_5' ? 25 : 50) * 60
      : (preset === '25_5' ? 5 : 10) * 60;
  const progressPct = Math.max(0, Math.min(100, ((totalSecForPhase - secondsLeft) / totalSecForPhase) * 100));
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const unlockedItems = catalog.filter((item) => unlockedCodes.includes(item.code));

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white border border-hust-border rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-hust-soft-red text-hust-primary text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Động lực Học Tập &amp; Tập Trung Nhật Bản
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-hust-text-primary tracking-tight">
              Vườn Sakura • Pomodoro &amp; Thẻ Thành Tích
            </h1>
            <p className="text-sm text-hust-text-secondary mt-1">
              Nuôi cây Anh đào Bách Khoa nở hoa theo Daily Streak thật, tập trung sâu với Pomodoro mưa Nhật và xuất ảnh PNG khoe thành tích.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="px-4 py-2 rounded-xl bg-hust-light-red border border-red-100 flex items-center gap-2">
              <Flame className="w-5 h-5 text-hust-primary" />
              <div>
                <div className="text-[10px] font-bold uppercase text-hust-text-secondary">Streak</div>
                <div className="text-base font-extrabold text-hust-primary tabular-nums">{currentStreak} ngày</div>
              </div>
            </div>
            <div className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2">
              <Coins className="w-5 h-5 text-amber-600" />
              <div>
                <div className="text-[10px] font-bold uppercase text-amber-700">Coin hiện có</div>
                <div className="text-base font-extrabold text-amber-800 tabular-nums">{coins}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: 'garden' as const, label: 'Vườn Hoa Anh Đào & Cửa hàng Coin', icon: <Flower2 className="w-4 h-4" /> },
            { id: 'pomodoro' as const, label: 'Đồng hồ Pomodoro Nhật Bản', icon: <Timer className="w-4 h-4" /> },
            { id: 'share' as const, label: 'Xuất Thẻ Thành Tích PNG', icon: <Share2 className="w-4 h-4" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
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

      {/* TAB 1: HUST SAKURA GARDEN & COIN SHOP */}
      {tab === 'garden' && (
        <div className="space-y-6">
          {/* Interactive Dynamic SVG Sakura Garden Scene */}
          <div className="bg-white border border-hust-border rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
              <div>
                <span className="text-xs font-extrabold uppercase text-hust-primary">
                  Giai đoạn {treeStage.stage + 1}/5 • Độ nở hoa {treeStage.bloomPercent}%
                </span>
                <h2 className="text-xl font-extrabold text-hust-text-primary">{treeStage.title}</h2>
                <p className="text-xs sm:text-sm text-hust-text-secondary mt-0.5">{treeStage.descriptionVi}</p>
              </div>
              <div className="text-xs font-bold px-3.5 py-2 rounded-xl bg-hust-bg-secondary border border-hust-border">
                Mốc nở tiếp theo: <span className="text-hust-primary">{treeStage.nextStageDays} ngày Streak</span>
              </div>
            </div>

            {/* SVG Garden Visual */}
            <div className="relative rounded-2xl overflow-hidden border border-red-100 bg-gradient-to-b from-[#FFF5F6] via-[#FFE9ED] to-[#F3F8F1]">
              <svg viewBox="0 0 800 320" className="w-full h-64 sm:h-80 block">
                {/* Sun */}
                <circle cx="670" cy="70" r="38" fill="#C8102E" opacity="0.16" />
                <circle cx="670" cy="70" r="24" fill="#C8102E" opacity="0.26" />

                {/* Optional Mount Fuji backdrop if unlocked */}
                {unlockedCodes.includes('fuji_backdrop') && (
                  <g>
                    <polygon points="100,260 270,85 440,260" fill="#7D8FA6" opacity="0.35" />
                    <polygon points="222,135 270,85 318,135 295,128 270,142 245,128" fill="#FFFFFF" opacity="0.92" />
                  </g>
                )}

                {/* Rolling Garden Hills */}
                <ellipse cx="400" cy="310" rx="480" ry="75" fill="#DCEBD5" />
                <ellipse cx="400" cy="322" rx="420" ry="52" fill="#C7DFBE" />

                {/* Tree Trunk & Branches evolving with stage */}
                {treeStage.stage === 0 ? (
                  <g>
                    <ellipse cx="400" cy="252" rx="28" ry="9" fill="#8C5E3C" opacity="0.4" />
                    <path d="M400 252 Q398 228 400 218" stroke="#6B4423" strokeWidth="6" strokeLinecap="round" fill="none" />
                    <ellipse cx="390" cy="215" rx="11" ry="6" transform="rotate(-25 390 215)" fill="#5AA469" />
                    <ellipse cx="410" cy="215" rx="11" ry="6" transform="rotate(25 410 215)" fill="#6EBF7E" />
                  </g>
                ) : (
                  <g>
                    {/* Main Trunk */}
                    <path
                      d="M386 262 Q395 210 398 165 Q402 135 395 112"
                      stroke="#6B4423"
                      strokeWidth={treeStage.stage >= 2 ? 22 : 14}
                      strokeLinecap="round"
                      fill="none"
                    />
                    {/* Left & Right Branches */}
                    <path d="M396 185 Q340 165 295 135" stroke="#6B4423" strokeWidth={treeStage.stage >= 2 ? 12 : 8} strokeLinecap="round" fill="none" />
                    <path d="M400 175 Q460 155 510 130" stroke="#6B4423" strokeWidth={treeStage.stage >= 2 ? 12 : 8} strokeLinecap="round" fill="none" />
                    {treeStage.stage >= 2 && (
                      <>
                        <path d="M398 140 Q365 100 335 80" stroke="#6B4423" strokeWidth="9" strokeLinecap="round" fill="none" />
                        <path d="M400 138 Q440 96 475 78" stroke="#6B4423" strokeWidth="9" strokeLinecap="round" fill="none" />
                      </>
                    )}

                    {/* Foliage / Blossoms based on Stage */}
                    {treeStage.stage === 1 && (
                      <g fill="#73B778" opacity="0.9">
                        <circle cx="300" cy="132" r="24" />
                        <circle cx="395" cy="110" r="32" />
                        <circle cx="505" cy="128" r="24" />
                      </g>
                    )}

                    {treeStage.stage >= 2 && (
                      <g>
                        <circle cx="290" cy="130" r="42" fill="#F9B4C4" opacity="0.92" />
                        <circle cx="345" cy="88" r="48" fill="#F48FB1" opacity="0.9" />
                        <circle cx="405" cy="76" r="56" fill="#F8BBD0" opacity="0.95" />
                        <circle cx="468" cy="92" r="48" fill="#F48FB1" opacity="0.9" />
                        <circle cx="518" cy="130" r="42" fill="#F9B4C4" opacity="0.92" />
                      </g>
                    )}

                    {treeStage.stage >= 3 && (
                      <g>
                        <circle cx="255" cy="145" r="34" fill="#FCE4EC" opacity="0.9" />
                        <circle cx="375" cy="115" r="40" fill="#F06292" opacity="0.55" />
                        <circle cx="445" cy="118" r="38" fill="#FCE4EC" opacity="0.88" />
                        <circle cx="552" cy="144" r="34" fill="#FCE4EC" opacity="0.9" />
                      </g>
                    )}

                    {treeStage.stage >= 4 && (
                      /* Falling Sakura Petals for 100+ day Bloom */
                      <g fill="#E91E63" opacity="0.65">
                        <ellipse cx="220" cy="200" rx="6" ry="3" transform="rotate(30 220 200)" />
                        <ellipse cx="310" cy="220" rx="6" ry="3" transform="rotate(-20 310 220)" />
                        <ellipse cx="480" cy="210" rx="6" ry="3" transform="rotate(45 480 210)" />
                        <ellipse cx="585" cy="195" rx="6" ry="3" transform="rotate(-35 585 195)" />
                        <ellipse cx="360" cy="240" rx="5" ry="2.5" transform="rotate(15 360 240)" />
                      </g>
                    )}
                  </g>
                )}
              </svg>

              {/* Placed Unlocked Collectibles Bar overlaid on lawn */}
              <div className="px-4 py-3 bg-white/85 backdrop-blur-sm border-t border-red-100 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-hust-text-primary">
                  Vật phẩm đã trưng bày trong vườn ({unlockedItems.length}/{catalog.length}):
                </div>
                <div className="flex flex-wrap gap-2">
                  {unlockedItems.length === 0 ? (
                    <span className="text-xs text-hust-text-secondary">
                      Chưa có vật phẩm — Hãy dùng Coin tích lũy mua ở Cửa hàng bên dưới!
                    </span>
                  ) : (
                    unlockedItems.map((it) => (
                      <span
                        key={it.code}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-hust-light-red border border-red-200 text-xs font-bold text-hust-text-primary"
                      >
                        <span className="text-base">{it.emoji}</span> {it.name}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Coin Shop */}
          <div className="bg-white border border-hust-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-hust-text-primary flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-hust-primary" />
                  Cửa hàng Trang trí Vườn Nhật (Đổi bằng Coin học tập)
                </h2>
                <p className="text-xs text-hust-text-secondary mt-0.5">
                  Kiếm Coin thật từ hoàn thành Bài học, 18 Trò chơi, Chặng Sinh tồn và Pomodoro.
                </p>
              </div>
              <div className="text-sm font-extrabold text-amber-700 bg-amber-50 border border-amber-200 px-3.5 py-1.5 rounded-xl tabular-nums">
                💰 {coins} Coin
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {catalog.map((item) => {
                const owned = unlockedCodes.includes(item.code);
                const canAfford = coins >= item.costCoins;
                return (
                  <div
                    key={item.code}
                    className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 transition-all ${
                      owned
                        ? 'bg-emerald-50/50 border-emerald-200'
                        : 'bg-white border-hust-border hover:border-hust-primary/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-3xl">{item.emoji}</span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-50 text-amber-800 border border-amber-200 tabular-nums">
                          {item.costCoins} Coin
                        </span>
                      </div>
                      <div className="text-sm font-extrabold text-hust-text-primary mt-2">{item.name}</div>
                      <p className="text-xs text-hust-text-secondary mt-1 leading-relaxed">{item.descVi}</p>
                    </div>

                    {owned ? (
                      <div className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5">
                        <Check className="w-4 h-4" /> Đã đặt trong vườn
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={buyingCode === item.code || (isAuthenticated && !canAfford)}
                        onClick={() => void handleBuyItem(item)}
                        className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${
                          !isAuthenticated || canAfford
                            ? 'bg-hust-primary hover:bg-hust-primary-hover text-white'
                            : 'bg-hust-bg-secondary text-hust-text-secondary cursor-not-allowed'
                        }`}
                      >
                        {buyingCode === item.code
                          ? 'Đang mở khóa...'
                          : !isAuthenticated
                            ? 'Đăng nhập để đổi'
                            : canAfford
                              ? `Mở khóa (${item.costCoins} Coin)`
                              : `Thiếu ${item.costCoins - coins} Coin`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: JAPANESE FOCUS POMODORO TIMER */}
      {tab === 'pomodoro' && (
        <div className="bg-white border border-hust-border rounded-2xl p-6 sm:p-8 shadow-sm max-w-2xl mx-auto text-center space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset('25_5', 'focus')}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                preset === '25_5' && phase === 'focus'
                  ? 'bg-hust-primary text-white border-hust-primary'
                  : 'bg-hust-bg-secondary text-hust-text-secondary border-hust-border'
              }`}
            >
              🍅 Cổ điển 25 / 5 phút
            </button>
            <button
              type="button"
              onClick={() => applyPreset('50_10', 'focus')}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                preset === '50_10' && phase === 'focus'
                  ? 'bg-hust-primary text-white border-hust-primary'
                  : 'bg-hust-bg-secondary text-hust-text-secondary border-hust-border'
              }`}
            >
              🔥 Chuyên sâu JLPT 50 / 10 phút
            </button>
            <button
              type="button"
              onClick={() => applyPreset(preset, 'break')}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                phase === 'break'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-hust-text-secondary border-hust-border'
              }`}
            >
              🍵 Giờ nghỉ ({preset === '25_5' ? 5 : 10} phút)
            </button>
          </div>

          {/* Circular Progress Dial */}
          <div className="relative w-56 h-56 mx-auto flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="88" stroke="#FCEBED" strokeWidth="12" fill="none" />
              <circle
                cx="100"
                cy="100"
                r="88"
                stroke={phase === 'focus' ? '#C8102E' : '#16A36A'}
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={2 * Math.PI * 88}
                strokeDashoffset={2 * Math.PI * 88 * (1 - progressPct / 100)}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-hust-text-secondary">
                {phase === 'focus' ? 'Đang tập trung' : 'Nghỉ giải lao'}
              </div>
              <div className="text-5xl font-black text-hust-text-primary tabular-nums mt-1">
                {mm}:{ss}
              </div>
              <div className="text-xs text-hust-text-secondary mt-1">
                Tổng đã học: <strong>{totalStudyMinutes} phút</strong>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="px-7 py-3 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm active:scale-95 transition-all"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Tạm dừng' : 'Bắt đầu tập trung'}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(preset, phase)}
              className="px-4 py-3 rounded-xl bg-hust-bg-secondary border border-hust-border text-hust-text-primary font-bold text-sm inline-flex items-center gap-1.5 hover:bg-gray-200"
            >
              <RotateCcw className="w-4 h-4" />
              Đặt lại
            </button>
            {phase === 'focus' && elapsedFocusSec >= 60 && (
              <button
                type="button"
                disabled={loggingPomodoro}
                onClick={() => {
                  setIsRunning(false);
                  const mins = Math.max(1, Math.floor(elapsedFocusSec / 60));
                  void logCompletedMinutes(mins);
                  setElapsedFocusSec(0);
                }}
                className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                Lưu {Math.floor(elapsedFocusSec / 60)} phút đã học
              </button>
            )}
          </div>

          {/* Ambient Soundscape Picker */}
          <div className="pt-4 border-t border-hust-border">
            <div className="text-xs font-extrabold uppercase text-hust-text-secondary mb-2.5 flex items-center justify-center gap-1.5">
              {soundscape === 'silent' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-hust-primary" />}
              Âm thanh nền Tập trung (Web Audio API)
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {[
                { id: 'silent' as const, label: '🔇 Im lặng' },
                { id: 'rain' as const, label: '🌧️ Mưa Nhật êm dịu' },
                { id: 'library' as const, label: '📚 Thư viện Bách Khoa' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSoundscape(s.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    soundscape === s.id
                      ? 'bg-hust-soft-red border-hust-primary text-hust-primary'
                      : 'bg-white border-hust-border text-hust-text-secondary'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-hust-text-secondary mt-3">
              Mỗi phiên Pomodoro hoàn thành sẽ ghi nhận phút học thực tế vào hồ sơ, cộng XP &amp; Coin (không làm sai lệch quy tắc Daily Streak chỉ tính khi hoàn thành bài học).
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: SHAREABLE ACHIEVEMENT PNG CARD GENERATOR */}
      {tab === 'share' && (
        <div className="bg-white border border-hust-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div>
                <h2 className="text-lg font-extrabold text-hust-text-primary">
                  Tạo Thẻ Thành Tích PNG Sắc Nét (1200×630)
                </h2>
                <p className="text-xs text-hust-text-secondary">
                  Lấy trực tiếp chỉ số Streak, XP và phút học thật từ tài khoản để chia sẻ lên Facebook, Zalo hoặc LinkedIn.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
                <div>
                  <label className="block text-[11px] font-bold text-hust-text-secondary mb-1">Tiêu đề thành tích</label>
                  <input
                    value={cardHeadline}
                    onChange={(e) => setCardHeadline(e.target.value)}
                    maxLength={50}
                    className="w-full px-3 py-2 rounded-xl border border-hust-border text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-hust-text-secondary mb-1">Phong cách thẻ</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCardTheme('hust-red')}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border ${
                        cardTheme === 'hust-red'
                          ? 'bg-hust-primary text-white border-hust-primary'
                          : 'bg-white border-hust-border text-hust-text-secondary'
                      }`}
                    >
                      Đỏ Bách Khoa
                    </button>
                    <button
                      type="button"
                      onClick={() => setCardTheme('sakura-white')}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border ${
                        cardTheme === 'sakura-white'
                          ? 'bg-hust-soft-red text-hust-primary border-hust-primary'
                          : 'bg-white border-hust-border text-hust-text-secondary'
                      }`}
                    >
                      Trắng Anh Đào
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadPng}
              className="px-6 py-3 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm shrink-0"
            >
              <Download className="w-4 h-4" />
              Tải ảnh PNG (1200×630)
            </button>
          </div>

          <div className="rounded-2xl overflow-hidden border border-hust-border bg-hust-bg-secondary p-2 sm:p-4">
            <canvas
              ref={cardCanvasRef}
              width={1200}
              height={630}
              className="w-full h-auto rounded-xl shadow-md block"
            />
          </div>
        </div>
      )}
    </div>
  );
};
