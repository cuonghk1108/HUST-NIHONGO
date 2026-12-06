import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi.ts';
import { setAccessToken } from '../api/client.ts';
import type { NotificationItem, User, UserSettings } from '../types/index.ts';

const GUEST_MODE_KEY = 'hust_nihongo_guest_v2';
const GUEST_VOCAB_KEY = 'hust_nihongo_guest_vocab_v2';

// Module-level single-flight promise so React StrictMode double-mount never triggers duplicate refresh rotation
let bootstrapRefreshPromise: ReturnType<typeof authApi.refresh> | null = null;
function singleFlightBootstrapRefresh() {
  if (!bootstrapRefreshPromise) {
    bootstrapRefreshPromise = authApi.refresh().finally(() => {
      window.setTimeout(() => {
        bootstrapRefreshPromise = null;
      }, 1000);
    });
  }
  return bootstrapRefreshPromise;
}

const DEFAULT_SETTINGS: UserSettings = {
  streakReminderEnabled: true,
  reminderTime: '20:00',
  quietHoursStart: '22:30',
  quietHoursEnd: '07:00',
  reduceMotion: false,
  hapticEnabled: true,
  showRomaji: true,
};

function createGuestUser(): User {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Ho_Chi_Minh';
  return {
    id: 'guest-trial',
    email: 'guest@hust-nihongo.local',
    display_name: 'Khách trải nghiệm',
    full_name: 'Khách trải nghiệm HUST',
    role: 'user',
    is_verified: 1,
    profile_completed: 1,
    status: 'active',
    created_at: new Date().toISOString(),
    avatar_url: '',
    study_goal: 'Trải nghiệm thử HUST Nihongo',
    current_level: 'N5',
    target_level: 'N3',
    daily_target_minutes: 20,
    jlpt_target_date: '',
    timezone: tz,
    xp: 0,
    coins: 0,
    learning_level: 1,
    total_study_minutes: 0,
    words_learned: 0,
    words_mastered: 0,
    lessons_completed: 0,
    current_streak: 0,
    longest_streak: 0,
    total_study_days: 0,
    last_active_date: null,
    streak_freezes_left: 0,
  };
}

export interface ToastState {
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface AuthContextType {
  user: User | null;
  settings: UserSettings;
  notifications: NotificationItem[];
  isAuthReady: boolean;
  isLoading: boolean;
  isGuest: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  toast: ToastState | null;
  showToast: (text: string, tone?: ToastState['tone']) => void;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<User>;
  register: (data: {
    fullName: string;
    displayName: string;
    email: string;
    password: string;
    confirmPassword: string;
    agreeTerms: boolean;
    agreePrivacy?: boolean;
    targetLevel?: string;
    currentLevel?: string;
  }) => Promise<{ user: User; requiresVerification?: boolean; devVerificationCode?: string }>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUserLocal: (patch: Partial<User>) => void;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  enterGuestMode: () => void;
  trackGuestVocab: (vocabId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((text: string, tone: ToastState['tone'] = 'info') => {
    setToast({ text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Apply Reduce Motion preference to root HTML element
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
  }, [settings.reduceMotion]);

  const loadNotificationsAndSettings = useCallback(async () => {
    try {
      const [meRes, notifRes] = await Promise.all([
        authApi.getMe(),
        authApi.getNotifications(),
      ]);
      setUser(meRes.user);
      if (meRes.settings) setSettings(meRes.settings);
      setNotifications(notifRes.notifications || []);
    } catch {
      // Ignore secondary refresh error
    }
  }, []);

  // Bootstrap session via HttpOnly refresh cookie (no localStorage token!)
  useEffect(() => {
    let active = true;
    async function bootstrapSession() {
      try {
        const res = await singleFlightBootstrapRefresh();
        if (!active) return;
        setAccessToken(res.tokens.accessToken);
        setUser(res.user);
        setIsGuest(false);
        sessionStorage.removeItem(GUEST_MODE_KEY);
        await loadNotificationsAndSettings();
      } catch {
        if (!active) return;
        setAccessToken(null);
        if (sessionStorage.getItem(GUEST_MODE_KEY) === 'true') {
          setIsGuest(true);
          setUser(createGuestUser());
        } else {
          setIsGuest(false);
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
          setIsAuthReady(true);
        }
      }
    }
    void bootstrapSession();
    return () => {
      active = false;
    };
  }, [loadNotificationsAndSettings]);

  const flushGuestMergeIfAny = useCallback(async () => {
    try {
      const raw = sessionStorage.getItem(GUEST_VOCAB_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { viewed?: string[]; favs?: string[] };
      if ((parsed.viewed?.length || 0) > 0 || (parsed.favs?.length || 0) > 0) {
        await authApi.mergeGuest({
          viewedVocabIds: parsed.viewed || [],
          favoriteVocabIds: parsed.favs || [],
        });
      }
      sessionStorage.removeItem(GUEST_VOCAB_KEY);
    } catch {
      // Ignore invalid guest cache
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string, rememberMe = true) => {
      setIsLoading(true);
      try {
        const res = await authApi.login({ email, password, rememberMe });
        setAccessToken(res.tokens.accessToken);
        sessionStorage.removeItem(GUEST_MODE_KEY);
        setIsGuest(false);
        setUser(res.user);
        await flushGuestMergeIfAny();
        await loadNotificationsAndSettings();
        return res.user;
      } finally {
        setIsLoading(false);
      }
    },
    [flushGuestMergeIfAny, loadNotificationsAndSettings]
  );

  const register = useCallback(
    async (data: {
      fullName: string;
      displayName: string;
      email: string;
      password: string;
      confirmPassword: string;
      agreeTerms: boolean;
      agreePrivacy?: boolean;
      targetLevel?: string;
      currentLevel?: string;
    }) => {
      setIsLoading(true);
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Ho_Chi_Minh';
        const res = await authApi.register({ ...data, timezone: tz });
        setAccessToken(res.tokens.accessToken);
        sessionStorage.removeItem(GUEST_MODE_KEY);
        setIsGuest(false);
        setUser(res.user);
        await flushGuestMergeIfAny();
        await loadNotificationsAndSettings();
        return {
          user: res.user,
          requiresVerification: res.requiresVerification,
          devVerificationCode: res.devVerificationCode,
        };
      } finally {
        setIsLoading(false);
      }
    },
    [flushGuestMergeIfAny, loadNotificationsAndSettings]
  );

  const logout = useCallback(async () => {
    try {
      if (!isGuest && user) {
        await authApi.logout();
      }
    } catch {
      // Proceed with local cleanup even if token already expired
    } finally {
      setAccessToken(null);
      sessionStorage.removeItem(GUEST_MODE_KEY);
      setIsGuest(false);
      setUser(null);
      setNotifications([]);
      setSettings(DEFAULT_SETTINGS);
      showToast('Bạn đã đăng xuất an toàn.', 'info');
    }
  }, [isGuest, user, showToast]);

  const logoutAll = useCallback(async () => {
    try {
      if (!isGuest && user) {
        await authApi.logoutAll();
      }
    } finally {
      setAccessToken(null);
      sessionStorage.removeItem(GUEST_MODE_KEY);
      setIsGuest(false);
      setUser(null);
      setNotifications([]);
      showToast('Đã đăng xuất khỏi tất cả các thiết bị.', 'info');
    }
  }, [isGuest, user, showToast]);

  const refreshUser = useCallback(async () => {
    if (isGuest || !user) return;
    await loadNotificationsAndSettings();
  }, [isGuest, user, loadNotificationsAndSettings]);

  const updateUserLocal = useCallback((patch: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : null));
  }, []);

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      if (isGuest || !user) return;
      const res = await authApi.updateSettings(patch);
      setSettings(res.settings);
    },
    [isGuest, user]
  );

  const markNotificationRead = useCallback(
    async (id: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n)));
      if (!isGuest && user) {
        await authApi.markNotificationRead(id);
      }
    },
    [isGuest, user]
  );

  const deleteNotification = useCallback(
    async (id: string) => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (!isGuest && user) {
        await authApi.deleteNotification(id);
      }
    },
    [isGuest, user]
  );

  const enterGuestMode = useCallback(() => {
    sessionStorage.setItem(GUEST_MODE_KEY, 'true');
    setIsGuest(true);
    setUser(createGuestUser());
    setNotifications([
      {
        id: 'guest-info',
        type: 'system',
        title: 'Chế độ khám phá (Guest Mode)',
        message: 'Đăng ký tài khoản miễn phí để lưu Daily Streak, phần thưởng và đồng bộ tiến độ giữa các thiết bị.',
        is_read: 0,
        created_at: new Date().toISOString(),
      },
    ]);
    showToast('Đang ở chế độ khám phá thử. Đăng nhập để lưu Streak & tiến độ dài hạn.', 'info');
  }, [showToast]);

  const trackGuestVocab = useCallback(
    (vocabId: string) => {
      if (!isGuest) return;
      try {
        const raw = sessionStorage.getItem(GUEST_VOCAB_KEY);
        const cur = raw ? (JSON.parse(raw) as { viewed: string[]; favs: string[] }) : { viewed: [], favs: [] };
        if (!cur.viewed.includes(vocabId)) {
          cur.viewed.push(vocabId);
          sessionStorage.setItem(GUEST_VOCAB_KEY, JSON.stringify(cur));
        }
      } catch {
        // Ignore storage error
      }
    },
    [isGuest]
  );

  const isAuthenticated = Boolean(user && !isGuest);
  const isAdmin = Boolean(isAuthenticated && user?.role === 'admin');

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      settings,
      notifications,
      isAuthReady,
      isLoading,
      isGuest,
      isAuthenticated,
      isAdmin,
      toast,
      showToast,
      login,
      register,
      logout,
      logoutAll,
      refreshUser,
      updateUserLocal,
      updateSettings,
      markNotificationRead,
      deleteNotification,
      enterGuestMode,
      trackGuestVocab,
    }),
    [
      user,
      settings,
      notifications,
      isAuthReady,
      isLoading,
      isGuest,
      isAuthenticated,
      isAdmin,
      toast,
      showToast,
      login,
      register,
      logout,
      logoutAll,
      refreshUser,
      updateUserLocal,
      updateSettings,
      markNotificationRead,
      deleteNotification,
      enterGuestMode,
      trackGuestVocab,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
