import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { ApiError } from '../api/client.ts';

export function LoginPage() {
  const { isAuthenticated, user, login, enterGuestMode, showToast } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.profile_completed ? '/dashboard' : '/onboarding', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNeedsVerificationEmail(null);

    if (!email.trim() || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login(email.trim(), password, rememberMe);
      showToast(`Chào mừng trở lại, ${loggedUser.display_name}!`, 'success');
      navigate(loggedUser.profile_completed ? '/dashboard' : '/onboarding', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EMAIL_NOT_VERIFIED') {
        setNeedsVerificationEmail(email.trim().toLowerCase());
      }
      setError(
        err instanceof Error ? err.message : 'Không thể kết nối máy chủ. Vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuest = () => {
    enterGuestMode();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col">
      <header className="bg-white border-b border-[#E8EAED] px-4 sm:px-8 h-16 flex items-center justify-between">
        <BrandLogo to="/" />
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#737780] hover:text-[#202124]"
        >
          <ArrowLeft className="w-4 h-4" />
          Trang chủ
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-white border border-[#E8EAED] rounded-2xl p-6 sm:p-8 shadow-hust-card space-y-6 animate-fade-in">
          <div className="text-center space-y-2.5">
            <img
              src="/logo.png"
              alt="Logo HUST Nihongo"
              className="h-16 w-auto object-contain mx-auto"
            />
            <h1 className="text-2xl font-extrabold text-[#202124]">Đăng nhập HUST Nihongo</h1>
            <p className="text-xs font-semibold text-[#C8102E] uppercase tracking-wider">
              Master Japanese. One Day at a Time.
            </p>
            <p className="text-xs text-[#737780]">
              Đồng bộ lộ trình N5–N1, Daily Streak, phần thưởng và ôn tập SRS trên mọi thiết bị.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FFF5F6] border border-[#DC3545]/30 text-xs text-[#DC3545] flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <p className="font-medium">{error}</p>
                {needsVerificationEmail && (
                  <Link
                    to={`/verify-email?email=${encodeURIComponent(needsVerificationEmail)}`}
                    className="inline-block font-bold text-[#C8102E] underline"
                  >
                    Đi tới trang xác minh email →
                  </Link>
                )}
              </div>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-bold text-[#202124]">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#737780] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hocvien@hust.edu.vn"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E] transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-bold text-[#202124]">
                  Mật khẩu
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#C8102E] hover:text-[#A80E27]"
                >
                  Quên mật khẩu?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#737780] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu của bạn"
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737780] hover:text-[#202124] p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#737780] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#C8102E] w-4 h-4 rounded"
              />
              Duy trì đăng nhập trên thiết bị này (30 ngày)
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 bg-[#C8102E] hover:bg-[#A80E27] text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Đăng nhập</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-[#E8EAED]" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-[#737780]">hoặc</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGuest}
            className="w-full py-2.5 px-4 bg-[#F7F8FA] hover:bg-[#E8EAED]/60 text-[#202124] font-semibold text-sm rounded-xl border border-[#E8EAED] transition-colors flex items-center justify-center gap-2"
          >
            <BookOpen className="w-4 h-4 text-[#C8102E]" />
            Khám phá thử (Guest Mode)
          </button>

          <div className="text-center space-y-2 pt-2 border-t border-[#E8EAED]">
            <p className="text-xs text-[#737780]">
              Chưa có tài khoản?{' '}
              <Link to="/register" className="font-bold text-[#C8102E] hover:underline">
                Tạo tài khoản mới
              </Link>
            </p>
            <p className="text-[11px] text-[#737780]">Code by: Cuongdev1108</p>
          </div>
        </div>
      </main>
    </div>
  );
}
