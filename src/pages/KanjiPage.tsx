import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  PenTool,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Library,
} from 'lucide-react';
import { learningApi } from '../api/learningApi.ts';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';
import { KanjiStrokeAnimator } from '../components/learning/KanjiStrokeAnimator.tsx';
import { KanjiVisualIllustration } from '../components/kanji/KanjiVisualIllustration.tsx';
import { N5KanjiAcademyView, type AcademySubTab } from '../components/kanji/N5KanjiAcademyView.tsx';
import type { KanjiItem, N5KanjiRoadmapResponse } from '../types/index.ts';

const LEVELS = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const;

export const KanjiPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialTab = searchParams.get('tab');

  const [viewMode, setViewMode] = useState<'n5_academy' | 'catalog'>(
    initialQuery ? 'catalog' : 'n5_academy'
  );
  const [academyTab, setAcademyTab] = useState<AcademySubTab>(
    initialTab === 'part1' || initialTab === 'part2' || initialTab === 'units' || initialTab === 'ninja'
      ? initialTab
      : 'part1'
  );
  const [roadmap, setRoadmap] = useState<N5KanjiRoadmapResponse | null>(null);
  const [roadmapLoading, setRoadmapLoading] = useState<boolean>(true);

  // Full N5-N1 Catalog state
  const [level, setLevel] = useState<string>('ALL');
  const [search, setSearch] = useState<string>(initialQuery);
  const [page, setPage] = useState<number>(1);
  const [items, setItems] = useState<KanjiItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [levelCounts, setLevelCounts] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<KanjiItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [quizMode, setQuizMode] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizResult, setQuizResult] = useState<{ correct: boolean; expected: string } | null>(null);

  useEffect(() => {
    let active = true;
    setRoadmapLoading(true);
    learningApi
      .getN5KanjiRoadmap()
      .then((res) => {
        if (active) setRoadmap(res);
      })
      .catch(() => {
        if (active) setRoadmap(null);
      })
      .finally(() => {
        if (active) setRoadmapLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setPage(1);
  }, [level, search]);

  useEffect(() => {
    let active = true;
    const t = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await learningApi.getKanji({
          level,
          search: search.trim() || undefined,
          page,
          limit: 48,
        });
        if (active) {
          setItems(res.items);
          setTotal(res.total);
          setTotalPages(res.totalPages);
          if (res.levelCounts) setLevelCounts(res.levelCounts);
          setSelected((prev) => (prev && res.items.some((x) => x.id === prev.id) ? prev : res.items[0] || null));
          setQuizIdx(0);
          setQuizResult(null);
        }
      } catch {
        if (active) {
          setItems([]);
          setTotal(0);
          setTotalPages(1);
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, [level, search, page]);

  const currentQuizItem = items[quizIdx];
  const quizChoices = (() => {
    if (!currentQuizItem || items.length < 2) return [];
    const others = items.filter((x) => x.id !== currentQuizItem.id).slice(0, 3);
    return [currentQuizItem, ...others].sort((a, b) => (a.id + quizIdx).localeCompare(b.id + quizIdx));
  })();

  const totalCatalogAll = Object.values(levelCounts).reduce((a, b) => a + b, 0) || total;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top Header + Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
            Học viện Hán tự Trực quan • Chuẩn Minna Kanji I & JLPT N5–N1
          </p>
          <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
            {viewMode === 'n5_academy'
              ? 'Lộ trình Kanji N5 — 220 Chữ Hán & Hình ảnh Minh họa'
              : `Kho Kanji N5 – N1 (${total.toLocaleString('vi-VN')} chữ)`}
          </h1>
          <p className="text-sm text-hust-text-secondary mt-1">
            {viewMode === 'n5_academy'
              ? 'Định hướng trọn bộ theo Sách Kanji Bài Học Tập 1: Tượng hình → 35 Nét cơ bản → Bổ chữ Hán → 20 Unit Minna → 4 Mốc 漢字忍者 & 7 Vị trí Bộ thủ.'
              : 'Tra cứu nhanh âm Hán Việt, Onyomi/Kunyomi, sơ đồ bổ chữ minh họa, từ ghép và tập viết KanjiVG.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-2xl bg-white border border-hust-border shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode('n5_academy')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-all ${
                viewMode === 'n5_academy'
                  ? 'bg-hust-primary text-white shadow-xs'
                  : 'text-hust-text-secondary hover:text-hust-primary'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              Lộ trình N5 chuẩn Sách (220 chữ)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('catalog')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-all ${
                viewMode === 'catalog'
                  ? 'bg-hust-primary text-white shadow-xs'
                  : 'text-hust-text-secondary hover:text-hust-primary'
              }`}
            >
              <Library className="w-4 h-4" />
              Kho N5–N1 ({totalCatalogAll.toLocaleString('vi-VN')})
            </button>
          </div>

          {viewMode === 'catalog' && (
            <button
              type="button"
              onClick={() => {
                setQuizMode((q) => !q);
                setQuizResult(null);
              }}
              className="px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              {quizMode ? <PenTool className="w-4 h-4" /> : <HelpCircle className="w-4 h-4" />}
              {quizMode ? 'Quay lại Bảng Kanji' : 'Luyện Quiz Kanji'}
            </button>
          )}
        </div>
      </div>

      {/* MODE 1: N5 MINNA KANJI I ACADEMY (220 KANJI + ILLUSTRATIONS + METHODOLOGY) */}
      {viewMode === 'n5_academy' && (
        <>
          {roadmapLoading || !roadmap ? (
            <div className="h-80 rounded-3xl bg-white border border-hust-border animate-pulse" />
          ) : (
            <N5KanjiAcademyView roadmap={roadmap} activeTab={academyTab} onChangeTab={setAcademyTab} />
          )}
        </>
      )}

      {/* MODE 2: FULL N5-N1 DICTIONARY & FREEHAND WRITING LAB */}
      {viewMode === 'catalog' && (
        <>
          {/* Filters */}
          <div className="bg-white rounded-2xl border border-hust-border p-4 flex flex-col md:flex-row gap-3 shadow-xs">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-hust-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm Kanji, âm Hán Việt (vd: HỌC, ĐẠI, THỰC) hoặc nghĩa..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm focus:outline-none focus:border-hust-primary focus:bg-white"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto">
              {LEVELS.map((lv) => {
                const cnt =
                  lv === 'ALL'
                    ? Object.values(levelCounts).reduce((a, b) => a + b, 0)
                    : levelCounts[lv];
                return (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setLevel(lv)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                      level === lv ? 'bg-hust-primary text-white' : 'bg-hust-bg-secondary text-hust-text-secondary'
                    }`}
                  >
                    {lv === 'ALL' ? 'Tất cả' : lv}
                    {cnt ? ` (${cnt})` : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="h-64 rounded-2xl bg-white border border-hust-border animate-pulse" />
          ) : quizMode && currentQuizItem ? (
            <div className="max-w-lg mx-auto bg-white rounded-3xl border border-hust-border p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between text-xs text-hust-text-secondary">
                <span>
                  Câu {quizIdx + 1} / {items.length}
                </span>
                <span className="font-bold text-hust-primary">{currentQuizItem.level_code}</span>
              </div>
              <div className="text-center py-4">
                <div className="w-28 h-28 mx-auto rounded-3xl bg-hust-light-red border border-red-200 flex items-center justify-center text-6xl font-extrabold text-hust-primary">
                  {currentQuizItem.kanji}
                </div>
                <p className="text-xs text-hust-text-secondary mt-3">
                  Bộ thủ: {currentQuizItem.radicals} • {currentQuizItem.stroke_count} nét
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {quizChoices.map((c) => {
                  const isRight = c.id === currentQuizItem.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      disabled={Boolean(quizResult)}
                      onClick={() =>
                        setQuizResult({
                          correct: isRight,
                          expected: `${currentQuizItem.han_viet} — ${currentQuizItem.meaning_vi}`,
                        })
                      }
                      className={`p-3.5 rounded-xl border text-xs font-bold text-left transition-all ${
                        quizResult && isRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'border-hust-border hover:border-hust-primary'
                      }`}
                    >
                      {c.han_viet} — {c.meaning_vi}
                    </button>
                  );
                })}
              </div>
              {quizResult && (
                <div className="space-y-3 pt-2">
                  {currentQuizItem.mnemonic_vi && (
                    <p className="text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3">
                      💡 {currentQuizItem.mnemonic_vi}
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold inline-flex items-center gap-1 ${
                        quizResult.correct ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {quizResult.correct ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      {quizResult.correct ? 'Chính xác!' : `Đáp án: ${quizResult.expected}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizResult(null);
                        setQuizIdx((i) => (i + 1) % items.length);
                      }}
                      className="px-4 py-2 rounded-xl bg-hust-primary text-white text-xs font-bold"
                    >
                      Tiếp theo →
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid lg:grid-cols-12 gap-5">
              {/* Kanji Grid */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-hust-border p-4 shadow-xs space-y-4">
                <div className="flex items-center justify-between text-xs text-hust-text-secondary">
                  <span>
                    Hiển thị <strong>{items.length}</strong> / <strong>{total.toLocaleString('vi-VN')}</strong> chữ Kanji
                  </span>
                  <span>
                    Trang <strong>{page}</strong> / {totalPages}
                  </span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-[560px] overflow-y-auto pr-1">
                  {items.map((k) => {
                    const isSel = selected?.id === k.id;
                    return (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => setSelected(k)}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          isSel
                            ? 'bg-hust-primary text-white border-hust-primary shadow-sm'
                            : 'bg-white border-hust-border hover:border-hust-primary hover:bg-hust-light-red/40'
                        }`}
                      >
                        <p className="text-2xl font-extrabold leading-none">{k.kanji}</p>
                        <p className={`text-[10px] font-bold mt-1 truncate ${isSel ? 'text-red-100' : 'text-hust-text-secondary'}`}>
                          {k.han_viet}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-3 border-t border-hust-border">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="px-3.5 py-2 rounded-xl border border-hust-border text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 hover:border-hust-primary"
                    >
                      <ChevronLeft className="w-4 h-4" /> Trang trước
                    </button>
                    <span className="text-xs font-bold text-hust-text-secondary">
                      Trang {page} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="px-3.5 py-2 rounded-xl border border-hust-border text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 hover:border-hust-primary"
                    >
                      Trang sau <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Detail, Visual Illustration & Freehand Writing Pad */}
              <div className="lg:col-span-5 space-y-4">
                {selected && (
                  <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="w-20 h-20 rounded-2xl bg-hust-light-red border border-red-200 flex items-center justify-center text-5xl font-extrabold text-hust-primary shrink-0">
                        {selected.kanji}
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded bg-hust-primary text-white font-extrabold">
                            {selected.level_code}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-hust-soft-red text-hust-primary font-extrabold">
                            {selected.han_viet}
                          </span>
                          {selected.book_unit && (
                            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-extrabold">
                              Sách Tập 1 • U{selected.book_unit} (#{selected.book_number})
                            </span>
                          )}
                        </div>
                        <h2 className="text-base font-extrabold text-hust-text-primary">{selected.meaning_vi}</h2>
                        <p>
                          <strong>On:</strong> {selected.onyomi} • <strong>Kun:</strong> {selected.kunyomi}
                        </p>
                        <p>
                          <strong>Bộ:</strong> {selected.radicals} • <strong>{selected.stroke_count} nét</strong>
                        </p>
                      </div>
                    </div>

                    {/* Visual Pictogram / Slicing Illustration if available */}
                    {(selected.mnemonic_vi || selected.pictogram_key || (selected.components && selected.components.length > 0)) && (
                      <KanjiVisualIllustration
                        kanji={selected.kanji}
                        hanViet={selected.han_viet}
                        meaningVi={selected.meaning_vi}
                        structureType={selected.structure_type}
                        components={selected.components}
                        visualMnemonic={selected.mnemonic_vi}
                        pictogramKey={selected.pictogram_key}
                        compact
                      />
                    )}

                    {/* Animated KanjiVG Stroke Order + Smart Stroke Grader */}
                    <KanjiStrokeAnimator kanji={selected.kanji} expectedStrokes={selected.stroke_count} />

                    {/* Compounds */}
                    {selected.compounds.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase text-hust-text-secondary">Từ ghép quan trọng</p>
                        <div className="space-y-1.5">
                          {selected.compounds.map((c, idx) => (
                            <div
                              key={idx}
                              className="px-3 py-2 rounded-xl bg-hust-bg-secondary text-xs flex items-center justify-between gap-2"
                            >
                              <div>
                                <span className="font-bold text-hust-text-primary">{c.kanji}</span>{' '}
                                <span className="text-hust-primary">({c.hiragana})</span> — {c.meaning}
                              </div>
                              <AudioSpeakerButton text={c.hiragana} size="sm" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {selected.example_japanese && (
                      <div className="p-3 rounded-xl border border-hust-border text-xs flex items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-hust-text-primary">{selected.example_japanese}</p>
                          <p className="text-hust-text-secondary mt-0.5">{selected.example_vietnamese}</p>
                        </div>
                        <AudioSpeakerButton text={selected.example_japanese} size="sm" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
