import React, { useEffect, useState } from 'react';
import { BookOpen, Eye, EyeOff, PlusCircle, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { v2Api } from '../api/v2Api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';
import { PitchAccentBadge } from '../components/learning/PitchAccentBadge.tsx';

type Article = Awaited<ReturnType<typeof v2Api.getReaders>>['articles'][number];
type Token = Article['paragraphs'][number]['tokens'][number];

const LEVELS = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const;

export const GradedReaderPage: React.FC = () => {
  const { isAuthenticated, showToast } = useAuth();
  const [level, setLevel] = useState<string>('ALL');
  const [articles, setArticles] = useState<Article[]>([]);
  const [selected, setSelected] = useState<Article | null>(null);
  const [showFurigana, setShowFurigana] = useState(true);
  const [showVi, setShowVi] = useState(false);
  const [activeToken, setActiveToken] = useState<Token | null>(null);
  const [savingSrs, setSavingSrs] = useState(false);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const res = await v2Api.getReaders(level);
        setArticles(res.articles);
        setSelected(res.articles[0] || null);
        setActiveToken(null);
        setQuizPicked(null);
      } catch {
        setArticles([]);
      }
    })();
  }, [level]);

  const handleSaveToSrs = async (tok: Token) => {
    if (!isAuthenticated) {
      showToast('Vui lòng đăng nhập để lưu từ vào hàng đợi ôn SRS cá nhân!', 'info');
      return;
    }
    setSavingSrs(true);
    try {
      await v2Api.saveReaderWordSrs({
        word: tok.surface,
        reading: tok.reading,
        meaningVi: tok.meaningVi,
      });
      showToast(`Đã thêm 「${tok.surface}」 vào hàng đợi ôn tập SRS SM-2!`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể lưu từ SRS', 'error');
    } finally {
      setSavingSrs(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
            Graded Reader • Đọc Hiểu Thực Chiến N5 – N1
          </p>
          <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
            Đọc Báo & Truyện Ngắn — Tra Từ 1 Chạm → Lưu SRS
          </h1>
          <p className="text-sm text-hust-text-secondary mt-1">
            Chạm vào bất kỳ từ vựng nào có gạch chân để xem Hán Việt, Pitch Accent, nghe phát âm và thêm ngay vào SRS.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-hust-border overflow-x-auto">
          {LEVELS.map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setLevel(lv)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                level === lv ? 'bg-hust-primary text-white' : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
              }`}
            >
              {lv === 'ALL' ? 'Tất cả' : lv}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Article list */}
        <div className="lg:col-span-4 space-y-2.5">
          {articles.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => {
                setSelected(art);
                setActiveToken(null);
                setQuizPicked(null);
                setShowVi(false);
              }}
              className={`w-full text-left p-4 rounded-2xl border transition-all ${
                selected?.id === art.id
                  ? 'bg-hust-light-red border-hust-primary shadow-xs'
                  : 'bg-white border-hust-border hover:border-hust-primary'
              }`}
            >
              <div className="flex items-center justify-between text-[10px]">
                <span className="px-2 py-0.5 rounded bg-hust-primary text-white font-extrabold">{art.level}</span>
                <span className="font-bold text-hust-text-secondary">
                  {art.category} • ~{art.estimatedMinutes} phút
                </span>
              </div>
              <h3 className="text-base font-extrabold text-hust-text-primary mt-1.5">{art.titleJp}</h3>
              <p className="text-xs text-hust-text-secondary mt-0.5">{art.titleVi}</p>
            </button>
          ))}
        </div>

        {/* Active Reader */}
        <div className="lg:col-span-8 space-y-4">
          {selected && (
            <div className="bg-white rounded-2xl border border-hust-border p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-hust-border">
                <div>
                  <span className="px-2.5 py-0.5 rounded-lg bg-hust-soft-red text-hust-primary text-xs font-extrabold">
                    {selected.level} • {selected.category}
                  </span>
                  <h2 className="text-xl font-extrabold text-hust-text-primary mt-1.5">{selected.titleJp}</h2>
                  <p className="text-xs text-hust-text-secondary mt-0.5">{selected.titleVi}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <AudioSpeakerButton
                    text={selected.paragraphs.map((p) => p.tokens.map((t) => t.surface).join('')).join('。')}
                    label="Nghe cả bài"
                  />
                  <button
                    type="button"
                    onClick={() => setShowFurigana((f) => !f)}
                    className="px-3 py-1.5 rounded-xl border border-hust-border text-xs font-bold text-hust-text-secondary hover:border-hust-primary"
                  >
                    {showFurigana ? 'Ẩn Furigana' : 'Hiện Furigana'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowVi((v) => !v)}
                    className="px-3 py-1.5 rounded-xl border border-hust-border text-xs font-bold text-hust-primary inline-flex items-center gap-1"
                  >
                    {showVi ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showVi ? 'Ẩn dịch Việt' : 'Dịch Việt'}
                  </button>
                </div>
              </div>

              {/* 1-Tap Dictionary Popover Banner */}
              {activeToken ? (
                <div className="p-4 rounded-2xl bg-hust-light-red border border-red-200 flex flex-wrap items-center justify-between gap-3 animate-fade-in">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xl font-black text-hust-primary">{activeToken.surface}</span>
                      {activeToken.reading && (
                        <span className="text-sm font-bold text-hust-text-primary">({activeToken.reading})</span>
                      )}
                      {activeToken.hanViet && (
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                          Hán Việt: {activeToken.hanViet}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-hust-text-primary">{activeToken.meaningVi}</p>
                    {activeToken.reading && <PitchAccentBadge reading={activeToken.reading} compact />}
                  </div>
                  <div className="flex items-center gap-2">
                    <AudioSpeakerButton text={activeToken.reading || activeToken.surface} />
                    <button
                      type="button"
                      disabled={savingSrs}
                      onClick={() => void handleSaveToSrs(activeToken)}
                      className="px-3.5 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      <PlusCircle className="w-4 h-4" /> Thêm vào SRS
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-hust-bg-secondary text-xs text-hust-text-secondary flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-hust-primary shrink-0" />
                  Chạm vào bất kỳ từ gạch chân nét đứt nào trong đoạn văn bên dưới để tra nghĩa & lưu vào SRS 1 chạm!
                </div>
              )}

              {/* Interactive Ruby Paragraphs */}
              <div className="space-y-5">
                {selected.paragraphs.map((para, pIdx) => (
                  <div key={pIdx} className="space-y-2">
                    <p className="text-lg sm:text-xl leading-[2.4] font-medium text-hust-text-primary">
                      {para.tokens.map((tok, tIdx) => {
                        const clickable = Boolean(tok.meaningVi);
                        const isSel = activeToken?.surface === tok.surface && clickable;
                        if (!clickable) {
                          return <span key={tIdx}>{tok.surface}</span>;
                        }
                        return (
                          <button
                            key={tIdx}
                            type="button"
                            onClick={() => setActiveToken(tok)}
                            className={`inline-block mx-0.5 px-0.5 rounded transition-colors border-b-2 border-dashed ${
                              isSel
                                ? 'bg-hust-primary text-white border-hust-primary'
                                : 'border-red-300 hover:bg-hust-soft-red hover:text-hust-primary'
                            }`}
                          >
                            {showFurigana && tok.reading && tok.reading !== tok.surface ? (
                              <ruby>
                                {tok.surface}
                                <rt className={`text-[10px] font-bold ${isSel ? 'text-red-100' : 'text-hust-primary'}`}>
                                  {tok.reading}
                                </rt>
                              </ruby>
                            ) : (
                              tok.surface
                            )}
                          </button>
                        );
                      })}
                    </p>
                    {showVi && (
                      <p className="text-xs text-hust-text-secondary bg-hust-bg-secondary p-3 rounded-xl border-l-4 border-hust-primary">
                        {para.translationVi}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Comprehension Check */}
              <div className="pt-4 border-t border-hust-border space-y-2.5">
                <p className="text-xs font-extrabold uppercase text-hust-primary flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" /> Câu hỏi đọc hiểu nhanh
                </p>
                <p className="text-sm font-bold text-hust-text-primary">{selected.comprehensionQuiz.question}</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {selected.comprehensionQuiz.options.map((opt, oi) => {
                    const isRight = oi === selected.comprehensionQuiz.correctIndex;
                    let cls = 'bg-white border-hust-border hover:border-hust-primary';
                    if (quizPicked !== null && isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-bold';
                    else if (quizPicked !== null && quizPicked === oi && !isRight) cls = 'bg-red-50 border-red-500 text-red-700 font-bold';
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizPicked(oi)}
                        className={`p-3 rounded-xl border text-xs text-left ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizPicked !== null && (
                  <p
                    className={`text-xs font-bold flex items-center gap-1.5 ${
                      quizPicked === selected.comprehensionQuiz.correctIndex ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {quizPicked === selected.comprehensionQuiz.correctIndex ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    {selected.comprehensionQuiz.explanationVi}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
