import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Scissors,
  Layers,
  Award,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Sparkles,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
} from 'lucide-react';
import { AudioSpeakerButton } from '../learning/AudioSpeakerButton.tsx';
import { KanjiStrokeAnimator } from '../learning/KanjiStrokeAnimator.tsx';
import {
  KanjiVisualIllustration,
  RadicalPositionMiniSvg,
  StructureFrameMiniSvg,
} from './KanjiVisualIllustration.tsx';
import type { KanjiStructureType, N5BookKanjiEntry, N5KanjiRoadmapResponse } from '../../types/index.ts';

export type AcademySubTab = 'part1' | 'part2' | 'units' | 'ninja';

interface SlicingQuizItem {
  kanji: string;
  hanViet: string;
  meaningVi: string;
  answer: KanjiStructureType;
  hint: string;
}

const SLICING_QUIZ_ITEMS: SlicingQuizItem[] = [
  { kanji: '休', hanViet: 'HƯU', meaningVi: 'nghỉ ngơi', answer: 'left_right', hint: '亻 (Người) bên trái + 木 (Cây) bên phải.' },
  { kanji: '安', hanViet: 'AN', meaningVi: 'rẻ, bình yên', answer: 'top_bottom', hint: '宀 (Mái nhà) ở trên + 女 (Phụ nữ) ở dưới.' },
  { kanji: '店', hanViet: 'ĐIẾM', meaningVi: 'cửa hàng', answer: 'top_left', hint: 'Bộ Nghiễm 广 che góc trên trái + 占 bên trong.' },
  { kanji: '道', hanViet: 'ĐẠO', meaningVi: 'con đường', answer: 'bottom_left', hint: 'Bộ Sước 辶 đỡ ở góc dưới trái + 首.' },
  { kanji: '国', hanViet: 'QUỐC', meaningVi: 'đất nước', answer: 'full_enclose', hint: 'Bộ Vi 囗 đóng kín 4 phía quanh viên ngọc 玉.' },
  { kanji: '聞', hanViet: 'VĂN', meaningVi: 'nghe, hỏi', answer: 'open_bottom', hint: 'Bộ Môn 門 bao 3 phía mở đáy quanh đôi tai 耳.' },
  { kanji: '医', hanViet: 'Y', meaningVi: 'y học', answer: 'open_top_right', hint: 'Hộp chữ C (匚) bao 3 phía mở sang phải quanh mũi tên 矢.' },
  { kanji: '明', hanViet: 'MINH', meaningVi: 'sáng sủa', answer: 'left_right', hint: '日 (Mặt trời) bên trái + 月 (Mặt trăng) bên phải.' },
  { kanji: '思', hanViet: 'TƯ', meaningVi: 'suy nghĩ', answer: 'top_bottom', hint: '田 (Bộ não) ở trên + 心 (Trái tim) ở dưới.' },
  { kanji: '病', hanViet: 'BỆNH', meaningVi: 'bệnh tật', answer: 'top_left', hint: 'Bộ Nạch 疒 (giường bệnh) che góc trên trái.' },
  { kanji: '週', hanViet: 'CHU', meaningVi: 'tuần lễ', answer: 'bottom_left', hint: 'Bộ Sước 辶 đỡ góc dưới trái quanh chữ 周.' },
  { kanji: '開', hanViet: 'KHAI', meaningVi: 'mở cửa', answer: 'open_bottom', hint: 'Cánh cổng 門 bao 3 phía mở đáy quanh 开.' },
];

const FRAME_CHOICES: Array<{ type: KanjiStructureType; label: string }> = [
  { type: 'left_right', label: 'Trái – Phải' },
  { type: 'top_bottom', label: 'Trên – Dưới' },
  { type: 'top_left', label: 'Góc trên trái' },
  { type: 'bottom_left', label: 'Góc dưới trái' },
  { type: 'full_enclose', label: 'Đóng kín 4 phía' },
  { type: 'open_bottom', label: 'Bao 3 phía (mở đáy)' },
  { type: 'open_top_right', label: 'Bao 3 phía (mở trên/phải)' },
];

interface Props {
  roadmap: N5KanjiRoadmapResponse;
  activeTab: AcademySubTab;
  onChangeTab: (tab: AcademySubTab) => void;
}

export const N5KanjiAcademyView: React.FC<Props> = ({ roadmap, activeTab, onChangeTab }) => {
  const kanjiByChar = useMemo(() => {
    const map = new Map<string, N5BookKanjiEntry>();
    for (const k of roadmap.kanji) map.set(k.kanji, k);
    return map;
  }, [roadmap.kanji]);

  // Part I state
  const [selectedPictogramChar, setSelectedPictogramChar] = useState<string>('日');
  const [lookalikeAnswers, setLookalikeAnswers] = useState<Record<string, string>>({});

  // Part II state
  const [selectedStrokeChar, setSelectedStrokeChar] = useState<string>('一');
  const [sliceIdx, setSliceIdx] = useState<number>(0);
  const [sliceChoice, setSliceChoice] = useState<KanjiStructureType | null>(null);
  const [sliceScore, setSliceScore] = useState<number>(0);

  // Part III (20 Units) state
  const [activeUnitNum, setActiveUnitNum] = useState<number>(1);
  const [selectedUnitKanjiChar, setSelectedUnitKanjiChar] = useState<string>('日');
  const [showFurigana, setShowFurigana] = useState<boolean>(true);

  // Part IV (4 Kanji Ninja + 7 Radical Positions) state
  const [activeNinjaNum, setActiveNinjaNum] = useState<number>(1);
  const [ninjaQuizAnswers, setNinjaQuizAnswers] = useState<Record<string, number>>({});
  const [activeRadicalPos, setActiveRadicalPos] = useState<string>('left');
  const [inspectedRadicalChar, setInspectedRadicalChar] = useState<string>('休');

  const activeUnit = roadmap.units.find((u) => u.unitNumber === activeUnitNum) ?? roadmap.units[0];
  const unitKanjiList = useMemo(
    () => roadmap.kanji.filter((k) => k.bookUnit === activeUnit.unitNumber),
    [roadmap.kanji, activeUnit.unitNumber]
  );

  const selectedUnitKanji =
    unitKanjiList.find((k) => k.kanji === selectedUnitKanjiChar) ?? unitKanjiList[0] ?? roadmap.kanji[0];

  const handleSelectUnit = (unitNum: number) => {
    setActiveUnitNum(unitNum);
    const first = roadmap.kanji.find((k) => k.bookUnit === unitNum);
    if (first) setSelectedUnitKanjiChar(first.kanji);
  };

  const jumpToKanjiInUnit = (char: string) => {
    const found = kanjiByChar.get(char);
    if (!found) return;
    setActiveUnitNum(found.bookUnit);
    setSelectedUnitKanjiChar(found.kanji);
    onChangeTab('units');
  };

  const selectedPictogram = kanjiByChar.get(selectedPictogramChar) ?? roadmap.kanji[0];
  const selectedStrokeKanji = kanjiByChar.get(selectedStrokeChar) ?? roadmap.kanji[10];
  const activeNinja = roadmap.ninjaReviews.find((n) => n.ninjaNumber === activeNinjaNum) ?? roadmap.ninjaReviews[0];
  const activePosGroup =
    roadmap.sevenRadicalPositions.find((p) => p.id === activeRadicalPos) ?? roadmap.sevenRadicalPositions[0];
  const inspectedRadicalKanji = kanjiByChar.get(inspectedRadicalChar) ?? roadmap.kanji[46];

  const currentSlice = SLICING_QUIZ_ITEMS[sliceIdx % SLICING_QUIZ_ITEMS.length];

  return (
    <div className="space-y-5">
      {/* Sub-navigation for the 4 Textbook Phases */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {[
          {
            id: 'part1' as AcademySubTab,
            badge: 'Phần I',
            title: 'Phương pháp & Tượng hình',
            sub: '4 hệ chữ • 28 hình vẽ • Tinh mắt',
            icon: Compass,
          },
          {
            id: 'part2' as AcademySubTab,
            badge: 'Phần II',
            title: '35 Nét cơ bản & Bổ chữ Hán',
            sub: '4 nhóm nét • 7 khung cấu trúc',
            icon: Scissors,
          },
          {
            id: 'units' as AcademySubTab,
            badge: 'Phần III',
            title: '20 Unit (220 chữ Minna)',
            sub: 'Đọc → Viết → Dùng • 漢字博士',
            icon: BookOpen,
          },
          {
            id: 'ninja' as AcademySubTab,
            badge: 'Tổng ôn',
            title: '4 Mốc 漢字忍者 & 7 Bộ thủ',
            sub: 'Quiz Ninja • Bản đồ 7 vị trí',
            icon: Award,
          },
        ].map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeTab(t.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                isActive
                  ? 'bg-hust-primary text-white border-hust-primary shadow-sm'
                  : 'bg-white border-hust-border hover:border-hust-primary/50 hover:bg-hust-light-red/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                    isActive ? 'bg-white/20 text-white' : 'bg-hust-soft-red text-hust-primary'
                  }`}
                >
                  {t.badge}
                </span>
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-hust-primary'}`} />
              </div>
              <p className="text-xs sm:text-sm font-extrabold mt-2 leading-snug">{t.title}</p>
              <p className={`text-[11px] mt-0.5 ${isActive ? 'text-red-100' : 'text-hust-text-secondary'}`}>{t.sub}</p>
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: METHODOLOGY & PART I (PICTOGRAMS + VISUAL DISCRIMINATION) ==================== */}
      {activeTab === 'part1' && (
        <div className="space-y-6">
          {/* Core Philosophy & 5-Step Methodology */}
          <div className="bg-white rounded-3xl border border-hust-border p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-hust-soft-red text-hust-primary text-[11px] font-extrabold">
                  <GraduationCap className="w-3.5 h-3.5" /> Định hướng Phương pháp học Kanji N5 chuẩn Giáo trình
                </span>
                <h2 className="text-xl font-extrabold text-hust-text-primary">{roadmap.methodology.bookTitle}</h2>
                <p className="text-xs sm:text-sm text-hust-text-secondary leading-relaxed">
                  {roadmap.methodology.corePhilosophy}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 shrink-0">
                <div className="px-3.5 py-2.5 rounded-2xl bg-hust-light-red border border-red-100 text-center">
                  <p className="text-xl font-black text-hust-primary">{roadmap.methodology.totalKanji}</p>
                  <p className="text-[10px] font-bold text-hust-text-secondary uppercase">Chữ Hán N5</p>
                </div>
                <div className="px-3.5 py-2.5 rounded-2xl bg-amber-50 border border-amber-200/70 text-center">
                  <p className="text-xl font-black text-amber-700">{roadmap.methodology.totalBasicStrokes}</p>
                  <p className="text-[10px] font-bold text-hust-text-secondary uppercase">Nét cơ bản</p>
                </div>
                <div className="px-3.5 py-2.5 rounded-2xl bg-sky-50 border border-sky-200/70 text-center">
                  <p className="text-xl font-black text-sky-700">{roadmap.methodology.totalUnits}</p>
                  <p className="text-[10px] font-bold text-hust-text-secondary uppercase">Unit Chủ đề</p>
                </div>
                <div className="px-3.5 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200/70 text-center">
                  <p className="text-xl font-black text-emerald-700">{roadmap.methodology.totalNinjaReviews}</p>
                  <p className="text-[10px] font-bold text-hust-text-secondary uppercase">Mốc Ninja</p>
                </div>
              </div>
            </div>

            {/* 5 Golden Steps */}
            <div className="grid md:grid-cols-5 gap-3">
              {roadmap.methodology.fiveSteps.map((st) => (
                <div
                  key={st.step}
                  className="p-3.5 rounded-2xl bg-hust-bg-secondary border border-hust-border/80 flex flex-col justify-between space-y-2"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="w-6 h-6 rounded-full bg-hust-primary text-white text-xs font-black flex items-center justify-center">
                        {st.step}
                      </span>
                      <span className="text-[10px] font-bold text-hust-primary">{st.jp}</span>
                    </div>
                    <h3 className="text-xs font-extrabold text-hust-text-primary mt-2">{st.title}</h3>
                    <p className="text-[11px] text-hust-text-secondary mt-1 leading-relaxed">{st.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Sync Schedule with Minna no Nihongo Lessons 1-25 */}
            <div className="rounded-2xl border border-hust-border overflow-hidden">
              <div className="px-4 py-2.5 bg-hust-bg-secondary border-b border-hust-border flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-extrabold text-hust-text-primary">
                  Lộ trình học song song Minna no Nihongo Bài 1 – 25
                </span>
                <button
                  type="button"
                  onClick={() => onChangeTab('units')}
                  className="text-xs font-extrabold text-hust-primary hover:underline"
                >
                  Vào học ngay Unit 1 →
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:gap-px bg-hust-border/60">
                {roadmap.methodology.minnaScheduleMap.map((row, i) => (
                  <div key={i} className="bg-white p-3 text-xs space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-hust-primary">{row.minnaRange}</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold">
                        {row.kanjiCount}
                      </span>
                    </div>
                    <p className="text-hust-text-secondary font-medium">{row.target}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Writing Systems Comparison */}
          <div className="bg-white rounded-3xl border border-hust-border p-5 shadow-xs space-y-3">
            <h3 className="text-base font-extrabold text-hust-text-primary">
              1.1 Phân biệt 4 hệ chữ trong câu tiếng Nhật
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {roadmap.part1.scriptsComparison.map((s) => (
                <div key={s.name} className="p-3.5 rounded-2xl bg-hust-bg-secondary border border-hust-border space-y-1.5">
                  <p className="text-xs font-extrabold text-hust-primary">{s.name}</p>
                  <p className="text-[11px] font-bold text-hust-text-primary">{s.role}</p>
                  <p className="text-xs font-extrabold px-2.5 py-1.5 rounded-xl bg-white border border-hust-border text-hust-text-primary">
                    {s.example}
                  </p>
                  <p className="text-[11px] text-hust-text-secondary leading-relaxed">{s.tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pictogram Boards (With Custom Studio Illustrations + Interactive Morph Viewer) */}
          <div className="bg-white rounded-3xl border border-hust-border p-5 sm:p-6 shadow-xs space-y-5">
            <div>
              <h3 className="text-base font-extrabold text-hust-text-primary">
                1.2 Tượng hình — Chữ Hán ra đời từ Hình vẽ (絵から漢字ができました)
              </h3>
              <p className="text-xs text-hust-text-secondary mt-0.5">
                Ngắm tranh minh họa rồi bấm vào từng chữ Hán bên dưới để xem hình vẽ chuyển hóa thành nét chữ & nghe phát âm!
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-4">
              {roadmap.part1.pictogramBoards.map((board) => (
                <div key={board.id} className="rounded-2xl border border-hust-border overflow-hidden bg-hust-bg-secondary/40 flex flex-col">
                  <div className="bg-[#FDFBF7] border-b border-hust-border p-2">
                    <img
                      src={board.imageUrl}
                      alt={board.title}
                      className="w-full h-48 sm:h-56 object-contain rounded-xl"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4 space-y-3 flex-1">
                    <div>
                      <h4 className="text-sm font-extrabold text-hust-text-primary">{board.title}</h4>
                      <p className="text-xs text-hust-text-secondary mt-0.5">{board.subtitle}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {board.chars.map((ch) => {
                        const info = kanjiByChar.get(ch);
                        const isSel = selectedPictogramChar === ch;
                        return (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => setSelectedPictogramChar(ch)}
                            className={`px-2.5 py-1.5 rounded-xl border text-center transition-all ${
                              isSel
                                ? 'bg-hust-primary text-white border-hust-primary shadow-xs scale-105'
                                : 'bg-white border-hust-border hover:border-hust-primary'
                            }`}
                          >
                            <span className="text-lg font-extrabold leading-none block">{ch}</span>
                            <span className={`text-[9px] font-bold block mt-0.5 ${isSel ? 'text-red-100' : 'text-hust-text-secondary'}`}>
                              {info?.hanViet}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Pictogram Spotlight */}
            {selectedPictogram && (
              <div className="grid lg:grid-cols-12 gap-4 pt-2 border-t border-hust-border">
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-hust-primary text-white text-xs font-extrabold">
                        #{selectedPictogram.bookNumber} • Unit {selectedPictogram.bookUnit}
                      </span>
                      <span className="text-sm font-extrabold text-hust-text-primary">
                        {selectedPictogram.kanji} — {selectedPictogram.hanViet} ({selectedPictogram.meaningVi})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => jumpToKanjiInUnit(selectedPictogram.kanji)}
                      className="text-xs font-extrabold text-hust-primary hover:underline"
                    >
                      Học đầy đủ ở Unit {selectedPictogram.bookUnit} →
                    </button>
                  </div>
                  <KanjiVisualIllustration
                    kanji={selectedPictogram.kanji}
                    hanViet={selectedPictogram.hanViet}
                    meaningVi={selectedPictogram.meaningVi}
                    structureType={selectedPictogram.structureType}
                    components={selectedPictogram.components}
                    visualMnemonic={selectedPictogram.visualMnemonic}
                    pictogramKey={selectedPictogram.pictogramKey}
                  />
                  <div className="flex flex-wrap gap-2">
                    {selectedPictogram.compounds.map((c, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-hust-bg-secondary border border-hust-border text-xs flex items-center gap-2"
                      >
                        <span className="font-extrabold">{c.kanji}</span>
                        <span className="text-hust-primary font-semibold">({c.hiragana})</span>
                        <span className="text-hust-text-secondary">— {c.meaning}</span>
                        <AudioSpeakerButton text={c.hiragana} size="sm" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-5 bg-hust-bg-secondary/40 rounded-2xl border border-hust-border p-4">
                  <KanjiStrokeAnimator
                    kanji={selectedPictogram.kanji}
                    expectedStrokes={selectedPictogram.strokeCount}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Lookalike Visual Discrimination Mini-Game */}
          <div className="bg-white rounded-3xl border border-hust-border p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 className="text-base font-extrabold text-hust-text-primary">
                  1.3 Luyện tinh mắt: Phân biệt 10 cặp chữ dễ nhầm (同じ漢字はどれですか)
                </h3>
                <p className="text-xs text-hust-text-secondary mt-0.5">
                  Chạm đúng chữ theo yêu cầu để luyện phản xạ phân biệt từng nét chấm, vạch ngang khác biệt nhỏ nhất.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-800">
                Đúng {Object.entries(lookalikeAnswers).filter(([id, val]) => roadmap.part1.lookalikeDrills.find((d) => d.id === id)?.targetChar === val).length} / {roadmap.part1.lookalikeDrills.length}
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              {roadmap.part1.lookalikeDrills.map((d) => {
                const picked = lookalikeAnswers[d.id];
                const isRight = picked === d.targetChar;
                return (
                  <div key={d.id} className="p-4 rounded-2xl border border-hust-border bg-hust-bg-secondary/40 space-y-2.5">
                    <p className="text-xs font-bold text-hust-text-primary">{d.prompt}</p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {d.pair.map((ch) => {
                        const selectedThis = picked === ch;
                        const correctThis = ch === d.targetChar;
                        let btnStyle = 'bg-white border-hust-border hover:border-hust-primary';
                        if (picked) {
                          if (correctThis) btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                          else if (selectedThis) btnStyle = 'bg-red-50 border-red-400 text-red-800';
                        }
                        return (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => setLookalikeAnswers((prev) => ({ ...prev, [d.id]: ch }))}
                            className={`py-3 rounded-xl border text-3xl font-extrabold transition-all ${btnStyle}`}
                          >
                            {ch}
                          </button>
                        );
                      })}
                    </div>
                    {picked && (
                      <div className={`text-[11px] rounded-xl p-2.5 flex items-start gap-1.5 ${isRight ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}>
                        {isRight ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600" /> : <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-600" />}
                        <span>{d.tip}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: PART II (35 BASIC STROKES + SLICING KANJI + SHARED RADICALS) ==================== */}
      {activeTab === 'part2' && (
        <div className="space-y-6">
          {/* Hero Slicing Illustration Banner */}
          <div className="bg-white rounded-3xl border border-hust-border overflow-hidden shadow-xs grid lg:grid-cols-12">
            <div className="lg:col-span-5 bg-[#FDF8EC] p-3 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-hust-border">
              <img
                src={roadmap.part2.slicingIllustrationUrl}
                alt="Minh họa kỹ thuật Bổ chữ Hán"
                className="w-full h-52 lg:h-60 object-contain rounded-2xl"
              />
            </div>
            <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-center space-y-3">
              <span className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                <Scissors className="w-3.5 h-3.5" /> Phần II — Nền móng Vận động nét & Cấu trúc hình học
              </span>
              <h2 className="text-xl font-extrabold text-hust-text-primary">{roadmap.part2.title}</h2>
              <p className="text-xs sm:text-sm text-hust-text-secondary leading-relaxed">{roadmap.part2.subtitle}</p>
              <div className="grid sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                <div className="p-3 rounded-xl bg-hust-bg-secondary border border-hust-border">
                  <p className="font-extrabold text-hust-primary">1. Luyện 35 Nét cơ bản (4 nhóm)</p>
                  <p className="text-[11px] text-hust-text-secondary mt-0.5">
                    Nắm vững thứ tự & hướng kéo bút trước khi vào 20 Unit để chữ viết đẹp và nhớ bằng cơ tay.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-hust-bg-secondary border border-hust-border">
                  <p className="font-extrabold text-sky-700">2. Bổ chữ Hán thành 7 khung</p>
                  <p className="text-[11px] text-hust-text-secondary mt-0.5">
                    Chẻ chữ nhiều nét thành 2–3 khối quen như lắp Lego giúp nhớ ngay lập tức!
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 35 Basic Strokes Interactive Drill */}
          <div className="bg-white rounded-3xl border border-hust-border p-5 sm:p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-hust-text-primary">
                2.1 Thực hành 35 Chữ Nét cơ bản (漢字のベーシック・ストローク)
              </h3>
              <p className="text-xs text-hust-text-secondary mt-0.5">
                Bấm chọn từng chữ trong 4 nhóm nét bên trái để xem hoạt ảnh KanjiVG và luyện viết chấm điểm ngay bên phải!
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 space-y-3">
                {roadmap.part2.basicStrokeGroups.map((grp) => (
                  <div key={grp.group} className="p-4 rounded-2xl bg-hust-bg-secondary/60 border border-hust-border space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h4 className="text-xs sm:text-sm font-extrabold text-hust-text-primary">{grp.name}</h4>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white border border-hust-border text-hust-primary">
                        {grp.chars.length} chữ
                      </span>
                    </div>
                    <p className="text-[11px] text-hust-text-secondary leading-relaxed">💡 {grp.strokeTip}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {grp.chars.map((ch) => {
                        const info = kanjiByChar.get(ch);
                        const active = selectedStrokeChar === ch;
                        return (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => setSelectedStrokeChar(ch)}
                            className={`w-12 py-1.5 rounded-xl border text-center transition-all ${
                              active
                                ? 'bg-hust-primary text-white border-hust-primary shadow-xs'
                                : 'bg-white border-hust-border hover:border-hust-primary'
                            }`}
                          >
                            <span className="text-lg font-extrabold block leading-none">{ch}</span>
                            <span className={`text-[9px] font-bold block mt-0.5 truncate px-0.5 ${active ? 'text-red-100' : 'text-hust-text-secondary'}`}>
                              {info?.hanViet}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Live Stroke Trainer for Active Basic Stroke Char */}
              <div className="lg:col-span-5">
                {selectedStrokeKanji && (
                  <div className="bg-white rounded-2xl border border-hust-border p-4 space-y-3 sticky top-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-hust-primary">
                          Nhóm {selectedStrokeKanji.basicStrokeGroup ?? 1} • {selectedStrokeKanji.strokeCount} nét
                        </span>
                        <h4 className="text-lg font-extrabold text-hust-text-primary">
                          {selectedStrokeKanji.kanji} — {selectedStrokeKanji.hanViet} ({selectedStrokeKanji.meaningVi})
                        </h4>
                      </div>
                      <AudioSpeakerButton text={selectedStrokeKanji.compounds[0]?.hiragana || selectedStrokeKanji.kanji} />
                    </div>
                    <KanjiVisualIllustration
                      kanji={selectedStrokeKanji.kanji}
                      hanViet={selectedStrokeKanji.hanViet}
                      meaningVi={selectedStrokeKanji.meaningVi}
                      structureType={selectedStrokeKanji.structureType}
                      components={selectedStrokeKanji.components}
                      visualMnemonic={selectedStrokeKanji.visualMnemonic}
                      pictogramKey={selectedStrokeKanji.pictogramKey}
                      compact
                    />
                    <KanjiStrokeAnimator
                      kanji={selectedStrokeKanji.kanji}
                      expectedStrokes={selectedStrokeKanji.strokeCount}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 7 Structural Frames + Interactive Slicing Mini-Game */}
          <div className="bg-white rounded-3xl border border-hust-border p-5 sm:p-6 shadow-xs space-y-5">
            <div>
              <h3 className="text-base font-extrabold text-hust-text-primary">
                2.2 Bổ chữ Hán theo 7 Khung cấu trúc (漢字を切る!)
              </h3>
              <p className="text-xs text-hust-text-secondary mt-0.5">
                Mọi chữ Hán ghép đều rơi vào 1 trong 7 khung hình học này. Nhìn khung trước khi viết sẽ cân đối ngay lập tức!
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {roadmap.part2.structureFrames.map((f) => (
                <div key={f.type} className="p-3.5 rounded-2xl bg-hust-bg-secondary/50 border border-hust-border space-y-2.5">
                  <div className="flex items-center gap-3">
                    <StructureFrameMiniSvg type={f.type} size={46} />
                    <div>
                      <p className="text-xs font-extrabold text-hust-text-primary">{f.nameVi}</p>
                      <p className="text-[11px] font-bold text-hust-primary">{f.nameJp}</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-hust-text-secondary leading-relaxed">{f.desc}</p>
                  <div className="flex flex-wrap gap-1">
                    {f.examples.map((ex) => (
                      <button
                        key={ex}
                        type="button"
                        onClick={() => jumpToKanjiInUnit(ex)}
                        className="w-8 h-8 rounded-lg bg-white border border-hust-border hover:border-hust-primary text-sm font-extrabold text-hust-text-primary"
                        title={`Xem chi tiết chữ ${ex}`}
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Slicing Drill Game */}
            <div className="rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/40 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                  <HelpCircle className="w-4 h-4 text-amber-600" />
                  Thử tài "Bổ chữ Hán" ({sliceIdx + 1}/{SLICING_QUIZ_ITEMS.length}) — Điểm: {sliceScore}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSliceIdx((i) => (i + 1) % SLICING_QUIZ_ITEMS.length);
                    setSliceChoice(null);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-hust-primary text-white text-xs font-extrabold"
                >
                  Chữ tiếp theo →
                </button>
              </div>
              <div className="grid md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-4 text-center bg-white rounded-2xl border border-amber-200 p-4">
                  <p className="text-6xl font-black text-hust-primary leading-none">{currentSlice.kanji}</p>
                  <p className="text-xs font-extrabold text-hust-text-primary mt-2">
                    {currentSlice.hanViet} — {currentSlice.meaningVi}
                  </p>
                  <p className="text-[11px] text-hust-text-secondary mt-1">Chữ này thuộc khung cấu trúc nào?</p>
                </div>
                <div className="md:col-span-8 space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {FRAME_CHOICES.map((opt) => {
                      const picked = sliceChoice === opt.type;
                      const isCorrect = opt.type === currentSlice.answer;
                      let cls = 'bg-white border-hust-border hover:border-hust-primary';
                      if (sliceChoice) {
                        if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                        else if (picked) cls = 'bg-red-50 border-red-400 text-red-800';
                      }
                      return (
                        <button
                          key={opt.type}
                          type="button"
                          disabled={Boolean(sliceChoice)}
                          onClick={() => {
                            setSliceChoice(opt.type);
                            if (opt.type === currentSlice.answer) setSliceScore((s) => s + 1);
                          }}
                          className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${cls}`}
                        >
                          <StructureFrameMiniSvg type={opt.type} size={32} />
                          <span className="text-[11px] font-bold leading-tight">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {sliceChoice && (
                    <div
                      className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                        sliceChoice === currentSlice.answer
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-amber-100 text-amber-950'
                      }`}
                    >
                      {sliceChoice === currentSlice.answer ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                      )}
                      <span>
                        {sliceChoice === currentSlice.answer ? 'Chuẩn xác! ' : 'Chưa đúng rồi! '}
                        {currentSlice.hint}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 12 Shared Radical Groups */}
          <div className="bg-white rounded-3xl border border-hust-border p-5 sm:p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-hust-text-primary">
                2.3 Gom nhóm chữ cùng Bộ thủ (同じ形がありますか)
              </h3>
              <p className="text-xs text-hust-text-secondary mt-0.5">
                Bấm vào bất kỳ chữ nào để nhảy thẳng tới thẻ minh họa & luyện viết trong Unit tương ứng!
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {roadmap.part2.sharedComponentGroups.map((g) => (
                <div key={g.radical} className="p-3.5 rounded-2xl bg-hust-bg-secondary/50 border border-hust-border space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded-xl bg-hust-primary text-white text-lg font-extrabold flex items-center justify-center shrink-0">
                      {g.radical}
                    </span>
                    <p className="text-xs font-extrabold text-hust-text-primary">{g.nameVi}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.chars.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => jumpToKanjiInUnit(ch)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-hust-border hover:border-hust-primary text-sm font-extrabold text-hust-text-primary"
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: PART III (20 UNITS — 220 MINNA KANJI WITH FULL VISUALS) ==================== */}
      {activeTab === 'units' && (
        <div className="space-y-5">
          {/* Unit 1..20 Selector Bar */}
          <div className="bg-white rounded-3xl border border-hust-border p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <p className="text-xs font-extrabold text-hust-primary uppercase">
                  Phần III — 20 Unit (220 chữ Hán chuẩn Minna no Nihongo I)
                </p>
                <p className="text-xs text-hust-text-secondary">
                  Chọn Unit để học trọn vẹn 4 bước: Minh họa → 読み方 (Đọc từ ghép) → 書き方 (Viết KanjiVG) → 使い方 & 漢字博士.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={activeUnitNum <= 1}
                  onClick={() => handleSelectUnit(Math.max(1, activeUnitNum - 1))}
                  className="px-2.5 py-1.5 rounded-xl border border-hust-border text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Unit trước
                </button>
                <button
                  type="button"
                  disabled={activeUnitNum >= 20}
                  onClick={() => handleSelectUnit(Math.min(20, activeUnitNum + 1))}
                  className="px-2.5 py-1.5 rounded-xl border border-hust-border text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1"
                >
                  Unit sau <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
              {roadmap.units.map((u) => {
                const isSel = u.unitNumber === activeUnitNum;
                const isNinjaMilestone = u.unitNumber % 5 === 0;
                return (
                  <button
                    key={u.unitNumber}
                    type="button"
                    onClick={() => handleSelectUnit(u.unitNumber)}
                    className={`py-2 px-1 rounded-xl border text-center transition-all relative ${
                      isSel
                        ? 'bg-hust-primary text-white border-hust-primary shadow-xs'
                        : 'bg-hust-bg-secondary/60 border-hust-border hover:border-hust-primary text-hust-text-primary'
                    }`}
                  >
                    <span className="text-xs font-extrabold block">U{u.unitNumber}</span>
                    <span className={`text-[9px] block ${isSel ? 'text-red-100' : 'text-hust-text-secondary'}`}>
                      #{u.kanjiRange[0]}–{u.kanjiRange[1]}
                    </span>
                    {isNinjaMilestone && (
                      <span
                        title={`Sau Unit ${u.unitNumber} có mốc tổng ôn 漢字忍者 ${u.unitNumber / 5}`}
                        className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-white"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Unit Banner & Kanji Picker */}
          <div className="bg-white rounded-3xl border border-hust-border overflow-hidden shadow-xs">
            <div className="grid md:grid-cols-12 border-b border-hust-border">
              <div className="md:col-span-5 bg-[#FDFBF7] p-2.5 flex items-center justify-center">
                <img
                  src={activeUnit.bannerImage}
                  alt={activeUnit.title}
                  className="w-full h-44 md:h-48 object-cover rounded-2xl"
                />
              </div>
              <div className="md:col-span-7 p-5 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-hust-primary text-white text-[11px] font-extrabold">
                      {activeUnit.minnaLessonRef}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                      Chữ #{activeUnit.kanjiRange[0]} → #{activeUnit.kanjiRange[1]} ({unitKanjiList.length} chữ)
                    </span>
                    <span className="text-xs font-bold text-hust-text-secondary">{activeUnit.titleJp}</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-hust-text-primary">{activeUnit.title}</h2>
                  <p className="text-xs text-hust-text-secondary leading-relaxed">{activeUnit.themeFocus}</p>
                </div>

                {/* Clickable Kanji Strip in this Unit */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {unitKanjiList.map((k) => {
                    const isSel = selectedUnitKanji?.kanji === k.kanji;
                    return (
                      <button
                        key={k.kanji}
                        type="button"
                        onClick={() => setSelectedUnitKanjiChar(k.kanji)}
                        className={`min-w-[54px] px-2 py-2 rounded-xl border text-center transition-all ${
                          isSel
                            ? 'bg-hust-primary text-white border-hust-primary shadow-sm -translate-y-0.5'
                            : 'bg-white border-hust-border hover:border-hust-primary hover:bg-hust-light-red/30'
                        }`}
                      >
                        <span className={`text-[9px] font-bold block ${isSel ? 'text-red-100' : 'text-hust-text-secondary'}`}>
                          #{k.bookNumber}
                        </span>
                        <span className="text-2xl font-extrabold leading-none block mt-0.5">{k.kanji}</span>
                        <span className={`text-[9px] font-bold block mt-1 truncate ${isSel ? 'text-white' : 'text-hust-text-secondary'}`}>
                          {k.hanViet}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Active Kanji 4-Step Detail Workspace */}
            {selectedUnitKanji && (
              <div className="p-5 grid lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-4">
                  {/* Character Identity Header */}
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-hust-light-red border-2 border-red-200 flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] font-extrabold text-hust-primary">#{selectedUnitKanji.bookNumber}</span>
                      <span className="text-4xl font-black text-hust-primary leading-none">{selectedUnitKanji.kanji}</span>
                    </div>
                    <div className="space-y-1 text-xs flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-lg bg-hust-primary text-white font-extrabold">
                          {selectedUnitKanji.hanViet}
                        </span>
                        <span className="text-base font-extrabold text-hust-text-primary">
                          {selectedUnitKanji.meaningVi}
                        </span>
                        {selectedUnitKanji.isBasicStroke35 && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                            35 Nét cơ bản
                          </span>
                        )}
                      </div>
                      <p>
                        <strong>Onyomi:</strong> {selectedUnitKanji.onyomi} • <strong>Kunyomi:</strong>{' '}
                        {selectedUnitKanji.kunyomi}
                      </p>
                      <p>
                        <strong>Bộ thủ:</strong> {selectedUnitKanji.radical} •{' '}
                        <strong>{selectedUnitKanji.strokeCount} nét</strong>
                      </p>
                    </div>
                  </div>

                  {/* Step 1: Visual Illustration & Mnemonic */}
                  <KanjiVisualIllustration
                    kanji={selectedUnitKanji.kanji}
                    hanViet={selectedUnitKanji.hanViet}
                    meaningVi={selectedUnitKanji.meaningVi}
                    structureType={selectedUnitKanji.structureType}
                    components={selectedUnitKanji.components}
                    visualMnemonic={selectedUnitKanji.visualMnemonic}
                    pictogramKey={selectedUnitKanji.pictogramKey}
                  />

                  {/* Step 2: 読み方 — Target Compounds */}
                  <div className="space-y-2">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-hust-text-secondary">
                      I. 読み方 — Đọc ngay qua Từ ghép quen thuộc
                    </p>
                    <div className="grid sm:grid-cols-3 gap-2">
                      {selectedUnitKanji.compounds.map((c, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-hust-bg-secondary border border-hust-border flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold text-hust-text-primary truncate">{c.kanji}</p>
                            <p className="text-[11px] font-bold text-hust-primary truncate">{c.hiragana}</p>
                            <p className="text-[11px] text-hust-text-secondary truncate">{c.meaning}</p>
                          </div>
                          <AudioSpeakerButton text={c.hiragana} size="sm" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Step 4: 使い方 — Real Textbook Sentence */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-hust-text-secondary">
                      III. 使い方 — Ứng dụng trong câu thật
                    </p>
                    <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200 flex items-center justify-between gap-3">
                      <div className="space-y-0.5 text-xs">
                        <p className="text-sm font-extrabold text-hust-text-primary">{selectedUnitKanji.exampleJp}</p>
                        {showFurigana && (
                          <p className="text-[11px] font-semibold text-sky-800">{selectedUnitKanji.exampleReading}</p>
                        )}
                        <p className="text-hust-text-secondary">{selectedUnitKanji.exampleVi}</p>
                      </div>
                      <AudioSpeakerButton text={selectedUnitKanji.exampleReading || selectedUnitKanji.exampleJp} />
                    </div>
                  </div>
                </div>

                {/* Step 3: 書き方 — KanjiVG Live Animator + Smart Grader */}
                <div className="lg:col-span-5 bg-hust-bg-secondary/40 rounded-2xl border border-hust-border p-4 space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-hust-text-secondary">
                    II. 書き方 — Luyện viết chuẩn thứ tự nét
                  </p>
                  <KanjiStrokeAnimator
                    kanji={selectedUnitKanji.kanji}
                    expectedStrokes={selectedUnitKanji.strokeCount}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 漢字博士 (Kanji Hakase) + Unit Reading Passage */}
          <div className="grid lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 bg-white rounded-3xl border border-hust-border p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-extrabold text-hust-text-primary">{activeUnit.hakaseTitle}</h3>
              </div>
              <ul className="space-y-2">
                {activeUnit.hakaseTips.map((tip, idx) => (
                  <li key={idx} className="text-xs text-hust-text-secondary bg-amber-50/50 border border-amber-100 rounded-xl p-3 leading-relaxed">
                    • {tip}
                  </li>
                ))}
              </ul>
              {activeUnit.unitNumber % 5 === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveNinjaNum(activeUnit.unitNumber / 5);
                    onChangeTab('ninja');
                  }}
                  className="w-full py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                >
                  <Award className="w-4 h-4" /> Vượt ải Tổng ôn 漢字忍者 {activeUnit.unitNumber / 5} ngay →
                </button>
              )}
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl border border-hust-border p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-sm font-extrabold text-hust-text-primary">{activeUnit.readingTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowFurigana((v) => !v)}
                  className="px-3 py-1.5 rounded-xl border border-hust-border text-xs font-bold inline-flex items-center gap-1.5 hover:border-hust-primary"
                >
                  {showFurigana ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showFurigana ? 'Ẩn cách đọc để thử sức' : 'Hiện Furigana'}
                </button>
              </div>
              <div className="space-y-2.5">
                {activeUnit.readingLines.map((line, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-hust-bg-secondary/60 border border-hust-border flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-extrabold text-hust-text-primary">{line.jp}</p>
                      {showFurigana && <p className="text-[11px] font-semibold text-hust-primary">{line.reading}</p>}
                      <p className="text-xs text-hust-text-secondary">{line.vi}</p>
                    </div>
                    <AudioSpeakerButton text={line.reading} size="sm" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: 4 KANJI NINJA REVIEWS & 7 RADICAL POSITIONS MAP ==================== */}
      {activeTab === 'ninja' && (
        <div className="space-y-6">
          {/* Ninja Selector */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {roadmap.ninjaReviews.map((n) => {
              const active = n.ninjaNumber === activeNinjaNum;
              return (
                <button
                  key={n.ninjaNumber}
                  type="button"
                  onClick={() => setActiveNinjaNum(n.ninjaNumber)}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    active
                      ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                      : 'bg-white border-hust-border hover:border-hust-primary'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${active ? 'bg-amber-400 text-gray-950' : 'bg-amber-100 text-amber-900'}`}>
                      漢字忍者 {n.ninjaNumber}
                    </span>
                    <Award className={`w-4 h-4 ${active ? 'text-amber-400' : 'text-hust-primary'}`} />
                  </div>
                  <p className="text-xs font-extrabold mt-2">{n.badgeTitle}</p>
                  <p className={`text-[11px] mt-0.5 ${active ? 'text-gray-300' : 'text-hust-text-secondary'}`}>
                    {n.rangeLabel}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Ninja Review Panel */}
          <div className="bg-white rounded-3xl border border-hust-border overflow-hidden shadow-xs">
            <div className="grid lg:grid-cols-12 border-b border-hust-border">
              <div className="lg:col-span-5 bg-[#FDF8EC] p-3 flex items-center justify-center">
                <img
                  src={activeNinja.bannerImage}
                  alt={activeNinja.title}
                  className="w-full h-48 object-contain rounded-2xl"
                />
              </div>
              <div className="lg:col-span-7 p-5 space-y-3">
                <span className="inline-flex px-2.5 py-0.5 rounded-full bg-hust-soft-red text-hust-primary text-[11px] font-extrabold">
                  {activeNinja.minnaMilestone}
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-hust-text-primary">{activeNinja.title}</h2>
                <ul className="space-y-1.5 text-xs text-hust-text-secondary">
                  {activeNinja.focusSkills.map((sk, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{sk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 grid lg:grid-cols-12 gap-5">
              {/* Reading Passage */}
              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-sm font-extrabold text-hust-text-primary">{activeNinja.readingPassage.title}</h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowFurigana((v) => !v)}
                      className="px-2.5 py-1 rounded-lg border border-hust-border text-[11px] font-bold"
                    >
                      {showFurigana ? 'Ẩn đọc' : 'Hiện đọc'}
                    </button>
                    <AudioSpeakerButton text={activeNinja.readingPassage.reading} size="sm" />
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-hust-bg-secondary/70 border border-hust-border space-y-2 text-xs leading-relaxed">
                  <p className="text-sm font-extrabold text-hust-text-primary leading-loose">
                    {activeNinja.readingPassage.jp}
                  </p>
                  {showFurigana && (
                    <p className="text-hust-primary font-medium">{activeNinja.readingPassage.reading}</p>
                  )}
                  <p className="text-hust-text-secondary pt-2 border-t border-hust-border">
                    {activeNinja.readingPassage.vi}
                  </p>
                </div>
              </div>

              {/* Ninja Quick Challenge Quiz */}
              <div className="lg:col-span-6 space-y-3">
                <h3 className="text-sm font-extrabold text-hust-text-primary">
                  Thử thách Vượt ải 漢字忍者 {activeNinja.ninjaNumber}
                </h3>
                {activeNinja.quiz.map((q, qIdx) => {
                  const key = `n${activeNinja.ninjaNumber}-${qIdx}`;
                  const picked = ninjaQuizAnswers[key];
                  return (
                    <div key={key} className="p-3.5 rounded-2xl border border-hust-border space-y-2">
                      <p className="text-xs font-extrabold text-hust-text-primary">
                        Câu {qIdx + 1}: {q.prompt}
                      </p>
                      <div className="grid sm:grid-cols-2 gap-1.5">
                        {q.options.map((opt, oIdx) => {
                          let cls = 'bg-white border-hust-border hover:border-hust-primary';
                          if (picked !== undefined) {
                            if (oIdx === q.correctIndex) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                            else if (picked === oIdx) cls = 'bg-red-50 border-red-400 text-red-800';
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => setNinjaQuizAnswers((prev) => ({ ...prev, [key]: oIdx }))}
                              className={`px-3 py-2 rounded-xl border text-xs font-bold text-left ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {picked !== undefined && (
                        <p className="text-[11px] font-semibold text-hust-text-secondary">
                          {picked === q.correctIndex ? '✅ Chính xác! ' : '❌ Chưa chuẩn: '}
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Complete 7-Position Radical Map (Ninja 4 Capstone) */}
          <div className="bg-white rounded-3xl border border-hust-border p-5 sm:p-6 shadow-xs space-y-5">
            <div className="grid lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-5 bg-[#FDF8EC] rounded-2xl border border-amber-200 p-2">
                <img
                  src="/images/kanji/ninja-7-radicals.jpg"
                  alt="Bản đồ 7 vị trí Bộ thủ Kanji Ninja"
                  className="w-full h-52 object-contain rounded-xl"
                />
              </div>
              <div className="lg:col-span-7 space-y-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 text-[11px] font-extrabold">
                  <Layers className="w-3.5 h-3.5" /> Hệ thống Cốt lõi từ 漢字忍者 4
                </span>
                <h3 className="text-xl font-extrabold text-hust-text-primary">
                  Bản đồ 7 Vị trí Bộ thủ (部首の7つの位置)
                </h3>
                <p className="text-xs sm:text-sm text-hust-text-secondary leading-relaxed">
                  Làm chủ 7 vị trí xuất hiện của Bộ thủ trong 220 chữ N5 là chiếc chìa khóa vạn năng giúp bạn tự đoán nghĩa và học cực nhanh lên tới 1.000+ chữ Hán N4–N2 sau này!
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {roadmap.sevenRadicalPositions.map((pos) => {
                    const isSel = pos.id === activeRadicalPos;
                    return (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() => {
                          setActiveRadicalPos(pos.id);
                          const firstEx = pos.radicals[0]?.examples[0];
                          if (firstEx) setInspectedRadicalChar(firstEx);
                        }}
                        className={`px-3 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center gap-2 transition-all ${
                          isSel
                            ? 'bg-hust-primary text-white border-hust-primary shadow-xs'
                            : 'bg-white border-hust-border hover:border-hust-primary text-hust-text-primary'
                        }`}
                      >
                        <RadicalPositionMiniSvg position={pos.id} size={24} />
                        <span>
                          {pos.roman}. {pos.nameVi}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Active Position Group Details + Quick Visual Card Inspector */}
            <div className="grid lg:grid-cols-12 gap-5 pt-2 border-t border-hust-border">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center gap-3">
                  <RadicalPositionMiniSvg position={activePosGroup.id} size={46} />
                  <div>
                    <h4 className="text-base font-extrabold text-hust-text-primary">
                      {activePosGroup.roman}. {activePosGroup.nameVi} —{' '}
                      <span className="text-hust-primary">{activePosGroup.nameJp}</span>
                    </h4>
                    <p className="text-xs text-hust-text-secondary">{activePosGroup.description}</p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {activePosGroup.radicals.map((rad) => (
                    <div key={rad.symbol} className="p-3 rounded-2xl bg-hust-bg-secondary/60 border border-hust-border space-y-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`min-w-[44px] h-10 px-1.5 rounded-xl bg-white border border-hust-border font-black text-hust-primary flex items-center justify-center shrink-0 whitespace-nowrap ${
                            rad.symbol.length > 2 ? 'text-sm' : 'text-xl'
                          }`}
                        >
                          {rad.symbol}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-hust-text-primary">{rad.nameVi}</p>
                          <p className="text-[11px] text-hust-text-secondary truncate">{rad.meaningVi}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {rad.examples.map((ex) => (
                          <button
                            key={ex}
                            type="button"
                            onClick={() => setInspectedRadicalChar(ex)}
                            className={`px-2 py-1 rounded-lg border text-sm font-extrabold transition-colors ${
                              inspectedRadicalChar === ex
                                ? 'bg-hust-primary text-white border-hust-primary'
                                : 'bg-white border-hust-border hover:border-hust-primary text-hust-text-primary'
                            }`}
                          >
                            {ex}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Inspected Example Visual Card */}
              <div className="lg:col-span-5">
                {inspectedRadicalKanji && (
                  <div className="bg-hust-bg-secondary/40 rounded-2xl border border-hust-border p-4 space-y-3 sticky top-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-extrabold text-hust-primary">
                          Ví dụ bộ thủ • Unit {inspectedRadicalKanji.bookUnit} (#{inspectedRadicalKanji.bookNumber})
                        </span>
                        <h4 className="text-lg font-extrabold text-hust-text-primary">
                          {inspectedRadicalKanji.kanji} — {inspectedRadicalKanji.hanViet} ({inspectedRadicalKanji.meaningVi})
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => jumpToKanjiInUnit(inspectedRadicalKanji.kanji)}
                        className="text-xs font-extrabold text-hust-primary hover:underline shrink-0"
                      >
                        Mở Unit →
                      </button>
                    </div>
                    <KanjiVisualIllustration
                      kanji={inspectedRadicalKanji.kanji}
                      hanViet={inspectedRadicalKanji.hanViet}
                      meaningVi={inspectedRadicalKanji.meaningVi}
                      structureType={inspectedRadicalKanji.structureType}
                      components={inspectedRadicalKanji.components}
                      visualMnemonic={inspectedRadicalKanji.visualMnemonic}
                      pictogramKey={inspectedRadicalKanji.pictogramKey}
                    />
                    <div className="space-y-1.5">
                      {inspectedRadicalKanji.compounds.map((c, i) => (
                        <div key={i} className="px-3 py-2 rounded-xl bg-white border border-hust-border text-xs flex items-center justify-between gap-2">
                          <span>
                            <strong>{c.kanji}</strong> <span className="text-hust-primary">({c.hiragana})</span> — {c.meaning}
                          </span>
                          <AudioSpeakerButton text={c.hiragana} size="sm" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
