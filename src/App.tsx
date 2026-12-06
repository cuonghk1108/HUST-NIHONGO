import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { StreakProvider } from './context/StreakContext.tsx';
import { SplashGate } from './components/SplashGate.tsx';
import { AppShell } from './components/AppShell.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';

// Pages
import { LandingPage } from './pages/LandingPage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import {
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from './pages/ForgotResetPasswordPage.tsx';
import { OnboardingPage } from './pages/OnboardingPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { CurriculumPage, LessonDetailPage } from './pages/CurriculumPage.tsx';
import { VocabularyPage } from './pages/VocabularyPage.tsx';
import { GrammarPage } from './pages/GrammarPage.tsx';
import { KanjiPage } from './pages/KanjiPage.tsx';
import { SkillsPage } from './pages/SkillsPage.tsx';
import { SmartReviewPage } from './pages/SmartReviewPage.tsx';
import { StreakDetailPage } from './pages/StreakDetailPage.tsx';
import {
  AnalyticsPage,
  RewardsPage,
  AchievementsPage,
} from './pages/AnalyticsAchievementsPage.tsx';
import { GameCenterPage } from './pages/GameCenterPage.tsx';
import { MockTestPage } from './pages/MockTestPage.tsx';
import { AiTutorPage } from './pages/AiTutorPage.tsx';
import { ProfilePage } from './pages/ProfilePage.tsx';
import { AdminCmsPage } from './pages/AdminCmsPage.tsx';
import { DrillsAndMistakesPage } from './pages/DrillsAndMistakesPage.tsx';
import { GradedReaderPage } from './pages/GradedReaderPage.tsx';
import { LanguageStudioPage } from './pages/LanguageStudioPage.tsx';
import { PlacementPlanPage } from './pages/PlacementPlanPage.tsx';
import { CareerJapanesePage } from './pages/CareerJapanesePage.tsx';
import { CustomDecksPage } from './pages/CustomDecksPage.tsx';
import { ArenaAndClansPage } from './pages/ArenaAndClansPage.tsx';
import { KanaAcademyPage } from './pages/KanaAcademyPage.tsx';
import { ExpressionsAndNoisePage } from './pages/ExpressionsAndNoisePage.tsx';
import { JapanSurvivalAndResumePage } from './pages/JapanSurvivalAndResumePage.tsx';
import { GardenAndFocusPage } from './pages/GardenAndFocusPage.tsx';

const ShellRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, isGuest } = useAuth();
  if (!isAuthenticated && !isGuest) {
    return <Navigate to="/login" replace />;
  }
  if (isAuthenticated && user && user.profile_completed === 0) {
    return <Navigate to="/onboarding" replace />;
  }
  return <AppShell>{children}</AppShell>;
};

const AuthOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <AppShell>{children}</AppShell>;
};

const GuestOrPublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={user.profile_completed === 0 ? '/onboarding' : '/dashboard'} replace />;
  }
  return <>{children}</>;
};

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <StreakProvider>
            <SplashGate>
              <Routes>
              {/* Public & Auth */}
              <Route path="/" element={<LandingPage />} />
              <Route
                path="/login"
                element={
                  <GuestOrPublicRoute>
                    <LoginPage />
                  </GuestOrPublicRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <GuestOrPublicRoute>
                    <RegisterPage />
                  </GuestOrPublicRoute>
                }
              />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route
                path="/onboarding"
                element={
                  <AuthOnlyRoute>
                    <OnboardingPage />
                  </AuthOnlyRoute>
                }
              />

              {/* Core Application Routes */}
              <Route
                path="/dashboard"
                element={
                  <ShellRoute>
                    <DashboardPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/courses"
                element={
                  <ShellRoute>
                    <CurriculumPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/courses/:level"
                element={
                  <ShellRoute>
                    <CurriculumPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/lessons/:lessonId"
                element={
                  <ShellRoute>
                    <LessonDetailPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/vocabulary"
                element={
                  <ShellRoute>
                    <VocabularyPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/grammar"
                element={
                  <ShellRoute>
                    <GrammarPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/kanji"
                element={
                  <ShellRoute>
                    <KanjiPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/skills"
                element={
                  <ShellRoute>
                    <SkillsPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/review"
                element={
                  <ShellRoute>
                    <SmartReviewPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/games"
                element={
                  <ShellRoute>
                    <GameCenterPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/jlpt/mock-tests"
                element={
                  <ShellRoute>
                    <MockTestPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/streak"
                element={
                  <ShellRoute>
                    <StreakDetailPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/rewards"
                element={
                  <ShellRoute>
                    <RewardsPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/achievements"
                element={
                  <ShellRoute>
                    <AchievementsPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/analytics"
                element={
                  <ShellRoute>
                    <AnalyticsPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/ai-tutor"
                element={
                  <ShellRoute>
                    <AiTutorPage />
                  </ShellRoute>
                }
              />
              {/* HUST Nihongo 2.0 Advanced Features */}
              <Route
                path="/drills"
                element={
                  <ShellRoute>
                    <DrillsAndMistakesPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/reader"
                element={
                  <ShellRoute>
                    <GradedReaderPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/placement"
                element={
                  <ShellRoute>
                    <PlacementPlanPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/studio"
                element={
                  <ShellRoute>
                    <LanguageStudioPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/career"
                element={
                  <ShellRoute>
                    <CareerJapanesePage />
                  </ShellRoute>
                }
              />
              <Route
                path="/decks"
                element={
                  <ShellRoute>
                    <CustomDecksPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/arena"
                element={
                  <ShellRoute>
                    <ArenaAndClansPage />
                  </ShellRoute>
                }
              />
              {/* HUST Nihongo 3.0 Features (Kana Academy, Expressions/Noise, Survival/CV/A4, Sakura/Pomodoro) */}
              <Route
                path="/kana"
                element={
                  <ShellRoute>
                    <KanaAcademyPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/expressions"
                element={
                  <ShellRoute>
                    <ExpressionsAndNoisePage />
                  </ShellRoute>
                }
              />
              <Route
                path="/japan-life"
                element={
                  <ShellRoute>
                    <JapanSurvivalAndResumePage />
                  </ShellRoute>
                }
              />
              <Route
                path="/garden"
                element={
                  <ShellRoute>
                    <GardenAndFocusPage />
                  </ShellRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ShellRoute>
                    <ProfilePage />
                  </ShellRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminCmsPage />
                  </AdminRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </SplashGate>
          </StreakProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
