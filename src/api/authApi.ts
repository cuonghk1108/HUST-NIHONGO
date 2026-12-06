import { apiRequest } from './client.ts';
import type {
  NotificationItem,
  User,
  UserSessionInfo,
  UserSettings,
} from '../types/index.ts';

export interface AuthResponse {
  success: boolean;
  user: User;
  tokens: { accessToken: string; refreshToken: string };
  sessionId: string;
  requiresVerification?: boolean;
  devVerificationCode?: string;
}

export const authApi = {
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
    timezone?: string;
  }) =>
    apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string; rememberMe?: boolean }) =>
    apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  refresh: () =>
    apiRequest<AuthResponse>('/auth/refresh', {
      method: 'POST',
      skipAuthRefresh: true,
    }),

  logout: () =>
    apiRequest<{ success: boolean; message: string }>('/auth/logout', {
      method: 'POST',
    }),

  logoutAll: () =>
    apiRequest<{ success: boolean; message: string }>('/auth/logout-all', {
      method: 'POST',
    }),

  forgotPassword: (email: string) =>
    apiRequest<{ success: boolean; message: string; devResetToken?: string }>(
      '/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    ),

  resetPassword: (token: string, newPassword: string) =>
    apiRequest<{ success: boolean; message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    }),

  verifyEmail: (email: string, code: string) =>
    apiRequest<{ success: boolean; message: string; user: User }>('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    }),

  resendVerification: (email: string) =>
    apiRequest<{ success: boolean; message: string; devVerificationCode?: string }>(
      '/auth/resend-verification',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    ),

  getSessions: () => apiRequest<{ success: boolean; sessions: UserSessionInfo[] }>('/auth/sessions'),

  revokeSession: (sessionId: string) =>
    apiRequest<{ success: boolean; message: string }>(`/auth/sessions/${sessionId}`, {
      method: 'DELETE',
    }),

  mergeGuest: (payload: { viewedVocabIds?: string[]; favoriteVocabIds?: string[] }) =>
    apiRequest<{ success: boolean; mergedVocabCount: number }>('/auth/guest-merge', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: () => apiRequest<{ success: boolean; user: User; settings: UserSettings }>('/users/me'),

  updateProfile: (data: {
    displayName?: string;
    fullName?: string;
    avatarUrl?: string;
    studyGoal?: string;
    currentLevel?: string;
    targetLevel?: string;
    dailyTargetMinutes?: number;
    jlptTargetDate?: string;
    timezone?: string;
    profileCompleted?: boolean;
  }) =>
    apiRequest<{ success: boolean; user: User }>('/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  changePassword: (data: { oldPassword: string; newPassword: string }) =>
    apiRequest<{ success: boolean; message: string }>('/users/me/password', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  changeEmail: (data: { newEmail: string; password: string }) =>
    apiRequest<{ success: boolean; message: string; user: User }>('/users/me/email', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteAccount: (password: string) =>
    apiRequest<{ success: boolean; message: string }>('/users/me', {
      method: 'DELETE',
      body: JSON.stringify({ password }),
    }),

  exportData: () => apiRequest<{ success: boolean; data: Record<string, unknown> }>('/users/me/export'),

  getSettings: () => apiRequest<{ success: boolean; settings: UserSettings }>('/users/me/settings'),

  updateSettings: (patch: Partial<UserSettings>) =>
    apiRequest<{ success: boolean; settings: UserSettings }>('/users/me/settings', {
      method: 'PUT',
      body: JSON.stringify(patch),
    }),

  getNotifications: () =>
    apiRequest<{ success: boolean; notifications: NotificationItem[] }>('/users/me/notifications'),

  markNotificationRead: (id: string) =>
    apiRequest<{ success: boolean }>(`/users/me/notifications/${id}/read`, {
      method: 'PUT',
    }),

  deleteNotification: (id: string) =>
    apiRequest<{ success: boolean }>(`/users/me/notifications/${id}`, {
      method: 'DELETE',
    }),
};
