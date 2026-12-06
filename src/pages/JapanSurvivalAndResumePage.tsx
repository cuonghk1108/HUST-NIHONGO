import React, { useCallback, useEffect, useState } from 'react';
import {
  MapPin,
  FileSpreadsheet,
  Printer,
  CheckCircle2,
  XCircle,
  Save,
  Plus,
  Trash2,
  Sparkles,
  FileCheck2,
  BookOpen,
} from 'lucide-react';
import {
  v3Api,
  type JapaneseEraInfo,
  type ResumeData,
  type SurvivalStage,
} from '../api/v3Api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';

type LifeTab = 'survival' | 'resume' | 'worksheets';

function clientToJapaneseEra(isoOrYm: string): string {
  const m = String(isoOrYm || '').trim().match(/^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?/);
  if (!m) return isoOrYm;
  const y = Number(m[1]);
  const mo = m[2] ? Number(m[2]) : 6;
  const d = m[3] ? Number(m[3]) : 1;
  const ymd = y * 10000 + mo * 100 + d;
  if (ymd >= 20190501) {
    const ey = y - 2018;
    return `令和${ey === 1 ? '元' : ey}年${m[2] ? `${mo}月` : ''}`;
  }
  if (ymd >= 19890108) {
    const ey = y - 1988;
    return `平成${ey === 1 ? '元' : ey}年${m[2] ? `${mo}月` : ''}`;
  }
  if (ymd >= 19261225) {
    const ey = y - 1925;
    return `昭和${ey === 1 ? '元' : ey}年${m[2] ? `${mo}月` : ''}`;
  }
  return `${y}年${m[2] ? `${mo}月` : ''}`;
}

export const JapanSurvivalAndResumePage: React.FC = () => {
  const { isAuthenticated, showToast, refreshUser } = useAuth();
  const [tab, setTab] = useState<LifeTab>('survival');

  // 1. Survival state
  const [stages, setStages] = useState<SurvivalStage[]>([]);
  const [completedStages, setCompletedStages] = useState<string[]>([]);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [submittingStage, setSubmittingStage] = useState(false);

  // 2. Rirekisho CV state
  const [resume, setResume] = useState<ResumeData>({
    fullNameKanji: 'グエン・ヴァン・アン',
    fullNameFurigana: 'グエン ヴァン アン',
    birthDate: '2003-01-15',
    gender: '男',
    email: 'student@hust.edu.vn',
    phone: '0912-345-678',
    address: 'ハノイ市ハイバーチュン区ダイコーヴィエット通り1番',
    education: [
      { yearMonth: '2021-09', detail: 'ハノイ工科大学（HUST）情報技術学部 入学' },
      { yearMonth: '2026-06', detail: 'ハノイ工科大学（HUST）卒業見込み' },
    ],
    licenses: [
      { yearMonth: '2025-12', detail: '日本語能力試験（JLPT）N3 合格' },
      { yearMonth: '2026-03', detail: '基本情報技術者試験（FE）相当 合格' },
    ],
    jikoPr:
      '私はハノイ工科大学で情報技術を専攻し、Webアプリケーション開発とチーム開発に取り組んでまいりました。毎日継続して日本語を学習しており、貴社で早期に戦力となれるよう尽力いたします。',
    shiboDoki:
      '日本の高い技術力とものづくり文化に強く惹かれ、貴社の開発チームで価値あるプロダクトづくりに貢献したいと考え志望いたしました。',
  });
  const [birthEra, setBirthEra] = useState<JapaneseEraInfo | null>(null);
  const [todayEra, setTodayEra] = useState<JapaneseEraInfo | null>(null);
  const [templates, setTemplates] = useState<Array<{ id: string; labelVi: string; jikoPr: string; shiboDoki: string }>>([]);
  const [savingResume, setSavingResume] = useState(false);

  // 3. Printable A4 Worksheets state
  const [sheetType, setSheetType] = useState<'kanji' | 'grammar' | 'mistakes'>('kanji');
  const [sheetLevel, setSheetLevel] = useState<'N5' | 'N4' | 'N3' | 'N2' | 'N1'>('N5');
  const [sheetLimit, setSheetLimit] = useState(15);
  const [sheetTitle, setSheetTitle] = useState('');
  const [sheetItems, setSheetItems] = useState<Array<Record<string, unknown>>>([]);
  const [sheetRequiresAuth, setSheetRequiresAuth] = useState(false);
  const [loadingSheet, setLoadingSheet] = useState(false);

  const loadSurvival = useCallback(async () => {
    try {
      const res = await v3Api.getSurvival();
      setStages(res.stages);
      setCompletedStages(res.completedStageIds);
    } catch {
      showToast('Không thể tải Bản đồ Sinh tồn tại Nhật.', 'error');
    }
  }, [showToast]);

  const loadResume = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await v3Api.getResume();
      setResume(res.resume);
      setBirthEra(res.birthEra);
      setTodayEra(res.todayEra);
      setTemplates(res.templates);
    } catch {
      // keep starter defaults
    }
  }, [isAuthenticated]);

  const loadWorksheet = useCallback(async () => {
    try {
      setLoadingSheet(true);
      const res = await v3Api.getWorksheet(sheetType, sheetLevel, sheetLimit);
      setSheetTitle(res.title);
      setSheetItems(res.items);
      setSheetRequiresAuth(Boolean(res.requiresAuth));
    } catch {
      showToast('Không thể tạo phiếu in A4.', 'error');
    } finally {
      setLoadingSheet(false);
    }
  }, [sheetType, sheetLevel, sheetLimit, showToast]);

  useEffect(() => {
    void loadSurvival();
  }, [loadSurvival]);

  useEffect(() => {
    if (tab === 'resume') void loadResume();
    if (tab === 'worksheets') void loadWorksheet();
  }, [tab, loadResume, loadWorksheet]);

  const activeStage = stages[activeStageIdx] ?? null;

  const handleSurvivalAnswer = async (idx: number) => {
    if (!activeStage) return;
    setQuizChoice(idx);
    if (idx !== activeStage.quiz.correctIndex) return;

    if (!isAuthenticated) {
      if (!completedStages.includes(activeStage.id)) {
        setCompletedStages((prev) => [...prev, activeStage.id]);
      }
      showToast('Chính xác! Đăng nhập để lưu tiến độ & nhận +20 XP, +10 Coin.', 'info');
      return;
    }

    try {
      setSubmittingStage(true);
      const res = await v3Api.completeSurvivalStage(activeStage.id);
      setCompletedStages(res.completedStageIds);
      if (res.alreadyCompleted) {
        showToast('Chính xác! Bạn đã hoàn thành chặng này trước đó.', 'success');
      } else {
        showToast(`Vượt qua chặng ${activeStage.step}! +${res.xpEarned} XP & +${res.coinsEarned} Coin 🎉`, 'success');
        void refreshUser();
      }
    } catch {
      showToast('Không thể lưu trạng thái hoàn thành chặng.', 'error');
    } finally {
      setSubmittingStage(false);
    }
  };

  const handleSaveResume = async () => {
    if (!isAuthenticated) {
      showToast('Bạn có thể in PDF ngay bây giờ! Đăng nhập để lưu bản nháp CV lên hệ thống.', 'info');
      return;
    }
    try {
      setSavingResume(true);
      const res = await v3Api.saveResume({
        fullNameKanji: resume.fullNameKanji,
        fullNameFurigana: resume.fullNameFurigana,
        birthDate: resume.birthDate,
        gender: resume.gender,
        email: resume.email,
        phone: resume.phone,
        address: resume.address,
        education: resume.education,
        licenses: resume.licenses,
        jikoPr: resume.jikoPr,
        shiboDoki: resume.shiboDoki,
      });
      setBirthEra(res.birthEra);
      setTodayEra(res.todayEra);
      showToast('Đã lưu CV tiếng Nhật (履歴書) vào tài khoản!', 'success');
    } catch {
      showToast('Lưu CV thất bại. Kiểm tra lại định dạng ngày sinh (YYYY-MM-DD).', 'error');
    } finally {
      setSavingResume(false);
    }
  };

  const handlePrintA4 = () => {
    window.print();
  };

  const birthEraDisplay = birthEra?.displayJp ?? clientToJapaneseEra(resume.birthDate);
  const todayEraDisplay = todayEra?.displayJp ?? clientToJapaneseEra(new Date().toISOString().slice(0, 10));

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header Banner (hidden on print) */}
      <div className="no-print bg-white border border-hust-border rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-hust-soft-red text-hust-primary text-xs font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Hành trang Thực chiến Du học &amp; Kỹ sư Nhật Bản
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-hust-text-primary tracking-tight">
          Sinh tồn tại Nhật • CV 履歴書 &amp; Phiếu Tập viết A4
        </h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Chuẩn bị toàn diện từ thủ tục ngày đầu đặt chân đến Nhật, tạo sơ yếu lý lịch Rirekisho chuẩn doanh nghiệp Nhật đến in giấy ô vuông tập viết Kanji A4.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: 'survival' as const, label: `Bản đồ Sinh tồn (${completedStages.length}/${stages.length || 6})`, icon: <MapPin className="w-4 h-4" /> },
            { id: 'resume' as const, label: 'Tạo CV Tiếng Nhật (履歴書)', icon: <FileSpreadsheet className="w-4 h-4" /> },
            { id: 'worksheets' as const, label: 'In Phiếu Kanji & Ngữ pháp A4', icon: <Printer className="w-4 h-4" /> },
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

      {/* TAB 1: JAPAN SURVIVAL SIMULATOR */}
      {tab === 'survival' && (
        <div className="no-print grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 6-Stage Timeline */}
          <div className="lg:col-span-4 bg-white border border-hust-border rounded-2xl p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between px-1 mb-1">
              <span className="text-xs font-extrabold uppercase text-hust-text-secondary">Lộ trình 6 chặng thực tế</span>
              <span className="text-xs font-extrabold text-hust-primary">
                {completedStages.length}/{stages.length || 6} hoàn thành
              </span>
            </div>
            {stages.map((st, idx) => {
              const done = completedStages.includes(st.id);
              const active = idx === activeStageIdx;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setActiveStageIdx(idx);
                    setQuizChoice(null);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border-2 flex items-center gap-3 transition-all ${
                    active
                      ? 'bg-hust-light-red border-hust-primary'
                      : done
                        ? 'bg-emerald-50/50 border-emerald-200 hover:border-hust-primary'
                        : 'bg-white border-hust-border hover:border-hust-primary/40'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-hust-border flex items-center justify-center text-xl shrink-0">
                    {st.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-hust-primary">Chặng {st.step}</div>
                    <div className="text-xs sm:text-sm font-extrabold text-hust-text-primary truncate">{st.title}</div>
                  </div>
                  {done && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Active Stage Details */}
          {activeStage && (
            <div className="lg:col-span-8 bg-white border border-hust-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-2xl bg-hust-light-red border border-red-100 flex items-center justify-center text-3xl shrink-0">
                  {activeStage.icon}
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase text-hust-primary">
                    Chặng {activeStage.step} / {stages.length}
                  </div>
                  <h2 className="text-xl font-extrabold text-hust-text-primary">{activeStage.title}</h2>
                  <p className="text-sm text-hust-text-secondary mt-1 leading-relaxed">{activeStage.summaryVi}</p>
                </div>
              </div>

              {/* Essential Survival Phrases */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-hust-text-secondary">
                  Mẫu câu giao tiếp sinh tồn (Bấm loa nghe phát âm)
                </h3>
                {activeStage.essentialPhrases.map((p, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-hust-bg-secondary border border-hust-border flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-base font-jp font-bold text-hust-text-primary">{p.jp}</div>
                      <div className="text-xs text-hust-text-secondary mt-0.5">{p.vi}</div>
                    </div>
                    <AudioSpeakerButton text={p.jp} size="sm" className="shrink-0" />
                  </div>
                ))}
              </div>

              {/* Annotated Japanese Form Fields */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-hust-text-secondary">
                  Hướng dẫn đọc &amp; điền Biểu mẫu / Biển báo tiếng Nhật
                </h3>
                <div className="border border-hust-border rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-hust-light-red text-hust-primary text-xs font-bold">
                      <tr>
                        <th className="text-left px-4 py-2.5">Thuật ngữ / Ô biểu mẫu Nhật</th>
                        <th className="text-left px-4 py-2.5">Hướng dẫn điền &amp; Ý nghĩa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hust-border">
                      {activeStage.formGuide.map((row, idx) => (
                        <tr key={idx} className="bg-white">
                          <td className="px-4 py-2.5 font-jp font-bold text-hust-text-primary whitespace-nowrap">
                            {row.fieldJp}
                          </td>
                          <td className="px-4 py-2.5 text-xs sm:text-sm text-hust-text-secondary">{row.meaningVi}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Stage Quiz */}
              <div className="p-4 sm:p-5 rounded-2xl bg-hust-light-red border border-red-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase text-hust-primary">
                    Kiểm tra vượt chặng (+20 XP &amp; +10 Coin)
                  </span>
                  {completedStages.includes(activeStage.id) && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đã vượt qua
                    </span>
                  )}
                </div>
                <div className="text-sm font-extrabold text-hust-text-primary">{activeStage.quiz.prompt}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeStage.quiz.options.map((opt, idx) => {
                    const isCorrect = idx === activeStage.quiz.correctIndex;
                    const isSelected = quizChoice === idx;
                    let cls = 'bg-white border-hust-border hover:border-hust-primary';
                    if (quizChoice !== null) {
                      if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                      else if (isSelected) cls = 'bg-red-50 border-red-500 text-red-800';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submittingStage}
                        onClick={() => void handleSurvivalAnswer(idx)}
                        className={`p-3 rounded-xl border-2 text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-all ${cls}`}
                      >
                        <span>{opt}</span>
                        {quizChoice !== null && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {quizChoice !== null && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: JAPANESE RIREKISHO (履歴書) CV BUILDER */}
      {tab === 'resume' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Editor (hidden on print) */}
          <div className="no-print lg:col-span-5 bg-white border border-hust-border rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-hust-border">
              <h2 className="text-base font-extrabold text-hust-text-primary">Chỉnh sửa thông tin 履歴書</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={savingResume}
                  onClick={() => void handleSaveResume()}
                  className="px-3 py-1.5 rounded-lg bg-hust-soft-red text-hust-primary font-bold text-xs inline-flex items-center gap-1 hover:bg-red-100"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingResume ? 'Đang lưu...' : 'Lưu'}
                </button>
                <button
                  type="button"
                  onClick={handlePrintA4}
                  className="px-3 py-1.5 rounded-lg bg-hust-primary text-white font-bold text-xs inline-flex items-center gap-1 hover:bg-hust-primary-hover"
                >
                  <Printer className="w-3.5 h-3.5" />
                  In / Lưu PDF
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-hust-text-secondary mb-1">Họ tên (Kanji / Katakana)</label>
                <input
                  value={resume.fullNameKanji}
                  onChange={(e) => setResume({ ...resume, fullNameKanji: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-hust-border text-sm font-jp"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-hust-text-secondary mb-1">Phiên âm (フリガナ)</label>
                <input
                  value={resume.fullNameFurigana}
                  onChange={(e) => setResume({ ...resume, fullNameFurigana: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-hust-border text-sm font-jp"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-hust-text-secondary mb-1">
                  Ngày sinh → <span className="text-hust-primary font-jp">{birthEraDisplay}</span>
                </label>
                <input
                  type="date"
                  value={resume.birthDate}
                  onChange={(e) => setResume({ ...resume, birthDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-hust-border text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-hust-text-secondary mb-1">Giới tính (性別)</label>
                <select
                  value={resume.gender}
                  onChange={(e) => setResume({ ...resume, gender: e.target.value as ResumeData['gender'] })}
                  className="w-full px-3 py-2 rounded-xl border border-hust-border text-sm font-jp"
                >
                  <option value="男">男 (Nam)</option>
                  <option value="女">女 (Nữ)</option>
                  <option value="その他">その他 (Khác)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-hust-text-secondary mb-1">Email</label>
                <input
                  value={resume.email}
                  onChange={(e) => setResume({ ...resume, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-hust-border text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-hust-text-secondary mb-1">Số điện thoại</label>
                <input
                  value={resume.phone}
                  onChange={(e) => setResume({ ...resume, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-hust-border text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-hust-text-secondary mb-1">Địa chỉ (現住所)</label>
              <input
                value={resume.address}
                onChange={(e) => setResume({ ...resume, address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-hust-border text-sm font-jp"
              />
            </div>

            {/* Education rows */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-extrabold uppercase text-hust-text-secondary">Học vấn &amp; Kinh nghiệm (学歴・職歴)</label>
                <button
                  type="button"
                  onClick={() => setResume({ ...resume, education: [...resume.education, { yearMonth: '2026-04', detail: '' }] })}
                  className="text-xs font-bold text-hust-primary inline-flex items-center gap-0.5 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm dòng
                </button>
              </div>
              {resume.education.map((row, idx) => (
                <div key={idx} className="flex gap-1.5">
                  <input
                    value={row.yearMonth}
                    placeholder="2021-09"
                    onChange={(e) => {
                      const next = [...resume.education];
                      next[idx] = { ...next[idx], yearMonth: e.target.value };
                      setResume({ ...resume, education: next });
                    }}
                    className="w-24 px-2 py-1.5 rounded-lg border border-hust-border text-xs"
                  />
                  <input
                    value={row.detail}
                    placeholder="Tên trường / công ty"
                    onChange={(e) => {
                      const next = [...resume.education];
                      next[idx] = { ...next[idx], detail: e.target.value };
                      setResume({ ...resume, education: next });
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-hust-border text-xs font-jp"
                  />
                  <button
                    type="button"
                    onClick={() => setResume({ ...resume, education: resume.education.filter((_, i) => i !== idx) })}
                    className="p-1.5 text-hust-text-secondary hover:text-red-600"
                    aria-label="Xóa dòng"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Licenses rows */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-extrabold uppercase text-hust-text-secondary">Chứng chỉ / JLPT (免許・資格)</label>
                <button
                  type="button"
                  onClick={() => setResume({ ...resume, licenses: [...resume.licenses, { yearMonth: '2026-07', detail: '' }] })}
                  className="text-xs font-bold text-hust-primary inline-flex items-center gap-0.5 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm dòng
                </button>
              </div>
              {resume.licenses.map((row, idx) => (
                <div key={idx} className="flex gap-1.5">
                  <input
                    value={row.yearMonth}
                    placeholder="2025-12"
                    onChange={(e) => {
                      const next = [...resume.licenses];
                      next[idx] = { ...next[idx], yearMonth: e.target.value };
                      setResume({ ...resume, licenses: next });
                    }}
                    className="w-24 px-2 py-1.5 rounded-lg border border-hust-border text-xs"
                  />
                  <input
                    value={row.detail}
                    placeholder="JLPT N2 / FE..."
                    onChange={(e) => {
                      const next = [...resume.licenses];
                      next[idx] = { ...next[idx], detail: e.target.value };
                      setResume({ ...resume, licenses: next });
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-hust-border text-xs font-jp"
                  />
                  <button
                    type="button"
                    onClick={() => setResume({ ...resume, licenses: resume.licenses.filter((_, i) => i !== idx) })}
                    className="p-1.5 text-hust-text-secondary hover:text-red-600"
                    aria-label="Xóa dòng"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Starter Templates */}
            {templates.length > 0 && (
              <div>
                <div className="text-[11px] font-extrabold uppercase text-hust-primary mb-1.5">
                  Mẫu 自己PR &amp; 志望動機 theo ngành (1 chạm áp dụng)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {templates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setResume({ ...resume, jikoPr: tpl.jikoPr, shiboDoki: tpl.shiboDoki })}
                      className="px-2.5 py-1 rounded-lg bg-hust-light-red border border-red-200 text-hust-primary text-[11px] font-bold hover:bg-red-100"
                    >
                      {tpl.labelVi}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-hust-text-secondary mb-1">Tự PR bản thân (自己PR)</label>
              <textarea
                rows={4}
                value={resume.jikoPr}
                onChange={(e) => setResume({ ...resume, jikoPr: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-hust-border text-xs font-jp leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-hust-text-secondary mb-1">Động lực ứng tuyển (志望動機)</label>
              <textarea
                rows={3}
                value={resume.shiboDoki}
                onChange={(e) => setResume({ ...resume, shiboDoki: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-hust-border text-xs font-jp leading-relaxed"
              />
            </div>
          </div>

          {/* Live Authentic Japanese A4 Rirekisho Preview (prints cleanly!) */}
          <div className="lg:col-span-7 print-sheet bg-white border-2 border-gray-800 rounded-xl p-6 sm:p-8 shadow-sm font-jp text-gray-900">
            <div className="flex items-end justify-between border-b-2 border-gray-900 pb-2 mb-4">
              <h2 className="text-2xl font-black tracking-[0.45em]">履 歴 書</h2>
              <div className="text-xs">{todayEraDisplay} 現在</div>
            </div>

            {/* Identity & Photo Box */}
            <div className="grid grid-cols-[1fr_92px] gap-3 mb-4">
              <div className="border border-gray-800">
                <div className="border-b border-dashed border-gray-500 px-3 py-1 text-[10px] flex gap-3">
                  <span className="text-gray-500">フリガナ</span>
                  <span>{resume.fullNameFurigana}</span>
                </div>
                <div className="border-b border-gray-800 px-3 py-3 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-gray-500">氏名</div>
                    <div className="text-xl font-black">{resume.fullNameKanji}</div>
                  </div>
                  <div className="border border-gray-800 px-2.5 py-1 text-xs font-bold">
                    性別：{resume.gender}
                  </div>
                </div>
                <div className="border-b border-gray-800 px-3 py-1.5 text-xs">
                  生年月日：<strong>{birthEraDisplay}</strong>（西暦 {resume.birthDate}）生
                </div>
                <div className="px-3 py-2 text-xs space-y-1">
                  <div>
                    <span className="text-gray-500 mr-2">現住所：</span>
                    {resume.address}
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-0.5 pt-1 border-t border-dashed border-gray-300 text-[11px]">
                    <span>TEL：{resume.phone}</span>
                    <span>E-mail：{resume.email}</span>
                  </div>
                </div>
              </div>

              {/* Official 3x4 cm photo frame */}
              <div className="border border-dashed border-gray-700 flex flex-col items-center justify-center text-center p-2 text-[10px] text-gray-500">
                <span className="font-bold">写真</span>
                <span className="mt-1">縦 40mm</span>
                <span>横 30mm</span>
              </div>
            </div>

            {/* Education & Career Table */}
            <table className="w-full border-collapse border border-gray-800 text-xs mb-4">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-800 px-2 py-1.5 w-32 text-center">年・月 (和暦)</th>
                  <th className="border border-gray-800 px-3 py-1.5 text-center">学歴・職歴</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-800 px-2 py-1 text-center text-gray-500">—</td>
                  <td className="border border-gray-800 px-3 py-1 text-center font-bold">学歴</td>
                </tr>
                {resume.education.map((e, i) => (
                  <tr key={i}>
                    <td className="border border-gray-800 px-2 py-1.5 text-center whitespace-nowrap">
                      {clientToJapaneseEra(e.yearMonth)}
                    </td>
                    <td className="border border-gray-800 px-3 py-1.5">{e.detail}</td>
                  </tr>
                ))}
                <tr>
                  <td className="border border-gray-800 px-2 py-1" />
                  <td className="border border-gray-800 px-3 py-1 text-right font-bold">以上</td>
                </tr>
              </tbody>
            </table>

            {/* Licenses Table */}
            <table className="w-full border-collapse border border-gray-800 text-xs mb-4">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-800 px-2 py-1.5 w-32 text-center">年・月 (和暦)</th>
                  <th className="border border-gray-800 px-3 py-1.5 text-center">免許・資格</th>
                </tr>
              </thead>
              <tbody>
                {resume.licenses.map((l, i) => (
                  <tr key={i}>
                    <td className="border border-gray-800 px-2 py-1.5 text-center whitespace-nowrap">
                      {clientToJapaneseEra(l.yearMonth)}
                    </td>
                    <td className="border border-gray-800 px-3 py-1.5">{l.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Jiko PR & Shibo Doki */}
            <div className="border border-gray-800 mb-3">
              <div className="bg-gray-100 border-b border-gray-800 px-3 py-1 text-xs font-bold">
                自己PR・特技・アピールポイント
              </div>
              <div className="p-3 text-xs leading-relaxed whitespace-pre-line min-h-[76px]">{resume.jikoPr}</div>
            </div>

            <div className="border border-gray-800">
              <div className="bg-gray-100 border-b border-gray-800 px-3 py-1 text-xs font-bold">
                志望動機
              </div>
              <div className="p-3 text-xs leading-relaxed whitespace-pre-line min-h-[64px]">{resume.shiboDoki}</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PRINTABLE A4 GENKOUYOUSHI KANJI & GRAMMAR CHEAT-SHEET GENERATOR */}
      {tab === 'worksheets' && (
        <div className="space-y-5">
          {/* Controls bar (hidden on print) */}
          <div className="no-print bg-white border border-hust-border rounded-2xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex bg-hust-bg-secondary p-1 rounded-xl border border-hust-border">
                {[
                  { id: 'kanji' as const, label: 'Tập viết Kanji ô vuông' },
                  { id: 'grammar' as const, label: 'Tóm tắt Ngữ pháp 1 trang' },
                  { id: 'mistakes' as const, label: 'Phiếu Sổ Lỗi Cá Nhân' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSheetType(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      sheetType === opt.id
                        ? 'bg-hust-primary text-white shadow-sm'
                        : 'text-hust-text-secondary hover:text-hust-text-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {sheetType !== 'mistakes' && (
                <select
                  value={sheetLevel}
                  onChange={(e) => setSheetLevel(e.target.value as typeof sheetLevel)}
                  className="px-3 py-2 rounded-xl border border-hust-border text-xs font-bold bg-white"
                >
                  {(['N5', 'N4', 'N3', 'N2', 'N1'] as const).map((lv) => (
                    <option key={lv} value={lv}>
                      Cấp độ {lv}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={sheetLimit}
                onChange={(e) => setSheetLimit(Number(e.target.value))}
                className="px-3 py-2 rounded-xl border border-hust-border text-xs font-bold bg-white"
              >
                <option value={10}>10 mục / tờ</option>
                <option value={15}>15 mục / tờ</option>
                <option value={25}>25 mục / tờ</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handlePrintA4}
              className="px-5 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 shadow-sm"
            >
              <Printer className="w-4 h-4" />
              In ngay / Xuất PDF A4
            </button>
          </div>

          {/* Printable A4 Sheet Canvas */}
          <div className="print-sheet bg-white border border-hust-border rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between border-b-2 border-hust-primary pb-3 mb-5">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-hust-primary">
                  HUST NIHONGO • MASTER JAPANESE. ONE DAY AT A TIME.
                </div>
                <h2 className="text-xl font-extrabold text-gray-900 mt-0.5">{sheetTitle}</h2>
              </div>
              <div className="text-right text-[11px] text-gray-500">
                <div>Họ tên: ______________________</div>
                <div className="mt-1">Ngày luyện: ____ / ____ / 2026</div>
              </div>
            </div>

            {loadingSheet ? (
              <div className="h-64 rounded-xl bg-hust-bg-secondary animate-pulse" />
            ) : sheetRequiresAuth ? (
              <div className="py-12 text-center text-sm text-hust-text-secondary">
                Vui lòng đăng nhập để tạo phiếu in từ Sổ tay Lỗi sai cá nhân của bạn.
              </div>
            ) : sheetItems.length === 0 ? (
              <div className="py-12 text-center text-sm text-hust-text-secondary flex flex-col items-center gap-2">
                <FileCheck2 className="w-10 h-10 text-emerald-500" />
                <div>Chưa có dữ liệu nào trong mục này — tuyệt vời nếu Sổ lỗi của bạn đang trống sạch!</div>
              </div>
            ) : sheetType === 'kanji' ? (
              /* GENKOUYOUSHI SQUARED KANJI PRACTICE SHEET */
              <div className="space-y-3">
                {sheetItems.map((raw, idx) => {
                  const kanji = String(raw.kanji ?? '');
                  const hanViet = String(raw.han_viet ?? '');
                  const meaning = String(raw.meaning_vi ?? '');
                  const onyomi = String(raw.onyomi ?? '');
                  const kunyomi = String(raw.kunyomi ?? '');
                  const strokes = Number(raw.stroke_count ?? 0);
                  return (
                    <div key={String(raw.id ?? idx)} className="border border-gray-300 rounded-lg p-2.5 break-inside-avoid">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-hust-primary">#{idx + 1}</span>
                          <span className="font-extrabold uppercase text-gray-900">{hanViet}</span>
                          <span className="text-gray-700">— {meaning}</span>
                        </div>
                        <div className="text-[11px] text-gray-600 font-jp">
                          音: {onyomi || '—'} | 訓: {kunyomi || '—'} ({strokes} nét)
                        </div>
                      </div>
                      <div className="grid grid-cols-8 sm:grid-cols-10 gap-1">
                        {/* Box 0: Solid reference Kanji */}
                        <div className="aspect-square border-2 border-hust-primary bg-red-50/40 flex items-center justify-center font-jp text-2xl sm:text-3xl font-black text-gray-900 relative">
                          {kanji}
                        </div>
                        {/* Boxes 1-3: Ghost tracing squares with dashed crosshairs */}
                        {[1, 2, 3].map((b) => (
                          <div
                            key={`trace-${b}`}
                            className="aspect-square border border-gray-400 flex items-center justify-center relative"
                          >
                            <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-gray-300" />
                            <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-gray-300" />
                            <span className="font-jp text-2xl sm:text-3xl font-bold text-gray-300 relative z-10">
                              {kanji}
                            </span>
                          </div>
                        ))}
                        {/* Boxes 4-9: Blank squared practice boxes */}
                        {[4, 5, 6, 7, 8, 9].map((b) => (
                          <div
                            key={`blank-${b}`}
                            className={`aspect-square border border-gray-400 relative ${b >= 8 ? 'hidden sm:block' : ''}`}
                          >
                            <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-gray-200" />
                            <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-gray-200" />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : sheetType === 'grammar' ? (
              /* 1-PAGE GRAMMAR CHEAT SHEET */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sheetItems.map((raw, idx) => (
                  <div
                    key={String(raw.id ?? idx)}
                    className="border border-gray-300 rounded-xl p-3 break-inside-avoid space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-jp text-sm font-black text-hust-primary">
                        {idx + 1}. {String(raw.pattern ?? '')}
                      </span>
                      <span className="text-[11px] font-bold text-gray-800">{String(raw.meaning_vi ?? '')}</span>
                    </div>
                    <div className="text-[11px] font-mono bg-gray-50 border border-gray-200 rounded px-2 py-0.5 text-gray-800">
                      {String(raw.structure ?? '')}
                    </div>
                    <p className="text-[11px] text-gray-700 leading-snug line-clamp-2">
                      {String(raw.vietnamese_explanation ?? '')}
                    </p>
                    {Boolean(raw.exampleJp) && (
                      <div className="text-[11px] pt-1 border-t border-dashed border-gray-200">
                        <div className="font-jp font-semibold text-gray-900">{String(raw.exampleJp)}</div>
                        <div className="text-gray-600">{String(raw.exampleVi ?? '')}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              /* MISTAKES REVIEW PRINT SHEET */
              <div className="space-y-2.5">
                {sheetItems.map((raw, idx) => (
                  <div key={String(raw.id ?? idx)} className="border border-gray-300 rounded-xl p-3 break-inside-avoid">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-extrabold text-hust-primary">
                        #{idx + 1} [{String(raw.level_code ?? 'N5')}] — {String(raw.item_type ?? '')}
                      </span>
                      <span className="text-gray-500">Sai {Number(raw.wrong_count ?? 1)} lần</span>
                    </div>
                    <div className="text-sm font-jp font-bold text-gray-900">{String(raw.prompt ?? '')}</div>
                    <div className="text-xs text-emerald-700 font-bold mt-1">
                      Đáp án chuẩn: {String(raw.expected_answer ?? '')}
                    </div>
                    {Boolean(raw.explanation_vi) && (
                      <div className="text-xs text-gray-600 mt-0.5">{String(raw.explanation_vi)}</div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 pt-3 border-t border-gray-200 flex items-center justify-between text-[10px] text-gray-500">
              <span className="inline-flex items-center gap-1">
                <BookOpen className="w-3 h-3" /> Giáo trình tự học tiếng Nhật HUST Nihongo
              </span>
              <span>Code by: Cuongdev1108</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
