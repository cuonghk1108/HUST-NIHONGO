import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Square,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Play,
  Volume2,
  Bot,
} from 'lucide-react';
import { learningApi } from '../../api/learningApi.ts';
import { AudioSpeakerButton } from '../learning/AudioSpeakerButton.tsx';
import { PitchAccentBadge } from '../learning/PitchAccentBadge.tsx';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecCtor;
    webkitSpeechRecognition?: SpeechRecCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export interface AiSpeakingCoachProps {
  targetJp: string;
  targetReading?: string;
  meaningVi?: string;
  level?: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  context?: string;
  compact?: boolean;
  onEvaluated?: (score: number) => void;
}

export const AiSpeakingCoach: React.FC<AiSpeakingCoachProps> = ({
  targetJp,
  targetReading,
  meaningVi,
  level = 'N5',
  context,
  compact = false,
  onEvaluated,
}) => {
  const [spokenText, setSpokenText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [listening, setListening] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [audioRate, setAudioRate] = useState<number>(1.0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof learningApi.evaluateSpeaking>>['evaluation'] | null>(
    null
  );

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Reset state whenever target sentence changes
  useEffect(() => {
    setSpokenText('');
    setInterimText('');
    setResult(null);
    setErrorMsg('');
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetJp]);

  useEffect(() => {
    return () => {
      try {
        recRef.current?.stop();
        mediaRecRef.current?.stop();
      } catch {
        // ignore cleanup errors
      }
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const stopListening = () => {
    try {
      recRef.current?.stop();
    } catch {
      // ignore
    }
    try {
      if (mediaRecRef.current && mediaRecRef.current.state !== 'inactive') {
        mediaRecRef.current.stop();
      }
    } catch {
      // ignore
    }
    setListening(false);
    setInterimText('');
  };

  const startListening = async () => {
    setErrorMsg('');
    setResult(null);
    const Ctor = getSpeechRecognitionCtor();

    // Start MediaRecorder for self-playback if available (non-blocking)
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        chunksRef.current = [];
        const mr = new MediaRecorder(stream);
        mr.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        mr.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          setRecordedUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return url;
          });
          stream.getTracks().forEach((t) => t.stop());
        };
        mediaRecRef.current = mr;
        mr.start();
      } catch {
        // Proceed with SpeechRecognition or manual fallback gracefully
      }
    }

    if (!Ctor) {
      setErrorMsg(
        'Trình duyệt hiện tại không hỗ trợ nhận diện giọng nói Web Speech (ja-JP). Bạn vẫn có thể ghi âm nghe lại hoặc gõ trực tiếp câu tiếng Nhật vừa đọc vào ô bên dưới để AI phân tích & sửa lỗi!'
      );
      setListening(Boolean(mediaRecRef.current));
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = 'ja-JP';
      rec.continuous = false;
      rec.interimResults = true;

      let finalTranscript = '';
      rec.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const chunk = e.results[i][0]?.transcript || '';
          if (e.results[i].isFinal) {
            finalTranscript += chunk;
          } else {
            interim += chunk;
          }
        }
        if (finalTranscript) setSpokenText(finalTranscript.trim());
        setInterimText(interim);
      };

      rec.onerror = (e) => {
        if (e.error === 'not-allowed') {
          setErrorMsg('Chưa được cấp quyền Micro. Hãy cho phép Micro hoặc nhập câu bạn đọc vào ô bên dưới để kiểm tra.');
        } else if (e.error === 'no-speech') {
          setErrorMsg('Chưa nghe thấy giọng nói tiếng Nhật. Hãy bấm nút Micro và đọc rõ gần mic hơn nhé.');
        } else {
          setErrorMsg('Không thể nhận diện giọng nói lúc này. Bạn có thể gõ câu đã nói vào ô bên dưới để AI sửa lỗi.');
        }
        stopListening();
      };

      rec.onend = () => {
        setListening(false);
        setInterimText('');
        try {
          if (mediaRecRef.current && mediaRecRef.current.state !== 'inactive') {
            mediaRecRef.current.stop();
          }
        } catch {
          // ignore
        }
      };

      recRef.current = rec;
      setSpokenText('');
      setListening(true);
      rec.start();
    } catch {
      setErrorMsg('Không thể khởi động Micro nhận diện tiếng Nhật. Hãy gõ câu vào ô kiểm tra bên dưới.');
      stopListening();
    }
  };

  const handleAnalyze = async (overrideText?: string) => {
    const textToEval = (overrideText ?? spokenText).trim();
    if (!textToEval) {
      setErrorMsg('Vui lòng bấm Micro nói tiếng Nhật hoặc nhập câu bạn vừa đọc để AI kiểm tra lỗi.');
      return;
    }
    setErrorMsg('');
    setAnalyzing(true);
    try {
      const res = await learningApi.evaluateSpeaking({
        targetJp,
        targetReading,
        spokenText: textToEval,
        level,
        context,
      });
      setResult(res.evaluation);
      onEvaluated?.(res.evaluation.overallScore);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể phân tích câu nói lúc này.');
    } finally {
      setAnalyzing(false);
    }
  };

  const gradeStyle = (g: string) => {
    if (g === 'S' || g === 'A') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (g === 'B') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-red-50 text-red-700 border-red-200';
  };

  return (
    <div
      className={`rounded-2xl border border-red-200 bg-gradient-to-br from-white to-hust-light-red/40 ${
        compact ? 'p-4 space-y-3' : 'p-5 space-y-4'
      }`}
    >
      {/* Header & Model Audio */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 flex-1 min-w-[200px]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-hust-primary text-white text-[10px] font-extrabold uppercase">
              <Bot className="w-3 h-3" /> AI Luyện Nói & Sửa Lỗi ({level})
            </span>
          </div>
          <p className={`${compact ? 'text-base' : 'text-xl'} font-extrabold text-hust-text-primary leading-snug`}>
            {targetJp}
          </p>
          {targetReading && <p className="text-xs sm:text-sm font-semibold text-hust-primary">{targetReading}</p>}
          {(targetReading || targetJp) && <PitchAccentBadge reading={targetReading || targetJp} compact />}
          {meaningVi && <p className="text-xs text-hust-text-secondary">{meaningVi}</p>}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setAudioRate((r) => (r === 1.0 ? 0.75 : 1.0))}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-hust-border text-[11px] font-bold text-hust-text-secondary hover:border-hust-primary"
            title="Đổi tốc độ đọc mẫu"
          >
            {audioRate}x
          </button>
          <AudioSpeakerButton text={targetReading || targetJp} rate={audioRate} label="Nghe mẫu" />
        </div>
      </div>

      {/* Speech Recognition Mic + Editable Japanese Transcript */}
      <div className="bg-white rounded-xl border border-hust-border p-3.5 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => (listening ? stopListening() : void startListening())}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 transition-all ${
              listening
                ? 'bg-red-700 text-white animate-pulse shadow-md'
                : 'bg-hust-primary hover:bg-hust-primary-hover text-white shadow-xs'
            }`}
          >
            {listening ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {listening ? 'Đang nghe tiếng Nhật (Bấm để dừng)...' : 'Bấm nói tiếng Nhật (ja-JP)'}
          </button>

          <button
            type="button"
            disabled={analyzing || !spokenText.trim()}
            onClick={() => void handleAnalyze()}
            className="px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-45 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {analyzing ? 'Đang phân tích lỗi...' : 'Phân tích & Sửa lỗi AI'}
          </button>

          {(spokenText || result) && (
            <button
              type="button"
              onClick={() => {
                setSpokenText('');
                setResult(null);
                setErrorMsg('');
              }}
              className="px-3 py-2.5 rounded-xl border border-hust-border text-xs font-bold text-hust-text-secondary hover:text-hust-primary inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Thử lại
            </button>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-[11px] font-bold text-hust-text-secondary">
            Nội dung tiếng Nhật nhận diện được (có thể chỉnh sửa hoặc gõ trực tiếp để kiểm tra lỗi):
          </label>
          <input
            type="text"
            value={listening && interimText ? `${spokenText}${interimText}` : spokenText}
            onChange={(e) => setSpokenText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && spokenText.trim() && !analyzing) {
                void handleAnalyze();
              }
            }}
            placeholder="Ví dụ: はじめまして、みんです..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm font-semibold text-hust-text-primary focus:outline-none focus:border-hust-primary focus:bg-white"
          />
        </div>

        {recordedUrl && (
          <div className="flex items-center gap-2 pt-1 text-xs text-hust-text-secondary">
            <Play className="w-3.5 h-3.5 text-hust-primary shrink-0" />
            <span className="font-semibold">Giọng bạn vừa ghi:</span>
            <audio controls src={recordedUrl} className="h-8 flex-1 max-w-xs" />
          </div>
        )}

        {errorMsg && (
          <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Detailed AI Error Detection & Correction Report */}
      {result && (
        <div className="bg-white rounded-2xl border border-hust-border p-4 space-y-4 shadow-xs animate-fade-in">
          {/* Top Score + Breakdown */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-hust-border">
            <div className="flex items-center gap-3">
              <div
                className={`w-14 h-14 rounded-2xl border-2 flex flex-col items-center justify-center shrink-0 ${gradeStyle(
                  result.grade
                )}`}
              >
                <span className="text-xl font-black leading-none">{result.overallScore}</span>
                <span className="text-[10px] font-extrabold">Hạng {result.grade}</span>
              </div>
              <div>
                <p className="text-sm font-extrabold text-hust-text-primary">{result.summaryVi}</p>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-hust-text-secondary">
                  <span className="px-2 py-0.5 rounded bg-hust-bg-secondary font-bold">
                    Nội dung: {result.breakdown.contentAccuracy}%
                  </span>
                  <span className="px-2 py-0.5 rounded bg-hust-bg-secondary font-bold">
                    Trợ từ: {result.breakdown.particleAccuracy}%
                  </span>
                  <span className="px-2 py-0.5 rounded bg-hust-bg-secondary font-bold">
                    Trường âm/Ngắt: {result.breakdown.rhythmAccuracy}%
                  </span>
                  {result.xpAwarded > 0 && (
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-extrabold">
                      +{result.xpAwarded} XP
                    </span>
                  )}
                </div>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-hust-bg-secondary text-hust-text-secondary self-start">
              {result.aiEngine === 'linguistic_engine+gemini'
                ? 'HUST Linguistic Engine + Gemini AI'
                : 'HUST Japanese Linguistic Engine'}
            </span>
          </div>

          {/* Visual Color-Coded Alignment Diff */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-extrabold uppercase text-hust-text-secondary">
              So khớp từng âm tiết (Xanh: đúng • Đỏ: sai • Vàng: thiếu):
            </p>
            <div className="p-3 rounded-xl bg-hust-bg-secondary flex flex-wrap items-center gap-1 text-sm font-bold leading-relaxed">
              {result.diffSegments.map((seg, i) => {
                if (seg.status === 'match') {
                  return (
                    <span key={i} className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      {seg.text}
                    </span>
                  );
                }
                if (seg.status === 'wrong') {
                  return (
                    <span
                      key={i}
                      className="px-1.5 py-0.5 rounded bg-red-100 text-red-800 inline-flex items-center gap-1"
                    >
                      <span className="line-through opacity-75">{seg.text}</span>
                      <span>→ {seg.expected}</span>
                    </span>
                  );
                }
                if (seg.status === 'missing') {
                  return (
                    <span
                      key={i}
                      className="px-1.5 py-0.5 rounded border border-dashed border-amber-500 bg-amber-50 text-amber-800"
                      title="Âm tiết bị thiếu"
                    >
                      [thiếu: {seg.text}]
                    </span>
                  );
                }
                return (
                  <span
                    key={i}
                    className="px-1.5 py-0.5 rounded bg-gray-200 text-gray-600 line-through"
                    title="Âm tiết dư"
                  >
                    {seg.text}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Detected Errors List */}
          {result.errors.length === 0 ? (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              Không phát hiện lỗi phát âm, trợ từ hay trường âm nào! Hãy giữ vững phong độ nhé.
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-[11px] font-extrabold uppercase text-hust-primary flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Phát hiện {result.errors.length} lỗi cần sửa:
              </p>
              {result.errors.map((err, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                    err.severity === 'high'
                      ? 'bg-red-50/70 border-red-200 text-red-900'
                      : 'bg-amber-50/70 border-amber-200 text-amber-900'
                  }`}
                >
                  <p className="font-extrabold">{err.titleVi}</p>
                  <p className="leading-relaxed opacity-90">{err.tipVi}</p>
                </div>
              ))}
            </div>
          )}

          {/* Corrected Sentence + AI Coaching */}
          <div className="p-3.5 rounded-xl bg-hust-light-red/60 border border-red-100 text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-hust-primary inline-flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5" /> Câu chuẩn & Lời khuyên từ AI Sensei:
              </span>
              <AudioSpeakerButton text={result.correctedReading || result.correctedJp} size="sm" label="Nghe câu chuẩn" />
            </div>
            <p className="font-bold text-sm text-hust-text-primary">{result.correctedJp}</p>
            <p className="text-hust-text-secondary leading-relaxed">{result.aiCoachingVi}</p>
          </div>
        </div>
      )}
    </div>
  );
};
