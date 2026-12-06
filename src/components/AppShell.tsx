import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Languages,
  FileText,
  PenTool,
  Headphones,
  RotateCcw,
  Gamepad2,
  ClipboardCheck,
  Flame,
  Trophy,
  Award,
  BarChart3,
  Bot,
  User as UserIcon,
  ShieldCheck,
  Search,
  Bell,
  Menu,
  X,
  LogOut,
  Coins,
  Sparkles,
  Check,
  Trash2,
  Zap,
  BookMarked,
  ScanSearch,
  Briefcase,
  Layers,
  Swords,
  Target,
  Type,
  Radio,
  Compass,
  Flower2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useStreak } from '../context/StreakContext.tsx';
import { learningApi } from '../api/learningApi.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { CelebrationModal } from './streak/CelebrationModal.tsx';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const PRIMARY_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Trang chủ', icon: <LayoutDashboard className="w-4 h-4" /> },
  { to: '/kana', label: 'Bảng chữ cái Kana', icon: <Type className="w-4 h-4" /> },
  { to: '/courses', label: 'Lộ trình N5–N1', icon: <BookOpen className="w-4 h-4" /> },
  { to: '/vocabulary', label: 'Từ vựng', icon: <Languages className="w-4 h-4" /> },
  { to: '/grammar', label: 'Ngữ pháp', icon: <FileText className="w-4 h-4" /> },
  { to: '/kanji', label: 'Kanji (KanjiVG)', icon: <PenTool className="w-4 h-4" /> },
  { to: '/skills', label: '4 Kỹ năng & Nói AI', icon: <Headphones className="w-4 h-4" /> },
  { to: '/expressions', label: 'Tượng thanh & Nghe nhiễu', icon: <Radio className="w-4 h-4" /> },
  { to: '/review', label: 'Ôn tập SRS', icon: <RotateCcw className="w-4 h-4" /> },
  { to: '/drills', label: 'Chia thể & Sổ lỗi', icon: <Zap className="w-4 h-4" /> },
  { to: '/reader', label: 'Đọc Báo (1 chạm)', icon: <BookMarked className="w-4 h-4" /> },
  { to: '/studio', label: 'Studio X-Ray & OCR', icon: <ScanSearch className="w-4 h-4" /> },
];

const GAMIFICATION_NAV: NavItem[] = [
  { to: '/japan-life', label: 'Sinh tồn, CV & In A4', icon: <Compass className="w-4 h-4" /> },
  { to: '/garden', label: 'Vườn Sakura & Pomodoro', icon: <Flower2 className="w-4 h-4" /> },
  { to: '/placement', label: 'Đầu vào & Lịch JLPT', icon: <Target className="w-4 h-4" /> },
  { to: '/career', label: 'Phỏng vấn & Kính ngữ', icon: <Briefcase className="w-4 h-4" /> },
  { to: '/decks', label: 'Thẻ Chuyên ngành', icon: <Layers className="w-4 h-4" /> },
  { to: '/arena', label: 'Đấu 1v1 & Clans', icon: <Swords className="w-4 h-4" /> },
  { to: '/games', label: '18 Trò chơi', icon: <Gamepad2 className="w-4 h-4" /> },
  { to: '/jlpt/mock-tests', label: 'Thi thử JLPT (10 đề)', icon: <ClipboardCheck className="w-4 h-4" /> },
  { to: '/streak', label: 'Daily Streak', icon: <Flame className="w-4 h-4" /> },
  { to: '/rewards', label: 'Phần thưởng', icon: <Trophy className="w-4 h-4" /> },
  { to: '/achievements', label: 'Thành tựu', icon: <Award className="w-4 h-4" /> },
  { to: '/analytics', label: 'Phân tích học', icon: <BarChart3 className="w-4 h-4" /> },
  { to: '/ai-tutor', label: 'AI Sensei', icon: <Bot className="w-4 h-4" /> },
];

const MOBILE_BOTTOM_NAV = [
  { to: '/dashboard', label: 'Trang chủ', icon: <LayoutDashboard className="w-5 h-5" /> },
  { to: '/courses', label: 'Bài học', icon: <BookOpen className="w-5 h-5" /> },
  { to: '/games', label: 'Trò chơi', icon: <Gamepad2 className="w-5 h-5" /> },
  { to: '/streak', label: 'Streak', icon: <Flame className="w-5 h-5" /> },
  { to: '/profile', label: 'Hồ sơ', icon: <UserIcon className="w-5 h-5" /> },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    isGuest,
    isAdmin,
    notifications,
    markNotificationRead,
    deleteNotification,
    logout,
    toast,
  } = useAuth();
  const { streak } = useStreak();
  const navigate = useNavigate();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<
    Array<{ category: string; title: string; subtitle: string; to: string }>
  >([]);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.is_read === 0).length;

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        setSearching(true);
        const res = await learningApi.globalSearch(trimmed);
        setSearchResults(res.results);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchResults([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderNavLink = (item: NavItem) => (
    <NavLink
      key={item.to}
      to={item.to}
      onClick={() => setDrawerOpen(false)}
      className={({ isActive }) =>
        `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
          isActive
            ? 'bg-hust-soft-red text-hust-primary'
            : 'text-hust-text-secondary hover:bg-hust-bg-secondary hover:text-hust-text-primary'
        }`
      }
    >
      {item.icon}
      <span>{item.label}</span>
    </NavLink>
  );

  return (
    <div className="min-h-screen bg-hust-bg-secondary text-hust-text-primary flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-hust-border fixed inset-y-0 left-0 z-30">
        <Link to="/dashboard" className="flex items-center gap-3 px-5 py-4 border-b border-hust-border">
          <BrandLogo size="sm" />
          <div className="min-w-0">
            <p className="text-base font-extrabold text-hust-text-primary leading-tight">
              HUST <span className="text-hust-primary">Nihongo</span>
            </p>
            <p className="text-[10px] font-semibold text-hust-text-secondary truncate">
              Master Japanese. One Day at a Time.
            </p>
          </div>
        </Link>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <div>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-hust-text-secondary">
              Học tập N5 – N1
            </p>
            <div className="space-y-0.5">{PRIMARY_NAV.map(renderNavLink)}</div>
          </div>

          <div>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-hust-text-secondary">
              Luyện tập & Động lực
            </p>
            <div className="space-y-0.5">{GAMIFICATION_NAV.map(renderNavLink)}</div>
          </div>

          <div>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-hust-text-secondary">
              Tài khoản
            </p>
            <div className="space-y-0.5">
              {renderNavLink({ to: '/profile', label: 'Hồ sơ & Cài đặt', icon: <UserIcon className="w-4 h-4" /> })}
              {isAdmin &&
                renderNavLink({ to: '/admin', label: 'Admin CMS', icon: <ShieldCheck className="w-4 h-4" /> })}
            </div>
          </div>
        </nav>

        <div className="p-3.5 border-t border-hust-border bg-hust-bg-secondary/60">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-hust-text-primary truncate">
                {user?.display_name || 'Học viên'}
              </p>
              <p className="text-[11px] text-hust-text-secondary truncate">
                {user?.current_level || 'N5'} → {user?.target_level || 'N1'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-white text-hust-text-secondary hover:text-hust-primary transition-colors"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] text-hust-text-secondary text-center font-medium">
            Code by: Cuongdev1108
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/45" onClick={() => setDrawerOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl z-10">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-hust-border">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="sm" />
                <span className="font-extrabold text-sm">
                  HUST <span className="text-hust-primary">Nihongo</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-hust-bg-secondary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              <div className="space-y-0.5">{PRIMARY_NAV.map(renderNavLink)}</div>
              <div className="space-y-0.5 border-t border-hust-border pt-3">{GAMIFICATION_NAV.map(renderNavLink)}</div>
              <div className="space-y-0.5 border-t border-hust-border pt-3">
                {renderNavLink({ to: '/profile', label: 'Hồ sơ & Cài đặt', icon: <UserIcon className="w-4 h-4" /> })}
                {isAdmin &&
                  renderNavLink({ to: '/admin', label: 'Admin CMS', icon: <ShieldCheck className="w-4 h-4" /> })}
              </div>
            </div>
            <div className="p-3 border-t border-hust-border flex items-center justify-between">
              <span className="text-[11px] font-medium text-hust-text-secondary">Code by: Cuongdev1108</span>
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs font-bold text-hust-primary inline-flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" /> Đăng xuất
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-hust-border px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 max-w-md" ref={searchRef}>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-hust-border text-hust-text-primary"
              aria-label="Mở menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-hust-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm từ vựng, ngữ pháp, Kanji, bài học..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-hust-bg-secondary border border-hust-border text-sm focus:outline-none focus:border-hust-primary focus:bg-white transition-colors"
              />
              {(searchResults.length > 0 || searching) && searchQuery.trim().length >= 2 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl border border-hust-border shadow-xl overflow-hidden z-40 max-h-80 overflow-y-auto">
                  {searching ? (
                    <div className="p-3 text-xs text-hust-text-secondary">Đang tìm kiếm...</div>
                  ) : (
                    searchResults.map((r, i) => (
                      <button
                        key={`${r.to}-${i}`}
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSearchResults([]);
                          navigate(r.to);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-hust-light-red border-b border-hust-border last:border-b-0 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-hust-text-primary truncate">{r.title}</p>
                          <p className="text-xs text-hust-text-secondary truncate">{r.subtitle}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-hust-soft-red text-hust-primary shrink-0">
                          {r.category}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Status Pills */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <Link
              to="/streak"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-hust-light-red border border-red-200 text-hust-primary text-xs font-extrabold hover:bg-hust-soft-red transition-colors"
              title="Chuỗi ngày học liên tiếp"
            >
              <Flame className="w-4 h-4 fill-orange-400" />
              <span>{streak?.currentStreak ?? user?.current_streak ?? 0}</span>
            </Link>

            <Link
              to="/rewards"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold hover:bg-amber-100 transition-colors"
              title="Kinh nghiệm XP"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{user?.xp ?? 0} XP</span>
            </Link>

            <Link
              to="/rewards"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-hust-bg-secondary border border-hust-border text-hust-text-primary text-xs font-bold"
              title="Coin thưởng"
            >
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span>{user?.coins ?? 0}</span>
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl border border-hust-border hover:bg-hust-bg-secondary text-hust-text-primary"
                aria-label="Thông báo"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-hust-primary text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white rounded-2xl border border-hust-border shadow-xl z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-hust-border flex items-center justify-between">
                    <span className="text-sm font-bold text-hust-text-primary">Thông báo ({unreadCount} mới)</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-hust-text-secondary hover:text-hust-primary"
                    >
                      Đóng
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-hust-border">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-hust-text-secondary text-center">Chưa có thông báo nào.</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3.5 text-xs ${n.is_read === 0 ? 'bg-hust-light-red/50' : 'bg-white'}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-bold text-hust-text-primary">{n.title}</p>
                            <div className="flex items-center gap-1 shrink-0">
                              {n.is_read === 0 && (
                                <button
                                  type="button"
                                  onClick={() => void markNotificationRead(n.id)}
                                  className="p-1 rounded hover:bg-white text-emerald-600"
                                  title="Đánh dấu đã đọc"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void deleteNotification(n.id)}
                                className="p-1 rounded hover:bg-white text-hust-text-secondary hover:text-hust-primary"
                                title="Xóa"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="text-hust-text-secondary mt-1 leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Guest Mode Upgrade Banner */}
        {isGuest && (
          <div className="bg-hust-light-red border-b border-red-200 px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-hust-text-primary">
              Bạn đang ở <strong>Chế độ Khách (Guest Mode)</strong>. Tạo tài khoản để lưu tiến trình, đồng bộ đa thiết bị và mở khóa Daily Streak!
            </span>
            <Link
              to="/register"
              className="px-3 py-1 rounded-lg bg-hust-primary text-white font-bold hover:bg-hust-primary-hover"
            >
              Đăng ký miễn phí
            </Link>
          </div>
        )}

        {/* Page Main Content */}
        <main className="flex-1 p-4 lg:p-6 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">{children}</main>

        {/* Footer */}
        <footer className="hidden lg:flex items-center justify-between px-6 py-3.5 border-t border-hust-border bg-white text-xs text-hust-text-secondary">
          <span>HUST Nihongo — Mỗi ngày một bước – Chinh phục tiếng Nhật từ N5 đến N1.</span>
          <span className="font-semibold text-hust-text-primary">Code by: Cuongdev1108</span>
        </footer>
      </div>

      {/* Mobile Bottom Navigation (5 items) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-hust-border z-30 flex items-center justify-around py-1.5 px-1">
        {MOBILE_BOTTOM_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-bold transition-colors ${
                isActive ? 'text-hust-primary' : 'text-hust-text-secondary'
              }`
            }
          >
            {item.icon}
            <span className="mt-0.5">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Global Toast */}
      {toast && (
        <div
          className={`fixed bottom-20 lg:bottom-6 right-4 z-50 px-4 py-3 rounded-2xl shadow-lg border text-sm font-semibold animate-fade-in max-w-sm ${
            toast.tone === 'success'
              ? 'bg-emerald-600 text-white border-emerald-700'
              : toast.tone === 'error'
              ? 'bg-hust-error text-white border-red-700'
              : 'bg-hust-text-primary text-white border-gray-800'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Global Streak & Milestone Celebration Modal */}
      <CelebrationModal />
    </div>
  );
};
