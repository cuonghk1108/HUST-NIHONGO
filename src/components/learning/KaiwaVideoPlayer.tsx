import React, { useEffect, useRef, useState } from 'react';
import { Film, RotateCcw, FastForward, AlertCircle, Repeat, Subtitles } from 'lucide-react';

export interface VideoDialogueCue {
  speaker: string;
  jp: string;
  reading: string;
  vi: string;
}

export interface KaiwaVideoPlayerProps {
  videoUrl: string;
  title: string;
  subtitle?: string;
  badgeText?: string;
  dialogue?: VideoDialogueCue[];
  onPracticeCue?: (index: number) => void;
}

const SPEEDS = [0.75, 1.0, 1.25] as const;

export const KaiwaVideoPlayer: React.FC<KaiwaVideoPlayerProps> = ({
  videoUrl,
  title,
  subtitle,
  badgeText = 'VIDEO KAIWA N5',
  dialogue = [],
  onPracticeCue,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [speed, setSpeed] = useState<number>(1.0);
  const [loadError, setLoadError] = useState(false);
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);
  const [showSubtitles, setShowSubtitles] = useState(true);

  useEffect(() => {
    setLoadError(false);
    setSpeed(1.0);
    setLoopA(null);
    setLoopB(null);
    setCurrentTime(0);
    setDuration(0);
    if (videoRef.current) {
      videoRef.current.playbackRate = 1.0;
    }
  }, [videoUrl]);

  const applySpeed = (rate: number) => {
    setSpeed(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const seekBy = (deltaSec: number) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = Math.max(0, Math.min(el.duration || Number.MAX_SAFE_INTEGER, el.currentTime + deltaSec));
  };

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (!el) return;
    const t = el.currentTime;
    setCurrentTime(t);
    if (loopA !== null && loopB !== null && loopB > loopA + 0.5 && t >= loopB) {
      el.currentTime = loopA;
      if (el.paused) void el.play();
    }
  };

  // Compute proportional synchronized subtitle cues across actual video duration (skipping 3s intro title card)
  const effectiveDuration = duration > 8 ? duration : 48;
  const introOffset = Math.min(3, effectiveDuration * 0.08);
  const usableSpan = Math.max(4, effectiveDuration - introOffset - 1);
  const timedCues = dialogue.map((line, idx) => {
    const start = introOffset + (idx / Math.max(1, dialogue.length)) * usableSpan;
    const end = introOffset + ((idx + 1) / Math.max(1, dialogue.length)) * usableSpan;
    return { ...line, idx, start, end };
  });

  const activeCue = timedCues.find((c) => currentTime >= c.start && currentTime < c.end) || null;

  const jumpToCue = (startSec: number, endSec: number, enableLoop = false) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = startSec;
    if (enableLoop) {
      setLoopA(startSec);
      setLoopB(endSec);
    }
    void el.play();
  };

  const fmt = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="rounded-2xl border border-red-200 bg-gradient-to-br from-white to-hust-light-red/40 p-4 sm:p-5 space-y-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-hust-primary text-white text-[10px] font-extrabold uppercase">
              <Film className="w-3 h-3" /> {badgeText}
            </span>
            {loopA !== null && loopB !== null && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                <Repeat className="w-3 h-3" /> Đang lặp {fmt(loopA)} → {fmt(loopB)}
              </span>
            )}
          </div>
          <h3 className="text-base font-extrabold text-hust-text-primary mt-1">{title}</h3>
          {subtitle && <p className="text-xs text-hust-text-secondary mt-0.5">{subtitle}</p>}
        </div>

        {/* Speed, Shadowing Seek & A-B Loop Controls */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs shrink-0">
          <button
            type="button"
            onClick={() => seekBy(-5)}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-hust-border font-bold text-hust-text-secondary hover:border-hust-primary hover:text-hust-primary inline-flex items-center gap-1"
            title="Lùi lại 5 giây để nghe lại câu thoại"
          >
            <RotateCcw className="w-3.5 h-3.5" /> -5s
          </button>
          <button
            type="button"
            onClick={() => seekBy(5)}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-hust-border font-bold text-hust-text-secondary hover:border-hust-primary hover:text-hust-primary inline-flex items-center gap-1"
            title="Tua nhanh 5 giây"
          >
            +5s <FastForward className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setLoopA(currentTime)}
            className={`px-2 py-1.5 rounded-lg font-extrabold text-[11px] border ${
              loopA !== null ? 'bg-amber-50 border-amber-400 text-amber-800' : 'bg-white border-hust-border text-hust-text-secondary'
            }`}
            title="Đánh dấu điểm A để lặp shadowing"
          >
            A {loopA !== null ? fmt(loopA) : ''}
          </button>
          <button
            type="button"
            onClick={() => {
              if (loopA === null) setLoopA(Math.max(0, currentTime - 4));
              setLoopB(Math.max((loopA ?? 0) + 1.5, currentTime));
            }}
            className={`px-2 py-1.5 rounded-lg font-extrabold text-[11px] border ${
              loopB !== null ? 'bg-amber-50 border-amber-400 text-amber-800' : 'bg-white border-hust-border text-hust-text-secondary'
            }`}
            title="Đánh dấu điểm B bắt đầu lặp A-B"
          >
            B {loopB !== null ? fmt(loopB) : ''}
          </button>
          {(loopA !== null || loopB !== null) && (
            <button
              type="button"
              onClick={() => {
                setLoopA(null);
                setLoopB(null);
              }}
              className="px-2 py-1.5 rounded-lg bg-red-50 text-hust-primary text-[11px] font-extrabold"
            >
              Tắt lặp
            </button>
          )}
          <div className="flex items-center gap-1 pl-1">
            {SPEEDS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => applySpeed(r)}
                className={`px-2 py-1.5 rounded-lg font-extrabold text-[11px] transition-colors ${
                  speed === r
                    ? 'bg-hust-primary text-white'
                    : 'bg-white border border-hust-border text-hust-text-secondary hover:border-hust-primary'
                }`}
              >
                {r}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {loadError ? (
        <div className="aspect-video rounded-xl bg-hust-bg-secondary border border-hust-border flex flex-col items-center justify-center p-6 text-center gap-2">
          <AlertCircle className="w-8 h-8 text-hust-primary" />
          <p className="text-sm font-bold text-hust-text-primary">Không thể tải video hội thoại lúc này.</p>
          <p className="text-xs text-hust-text-secondary">Hãy thử tải lại trang hoặc kiểm tra kết nối máy chủ.</p>
        </div>
      ) : (
        <div className="rounded-xl overflow-hidden bg-black shadow-sm aspect-video relative">
          <video
            key={videoUrl}
            ref={videoRef}
            src={videoUrl}
            controls
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={handleTimeUpdate}
            onError={() => setLoadError(true)}
            className="w-full h-full object-contain bg-black"
          />
          {showSubtitles && activeCue && (
            <div className="pointer-events-none absolute bottom-12 left-3 right-3 flex justify-center">
              <div className="bg-black/75 backdrop-blur-xs text-white px-4 py-2 rounded-xl text-center max-w-2xl">
                <p className="text-sm sm:text-base font-extrabold leading-snug">{activeCue.jp}</p>
                <p className="text-[11px] text-amber-200">{activeCue.reading}</p>
                <p className="text-[11px] text-gray-200">{activeCue.vi}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interactive Click-to-Seek Synchronized Subtitles Strip */}
      {timedCues.length > 0 && (
        <div className="bg-white rounded-xl border border-hust-border p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase text-hust-primary inline-flex items-center gap-1">
              <Subtitles className="w-3.5 h-3.5" /> Phụ đề tương tác đồng bộ (Bấm câu để tua đúng giây)
            </span>
            <button
              type="button"
              onClick={() => setShowSubtitles((s) => !s)}
              className="text-[11px] font-bold text-hust-text-secondary hover:text-hust-primary"
            >
              {showSubtitles ? 'Ẩn phụ đề nổi' : 'Hiện phụ đề nổi'}
            </button>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {timedCues.map((c) => {
              const isAct = activeCue?.idx === c.idx;
              return (
                <div
                  key={c.idx}
                  className={`shrink-0 max-w-[230px] p-2.5 rounded-xl border text-left transition-all ${
                    isAct
                      ? 'bg-hust-light-red border-hust-primary shadow-xs'
                      : 'bg-hust-bg-secondary/60 border-transparent hover:border-hust-primary'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => jumpToCue(c.start, c.end, false)}
                    className="text-left w-full"
                  >
                    <span className="text-[10px] font-extrabold text-hust-primary">
                      {fmt(c.start)} • {c.speaker}
                    </span>
                    <p className="text-xs font-bold text-hust-text-primary line-clamp-1 mt-0.5">{c.jp}</p>
                    <p className="text-[10px] text-hust-text-secondary line-clamp-1">{c.vi}</p>
                  </button>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <button
                      type="button"
                      onClick={() => jumpToCue(c.start, c.end, true)}
                      className="px-2 py-0.5 rounded bg-white border border-hust-border text-[10px] font-bold text-amber-800 hover:border-amber-500"
                    >
                      Lặp câu này
                    </button>
                    {onPracticeCue && (
                      <button
                        type="button"
                        onClick={() => onPracticeCue(c.idx)}
                        className="px-2 py-0.5 rounded bg-hust-primary text-white text-[10px] font-bold"
                      >
                        Nói AI
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
