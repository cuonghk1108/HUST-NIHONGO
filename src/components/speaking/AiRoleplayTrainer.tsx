import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Mic,
  Square,
  Send,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { learningApi } from '../../api/learningApi.ts';
import { AudioSpeakerButton } from '../learning/AudioSpeakerButton.tsx';

type KaiwaScenario = Awaited<ReturnType<typeof learningApi.getKaiwaScenarios>>['scenarios'][number];
type RoleplayReply = Awaited<ReturnType<typeof learningApi.evaluateRoleplayTurn>>['reply'];

interface ChatEntry {
  id: string;
  role: 'partner' | 'user' | 'feedback';
  speakerName?: string;
  jp?: string;
  reading?: string;
  vi?: string;
  feedback?: RoleplayReply;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecCtor = new () => SpeechRecognitionLike;

function getSpeechRecCtor(): SpeechRecCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecCtor;
    webkitSpeechRecognition?: SpeechRecCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export const AiRoleplayTrainer: React.FC<{ levelFilter: string; onEarnedXp?: () => void }> = ({
  levelFilter,
  onEarnedXp,
}) => {
  const [scenarios, setScenarios] = useState<KaiwaScenario[]>([]);
  const [selected, setSelected] = useState<KaiwaScenario | null>(null);
  const [loading, setLoading] = useState(true);
  const [chat, setChat] = useState<ChatEntry[]>([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [listening, setListening] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [micNote, setMicNote] = useState('');
  const [showHints, setShowHints] = useState(true);

  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await learningApi.getKaiwaScenarios(levelFilter);
        if (!active) return;
        setScenarios(res.scenarios);
        if (res.scenarios.length > 0) {
          startScenario(res.scenarios[0]);
        } else {
          setSelected(null);
          setChat([]);
        }
      } catch {
        if (active) setScenarios([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [levelFilter]);

  const startScenario = (sc: KaiwaScenario) => {
    setSelected(sc);
    setUserInput('');
    setMicNote('');
    setIsComplete(false);
    const firstTurn = sc.turns[0];
    if (firstTurn && firstTurn.speaker === 'partner') {
      setChat([
        {
          id: `init-${sc.id}`,
          role: 'partner',
          speakerName: firstTurn.speakerName,
          jp: firstTurn.jp,
          reading: firstTurn.reading,
          vi: firstTurn.vi,
        },
      ]);
      setTurnIndex(1);
    } else {
      setChat([]);
      setTurnIndex(0);
    }
  };

  const currentUserTurn = (() => {
    if (!selected || isComplete) return null;
    for (let i = turnIndex; i < selected.turns.length; i++) {
      if (selected.turns[i].speaker === 'user') return { turn: selected.turns[i], idx: i };
    }
    return null;
  })();

  const toggleMic = () => {
    if (listening) {
      try {
        recRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }
    setMicNote('');
    const Ctor = getSpeechRecCtor();
    if (!Ctor) {
      setMicNote('Trình duyệt chưa hỗ trợ Web Speech (ja-JP). Hãy gõ hoặc chọn mẫu câu tiếng Nhật bên dưới để đối đáp cùng AI!');
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = 'ja-JP';
      rec.continuous = false;
      rec.interimResults = true;
      let finalTxt = '';
      rec.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const chunk = e.results[i][0]?.transcript || '';
          if (e.results[i].isFinal) finalTxt += chunk;
          else interim += chunk;
        }
        setUserInput((finalTxt + interim).trim());
      };
      rec.onerror = () => {
        setMicNote('Không thể ghi nhận giọng nói lúc này. Bạn có thể gõ câu trả lời tiếng Nhật trực tiếp vào ô chat.');
        setListening(false);
      };
      rec.onend = () => setListening(false);
      recRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setMicNote('Không thể khởi động Micro. Hãy nhập trực tiếp câu tiếng Nhật bên dưới.');
      setListening(false);
    }
  };

  const handleSubmitReply = async (overrideText?: string) => {
    if (!selected || isComplete) return;
    const spoken = (overrideText ?? userInput).trim();
    if (!spoken) return;

    setSubmitting(true);
    setMicNote('');
    const activeTurnIdx = currentUserTurn?.idx ?? turnIndex;

    // Append user's spoken line immediately
    setChat((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: 'user',
        speakerName: 'Bạn',
        jp: spoken,
      },
    ]);
    setUserInput('');

    try {
      const res = await learningApi.evaluateRoleplayTurn({
        scenarioId: selected.id,
        turnIndex: activeTurnIdx,
        spokenText: spoken,
      });
      const r = res.reply;
      const appended: ChatEntry[] = [
        {
          id: `fb-${Date.now()}`,
          role: 'feedback',
          feedback: r,
        },
      ];
      if (r.partnerReply) {
        appended.push({
          id: `p-${Date.now() + 1}`,
          role: 'partner',
          speakerName: r.partnerReply.speakerName,
          jp: r.partnerReply.jp,
          reading: r.partnerReply.reading,
          vi: r.partnerReply.vi,
        });
      }
      setChat((prev) => [...prev, ...appended]);
      setTurnIndex(r.nextTurnIndex);
      setIsComplete(r.isScenarioComplete);
      if (r.xpAwarded > 0) onEarnedXp?.();
    } catch (err) {
      setMicNote(err instanceof Error ? err.message : 'Không thể phân tích lượt hội thoại.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="h-64 rounded-2xl bg-white border border-hust-border animate-pulse" />;
  }

  return (
    <div className="grid lg:grid-cols-12 gap-5">
      {/* Left: 45 Kaiwa Roleplay Scenarios */}
      <div className="lg:col-span-4 space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
        <p className="text-xs font-extrabold uppercase text-hust-text-secondary px-1">
          {scenarios.length} Kịch bản Kaiwa Thực tế
        </p>
        {scenarios.map((sc) => {
          const isSel = selected?.id === sc.id;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => startScenario(sc)}
              className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                isSel
                  ? 'bg-hust-light-red border-hust-primary shadow-xs'
                  : 'bg-white border-hust-border hover:border-hust-primary'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded bg-hust-primary text-white text-[10px] font-extrabold">
                  {sc.level}
                </span>
                <span className="text-[10px] font-bold text-hust-text-secondary">
                  {sc.turns.length} lượt thoại
                </span>
              </div>
              <h3 className="text-sm font-extrabold text-hust-text-primary mt-1.5">{sc.title}</h3>
              <p className="text-[11px] font-semibold text-hust-primary mt-0.5">{sc.titleJa}</p>
              <p className="text-xs text-hust-text-secondary mt-1 line-clamp-2">{sc.sceneVi}</p>
            </button>
          );
        })}
      </div>

      {/* Right: Interactive AI Roleplay Workspace */}
      <div className="lg:col-span-8">
        {selected && (
          <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-4">
            {/* Scenario Context Banner */}
            <div className="p-4 rounded-2xl bg-hust-light-red/70 border border-red-200 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-hust-primary text-white text-xs font-extrabold">
                    {selected.level} • KAIWA AI
                  </span>
                  <h2 className="text-base font-extrabold text-hust-text-primary">{selected.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => startScenario(selected)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-hust-border text-xs font-bold text-hust-text-secondary hover:text-hust-primary inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Đóng vai lại
                </button>
              </div>
              <p className="text-xs text-hust-text-primary">
                <strong>Bối cảnh:</strong> {selected.sceneVi}
              </p>
              <p className="text-xs text-hust-text-secondary">
                <strong>Vai của bạn:</strong> {selected.roleVi}
              </p>
            </div>

            {/* Chat Conversation Feed */}
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {chat.map((entry) => {
                if (entry.role === 'partner') {
                  return (
                    <div key={entry.id} className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-hust-soft-red text-hust-primary flex items-center justify-center shrink-0 mt-0.5">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div className="flex-1 p-3.5 rounded-2xl rounded-tl-sm bg-hust-bg-secondary border border-hust-border space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-hust-primary">{entry.speakerName}</span>
                          {entry.jp && <AudioSpeakerButton text={entry.reading || entry.jp} size="sm" />}
                        </div>
                        <p className="text-sm font-bold text-hust-text-primary">{entry.jp}</p>
                        {entry.reading && <p className="text-xs text-hust-primary">{entry.reading}</p>}
                        {entry.vi && <p className="text-xs text-hust-text-secondary">{entry.vi}</p>}
                      </div>
                    </div>
                  );
                }

                if (entry.role === 'user') {
                  return (
                    <div key={entry.id} className="flex justify-end">
                      <div className="max-w-[85%] p-3.5 rounded-2xl rounded-tr-sm bg-hust-primary text-white space-y-1">
                        <span className="text-[10px] font-bold text-red-100 uppercase">Bạn vừa nói</span>
                        <p className="text-sm font-bold">{entry.jp}</p>
                      </div>
                    </div>
                  );
                }

                const fb = entry.feedback!;
                return (
                  <div
                    key={entry.id}
                    className={`p-3.5 rounded-2xl border text-xs space-y-2 ${
                      fb.isNatural
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : 'bg-amber-50/80 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-extrabold inline-flex items-center gap-1.5">
                        {fb.isNatural ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                        )}
                        <Bot className="w-3.5 h-3.5" />
                        AI Sửa lỗi & Nhận xét • Điểm tự nhiên: {fb.score}/100
                      </span>
                      {fb.xpAwarded > 0 && (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-extrabold">
                          +{fb.xpAwarded} XP
                        </span>
                      )}
                    </div>
                    <p className="leading-relaxed">{fb.coachingVi}</p>
                    {fb.errors.length > 0 && (
                      <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                        {fb.errors.slice(0, 3).map((e, i) => (
                          <li key={i}>
                            <strong>{e.titleVi}:</strong> {e.tipVi}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="p-2.5 rounded-xl bg-white/80 border border-black/5 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase text-hust-primary">
                          Câu tự nhiên chuẩn bản xứ:
                        </span>
                        <p className="font-bold text-hust-text-primary">{fb.correctedJp}</p>
                        <p className="text-[11px] text-hust-text-secondary">{fb.correctedVi}</p>
                      </div>
                      <AudioSpeakerButton text={fb.correctedReading || fb.correctedJp} size="sm" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Active Turn Input & Branching Hints */}
            {isComplete ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-emerald-800 text-sm font-extrabold">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                  Bạn đã hoàn thành trọn vẹn kịch bản hội thoại 「{selected.title}」!
                </div>
                <button
                  type="button"
                  onClick={() => startScenario(selected)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
                >
                  Luyện lại kịch bản này
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-hust-border space-y-3">
                {currentUserTurn?.turn.options && currentUserTurn.turn.options.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase text-hust-primary">
                        Gợi ý đáp lại (chọn thử hoặc tự nói bằng micro bên dưới):
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowHints((s) => !s)}
                        className="text-[11px] font-bold text-hust-text-secondary hover:text-hust-primary"
                      >
                        {showHints ? 'Ẩn gợi ý (Tự nói)' : 'Hiện gợi ý'}
                      </button>
                    </div>
                    {showHints && (
                      <div className="grid gap-1.5">
                        {currentUserTurn.turn.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            disabled={submitting}
                            onClick={() => void handleSubmitReply(opt.jp)}
                            className="text-left p-3 rounded-xl border border-hust-border hover:border-hust-primary hover:bg-hust-light-red/40 transition-all text-xs space-y-0.5"
                          >
                            <p className="font-bold text-hust-text-primary">{opt.jp}</p>
                            <p className="text-hust-text-secondary">{opt.vi}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleMic}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 ${
                      listening
                        ? 'bg-red-700 text-white animate-pulse'
                        : 'bg-hust-soft-red text-hust-primary hover:bg-hust-primary hover:text-white'
                    }`}
                  >
                    {listening ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    {listening ? 'Dừng nói' : 'Nói (ja-JP)'}
                  </button>
                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && userInput.trim() && !submitting) {
                        void handleSubmitReply();
                      }
                    }}
                    placeholder="Nói qua Micro hoặc gõ câu trả lời tiếng Nhật của bạn..."
                    className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm focus:outline-none focus:border-hust-primary focus:bg-white"
                  />
                  <button
                    type="button"
                    disabled={submitting || !userInput.trim()}
                    onClick={() => void handleSubmitReply()}
                    className="px-4 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-45"
                  >
                    <Send className="w-3.5 h-3.5" /> {submitting ? 'AI đang chấm...' : 'Gửi & Sửa lỗi'}
                  </button>
                </div>

                {micNote && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 font-semibold">
                    {micNote}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
