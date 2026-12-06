import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Download,
  Flame,
  Info,
  KeyRound,
  LogOut,
  MonitorSmartphone,
  Save,
  Shield,
  Trash2,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { authApi } from '../api/authApi.ts';
import type { JlptLevelCode, UserSessionInfo } from '../types/index.ts';

type ProfileTab = 'profile' | 'security' | 'notifications' | 'about';

const TIMEZONES = [
  'Asia/Ho_Chi_Minh',
  'Asia/Tokyo',
  'Asia/Singapore',
  'Asia/Seoul',
  'UTC',
  'Europe/London',
  'America/New_York',
];

export function ProfilePage() {
  const {
    user,
    settings,
    isGuest,
    updateUserLocal,
    updateSettings,
    logout,
    logoutAll,
    showToast,
  } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<ProfileTab>('profile');

  // Edit profile state
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [studyGoal, setStudyGoal] = useState(user?.study_goal || '');
  const [currentLevel, setCurrentLevel] = useState<JlptLevelCode>(user?.current_level || 'N5');
  const [targetLevel, setTargetLevel] = useState<JlptLevelCode>(user?.target_level || 'N3');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(user?.daily_target_minutes || 20);
  const [jlptTargetDate, setJlptTargetDate] = useState(user?.jlpt_target_date || '');
  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Ho_Chi_Minh');
  const [savingProfile, setSavingProfile] = useState(false);

  // Security & Sessions
  const [sessions, setSessions] = useState<UserSessionInfo[]>([]);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [deletePassword, setDeletePassword] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.full_name);
      setDisplayName(user.display_name);
      setStudyGoal(user.study_goal || '');
      setCurrentLevel(user.current_level);
      setTargetLevel(user.target_level);
      setDailyGoalMinutes(user.daily_target_minutes);
      setJlptTargetDate(user.jlpt_target_date || '');
      setTimezone(user.timezone || 'Asia/Ho_Chi_Minh');
    }
  }, [user]);

  useEffect(() => {
    if (tab === 'security' && !isGuest && user) {
      authApi
        .getSessions()
        .then((res) => setSessions(res.sessions))
        .catch(() => {});
    }
  }, [tab, isGuest, user]);

  if (!user) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isGuest) {
      showToast('Hãy đăng ký tài khoản để lưu hồ sơ lâu dài.', 'info');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await authApi.updateProfile({
        fullName,
        displayName,
        studyGoal,
        currentLevel,
        targetLevel,
        dailyTargetMinutes: Number(dailyGoalMinutes),
        jlptTargetDate,
        timezone,
      });
      updateUserLocal(res.user);
      showToast('Đã cập nhật hồ sơ cá nhân thành công!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi cập nhật hồ sơ.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authApi.changePassword({ oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Đổi mật khẩu thất bại.', 'error');
    }
  };

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authApi.changeEmail({ newEmail, password: emailPassword });
      updateUserLocal(res.user);
      setNewEmail('');
      setEmailPassword('');
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Đổi email thất bại.', 'error');
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await authApi.revokeSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      showToast('Đã thu hồi phiên đăng nhập.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể thu hồi phiên.', 'error');
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!window.confirm('Bạn có chắc chắn muốn xóa vĩnh viễn tài khoản HUST Nihongo này?')) {
      return;
    }
    try {
      await authApi.deleteAccount(deletePassword);
      await logout();
      navigate('/', { replace: true });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xóa tài khoản thất bại.', 'error');
    }
  };

  const handleExport = async () => {
    if (isGuest) {
      showToast('Chế độ khách chưa có dữ liệu tài khoản để xuất.', 'info');
      return;
    }
    try {
      const res = await authApi.exportData();
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hust-nihongo-${user.id}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Đã xuất bản sao dữ liệu cá nhân (JSON).', 'success');
    } catch {
      showToast('Không thể xuất dữ liệu lúc này.', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header Summary Card */}
      <section className="bg-white border border-[#E8EAED] rounded-2xl p-6 shadow-hust-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#C8102E] text-white font-black text-2xl flex items-center justify-center shrink-0">
              {user.display_name.charAt(0).toUpperCase()}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-[#202124]">{user.display_name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FCEBED] text-[#C8102E]">
                  Level {user.learning_level}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F7F8FA] border border-[#E8EAED] text-[#202124]">
                  {user.current_level} → {user.target_level}
                </span>
              </div>
              <p className="text-xs text-[#737780]">
                {user.full_name} · {user.email} · Tham gia: {user.created_at.slice(0, 10)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleExport()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#F7F8FA] hover:bg-[#E8EAED]/60 border border-[#E8EAED] rounded-xl"
            >
              <Download className="w-3.5 h-3.5 text-[#C8102E]" />
              Xuất dữ liệu
            </button>
            <button
              type="button"
              onClick={() => void logout().then(() => navigate('/'))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#DC3545] bg-[#FFF5F6] hover:bg-[#FCEBED] border border-[#DC3545]/20 rounded-xl"
            >
              <LogOut className="w-3.5 h-3.5" />
              Đăng xuất
            </button>
          </div>
        </div>

        {/* Personal Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 mt-5 pt-5 border-t border-[#E8EAED]">
          {[
            { label: 'Streak hiện tại', val: `${user.current_streak} ngày`, icon: Flame, tone: 'text-[#C8102E]' },
            { label: 'Streak kỷ lục', val: `${user.longest_streak} ngày`, icon: Trophy, tone: 'text-[#F2A900]' },
            { label: 'Tổng XP', val: `${user.xp}`, icon: Shield, tone: 'text-[#202124]' },
            { label: 'Ngày đã học', val: `${user.total_study_days}`, icon: BookOpen, tone: 'text-[#16A36A]' },
            { label: 'Từ học / Thuộc', val: `${user.words_learned}/${user.words_mastered}`, icon: BookOpen, tone: 'text-[#202124]' },
            { label: 'Bài hoàn thành', val: `${user.lessons_completed}`, icon: BookOpen, tone: 'text-[#C8102E]' },
          ].map((m) => (
            <div key={m.label} className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E8EAED]">
              <p className="text-[11px] text-[#737780]">{m.label}</p>
              <p className={`text-base font-extrabold font-mono tabular-nums mt-0.5 ${m.tone}`}>
                {m.val}
              </p>
            </div>
          ))}
        </div>
      </section>

      {isGuest && (
        <div className="p-4 rounded-2xl bg-[#FFF5F6] border border-[#C8102E]/30 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[#202124]">
            Bạn đang ở <strong>Chế độ khách</strong>. Đăng ký tài khoản để đồng bộ Daily Streak, XP và lịch sử học tập lâu dài.
          </span>
          <Link
            to="/register"
            className="px-4 py-2 rounded-xl bg-[#C8102E] hover:bg-[#A80E27] text-white font-bold"
          >
            Tạo tài khoản miễn phí
          </Link>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['profile', 'Hồ sơ & Mục tiêu', UserIcon],
            ['security', 'Bảo mật & Phiên', KeyRound],
            ['notifications', 'Thông báo & Trải nghiệm', Bell],
            ['about', 'Thông tin ứng dụng', Info],
          ] as [ProfileTab, string, typeof UserIcon][]
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl border transition-colors ${
              tab === id
                ? 'bg-[#C8102E] text-white border-[#C8102E]'
                : 'bg-white text-[#202124] border-[#E8EAED] hover:border-[#C8102E]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: EDIT PROFILE */}
      {tab === 'profile' && (
        <form
          onSubmit={(e) => void handleSaveProfile(e)}
          className="bg-white border border-[#E8EAED] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-[#202124]">Chỉnh sửa thông tin cá nhân</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="pf-fullname" className="text-xs font-bold text-[#202124]">
                Họ và tên
              </label>
              <input
                id="pf-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="pf-display" className="text-xs font-bold text-[#202124]">
                Tên hiển thị
              </label>
              <input
                id="pf-display"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="pf-goal" className="text-xs font-bold text-[#202124]">
                Mục tiêu học tiếng Nhật
              </label>
              <input
                id="pf-goal"
                type="text"
                value={studyGoal}
                onChange={(e) => setStudyGoal(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="pf-cur" className="text-xs font-bold text-[#202124]">
                Trình độ hiện tại
              </label>
              <select
                id="pf-cur"
                value={currentLevel}
                onChange={(e) => setCurrentLevel(e.target.value as JlptLevelCode)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
              >
                {(['N5', 'N4', 'N3', 'N2', 'N1'] as JlptLevelCode[]).map((l) => (
                  <option key={l} value={l}>
                    JLPT {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="pf-target" className="text-xs font-bold text-[#202124]">
                Mục tiêu JLPT
              </label>
              <select
                id="pf-target"
                value={targetLevel}
                onChange={(e) => setTargetLevel(e.target.value as JlptLevelCode)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
              >
                {(['N5', 'N4', 'N3', 'N2', 'N1'] as JlptLevelCode[]).map((l) => (
                  <option key={l} value={l}>
                    JLPT {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="pf-date" className="text-xs font-bold text-[#202124]">
                Ngày dự kiến thi JLPT
              </label>
              <input
                id="pf-date"
                type="date"
                value={jlptTargetDate}
                onChange={(e) => setJlptTargetDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="pf-tz" className="text-xs font-bold text-[#202124]">
                Múi giờ (tối đa đổi 1 lần/24h)
              </label>
              <select
                id="pf-tz"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="pf-min" className="text-xs font-bold text-[#202124]">
                Thời gian học mỗi ngày: <strong className="font-mono">{dailyGoalMinutes} phút</strong>
              </label>
              <input
                id="pf-min"
                type="range"
                min={5}
                max={180}
                step={5}
                value={dailyGoalMinutes}
                onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                className="w-full accent-[#C8102E]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile || isGuest}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#C8102E] hover:bg-[#A80E27] rounded-xl disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi hồ sơ'}
          </button>
        </form>
      )}

      {/* TAB 2: SECURITY & SESSION MANAGEMENT */}
      {tab === 'security' && !isGuest && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <form
              onSubmit={(e) => void handleChangePassword(e)}
              className="bg-white border border-[#E8EAED] rounded-2xl p-6 space-y-3"
            >
              <h2 className="text-base font-bold text-[#202124]">Đổi mật khẩu</h2>
              <input
                type="password"
                required
                placeholder="Mật khẩu hiện tại"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
              />
              <input
                type="password"
                required
                placeholder="Mật khẩu mới (≥ 8 ký tự, chữ & số)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
              />
              <button
                type="submit"
                className="w-full py-2.5 text-xs font-bold text-white bg-[#C8102E] hover:bg-[#A80E27] rounded-xl"
              >
                Cập nhật mật khẩu
              </button>
            </form>

            <form
              onSubmit={(e) => void handleChangeEmail(e)}
              className="bg-white border border-[#E8EAED] rounded-2xl p-6 space-y-3"
            >
              <h2 className="text-base font-bold text-[#202124]">Đổi địa chỉ email</h2>
              <input
                type="email"
                required
                placeholder="Email mới"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
              />
              <input
                type="password"
                required
                placeholder="Nhập mật khẩu hiện tại để xác nhận"
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
              />
              <button
                type="submit"
                className="w-full py-2.5 text-xs font-bold text-white bg-[#202124] hover:bg-neutral-800 rounded-xl"
              >
                Cập nhật email
              </button>
            </form>
          </div>

          {/* Active Sessions */}
          <section className="bg-white border border-[#E8EAED] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MonitorSmartphone className="w-5 h-5 text-[#C8102E]" />
                <h2 className="text-base font-bold text-[#202124]">
                  Quản lý phiên đăng nhập ({sessions.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => void logoutAll().then(() => navigate('/login'))}
                className="px-3.5 py-2 text-xs font-bold text-[#DC3545] bg-[#FFF5F6] border border-[#DC3545]/30 rounded-xl hover:bg-[#FCEBED]"
              >
                Đăng xuất tất cả thiết bị
              </button>
            </div>

            <div className="divide-y divide-[#E8EAED]">
              {sessions.map((s) => (
                <div key={s.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-[#202124] truncate">
                      {s.device_info || 'Web Browser'}{' '}
                      {s.isCurrent && (
                        <span className="ml-1 px-2 py-0.5 rounded-full bg-[#16A36A]/10 text-[#16A36A] text-[10px]">
                          Thiết bị hiện tại
                        </span>
                      )}
                    </p>
                    <p className="text-[#737780]">
                      Hoạt động gần nhất: {s.last_active_at} · IP: {s.ip_address || 'local'}
                    </p>
                  </div>
                  {!s.isCurrent && (
                    <button
                      type="button"
                      onClick={() => void handleRevokeSession(s.id)}
                      className="px-3 py-1.5 font-bold text-[#DC3545] border border-[#E8EAED] rounded-lg hover:border-[#DC3545]"
                    >
                      Thu hồi
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Delete Account */}
          {user.role !== 'admin' && (
            <form
              onSubmit={(e) => void handleDeleteAccount(e)}
              className="bg-[#FFF5F6] border border-[#DC3545]/30 rounded-2xl p-6 space-y-3"
            >
              <h2 className="text-base font-bold text-[#DC3545] flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                Xóa tài khoản vĩnh viễn
              </h2>
              <p className="text-xs text-[#737780]">
                Hành động này sẽ vô hiệu hóa tài khoản và đăng xuất mọi thiết bị. Hãy xuất bản sao dữ liệu trước nếu cần.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  required
                  placeholder="Nhập mật khẩu để xác nhận xóa"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  className="flex-1 px-3.5 py-2 text-sm bg-white border border-[#DC3545]/30 rounded-xl"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#DC3545] hover:bg-red-700 rounded-xl whitespace-nowrap"
                >
                  Xác nhận xóa tài khoản
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 3: NOTIFICATIONS & ACCESSIBILITY */}
      {tab === 'notifications' && (
        <section className="bg-white border border-[#E8EAED] rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-bold text-[#202124]">Cấu hình nhắc học & Trải nghiệm</h2>

          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E8EAED] cursor-pointer">
              <div>
                <p className="text-sm font-bold text-[#202124]">Nhắc học giữ Daily Streak</p>
                <p className="text-xs text-[#737780]">
                  Nhắc nhở nhẹ nhàng nếu hôm nay bạn chưa hoàn thành bài học (tôn trọng giờ yên tĩnh).
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.streakReminderEnabled}
                onChange={(e) => void updateSettings({ streakReminderEnabled: e.target.checked })}
                className="accent-[#C8102E] w-5 h-5"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#202124]">Giờ nhắc học</label>
                <input
                  type="time"
                  value={settings.reminderTime}
                  onChange={(e) => void updateSettings({ reminderTime: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#202124]">Bắt đầu giờ yên tĩnh</label>
                <input
                  type="time"
                  value={settings.quietHoursStart}
                  onChange={(e) => void updateSettings({ quietHoursStart: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#202124]">Kết thúc giờ yên tĩnh</label>
                <input
                  type="time"
                  value={settings.quietHoursEnd}
                  onChange={(e) => void updateSettings({ quietHoursEnd: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl"
                />
              </div>
            </div>

            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E8EAED] cursor-pointer">
              <div>
                <p className="text-sm font-bold text-[#202124]">Giảm chuyển động (Reduce Motion)</p>
                <p className="text-xs text-[#737780]">
                  Tắt các hiệu ứng chuyển động mạnh và pháo giấy để tối ưu pin và sự tập trung.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.reduceMotion}
                onChange={(e) => void updateSettings({ reduceMotion: e.target.checked })}
                className="accent-[#C8102E] w-5 h-5"
              />
            </label>

            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E8EAED] cursor-pointer">
              <div>
                <p className="text-sm font-bold text-[#202124]">Phản hồi rung (Haptic Feedback)</p>
                <p className="text-xs text-[#737780]">Rung nhẹ trên thiết bị hỗ trợ khi trả lời đúng/sai.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.hapticEnabled}
                onChange={(e) => void updateSettings({ hapticEnabled: e.target.checked })}
                className="accent-[#C8102E] w-5 h-5"
              />
            </label>

            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E8EAED] cursor-pointer">
              <div>
                <p className="text-sm font-bold text-[#202124]">Hiển thị phiên âm Romaji mặc định</p>
                <p className="text-xs text-[#737780]">Hữu ích cho người mới bắt đầu trình độ N5.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.showRomaji}
                onChange={(e) => void updateSettings({ showRomaji: e.target.checked })}
                className="accent-[#C8102E] w-5 h-5"
              />
            </label>
          </div>
        </section>
      )}

      {/* TAB 4: ABOUT APPLICATION (Mandatory Brand & Credit) */}
      {tab === 'about' && (
        <section className="bg-white border border-[#E8EAED] rounded-2xl p-8 text-center space-y-4">
          <img
            src="/logo.png"
            alt="Logo Đại học Bách Khoa — HUST Nihongo"
            className="h-24 w-auto object-contain mx-auto"
          />
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-[#202124]">
              HUST <span className="text-[#C8102E]">Nihongo</span>
            </h2>
            <p className="text-xs font-extrabold text-[#C8102E] uppercase tracking-widest">
              Master Japanese. One Day at a Time.
            </p>
            <p className="text-sm text-[#737780]">
              Mỗi ngày một bước – Chinh phục tiếng Nhật từ N5 đến N1.
            </p>
          </div>

          <div className="max-w-md mx-auto p-4 rounded-2xl bg-[#FFF5F6] border border-[#FCEBED] space-y-2 text-xs">
            <p className="font-extrabold text-[#C8102E] text-sm">Code by: Cuongdev1108</p>
            <p className="text-[#737780]">Phiên bản ứng dụng: <strong>1.0.0</strong> (Production Architecture)</p>
            <p className="text-[#737780]">
              Nền tảng EdTech học tiếng Nhật toàn diện: Lộ trình N5–N1, Từ vựng SRS SM-2, 18 Trò chơi tương tác, 4 Kỹ năng, Daily Streak & Thi thử JLPT.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
