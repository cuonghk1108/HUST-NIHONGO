import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, CheckCircle2, XCircle, AlertTriangle, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { learningApi } from '../api/learningApi.ts';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';
import type { GrammarPoint } from '../types/index.ts';

const LEVELS = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const;

export const GrammarPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [level, setLevel] = useState<string>('ALL');
  const [search, setSearch] = useState<string>(searchParams.get('q') || '');
  const [page, setPage] = useState<number>(1);
  const [items, setItems] = useState<GrammarPoint[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [levelCounts, setLevelCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [pickedByGrammar, setPickedByGrammar] = useState<Record<string, number>>({});

  useEffect(() => {
    setPage(1);
  }, [level, search]);

  useEffect(() => {
    let active = true;
    const t = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await learningApi.getGrammar({
          level,
          search: search.trim() || undefined,
          page,
          limit: 20,
        });
        if (active) {
          setItems(res.items);
          setTotal(res.total);
          setTotalPages(res.totalPages);
          if (res.levelCounts) setLevelCounts(res.levelCounts);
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

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">Hệ thống Ngữ pháp Thực chiến</p>
        <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
          Ngữ pháp Tiếng Nhật N5 – N1 ({total.toLocaleString('vi-VN')} mẫu)
        </h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Tra cứu cấu trúc, cách dùng, ví dụ có phát âm, lưu ý lỗi sai thường gặp và bài tập kiểm tra từng mẫu.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-hust-border p-4 flex flex-col md:flex-row gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-hust-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mẫu ngữ pháp (vd: ている, わけだ, に際して, をもって)..."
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
                  level === lv
                    ? 'bg-hust-primary text-white'
                    : 'bg-hust-bg-secondary text-hust-text-secondary hover:text-hust-text-primary'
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
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-white border border-hust-border animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-hust-border p-10 text-center">
          <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="font-bold text-hust-text-primary">Không tìm thấy mẫu ngữ pháp phù hợp</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((g) => {
            const picked = pickedByGrammar[g.id];
            const ex = g.exercise;
            return (
              <div key={g.id} className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-hust-primary text-white text-xs font-extrabold">
                      {g.level_code || 'N5'}
                    </span>
                    <h2 className="text-lg font-extrabold text-hust-text-primary">{g.pattern}</h2>
                    <span className="text-sm font-bold text-hust-primary">— {g.meaning_vi}</span>
                  </div>
                  <span className="text-xs text-hust-text-secondary font-medium">{g.context}</span>
                </div>

                <div className="p-3 rounded-xl bg-hust-bg-secondary text-xs">
                  <strong className="text-hust-text-secondary uppercase">Công thức: </strong>
                  <span className="font-bold text-hust-text-primary">{g.structure}</span>
                </div>

                <p className="text-sm text-hust-text-primary leading-relaxed">{g.vietnamese_explanation}</p>

                {g.examples.map((example, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-hust-border flex items-start justify-between gap-3"
                  >
                    <div className="text-xs space-y-0.5">
                      <p className="font-bold text-sm text-hust-text-primary">{example.jp}</p>
                      <p className="text-hust-text-secondary">{example.vi}</p>
                    </div>
                    <AudioSpeakerButton text={example.jp} size="sm" />
                  </div>
                ))}

                {g.common_mistakes && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                    <span>
                      <strong>Lỗi thường gặp:</strong> {g.common_mistakes}
                    </span>
                  </div>
                )}

                {g.similar_patterns && g.similar_patterns.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-bold text-hust-text-secondary">Mẫu liên quan / đối chiếu:</span>
                    {g.similar_patterns.map((sp) => (
                      <span
                        key={sp}
                        className="px-2.5 py-0.5 rounded-full bg-hust-bg-secondary border border-hust-border font-jp font-semibold text-hust-text-primary"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                )}

                {ex && ex.options.length > 0 && (
                  <div className="pt-3 border-t border-hust-border space-y-2.5">
                    <p className="text-xs font-extrabold uppercase text-hust-primary">Bài tập nhanh</p>
                    <p className="text-sm font-bold text-hust-text-primary">{ex.question}</p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {ex.options.map((opt, oi) => {
                        const isPicked = picked === oi;
                        const isRight = oi === ex.correctIndex;
                        let cls = 'border-hust-border bg-white hover:border-hust-primary text-hust-text-primary';
                        if (picked !== undefined && isRight) {
                          cls = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold';
                        } else if (picked !== undefined && isPicked && !isRight) {
                          cls = 'border-red-500 bg-red-50 text-red-700 font-bold';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setPickedByGrammar((prev) => ({ ...prev, [g.id]: oi }))}
                            className={`px-3.5 py-2.5 rounded-xl border text-xs text-left transition-all ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {picked !== undefined && (
                      <div
                        className={`text-xs font-semibold flex items-center gap-1.5 ${
                          picked === ex.correctIndex ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {picked === ex.correctIndex ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        <span>
                          {picked === ex.correctIndex
                            ? 'Chính xác!'
                            : `Chưa đúng — đáp án đúng là "${ex.options[ex.correctIndex]}".`}{' '}
                          {ex.explanationVi}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {totalPages > 1 && (
            <div className="bg-white rounded-2xl border border-hust-border p-4 flex items-center justify-between shadow-xs">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-xl border border-hust-border text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 hover:border-hust-primary"
              >
                <ChevronLeft className="w-4 h-4" /> Trang trước
              </button>
              <span className="text-xs font-bold text-hust-text-secondary">
                Trang {page} / {totalPages} • Tổng {total.toLocaleString('vi-VN')} mẫu ngữ pháp
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-xl border border-hust-border text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 hover:border-hust-primary"
              >
                Trang sau <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
