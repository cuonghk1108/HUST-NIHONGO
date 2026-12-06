import React, { useEffect, useState } from 'react';
import { Bot, Send, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { learningApi } from '../api/learningApi.ts';
import type { Lesson } from '../types/index.ts';

type TutorMode = 'short' | 'detailed' | 'breakdown' | 'compare' | 'examples' | 'practice';

const MODES: Array<{ id: TutorMode; label: string }> = [
  { id: 'short', label: 'Ngắn gọn' },
  { id: 'detailed', label: 'Chi tiết' },
  { id: 'breakdown', label: 'Phân tích câu' },
  { id: 'compare', label: 'So sánh dễ nhầm' },
  { id: 'examples', label: 'Ví dụ thực tế' },
  { id: 'practice', label: 'Tạo bài tập' },
];

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  disclaimer?: string;
}

export const AiTutorPage: React.FC = () => {
  const { user } = useAuth();
  const [level, setLevel] = useState<'N5' | 'N4' | 'N3' | 'N2' | 'N1'>(user?.current_level || 'N5');
  const [mode, setMode] = useState<TutorMode>('detailed');
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLessonTitle, setSelectedLessonTitle] = useState<string>('');
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    learningApi
      .getAllLessons(level)
      .then((res) => setLessons(res.lessons.slice(0, 30)))
      .catch(() => setLessons([]));
  }, [level]);

  const askTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (q.length < 2 || loading) return;

    setErrorMsg('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }]);
    setQuestion('');
    setLoading(true);

    try {
      const resp = await fetch('/api/v1/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          level,
          mode,
          lessonContext: selectedLessonTitle || undefined,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setErrorMsg(data.error || data.message || 'Không thể kết nối AI Sensei.');
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: data.answer, disclaimer: data.disclaimer },
        ]);
      }
    } catch {
      setErrorMsg('Mất kết nối tới máy chủ AI Sensei.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">Trợ lý ngôn ngữ thông minh</p>
        <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">HUST Nihongo AI Sensei</h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Giải thích ngữ pháp, phân tích cấu trúc câu, so sánh sắc thái dễ nhầm và tạo bài tập theo cấp độ JLPT.
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl border border-hust-border p-4 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-hust-text-secondary">Cấp độ:</span>
          {(['N5', 'N4', 'N3', 'N2', 'N1'] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setLevel(lv)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                level === lv ? 'bg-hust-primary text-white' : 'bg-hust-bg-secondary text-hust-text-secondary'
              }`}
            >
              {lv}
            </button>
          ))}
          <select
            value={selectedLessonTitle}
            onChange={(e) => setSelectedLessonTitle(e.target.value)}
            className="ml-auto px-3 py-1.5 rounded-xl border border-hust-border text-xs font-semibold max-w-xs"
          >
            <option value="">Ngữ cảnh chung ({level})</option>
            {lessons.map((l) => (
              <option key={l.id} value={`${l.unit_title} — ${l.title}`}>
                {l.unit_title} — {l.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                mode === m.id
                  ? 'bg-hust-soft-red border-hust-primary text-hust-primary'
                  : 'bg-white border-hust-border text-hust-text-secondary'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-4 min-h-[340px] flex flex-col justify-between">
        <div className="space-y-3 overflow-y-auto max-h-[420px]">
          {messages.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-hust-soft-red text-hust-primary flex items-center justify-center mx-auto">
                <Bot className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-hust-text-primary">Bạn muốn hỏi điều gì về tiếng Nhật hôm nay?</p>
              <div className="flex flex-wrap justify-center gap-2">
                {[
                  'Phân biệt trợ từ は và が kèm ví dụ dễ hiểu',
                  'So sánh ように và ために ở N4',
                  'Khi nào dùng わけがない và わけではない?',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setQuestion(sample)}
                    className="px-3 py-1.5 rounded-xl bg-hust-bg-secondary hover:bg-hust-soft-red text-xs font-semibold text-hust-text-primary"
                  >
                    <Sparkles className="w-3 h-3 inline mr-1 text-hust-primary" />
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`p-4 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-hust-primary text-white ml-auto max-w-[85%]'
                    : 'bg-hust-bg-secondary text-hust-text-primary mr-auto max-w-[92%]'
                }`}
              >
                {m.text}
                {m.disclaimer && (
                  <p className="text-[11px] text-hust-text-secondary mt-2 pt-2 border-t border-hust-border">
                    {m.disclaimer}
                  </p>
                )}
              </div>
            ))
          )}
          {loading && <div className="text-xs text-hust-text-secondary animate-pulse">AI Sensei đang soạn giải thích...</div>}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={askTutor} className="flex gap-2 pt-3 border-t border-hust-border">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Nhập câu hỏi ngữ pháp, từ vựng, Kanji tiếng Nhật..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm focus:outline-none focus:border-hust-primary focus:bg-white"
          />
          <button
            type="submit"
            disabled={loading || question.trim().length < 2}
            className="px-5 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Send className="w-4 h-4" /> Gửi
          </button>
        </form>
      </div>
    </div>
  );
};
