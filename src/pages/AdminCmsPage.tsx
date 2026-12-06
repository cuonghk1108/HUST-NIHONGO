import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  BarChart3,
  Trophy,
  BookOpen,
  FileClock,
  Search,
  Plus,
  Ban,
  CheckCircle2,
  Save,
  Film,
  GraduationCap,
  Upload,
} from 'lucide-react';
import { adminApi } from '../api/adminApi.ts';
import { v2Api } from '../api/v2Api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { BrandLogo } from '../components/BrandLogo.tsx';

type AdminTab = 'analytics' | 'users' | 'milestones' | 'content' | 'media' | 'classrooms' | 'audit';

export const AdminCmsPage: React.FC = () => {
  const { isAdmin, showToast } = useAuth();
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [loading, setLoading] = useState(true);

  const [analytics, setAnalytics] = useState<Awaited<ReturnType<typeof adminApi.getAnalytics>>['analytics'] | null>(null);
  const [users, setUsers] = useState<Awaited<ReturnType<typeof adminApi.getUsers>>['users']>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');
  const [milestones, setMilestones] = useState<Awaited<ReturnType<typeof adminApi.getMilestones>>['milestones']>([]);
  const [streakLogs, setStreakLogs] = useState<Awaited<ReturnType<typeof adminApi.getStreakLogs>>['events']>([]);
  const [auditLogs, setAuditLogs] = useState<Awaited<ReturnType<typeof adminApi.getAuditLogs>>['logs']>([]);

  // Editable milestone map
  const [msEdits, setMsEdits] = useState<Record<string, { xp: number; coins: number; active: boolean }>>({});

  // CMS Content form
  const [contentType, setContentType] = useState<'vocabulary' | 'grammar' | 'kanji' | 'unit'>('vocabulary');
  const [levelCode, setLevelCode] = useState('N5');
  const [field1, setField1] = useState('');
  const [field2, setField2] = useState('');
  const [field3, setField3] = useState('');
  const [cmsReason, setCmsReason] = useState('');

  // Media Upload & Classrooms state
  const [uploadedVideos, setUploadedVideos] = useState<Awaited<ReturnType<typeof v2Api.getAdminVideos>>['videos']>([]);
  const [vidLevel, setVidLevel] = useState<'N5' | 'N4' | 'N3' | 'N2' | 'N1'>('N4');
  const [vidUnit, setVidUnit] = useState(1);
  const [vidTitle, setVidTitle] = useState('');
  const [vidUploading, setVidUploading] = useState(false);

  const [classrooms, setClassrooms] = useState<Awaited<ReturnType<typeof v2Api.getAdminClassrooms>>['classrooms']>([]);
  const [clsName, setClsName] = useState('');
  const [clsLevel, setClsLevel] = useState('N5');
  const [clsDesc, setClsDesc] = useState('');
  const [assignTitle, setAssignTitle] = useState('');
  const [assignDue, setAssignDue] = useState('2026-12-31');

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [an, us, ms, sl, al, vids, clss] = await Promise.all([
        adminApi.getAnalytics(),
        adminApi.getUsers({ search: userSearch || undefined, status: userStatusFilter }),
        adminApi.getMilestones(),
        adminApi.getStreakLogs(),
        adminApi.getAuditLogs(),
        v2Api.getAdminVideos().catch(() => ({ videos: [] })),
        v2Api.getAdminClassrooms().catch(() => ({ classrooms: [] })),
      ]);
      setAnalytics(an.analytics);
      setUsers(us.users);
      setMilestones(ms.milestones);
      setStreakLogs(sl.events);
      setAuditLogs(al.logs);
      setUploadedVideos(vids.videos);
      setClassrooms(clss.classrooms);
      const editInit: Record<string, { xp: number; coins: number; active: boolean }> = {};
      ms.milestones.forEach((m) => {
        editInit[m.id] = { xp: m.xp_reward, coins: m.coin_reward, active: m.is_active === 1 };
      });
      setMsEdits(editInit);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể tải dữ liệu Admin CMS', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, userSearch, userStatusFilter, showToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleToggleUser = async (userId: string, nextStatus: 'active' | 'suspended') => {
    const reason = window.prompt(
      `Nhập lý do bắt buộc để ${nextStatus === 'suspended' ? 'tạm khóa' : 'kích hoạt lại'} tài khoản (lưu vào Audit Log):`
    );
    if (!reason || reason.trim().length < 3) {
      showToast('Bắt buộc nhập lý do tối thiểu 3 ký tự.', 'error');
      return;
    }
    try {
      const res = await adminApi.toggleUserStatus(userId, nextStatus, reason.trim());
      showToast(res.message, 'success');
      void loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Thao tác thất bại', 'error');
    }
  };

  const handleSaveMilestone = async (msId: string) => {
    const edit = msEdits[msId];
    if (!edit) return;
    const reason = window.prompt('Nhập lý do cập nhật cột mốc thưởng (lưu Audit Log):');
    if (!reason || reason.trim().length < 3) {
      showToast('Bắt buộc nhập lý do tối thiểu 3 ký tự.', 'error');
      return;
    }
    try {
      const res = await adminApi.updateMilestone(msId, {
        xpReward: edit.xp,
        coinReward: edit.coins,
        isActive: edit.active,
        reason: reason.trim(),
      });
      showToast(res.message, 'success');
      void loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể cập nhật cột mốc', 'error');
    }
  };

  const handleCreateContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cmsReason.trim().length < 3) {
      showToast('Vui lòng nhập lý do thao tác CMS (tối thiểu 3 ký tự).', 'error');
      return;
    }
    try {
      let payload: Record<string, unknown> = { levelCode };
      if (contentType === 'vocabulary') {
        payload = { levelCode, kanji: field1, hiragana: field2, vietnamese_meaning: field3 };
      } else if (contentType === 'grammar') {
        payload = { levelCode, pattern: field1, structure: field2, meaning_vi: field3 };
      } else if (contentType === 'kanji') {
        payload = { levelCode, kanji: field1, han_viet: field2, meaning_vi: field3 };
      } else {
        payload = { levelCode, title: field1, topic: field2, description: field3 };
      }
      const res = await adminApi.createContentItem(contentType, payload, cmsReason.trim());
      showToast(res.message, 'success');
      setField1('');
      setField2('');
      setField3('');
      setCmsReason('');
      void loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể tạo nội dung', 'error');
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-3xl border border-hust-border p-8 text-center shadow-xs space-y-2">
        <ShieldCheck className="w-10 h-10 text-hust-primary mx-auto" />
        <h2 className="text-xl font-extrabold text-hust-text-primary">Khu vực giới hạn Quản trị viên</h2>
        <p className="text-sm text-hust-text-secondary">
          Tài khoản hiện tại không có quyền truy cập Admin CMS (RBAC enforced).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-hust-border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3.5">
          <BrandLogo size="sm" />
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-hust-primary text-white text-[10px] font-extrabold uppercase">
                RBAC Admin CMS
              </span>
              <span className="text-xs text-hust-text-secondary font-medium">Code by: Cuongdev1108</span>
            </div>
            <h1 className="text-xl font-extrabold text-hust-text-primary mt-0.5">
              Quản trị Hệ thống HUST Nihongo
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'analytics' as const, label: 'Thống kê', icon: <BarChart3 className="w-3.5 h-3.5" /> },
            { id: 'users' as const, label: 'Người dùng', icon: <Users className="w-3.5 h-3.5" /> },
            { id: 'milestones' as const, label: 'Streak & Mốc', icon: <Trophy className="w-3.5 h-3.5" /> },
            { id: 'content' as const, label: 'Nội dung CMS', icon: <BookOpen className="w-3.5 h-3.5" /> },
            { id: 'media' as const, label: 'Upload Video', icon: <Film className="w-3.5 h-3.5" /> },
            { id: 'classrooms' as const, label: 'Lớp học', icon: <GraduationCap className="w-3.5 h-3.5" /> },
            { id: 'audit' as const, label: 'Audit Logs', icon: <FileClock className="w-3.5 h-3.5" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${
                tab === t.id ? 'bg-hust-primary text-white' : 'bg-hust-bg-secondary text-hust-text-secondary'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading && !analytics ? (
        <div className="h-64 rounded-2xl bg-white border border-hust-border animate-pulse" />
      ) : (
        <>
          {/* TAB 1: ANALYTICS */}
          {tab === 'analytics' && analytics && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Tổng tài khoản', val: analytics.totalUsers, sub: `+${analytics.newUsers7d} trong 7 ngày` },
                  { label: 'DAU / MAU', val: `${analytics.dau} / ${analytics.mau}`, sub: `TB ${analytics.avgStudyMinutesPerDay} phút/ngày` },
                  { label: 'Bài học hoàn thành', val: analytics.totalLessonsCompleted, sub: `${analytics.vocabMasteredTotal} từ thành thạo` },
                  { label: 'Game / Thi thử', val: `${analytics.totalGameSessions} / ${analytics.totalMockAttempts}`, sub: `Max Streak: ${analytics.streakStats.maxStreak}d` },
                ].map((card) => (
                  <div key={card.label} className="bg-white rounded-2xl border border-hust-border p-4 shadow-xs">
                    <p className="text-xs font-bold text-hust-text-secondary">{card.label}</p>
                    <p className="text-2xl font-extrabold text-hust-text-primary mt-1">{card.val}</p>
                    <p className="text-[11px] text-hust-primary font-semibold mt-1">{card.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid lg:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3">
                  <h3 className="text-sm font-extrabold text-hust-text-primary">Kho nội dung học thuật hiện có</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
                    {[
                      { k: 'Cấp JLPT', v: analytics.contentCounts.levels },
                      { k: 'Unit', v: analytics.contentCounts.units },
                      { k: 'Bài học', v: analytics.contentCounts.lessons },
                      { k: 'Từ vựng', v: analytics.contentCounts.vocabulary },
                      { k: 'Ngữ pháp', v: analytics.contentCounts.grammar },
                      { k: 'Kanji', v: analytics.contentCounts.kanji },
                      { k: 'Trò chơi', v: analytics.contentCounts.games },
                      { k: 'Đề thi thử', v: analytics.contentCounts.mockTests },
                    ].map((c) => (
                      <div key={c.k} className="p-3 rounded-xl bg-hust-bg-secondary">
                        <p className="text-lg font-extrabold text-hust-primary">{c.v}</p>
                        <p className="text-[11px] text-hust-text-secondary font-semibold">{c.k}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3">
                  <h3 className="text-sm font-extrabold text-hust-text-primary">Thống kê duy trì Daily Streak</h3>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-hust-light-red">
                      <span className="text-hust-text-secondary">Streak đang hoạt động: </span>
                      <strong className="text-hust-primary">{analytics.streakStats.activeStreaks}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-hust-bg-secondary">
                      <span className="text-hust-text-secondary">Đạt ≥ 7 ngày: </span>
                      <strong>{analytics.streakStats.streaks7Plus}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-hust-bg-secondary">
                      <span className="text-hust-text-secondary">Đạt ≥ 30 ngày: </span>
                      <strong>{analytics.streakStats.streaks30Plus}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-hust-bg-secondary">
                      <span className="text-hust-text-secondary">Đạt ≥ 100 ngày: </span>
                      <strong>{analytics.streakStats.streaks100Plus}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: USERS */}
          {tab === 'users' && (
            <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-hust-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Tìm email hoặc tên người dùng..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-hust-border text-xs"
                  />
                </div>
                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-hust-border text-xs font-bold"
                >
                  <option value="ALL">Mọi trạng thái</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-hust-bg-secondary text-hust-text-secondary uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Người dùng</th>
                      <th className="py-2.5 px-3">Vai trò</th>
                      <th className="py-2.5 px-3">Trạng thái</th>
                      <th className="py-2.5 px-3">XP / Streak</th>
                      <th className="py-2.5 px-3">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hust-border">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 px-3">
                          <p className="font-bold text-hust-text-primary">{u.display_name}</p>
                          <p className="text-[11px] text-hust-text-secondary">{u.email}</p>
                        </td>
                        <td className="py-3 px-3 uppercase font-bold text-hust-primary">{u.role}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              u.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-semibold">
                          {u.xp} XP • 🔥 {u.current_streak}d
                        </td>
                        <td className="py-3 px-3">
                          {u.role !== 'admin' && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleToggleUser(u.id, u.status === 'active' ? 'suspended' : 'active')
                              }
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 ${
                                u.status === 'active'
                                  ? 'bg-red-50 text-red-700 hover:bg-red-100'
                                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              }`}
                            >
                              {u.status === 'active' ? (
                                <>
                                  <Ban className="w-3 h-3" /> Khóa
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3 h-3" /> Mở khóa
                                </>
                              )}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: MILESTONES & STREAK LOGS */}
          {tab === 'milestones' && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3">
                <h3 className="text-sm font-extrabold text-hust-text-primary">Cấu hình 9 Cột mốc Thưởng Streak</h3>
                <div className="space-y-2.5">
                  {milestones.map((ms) => {
                    const edit = msEdits[ms.id] || { xp: ms.xp_reward, coins: ms.coin_reward, active: ms.is_active === 1 };
                    return (
                      <div
                        key={ms.id}
                        className="p-3 rounded-xl border border-hust-border flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-[180px]">
                          <p className="font-extrabold text-hust-text-primary">
                            {ms.milestone_days} ngày — {ms.title}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-1">
                            XP:
                            <input
                              type="number"
                              value={edit.xp}
                              onChange={(e) =>
                                setMsEdits((p) => ({ ...p, [ms.id]: { ...edit, xp: Number(e.target.value) } }))
                              }
                              className="w-20 px-2 py-1 rounded-lg border border-hust-border"
                            />
                          </label>
                          <label className="inline-flex items-center gap-1">
                            Coin:
                            <input
                              type="number"
                              value={edit.coins}
                              onChange={(e) =>
                                setMsEdits((p) => ({ ...p, [ms.id]: { ...edit, coins: Number(e.target.value) } }))
                              }
                              className="w-20 px-2 py-1 rounded-lg border border-hust-border"
                            />
                          </label>
                          <label className="inline-flex items-center gap-1 font-semibold">
                            <input
                              type="checkbox"
                              checked={edit.active}
                              onChange={(e) =>
                                setMsEdits((p) => ({ ...p, [ms.id]: { ...edit, active: e.target.checked } }))
                              }
                            />
                            Bật
                          </label>
                          <button
                            type="button"
                            onClick={() => void handleSaveMilestone(ms.id)}
                            className="px-3 py-1.5 rounded-lg bg-hust-primary text-white font-bold inline-flex items-center gap-1"
                          >
                            <Save className="w-3.5 h-3.5" /> Lưu
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3">
                <h3 className="text-sm font-extrabold text-hust-text-primary">Nhật ký hoàn thành bài học tính Streak</h3>
                <div className="divide-y divide-hust-border text-xs max-h-64 overflow-y-auto">
                  {streakLogs.length === 0 ? (
                    <p className="py-4 text-hust-text-secondary text-center">Chưa có sự kiện hoàn thành bài học.</p>
                  ) : (
                    streakLogs.map((ev) => (
                      <div key={ev.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                        <span>
                          <strong>{ev.display_name}</strong> ({ev.email}) — {ev.lesson_title}
                        </span>
                        <span className="text-hust-text-secondary">
                          {ev.local_date} • {ev.score}% • <strong>{ev.validation_status}</strong>
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CONTENT CMS */}
          {tab === 'content' && (
            <form onSubmit={handleCreateContent} className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-4 max-w-2xl">
              <h3 className="text-base font-extrabold text-hust-text-primary">Thêm nội dung học thuật mới vào CSDL</h3>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold mb-1">Loại nội dung</label>
                  <select
                    value={contentType}
                    onChange={(e) => setContentType(e.target.value as typeof contentType)}
                    className="w-full px-3 py-2 rounded-xl border border-hust-border font-semibold"
                  >
                    <option value="vocabulary">Từ vựng (Vocabulary)</option>
                    <option value="grammar">Ngữ pháp (Grammar)</option>
                    <option value="kanji">Chữ Hán (Kanji)</option>
                    <option value="unit">Unit bài học mới</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Cấp độ JLPT</label>
                  <select
                    value={levelCode}
                    onChange={(e) => setLevelCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-hust-border font-semibold"
                  >
                    {['N5', 'N4', 'N3', 'N2', 'N1'].map((lv) => (
                      <option key={lv} value={lv}>
                        {lv}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <input
                  type="text"
                  required
                  value={field1}
                  onChange={(e) => setField1(e.target.value)}
                  placeholder={
                    contentType === 'vocabulary'
                      ? 'Kanji / Từ gốc (vd: 工科大学)'
                      : contentType === 'grammar'
                      ? 'Mẫu ngữ pháp (vd: ~において)'
                      : contentType === 'kanji'
                      ? 'Chữ Kanji (vd: 工)'
                      : 'Tiêu đề Unit mới'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-hust-border"
                />
                <input
                  type="text"
                  required
                  value={field2}
                  onChange={(e) => setField2(e.target.value)}
                  placeholder={
                    contentType === 'vocabulary'
                      ? 'Hiragana (vd: こうかだいがく)'
                      : contentType === 'grammar'
                      ? 'Cấu trúc (vd: N + において)'
                      : contentType === 'kanji'
                      ? 'Âm Hán Việt (vd: CÔNG)'
                      : 'Chủ đề ngắn'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-hust-border"
                />
                <input
                  type="text"
                  required
                  value={field3}
                  onChange={(e) => setField3(e.target.value)}
                  placeholder="Nghĩa tiếng Việt / Mô tả"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-hust-border"
                />
                <input
                  type="text"
                  required
                  value={cmsReason}
                  onChange={(e) => setCmsReason(e.target.value)}
                  placeholder="Lý do thêm nội dung (bắt buộc lưu Audit Log)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-red-200 bg-hust-light-red/40"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Lưu vào SQLite & Ghi Audit Log
              </button>
            </form>
          )}

          {/* TAB 4B: ADMIN VIDEO UPLOAD (N5-N1) */}
          {tab === 'media' && (
            <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-5">
              <div>
                <h3 className="text-base font-extrabold text-hust-text-primary flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-hust-primary" /> Tải lên Video Kaiwa N5 – N1 (MP4 Streaming)
                </h3>
                <p className="text-xs text-hust-text-secondary mt-0.5">
                  Hệ thống đã có sẵn 25 Video Kaiwa N5; quản trị viên có thể tải bổ sung video MP4 cho N4, N3, N2, N1 tại đây.
                </p>
              </div>
              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="font-bold text-hust-text-secondary">Cấp độ JLPT</label>
                  <select
                    value={vidLevel}
                    onChange={(e) => setVidLevel(e.target.value as 'N5' | 'N4' | 'N3' | 'N2' | 'N1')}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-hust-border font-bold"
                  >
                    {(['N5', 'N4', 'N3', 'N2', 'N1'] as const).map((lv) => (
                      <option key={lv} value={lv}>{lv}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-hust-text-secondary">Số thứ tự Unit</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={vidUnit}
                    onChange={(e) => setVidUnit(Number(e.target.value) || 1)}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-hust-border font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-hust-text-secondary">Tiêu đề Video</label>
                  <input
                    type="text"
                    value={vidTitle}
                    onChange={(e) => setVidTitle(e.target.value)}
                    placeholder="vd: Kaiwa N4 Bài 1 — Thể khả năng"
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-hust-border"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="px-4 py-2.5 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-4 h-4" /> {vidUploading ? 'Đang tải lên...' : 'Chọn file MP4 & Tải lên máy chủ'}
                  <input
                    type="file"
                    accept="video/mp4"
                    disabled={vidUploading}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setVidUploading(true);
                      const reader = new FileReader();
                      reader.onload = async () => {
                        try {
                          await v2Api.uploadAdminVideo({
                            levelCode: vidLevel,
                            unitNumber: vidUnit,
                            title: vidTitle.trim() || `Kaiwa ${vidLevel} Bài ${vidUnit}`,
                            base64Data: String(reader.result || ''),
                          });
                          showToast(`Đã tải lên thành công Video ${vidLevel} Unit ${vidUnit}!`, 'success');
                          setVidTitle('');
                          void loadAll();
                        } catch (err) {
                          showToast(err instanceof Error ? err.message : 'Lỗi tải video', 'error');
                        } finally {
                          setVidUploading(false);
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
              {uploadedVideos.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-hust-border">
                  <p className="text-xs font-extrabold text-hust-text-secondary uppercase">Video đã tải lên CMS ({uploadedVideos.length}):</p>
                  {uploadedVideos.map((v) => (
                    <div key={v.id} className="p-3 rounded-xl bg-hust-bg-secondary text-xs flex items-center justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-hust-primary text-white font-extrabold mr-2">{v.level_code} U{v.unit_number}</span>
                        <strong className="text-hust-text-primary">{v.title}</strong> ({v.fileSizeMb} MB)
                      </div>
                      <a href={v.videoUrl} target="_blank" rel="noreferrer" className="text-hust-primary font-extrabold hover:underline">
                        Mở stream MP4
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4C: ADMIN CLASSROOMS & HOMEWORK */}
          {tab === 'classrooms' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3 text-xs">
                <h3 className="text-base font-extrabold text-hust-text-primary flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-hust-primary" /> Tạo Lớp Học & Giao Bài Tập Về Nhà
                </h3>
                <div className="grid sm:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    value={clsName}
                    onChange={(e) => setClsName(e.target.value)}
                    placeholder="Tên lớp (vd: Tiếng Nhật N5 K68-01)"
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-hust-border"
                  />
                  <select
                    value={clsLevel}
                    onChange={(e) => setClsLevel(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-hust-border font-bold"
                  >
                    {['N5', 'N4', 'N3', 'N2', 'N1'].map((lv) => (
                      <option key={lv} value={lv}>{lv}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!clsName.trim()) return;
                      try {
                        await v2Api.createAdminClassroom({ name: clsName, levelCode: clsLevel, description: clsDesc });
                        setClsName('');
                        setClsDesc('');
                        showToast('Đã tạo lớp học mới!', 'success');
                        void loadAll();
                      } catch (err) {
                        showToast(err instanceof Error ? err.message : 'Lỗi tạo lớp', 'error');
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-hust-primary text-white font-extrabold"
                  >
                    + Tạo lớp
                  </button>
                </div>
                <input
                  type="text"
                  value={clsDesc}
                  onChange={(e) => setClsDesc(e.target.value)}
                  placeholder="Mô tả lịch học / mục tiêu lớp (tùy chọn)..."
                  className="w-full px-3 py-2 rounded-xl border border-hust-border"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {classrooms.map((c) => (
                  <div key={c.id} className="bg-white rounded-2xl border border-hust-border p-4 shadow-xs space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-hust-soft-red text-hust-primary font-extrabold mr-1.5">{c.level_code}</span>
                        <span className="font-mono font-extrabold text-hust-text-secondary">Mã: {c.code}</span>
                        <h4 className="text-sm font-extrabold text-hust-text-primary mt-1">{c.name}</h4>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={assignTitle}
                        onChange={(e) => setAssignTitle(e.target.value)}
                        placeholder="Tên bài tập giao (vd: Hoàn thành Unit 1)"
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-hust-border"
                      />
                      <input
                        type="date"
                        value={assignDue}
                        onChange={(e) => setAssignDue(e.target.value)}
                        className="px-2 py-1.5 rounded-lg border border-hust-border"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!assignTitle.trim()) return;
                          await v2Api.addAdminAssignment(c.id, {
                            unitId: `unit-${c.level_code.toLowerCase()}-01`,
                            title: assignTitle,
                            dueDate: assignDue,
                          });
                          setAssignTitle('');
                          showToast('Đã giao bài tập cho lớp!', 'success');
                          void loadAll();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-gray-900 text-white font-extrabold"
                      >
                        Giao bài
                      </button>
                    </div>
                    {c.assignments.length > 0 && (
                      <ul className="space-y-1 pt-2 border-t border-hust-border">
                        {c.assignments.map((a) => (
                          <li key={a.id} className="flex justify-between text-[11px]">
                            <span className="font-bold text-hust-text-primary">📌 {a.title}</span>
                            <span className="text-hust-primary font-bold">Hạn: {a.due_date}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: AUDIT LOGS */}
          {tab === 'audit' && (
            <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-extrabold text-hust-text-primary">Nhật ký Kiểm toán Quản trị (Immutable Audit Logs)</h3>
              {auditLogs.length === 0 ? (
                <p className="text-xs text-hust-text-secondary py-6 text-center">Chưa có thao tác quản trị nào.</p>
              ) : (
                <div className="divide-y divide-hust-border text-xs">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="py-3 flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-hust-soft-red text-hust-primary font-extrabold mr-2">
                          {log.action}
                        </span>
                        <span className="font-bold text-hust-text-primary">
                          {log.admin_name} → {log.target_type}:{log.target_id}
                        </span>
                        <p className="text-hust-text-secondary mt-1">
                          <strong>Lý do:</strong> {log.reason}
                        </p>
                      </div>
                      <span className="text-[11px] text-hust-text-secondary">
                        {log.created_at.slice(0, 19).replace('T', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
