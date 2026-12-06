import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, Shield, Star, X, BookOpen, Clock, Sparkles, Gamepad2 } from 'lucide-react';
import { useStreak } from '../../context/StreakContext.tsx';
import type { CalendarDay } from '../../types/index.ts';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export const StreakCalendar: React.FC = () => {
  const { calendarDays, fetchCalendar, streak } = useStreak();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [selectedDay, setSelectedDay] = useState<{ dateStr: string; data?: CalendarDay } | null>(null);

  useEffect(() => {
    void fetchCalendar(year, month);
  }, [year, month, fetchCalendar]);

  const todayStr = streak?.todayDate || new Date().toISOString().slice(0, 10);

  const dayMap = useMemo(() => {
    const m = new Map<string, CalendarDay>();
    calendarDays.forEach((d) => m.set(d.local_date, d));
    return m;
  }, [calendarDays]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(year, month - 1, 1));
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    // Monday = 0 ... Sunday = 6
    const offset = (firstDay.getUTCDay() + 6) % 7;
    const cells: Array<{ dayNum: number | null; dateStr: string | null }> = [];
    for (let i = 0; i < offset; i++) cells.push({ dayNum: null, dateStr: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ dayNum: d, dateStr });
    }
    return cells;
  }, [year, month]);

  const goPrev = () => {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const goNext = () => {
    const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1;
    if (isCurrentMonth) return;
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const isCurrentOrFutureMonth = year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);

  return (
    <div className="bg-white rounded-2xl border border-hust-border p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-hust-text-primary">Lịch chuỗi ngày học (Heatmap)</h3>
          <p className="text-xs text-hust-text-secondary">
            Chạm vào bất kỳ ngày nào để xem chi tiết số bài học, thời gian và XP.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            className="p-2 rounded-xl border border-hust-border hover:bg-hust-bg-secondary text-hust-text-primary"
            aria-label="Tháng trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-bold text-hust-text-primary min-w-[104px] text-center">
            Tháng {month}/{year}
          </span>
          <button
            type="button"
            onClick={goNext}
            disabled={isCurrentOrFutureMonth}
            className="p-2 rounded-xl border border-hust-border hover:bg-hust-bg-secondary text-hust-text-primary disabled:opacity-40"
            aria-label="Tháng sau"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 mb-2">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-center text-[11px] font-bold text-hust-text-secondary py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {calendarCells.map((cell, idx) => {
          if (!cell.dayNum || !cell.dateStr) {
            return <div key={`empty-${idx}`} className="h-11" />;
          }
          const data = dayMap.get(cell.dateStr);
          const isFuture = cell.dateStr > todayStr;
          const isToday = cell.dateStr === todayStr;
          const isStudied = Boolean(data && data.is_valid_study_day === 1);
          const isFrozen = Boolean(data && data.is_frozen === 1 && data.is_valid_study_day === 0);
          const hasMilestone = Boolean(data?.milestone_titles && data.milestone_titles.length > 0);
          const lessonsCount = data?.completed_lessons_count ?? 0;

          let bgStyle = 'bg-hust-bg-secondary text-hust-text-secondary border-transparent';
          if (isFuture) {
            bgStyle = 'bg-gray-50 text-gray-300 border-transparent cursor-not-allowed';
          } else if (isStudied) {
            bgStyle =
              lessonsCount >= 3
                ? 'bg-hust-primary text-white border-hust-primary font-bold shadow-xs'
                : lessonsCount === 2
                ? 'bg-[#E53945] text-white border-[#E53945] font-bold'
                : 'bg-[#FCEBED] text-hust-primary border-red-200 font-bold';
          } else if (isFrozen) {
            bgStyle = 'bg-sky-50 text-sky-700 border-sky-200 font-bold';
          }

          return (
            <button
              key={cell.dateStr}
              type="button"
              disabled={isFuture}
              onClick={() => setSelectedDay({ dateStr: cell.dateStr!, data })}
              className={`relative h-11 rounded-xl border text-xs flex flex-col items-center justify-center transition-all hover:scale-[1.03] ${bgStyle} ${
                isToday ? 'ring-2 ring-hust-primary ring-offset-1' : ''
              }`}
              title={`${cell.dateStr}${isStudied ? ` — ${lessonsCount} bài học` : isFrozen ? ' — Streak Freeze' : ''}`}
            >
              <span>{cell.dayNum}</span>
              <div className="flex items-center gap-0.5 mt-0.5 h-2.5">
                {isStudied && <Flame className="w-2.5 h-2.5" />}
                {isFrozen && <Shield className="w-2.5 h-2.5" />}
                {hasMilestone && <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-hust-border text-[11px] text-hust-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-[#FCEBED] border border-red-200" /> 1 bài
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-[#E53945]" /> 2 bài
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-hust-primary" /> 3+ bài
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-sky-100 border border-sky-300" /> Streak Freeze
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Star className="w-3 h-3 text-amber-500 fill-amber-400" /> Đạt mốc thưởng
        </span>
      </div>

      {/* Day Detail Breakdown Modal */}
      {selectedDay && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-hust-border animate-fade-in">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[11px] font-bold uppercase text-hust-primary">Chi tiết ngày học</p>
                <h4 className="text-base font-extrabold text-hust-text-primary">{selectedDay.dateStr}</h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                className="p-1.5 rounded-lg hover:bg-hust-bg-secondary text-hust-text-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedDay.data ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-hust-bg-secondary">
                    <div className="flex items-center gap-1.5 text-xs text-hust-text-secondary">
                      <BookOpen className="w-3.5 h-3.5 text-hust-primary" /> Bài học
                    </div>
                    <p className="text-lg font-extrabold text-hust-text-primary mt-1">
                      {selectedDay.data.completed_lessons_count}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-hust-bg-secondary">
                    <div className="flex items-center gap-1.5 text-xs text-hust-text-secondary">
                      <Clock className="w-3.5 h-3.5 text-hust-primary" /> Thời gian
                    </div>
                    <p className="text-lg font-extrabold text-hust-text-primary mt-1">
                      {selectedDay.data.study_minutes} phút
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-hust-bg-secondary">
                    <div className="flex items-center gap-1.5 text-xs text-hust-text-secondary">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" /> XP tích lũy
                    </div>
                    <p className="text-lg font-extrabold text-hust-text-primary mt-1">
                      +{selectedDay.data.xp_earned} XP
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-hust-bg-secondary">
                    <div className="flex items-center gap-1.5 text-xs text-hust-text-secondary">
                      <Gamepad2 className="w-3.5 h-3.5 text-emerald-600" /> Từ SRS / Game
                    </div>
                    <p className="text-lg font-extrabold text-hust-text-primary mt-1">
                      {selectedDay.data.words_learned_count} / {selectedDay.data.games_played_count}
                    </p>
                  </div>
                </div>

                {selectedDay.data.is_frozen === 1 && selectedDay.data.is_valid_study_day === 0 && (
                  <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-800">
                    Ngày này được bảo vệ bởi <strong>Streak Freeze</strong>.
                  </div>
                )}

                {selectedDay.data.milestone_titles && selectedDay.data.milestone_titles.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <p className="font-bold flex items-center gap-1 mb-1">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> Cột mốc đạt được:
                    </p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {selectedDay.data.milestone_titles.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-hust-text-secondary py-3">
                Chưa có hoạt động học tập nào được ghi nhận vào ngày này.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
