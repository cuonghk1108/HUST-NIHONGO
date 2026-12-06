import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User as UserIcon,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo.tsx';
import { useAuth } from '../context/AuthContext.tsx';

function getPasswordStrength(pass: string): { score: number; label: string; color: string } {
  if (!pass) return { score: 0, label: '', color: 'bg-[#E8EAED]' };
  let points = 0;
  if (pass.length >= 8) points += 1;
  if (pass.length >= 12) points += 1;
  if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) points += 1;
  if (/[0-9]/.test(pass)) points += 1;
  if (/[^A-Za-z0-9]/.test(pass)) points += 1;

  if (points <= 2) return { score: 1, label: 'Yếu', color: 'bg-[#DC3545]' };
  if (points <= 3) return { score: 2, label: 'Trung bình', color: 'bg-[#F2A900]' };
  return { score: 3, label: 'Mạnh', color: 'bg-[#16A36A]' };
}

export function RegisterPage() {
  const { isAuthenticated, register, showToast } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [targetLevel, setTargetLevel] = useState('N3');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/onboarding', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !displayName.trim()) {
      setError('Họ tên và tên hiển thị không được để trống.');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Mật khẩu cần tối thiểu 8 ký tự, bao gồm cả chữ cái và chữ số.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không trùng khớp.');
      return;
    }
    if (!agreeTerms || !agreePrivacy) {
      setError('Bạn cần đồng ý với cả Điều khoản sử dụng và Chính sách quyền riêng tư.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        fullName: fullName.trim(),
        displayName: displayName.trim(),
        email: email.trim().toLowerCase(),
        password,
        confirmPassword,
        agreeTerms,
        agreePrivacy,
        targetLevel,
      });

      if (res.requiresVerification) {
        showToast('Đăng ký thành công! Vui lòng xác minh email để tiếp tục.', 'info');
        navigate(
          `/verify-email?email=${encodeURIComponent(res.user.email)}${
            res.devVerificationCode ? `&dev=${res.devVerificationCode}` : ''
          }`,
          { replace: true }
        );
      } else {
        showToast('Tạo tài khoản thành công! Hãy hoàn thiện mục tiêu học tập của bạn.', 'success');
        navigate('/onboarding', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng ký không thành công.');
    } finally {
      setSubmitting(false);
    }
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
        <div className="max-w-lg w-full bg-white border border-[#E8EAED] rounded-2xl p-6 sm:p-8 shadow-hust-card space-y-5 animate-fade-in">
          <div className="text-center space-y-2">
            <img
              src="/logo.png"
              alt="Logo HUST Nihongo"
              className="h-14 w-auto object-contain mx-auto"
            />
            <h1 className="text-2xl font-extrabold text-[#202124]">Tạo tài khoản HUST Nihongo</h1>
            <p className="text-xs text-[#737780]">
              Mỗi ngày một bước – Chinh phục tiếng Nhật từ N5 đến N1.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FFF5F6] border border-[#DC3545]/30 text-xs text-[#DC3545] flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="reg-fullname" className="block text-xs font-bold text-[#202124]">
                  Họ và tên *
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-[#737780] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    maxLength={80}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn Minh"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="reg-displayname" className="block text-xs font-bold text-[#202124]">
                  Tên hiển thị *
                </label>
                <input
                  id="reg-displayname"
                  type="text"
                  required
                  maxLength={50}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Minh HUST"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-email" className="block text-xs font-bold text-[#202124]">
                Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#737780] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tenban@hust.edu.vn"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-target" className="block text-xs font-bold text-[#202124]">
                Mục tiêu JLPT
              </label>
              <select
                id="reg-target"
                value={targetLevel}
                onChange={(e) => setTargetLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-semibold text-[#202124] bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
              >
                <option value="N5">JLPT N5 — Sơ cấp nền tảng</option>
                <option value="N4">JLPT N4 — Sơ cấp nâng cao</option>
                <option value="N3">JLPT N3 — Trung cấp ứng dụng</option>
                <option value="N2">JLPT N2 — Trung cao cấp doanh nghiệp</option>
                <option value="N1">JLPT N1 — Cao cấp học thuật</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-pass" className="block text-xs font-bold text-[#202124]">
                Mật khẩu * (≥ 8 ký tự, gồm chữ và số)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#737780] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-pass"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ví dụ: HustNihongo2026!"
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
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
              {password && (
                <div className="pt-1 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-[#E8EAED] rounded-full overflow-hidden flex gap-1">
                    <div className={`flex-1 h-full ${strength.score >= 1 ? strength.color : ''}`} />
                    <div className={`flex-1 h-full ${strength.score >= 2 ? strength.color : ''}`} />
                    <div className={`flex-1 h-full ${strength.score >= 3 ? strength.color : ''}`} />
                  </div>
                  <span className="text-[11px] font-bold text-[#737780]">
                    Độ mạnh: {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-confirm" className="block text-xs font-bold text-[#202124]">
                Xác nhận mật khẩu *
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
              />
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-start gap-2.5 text-xs text-[#737780] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 accent-[#C8102E] w-4 h-4 rounded"
                />
                <span>
                  Tôi đồng ý với <strong className="text-[#202124]">Điều khoản sử dụng</strong> của nền tảng HUST Nihongo.
                </span>
              </label>
              <label className="flex items-start gap-2.5 text-xs text-[#737780] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreePrivacy}
                  onChange={(e) => setAgreePrivacy(e.target.checked)}
                  className="mt-0.5 accent-[#C8102E] w-4 h-4 rounded"
                />
                <span>
                  Tôi đồng ý với <strong className="text-[#202124]">Chính sách quyền riêng tư</strong> & bảo mật dữ liệu học tập.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 bg-[#C8102E] hover:bg-[#A80E27] text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Tạo tài khoản & Bắt đầu học</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center space-y-2 pt-2 border-t border-[#E8EAED]">
            <p className="text-xs text-[#737780]">
              Đã có tài khoản?{' '}
              <Link to="/login" className="font-bold text-[#C8102E] hover:underline">
                Đăng nhập ngay
              </Link>
            </p>
            <p className="text-[11px] text-[#737780]">Code by: Cuongdev1108</p>
          </div>
        </div>
      </main>
    </div>
  );
}
