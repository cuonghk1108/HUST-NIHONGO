import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Trophy,
  Award,
  Coins,
  Shield,
  Flame,
  CheckCircle2,
  Lock,
  Sparkles,
  BarChart3,
  Clock,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useStreak } from '../context/StreakContext.tsx';
import { learningApi } from '../api/learningApi.ts';
import { rewardApi } from '../api/rewardApi.ts';
import type { AchievementItem, RewardTransaction, StudyHistoryItem } from '../types/index.ts';

// ============================================================================
// 1. ANALYTICS & LEARNING HISTORY PAGE (/analytics)
// ============================================================================
export const AnalyticsPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [overview, setOverview] = useState<{
    totalStudyMinutes: number;
    todayStudyMinutes: number;
    lessonsCompleted: number;
    totalLessonsCatalog: number;
    wordsLearned: number;
    wordsMastered: number;
    gamesPlayed: number;
    mockTestsCompleted: number;
    avgAccuracy: number;
    srsDistribution: { learning: number; reviewing: number; relearning: number; mastered: number };
    levelProgress: Array<{ code: string; completed: number; total: number; percent: number }>;
  } | null>(null);
  const [weekly, setWeekly] = useState<Array<{ date: string; xp: number; minutes: number; lessons: number }>>([]);
  const [history, setHistory] = useState<StudyHistoryItem[]>([]);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [rangeFilter, setRangeFilter] = useState('30d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const [ov, wk, hist] = await Promise.all([
          learningApi.getProgressOverview(),
          learningApi.getProgressWeekly(),
          learningApi.getHistory({ type: typeFilter, level: levelFilter, range: rangeFilter }),
        ]);
        if (!active) return;
        setOverview(ov.overview);
        setWeekly(wk.days);
        setHistory(hist.history);
      } catch {
        // Safe fallback
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [isAuthenticated, typeFilter, levelFilter, rangeFilter]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-3xl border border-hust-border p-8 text-center shadow-xs space-y-3">
        <BarChart3 className="w-10 h-10 text-hust-primary mx-auto" />
        <h2 className="text-xl font-extrabold text-hust-text-primary">Phân tích học tập cá nhân</h2>
        <p className="text-sm text-hust-text-secondary">
          Đăng nhập để theo dõi biểu đồ thời gian học, độ chính xác, phân bố SRS và toàn bộ lịch sử học tập thực tế.
        </p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-xl bg-hust-primary text-white text-sm font-bold">
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">Thống kê dữ liệu thực tế</p>
        <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">Phân tích & Lịch sử học tập</h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Toàn bộ biểu đồ được tổng hợp trực tiếp từ các bài học, phiên SRS, trò chơi và đề thi thử bạn đã hoàn thành.
        </p>
      </div>

      {loading || !overview ? (
        <div className="h-64 rounded-2xl bg-white border border-hust-border animate-pulse" />
      ) : (
        <>
          {/* KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Tổng thời gian học', val: `${overview.totalStudyMinutes} phút`, icon: <Clock className="w-4 h-4" /> },
              { label: 'Bài học đã hoàn thành', val: `${overview.lessonsCompleted}/${overview.totalLessonsCatalog}`, icon: <BookOpen className="w-4 h-4" /> },
              { label: 'Từ đã học / Thành thạo', val: `${overview.wordsLearned} / ${overview.wordsMastered}`, icon: <Sparkles className="w-4 h-4" /> },
              { label: 'Độ chính xác trung bình', val: `${overview.avgAccuracy}%`, icon: <CheckCircle2 className="w-4 h-4" /> },
            ].map((k) => (
              <div key={k.label} className="bg-white rounded-2xl border border-hust-border p-4 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-hust-text-secondary">
                  <span className="text-hust-primary">{k.icon}</span>
                  {k.label}
                </div>
                <p className="text-2xl font-extrabold text-hust-text-primary mt-2">{k.val}</p>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-hust-border p-5 shadow-xs">
              <h3 className="text-base font-extrabold text-hust-text-primary mb-1">Hoạt động 7 ngày gần nhất (XP & Phút)</h3>
              <p className="text-xs text-hust-text-secondary mb-4">Biểu đồ trực quan số XP và thời lượng học mỗi ngày.</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekly.map((d) => ({ ...d, label: d.date.slice(5) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8EAED" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="xp" name="XP đạt được" fill="#C8102E" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="minutes" name="Phút học" fill="#F2A900" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-4">
              <h3 className="text-base font-extrabold text-hust-text-primary">Tiến độ theo từng cấp JLPT</h3>
              <div className="space-y-3">
                {overview.levelProgress.map((lp) => (
                  <div key={lp.code}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-extrabold text-hust-text-primary">{lp.code}</span>
                      <span className="text-hust-text-secondary">
                        {lp.completed}/{lp.total} bài ({lp.percent}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-hust-bg-secondary overflow-hidden">
                      <div className="h-full rounded-full bg-hust-primary" style={{ width: `${lp.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-hust-border grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-hust-bg-secondary">
                  <span className="text-hust-text-secondary">SRS Đang học: </span>
                  <strong>{overview.srsDistribution.learning}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-hust-bg-secondary">
                  <span className="text-hust-text-secondary">SRS Đang ôn: </span>
                  <strong>{overview.srsDistribution.reviewing}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-hust-bg-secondary">
                  <span className="text-hust-text-secondary">SRS Thành thạo: </span>
                  <strong>{overview.srsDistribution.mastered}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-hust-bg-secondary">
                  <span className="text-hust-text-secondary">SRS Cần ôn gấp: </span>
                  <strong>{overview.srsDistribution.relearning}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Filterable Study History */}
          <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-extrabold text-hust-text-primary">Lịch sử phiên học chi tiết</h3>
              <div className="flex flex-wrap gap-2 text-xs">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-hust-border bg-white font-semibold"
                >
                  <option value="ALL">Mọi hoạt động</option>
                  <option value="lesson">Bài học</option>
                  <option value="review">Ôn SRS</option>
                  <option value="game">Trò chơi</option>
                  <option value="mock_test">Thi thử JLPT</option>
                  <option value="skill">4 Kỹ năng</option>
                </select>
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-hust-border bg-white font-semibold"
                >
                  <option value="ALL">Mọi cấp độ</option>
                  <option value="N5">N5</option>
                  <option value="N4">N4</option>
                  <option value="N3">N3</option>
                  <option value="N2">N2</option>
                  <option value="N1">N1</option>
                </select>
                <select
                  value={rangeFilter}
                  onChange={(e) => setRangeFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-hust-border bg-white font-semibold"
                >
                  <option value="7d">7 ngày gần nhất</option>
                  <option value="30d">30 ngày gần nhất</option>
                  <option value="ALL">Toàn thời gian</option>
                </select>
              </div>
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-hust-text-secondary text-center py-6">Chưa có phiên học nào trong khoảng lọc.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-hust-bg-secondary text-hust-text-secondary uppercase">
                    <tr>
                      <th className="py-2.5 px-3 rounded-l-xl">Hoạt động</th>
                      <th className="py-2.5 px-3">Loại</th>
                      <th className="py-2.5 px-3">Cấp</th>
                      <th className="py-2.5 px-3">Điểm</th>
                      <th className="py-2.5 px-3">Thưởng</th>
                      <th className="py-2.5 px-3 rounded-r-xl">Ngày</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hust-border">
                    {history.map((h) => (
                      <tr key={h.id}>
                        <td className="py-3 px-3 font-bold text-hust-text-primary">{h.title}</td>
                        <td className="py-3 px-3 uppercase text-[10px] font-bold text-hust-text-secondary">
                          {h.activity_type}
                        </td>
                        <td className="py-3 px-3 font-bold text-hust-primary">{h.level_code}</td>
                        <td className="py-3 px-3 font-semibold">{h.score}%</td>
                        <td className="py-3 px-3 text-emerald-700 font-bold">
                          +{h.xp_earned} XP {h.coins_earned > 0 ? `/ +${h.coins_earned} Coin` : ''}
                        </td>
                        <td className="py-3 px-3 text-hust-text-secondary">{h.local_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

// ============================================================================
// 2. REWARDS & MILESTONES PAGE (/rewards)
// ============================================================================
export const RewardsPage: React.FC = () => {
  const { user, isAuthenticated, showToast, refreshUser } = useAuth();
  const { milestones, claimMilestone, refreshStreak } = useStreak();
  const [ledger, setLedger] = useState<RewardTransaction[]>([]);
  const [leaderboard, setLeaderboard] = useState<
    Array<{ id: string; display_name: string; xp: number; current_level: string; current_streak: number }>
  >([]);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [exchanging, setExchanging] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const lb = await rewardApi.getLeaderboard();
      setLeaderboard(lb.leaderboard);
      if (isAuthenticated) {
        const hist = await rewardApi.getXPHistory();
        setLedger(hist.history);
      }
    } catch {
      // Ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleClaim = async (id: string) => {
    setClaimingId(id);
    const res = await claimMilestone(id);
    setClaimingId(null);
    if (res.success) {
      await loadData();
    }
  };

  const handleExchangeFreeze = async () => {
    setExchanging(true);
    try {
      const res = await rewardApi.exchangeStreakFreeze();
      showToast(res.message, 'success');
      await Promise.all([refreshUser(), refreshStreak(), loadData()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể đổi Streak Freeze', 'error');
    } finally {
      setExchanging(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">
            Hệ thống Phần thưởng & Cột mốc Streak
          </p>
          <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
            Kho Phần thưởng (9 Cột mốc 1 → 365 Ngày)
          </h1>
          <p className="text-sm text-hust-text-secondary mt-1">
            Nhận thưởng xác thực một lần cho từng cột mốc đạt được và dùng Coin đổi thêm Streak Freeze.
          </p>
        </div>

        {isAuthenticated && (
          <div className="flex items-center flex-wrap gap-2.5">
            <div className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-extrabold text-amber-900 inline-flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-500" /> {user?.coins ?? 0} Coin
            </div>
            <button
              type="button"
              disabled={exchanging}
              onClick={() => void handleExchangeFreeze()}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <Shield className="w-4 h-4" /> {exchanging ? 'Đang đổi...' : 'Đổi 1 Streak Freeze (50 Coin)'}
            </button>
          </div>
        )}
      </div>

      {/* 9 Streak Milestones Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {milestones.map((ms) => {
          const isUnlocked = ms.status === 'unlocked';
          const isClaimed = ms.status === 'claimed';
          return (
            <div
              key={ms.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                isUnlocked
                  ? 'bg-amber-50/70 border-amber-300 shadow-sm'
                  : isClaimed
                  ? 'bg-white border-emerald-200'
                  : 'bg-white border-hust-border opacity-90'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-1 rounded-lg bg-hust-soft-red text-hust-primary text-xs font-extrabold inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> {ms.milestoneDays} ngày
                  </span>
                  {isClaimed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" /> Đã nhận
                    </span>
                  ) : isUnlocked ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold">
                      Sẵn sàng nhận!
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-hust-text-secondary">
                      <Lock className="w-3.5 h-3.5" /> Chưa mở
                    </span>
                  )}
                </div>
                <h3 className="text-base font-extrabold text-hust-text-primary">{ms.title}</h3>
                <p className="text-xs text-hust-text-secondary mt-1 leading-relaxed">{ms.description}</p>
              </div>

              <div className="pt-3 border-t border-hust-border flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-amber-800">
                  +{ms.xpReward} XP • +{ms.coinReward} Coin
                </div>
                {isUnlocked && (
                  <button
                    type="button"
                    disabled={claimingId === ms.id}
                    onClick={() => void handleClaim(ms.id)}
                    className="px-3.5 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold"
                  >
                    {claimingId === ms.id ? 'Đang nhận...' : 'Nhận thưởng'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Leaderboard + XP Ledger */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-hust-border p-5 shadow-xs">
          <h3 className="text-base font-extrabold text-hust-text-primary mb-3 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" /> Bảng xếp hạng học viên
          </h3>
          <div className="space-y-2">
            {leaderboard.slice(0, 10).map((row, idx) => (
              <div
                key={row.id}
                className={`p-3 rounded-xl flex items-center justify-between gap-3 text-xs ${
                  row.id === user?.id ? 'bg-hust-light-red border border-red-200' : 'bg-hust-bg-secondary/60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-white border border-hust-border font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-hust-text-primary truncate">{row.display_name}</p>
                    <p className="text-[10px] text-hust-text-secondary">
                      {row.current_level} • 🔥 {row.current_streak} ngày
                    </p>
                  </div>
                </div>
                <span className="font-extrabold text-hust-primary shrink-0">{row.xp} XP</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-hust-border p-5 shadow-xs">
          <h3 className="text-base font-extrabold text-hust-text-primary mb-3">Sổ cái giao dịch thưởng (Ledger)</h3>
          {!isAuthenticated ? (
            <p className="text-xs text-hust-text-secondary py-6 text-center">Đăng nhập để xem lịch sử cộng XP/Coin.</p>
          ) : ledger.length === 0 ? (
            <p className="text-xs text-hust-text-secondary py-6 text-center">Chưa có giao dịch phần thưởng nào.</p>
          ) : (
            <div className="divide-y divide-hust-border max-h-[380px] overflow-y-auto">
              {ledger.map((tx) => (
                <div key={tx.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-hust-text-primary">{tx.description || tx.reward_source}</p>
                    <p className="text-[11px] text-hust-text-secondary">{tx.created_at.slice(0, 16).replace('T', ' ')}</p>
                  </div>
                  <span
                    className={`font-extrabold shrink-0 ${
                      tx.amount >= 0 ? 'text-emerald-700' : 'text-hust-error'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} {tx.reward_type.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. ACHIEVEMENTS COLLECTION PAGE (/achievements)
// ============================================================================
export const AchievementsPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<AchievementItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    rewardApi
      .getAchievements()
      .then((res) => setItems(res.achievements))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-3xl border border-hust-border p-8 text-center shadow-xs space-y-3">
        <Award className="w-10 h-10 text-hust-primary mx-auto" />
        <h2 className="text-xl font-extrabold text-hust-text-primary">Bộ sưu tập 12 Huy hiệu Thành tựu</h2>
        <p className="text-sm text-hust-text-secondary">Đăng nhập để mở khóa huy hiệu và nhận thưởng tự động.</p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-xl bg-hust-primary text-white text-sm font-bold">
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  const unlockedCount = items.filter((i) => i.is_unlocked === 1).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">Huy hiệu & Danh hiệu</p>
        <h1 className="text-2xl font-extrabold text-hust-text-primary mt-0.5">
          Thành tựu học tập ({unlockedCount}/{items.length})
        </h1>
        <p className="text-sm text-hust-text-secondary mt-1">
          Tự động cập nhật tiến độ từ bài học, chuỗi ngày Streak, SRS từ vựng, trò chơi và thi thử JLPT.
        </p>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-36 rounded-2xl bg-white border border-hust-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((ach) => {
            const pct = Math.min(100, Math.round((ach.current_value / Math.max(1, ach.target_value)) * 100));
            const unlocked = ach.is_unlocked === 1;
            return (
              <div
                key={ach.id}
                className={`rounded-2xl border p-5 space-y-3 ${
                  unlocked ? 'bg-white border-emerald-300 shadow-xs' : 'bg-white border-hust-border'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                      unlocked ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'bg-hust-bg-secondary text-gray-400'
                    }`}
                  >
                    <Award className="w-6 h-6" />
                  </div>
                  {unlocked ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đã mở khóa
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-hust-text-secondary">{pct}%</span>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-hust-text-primary">{ach.title}</h3>
                  <p className="text-xs text-hust-text-secondary mt-0.5">{ach.description}</p>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-bold text-hust-text-secondary mb-1">
                    <span>
                      Tiến độ: {ach.current_value}/{ach.target_value}
                    </span>
                    <span className="text-amber-700">
                      +{ach.xp_reward} XP • +{ach.coin_reward} Coin
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-hust-bg-secondary overflow-hidden">
                    <div
                      className={`h-full rounded-full ${unlocked ? 'bg-emerald-500' : 'bg-hust-primary'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
