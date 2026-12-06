import React, { useEffect, useRef, useState } from 'react';
import { Swords, Trophy, Users, Flame, Zap, Plus, UserPlus } from 'lucide-react';
import { v2Api } from '../api/v2Api.ts';
import { useAuth } from '../context/AuthContext.tsx';

type ArenaTab = 'duel' | 'leagues' | 'clans';

export const ArenaAndClansPage: React.FC = () => {
  const { user, isAuthenticated, showToast, refreshUser } = useAuth();
  const [tab, setTab] = useState<ArenaTab>('duel');

  // 1. Live 1v1 Arena (Real WebSocket + Instant Rival Match)
  const [level, setLevel] = useState('N5');
  const [mode, setMode] = useState<'vocab' | 'kanji'>('vocab');
  const [roomCode, setRoomCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [wsStatus, setWsStatus] = useState<'idle' | 'waiting' | 'playing' | 'finished'>('idle');
  const [questions, setQuestions] = useState<Array<{ id: string; prompt: string; options: string[]; correctAnswer: string }>>([]);
  const [qIdx, setQIdx] = useState(0);
  const [myScore, setMyScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [oppName, setOppName] = useState('HUST Rival AI');
  const [matchReward, setMatchReward] = useState<{ won: boolean; xpEarned: number; coinsEarned: number } | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // 2. Weekly Leagues & 3. Study Clans
  const [leagues, setLeagues] = useState<Awaited<ReturnType<typeof v2Api.getLeagues>> | null>(null);
  const [clans, setClans] = useState<Awaited<ReturnType<typeof v2Api.getClans>>['clans']>([]);
  const [newClanName, setNewClanName] = useState('');
  const [newClanSlogan, setNewClanSlogan] = useState('Cùng nhau giữ Streak 365 ngày!');
  const [joinClanCode, setJoinClanCode] = useState('');

  useEffect(() => {
    void v2Api.getLeagues().then(setLeagues).catch(() => {});
    void v2Api.getClans().then((r) => setClans(r.clans)).catch(() => {});
    return () => {
      wsRef.current?.close();
    };
  }, []);

  const connectWs = (onOpen: (ws: WebSocket) => void) => {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws/arena`);
    wsRef.current = ws;
    ws.onopen = () => onOpen(ws);
    ws.onmessage = (ev) => {
      const msg = JSON.parse(String(ev.data)) as {
        type: string;
        roomCode?: string;
        players?: Array<{ name: string; score: number }>;
        questions?: typeof questions;
        message?: string;
      };
      if (msg.type === 'room_created' && msg.roomCode) {
        setRoomCode(msg.roomCode);
        setWsStatus('waiting');
      } else if (msg.type === 'match_start' && msg.questions) {
        setQuestions(msg.questions);
        setQIdx(0);
        setMyScore(0);
        setOppScore(0);
        const opp = (msg.players || []).find((p) => p.name !== (user?.display_name || 'Bạn'));
        setOppName(opp?.name || 'Đối thủ Online');
        setMatchReward(null);
        setWsStatus('playing');
      } else if (msg.type === 'scores' && msg.players) {
        const opp = msg.players.find((p) => p.name !== (user?.display_name || 'Bạn'));
        if (opp) setOppScore(opp.score);
      } else if (msg.type === 'error' && msg.message) {
        showToast(msg.message, 'error');
      }
    };
  };

  const handleCreateLiveRoom = () => {
    connectWs((ws) => {
      ws.send(JSON.stringify({ type: 'create', name: user?.display_name || 'Học viên 1', level, mode }));
    });
  };

  const handleJoinLiveRoom = () => {
    if (!joinCode.trim()) return;
    connectWs((ws) => {
      ws.send(JSON.stringify({ type: 'join', roomCode: joinCode.trim().toUpperCase(), name: user?.display_name || 'Học viên 2' }));
    });
  };

  const handleInstantDuel = async () => {
    try {
      const res = await v2Api.getArenaQuestions(level, mode);
      setQuestions(res.questions);
      setQIdx(0);
      setMyScore(0);
      setOppScore(0);
      setOppName(`Rival ${level} (Live Bot)`);
      setMatchReward(null);
      setRoomCode('');
      setWsStatus('playing');
    } catch {
      // ignore
    }
  };

  const handleAnswerArena = async (opt: string) => {
    const q = questions[qIdx];
    if (!q) return;
    const isRight = opt === q.correctAnswer;
    const delta = isRight ? 100 : 0;
    const nextMy = myScore + delta;
    // If single-player rival duel, opponent answers deterministically ~70%
    const oppDelta = roomCode ? 0 : (qIdx % 3 === 0 ? 0 : 90);
    const nextOpp = oppScore + oppDelta;

    setMyScore(nextMy);
    if (!roomCode) setOppScore(nextOpp);
    if (wsRef.current?.readyState === WebSocket.OPEN && roomCode) {
      wsRef.current.send(JSON.stringify({ type: 'score_update', deltaScore: delta }));
    }

    if (qIdx + 1 >= questions.length) {
      setWsStatus('finished');
      if (isAuthenticated) {
        try {
          const res = await v2Api.completeArenaMatch({
            roomCode: roomCode || undefined,
            levelCode: level,
            mode,
            player1Score: nextMy,
            player2Score: nextOpp,
            opponentName: oppName,
          });
          setMatchReward(res);
          void refreshUser();
          void v2Api.getLeagues().then(setLeagues);
        } catch {
          // ignore
        }
      }
    } else {
      setQIdx((i) => i + 1);
    }
  };

  const handleCreateClan = async () => {
    if (!isAuthenticated || !newClanName.trim()) return;
    try {
      const res = await v2Api.createClan(newClanName, newClanSlogan);
      setNewClanName('');
      showToast(`Đã lập nhóm học! Mã mời bạn bè: ${res.clan.code}`, 'success');
      const r = await v2Api.getClans();
      setClans(r.clans);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi tạo Clan', 'error');
    }
  };

  const handleJoinClan = async (codeOverride?: string) => {
    if (!isAuthenticated) {
      showToast('Đăng nhập để tham gia nhóm học giữ Streak!', 'info');
      return;
    }
    const c = (codeOverride ?? joinClanCode).trim();
    if (!c) return;
    try {
      const res = await v2Api.joinClan(c);
      setJoinClanCode('');
      showToast(`Đã gia nhập nhóm 「${res.clan.name}」!`, 'success');
      const r = await v2Api.getClans();
      setClans(r.clans);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không tìm thấy mã nhóm', 'error');
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
          Thi Đấu Thời Gian Thực & Cộng Đồng Giữ Streak
        </p>
        <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
          Đấu Trường 1v1 Live • Bảng Xếp Hạng Tuần • Study Clans
        </h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Tạo phòng WebSocket 1v1 thách đấu bạn học, leo 5 hạng tuần (Đồng → Bách Khoa) và lập nhóm cùng nhắc nhau giữ chuỗi Streak.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-hust-border overflow-x-auto">
        {[
          { id: 'duel' as const, label: 'Đấu trường 1v1 Live', icon: <Swords className="w-4 h-4" /> },
          { id: 'leagues' as const, label: 'Bảng Hạng Tuần (5 Hạng)', icon: <Trophy className="w-4 h-4" /> },
          { id: 'clans' as const, label: 'Nhóm Học (Study Clans)', icon: <Users className="w-4 h-4" /> },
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

      {/* TAB 1: LIVE 1v1 ARENA */}
      {tab === 'duel' && (
        <div className="bg-white rounded-3xl border border-hust-border p-6 shadow-xs space-y-5">
          {wsStatus === 'idle' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {['N5', 'N4', 'N3', 'N2', 'N1'].map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setLevel(lv)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                        level === lv ? 'bg-hust-primary text-white' : 'bg-hust-bg-secondary text-hust-text-secondary'
                      }`}
                    >
                      {lv}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  {(['vocab', 'kanji'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${
                        mode === m ? 'bg-gray-900 text-white' : 'bg-hust-bg-secondary text-hust-text-secondary'
                      }`}
                    >
                      {m === 'vocab' ? 'Đấu Từ vựng' : 'Đấu Kanji'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-hust-light-red border border-red-200 space-y-3">
                  <Zap className="w-7 h-7 text-hust-primary" />
                  <h3 className="text-base font-extrabold text-hust-text-primary">Đấu Nhanh 1v1 Ngay</h3>
                  <p className="text-xs text-hust-text-secondary">Trận 6 câu tốc độ cao với đối thủ chuẩn cấp độ {level}.</p>
                  <button
                    type="button"
                    onClick={() => void handleInstantDuel()}
                    className="w-full py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold"
                  >
                    Vào trận ngay (+35 XP)
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-hust-bg-secondary border border-hust-border space-y-3">
                  <Swords className="w-7 h-7 text-hust-primary" />
                  <h3 className="text-base font-extrabold text-hust-text-primary">Tạo Phòng WebSocket</h3>
                  <p className="text-xs text-hust-text-secondary">Mở phòng live 1v1 thời gian thực và gửi mã 4 ký tự cho bạn bè.</p>
                  <button
                    type="button"
                    onClick={handleCreateLiveRoom}
                    className="w-full py-2.5 rounded-xl bg-gray-900 text-white text-xs font-extrabold"
                  >
                    Tạo mã phòng Live
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-hust-bg-secondary border border-hust-border space-y-3">
                  <UserPlus className="w-7 h-7 text-hust-primary" />
                  <h3 className="text-base font-extrabold text-hust-text-primary">Vào Phòng Bằng Mã</h3>
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="Nhập mã phòng (vd: A1B2)"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-hust-border text-xs font-extrabold uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleJoinLiveRoom}
                    className="w-full py-2.5 rounded-xl border border-hust-primary text-hust-primary hover:bg-hust-primary hover:text-white text-xs font-extrabold"
                  >
                    Tham gia đấu 1v1
                  </button>
                </div>
              </div>
            </div>
          )}

          {wsStatus === 'waiting' && (
            <div className="text-center py-8 space-y-3">
              <p className="text-xs font-extrabold uppercase text-hust-primary">Đang chờ đối thủ vào phòng WebSocket...</p>
              <p className="text-4xl font-black tracking-widest text-hust-text-primary">{roomCode}</p>
              <p className="text-xs text-hust-text-secondary">Gửi mã này cho bạn học mở tab `/arena` → Vào phòng để thi đấu trực tiếp!</p>
              <button
                type="button"
                onClick={() => {
                  wsRef.current?.close();
                  setWsStatus('idle');
                }}
                className="px-4 py-2 rounded-xl border border-hust-border text-xs font-bold"
              >
                Hủy phòng
              </button>
            </div>
          )}

          {wsStatus === 'playing' && questions[qIdx] && (
            <div className="space-y-5 max-w-2xl mx-auto">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-hust-light-red border border-red-200 text-center">
                  <p className="text-xs font-bold text-hust-primary">{user?.display_name || 'Bạn'}</p>
                  <p className="text-2xl font-black text-hust-primary">{myScore}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-hust-bg-secondary border border-hust-border text-center">
                  <p className="text-xs font-bold text-hust-text-secondary">{oppName}</p>
                  <p className="text-2xl font-black text-hust-text-primary">{oppScore}</p>
                </div>
              </div>
              <p className="text-xs font-extrabold text-hust-text-secondary text-center">
                Hiệp {qIdx + 1} / {questions.length}
              </p>
              <h3 className="text-lg font-extrabold text-center text-hust-text-primary">{questions[qIdx].prompt}</h3>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {questions[qIdx].options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => void handleAnswerArena(opt)}
                    className="p-4 rounded-2xl border border-hust-border hover:border-hust-primary hover:bg-hust-light-red/50 text-sm font-bold text-left transition-all"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {wsStatus === 'finished' && (
            <div className="text-center py-6 space-y-3">
              <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
              <h3 className="text-2xl font-black text-hust-text-primary">
                {myScore >= oppScore ? 'CHIẾN THẮNG ĐẤU TRƯỜNG!' : 'KẾT THÚC TRẬN ĐẤU!'}
              </h3>
              <p className="text-base font-extrabold text-hust-primary">
                Tỷ số: {myScore} – {oppScore} ({oppName})
              </p>
              {matchReward && (
                <p className="text-xs font-extrabold text-emerald-700">
                  +{matchReward.xpEarned} XP • +{matchReward.coinsEarned} Coin đã cộng vào Bảng Hạng Tuần!
                </p>
              )}
              <button
                type="button"
                onClick={() => setWsStatus('idle')}
                className="px-6 py-2.5 rounded-xl bg-hust-primary text-white text-xs font-extrabold"
              >
                Chơi trận mới
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: WEEKLY LEAGUES */}
      {tab === 'leagues' && leagues && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {leagues.tiers.map((t) => (
              <div key={t.name} className="bg-white rounded-2xl border border-hust-border p-3 text-center">
                <p className="text-xs font-extrabold text-hust-primary">{t.name}</p>
                <p className="text-[11px] text-hust-text-secondary mt-0.5">Từ {t.minXp} XP</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-hust-border p-5 space-y-2 shadow-xs">
            {leagues.leaderboard.map((row) => (
              <div
                key={row.userId}
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                  row.isMe ? 'bg-hust-light-red border-hust-primary' : 'bg-hust-bg-secondary/50 border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-white border border-hust-border flex items-center justify-center text-xs font-black text-hust-primary">
                    #{row.rank}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-hust-text-primary">
                      {row.displayName} {row.isMe && '(Bạn)'}
                    </p>
                    <p className="text-[11px] font-bold" style={{ color: row.tier.color }}>
                      {row.tier.name} • {row.level}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1 text-orange-600">
                    <Flame className="w-3.5 h-3.5" /> {row.currentStreak}d
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-hust-border text-hust-primary">
                    {row.xp} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: STUDY CLANS */}
      {tab === 'clans' && (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4 bg-white rounded-2xl border border-hust-border p-4 shadow-xs text-xs">
            <div className="space-y-2">
              <p className="font-extrabold text-hust-primary uppercase">Tạo Nhóm học mới (Study Clan)</p>
              <input
                type="text"
                value={newClanName}
                onChange={(e) => setNewClanName(e.target.value)}
                placeholder="Tên nhóm (vd: Bách Khoa Chinh Phục N3)"
                className="w-full px-3 py-2 rounded-xl border border-hust-border"
              />
              <input
                type="text"
                value={newClanSlogan}
                onChange={(e) => setNewClanSlogan(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-hust-border"
              />
              <button
                type="button"
                onClick={() => void handleCreateClan()}
                className="px-4 py-2 rounded-xl bg-hust-primary text-white font-extrabold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Lập Nhóm Học
              </button>
            </div>
            <div className="space-y-2">
              <p className="font-extrabold text-hust-primary uppercase">Tham gia bằng mã nhóm</p>
              <input
                type="text"
                value={joinClanCode}
                onChange={(e) => setJoinClanCode(e.target.value)}
                placeholder="Nhập mã Clan (vd: HUST-JP)"
                className="w-full px-3 py-2 rounded-xl border border-hust-border uppercase font-bold"
              />
              <button
                type="button"
                onClick={() => void handleJoinClan()}
                className="px-4 py-2 rounded-xl bg-gray-900 text-white font-extrabold inline-flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" /> Gia nhập nhóm
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {clans.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl border border-hust-border p-5 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-hust-soft-red text-hust-primary text-[10px] font-extrabold">
                      Mã: {c.code}
                    </span>
                    <h3 className="text-base font-extrabold text-hust-text-primary mt-1">{c.name}</h3>
                    <p className="text-xs text-hust-text-secondary">{c.slogan}</p>
                  </div>
                  {!c.isMember && (
                    <button
                      type="button"
                      onClick={() => void handleJoinClan(c.code)}
                      className="px-3 py-1.5 rounded-xl bg-hust-primary text-white text-xs font-extrabold shrink-0"
                    >
                      Tham gia
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-4 text-xs font-bold text-hust-text-secondary">
                  <span>👥 {c.memberCount} thành viên</span>
                  <span className="text-orange-600">🔥 Tổng Streak nhóm: {c.totalClanStreak} ngày</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
