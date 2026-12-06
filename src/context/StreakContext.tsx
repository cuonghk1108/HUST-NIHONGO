import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { streakApi } from '../api/streakApi.ts';
import type { CalendarDay, Milestone, StreakStatus } from '../types/index.ts';
import { useAuth } from './AuthContext.tsx';

export interface CelebrationPayload {
  isOpen: boolean;
  streakDays: number;
  earnedXp?: number;
  milestone?: {
    id: string;
    milestone_days?: number;
    milestoneDays?: number;
    title: string;
    xp_reward?: number;
    xpReward?: number;
    coin_reward?: number;
    coinReward?: number;
  };
}

interface StreakContextType {
  streak: StreakStatus | null;
  calendarDays: CalendarDay[];
  milestones: Milestone[];
  isLoading: boolean;
  refreshStreak: () => Promise<void>;
  fetchCalendar: (year: number, month: number) => Promise<void>;
  refreshMilestones: () => Promise<void>;
  useFreeze: (date?: string) => Promise<{ success: boolean; message: string }>;
  claimMilestone: (milestoneId: string) => Promise<{ success: boolean; message: string }>;
  celebration: CelebrationPayload;
  triggerCelebration: (
    days: number,
    milestone?: CelebrationPayload['milestone'],
    earnedXp?: number
  ) => void;
  closeCelebration: () => void;
}

const StreakContext = createContext<StreakContextType | undefined>(undefined);

export const StreakProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, settings, refreshUser, showToast } = useAuth();
  const [streak, setStreak] = useState<StreakStatus | null>(null);
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [celebration, setCelebration] = useState<CelebrationPayload>({
    isOpen: false,
    streakDays: 0,
  });

  const refreshStreak = useCallback(async () => {
    if (!isAuthenticated) {
      setStreak(null);
      return;
    }
    try {
      setIsLoading(true);
      const res = await streakApi.getStatus();
      setStreak(res);
    } catch {
      // Keep previous state on transient network issue
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const fetchCalendar = useCallback(
    async (year: number, month: number) => {
      if (!isAuthenticated) {
        setCalendarDays([]);
        return;
      }
      try {
        const res = await streakApi.getCalendar(year, month);
        setCalendarDays(res.calendar.days);
      } catch {
        // Ignore transient calendar error
      }
    },
    [isAuthenticated]
  );

  const refreshMilestones = useCallback(async () => {
    if (!isAuthenticated) {
      setMilestones([]);
      return;
    }
    try {
      const res = await streakApi.getMilestones();
      setMilestones(res.milestones);
    } catch {
      // Ignore transient milestone error
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      void refreshStreak();
      void refreshMilestones();
      const now = new Date();
      void fetchCalendar(now.getFullYear(), now.getMonth() + 1);
    } else {
      setStreak(null);
      setCalendarDays([]);
      setMilestones([]);
    }
  }, [isAuthenticated, refreshStreak, refreshMilestones, fetchCalendar]);

  const triggerCelebration = useCallback(
    (days: number, milestone?: CelebrationPayload['milestone'], earnedXp?: number) => {
      setCelebration({
        isOpen: true,
        streakDays: days,
        earnedXp,
        milestone,
      });

      const prefersReduced =
        settings.reduceMotion ||
        (typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      if (!prefersReduced) {
        const isMajor = (milestone?.milestone_days || milestone?.milestoneDays || 0) >= 100;
        confetti({
          particleCount: isMajor ? 140 : 75,
          spread: isMajor ? 95 : 70,
          origin: { y: 0.6 },
          colors: ['#C8102E', '#F2A900', '#E53945', '#FFFFFF'],
        });
      }
    },
    [settings.reduceMotion]
  );

  const closeCelebration = useCallback(() => {
    setCelebration((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const useFreeze = useCallback(
    async (date?: string): Promise<{ success: boolean; message: string }> => {
      try {
        const res = await streakApi.useFreeze(date);
        await refreshStreak();
        await refreshUser();
        const now = new Date();
        await fetchCalendar(now.getFullYear(), now.getMonth() + 1);
        showToast(res.message, 'success');
        return { success: true, message: res.message };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Không thể kích hoạt Streak Freeze.';
        showToast(msg, 'error');
        return { success: false, message: msg };
      }
    },
    [refreshStreak, refreshUser, fetchCalendar, showToast]
  );

  const claimMilestone = useCallback(
    async (milestoneId: string): Promise<{ success: boolean; message: string }> => {
      try {
        const res = await streakApi.claimReward(milestoneId);
        await Promise.all([refreshMilestones(), refreshStreak(), refreshUser()]);
        showToast(res.message, 'success');

        const prefersReduced =
          settings.reduceMotion ||
          (typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        if (!prefersReduced) {
          confetti({
            particleCount: 80,
            spread: 65,
            origin: { y: 0.6 },
            colors: ['#C8102E', '#F2A900', '#16A36A'],
          });
        }

        return { success: true, message: res.message };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Không thể nhận thưởng mốc này.';
        showToast(msg, 'error');
        return { success: false, message: msg };
      }
    },
    [refreshMilestones, refreshStreak, refreshUser, settings.reduceMotion, showToast]
  );

  return (
    <StreakContext.Provider
      value={{
        streak,
        calendarDays,
        milestones,
        isLoading,
        refreshStreak,
        fetchCalendar,
        refreshMilestones,
        useFreeze,
        claimMilestone,
        celebration,
        triggerCelebration,
        closeCelebration,
      }}
    >
      {children}
    </StreakContext.Provider>
  );
};

export function useStreak(): StreakContextType {
  const ctx = useContext(StreakContext);
  if (!ctx) throw new Error('useStreak must be used within StreakProvider');
  return ctx;
}
