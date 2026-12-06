import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo.tsx';
import { authApi } from '../api/authApi.ts';
import { useAuth } from '../context/AuthContext.tsx';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setDoneMsg(res.message);
      if (res.devResetToken) {
        setDevToken(res.devResetToken);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể gửi yêu cầu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col">
      <header className="bg-white border-b border-[#E8EAED] px-4 sm:px-8 h-16 flex items-center justify-between">
        <BrandLogo to="/" />
        <Link to="/login" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#737780] hover:text-[#202124]">
          <ArrowLeft className="w-4 h-4" />
          Quay lại đăng nhập
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E8EAED] rounded-2xl p-6 sm:p-8 shadow-hust-card space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#FCEBED] text-[#C8102E] flex items-center justify-center mx-auto">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold text-[#202124]">Quên mật khẩu</h1>
            <p className="text-xs text-[#737780]">
              Nhập email tài khoản HUST Nihongo để nhận mã xác minh đặt lại mật khẩu.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#FFF5F6] border border-[#DC3545]/30 text-xs text-[#DC3545] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {doneMsg ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#16A36A]/10 border border-[#16A36A]/30 text-xs text-[#202124] space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#16A36A]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Đã tiếp nhận yêu cầu</span>
                </div>
                <p>{doneMsg}</p>
              </div>
              {devToken && (
                <div className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E8EAED] text-xs space-y-2">
                  <p className="font-bold text-[#202124]">Mã đặt lại (Môi trường phát triển):</p>
                  <code className="block p-2 rounded bg-white border border-[#E8EAED] font-mono text-[11px] break-all">
                    {devToken}
                  </code>
                  <Link
                    to={`/reset-password?token=${encodeURIComponent(devToken)}`}
                    className="inline-block font-bold text-[#C8102E] hover:underline"
                  >
                    Tiếp tục đặt mật khẩu mới →
                  </Link>
                </div>
              )}
              <Link
                to="/reset-password"
                className="block w-full text-center py-2.5 px-4 bg-[#C8102E] hover:bg-[#A80E27] text-white font-bold text-sm rounded-xl"
              >
                Nhập mã đặt lại mật khẩu
              </Link>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="forgot-email" className="block text-xs font-bold text-[#202124]">
                  Email tài khoản
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#737780] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tenban@hust.edu.vn"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-[#C8102E] hover:bg-[#A80E27] text-white font-bold text-sm rounded-xl disabled:opacity-60"
              >
                {loading ? 'Đang gửi yêu cầu...' : 'Gửi mã đặt lại mật khẩu'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useAuth();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword !== confirm) {
      setError('Mật khẩu xác nhận không trùng khớp.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.resetPassword(token.trim(), newPassword);
      showToast(res.message, 'success');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đặt lại mật khẩu thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col">
      <header className="bg-white border-b border-[#E8EAED] px-4 sm:px-8 h-16 flex items-center justify-between">
        <BrandLogo to="/" />
        <Link to="/login" className="text-sm font-medium text-[#737780] hover:text-[#202124]">
          Đăng nhập
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E8EAED] rounded-2xl p-6 sm:p-8 shadow-hust-card space-y-5">
          <div className="text-center space-y-1.5">
            <h1 className="text-xl font-extrabold text-[#202124]">Đặt mật khẩu mới</h1>
            <p className="text-xs text-[#737780]">
              Toàn bộ các phiên đăng nhập cũ sẽ được thu hồi sau khi cập nhật mật khẩu.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#FFF5F6] border border-[#DC3545]/30 text-xs text-[#DC3545] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="reset-token" className="block text-xs font-bold text-[#202124]">
                Mã xác minh (Token)
              </label>
              <input
                id="reset-token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Dán mã xác minh từ email"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="reset-pass" className="block text-xs font-bold text-[#202124]">
                Mật khẩu mới (≥ 8 ký tự, chữ & số)
              </label>
              <input
                id="reset-pass"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="reset-confirm" className="block text-xs font-bold text-[#202124]">
                Xác nhận mật khẩu mới
              </label>
              <input
                id="reset-confirm"
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#C8102E] hover:bg-[#A80E27] text-white font-bold text-sm rounded-xl disabled:opacity-60"
            >
              {loading ? 'Đang cập nhật...' : 'Xác nhận đổi mật khẩu'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useAuth();

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [code, setCode] = useState(searchParams.get('dev') || '');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.verifyEmail(email.trim(), code.trim());
      showToast(res.message, 'success');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xác minh email thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setInfo(null);
    setResending(true);
    try {
      const res = await authApi.resendVerification(email.trim());
      setInfo(
        res.devVerificationCode
          ? `${res.message} (Mã dev: ${res.devVerificationCode})`
          : res.message
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể gửi lại mã.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col">
      <header className="bg-white border-b border-[#E8EAED] px-4 sm:px-8 h-16 flex items-center justify-between">
        <BrandLogo to="/" />
        <Link to="/login" className="text-sm font-medium text-[#737780] hover:text-[#202124]">
          Đăng nhập
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E8EAED] rounded-2xl p-6 sm:p-8 shadow-hust-card space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#FCEBED] text-[#C8102E] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold text-[#202124]">Xác minh địa chỉ email</h1>
            <p className="text-xs text-[#737780]">
              Nhập mã xác minh 6 chữ số được cấp bởi máy chủ HUST Nihongo.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#FFF5F6] border border-[#DC3545]/30 text-xs text-[#DC3545]">
              {error}
            </div>
          )}
          {info && (
            <div className="p-3 rounded-xl bg-[#16A36A]/10 border border-[#16A36A]/30 text-xs text-[#16A36A]">
              {info}
            </div>
          )}

          <form onSubmit={(e) => void handleVerify(e)} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="verify-email" className="block text-xs font-bold text-[#202124]">
                Email
              </label>
              <input
                id="verify-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="verify-code" className="block text-xs font-bold text-[#202124]">
                Mã xác minh 6 số
              </label>
              <input
                id="verify-code"
                type="text"
                required
                maxLength={10}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="w-full px-3.5 py-2.5 text-center text-lg tracking-[0.35em] font-mono font-bold bg-[#F7F8FA] border border-[#E8EAED] rounded-xl focus:outline-none focus:bg-white focus:border-[#C8102E]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#C8102E] hover:bg-[#A80E27] text-white font-bold text-sm rounded-xl disabled:opacity-60"
            >
              {loading ? 'Đang kiểm chứng...' : 'Xác minh email'}
            </button>
          </form>

          <button
            type="button"
            disabled={resending || !email}
            onClick={() => void handleResend()}
            className="w-full py-2 text-xs font-bold text-[#C8102E] hover:underline disabled:opacity-50"
          >
            {resending ? 'Đang gửi lại...' : 'Gửi lại mã xác minh'}
          </button>
        </div>
      </main>
    </div>
  );
}
