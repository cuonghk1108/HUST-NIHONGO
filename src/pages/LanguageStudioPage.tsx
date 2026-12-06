import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ScanSearch,
  Camera,
  BookMarked,
  Headphones,
  Sparkles,
  Play,
  Pause,
  SkipForward,
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { v2Api, type ParsedToken } from '../api/v2Api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';
import { PitchAccentBadge } from '../components/learning/PitchAccentBadge.tsx';

type StudioTab = 'xray' | 'ocr' | 'journal' | 'podcast';

const ROLE_COLORS: Record<ParsedToken['role'], string> = {
  particle: 'bg-red-100 border-red-300 text-red-900',
  grammar: 'bg-purple-100 border-purple-300 text-purple-900',
  verb: 'bg-emerald-100 border-emerald-300 text-emerald-900',
  noun: 'bg-blue-100 border-blue-300 text-blue-900',
  adjective: 'bg-amber-100 border-amber-300 text-amber-900',
  punctuation: 'bg-gray-100 border-gray-200 text-gray-500',
  other: 'bg-gray-100 border-gray-300 text-gray-800',
};

export const LanguageStudioPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { isAuthenticated, showToast, refreshUser } = useAuth();
  const initTab = searchParams.get('tab');
  const [tab, setTab] = useState<StudioTab>(
    initTab === 'ocr' || initTab === 'journal' || initTab === 'podcast' ? initTab : 'xray'
  );

  // 1. Sentence X-Ray
  const [sentenceInput, setSentenceInput] = useState('私は毎日図書館で友達と日本語を勉強しています。');
  const [xrayResult, setXrayResult] = useState<Awaited<ReturnType<typeof v2Api.parseSentence>>['analysis'] | null>(null);
  const [selectedToken, setSelectedToken] = useState<ParsedToken | null>(null);

  // 2. OCR Image/Text -> SRS
  const [ocrText, setOcrText] = useState('図書館で日本語の新聞を読んで、新しい単語を勉強しました。');
  const [ocrPreviewUrl, setOcrPreviewUrl] = useState<string | null>(null);
  const [ocrBase64, setOcrBase64] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<Awaited<ReturnType<typeof v2Api.ocrExtract>> | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);

  // 3. Daily 3-Sentence Journal
  const [journalData, setJournalData] = useState<Awaited<ReturnType<typeof v2Api.getJournal>> | null>(null);
  const [journalTopic, setJournalTopic] = useState('Hôm nay bạn đã học hoặc làm những việc gì?');
  const [journalContent, setJournalContent] = useState('');
  const [journalLevel, setJournalLevel] = useState<'N5' | 'N4' | 'N3' | 'N2' | 'N1'>('N5');
  const [journalLatest, setJournalLatest] = useState<Awaited<ReturnType<typeof v2Api.submitJournal>>['entry'] | null>(null);
  const [journalSaving, setJournalSaving] = useState(false);

  // 4. Commute Hands-Free Podcast
  const [podcastLevel, setPodcastLevel] = useState('N5');
  const [tracks, setTracks] = useState<Awaited<ReturnType<typeof v2Api.getPodcastPlaylist>>['tracks']>([]);
  const [trackIdx, setTrackIdx] = useState(0);
  const [podcastPlaying, setPodcastPlaying] = useState(false);
  const podcastStopRef = useRef(false);

  const runXray = async (s?: string) => {
    const target = (s ?? sentenceInput).trim();
    if (!target) return;
    try {
      const res = await v2Api.parseSentence(target);
      setXrayResult(res.analysis);
      setSelectedToken(res.analysis.tokens.find((t) => t.role !== 'punctuation') || null);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    void runXray();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tab === 'journal' && isAuthenticated) {
      void v2Api.getJournal().then((r) => {
        setJournalData(r);
        if (r.dailyTopics[0]) setJournalTopic(r.dailyTopics[0]);
      }).catch(() => {});
    }
    if (tab === 'podcast') {
      void v2Api.getPodcastPlaylist(podcastLevel).then((r) => {
        setTracks(r.tracks);
        setTrackIdx(0);
      }).catch(() => {});
    }
  }, [tab, isAuthenticated, podcastLevel]);

  // Hands-free Commute Audio loop: JP slow -> VI meaning -> JP normal -> auto-next
  const playTrackCycle = (idx: number) => {
    if (!('speechSynthesis' in window) || !tracks[idx]) return;
    const t = tracks[idx];
    window.speechSynthesis.cancel();
    const u1 = new SpeechSynthesisUtterance(t.reading || t.jp);
    u1.lang = 'ja-JP';
    u1.rate = 0.78;
    const u2 = new SpeechSynthesisUtterance(t.meaningVi);
    u2.lang = 'vi-VN';
    u2.rate = 1.0;
    const u3 = new SpeechSynthesisUtterance(t.exampleJp || t.reading || t.jp);
    u3.lang = 'ja-JP';
    u3.rate = 1.0;
    u3.onend = () => {
      if (podcastStopRef.current) return;
      const next = (idx + 1) % tracks.length;
      setTrackIdx(next);
      playTrackCycle(next);
    };
    window.speechSynthesis.speak(u1);
    window.speechSynthesis.speak(u2);
    window.speechSynthesis.speak(u3);
  };

  const togglePodcast = () => {
    if (podcastPlaying) {
      podcastStopRef.current = true;
      window.speechSynthesis?.cancel();
      setPodcastPlaying(false);
    } else {
      podcastStopRef.current = false;
      setPodcastPlaying(true);
      playTrackCycle(trackIdx);
    }
  };

  useEffect(() => {
    return () => {
      podcastStopRef.current = true;
      window.speechSynthesis?.cancel();
    };
  }, []);

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setOcrPreviewUrl(dataUrl);
      setOcrBase64(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleRunOcr = async () => {
    setOcrLoading(true);
    try {
      const res = await v2Api.ocrExtract({
        text: ocrText.trim() || undefined,
        imageBase64: ocrBase64 || undefined,
      });
      setOcrResult(res);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi quét tách từ vựng', 'error');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleSaveWord = async (word: string, reading: string, meaningVi: string) => {
    if (!isAuthenticated) {
      showToast('Đăng nhập để lưu từ vào SRS!', 'info');
      return;
    }
    try {
      await v2Api.saveReaderWordSrs({ word, reading, meaningVi });
      showToast(`Đã thêm 「${word}」 vào hàng đợi SRS!`, 'success');
    } catch {
      // ignore
    }
  };

  const handleSubmitJournal = async () => {
    if (!isAuthenticated) {
      showToast('Đăng nhập để lưu nhật ký và nhận +15 XP!', 'info');
      return;
    }
    if (!journalContent.trim()) return;
    setJournalSaving(true);
    try {
      const res = await v2Api.submitJournal({
        topicVi: journalTopic,
        contentJp: journalContent,
        levelCode: journalLevel,
      });
      setJournalLatest(res.entry);
      setJournalContent('');
      showToast(`AI đã chấm & sửa xong nhật ký (+${res.entry.xpAwarded} XP)!`, 'success');
      void refreshUser();
      const updated = await v2Api.getJournal();
      setJournalData(updated);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể nộp nhật ký', 'error');
    } finally {
      setJournalSaving(false);
    }
  };

  const curTrack = tracks[trackIdx];

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
          HUST Nihongo Language Studio
        </p>
        <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
          Phân Tích Câu X-Ray • Quét Ảnh OCR • Nhật Ký AI • Podcast Rảnh Tay
        </h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Bộ 4 công cụ thực chiến giúp mổ xẻ câu tiếng Nhật dài, quét tài liệu vào SRS, luyện viết hằng ngày và nghe thụ động mọi lúc.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-hust-border overflow-x-auto">
        {[
          { id: 'xray' as const, label: 'Phân tích Câu X-Ray', icon: <ScanSearch className="w-4 h-4" /> },
          { id: 'ocr' as const, label: 'Quét Ảnh / Tài liệu → SRS', icon: <Camera className="w-4 h-4" /> },
          { id: 'journal' as const, label: 'Nhật ký 3 Câu AI', icon: <BookMarked className="w-4 h-4" /> },
          { id: 'podcast' as const, label: 'Nghe Rảnh Tay Podcast', icon: <Headphones className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap ${
              tab === t.id ? 'bg-hust-primary text-white shadow-xs' : 'text-hust-text-secondary hover:bg-hust-bg-secondary'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SENTENCE X-RAY */}
      {tab === 'xray' && (
        <div className="bg-white rounded-2xl border border-hust-border p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase text-hust-primary">
              Dán câu tiếng Nhật bất kỳ để tách cụm & giải thích từng trợ từ:
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={sentenceInput}
                onChange={(e) => setSentenceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void runXray();
                }}
                className="flex-1 px-4 py-3 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm font-bold focus:outline-none focus:border-hust-primary focus:bg-white"
              />
              <button
                type="button"
                onClick={() => void runXray()}
                className="px-5 py-3 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" /> Phân tích X-Ray
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {[
                '私は毎日図書館で友達と日本語を勉強しています。',
                '明日東京へ行くので、新幹線の切符を買わなければなりません。',
                'アンケートの結果に基づいて、新しい機能を追加しました。',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setSentenceInput(sample);
                    void runXray(sample);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-hust-bg-secondary hover:bg-hust-soft-red text-hust-text-secondary hover:text-hust-primary font-semibold"
                >
                  Thử: {sample.slice(0, 24)}...
                </button>
              ))}
            </div>
          </div>

          {xrayResult && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-hust-text-secondary">
                <span>{xrayResult.summaryVi}</span>
                <AudioSpeakerButton text={xrayResult.sentence} label="Nghe cả câu" />
              </div>

              {/* Color-coded tokens */}
              <div className="p-4 rounded-2xl bg-hust-bg-secondary flex flex-wrap gap-2">
                {xrayResult.tokens.map((tok, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedToken(tok)}
                    className={`px-3 py-2 rounded-xl border text-left transition-all ${ROLE_COLORS[tok.role]} ${
                      selectedToken === tok ? 'ring-2 ring-hust-primary scale-105' : ''
                    }`}
                  >
                    <p className="text-base font-extrabold leading-tight">{tok.surface}</p>
                    <p className="text-[10px] font-bold opacity-80">{tok.roleVi}</p>
                  </button>
                ))}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-900">Danh từ</span>
                <span className="px-2 py-0.5 rounded bg-red-100 text-red-900">Trợ từ</span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">Động từ</span>
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900">Tính từ</span>
                <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-900">Ngữ pháp / Đuôi chia</span>
              </div>

              {/* Selected Token Inspector */}
              {selectedToken && (
                <div className="p-4 rounded-2xl bg-hust-light-red/60 border border-red-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xl font-black text-hust-primary">{selectedToken.surface}</span>
                      <span className="font-bold text-hust-text-primary">({selectedToken.reading})</span>
                      <span className="px-2 py-0.5 rounded bg-white border border-red-200 font-extrabold text-hust-primary">
                        {selectedToken.roleVi}
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-hust-text-primary">{selectedToken.meaningVi}</p>
                    <p className="text-hust-text-secondary">{selectedToken.explanationVi}</p>
                    {selectedToken.pitch && <PitchAccentBadge pitch={selectedToken.pitch} compact />}
                  </div>
                  {selectedToken.role !== 'punctuation' && (
                    <button
                      type="button"
                      onClick={() => void handleSaveWord(selectedToken.surface, selectedToken.reading, selectedToken.meaningVi)}
                      className="px-3.5 py-2 rounded-xl bg-hust-primary text-white text-xs font-extrabold inline-flex items-center gap-1"
                    >
                      <PlusCircle className="w-3.5 h-3.5" /> Lưu SRS
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AI OCR IMAGE / TEXT -> SRS SCANNER */}
      {tab === 'ocr' && (
        <div className="bg-white rounded-2xl border border-hust-border p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-extrabold uppercase text-hust-primary">
                1. Chọn ảnh tài liệu / biển báo tiếng Nhật (tùy chọn):
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImagePick}
                className="block w-full text-xs text-hust-text-secondary file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-hust-soft-red file:text-hust-primary file:font-extrabold"
              />
              {ocrPreviewUrl && (
                <img src={ocrPreviewUrl} alt="Ảnh quét tiếng Nhật" className="max-h-44 rounded-xl border border-hust-border object-contain" />
              )}
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-extrabold uppercase text-hust-primary">
                2. Hoặc dán đoạn văn tiếng Nhật để tách Từ vựng & Kanji tự động:
              </label>
              <textarea
                rows={4}
                value={ocrText}
                onChange={(e) => setOcrText(e.target.value)}
                placeholder="Dán đoạn tiếng Nhật từ sách, báo, slide..."
                className="w-full p-3 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm focus:outline-none focus:border-hust-primary focus:bg-white"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={ocrLoading}
            onClick={() => void handleRunOcr()}
            className="px-5 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <Camera className="w-4 h-4" />
            {ocrLoading ? 'Đang quét & đối chiếu 5.607 từ điển...' : 'Quét tách Từ vựng & Kanji → Lưu SRS'}
          </button>

          {ocrResult && (
            <div className="space-y-4 pt-3 border-t border-hust-border">
              <p className="text-xs font-bold text-hust-text-secondary">{ocrResult.noteVi}</p>
              {ocrResult.matchedVocab.length > 0 && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {ocrResult.matchedVocab.map((v) => (
                    <div key={v.id} className="p-3 rounded-xl bg-hust-bg-secondary border border-hust-border flex items-start justify-between gap-2">
                      <div className="text-xs space-y-0.5">
                        <span className="px-1.5 py-0.5 rounded bg-hust-primary text-white text-[9px] font-extrabold">
                          {v.levelCode}
                        </span>
                        <p className="text-base font-extrabold text-hust-text-primary">{v.kanji}</p>
                        <p className="text-hust-primary font-bold">{v.hiragana}</p>
                        <p className="text-hust-text-secondary">{v.meaningVi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleSaveWord(v.kanji, v.hiragana, v.meaningVi)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-hust-border hover:border-hust-primary text-[11px] font-extrabold text-hust-primary shrink-0"
                      >
                        + SRS
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {ocrResult.matchedKanji.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold uppercase text-hust-text-secondary">Chữ Kanji phát hiện được:</p>
                  <div className="flex flex-wrap gap-2">
                    {ocrResult.matchedKanji.map((k) => (
                      <div key={k.id} className="px-3 py-2 rounded-xl bg-hust-light-red border border-red-200 text-xs">
                        <strong className="text-lg text-hust-primary mr-1.5">{k.kanji}</strong>
                        <span className="font-extrabold">{k.han_viet}</span> — {k.meaning_vi}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DAILY 3-SENTENCE JAPANESE JOURNAL */}
      {tab === 'journal' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-hust-border p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-hust-text-primary">Viết Nhật ký 3 Câu Tiếng Nhật Hôm Nay</h2>
              <select
                value={journalLevel}
                onChange={(e) => setJournalLevel(e.target.value as 'N5' | 'N4' | 'N3' | 'N2' | 'N1')}
                className="px-3 py-1.5 rounded-xl border border-hust-border text-xs font-extrabold"
              >
                {(['N5', 'N4', 'N3', 'N2', 'N1'] as const).map((lv) => (
                  <option key={lv} value={lv}>{lv}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(journalData?.dailyTopics || ['Hôm nay bạn đã học hoặc làm những việc gì?']).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setJournalTopic(t)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold text-left border ${
                    journalTopic === t ? 'bg-hust-soft-red border-hust-primary text-hust-primary' : 'bg-hust-bg-secondary border-transparent text-hust-text-secondary'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <textarea
              rows={5}
              value={journalContent}
              onChange={(e) => setJournalContent(e.target.value)}
              placeholder="Ví dụ: 今日は六時に起きました。午後、図書館で日本語を勉強しました。とても楽しかったです。"
              className="w-full p-3.5 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm font-semibold focus:outline-none focus:border-hust-primary focus:bg-white"
            />

            <button
              type="button"
              disabled={journalSaving || !journalContent.trim()}
              onClick={() => void handleSubmitJournal()}
              className="px-5 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold disabled:opacity-45"
            >
              {journalSaving ? 'AI đang chấm & sửa...' : 'Nộp Nhật ký & AI Sửa lỗi (+15 XP)'}
            </button>

            {journalLatest && (
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-emerald-800 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Điểm tự nhiên: {journalLatest.aiScore}/100
                  </span>
                  <AudioSpeakerButton text={journalLatest.correctedJp} size="sm" />
                </div>
                <p className="text-hust-text-primary">{journalLatest.feedbackVi}</p>
                {journalLatest.errors.length > 0 && (
                  <ul className="space-y-1 text-amber-900">
                    {journalLatest.errors.map((e, i) => (
                      <li key={i} className="flex items-start gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                        <span><strong>{e.titleVi}:</strong> {e.tipVi}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="p-2.5 rounded-xl bg-white border border-emerald-200">
                  <span className="text-[10px] font-extrabold uppercase text-hust-primary">Phiên bản chuẩn tự nhiên:</span>
                  <p className="text-sm font-bold text-hust-text-primary mt-0.5">{journalLatest.correctedJp}</p>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-hust-border p-5 space-y-3 shadow-xs max-h-[540px] overflow-y-auto">
            <h3 className="text-sm font-extrabold text-hust-text-primary">Lịch sử Nhật ký đã viết</h3>
            {!isAuthenticated ? (
              <p className="text-xs text-hust-text-secondary">Đăng nhập để lưu lịch sử nhật ký theo tháng.</p>
            ) : (journalData?.entries || []).length === 0 ? (
              <p className="text-xs text-hust-text-secondary">Chưa có bài nhật ký nào. Hãy viết 3 câu đầu tiên ngay hôm nay!</p>
            ) : (
              (journalData?.entries || []).map((en) => (
                <div key={en.id} className="p-3.5 rounded-xl bg-hust-bg-secondary text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-hust-primary">{en.local_date} • {en.level_code}</span>
                    <span className="font-extrabold text-emerald-700">{en.ai_score}/100</span>
                  </div>
                  <p className="font-bold text-hust-text-primary">{en.corrected_jp}</p>
                  <p className="text-hust-text-secondary">{en.feedback_vi}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: COMMUTE HANDS-FREE AUDIO PODCAST MODE */}
      {tab === 'podcast' && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl border border-hust-border p-6 shadow-xs space-y-5 text-center">
          <div className="flex justify-center gap-1.5">
            {['N5', 'N4', 'N3', 'N2', 'N1'].map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => {
                  podcastStopRef.current = true;
                  window.speechSynthesis?.cancel();
                  setPodcastPlaying(false);
                  setPodcastLevel(lv);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                  podcastLevel === lv ? 'bg-hust-primary text-white' : 'bg-hust-bg-secondary text-hust-text-secondary'
                }`}
              >
                {lv}
              </button>
            ))}
          </div>

          {curTrack && (
            <div className="py-4 space-y-2">
              <span className="px-3 py-1 rounded-full bg-hust-soft-red text-hust-primary text-xs font-extrabold">
                Podcast Rảnh tay • Track {trackIdx + 1} / {tracks.length}
              </span>
              <p className="text-4xl font-black text-hust-text-primary mt-2">{curTrack.jp}</p>
              <p className="text-lg font-bold text-hust-primary">{curTrack.reading}</p>
              <div className="flex justify-center">
                <PitchAccentBadge pitch={curTrack.pitch} compact />
              </div>
              <p className="text-base font-extrabold text-hust-text-primary pt-1">{curTrack.meaningVi}</p>
              {curTrack.exampleJp && (
                <div className="p-3 rounded-2xl bg-hust-bg-secondary text-xs mt-3">
                  <p className="font-bold text-hust-text-primary">{curTrack.exampleJp}</p>
                  <p className="text-hust-text-secondary mt-0.5">{curTrack.exampleVi}</p>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={togglePodcast}
              className="px-8 py-4 rounded-2xl bg-hust-primary hover:bg-hust-primary-hover text-white text-sm font-extrabold inline-flex items-center gap-2 shadow-md"
            >
              {podcastPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              {podcastPlaying ? 'Tạm dừng Podcast' : 'Phát Liên Tục (Nhật chậm → Việt → Ví dụ)'}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = (trackIdx + 1) % Math.max(1, tracks.length);
                setTrackIdx(next);
                if (podcastPlaying) playTrackCycle(next);
              }}
              className="p-4 rounded-2xl bg-hust-bg-secondary hover:bg-hust-soft-red text-hust-text-primary"
              title="Chuyển từ tiếp theo"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
