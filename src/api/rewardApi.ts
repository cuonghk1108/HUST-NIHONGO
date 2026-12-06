import { apiRequest } from './client.ts';
import type { AchievementItem, Milestone, RewardTransaction } from '../types/index.ts';

export const rewardApi = {
  getMilestones: () =>
    apiRequest<{ success: boolean; milestones: Milestone[] }>('/rewards/milestones'),

  claimMilestone: (milestoneId: string) =>
    apiRequest<{
      success: boolean;
      message: string;
      milestone: { id: string; title: string; xpReward: number; coinReward: number; badgeId: string };
      currentXp: number;
      currentCoins: number;
    }>(`/rewards/milestones/${encodeURIComponent(milestoneId)}/claim`, {
      method: 'POST',
    }),

  getAchievements: () =>
    apiRequest<{ success: boolean; achievements: AchievementItem[] }>('/rewards/achievements'),

  getXPHistory: () =>
    apiRequest<{ success: boolean; history: RewardTransaction[] }>('/rewards/history'),

  getLeaderboard: () =>
    apiRequest<{
      success: boolean;
      leaderboard: Array<{
        id: string;
        display_name: string;
        avatar_url: string;
        xp: number;
        current_level: string;
        current_streak: number;
      }>;
    }>('/rewards/leaderboard'),

  exchangeStreakFreeze: () =>
    apiRequest<{ success: boolean; message: string; coins: number; freezesLeft: number }>(
      '/rewards/exchange-freeze',
      { method: 'POST' }
    ),
};
