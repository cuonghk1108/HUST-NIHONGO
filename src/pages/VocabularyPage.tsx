import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Star,
  StickyNote,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { learningApi } from '../api/learningApi.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';
import type { VocabularyItem } from '../types/index.ts';

const LEVELS = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const;
const STATUS_FILTERS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'new', label: 'Chưa học' },
  { key: 'learning', label: 'Đang học' },
  { key: 'reviewing', label: 'Đang ôn' },
  { key: 'mastered', label: 'Thành thạo' },
  { key: 'difficult', label: 'Từ hay sai' },
  { key: 'favorite', label: 'Yêu thích' },
] as const;

type StudyMode = 'list' | 'flashcard' | 'jp_vi' | 'vi_jp' | 'typing';

export const VocabularyPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { isAuthenticated, settings, showToast, trackGuestVocab, refreshUser } = useAuth();

  const [level, setLevel] = useState<string>('ALL');
  const [status, setStatus] = useState<string>('ALL');
  const [search, setSearch] = useState<string>(searchParams.get('q') || '');
  const [page, setPage] = useState<number>(1);
  const [items, setItems] = useState<VocabularyItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [mode, setMode] = useState<StudyMode>('list');

  // Flashcard / Quiz / Typing local index
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [typingInput, setTypingInput] = useState('');
  const [quizFeedback, setQuizFeedback] = useState<{ correct: boolean; expected: string } | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const fetchVocab = useCallback(async () => {
    setLoading(true);
    try {
      const res = await learningApi.getVocabulary({
        level,
        status: isAuthenticated ? status : undefined,
        search: search.trim() || undefined,
        page,
        limit: 24,
      });
      setItems(res.items);
      setTotal(res.total);
      setTotalPages(res.totalPages);
      setCardIdx(0);
      setFlipped(false);
      setQuizFeedback(null);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [level, status, search, page, isAuthenticated]);

  useEffect(() => {
    const t = window.setTimeout(() => void fetchVocab(), 200);
    return () => window.clearTimeout(t);
  }, [fetchVocab]);

  const handleToggleFavorite = async (vocab: VocabularyItem) => {
    if (!isAuthenticated) {
      showToast('Đăng nhập để lưu từ vựng yêu thích!', 'info');
      return;
    }
    try {
      const res = await learningApi.toggleFavorite(vocab.id);
      setItems((prev) =>
        prev.map((v) => (v.id === vocab.id ? { ...v, is_favorite: res.isFavorite ? 1 : 0 } : v))
      );
      showToast(res.isFavorite ? 'Đã thêm vào Yêu thích' : 'Đã bỏ khỏi Yêu thích', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi cập nhật yêu thích', 'error');
    }
  };

  const handleSaveNote = async (vocabId: string) => {
    if (!isAuthenticated) {
      showToast('Đăng nhập để lưu ghi chú cá nhân!', 'info');
      return;
    }
    try {
      const res = await learningApi.saveVocabNote(vocabId, noteDraft);
      setItems((prev) => prev.map((v) => (v.id === vocabId ? { ...v, personal_note: res.note } : v)));
      setEditingNoteId(null);
      showToast('Đã lưu ghi chú cá nhân!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi lưu ghi chú', 'error');
    }
  };

  const handleSrsRate = async (vocab: VocabularyItem, rating: number) => {
    if (!isAuthenticated) {
      trackGuestVocab(vocab.id);
      showToast('Đã ghi nhận tạm (đăng nhập để đồng bộ SRS SM-2).', 'info');
      setCardIdx((i) => (i + 1) % Math.max(1, items.length));
      setFlipped(false);
      return;
    }
    try {
      const res = await learningApi.reviewWordSRS(vocab.id, rating);
      setItems((prev) =>
        prev.map((v) =>
          v.id === vocab.id
            ? { ...v, srs_status: res.status as VocabularyItem['srs_status'], interval_days: res.nextReviewDays }
            : v
        )
      );
      showToast(`SRS đã lên lịch ôn sau ${res.nextReviewDays} ngày (+${res.xpEarned} XP)`, 'success');
      void refreshUser();
      setCardIdx((i) => (i + 1) % Math.max(1, items.length));
      setFlipped(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể lưu SRS', 'error');
    }
  };

  const currentItem = items[cardIdx];

  const quizOptions = (() => {
    if (!currentItem || items.length < 2) return [];
    const others = items.filter((x) => x.id !== currentItem.id).slice(0, 3);
    const all = [currentItem, ...others];
    // Deterministic order based on cardIdx
    return all.sort((a, b) => (a.id + cardIdx).localeCompare(b.id + cardIdx));
  })();

  const handleTypingCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem) return;
    const norm = (s: string) => s.trim().toLowerCase();
    const ok =
      norm(typingInput) === norm(currentItem.hiragana) ||
      norm(typingInput) === norm(currentItem.kanji) ||
      norm(typingInput) === norm(currentItem.romaji);
    setQuizFeedback({ correct: ok, expected: `${currentItem.kanji} (${currentItem.hiragana} / ${currentItem.romaji})` });
    if (isAuthenticated) {
      void learningApi.reviewWordSRS(currentItem.id, ok ? 4 : 1);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">Kho từ vựng chuẩn hóa N5 – N1</p>
          <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
            Học Từ vựng Thông minh ({total} từ)
          </h1>
          <p className="text-sm text-hust-text-secondary mt-1">
            Hỗ trợ 5 chế độ học, phát âm chuẩn Nhật, lưu yêu thích, ghi chú cá nhân và đồng bộ SRS SM-2.
          </p>
        </div>

        {/* 5 Study Mode Switcher */}
        <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-hust-border overflow-x-auto">
          {[
            { id: 'list' as const, label: 'Danh sách' },
            { id: 'flashcard' as const, label: 'Flashcard 3D' },
            { id: 'jp_vi' as const, label: 'Nhật → Việt' },
            { id: 'vi_jp' as const, label: 'Việt → Nhật' },
            { id: 'typing' as const, label: 'Gõ Kana' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                setFlipped(false);
                setQuizFeedback(null);
                setTypingInput('');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                mode === m.id ? 'bg-hust-primary text-white' : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-hust-border p-4 space-y-3 shadow-xs">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-hust-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo Kanji, Hiragana, Romaji hoặc nghĩa tiếng Việt..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm focus:outline-none focus:border-hust-primary focus:bg-white"
            />
          </div>
          <div className="flex items-center gap-1 overflow-x-auto">
            {LEVELS.map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => {
                  setLevel(lv);
                  setPage(1);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  level === lv
                    ? 'bg-hust-primary text-white'
                    : 'bg-hust-bg-secondary text-hust-text-secondary hover:text-hust-text-primary'
                }`}
              >
                {lv === 'ALL' ? 'Tất cả cấp' : lv}
              </button>
            ))}
          </div>
        </div>

        {isAuthenticated && (
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            {STATUS_FILTERS.map((sf) => (
              <button
                key={sf.key}
                type="button"
                onClick={() => {
                  setStatus(sf.key);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                  status === sf.key
                    ? 'bg-hust-soft-red border-hust-primary text-hust-primary'
                    : 'bg-white border-hust-border text-hust-text-secondary hover:bg-hust-bg-secondary'
                }`}
              >
                {sf.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main View by Mode */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-white border border-hust-border animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-hust-border p-10 text-center">
          <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="font-bold text-hust-text-primary">Không có từ vựng khớp bộ lọc</p>
        </div>
      ) : mode === 'list' ? (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((v) => (
              <div key={v.id} className="bg-white rounded-2xl border border-hust-border p-4 shadow-xs flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="px-2 py-0.5 rounded bg-hust-soft-red text-hust-primary text-[10px] font-extrabold">
                          {v.level_code || 'N5'}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-hust-bg-secondary text-hust-text-secondary text-[10px] font-bold">
                          {v.part_of_speech}
                        </span>
                        {v.srs_status && v.srs_status !== 'new' && (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                            {v.srs_status}
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-extrabold text-hust-text-primary">{v.kanji}</h3>
                      <p className="text-xs font-semibold text-hust-primary">
                        {v.hiragana}
                        {settings.showRomaji && v.romaji ? ` • ${v.romaji}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <AudioSpeakerButton text={v.hiragana || v.kanji} size="sm" />
                      <button
                        type="button"
                        onClick={() => void handleToggleFavorite(v)}
                        className={`p-1.5 rounded-full transition-colors ${
                          v.is_favorite === 1
                            ? 'text-amber-500 bg-amber-50'
                            : 'text-gray-400 hover:bg-hust-bg-secondary'
                        }`}
                        title="Yêu thích"
                      >
                        <Star className={`w-4 h-4 ${v.is_favorite === 1 ? 'fill-amber-400' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-bold text-hust-text-primary mt-2">{v.vietnamese_meaning}</p>
                  {(v.notes || v.collocations) && (
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {v.notes && (
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-[10px] font-bold">
                          {v.notes}
                        </span>
                      )}
                      {v.collocations && (
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold">
                          {v.collocations}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-2.5 p-2.5 rounded-xl bg-hust-bg-secondary text-xs space-y-0.5">
                    <p className="font-semibold text-hust-text-primary">{v.example_japanese}</p>
                    <p className="text-hust-text-secondary">{v.example_vietnamese}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-hust-border">
                  {editingNoteId === v.id ? (
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Mẹo ghi nhớ cá nhân..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-hust-border text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSaveNote(v.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-hust-primary text-white text-xs font-bold"
                      >
                        Lưu
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(v.id);
                          setNoteDraft(v.personal_note || '');
                        }}
                        className="text-hust-text-secondary hover:text-hust-primary inline-flex items-center gap-1 truncate"
                      >
                        <StickyNote className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{v.personal_note || 'Thêm ghi chú cá nhân'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSrsRate(v, 4)}
                        className="text-hust-primary font-bold hover:underline shrink-0 inline-flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" /> Đánh dấu đã học
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3.5 py-2 rounded-xl bg-white border border-hust-border text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Trang trước
              </button>
              <span className="text-xs font-bold text-hust-text-secondary">
                Trang {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3.5 py-2 rounded-xl bg-white border border-hust-border text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1"
              >
                Trang sau <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      ) : mode === 'flashcard' && currentItem ? (
        <div className="max-w-lg mx-auto space-y-4">
          <div className="flex items-center justify-between text-xs text-hust-text-secondary">
            <span>
              Thẻ {cardIdx + 1} / {items.length}
            </span>
            <span className="font-bold text-hust-primary">{currentItem.level_code}</span>
          </div>

          <div
            onClick={() => setFlipped((f) => !f)}
            className="cursor-pointer bg-white rounded-3xl border-2 border-hust-border hover:border-hust-primary p-8 min-h-[280px] flex flex-col items-center justify-center text-center shadow-sm transition-all"
          >
            {!flipped ? (
              <>
                <p className="text-xs font-bold uppercase text-hust-text-secondary mb-3">Chạm để lật thẻ</p>
                <p className="text-5xl font-extrabold text-hust-text-primary">{currentItem.kanji}</p>
                <p className="text-lg font-bold text-hust-primary mt-3">{currentItem.hiragana}</p>
                {settings.showRomaji && (
                  <p className="text-xs text-hust-text-secondary mt-1">{currentItem.romaji}</p>
                )}
                <div className="mt-4">
                  <AudioSpeakerButton text={currentItem.hiragana} label="Nghe phát âm" />
                </div>
              </>
            ) : (
              <>
                <span className="px-2.5 py-0.5 rounded-full bg-hust-soft-red text-hust-primary text-xs font-bold mb-2">
                  {currentItem.part_of_speech}
                </span>
                <p className="text-2xl font-extrabold text-hust-text-primary">{currentItem.vietnamese_meaning}</p>
                <div className="mt-4 p-3.5 rounded-2xl bg-hust-bg-secondary text-xs w-full">
                  <p className="font-bold text-hust-text-primary">{currentItem.example_japanese}</p>
                  <p className="text-hust-text-secondary mt-1">{currentItem.example_vietnamese}</p>
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[
              { rating: 1, label: 'Quên', cls: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' },
              { rating: 3, label: 'Khó', cls: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100' },
              { rating: 4, label: 'Tốt', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
              { rating: 5, label: 'Rất dễ', cls: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100' },
            ].map((b) => (
              <button
                key={b.rating}
                type="button"
                onClick={() => void handleSrsRate(currentItem, b.rating)}
                className={`py-2.5 rounded-xl border text-xs font-extrabold transition-colors ${b.cls}`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      ) : (mode === 'jp_vi' || mode === 'vi_jp') && currentItem ? (
        <div className="max-w-xl mx-auto bg-white rounded-3xl border border-hust-border p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between text-xs text-hust-text-secondary">
            <span>
              Câu {cardIdx + 1} / {items.length}
            </span>
            <span className="font-bold text-hust-primary">{mode === 'jp_vi' ? 'Nhật → Việt' : 'Việt → Nhật'}</span>
          </div>

          <div className="text-center py-4">
            <p className="text-3xl font-extrabold text-hust-text-primary">
              {mode === 'jp_vi' ? currentItem.kanji : currentItem.vietnamese_meaning}
            </p>
            {mode === 'jp_vi' && (
              <div className="mt-2 flex items-center justify-center gap-2">
                <span className="text-sm font-bold text-hust-primary">{currentItem.hiragana}</span>
                <AudioSpeakerButton text={currentItem.hiragana} size="sm" />
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            {quizOptions.map((opt) => {
              const label = mode === 'jp_vi' ? opt.vietnamese_meaning : `${opt.kanji}（${opt.hiragana}）`;
              const isRight = opt.id === currentItem.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(quizFeedback)}
                  onClick={() => {
                    setQuizFeedback({
                      correct: isRight,
                      expected:
                        mode === 'jp_vi'
                          ? currentItem.vietnamese_meaning
                          : `${currentItem.kanji}（${currentItem.hiragana}）`,
                    });
                    if (isAuthenticated) {
                      void learningApi.reviewWordSRS(currentItem.id, isRight ? 4 : 1);
                    }
                  }}
                  className={`p-3.5 rounded-xl border text-sm font-bold transition-all text-left ${
                    quizFeedback && isRight
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : 'bg-white border-hust-border hover:border-hust-primary'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {quizFeedback && (
            <div className="flex items-center justify-between gap-3 pt-2">
              <span
                className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                  quizFeedback.correct ? 'text-emerald-700' : 'text-hust-error'
                }`}
              >
                {quizFeedback.correct ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {quizFeedback.correct ? 'Chính xác!' : `Đáp án đúng: ${quizFeedback.expected}`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuizFeedback(null);
                  setCardIdx((i) => (i + 1) % items.length);
                }}
                className="px-4 py-2 rounded-xl bg-hust-primary text-white text-xs font-bold"
              >
                Câu tiếp theo →
              </button>
            </div>
          )}
        </div>
      ) : mode === 'typing' && currentItem ? (
        <div className="max-w-lg mx-auto bg-white rounded-3xl border border-hust-border p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between text-xs text-hust-text-secondary">
            <span>
              Từ {cardIdx + 1} / {items.length}
            </span>
            <AudioSpeakerButton text={currentItem.hiragana} size="sm" label="Nghe gợi ý" />
          </div>
          <div className="text-center py-3">
            <p className="text-xs text-hust-text-secondary">Gõ Hiragana hoặc Romaji cho từ:</p>
            <p className="text-2xl font-extrabold text-hust-text-primary mt-1">{currentItem.vietnamese_meaning}</p>
            <p className="text-base font-bold text-hust-primary mt-1">{currentItem.kanji}</p>
          </div>
          <form onSubmit={handleTypingCheck} className="space-y-3">
            <input
              type="text"
              value={typingInput}
              onChange={(e) => setTypingInput(e.target.value)}
              placeholder="Nhập Hiragana (vd: がくせい) hoặc Romaji..."
              className="w-full px-4 py-3 rounded-xl border border-hust-border text-sm focus:outline-none focus:border-hust-primary"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-hust-primary text-white text-sm font-bold"
              >
                Kiểm tra
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypingInput('');
                  setQuizFeedback(null);
                  setCardIdx((i) => (i + 1) % items.length);
                }}
                className="px-4 py-2.5 rounded-xl border border-hust-border text-sm font-bold inline-flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" /> Tiếp
              </button>
            </div>
          </form>
          {quizFeedback && (
            <div
              className={`p-3 rounded-xl text-xs font-bold ${
                quizFeedback.correct ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
              }`}
            >
              {quizFeedback.correct ? 'Chính xác tuyệt đối!' : `Đáp án đúng: ${quizFeedback.expected}`}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
