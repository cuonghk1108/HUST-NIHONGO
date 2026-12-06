import React, { useEffect, useState } from 'react';
import { Briefcase, Mail, Crown, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { v2Api } from '../api/v2Api.ts';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';

type CareerTab = 'interview' | 'email' | 'keigo';

export const CareerJapanesePage: React.FC = () => {
  const [tab, setTab] = useState<CareerTab>('interview');

  // 1. Interview Simulator
  const [tracks, setTracks] = useState<Awaited<ReturnType<typeof v2Api.getInterviews>>['tracks']>([]);
  const [trackIdx, setTrackIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [answerJp, setAnswerJp] = useState('');
  const [intEval, setIntEval] = useState<Awaited<ReturnType<typeof v2Api.evaluateInterview>>['evaluation'] | null>(null);
  const [intLoading, setIntLoading] = useState(false);

  // 2. Business Email Studio
  const [templates, setTemplates] = useState<Awaited<ReturnType<typeof v2Api.getEmailTemplates>>['templates']>([]);
  const [subject, setSubject] = useState('【ご報告】ログイン機能の進捗について');
  const [body, setBody] = useState('佐藤様\n\nいつもお世話になっております。ミンです。\nログイン機能のテストが完了いたしましたのでご報告申し上げます。\nご確認のほどよろしくお願いいたします。');
  const [emailEval, setEmailEval] = useState<Awaited<ReturnType<typeof v2Api.checkEmail>>['evaluation'] | null>(null);

  // 3. Keigo 3-Level Transformer
  const [presets, setPresets] = useState<Awaited<ReturnType<typeof v2Api.getKeigoPresets>>['presets']>([]);
  const [keigoInput, setKeigoInput] = useState('確認します');
  const [keigoResult, setKeigoResult] = useState<Awaited<ReturnType<typeof v2Api.transformKeigo>>['result'] | null>(null);

  useEffect(() => {
    void v2Api.getInterviews().then((r) => setTracks(r.tracks)).catch(() => {});
    void v2Api.getEmailTemplates().then((r) => setTemplates(r.templates)).catch(() => {});
    void v2Api.getKeigoPresets().then((r) => setPresets(r.presets)).catch(() => {});
    void v2Api.transformKeigo('確認します').then((r) => setKeigoResult(r.result)).catch(() => {});
  }, []);

  const activeTrack = tracks[trackIdx];
  const activeQ = activeTrack?.questions[qIdx];

  const handleEvalInterview = async () => {
    if (!activeTrack || !activeQ || !answerJp.trim()) return;
    setIntLoading(true);
    try {
      const res = await v2Api.evaluateInterview({
        trackId: activeTrack.id,
        questionId: activeQ.id,
        answerJp,
      });
      setIntEval(res.evaluation);
    } catch {
      // ignore
    } finally {
      setIntLoading(false);
    }
  };

  const handleCheckEmail = async () => {
    try {
      const res = await v2Api.checkEmail(subject, body);
      setEmailEval(res.evaluation);
    } catch {
      // ignore
    }
  };

  const handleTransformKeigo = async (override?: string) => {
    const t = (override ?? keigoInput).trim();
    if (!t) return;
    try {
      const res = await v2Api.transformKeigo(t);
      setKeigoResult(res.result);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
          Tiếng Nhật Nghề Nghiệp & Công Sở Bách Khoa
        </p>
        <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
          Phỏng Vấn Nhật Bản • Email Ho-Ren-So • Chuyển Đổi Kính Ngữ 3 Cấp
        </h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Chuẩn bị thực chiến cho sinh viên & kỹ sư ứng tuyển doanh nghiệp Nhật: giả lập phỏng vấn AI, chấm email thương mại và đổi nhanh Kính ngữ.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-hust-border overflow-x-auto">
        {[
          { id: 'interview' as const, label: 'Phòng Phỏng Vấn AI', icon: <Briefcase className="w-4 h-4" /> },
          { id: 'email' as const, label: 'Studio Email & Ho-Ren-So', icon: <Mail className="w-4 h-4" /> },
          { id: 'keigo' as const, label: 'Chuyển Đổi Kính Ngữ 3 Cấp', icon: <Crown className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap ${
              tab === t.id ? 'bg-hust-primary text-white shadow-xs' : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: AI JOB INTERVIEW SIMULATOR */}
      {tab === 'interview' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2.5">
            {tracks.map((tr, i) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => {
                  setTrackIdx(i);
                  setQIdx(0);
                  setAnswerJp('');
                  setIntEval(null);
                }}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  trackIdx === i ? 'bg-hust-light-red border-hust-primary shadow-xs' : 'bg-white border-hust-border hover:border-hust-primary'
                }`}
              >
                <span className="px-2 py-0.5 rounded bg-hust-primary text-white text-[10px] font-extrabold">{tr.level}</span>
                <h3 className="text-sm font-extrabold text-hust-text-primary mt-1.5">{tr.title}</h3>
                <p className="text-xs text-hust-text-secondary mt-0.5">{tr.companyType}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8">
            {activeTrack && activeQ && (
              <div className="bg-white rounded-2xl border border-hust-border p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-hust-primary uppercase">
                    Câu hỏi {qIdx + 1} / {activeTrack.questions.length}
                  </span>
                  <div className="flex gap-1.5">
                    {activeTrack.questions.map((q, idx) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setQIdx(idx);
                          setAnswerJp('');
                          setIntEval(null);
                        }}
                        className={`w-7 h-7 rounded-lg text-xs font-extrabold ${
                          qIdx === idx ? 'bg-hust-primary text-white' : 'bg-hust-bg-secondary text-hust-text-secondary'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-hust-light-red/70 border border-red-200 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-hust-primary uppercase">Nhà tuyển dụng Nhật hỏi:</span>
                    <AudioSpeakerButton text={activeQ.interviewerJp} size="sm" label="Nghe câu hỏi" />
                  </div>
                  <p className="text-base font-extrabold text-hust-text-primary">{activeQ.interviewerJp}</p>
                  <p className="text-xs text-hust-text-secondary">{activeQ.interviewerVi}</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-hust-text-primary">Câu trả lời tiếng Nhật của bạn:</label>
                  <textarea
                    rows={4}
                    value={answerJp}
                    onChange={(e) => setAnswerJp(e.target.value)}
                    placeholder="Gõ câu trả lời phỏng vấn (hoặc thử cố ý dùng 貴社 / 了解 để xem AI bắt lỗi)..."
                    className="w-full p-3.5 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm font-semibold focus:outline-none focus:border-hust-primary focus:bg-white"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={intLoading || !answerJp.trim()}
                      onClick={() => void handleEvalInterview()}
                      className="px-5 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-45"
                    >
                      <Sparkles className="w-4 h-4" />
                      {intLoading ? 'AI đang chấm phỏng vấn...' : 'Chấm điểm & Sửa Kính ngữ Phỏng vấn'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAnswerJp(activeQ.modelAnswerJp)}
                      className="px-4 py-2.5 rounded-xl border border-hust-border text-xs font-bold text-hust-text-secondary hover:border-hust-primary"
                    >
                      Điền câu mẫu chuẩn để tham khảo
                    </button>
                  </div>
                </div>

                {intEval && (
                  <div className="p-4 rounded-2xl bg-hust-bg-secondary border border-hust-border space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-base font-black text-hust-primary">
                        Điểm Phỏng vấn: {intEval.score}/100 — {intEval.keigoGrade}
                      </span>
                      <AudioSpeakerButton text={intEval.modelAnswerJp} size="sm" label="Nghe đáp án mẫu" />
                    </div>
                    {intEval.businessWarnings.length > 0 && (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 space-y-1">
                        {intEval.businessWarnings.map((w, i) => (
                          <p key={i} className="font-bold flex items-start gap-1.5">
                            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" /> {w}
                          </p>
                        ))}
                      </div>
                    )}
                    <div className="p-3 rounded-xl bg-white border border-hust-border space-y-1">
                      <p className="font-extrabold text-hust-primary uppercase text-[10px]">Câu trả lời mẫu ghi điểm tuyển dụng:</p>
                      <p className="text-sm font-bold text-hust-text-primary">{intEval.modelAnswerJp}</p>
                      <p className="text-hust-text-secondary">{intEval.modelAnswerVi}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: BUSINESS EMAIL & HO-REN-SO STUDIO */}
      {tab === 'email' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2.5">
            <p className="text-xs font-extrabold uppercase text-hust-text-secondary px-1">Mẫu Email Công sở Nhật</p>
            {templates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setSubject(tpl.sampleSubject);
                  setBody(tpl.sampleBody);
                  setEmailEval(null);
                }}
                className="w-full text-left p-4 rounded-2xl bg-white border border-hust-border hover:border-hust-primary space-y-1 transition-all shadow-xs"
              >
                <h3 className="text-sm font-extrabold text-hust-text-primary">{tpl.title}</h3>
                <p className="text-xs text-hust-text-secondary">{tpl.situationVi}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-hust-border p-5 space-y-4 shadow-xs">
            <div className="space-y-1">
              <label className="text-xs font-extrabold text-hust-text-secondary">Tiêu đề Email (件名):</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-extrabold text-hust-text-secondary">Nội dung Email (本文):</label>
              <textarea
                rows={7}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm font-medium leading-relaxed"
              />
            </div>
            <button
              type="button"
              onClick={() => void handleCheckEmail()}
              className="px-5 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Kiểm tra chuẩn Business Email Nhật
            </button>

            {emailEval && (
              <div className="p-4 rounded-2xl bg-hust-bg-secondary border border-hust-border space-y-3 text-xs">
                <p className="text-base font-black text-hust-primary">
                  Điểm chuẩn nghi thức: {emailEval.score}/100 — {emailEval.grade}
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {emailEval.checks.map((c, i) => (
                    <div
                      key={i}
                      className={`p-2.5 rounded-xl border font-bold flex items-center gap-1.5 ${
                        c.passed ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-700'
                      }`}
                    >
                      {c.passed ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                      <span>{c.label}</span>
                    </div>
                  ))}
                </div>
                <p className="text-hust-text-primary font-semibold">{emailEval.adviceVi}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: KEIGO 3-LEVEL TRANSFORMER */}
      {tab === 'keigo' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-hust-border p-5 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={keigoInput}
                onChange={(e) => setKeigoInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleTransformKeigo();
                }}
                placeholder="Nhập động từ hoặc câu tiếng Nhật (vd: 行く, 見る, 確認します, 分かりました)..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm font-bold"
              />
              <button
                type="button"
                onClick={() => void handleTransformKeigo()}
                className="px-5 py-2.5 rounded-xl bg-hust-primary text-white text-xs font-extrabold"
              >
                Chuyển đổi 3 Cấp độ
              </button>
            </div>

            {keigoResult && (
              <div className="space-y-3">
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                    <span className="font-extrabold text-gray-500 uppercase text-[10px]">1. Thể thường (普通体)</span>
                    <p className="text-base font-extrabold text-hust-text-primary mt-1">{keigoResult.plain}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
                    <span className="font-extrabold text-blue-700 uppercase text-[10px]">2. Thể lịch sự (丁寧語)</span>
                    <p className="text-base font-extrabold text-blue-900 mt-1">{keigoResult.polite}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                    <span className="font-extrabold text-amber-800 uppercase text-[10px]">3a. Tôn kính (尊敬語 — Khách)</span>
                    <p className="text-base font-extrabold text-amber-950 mt-1">{keigoResult.honorific}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-hust-light-red border border-red-200">
                    <span className="font-extrabold text-hust-primary uppercase text-[10px]">3b. Khiêm nhường (謙譲語 — Mình)</span>
                    <p className="text-base font-extrabold text-hust-text-primary mt-1">{keigoResult.humble}</p>
                  </div>
                </div>
                <p className="text-xs text-hust-text-secondary bg-hust-bg-secondary p-3 rounded-xl">
                  💡 {keigoResult.explanationVi}
                </p>
              </div>
            )}
          </div>

          {/* Curated 12 Essential Keigo Reference Table */}
          <div className="bg-white rounded-2xl border border-hust-border p-5 space-y-3 shadow-xs overflow-x-auto">
            <h3 className="text-sm font-extrabold text-hust-text-primary">Bảng Tra Cứu Nhanh 12 Cặp Kính Ngữ Quan Trọng Nhất</h3>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-hust-border text-hust-text-secondary uppercase text-[10px]">
                  <th className="py-2 pr-3">Ý nghĩa</th>
                  <th className="py-2 pr-3">Thường</th>
                  <th className="py-2 pr-3">Lịch sự</th>
                  <th className="py-2 pr-3">Tôn kính (尊敬語)</th>
                  <th className="py-2">Khiêm nhường (謙譲語)</th>
                </tr>
              </thead>
              <tbody>
                {presets.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => {
                      setKeigoInput(p.politeJp);
                      void handleTransformKeigo(p.politeJp);
                    }}
                    className="border-b border-hust-border/60 hover:bg-hust-light-red/40 cursor-pointer"
                  >
                    <td className="py-2.5 pr-3 font-extrabold text-hust-text-primary">{p.meaningVi}</td>
                    <td className="py-2.5 pr-3">{p.plainJp}</td>
                    <td className="py-2.5 pr-3 text-blue-700 font-bold">{p.politeJp}</td>
                    <td className="py-2.5 pr-3 text-amber-800 font-bold">{p.honorificJp}</td>
                    <td className="py-2.5 text-hust-primary font-extrabold">{p.humbleJp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
