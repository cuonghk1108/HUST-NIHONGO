import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, Eraser, Sparkles } from 'lucide-react';
import { v2Api } from '../../api/v2Api.ts';

export const KanjiStrokeAnimator: React.FC<{ kanji: string; expectedStrokes: number }> = ({
  kanji,
  expectedStrokes,
}) => {
  const [paths, setPaths] = useState<string[]>([]);
  const [source, setSource] = useState<'kanjivg' | 'fallback_guide'>('fallback_guide');
  const [rulesVi, setRulesVi] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);

  // Interactive stroke grader canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [drawnStrokes, setDrawnStrokes] = useState<number>(0);
  const [gradeFeedback, setGradeFeedback] = useState<{ score: number; msg: string } | null>(null);

  useEffect(() => {
    let active = true;
    setPlaying(false);
    setDrawnStrokes(0);
    setGradeFeedback(null);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && canvasRef.current) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

    const load = async () => {
      try {
        const res = await v2Api.getKanjiStrokes(kanji, expectedStrokes);
        if (!active) return;
        setPaths(res.paths);
        setSource(res.source);
        setRulesVi(res.rulesVi);
        setVisibleCount(res.paths.length);
      } catch {
        if (active) setPaths([]);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [kanji, expectedStrokes]);

  useEffect(() => {
    if (!playing || paths.length === 0) return;
    const timer = window.setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= paths.length) {
          setPlaying(false);
          return paths.length;
        }
        return prev + 1;
      });
    }, 620);
    return () => window.clearInterval(timer);
  }, [playing, paths.length]);

  const startAnimate = () => {
    if (paths.length === 0) return;
    setVisibleCount(1);
    setPlaying(true);
  };

  const clearCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    setDrawnStrokes(0);
    setGradeFeedback(null);
  };

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * e.currentTarget.width,
      y: ((e.clientY - r.top) / r.height) * e.currentTarget.height,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const pt = getPt(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#C8102E';
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getPt(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const onUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setDrawnStrokes((n) => n + 1);
  };

  const handleGradeDrawing = () => {
    const target = paths.length || expectedStrokes;
    if (drawnStrokes === 0) {
      setGradeFeedback({ score: 0, msg: 'Hãy vẽ ít nhất 1 nét lên khung ô vuông trước khi chấm nhé!' });
      return;
    }
    const diff = Math.abs(drawnStrokes - target);
    const score = Math.max(30, Math.round(100 - (diff / Math.max(1, target)) * 65));
    const msg =
      diff === 0
        ? `Xuất sắc! Bạn đã viết chuẩn xác đủ ${target}/${target} nét theo thứ tự KanjiVG.`
        : drawnStrokes < target
          ? `Bạn mới vẽ ${drawnStrokes}/${target} nét (thiếu ${target - drawnStrokes} nét). Hãy bấm "Phát hoạt ảnh nét" để xem lại thứ tự đầy đủ.`
          : `Bạn vẽ ${drawnStrokes}/${target} nét (dư ${drawnStrokes - target} nét). Chú ý gộp liền các nét gập góc (折れ) thay vì nhấc bút nhé!`;
    setGradeFeedback({ score, msg });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-hust-text-primary inline-flex items-center gap-1.5">
          Thứ tự nét động ({source === 'kanjivg' ? 'KanjiVG Chuẩn' : 'Hướng dẫn nét'}) • {paths.length || expectedStrokes} nét
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => (playing ? setPlaying(false) : startAnimate())}
            className="px-2.5 py-1.5 rounded-xl bg-hust-primary text-white text-[11px] font-extrabold inline-flex items-center gap-1"
          >
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {playing ? 'Dừng' : 'Phát nét'}
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="px-2.5 py-1.5 rounded-xl border border-hust-border text-[11px] font-bold text-hust-text-secondary hover:text-hust-primary inline-flex items-center gap-1"
          >
            <Eraser className="w-3 h-3" /> Xóa
          </button>
        </div>
      </div>

      {/* Interactive Stroke Guide + Drawing Surface */}
      <div className="relative w-full aspect-square max-w-[240px] mx-auto rounded-2xl border-2 border-dashed border-hust-border bg-hust-bg-secondary overflow-hidden select-none">
        {/* Crosshair guide */}
        <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-gray-300/70 pointer-events-none" />
        <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-gray-300/70 pointer-events-none" />

        {/* Ghost watermark */}
        <span className="absolute inset-0 flex items-center justify-center text-[150px] font-bold text-gray-200/60 pointer-events-none select-none">
          {kanji}
        </span>

        {/* Animated KanjiVG SVG overlay */}
        {paths.length > 0 && (
          <svg
            viewBox="0 0 109 109"
            className="absolute inset-0 w-full h-full pointer-events-none p-2"
          >
            {paths.slice(0, visibleCount).map((d, i) => {
              const isLatest = i === visibleCount - 1 && playing;
              return (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke={isLatest ? '#C8102E' : '#94A3B8'}
                  strokeWidth={isLatest ? '4.5' : '3'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={isLatest ? 0.95 : 0.45}
                />
              );
            })}
          </svg>
        )}

        <canvas
          ref={canvasRef}
          width={240}
          height={240}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          className="relative z-10 w-full h-full touch-none cursor-crosshair"
        />
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-hust-text-secondary font-semibold">
          Đã vẽ: <strong className="text-hust-primary">{drawnStrokes}</strong> / {paths.length || expectedStrokes} nét
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setVisibleCount((v) => Math.max(1, (v % Math.max(1, paths.length)) + 1))}
            className="px-2.5 py-1.5 rounded-xl border border-hust-border text-[11px] font-bold text-hust-text-secondary hover:border-hust-primary inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Bước {visibleCount}/{paths.length || expectedStrokes}
          </button>
          <button
            type="button"
            onClick={handleGradeDrawing}
            className="px-3 py-1.5 rounded-xl bg-gray-900 text-white text-[11px] font-extrabold inline-flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" /> Chấm nét
          </button>
        </div>
      </div>

      {gradeFeedback && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
            gradeFeedback.score >= 85
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-extrabold">Điểm nét vẽ: {gradeFeedback.score}/100</p>
            <p className="mt-0.5">{gradeFeedback.msg}</p>
          </div>
        </div>
      )}

      {rulesVi.length > 0 && (
        <p className="text-[11px] text-hust-text-secondary bg-hust-bg-secondary rounded-xl p-2.5 leading-relaxed">
          💡 {rulesVi[0]}
        </p>
      )}
    </div>
  );
};
