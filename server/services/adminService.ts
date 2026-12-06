import crypto from 'node:crypto';
import { db } from '../db/database.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { getLocalDateParts, shiftCalendarDate } from './streakService.ts';

export class AdminService {
  private static requireReason(reason: unknown): string {
    const cleaned = typeof reason === 'string' ? reason.trim() : '';
    if (cleaned.length < 3) {
      throw new AppError(400, 'Vui lòng nhập lý do thao tác quản trị (tối thiểu 3 ký tự) để lưu vào Audit Log.');
    }
    return cleaned.slice(0, 300);
  }

  private static writeAudit(
    adminId: string,
    action: string,
    targetType: string,
    targetId: string,
    reason: string,
    details: Record<string, unknown> = {}
  ): void {
    db.run(
      `INSERT INTO admin_audit_logs (id, admin_user_id, action, target_type, target_id, reason, details_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      crypto.randomUUID(),
      adminId,
      action,
      targetType,
      targetId,
      reason,
      JSON.stringify(details)
    );
  }

  public static getAnalytics() {
    const { dateStr: today } = getLocalDateParts('Asia/Ho_Chi_Minh');
    const date7d = shiftCalendarDate(today, -6);
    const date30d = shiftCalendarDate(today, -29);

    const totalUsers = db.get<{ c: number }>("SELECT COUNT(*) as c FROM users WHERE status != 'deleted'")?.c ?? 0;
    const dau =
      db.get<{ c: number }>('SELECT COUNT(DISTINCT user_id) as c FROM study_sessions WHERE local_date = ?', today)
        ?.c ?? 0;
    const mau =
      db.get<{ c: number }>('SELECT COUNT(DISTINCT user_id) as c FROM study_sessions WHERE local_date >= ?', date30d)
        ?.c ?? 0;
    const newUsers7d =
      db.get<{ c: number }>(
        "SELECT COUNT(*) as c FROM users WHERE substr(created_at, 1, 10) >= ? AND status != 'deleted'",
        date7d
      )?.c ?? 0;

    const totalLessonsCompleted =
      db.get<{ c: number }>("SELECT COUNT(*) as c FROM lesson_completion_events WHERE validation_status = 'valid'")
        ?.c ?? 0;
    const totalGameSessions =
      db.get<{ c: number }>("SELECT COUNT(*) as c FROM game_sessions WHERE status = 'completed'")?.c ?? 0;
    const totalMockAttempts = db.get<{ c: number }>('SELECT COUNT(*) as c FROM mock_test_attempts')?.c ?? 0;
    const avgMinRow = db.get<{ avg: number | null }>('SELECT AVG(study_minutes) as avg FROM streak_days WHERE study_minutes > 0');
    const vocabMasteredTotal =
      db.get<{ c: number }>("SELECT COUNT(*) as c FROM vocabulary_progress WHERE status = 'mastered'")?.c ?? 0;

    const stkAgg = db.get<{
      activeStreaks: number;
      streaks7Plus: number;
      streaks30Plus: number;
      streaks100Plus: number;
      maxStreak: number;
      avgStreak: number;
    }>(
      `SELECT
         SUM(CASE WHEN current_streak > 0 THEN 1 ELSE 0 END) as activeStreaks,
         SUM(CASE WHEN current_streak >= 7 THEN 1 ELSE 0 END) as streaks7Plus,
         SUM(CASE WHEN current_streak >= 30 THEN 1 ELSE 0 END) as streaks30Plus,
         SUM(CASE WHEN current_streak >= 100 THEN 1 ELSE 0 END) as streaks100Plus,
         COALESCE(MAX(longest_streak), 0) as maxStreak,
         COALESCE(AVG(current_streak), 0) as avgStreak
       FROM user_streaks`
    );

    const contentCounts = {
      levels: db.get<{ c: number }>('SELECT COUNT(*) as c FROM jlpt_levels')?.c ?? 0,
      units: db.get<{ c: number }>('SELECT COUNT(*) as c FROM curriculum_units')?.c ?? 0,
      lessons: db.get<{ c: number }>('SELECT COUNT(*) as c FROM lessons')?.c ?? 0,
      vocabulary: db.get<{ c: number }>('SELECT COUNT(*) as c FROM vocabulary_items')?.c ?? 0,
      grammar: db.get<{ c: number }>('SELECT COUNT(*) as c FROM grammar_points')?.c ?? 0,
      kanji: db.get<{ c: number }>('SELECT COUNT(*) as c FROM kanji_items')?.c ?? 0,
      games: db.get<{ c: number }>('SELECT COUNT(*) as c FROM game_definitions')?.c ?? 0,
      mockTests: db.get<{ c: number }>('SELECT COUNT(*) as c FROM mock_tests')?.c ?? 0,
    };

    const recentMilestoneClaims = db.all(
      `SELECT usm.id, u.display_name, u.email, sm.title as milestone_title, sm.xp_reward, usm.claimed_at
       FROM user_streak_milestones usm
       JOIN users u ON u.id = usm.user_id
       JOIN streak_milestones sm ON sm.id = usm.milestone_id
       WHERE usm.reward_status = 'claimed'
       ORDER BY usm.claimed_at DESC LIMIT 15`
    );

    return {
      totalUsers,
      dau,
      mau,
      newUsers7d,
      totalLessonsCompleted,
      totalGameSessions,
      totalMockAttempts,
      avgStudyMinutesPerDay: Math.round(avgMinRow?.avg ?? 0),
      vocabMasteredTotal,
      streakStats: {
        activeStreaks: stkAgg?.activeStreaks ?? 0,
        streaks7Plus: stkAgg?.streaks7Plus ?? 0,
        streaks30Plus: stkAgg?.streaks30Plus ?? 0,
        streaks100Plus: stkAgg?.streaks100Plus ?? 0,
        maxStreak: stkAgg?.maxStreak ?? 0,
        avgStreak: Number((stkAgg?.avgStreak ?? 0).toFixed(1)),
      },
      contentCounts,
      recentMilestoneClaims,
    };
  }

  public static getUsers(params: { search?: string; status?: string; page?: number; limit?: number }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 25));
    const offset = (page - 1) * limit;

    const conds: string[] = [];
    const args: Array<string | number> = [];

    if (params.status && params.status !== 'ALL') {
      conds.push('u.status = ?');
      args.push(params.status);
    }
    if (params.search && params.search.trim()) {
      const like = `%${params.search.trim()}%`;
      conds.push('(u.email LIKE ? OR u.display_name LIKE ? OR u.full_name LIKE ?)');
      args.push(like, like, like);
    }
    const where = conds.length > 0 ? `WHERE ${conds.join(' AND ')}` : '';

    const total = db.get<{ c: number }>(`SELECT COUNT(*) as c FROM users u ${where}`, ...args)?.c ?? 0;

    // STRICT: Never select password_hash!
    const users = db.all(
      `SELECT u.id, u.email, u.display_name, u.full_name, u.role, u.status, u.created_at,
              COALESCE(p.xp, 0) as xp, COALESCE(p.current_level, 'N5') as current_level,
              COALESCE(p.target_level, 'N1') as target_level, COALESCE(p.lessons_completed, 0) as lessons_completed,
              COALESCE(s.current_streak, 0) as current_streak, COALESCE(s.longest_streak, 0) as longest_streak,
              s.last_active_date
       FROM users u
       LEFT JOIN user_profiles p ON p.user_id = u.id
       LEFT JOIN user_streaks s ON s.user_id = u.id
       ${where}
       ORDER BY u.created_at DESC
       LIMIT ? OFFSET ?`,
      ...args,
      limit,
      offset
    );

    return { users, total };
  }

  public static toggleUserStatus(
    adminId: string,
    targetUserId: string,
    status: 'active' | 'suspended',
    reasonInput: unknown
  ) {
    const reason = this.requireReason(reasonInput);
    if (!['active', 'suspended'].includes(status)) {
      throw new AppError(400, 'Trạng thái không hợp lệ (chỉ chấp nhận active hoặc suspended).');
    }
    if (adminId === targetUserId) {
      throw new AppError(400, 'Không thể tự khóa tài khoản quản trị đang sử dụng.');
    }

    const user = db.get<{ id: string; email: string; status: string }>(
      'SELECT id, email, status FROM users WHERE id = ?',
      targetUserId
    );
    if (!user) throw new AppError(404, 'Không tìm thấy tài khoản người dùng.');

    return db.transaction(() => {
      db.run("UPDATE users SET status = ?, updated_at = datetime('now') WHERE id = ?", status, targetUserId);
      if (status === 'suspended') {
        db.run("UPDATE user_sessions SET revoked_at = datetime('now') WHERE user_id = ? AND revoked_at IS NULL", targetUserId);
      }
      this.writeAudit(adminId, 'USER_STATUS_CHANGE', 'user', targetUserId, reason, {
        email: user.email,
        previousStatus: user.status,
        newStatus: status,
      });
      return {
        message: status === 'suspended' ? `Đã tạm khóa tài khoản ${user.email}.` : `Đã kích hoạt lại tài khoản ${user.email}.`,
      };
    });
  }

  public static getMilestones() {
    return db.all('SELECT * FROM streak_milestones ORDER BY milestone_days ASC');
  }

  public static updateMilestone(
    adminId: string,
    milestoneId: string,
    data: { xpReward?: number; coinReward?: number; isActive?: boolean; reason?: unknown }
  ) {
    const reason = this.requireReason(data.reason);
    const ms = db.get<{ id: string; xp_reward: number; coin_reward: number; is_active: number }>(
      'SELECT id, xp_reward, coin_reward, is_active FROM streak_milestones WHERE id = ?',
      milestoneId
    );
    if (!ms) throw new AppError(404, 'Không tìm thấy cột mốc.');

    const nextXp =
      typeof data.xpReward === 'number' && data.xpReward >= 0 && data.xpReward <= 50000
        ? Math.round(data.xpReward)
        : ms.xp_reward;
    const nextCoins =
      typeof data.coinReward === 'number' && data.coinReward >= 0 && data.coinReward <= 50000
        ? Math.round(data.coinReward)
        : ms.coin_reward;
    const nextActive = typeof data.isActive === 'boolean' ? (data.isActive ? 1 : 0) : ms.is_active;

    return db.transaction(() => {
      db.run(
        'UPDATE streak_milestones SET xp_reward = ?, coin_reward = ?, is_active = ? WHERE id = ?',
        nextXp,
        nextCoins,
        nextActive,
        milestoneId
      );
      this.writeAudit(adminId, 'MILESTONE_UPDATE', 'streak_milestone', milestoneId, reason, {
        before: { xp: ms.xp_reward, coins: ms.coin_reward, active: ms.is_active },
        after: { xp: nextXp, coins: nextCoins, active: nextActive },
      });
      return { message: 'Đã cập nhật cấu hình cột mốc thưởng và ghi nhận Audit Log.' };
    });
  }

  public static createContentItem(
    adminId: string,
    type: 'vocabulary' | 'grammar' | 'kanji' | 'unit',
    payload: Record<string, unknown>
  ) {
    const reason = this.requireReason(payload.reason);
    const levelCode = String(payload.levelCode || 'N5').toUpperCase();
    const level = db.get<{ id: string }>('SELECT id FROM jlpt_levels WHERE code = ?', levelCode);
    if (!level) throw new AppError(400, `Cấp độ JLPT ${levelCode} không tồn tại.`);

    const firstUnit = db.get<{ id: string }>(
      'SELECT id FROM curriculum_units WHERE level_id = ? ORDER BY order_index ASC LIMIT 1',
      level.id
    );
    const unitId = typeof payload.unitId === 'string' && payload.unitId.trim() ? payload.unitId.trim() : firstUnit?.id;
    const id = `cms-${type}-${crypto.randomUUID().slice(0, 8)}`;

    return db.transaction(() => {
      if (type === 'vocabulary') {
        const kanji = String(payload.kanji || '').trim();
        const hiragana = String(payload.hiragana || '').trim();
        const meaning = String(payload.vietnamese_meaning || payload.meaning || '').trim();
        if (!kanji || !hiragana || !meaning || !unitId) {
          throw new AppError(400, 'Thiếu thông tin bắt buộc cho từ vựng (kanji, hiragana, meaning).');
        }
        db.run(
          `INSERT INTO vocabulary_items
            (id, level_id, unit_id, kanji, hiragana, furigana, romaji, vietnamese_meaning, part_of_speech, topic, example_japanese, example_vietnamese)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          id,
          level.id,
          unitId,
          kanji,
          hiragana,
          `${kanji}（${hiragana}）`,
          String(payload.romaji || ''),
          meaning,
          String(payload.part_of_speech || 'Danh từ'),
          String(payload.topic || 'Bổ sung CMS'),
          String(payload.example_japanese || `${kanji}を使います。`),
          String(payload.example_vietnamese || `Sử dụng từ ${meaning}.`)
        );
      } else if (type === 'grammar') {
        const pattern = String(payload.pattern || '').trim();
        const meaning = String(payload.meaning_vi || payload.meaning || '').trim();
        const structure = String(payload.structure || pattern).trim();
        if (!pattern || !meaning || !unitId) {
          throw new AppError(400, 'Thiếu thông tin bắt buộc cho ngữ pháp (pattern, meaning).');
        }
        db.run(
          `INSERT INTO grammar_points
            (id, level_id, unit_id, pattern, meaning_vi, structure, vietnamese_explanation, context, examples_json, common_mistakes, order_index)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'Bổ sung CMS', ?, ?, 99)`,
          id,
          level.id,
          unitId,
          pattern,
          meaning,
          structure,
          String(payload.vietnamese_explanation || meaning),
          JSON.stringify([{ jp: String(payload.example_jp || ''), vi: String(payload.example_vi || '') }]),
          String(payload.common_mistakes || '')
        );
      } else if (type === 'kanji') {
        const kanji = String(payload.kanji || '').trim();
        const hanViet = String(payload.han_viet || '').trim();
        const meaning = String(payload.meaning_vi || '').trim();
        if (!kanji || !meaning) {
          throw new AppError(400, 'Thiếu thông tin bắt buộc cho Kanji (kanji, meaning_vi).');
        }
        db.run(
          `INSERT INTO kanji_items
            (id, level_id, unit_id, kanji, han_viet, onyomi, kunyomi, meaning_vi, radicals, stroke_count, compound_words_json, example_japanese, example_vietnamese)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?)`,
          id,
          level.id,
          unitId ?? null,
          kanji,
          hanViet || kanji,
          String(payload.onyomi || '—'),
          String(payload.kunyomi || '—'),
          meaning,
          String(payload.radicals || '—'),
          Math.max(1, Number(payload.stroke_count) || 5),
          String(payload.example_japanese || ''),
          String(payload.example_vietnamese || '')
        );
      } else if (type === 'unit') {
        const title = String(payload.title || '').trim();
        const description = String(payload.description || '').trim();
        if (!title) throw new AppError(400, 'Thiếu tiêu đề Unit.');
        const maxNum =
          db.get<{ m: number }>('SELECT COALESCE(MAX(unit_number), 0) as m FROM curriculum_units WHERE level_id = ?', level.id)
            ?.m ?? 0;
        db.run(
          `INSERT INTO curriculum_units (id, level_id, unit_number, title, description, topic, source_attribution, order_index)
           VALUES (?, ?, ?, ?, ?, ?, 'Biên soạn nội bộ qua Admin CMS HUST Nihongo', ?)`,
          id,
          level.id,
          maxNum + 1,
          title,
          description || title,
          String(payload.topic || title),
          maxNum + 1
        );
      } else {
        throw new AppError(400, 'Loại nội dung không được hỗ trợ.');
      }

      this.writeAudit(adminId, 'CONTENT_CREATE', type, id, reason, { levelCode });
      return { id, message: `Đã thêm mới nội dung ${type} (${id}) thành công.` };
    });
  }

  public static deleteContentItem(
    adminId: string,
    type: 'vocabulary' | 'grammar' | 'kanji' | 'unit',
    id: string,
    reasonInput: unknown
  ) {
    const reason = this.requireReason(reasonInput);
    const tableMap: Record<string, string> = {
      vocabulary: 'vocabulary_items',
      grammar: 'grammar_points',
      kanji: 'kanji_items',
      unit: 'curriculum_units',
    };
    const table = tableMap[type];
    if (!table) throw new AppError(400, 'Loại nội dung không hợp lệ.');

    return db.transaction(() => {
      const res = db.run(`DELETE FROM ${table} WHERE id = ?`, id);
      if (Number(res.changes) === 0) {
        throw new AppError(404, 'Không tìm thấy mục nội dung cần xóa.');
      }
      this.writeAudit(adminId, 'CONTENT_DELETE', type, id, reason, {});
      return { message: `Đã xóa mục ${type} (${id}) và ghi nhận vào Audit Log.` };
    });
  }

  public static getStreakLogs() {
    return db.all(
      `SELECT lce.id, u.display_name, u.email, COALESCE(l.title, lce.lesson_id) as lesson_title,
              lce.local_date, lce.score, lce.validation_status, lce.completed_at
       FROM lesson_completion_events lce
       JOIN users u ON u.id = lce.user_id
       LEFT JOIN lessons l ON l.id = lce.lesson_id
       ORDER BY lce.completed_at DESC LIMIT 80`
    );
  }

  public static getAuditLogs() {
    return db.all(
      `SELECT a.id, COALESCE(u.display_name, 'System') as admin_name, a.action, a.target_type,
              a.target_id, a.reason, a.details_json, a.created_at
       FROM admin_audit_logs a
       LEFT JOIN users u ON u.id = a.admin_user_id
       ORDER BY a.created_at DESC LIMIT 100`
    );
  }
}
