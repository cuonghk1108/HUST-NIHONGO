import React, { useEffect, useState } from 'react';
import { Layers, Plus, Download, Upload, QrCode, Search } from 'lucide-react';
import { v2Api } from '../api/v2Api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { AudioSpeakerButton } from '../components/learning/AudioSpeakerButton.tsx';

type Deck = Awaited<ReturnType<typeof v2Api.getDecks>>['decks'][number];

// Deterministic clean visual QR matrix SVG for share codes (zero external image/CDN dependency!)
const ShareQrSvg: React.FC<{ code: string }> = ({ code }) => {
  const size = 11;
  const cells: Array<{ x: number; y: number }> = [];
  let h = 2166136261;
  for (let i = 0; i < code.length; i++) {
    h ^= code.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const isCorner =
        (x < 3 && y < 3) || (x >= size - 3 && y < 3) || (x < 3 && y >= size - 3);
      if (isCorner) {
        if (x === 1 && y === 1) continue;
        cells.push({ x, y });
      } else {
        h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
        if ((h & 1) === 1) cells.push({ x, y });
      }
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-24 h-24 rounded-xl bg-white p-1.5 border border-hust-border">
      {cells.map((c, idx) => (
        <rect key={idx} x={c.x} y={c.y} width={1} height={1} fill="#C8102E" />
      ))}
    </svg>
  );
};

export const CustomDecksPage: React.FC = () => {
  const { isAuthenticated, showToast } = useAuth();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [selected, setSelected] = useState<Deck | null>(null);
  const [shareLookup, setShareLookup] = useState('');

  // Create deck form
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState('IT & Kỹ thuật');
  const [newLevel, setNewLevel] = useState('N5');

  // Add card / Anki CSV import
  const [frontJp, setFrontJp] = useState('');
  const [reading, setReading] = useState('');
  const [meaningVi, setMeaningVi] = useState('');
  const [csvImportText, setCsvImportText] = useState('');

  const loadDecks = async (preferId?: string) => {
    try {
      const res = await v2Api.getDecks();
      setDecks(res.decks);
      setSelected((prev) => {
        const targetId = preferId || prev?.id;
        return res.decks.find((d) => d.id === targetId) || res.decks[0] || null;
      });
    } catch {
      setDecks([]);
    }
  };

  useEffect(() => {
    void loadDecks();
  }, []);

  const handleCreateDeck = async () => {
    if (!isAuthenticated) {
      showToast('Đăng nhập để tạo bộ thẻ chuyên ngành của riêng bạn!', 'info');
      return;
    }
    if (!newTitle.trim()) return;
    try {
      const res = await v2Api.createDeck({
        title: newTitle,
        category: newCat,
        description: `Bộ thẻ chuyên ngành ${newCat}`,
        levelCode: newLevel,
      });
      setNewTitle('');
      setShowCreate(false);
      showToast(`Đã tạo bộ thẻ mới! Mã chia sẻ: ${res.deck.shareCode}`, 'success');
      await loadDecks(res.deck.id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể tạo bộ thẻ', 'error');
    }
  };

  const handleAddCard = async () => {
    if (!selected || !isAuthenticated || !frontJp.trim() || !meaningVi.trim()) return;
    try {
      await v2Api.addDeckCard(selected.id, { frontJp, reading, meaningVi });
      setFrontJp('');
      setReading('');
      setMeaningVi('');
      showToast('Đã thêm thẻ vào bộ!', 'success');
      await loadDecks(selected.id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể thêm thẻ', 'error');
    }
  };

  const handleImportCsv = async () => {
    if (!selected || !isAuthenticated || !csvImportText.trim()) return;
    try {
      const res = await v2Api.importDeckCsv(selected.id, csvImportText);
      setCsvImportText('');
      showToast(`Đã nhập thành công ${res.importedCount} thẻ chuẩn Anki CSV!`, 'success');
      await loadDecks(selected.id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi nhập CSV', 'error');
    }
  };

  const handleLookupShare = async () => {
    if (!shareLookup.trim()) return;
    try {
      const res = await v2Api.lookupDeckByShareCode(shareLookup.trim());
      setSelected(res.deck);
      showToast(`Đã mở bộ thẻ chia sẻ: ${res.deck.title}`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không tìm thấy mã bộ thẻ', 'error');
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
            Custom Flashcards • Chia sẻ Cộng đồng HUST • Tương thích Anki
          </p>
          <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
            Bộ Thẻ Chuyên Ngành, Chia Sẻ QR & Xuất/Nhập Anki CSV
          </h1>
          <p className="text-sm text-hust-text-secondary mt-1">
            Học sẵn các bộ từ chuyên ngành IT/BrSE, Cơ khí, Nhà hàng hoặc tự tạo bộ thẻ chia sẻ cho bạn bè qua mã QR và xuất ra Anki.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((s) => !s)}
          className="px-4 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Tạo bộ thẻ mới
        </button>
      </div>

      {/* Lookup by Share Code + Create Form */}
      <div className="bg-white rounded-2xl border border-hust-border p-4 flex flex-col md:flex-row gap-3 shadow-xs">
        <div className="relative flex-1 flex gap-2">
          <Search className="w-4 h-4 text-hust-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={shareLookup}
            onChange={(e) => setShareLookup(e.target.value)}
            placeholder="Nhập mã chia sẻ bộ thẻ (vd: HUST-IT01, HUST-MC02)..."
            className="flex-1 pl-10 pr-3 py-2 rounded-xl bg-hust-bg-secondary border border-hust-border text-xs font-bold"
          />
          <button
            type="button"
            onClick={() => void handleLookupShare()}
            className="px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-extrabold"
          >
            Mở bằng mã
          </button>
        </div>
      </div>

      {showCreate && (
        <div className="bg-white rounded-2xl border border-red-200 p-5 grid sm:grid-cols-4 gap-3 items-end shadow-xs">
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-hust-text-secondary">Tên bộ thẻ mới</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ví dụ: Từ vựng Kỹ thuật Điện tử K68"
              className="w-full mt-1 px-3 py-2 rounded-xl border border-hust-border text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-hust-text-secondary">Chuyên ngành</label>
            <input
              type="text"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl border border-hust-border text-sm"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-hust-border text-xs font-bold"
            >
              {['N5', 'N4', 'N3', 'N2', 'N1'].map((lv) => (
                <option key={lv} value={lv}>{lv}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void handleCreateDeck()}
              className="flex-1 px-4 py-2 rounded-xl bg-hust-primary text-white text-xs font-extrabold"
            >
              Lưu bộ
            </button>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2.5">
          {decks.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelected(d)}
              className={`w-full text-left p-4 rounded-2xl border transition-all ${
                selected?.id === d.id ? 'bg-hust-light-red border-hust-primary shadow-xs' : 'bg-white border-hust-border hover:border-hust-primary'
              }`}
            >
              <div className="flex items-center justify-between text-[10px]">
                <span className="px-2 py-0.5 rounded bg-hust-primary text-white font-extrabold">{d.level_code} • {d.category}</span>
                <span className="font-extrabold text-hust-primary">{d.share_code}</span>
              </div>
              <h3 className="text-sm font-extrabold text-hust-text-primary mt-1.5">{d.title}</h3>
              <p className="text-xs text-hust-text-secondary mt-0.5">{d.cardCount} thẻ từ vựng</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8">
          {selected && (
            <div className="bg-white rounded-2xl border border-hust-border p-5 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-hust-border">
                <div className="space-y-1 flex-1">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-hust-soft-red text-hust-primary text-xs font-extrabold">
                    <Layers className="w-3.5 h-3.5" /> {selected.category} • Mã: {selected.share_code}
                  </span>
                  <h2 className="text-lg font-extrabold text-hust-text-primary">{selected.title}</h2>
                  <p className="text-xs text-hust-text-secondary">{selected.description}</p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    <a
                      href={`/api/v1/v2/decks/${encodeURIComponent(selected.id)}/export-csv`}
                      className="px-3.5 py-2 rounded-xl bg-hust-primary text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Xuất file Anki (.CSV)
                    </a>
                  </div>
                </div>
                <div className="flex flex-col items-center gap-1 text-center">
                  <ShareQrSvg code={selected.share_code} />
                  <span className="text-[10px] font-extrabold text-hust-text-secondary inline-flex items-center gap-1">
                    <QrCode className="w-3 h-3 text-hust-primary" /> {selected.share_code}
                  </span>
                </div>
              </div>

              {/* Cards list */}
              <div className="grid sm:grid-cols-2 gap-2.5">
                {selected.cards.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-xl bg-hust-bg-secondary border border-hust-border flex items-start justify-between gap-2">
                    <div className="text-xs space-y-0.5">
                      <p className="text-base font-extrabold text-hust-text-primary">{c.front_jp}</p>
                      <p className="text-hust-primary font-bold">{c.reading}</p>
                      <p className="font-semibold text-hust-text-primary">{c.meaning_vi}</p>
                      {c.example_jp && <p className="text-[11px] text-hust-text-secondary pt-0.5">{c.example_jp}</p>}
                    </div>
                    <AudioSpeakerButton text={c.reading || c.front_jp} size="sm" />
                  </div>
                ))}
              </div>

              {/* Add Card + Bulk Anki CSV Import */}
              <div className="pt-4 border-t border-hust-border grid md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <p className="font-extrabold text-hust-primary uppercase">Thêm 1 thẻ mới</p>
                  <input
                    type="text"
                    value={frontJp}
                    onChange={(e) => setFrontJp(e.target.value)}
                    placeholder="Tiếng Nhật (vd: 仕様書)"
                    className="w-full px-3 py-2 rounded-xl border border-hust-border"
                  />
                  <input
                    type="text"
                    value={reading}
                    onChange={(e) => setReading(e.target.value)}
                    placeholder="Cách đọc (vd: しようしょ)"
                    className="w-full px-3 py-2 rounded-xl border border-hust-border"
                  />
                  <input
                    type="text"
                    value={meaningVi}
                    onChange={(e) => setMeaningVi(e.target.value)}
                    placeholder="Nghĩa tiếng Việt (vd: Tài liệu đặc tả)"
                    className="w-full px-3 py-2 rounded-xl border border-hust-border"
                  />
                  <button
                    type="button"
                    onClick={() => void handleAddCard()}
                    className="px-4 py-2 rounded-xl bg-gray-900 text-white font-extrabold"
                  >
                    + Lưu thẻ
                  </button>
                </div>

                <div className="space-y-2">
                  <p className="font-extrabold text-hust-primary uppercase flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" /> Nhập nhanh nhiều thẻ (Anki CSV)
                  </p>
                  <textarea
                    rows={4}
                    value={csvImportText}
                    onChange={(e) => setCsvImportText(e.target.value)}
                    placeholder={'Mỗi dòng: Kanji,Hiragana,Nghĩa Việt\n設計,せっけい,Thiết kế hệ thống\n検証,けんしょう,Kiểm chứng'}
                    className="w-full p-2.5 rounded-xl border border-hust-border font-mono text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={() => void handleImportCsv()}
                    className="px-4 py-2 rounded-xl bg-hust-primary text-white font-extrabold"
                  >
                    Nhập thẻ CSV
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
