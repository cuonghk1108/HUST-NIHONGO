import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, Search, BookOpen, Mic } from 'lucide-react';
import { learningApi } from '../../api/learningApi.ts';
import { KaiwaVideoPlayer } from './KaiwaVideoPlayer.tsx';
import { AudioSpeakerButton } from './AudioSpeakerButton.tsx';
import { AiSpeakingCoach } from '../speaking/AiSpeakingCoach.tsx';

type KaiwaVideoItem = Awaited<ReturnType<typeof learningApi.getKaiwaVideos>>['videos'][number];

export const KaiwaVideoGallery: React.FC<{ onEarnedXp?: () => void }> = ({ onEarnedXp }) => {
  const [videos, setVideos] = useState<KaiwaVideoItem[]>([]);
  const [selected, setSelected] = useState<KaiwaVideoItem | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [practiceIdx, setPracticeIdx] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await learningApi.getKaiwaVideos('N5');
        if (!active) return;
        setVideos(res.videos);
        setSelected(res.videos[0] || null);
      } catch {
        if (active) setVideos([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = videos.filter((v) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      v.title.toLowerCase().includes(q) ||
      v.topic.toLowerCase().includes(q) ||
      `bài ${v.unitNumber}`.includes(q) ||
      `unit ${v.unitNumber}`.includes(q)
    );
  });

  if (loading) {
    return <div className="h-72 rounded-2xl bg-white border border-hust-border animate-pulse" />;
  }

  return (
    <div className="grid lg:grid-cols-12 gap-5">
      {/* Left: 25 N5 Kaiwa Video Playlist */}
      <div className="lg:col-span-4 space-y-3">
        <div className="bg-white rounded-2xl border border-hust-border p-3 space-y-2.5 shadow-xs">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-extrabold uppercase text-hust-primary inline-flex items-center gap-1.5">
              <Film className="w-4 h-4" /> Trọn bộ {videos.length} Video Kaiwa N5
            </span>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-hust-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm Bài 1–25 hoặc chủ đề..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-hust-bg-secondary border border-hust-border text-xs focus:outline-none focus:border-hust-primary focus:bg-white"
            />
          </div>
        </div>

        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
          {filtered.map((v) => {
            const isSel = selected?.id === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setSelected(v);
                  setPracticeIdx(null);
                }}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                  isSel
                    ? 'bg-hust-light-red border-hust-primary shadow-xs'
                    : 'bg-white border-hust-border hover:border-hust-primary'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-hust-primary text-white text-[10px] font-extrabold">
                    N5 • Bài {v.unitNumber}
                  </span>
                  <span className="text-[10px] font-bold text-hust-text-secondary">
                    MP4 • {v.fileSizeMb} MB
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-hust-text-primary mt-1.5">{v.topic}</h3>
                <p className="text-xs text-hust-text-secondary mt-0.5 line-clamp-1">{v.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Active Video Theater + Transcript + Inline AI Speaking Practice */}
      <div className="lg:col-span-8 space-y-4">
        {selected && (
          <>
            <KaiwaVideoPlayer
              videoUrl={selected.videoUrl}
              title={selected.title}
              subtitle={selected.description}
              badgeText={`VIDEO KAIWA N5 • BÀI ${selected.unitNumber}/25`}
              dialogue={selected.dialogue}
              onPracticeCue={(idx) => setPracticeIdx(idx)}
            />

            <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-hust-text-primary">
                    Lời thoại tham khảo & Luyện nói AI — Bài {selected.unitNumber}
                  </h4>
                  <p className="text-xs text-hust-text-secondary">
                    Xem video rồi bấm <strong>Luyện nói AI</strong> từng câu để kiểm tra phát âm và trợ từ ngay.
                  </p>
                </div>
                <Link
                  to={`/lessons/${selected.lessonId}`}
                  className="px-3.5 py-2 rounded-xl bg-hust-soft-red text-hust-primary hover:bg-hust-primary hover:text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Mở trọn bài học Unit {selected.unitNumber}
                </Link>
              </div>

              <div className="space-y-2.5">
                {selected.dialogue.map((line, idx) => {
                  const isOpen = practiceIdx === idx;
                  return (
                    <div key={idx} className="space-y-2">
                      <div
                        className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                          isOpen
                            ? 'bg-hust-light-red/50 border-hust-primary'
                            : 'bg-hust-bg-secondary border-transparent'
                        }`}
                      >
                        <div className="space-y-0.5 flex-1">
                          <span className="text-[10px] font-extrabold uppercase text-hust-primary">
                            Lượt {idx + 1} • {line.speaker}
                          </span>
                          <p className="text-sm font-bold text-hust-text-primary">{line.jp}</p>
                          <p className="text-xs text-hust-primary">{line.reading}</p>
                          <p className="text-xs text-hust-text-secondary">{line.vi}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <AudioSpeakerButton text={line.reading || line.jp} size="sm" />
                          <button
                            type="button"
                            onClick={() => setPracticeIdx(isOpen ? null : idx)}
                            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 ${
                              isOpen
                                ? 'bg-hust-primary text-white'
                                : 'bg-white border border-hust-border text-hust-primary hover:border-hust-primary'
                            }`}
                          >
                            <Mic className="w-3.5 h-3.5" /> {isOpen ? 'Ẩn AI' : 'Luyện nói AI'}
                          </button>
                        </div>
                      </div>
                      {isOpen && (
                        <AiSpeakingCoach
                          compact
                          targetJp={line.jp}
                          targetReading={line.reading}
                          meaningVi={line.vi}
                          level="N5"
                          context={selected.title}
                          onEvaluated={() => onEarnedXp?.()}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
