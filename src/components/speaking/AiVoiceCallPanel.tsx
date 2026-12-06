import React, { useRef, useState } from 'react';
import { PhoneCall, PhoneOff, Mic, Square, Send, Bot, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { v2Api } from '../../api/v2Api.ts';
import { AudioSpeakerButton } from '../learning/AudioSpeakerButton.tsx';
import { PitchAccentBadge } from '../learning/PitchAccentBadge.tsx';

interface VoiceMessage {
  id: string;
  role: 'user' | 'ai';
  jp: string;
  reading?: string;
  vi?: string;
  errors?: Array<{ titleVi: string; tipVi: string }>;
}

interface SpeechRecLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const TOPICS = [
  'Tự giới thiệu & học tiếng Nhật',
  'Ẩm thực & sở thích cuối tuần',
  'Công việc IT & môi trường công sở Nhật',
  'Du lịch Nhật Bản & hỏi đường',
];

function speakJapaneseText(text: string) {
  if (!('speechSynthesis' in window) || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.98;
    window.speechSynthesis.speak(u);
  } catch {
    // ignore
  }
}

export const AiVoiceCallPanel: React.FC<{ level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1' }> = ({ level }) => {
  const [inCall, setInCall] = useState(false);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [listening, setListening] = useState(false);
  const [sending, setSending] = useState(false);
  const [callEndedSummary, setCallEndedSummary] = useState(false);
  const recRef = useRef<SpeechRecLike | null>(null);

  const startCall = () => {
    setInCall(true);
    setCallEndedSummary(false);
    const greetJp = 'こんにちは！HUST NihongoのAI先生です。今日は日本語で自由に話しましょう！まず、お名前と最近の調子を教えてください。';
    const greetReading = 'こんにちは！えーあいせんせいです。きょうはにほんごでじゆうにはなしましょう！';
    const greetVi = 'Xin chào! Tôi là AI Sensei của HUST Nihongo. Hôm nay hãy nói chuyện tự do bằng tiếng Nhật nhé! Trước hết hãy cho biết tên và tình hình gần đây của bạn.';
    setMessages([{ id: 'greet', role: 'ai', jp: greetJp, reading: greetReading, vi: greetVi }]);
    speakJapaneseText(greetJp);
  };

  const endCall = () => {
    try {
      recRef.current?.stop();
      window.speechSynthesis?.cancel();
    } catch {
      // ignore
    }
    setListening(false);
    setInCall(false);
    setCallEndedSummary(true);
  };

  const sendUserSpeech = async (textOverride?: string) => {
    const txt = (textOverride ?? inputText).trim();
    if (!txt || sending) return;
    setSending(true);
    setInputText('');

    const userMsg: VoiceMessage = { id: `u-${Date.now()}`, role: 'user', jp: txt };
    const nextHist = [...messages, userMsg];
    setMessages(nextHist);

    try {
      const res = await v2Api.voiceCallTurn({
        level,
        topic,
        spokenText: txt,
        history: nextHist.map((m) => ({ role: m.role, text: m.jp })),
      });
      const t = res.turn;
      const aiMsg: VoiceMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'ai',
        jp: t.aiReplyJp,
        reading: t.aiReplyReading,
        vi: t.aiReplyVi,
        errors: t.errors,
      };
      setMessages((prev) => [...prev, aiMsg]);
      speakJapaneseText(t.aiReplyReading || t.aiReplyJp);
    } catch {
      // ignore
    } finally {
      setSending(false);
    }
  };

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRecLike; webkitSpeechRecognition?: new () => SpeechRecLike };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = 'ja-JP';
    rec.continuous = false;
    rec.interimResults = true;
    let finalText = '';
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const chunk = e.results[i][0]?.transcript || '';
        if (e.results[i].isFinal) finalText += chunk;
        else interim += chunk;
      }
      setInputText((finalText + interim).trim());
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => {
      setListening(false);
      if (finalText.trim()) void sendUserSpeech(finalText.trim());
    };
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const allCallErrors = messages.flatMap((m) => m.errors || []);

  return (
    <div className="bg-white rounded-2xl border border-hust-border p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-hust-primary text-white text-[10px] font-extrabold uppercase">
            <Bot className="w-3 h-3" /> Voice Call AI ({level})
          </span>
          <h2 className="text-lg font-extrabold text-hust-text-primary mt-1">
            Gọi thoại Rảnh tay với AI Sensei
          </h2>
          <p className="text-xs text-hust-text-secondary">
            Nói tiếng Nhật liên tục — AI tự động trả lời bằng giọng đọc tiếng Nhật và tổng kết bảng lỗi ngữ pháp cuối cuộc gọi.
          </p>
        </div>

        {!inCall ? (
          <button
            type="button"
            onClick={startCall}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-xs"
          >
            <PhoneCall className="w-4 h-4" /> Bắt đầu cuộc gọi AI
          </button>
        ) : (
          <button
            type="button"
            onClick={endCall}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold inline-flex items-center gap-2"
          >
            <PhoneOff className="w-4 h-4" /> Kết thúc & Tổng kết lỗi
          </button>
        )}
      </div>

      {/* Topic Selector */}
      <div className="flex flex-wrap gap-1.5">
        {TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            disabled={inCall}
            onClick={() => setTopic(t)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
              topic === t
                ? 'bg-hust-soft-red border-hust-primary text-hust-primary'
                : 'bg-hust-bg-secondary border-transparent text-hust-text-secondary'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Call Feed */}
      {messages.length > 0 && (
        <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1 p-3 rounded-2xl bg-hust-bg-secondary/60 border border-hust-border">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] p-3.5 rounded-2xl space-y-1.5 ${
                  m.role === 'user'
                    ? 'bg-hust-primary text-white rounded-tr-sm'
                    : 'bg-white border border-hust-border text-hust-text-primary rounded-tl-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10px] font-extrabold uppercase ${m.role === 'user' ? 'text-red-100' : 'text-hust-primary'}`}>
                    {m.role === 'user' ? 'Bạn nói' : 'AI Sensei'}
                  </span>
                  {m.role === 'ai' && <AudioSpeakerButton text={m.reading || m.jp} size="sm" />}
                </div>
                <p className="text-sm font-bold">{m.jp}</p>
                {m.vi && <p className="text-xs text-hust-text-secondary">{m.vi}</p>}
                {m.role === 'ai' && m.reading && <PitchAccentBadge reading={m.reading} compact />}
                {m.errors && m.errors.length > 0 && (
                  <div className="pt-1.5 border-t border-amber-200 space-y-1">
                    {m.errors.map((e, i) => (
                      <p key={i} className="text-[11px] font-semibold text-amber-800">
                        ⚠️ {e.titleVi}: {e.tipVi}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Voice / Text Controls when in call */}
      {inCall && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleMic}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 ${
              listening ? 'bg-red-700 text-white animate-pulse' : 'bg-hust-primary text-white hover:bg-hust-primary-hover'
            }`}
          >
            {listening ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {listening ? 'Đang nghe...' : 'Nói tiếng Nhật'}
          </button>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && inputText.trim()) void sendUserSpeech();
            }}
            placeholder="Nói qua Micro hoặc gõ câu tiếng Nhật để AI đáp lại..."
            className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm focus:outline-none focus:border-hust-primary focus:bg-white"
          />
          <button
            type="button"
            disabled={sending || !inputText.trim()}
            onClick={() => void sendUserSpeech()}
            className="px-4 py-2.5 rounded-xl bg-gray-900 text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-45"
          >
            <Send className="w-3.5 h-3.5" /> Gửi
          </button>
        </div>
      )}

      {/* End-of-call Error Summary */}
      {callEndedSummary && (
        <div className="p-4 rounded-2xl bg-hust-light-red/60 border border-red-200 space-y-2 text-xs">
          <p className="font-extrabold text-hust-primary text-sm flex items-center gap-1.5">
            {allCallErrors.length === 0 ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4" />}
            Bảng tổng kết cuộc gọi ({messages.filter((m) => m.role === 'user').length} lượt bạn nói)
          </p>
          {allCallErrors.length === 0 ? (
            <p className="text-emerald-800 font-semibold">
              Tuyệt vời! Không phát hiện lỗi trợ từ hay văn phong nào trong cuộc gọi vừa rồi.
            </p>
          ) : (
            <ul className="list-disc pl-4 space-y-1 text-hust-text-primary">
              {allCallErrors.map((e, i) => (
                <li key={i}>
                  <strong>{e.titleVi}:</strong> {e.tipVi}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
