import { apiRequest } from './client.ts';
import type { CalendarDay, Milestone, StreakStatus } from '../types/index.ts';

export const streakApi = {
  getStatus: () => apiRequest<StreakStatus & { success: boolean }>('/streak'),

  getCalendar: (year: number, month: number) =>
    apiRequest<{
      success: boolean;
      calendar: {
        year: number;
        month: number;
        today: string;
        days: CalendarDay[];
      };
    }>(`/streak/calendar?year=${year}&month=${month}`),

  getMilestones: () =>
    apiRequest<{ success: boolean; milestones: Milestone[] }>('/streak/milestones'),

  claimReward: (milestoneId: string) =>
    apiRequest<{
      success: boolean;
      message: string;
      milestone: { id: string; title: string; xpReward: number; coinReward: number; badgeId: string };
      currentXp: number;
      currentCoins: number;
    }>(`/streak/rewards/${encodeURIComponent(milestoneId)}/claim`, {
      method: 'POST',
    }),

  getHistory: () =>
    apiRequest<{
      success: boolean;
      days: CalendarDay[];
      events: Array<{
        id: string;
        lesson_id: string;
        lesson_title: string;
        local_date: string;
        score: number;
        study_minutes: number;
        completed_at: string;
      }>;
    }>('/streak/history'),

  useFreeze: (date?: string) =>
    apiRequest<{ success: boolean; message: string; freezesLeft: number }>('/streak/freeze', {
      method: 'POST',
      body: JSON.stringify({ date }),
    }),
};
