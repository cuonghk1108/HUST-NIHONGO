import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Flame,
  Gamepad2,
  ClipboardCheck,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { learningApi } from '../api/learningApi.ts';
import type { JLPTLevel } from '../types/index.ts';
import { BrandLogo } from '../components/BrandLogo.tsx';

export const LandingPage: React.FC = () => {
  const { isAuthenticated, isGuest, enterGuestMode } = useAuth();
  const navigate = useNavigate();
  const [levels, setLevels] = useState<JLPTLevel[]>([]);

  useEffect(() => {
    learningApi
      .getLevels()
      .then((res) => setLevels(res.levels))
      .catch(() => {});
  }, []);

  const totalUnits = levels.reduce((acc, l) => acc + (l.actual_units ?? l.total_units), 0) || 87;
  const totalLessons = levels.reduce((acc, l) => acc + (l.actual_lessons ?? l.total_units * 4), 0) || 348;

  const handleGuestExplore = () => {
    enterGuestMode();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-white text-hust-text-primary flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-hust-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div>
              <span className="text-lg font-extrabold tracking-tight text-hust-text-primary">
                HUST <span className="text-hust-primary">Nihongo</span>
              </span>
              <p className="text-[10px] font-semibold text-hust-text-secondary hidden sm:block">
                Master Japanese. One Day at a Time.
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            {isAuthenticated || isGuest ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                Vào học ngay <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl border border-hust-border hover:bg-hust-bg-secondary text-sm font-bold text-hust-text-primary transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-hust-primary hover:bg-hust-primary-hover text-white text-sm font-bold transition-colors"
                >
                  Tạo tài khoản
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-hust-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-hust-soft-red text-hust-primary text-xs font-bold mb-5">
              <Sparkles className="w-3.5 h-3.5" /> Nền tảng Mobile-First EdTech Tiếng Nhật N5 – N1
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-hust-text-primary leading-[1.15]">
              Master Japanese.{' '}
              <span className="text-hust-primary">One Day at a Time.</span>
            </h1>
            <p className="text-base sm:text-lg font-semibold text-hust-text-primary mt-4">
              Mỗi ngày một bước – Chinh phục tiếng Nhật từ N5 đến N1.
            </p>
            <p className="text-sm sm:text-base text-hust-text-secondary mt-3 leading-relaxed max-w-2xl">
              Học tiếng Nhật bài bản cho người Việt với lộ trình {totalUnits} Unit ({totalLessons} bài học chuẩn), ôn
              tập cách quãng SRS SM-2, 18 trò chơi tương tác, hệ thống Daily Streak xác thực thời gian thực và 5 bộ đề
              thi thử JLPT N5–N1.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-7">
              <Link
                to="/register"
                className="px-6 py-3.5 rounded-2xl bg-hust-primary hover:bg-hust-primary-hover text-white text-sm font-extrabold inline-flex items-center gap-2 shadow-md shadow-red-600/20 transition-all"
              >
                Tạo tài khoản miễn phí <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 rounded-2xl bg-white hover:bg-hust-bg-secondary border-2 border-hust-primary text-hust-primary text-sm font-extrabold transition-colors"
              >
                Đăng nhập
              </Link>
              <button
                type="button"
                onClick={handleGuestExplore}
                className="px-5 py-3.5 rounded-2xl bg-hust-bg-secondary hover:bg-gray-200/70 text-hust-text-primary text-sm font-bold transition-colors"
              >
                Khám phá ứng dụng (Guest)
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-hust-border max-w-lg">
              <div>
                <p className="text-2xl font-extrabold text-hust-primary">{totalLessons}</p>
                <p className="text-xs text-hust-text-secondary font-medium">Bài học N5–N1</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-hust-primary">18</p>
                <p className="text-xs text-hust-text-secondary font-medium">Trò chơi tương tác</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-hust-primary">9 Mốc</p>
                <p className="text-xs text-hust-text-secondary font-medium">Thưởng Streak 1–365d</p>
              </div>
            </div>
          </div>

          {/* Right Brand & Curriculum Visual Card */}
          <div className="lg:col-span-5">
            <div className="bg-hust-light-red rounded-3xl p-6 border border-red-200 shadow-sm space-y-4">
              <div className="flex items-center gap-4 bg-white rounded-2xl p-4 border border-hust-border shadow-xs">
                <BrandLogo size="md" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-hust-primary">Lộ trình Chuẩn hóa</p>
                  <h2 className="text-lg font-extrabold text-hust-text-primary">HUST Nihongo Platform</h2>
                  <p className="text-xs text-hust-text-secondary">Đồng bộ tài khoản • Bảo mật phiên • PWA</p>
                </div>
              </div>

              <div className="space-y-2.5">
                {(levels.length > 0
                  ? levels
                  : [
                      { id: '1', code: 'N5', name: 'Nhập môn Sơ cấp', actual_units: 25, actual_lessons: 100 },
                      { id: '2', code: 'N4', name: 'Sơ cấp Nâng cao', actual_units: 25, actual_lessons: 100 },
                      { id: '3', code: 'N3', name: 'Trung cấp Ứng dụng', actual_units: 15, actual_lessons: 60 },
                      { id: '4', code: 'N2', name: 'Trung cao cấp Doanh nghiệp', actual_units: 12, actual_lessons: 48 },
                      { id: '5', code: 'N1', name: 'Cao cấp Học thuật', actual_units: 10, actual_lessons: 40 },
                    ]
                ).map((lvl) => (
                  <div
                    key={lvl.id}
                    className="bg-white rounded-2xl px-4 py-3 border border-hust-border flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-hust-soft-red text-hust-primary font-extrabold text-sm flex items-center justify-center shrink-0">
                        {lvl.code}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-hust-text-primary truncate">{lvl.name}</p>
                        <p className="text-xs text-hust-text-secondary">
                          {lvl.actual_units ?? 0} Unit • {lvl.actual_lessons ?? 0} Bài học
                        </p>
                      </div>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-hust-success shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="py-14 bg-hust-bg-secondary flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-hust-text-primary">
              Hệ sinh thái học tiếng Nhật toàn diện
            </h2>
            <p className="text-sm text-hust-text-secondary mt-2">
              Mọi tính năng đều được xác thực dữ liệu thực tế phía máy chủ — không số liệu ảo, không thao tác giả.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: <BookOpen className="w-5 h-5" />,
                title: `Lộ trình ${totalUnits} Unit / ${totalLessons} Bài học`,
                desc: 'Đầy đủ N5–N1 gồm Từ vựng, Ngữ pháp, Kanji, Hội thoại nghe hiểu và bài kiểm tra riêng từng Unit.',
              },
              {
                icon: <Flame className="w-5 h-5" />,
                title: 'Daily Streak & 9 Cột mốc Thưởng',
                desc: 'Tính chuẩn múi giờ địa phương, lịch Heatmap tương tác, Streak Freeze minh bạch và chống cộng thưởng trùng.',
              },
              {
                icon: <Gamepad2 className="w-5 h-5" />,
                title: '18 Trò chơi Tương tác Thực thụ',
                desc: 'Word Match, Memory Flip, Word Builder, Sentence Master, Word Hunt, Shiritori, Boss Battle... chấm điểm server.',
              },
              {
                icon: <RotateCcw className="w-5 h-5" />,
                title: 'Ôn tập Thông minh SRS (SM-2)',
                desc: 'Tự động lên lịch nhắc từ sắp quên và đưa các từ sai từ trò chơi thẳng vào hàng đợi ôn tập.',
              },
              {
                icon: <ClipboardCheck className="w-5 h-5" />,
                title: 'Thi thử JLPT N5–N1 Chấm Server',
                desc: 'Đề thi đủ 4 phần Từ vựng, Ngữ pháp, Đọc hiểu, Nghe hiểu kèm đồng hồ đếm ngược và phân tích điểm yếu.',
              },
              {
                icon: <ShieldCheck className="w-5 h-5" />,
                title: 'Tài khoản An toàn & Đồng bộ',
                desc: 'Quản lý đa thiết bị, xoay vòng Refresh Token HttpOnly, đặt lại mật khẩu và xuất dữ liệu cá nhân JSON.',
              },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-2xl border border-hust-border p-5 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-hust-soft-red text-hust-primary flex items-center justify-center mb-3.5">
                  {item.icon}
                </div>
                <h3 className="text-base font-bold text-hust-text-primary">{item.title}</h3>
                <p className="text-xs text-hust-text-secondary mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-hust-border py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-hust-text-secondary">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            <span>
              <strong className="text-hust-text-primary">HUST Nihongo</strong> — Master Japanese. One Day at a Time.
            </span>
          </div>
          <span className="font-bold text-hust-text-primary">Code by: Cuongdev1108</span>
        </div>
      </footer>
    </div>
  );
};
