import { apiRequest } from './client.ts';

export const adminApi = {
  getAnalytics: () =>
    apiRequest<{
      success: boolean;
      analytics: {
        totalUsers: number;
        dau: number;
        mau: number;
        newUsers7d: number;
        totalLessonsCompleted: number;
        totalGameSessions: number;
        totalMockAttempts: number;
        avgStudyMinutesPerDay: number;
        vocabMasteredTotal: number;
        streakStats: {
          activeStreaks: number;
          streaks7Plus: number;
          streaks30Plus: number;
          streaks100Plus: number;
          maxStreak: number;
          avgStreak: number;
        };
        contentCounts: {
          levels: number;
          units: number;
          lessons: number;
          vocabulary: number;
          grammar: number;
          kanji: number;
          games: number;
          mockTests: number;
        };
        recentMilestoneClaims: Array<{
          id: string;
          display_name: string;
          email: string;
          milestone_title: string;
          xp_reward: number;
          claimed_at: string;
        }>;
      };
    }>('/admin/analytics'),

  getUsers: (params?: { search?: string; status?: string; page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.status && params.status !== 'ALL') qs.set('status', params.status);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    return apiRequest<{
      success: boolean;
      users: Array<{
        id: string;
        email: string;
        display_name: string;
        full_name: string;
        role: string;
        status: string;
        created_at: string;
        xp: number;
        current_level: string;
        target_level: string;
        lessons_completed: number;
        current_streak: number;
        longest_streak: number;
        last_active_date: string | null;
      }>;
      total: number;
    }>(`/admin/users?${qs.toString()}`);
  },

  toggleUserStatus: (userId: string, status: 'active' | 'suspended', reason: string) =>
    apiRequest<{ success: boolean; message: string }>(
      `/admin/users/${encodeURIComponent(userId)}/status`,
      {
        method: 'POST',
        body: JSON.stringify({ status, reason }),
      }
    ),

  getMilestones: () =>
    apiRequest<{
      success: boolean;
      milestones: Array<{
        id: string;
        milestone_days: number;
        title: string;
        description: string;
        xp_reward: number;
        coin_reward: number;
        is_active: number;
      }>;
    }>('/admin/milestones'),

  updateMilestone: (
    milestoneId: string,
    data: { xpReward?: number; coinReward?: number; isActive?: boolean; reason: string }
  ) =>
    apiRequest<{ success: boolean; message: string }>(
      `/admin/milestones/${encodeURIComponent(milestoneId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    ),

  createContentItem: (
    type: 'vocabulary' | 'grammar' | 'kanji' | 'unit',
    payload: Record<string, unknown>,
    reason: string
  ) =>
    apiRequest<{ success: boolean; id: string; message: string }>(
      `/admin/content/${type}`,
      {
        method: 'POST',
        body: JSON.stringify({ ...payload, reason }),
      }
    ),

  deleteContentItem: (
    type: 'vocabulary' | 'grammar' | 'kanji' | 'unit',
    id: string,
    reason: string
  ) =>
    apiRequest<{ success: boolean; message: string }>(
      `/admin/content/${type}/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        body: JSON.stringify({ reason }),
      }
    ),

  getStreakLogs: () =>
    apiRequest<{
      success: boolean;
      events: Array<{
        id: string;
        display_name: string;
        email: string;
        lesson_title: string;
        local_date: string;
        score: number;
        validation_status: string;
        completed_at: string;
      }>;
    }>('/admin/streak-logs'),

  getAuditLogs: () =>
    apiRequest<{
      success: boolean;
      logs: Array<{
        id: string;
        admin_name: string;
        action: string;
        target_type: string;
        target_id: string;
        reason: string;
        details_json: string;
        created_at: string;
      }>;
    }>('/admin/audit-logs'),
};
