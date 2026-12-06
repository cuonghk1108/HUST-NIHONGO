import crypto from 'node:crypto';
import { db } from '../db/database.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { StreakService, getLocalDateParts, shiftCalendarDate } from './streakService.ts';
import { RewardService } from './rewardService.ts';
import { getN5KaiwaVideoMeta } from '../routes/mediaRoutes.ts';
import { recordUserMistake } from './advancedLearningService.ts';
import { getN5KanjiRoadmapPayload } from '../db/curriculum/n5KanjiBookData.ts';

interface RawQuizQuestion {
  id: string;
  prompt: string;
  audioText?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface RawMockQuestion {
  id: string;
  section: 'vocabulary' | 'grammar' | 'reading' | 'listening';
  prompt: string;
  passage?: string;
  audioText?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export class LearningService {
  public static getLevels(userId?: string) {
    const levels = db.all<{
      id: string;
      code: string;
      name: string;
      tagline: string;
      description: string;
      reference_note: string;
      target_vocab: number;
      target_kanji: number;
      target_grammar: number;
      total_units: number;
      outcomes_json: string;
    }>(
      `SELECT id, code, name, tagline, description, reference_note, target_vocab, target_kanji, target_grammar, total_units, outcomes_json
       FROM jlpt_levels WHERE is_active = 1
       ORDER BY CASE code WHEN 'N5' THEN 1 WHEN 'N4' THEN 2 WHEN 'N3' THEN 3 WHEN 'N2' THEN 4 ELSE 5 END`
    );

    return levels.map((lvl) => {
      const unitCount =
        db.get<{ c: number }>('SELECT COUNT(*) as c FROM curriculum_units WHERE level_id = ?', lvl.id)?.c ?? 0;
      const lessonCount =
        db.get<{ c: number }>(
          `SELECT COUNT(*) as c FROM lessons l
           JOIN curriculum_units u ON u.id = l.unit_id
           WHERE u.level_id = ?`,
          lvl.id
        )?.c ?? 0;

      let completedLessons = 0;
      if (userId) {
        completedLessons =
          db.get<{ c: number }>(
            `SELECT COUNT(DISTINCT lce.lesson_id) as c
             FROM lesson_completion_events lce
             JOIN lessons l ON l.id = lce.lesson_id
             JOIN curriculum_units u ON u.id = l.unit_id
             WHERE lce.user_id = ? AND u.level_id = ? AND lce.validation_status = 'valid'`,
            userId,
            lvl.id
          )?.c ?? 0;
      }

      return {
        id: lvl.id,
        code: lvl.code,
        name: lvl.name,
        tagline: lvl.tagline,
        description: lvl.description,
        reference_note: lvl.reference_note,
        target_vocab: lvl.target_vocab,
        target_kanji: lvl.target_kanji,
        target_grammar: lvl.target_grammar,
        total_units: lvl.total_units,
        actual_units: unitCount,
        actual_lessons: lessonCount,
        completed_lessons: completedLessons,
        outcomes: safeJsonParse<string[]>(lvl.outcomes_json, []),
      };
    });
  }

  public static getUnits(levelCode: string, userId?: string) {
    const code = levelCode.toUpperCase();
    const level = db.get<{ id: string; code: string }>('SELECT id, code FROM jlpt_levels WHERE code = ?', code);
    if (!level) {
      throw new AppError(404, `Không tìm thấy cấp độ JLPT ${code}.`);
    }

    const units = db.all<{
      id: string;
      level_id: string;
      unit_number: number;
      title: string;
      description: string;
      topic: string;
      source_attribution: string;
      dialogue_json: string;
      order_index: number;
    }>(
      `SELECT id, level_id, unit_number, title, description, topic, source_attribution, dialogue_json, order_index
       FROM curriculum_units WHERE level_id = ? ORDER BY order_index ASC`,
      level.id
    );

    return units.map((u) => {
      const totalLessons = db.get<{ c: number }>('SELECT COUNT(*) as c FROM lessons WHERE unit_id = ?', u.id)?.c ?? 0;
      const vocabCount =
        db.get<{ c: number }>('SELECT COUNT(*) as c FROM vocabulary_items WHERE unit_id = ?', u.id)?.c ?? 0;
      const grammarCount =
        db.get<{ c: number }>('SELECT COUNT(*) as c FROM grammar_points WHERE unit_id = ?', u.id)?.c ?? 0;
      const kanjiCount =
        db.get<{ c: number }>('SELECT COUNT(*) as c FROM kanji_items WHERE unit_id = ?', u.id)?.c ?? 0;

      let completedLessons = 0;
      if (userId) {
        completedLessons =
          db.get<{ c: number }>(
            `SELECT COUNT(DISTINCT lce.lesson_id) as c
             FROM lesson_completion_events lce
             JOIN lessons l ON l.id = lce.lesson_id
             WHERE lce.user_id = ? AND l.unit_id = ? AND lce.validation_status = 'valid'`,
            userId,
            u.id
          )?.c ?? 0;
      }

      const kaiwaVideo = level.code === 'N5' ? getN5KaiwaVideoMeta(u.unit_number) : null;
      return {
        id: u.id,
        level_id: u.level_id,
        level_code: level.code,
        unit_number: u.unit_number,
        title: u.title,
        description: u.description,
        topic: u.topic,
        source_attribution: u.source_attribution,
        dialogue: safeJsonParse(u.dialogue_json, []),
        kaiwa_video_url: kaiwaVideo?.videoUrl ?? null,
        order_index: u.order_index,
        total_lessons: totalLessons,
        completed_lessons: completedLessons,
        vocab_count: vocabCount,
        grammar_count: grammarCount,
        kanji_count: kanjiCount,
      };
    });
  }

  public static getLessons(unitId: string, userId?: string) {
    const unit = db.get<{ id: string; title: string; unit_number: number; level_id: string }>(
      'SELECT id, title, unit_number, level_id FROM curriculum_units WHERE id = ?',
      unitId
    );
    if (!unit) {
      throw new AppError(404, 'Không tìm thấy Unit bài học.');
    }
    const level = db.get<{ code: string }>('SELECT code FROM jlpt_levels WHERE id = ?', unit.level_id);
    const lessons = db.all<{
      id: string;
      unit_id: string;
      lesson_number: number;
      title: string;
      lesson_type: string;
      estimated_minutes: number;
      xp_reward: number;
      completion_rule: string;
      min_pass_score: number;
      order_index: number;
    }>('SELECT id, unit_id, lesson_number, title, lesson_type, estimated_minutes, xp_reward, completion_rule, min_pass_score, order_index FROM lessons WHERE unit_id = ? ORDER BY order_index ASC', unitId);

    let completedSet = new Set<string>();
    if (userId) {
      const done = db.all<{ lesson_id: string }>(
        `SELECT DISTINCT lesson_id FROM lesson_completion_events
         WHERE user_id = ? AND validation_status = 'valid'`,
        userId
      );
      completedSet = new Set(done.map((d) => d.lesson_id));
    }

    return lessons.map((l) => ({
      ...l,
      unit_title: unit.title,
      unit_number: unit.unit_number,
      level_code: level?.code ?? 'N5',
      is_completed: completedSet.has(l.id) ? 1 : 0,
    }));
  }

  public static getAllLessons(levelCode?: string, userId?: string) {
    const params: string[] = [];
    let where = '';
    if (levelCode && levelCode !== 'ALL') {
      where = 'WHERE lv.code = ?';
      params.push(levelCode.toUpperCase());
    }

    const rows = db.all<{
      id: string;
      unit_id: string;
      unit_title: string;
      unit_number: number;
      level_code: string;
      lesson_number: number;
      title: string;
      lesson_type: string;
      estimated_minutes: number;
      xp_reward: number;
      completion_rule: string;
      min_pass_score: number;
      order_index: number;
    }>(
      `SELECT l.id, l.unit_id, u.title as unit_title, u.unit_number, lv.code as level_code,
              l.lesson_number, l.title, l.lesson_type, l.estimated_minutes, l.xp_reward,
              l.completion_rule, l.min_pass_score, l.order_index
       FROM lessons l
       JOIN curriculum_units u ON u.id = l.unit_id
       JOIN jlpt_levels lv ON lv.id = u.level_id
       ${where}
       ORDER BY CASE lv.code WHEN 'N5' THEN 1 WHEN 'N4' THEN 2 WHEN 'N3' THEN 3 WHEN 'N2' THEN 4 ELSE 5 END,
                u.order_index ASC, l.order_index ASC`,
      ...params
    );

    let completedSet = new Set<string>();
    if (userId) {
      const done = db.all<{ lesson_id: string }>(
        `SELECT DISTINCT lesson_id FROM lesson_completion_events WHERE user_id = ? AND validation_status = 'valid'`,
        userId
      );
      completedSet = new Set(done.map((d) => d.lesson_id));
    }

    return rows.map((r) => ({
      ...r,
      is_completed: completedSet.has(r.id) ? 1 : 0,
    }));
  }

  public static getLessonDetail(lessonId: string, userId?: string) {
    const row = db.get<{
      id: string;
      unit_id: string;
      lesson_number: number;
      title: string;
      lesson_type: string;
      estimated_minutes: number;
      xp_reward: number;
      completion_rule: string;
      min_pass_score: number;
      quiz_json: string;
      order_index: number;
      unit_title: string;
      unit_number: number;
      source_attribution: string;
      dialogue_json: string;
      level_code: string;
    }>(
      `SELECT l.*, u.title as unit_title, u.unit_number, u.source_attribution, u.dialogue_json, lv.code as level_code
       FROM lessons l
       JOIN curriculum_units u ON u.id = l.unit_id
       JOIN jlpt_levels lv ON lv.id = u.level_id
       WHERE l.id = ?`,
      lessonId
    );

    if (!row) {
      throw new AppError(404, 'Không tìm thấy bài học này.');
    }

    const isCompleted = userId
      ? Boolean(
          db.get<{ id: string }>(
            `SELECT id FROM lesson_completion_events
             WHERE user_id = ? AND lesson_id = ? AND validation_status = 'valid' LIMIT 1`,
            userId,
            lessonId
          )
        )
      : false;

    const vocabRows = db.all<Record<string, unknown>>(
      `SELECT v.*, ? as level_code
       FROM vocabulary_items v WHERE v.unit_id = ?
       ORDER BY CAST(SUBSTR(v.id, INSTR(v.id, '-v') + 2) AS INTEGER) ASC, v.id ASC`,
      row.level_code,
      row.unit_id
    );

    const vocabulary = vocabRows.map((v) => {
      if (!userId) return v;
      const prog = db.get<{
        status: string;
        is_favorite: number;
        personal_note: string;
        interval_days: number;
        repetition: number;
      }>('SELECT status, is_favorite, personal_note, interval_days, repetition FROM vocabulary_progress WHERE user_id = ? AND vocabulary_id = ?', userId, String(v.id));
      return {
        ...v,
        srs_status: prog?.status ?? 'new',
        is_favorite: prog?.is_favorite ?? 0,
        personal_note: prog?.personal_note ?? '',
        interval_days: prog?.interval_days ?? 0,
        repetition: prog?.repetition ?? 0,
      };
    });

    const grammarRows = db.all<{
      id: string;
      level_id: string;
      unit_id: string;
      pattern: string;
      meaning_vi: string;
      structure: string;
      vietnamese_explanation: string;
      context: string;
      examples_json: string;
      similar_patterns_json: string;
      common_mistakes: string;
      exercise_json: string;
      order_index: number;
    }>('SELECT * FROM grammar_points WHERE unit_id = ? ORDER BY order_index ASC', row.unit_id);

    const grammar = grammarRows.map((g) => {
      const rawEx = safeJsonParse<{ prompt?: string; question?: string; options?: string[]; correctIndex?: number; explanationVi?: string }>(g.exercise_json, {});
      return {
        id: g.id,
        level_id: g.level_id,
        level_code: row.level_code,
        unit_id: g.unit_id,
        pattern: g.pattern,
        meaning_vi: g.meaning_vi,
        structure: g.structure,
        vietnamese_explanation: g.vietnamese_explanation,
        context: g.context,
        examples: safeJsonParse(g.examples_json, []),
        similar_patterns: safeJsonParse(g.similar_patterns_json, []),
        common_mistakes: g.common_mistakes,
        exercise:
          rawEx.options && rawEx.options.length > 0
            ? {
                question: rawEx.question || rawEx.prompt || '',
                options: rawEx.options,
                correctIndex: rawEx.correctIndex ?? 0,
                explanationVi: rawEx.explanationVi || g.vietnamese_explanation,
              }
            : undefined,
        order_index: g.order_index,
      };
    });

    const kanjiRows = db.all<{
      id: string;
      level_id: string;
      unit_id: string | null;
      kanji: string;
      han_viet: string;
      onyomi: string;
      kunyomi: string;
      meaning_vi: string;
      radicals: string;
      stroke_count: number;
      stroke_order_svg: string;
      compound_words_json: string;
      example_japanese: string;
      example_vietnamese: string;
      mnemonic_vi: string;
      structure_type: string;
      components_json: string;
      book_unit: number | null;
      book_number: number | null;
      pictogram_key: string;
    }>(
      `SELECT * FROM kanji_items WHERE unit_id = ?
       ORDER BY COALESCE(book_number, 9999) ASC, CAST(SUBSTR(id, INSTR(id, '-k') + 2) AS INTEGER) ASC, id ASC`,
      row.unit_id
    );

    const kanji = kanjiRows.map((k) => ({
      ...k,
      level_code: row.level_code,
      compounds: safeJsonParse(k.compound_words_json, []),
      components: safeJsonParse(k.components_json, []),
    }));

    const rawQuiz = safeJsonParse<RawQuizQuestion[]>(row.quiz_json, []);
    const quizType =
      row.lesson_type === 'grammar' || row.lesson_type === 'kanji' || row.lesson_type === 'listening'
        ? row.lesson_type
        : 'vocabulary';
    const practiceQuiz = rawQuiz.map((q) => ({
      id: q.id,
      type: quizType,
      prompt: q.prompt,
      audioText: q.audioText,
      options: q.options,
      correctAnswer: q.options[q.correctIndex] ?? q.options[0] ?? '',
      explanation: q.explanation,
    }));

    const kaiwaVideo = row.level_code === 'N5' ? getN5KaiwaVideoMeta(row.unit_number) : null;

    return {
      lesson: {
        id: row.id,
        unit_id: row.unit_id,
        unit_title: row.unit_title,
        unit_number: row.unit_number,
        level_code: row.level_code,
        lesson_number: row.lesson_number,
        title: row.title,
        lesson_type: row.lesson_type,
        estimated_minutes: row.estimated_minutes,
        xp_reward: row.xp_reward,
        completion_rule: row.completion_rule,
        min_pass_score: row.min_pass_score,
        order_index: row.order_index,
        is_completed: isCompleted ? 1 : 0,
        source_attribution: row.source_attribution,
        dialogue: safeJsonParse(row.dialogue_json, []),
        kaiwa_video_url: kaiwaVideo?.videoUrl ?? null,
      },
      vocabulary,
      grammar,
      kanji,
      practiceQuiz,
    };
  }

  public static startLesson(userId: string, lessonId: string) {
    const lesson = db.get<{ id: string }>('SELECT id FROM lessons WHERE id = ?', lessonId);
    if (!lesson) {
      throw new AppError(404, 'Không tìm thấy bài học.');
    }
    const attemptId = crypto.randomUUID();
    const startedAt = new Date().toISOString();
    db.run(
      `INSERT INTO lesson_attempts (id, user_id, lesson_id, status, started_at)
       VALUES (?, ?, ?, 'in_progress', ?)`,
      attemptId,
      userId,
      lessonId,
      startedAt
    );
    return { attemptId, startedAt };
  }

  /**
   * Backend-verified lesson completion:
   * - Grades answers server-side against `lessons.quiz_json` (never trusts client score or client XP).
   * - Enforces `min_pass_score` (default 60%); failing attempts do NOT update Streak or grant XP!
   * - Enforces `idempotencyKey` to prevent duplicate XP/Streak rewards on retry or double-click.
   */
  public static completeLesson(
    userId: string,
    lessonId: string,
    payload: {
      attemptId?: string;
      answers?: Record<string, string>;
      studyMinutes?: number;
      idempotencyKey?: string;
      now?: Date;
    }
  ) {
    const lesson = db.get<{
      id: string;
      unit_id: string;
      title: string;
      xp_reward: number;
      estimated_minutes: number;
      min_pass_score: number;
      quiz_json: string;
      level_code: string;
    }>(
      `SELECT l.id, l.unit_id, l.title, l.xp_reward, l.estimated_minutes, l.min_pass_score, l.quiz_json, lv.code as level_code
       FROM lessons l
       JOIN curriculum_units u ON u.id = l.unit_id
       JOIN jlpt_levels lv ON lv.id = u.level_id
       WHERE l.id = ?`,
      lessonId
    );

    if (!lesson) {
      throw new AppError(404, 'Không tìm thấy bài học để hoàn thành.');
    }

    if (payload.attemptId) {
      const attempt = db.get<{ id: string; user_id: string; lesson_id: string }>(
        'SELECT id, user_id, lesson_id FROM lesson_attempts WHERE id = ?',
        payload.attemptId
      );
      if (!attempt || attempt.user_id !== userId || attempt.lesson_id !== lessonId) {
        throw new AppError(400, 'Phiên làm bài (attemptId) không hợp lệ cho bài học này.');
      }
    }

    const quizQuestions = safeJsonParse<RawQuizQuestion[]>(lesson.quiz_json, []);
    const answers = payload.answers ?? {};

    let score = 0;
    if (quizQuestions.length > 0) {
      let correct = 0;
      for (const q of quizQuestions) {
        const expectedText = q.options[q.correctIndex] ?? '';
        const submitted = answers[q.id];
        if (
          typeof submitted === 'string' &&
          (submitted.trim() === expectedText.trim() || submitted.trim() === String(q.correctIndex))
        ) {
          correct += 1;
        }
      }
      score = Math.round((correct / quizQuestions.length) * 100);
    } else {
      score = 100;
    }

    const minPass = lesson.min_pass_score || 60;
    const passed = score >= minPass;

    if (!passed) {
      if (payload.attemptId) {
        db.run(
          `UPDATE lesson_attempts SET score = ?, answers_json = ? WHERE id = ?`,
          score,
          JSON.stringify(answers),
          payload.attemptId
        );
      }
      const status = StreakService.getStreakStatus(userId, payload.now);
      return {
        passed: false,
        idempotent: false,
        score,
        isNewStreakDay: false,
        currentStreak: status.currentStreak,
        longestStreak: status.longestStreak,
        earnedXp: 0,
        earnedCoins: 0,
        unlockedMilestones: [],
        message: `Bạn đạt ${score}% (cần tối thiểu ${minPass}% để hoàn thành bài học và tính Streak). Hãy ôn lại và thử lại nhé!`,
      };
    }

    const idempotencyKey =
      payload.idempotencyKey?.trim() ||
      `lesson_${userId}_${lessonId}_${payload.attemptId || crypto.randomUUID()}`;
    const studyMinutes = Math.max(
      1,
      Math.min(120, Math.round(payload.studyMinutes || lesson.estimated_minutes || 10))
    );
    const coinReward = Math.max(5, Math.round(lesson.xp_reward / 3));

    return db.transaction(() => {
      // Mark attempt completed
      if (payload.attemptId) {
        db.run(
          `UPDATE lesson_attempts SET status = 'completed', score = ?, answers_json = ?, completed_at = datetime('now') WHERE id = ?`,
          score,
          JSON.stringify(answers),
          payload.attemptId
        );
      }

      const streakRes = StreakService.recordLessonCompletion({
        userId,
        lessonId,
        attemptId: payload.attemptId ?? null,
        sessionId: payload.attemptId || crypto.randomUUID(),
        score,
        studyMinutes,
        xpReward: lesson.xp_reward,
        coinReward,
        idempotencyKey,
        now: payload.now,
      });

      if (!streakRes.idempotent) {
        // Log unified study_sessions entry
        db.run(
          `INSERT INTO study_sessions
            (id, user_id, activity_type, reference_id, title, level_code, score, xp_earned, coins_earned, duration_seconds, local_date, idempotency_key)
           VALUES (?, ?, 'lesson', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          crypto.randomUUID(),
          userId,
          lesson.id,
          lesson.title,
          lesson.level_code,
          score,
          streakRes.earnedXp,
          streakRes.earnedCoins,
          studyMinutes * 60,
          streakRes.localDate,
          idempotencyKey
        );

        // Enqueue this unit's vocabulary into SRS as 'learning' if not yet tracked
        const unitVocab = db.all<{ id: string }>('SELECT id FROM vocabulary_items WHERE unit_id = ?', lesson.unit_id);
        const tomorrowIso = shiftCalendarDate(streakRes.localDate, 1);
        for (const v of unitVocab) {
          db.run(
            `INSERT OR IGNORE INTO vocabulary_progress (id, user_id, vocabulary_id, interval_days, repetition, ease_factor, due_date, status)
             VALUES (?, ?, ?, 1, 0, 2.5, ?, 'learning')`,
            crypto.randomUUID(),
            userId,
            v.id,
            tomorrowIso
          );
        }

        // Recalculate words_learned in profile
        const wlCount =
          db.get<{ c: number }>('SELECT COUNT(*) as c FROM vocabulary_progress WHERE user_id = ?', userId)?.c ?? 0;
        db.run('UPDATE user_profiles SET words_learned = ? WHERE user_id = ?', wlCount, userId);

        // Sync achievements inside transaction
        RewardService.syncUserAchievements(userId);
      }

      return {
        passed: true,
        idempotent: streakRes.idempotent,
        score,
        isNewStreakDay: streakRes.isNewStreakDay,
        currentStreak: streakRes.currentStreak,
        longestStreak: streakRes.longestStreak,
        earnedXp: streakRes.earnedXp,
        earnedCoins: streakRes.earnedCoins,
        unlockedMilestones: streakRes.unlockedMilestones,
        message: streakRes.idempotent
          ? 'Bài học này đã được ghi nhận trước đó.'
          : `Xuất sắc! Hoàn thành bài học với ${score}% (+${streakRes.earnedXp} XP).`,
      };
    });
  }

  public static getVocabulary(
    params: { level?: string; search?: string; status?: string; page?: number; limit?: number },
    userId?: string
  ) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 24));
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const bindings: Array<string | number> = [];

    if (params.level && params.level !== 'ALL') {
      conditions.push('lv.code = ?');
      bindings.push(params.level.toUpperCase());
    }
    if (params.search && params.search.trim()) {
      const like = `%${params.search.trim()}%`;
      conditions.push(
        '(v.kanji LIKE ? OR v.hiragana LIKE ? OR v.romaji LIKE ? OR v.vietnamese_meaning LIKE ? OR v.topic LIKE ?)'
      );
      bindings.push(like, like, like, like, like);
    }

    let joinProgress = '';
    let selectProgress = `'new' as srs_status, 0 as is_favorite, '' as personal_note, 0 as interval_days, 0 as repetition, 2.5 as ease_factor, '' as due_date, 0 as correct_count, 0 as incorrect_count`;
    const joinBindings: Array<string | number> = [];

    if (userId) {
      joinProgress = 'LEFT JOIN vocabulary_progress vp ON vp.vocabulary_id = v.id AND vp.user_id = ?';
      joinBindings.push(userId);
      selectProgress = `COALESCE(vp.status, 'new') as srs_status, COALESCE(vp.is_favorite, 0) as is_favorite, COALESCE(vp.personal_note, '') as personal_note, COALESCE(vp.interval_days, 0) as interval_days, COALESCE(vp.repetition, 0) as repetition, COALESCE(vp.ease_factor, 2.5) as ease_factor, COALESCE(vp.due_date, '') as due_date, COALESCE(vp.correct_count, 0) as correct_count, COALESCE(vp.incorrect_count, 0) as incorrect_count`;

      if (params.status && params.status !== 'ALL') {
        if (params.status === 'favorite') {
          conditions.push('vp.is_favorite = 1');
        } else if (params.status === 'difficult') {
          conditions.push('(vp.status = \'relearning\' OR vp.incorrect_count > vp.correct_count)');
        } else if (params.status === 'new') {
          conditions.push('(vp.status IS NULL OR vp.status = \'new\')');
        } else {
          conditions.push('vp.status = ?');
          bindings.push(params.status);
        }
      }
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const countRow = db.get<{ total: number }>(
      `SELECT COUNT(*) as total
       FROM vocabulary_items v
       JOIN jlpt_levels lv ON lv.id = v.level_id
       ${joinProgress}
       ${whereClause}`,
      ...joinBindings,
      ...bindings
    );
    const total = countRow?.total ?? 0;

    const items = db.all(
      `SELECT v.*, lv.code as level_code, ${selectProgress}
       FROM vocabulary_items v
       JOIN jlpt_levels lv ON lv.id = v.level_id
       ${joinProgress}
       ${whereClause}
       ORDER BY CASE lv.code WHEN 'N5' THEN 1 WHEN 'N4' THEN 2 WHEN 'N3' THEN 3 WHEN 'N2' THEN 4 ELSE 5 END,
                v.unit_id ASC,
                CAST(SUBSTR(v.id, INSTR(v.id, '-v') + 2) AS INTEGER) ASC,
                v.id ASC
       LIMIT ? OFFSET ?`,
      ...joinBindings,
      ...bindings,
      limit,
      offset
    );

    return {
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  public static getSRSQueue(userId: string, level?: string) {
    const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
    const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');

    const levelFilter = level && level !== 'ALL' ? 'AND lv.code = ?' : '';
    const levelArgs = level && level !== 'ALL' ? [level.toUpperCase()] : [];

    // 1. Due & relearning cards first
    const dueCards = db.all<Record<string, unknown>>(
      `SELECT v.*, lv.code as level_code,
              vp.status as srs_status, vp.is_favorite, vp.personal_note,
              vp.interval_days, vp.repetition, vp.ease_factor, vp.due_date,
              vp.correct_count, vp.incorrect_count
       FROM vocabulary_progress vp
       JOIN vocabulary_items v ON v.id = vp.vocabulary_id
       JOIN jlpt_levels lv ON lv.id = v.level_id
       WHERE vp.user_id = ? AND (vp.due_date <= ? OR vp.status = 'relearning') ${levelFilter}
       ORDER BY CASE vp.status WHEN 'relearning' THEN 0 ELSE 1 END, vp.due_date ASC
       LIMIT 20`,
      userId,
      today,
      ...levelArgs
    );

    // 2. If fewer than 12 cards due, top up with new cards from user's target/selected level so learner always has material
    const queue = [...dueCards];
    if (queue.length < 12) {
      const needed = 12 - queue.length;
      const newCards = db.all<Record<string, unknown>>(
        `SELECT v.*, lv.code as level_code,
                'new' as srs_status, 0 as is_favorite, '' as personal_note,
                0 as interval_days, 0 as repetition, 2.5 as ease_factor, '' as due_date,
                0 as correct_count, 0 as incorrect_count
         FROM vocabulary_items v
         JOIN jlpt_levels lv ON lv.id = v.level_id
         LEFT JOIN vocabulary_progress vp ON vp.vocabulary_id = v.id AND vp.user_id = ?
         WHERE vp.id IS NULL ${levelFilter}
         ORDER BY CASE lv.code WHEN 'N5' THEN 1 WHEN 'N4' THEN 2 WHEN 'N3' THEN 3 WHEN 'N2' THEN 4 ELSE 5 END, v.id ASC
         LIMIT ?`,
        userId,
        ...levelArgs,
        needed
      );
      queue.push(...newCards);
    }

    const statsRows = db.all<{ status: string; c: number }>(
      'SELECT status, COUNT(*) as c FROM vocabulary_progress WHERE user_id = ? GROUP BY status',
      userId
    );
    const statMap = new Map(statsRows.map((r) => [r.status, r.c]));
    const dueCount =
      db.get<{ c: number }>(
        `SELECT COUNT(*) as c FROM vocabulary_progress WHERE user_id = ? AND (due_date <= ? OR status = 'relearning')`,
        userId,
        today
      )?.c ?? 0;

    return {
      queue,
      stats: {
        dueCount,
        learningCount: statMap.get('learning') ?? 0,
        reviewingCount: statMap.get('reviewing') ?? 0,
        masteredCount: statMap.get('mastered') ?? 0,
        difficultCount: statMap.get('relearning') ?? 0,
      },
    };
  }

  /**
   * Standard SM-2 Spaced Repetition review (ratings 0..5).
   * Persists to `vocabulary_progress`, updates profile counts + small XP, NEVER falsely increments Daily Streak.
   */
  public static reviewWordSRS(userId: string, vocabId: string, rating: number) {
    const q = Math.max(0, Math.min(5, Math.round(rating)));
    const vocab = db.get<{ id: string; kanji: string; level_code: string }>(
      `SELECT v.id, v.kanji, lv.code as level_code
       FROM vocabulary_items v JOIN jlpt_levels lv ON lv.id = v.level_id
       WHERE v.id = ?`,
      vocabId
    );
    if (!vocab) {
      throw new AppError(404, 'Không tìm thấy từ vựng.');
    }

    return db.transaction(() => {
      const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
      const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');

      const existing = db.get<{
        id: string;
        interval_days: number;
        repetition: number;
        ease_factor: number;
        correct_count: number;
        incorrect_count: number;
      }>('SELECT * FROM vocabulary_progress WHERE user_id = ? AND vocabulary_id = ?', userId, vocabId);

      let rep = existing?.repetition ?? 0;
      let interval = existing?.interval_days ?? 0;
      let ef = existing?.ease_factor ?? 2.5;
      let correctCount = existing?.correct_count ?? 0;
      let incorrectCount = existing?.incorrect_count ?? 0;
      let status: 'learning' | 'reviewing' | 'relearning' | 'mastered' = 'learning';

      if (q < 3) {
        rep = 0;
        interval = 1;
        incorrectCount += 1;
        status = 'relearning';
      } else {
        correctCount += 1;
        if (rep === 0) interval = 1;
        else if (rep === 1) interval = 6;
        else interval = Math.max(1, Math.round(interval * ef));
        rep += 1;
        status = rep >= 4 && interval >= 21 ? 'mastered' : rep >= 2 ? 'reviewing' : 'learning';
      }

      ef = Math.max(1.3, Number((ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)));
      const dueDate = shiftCalendarDate(today, interval);
      const nowIso = new Date().toISOString();

      if (existing) {
        db.run(
          `UPDATE vocabulary_progress
           SET interval_days = ?, repetition = ?, ease_factor = ?, due_date = ?, status = ?,
               last_reviewed_at = ?, correct_count = ?, incorrect_count = ?
           WHERE id = ?`,
          interval,
          rep,
          ef,
          dueDate,
          status,
          nowIso,
          correctCount,
          incorrectCount,
          existing.id
        );
      } else {
        db.run(
          `INSERT INTO vocabulary_progress
            (id, user_id, vocabulary_id, interval_days, repetition, ease_factor, due_date, status, last_reviewed_at, correct_count, incorrect_count)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          crypto.randomUUID(),
          userId,
          vocabId,
          interval,
          rep,
          ef,
          dueDate,
          status,
          nowIso,
          correctCount,
          incorrectCount
        );
      }

      const xpEarned = q >= 3 ? 5 : 2;
      const totalLearned =
        db.get<{ c: number }>('SELECT COUNT(*) as c FROM vocabulary_progress WHERE user_id = ?', userId)?.c ?? 0;
      const totalMastered =
        db.get<{ c: number }>(
          "SELECT COUNT(*) as c FROM vocabulary_progress WHERE user_id = ? AND status = 'mastered'",
          userId
        )?.c ?? 0;

      db.run(
        `UPDATE user_profiles
         SET xp = xp + ?,
             learning_level = MAX(1, CAST((xp + ?) / 200 AS INTEGER) + 1),
             words_learned = ?,
             words_mastered = ?,
             updated_at = datetime('now')
         WHERE user_id = ?`,
        xpEarned,
        xpEarned,
        totalLearned,
        totalMastered,
        userId
      );

      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'xp', 'srs_review', ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        vocabId,
        xpEarned,
        `Ôn SRS từ 「${vocab.kanji}」`
      );

      db.run(
        `INSERT INTO study_sessions
          (id, user_id, activity_type, reference_id, title, level_code, score, xp_earned, coins_earned, duration_seconds, local_date)
         VALUES (?, ?, 'review', ?, ?, ?, ?, ?, 0, 20, ?)`,
        crypto.randomUUID(),
        userId,
        vocabId,
        `Ôn SRS: ${vocab.kanji}`,
        vocab.level_code,
        q * 20,
        xpEarned,
        today
      );

      StreakService.trackNonStreakDailyActivity(userId, { xp: xpEarned, words: 1 });
      RewardService.syncUserAchievements(userId);

      return { nextReviewDays: interval, dueDate, status, xpEarned };
    });
  }

  public static toggleFavorite(userId: string, vocabId: string) {
    const exists = db.get<{ id: string }>('SELECT id FROM vocabulary_items WHERE id = ?', vocabId);
    if (!exists) throw new AppError(404, 'Không tìm thấy từ vựng.');

    const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
    const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');

    const row = db.get<{ id: string; is_favorite: number }>(
      'SELECT id, is_favorite FROM vocabulary_progress WHERE user_id = ? AND vocabulary_id = ?',
      userId,
      vocabId
    );
    if (row) {
      const next = row.is_favorite === 1 ? 0 : 1;
      db.run('UPDATE vocabulary_progress SET is_favorite = ? WHERE id = ?', next, row.id);
      return { isFavorite: next === 1 };
    }
    db.run(
      `INSERT INTO vocabulary_progress (id, user_id, vocabulary_id, due_date, status, is_favorite)
       VALUES (?, ?, ?, ?, 'new', 1)`,
      crypto.randomUUID(),
      userId,
      vocabId,
      today
    );
    return { isFavorite: true };
  }

  public static saveVocabNote(userId: string, vocabId: string, note: string) {
    const exists = db.get<{ id: string }>('SELECT id FROM vocabulary_items WHERE id = ?', vocabId);
    if (!exists) throw new AppError(404, 'Không tìm thấy từ vựng.');

    const cleanNote = note.trim().slice(0, 500);
    const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
    const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');

    const row = db.get<{ id: string }>(
      'SELECT id FROM vocabulary_progress WHERE user_id = ? AND vocabulary_id = ?',
      userId,
      vocabId
    );
    if (row) {
      db.run('UPDATE vocabulary_progress SET personal_note = ? WHERE id = ?', cleanNote, row.id);
    } else {
      db.run(
        `INSERT INTO vocabulary_progress (id, user_id, vocabulary_id, due_date, status, personal_note)
         VALUES (?, ?, ?, ?, 'new', ?)`,
        crypto.randomUUID(),
        userId,
        vocabId,
        today,
        cleanNote
      );
    }
    return { note: cleanNote };
  }

  public static getGrammar(params: { level?: string; search?: string; page?: number; limit?: number }) {
    const conds: string[] = [];
    const args: Array<string | number> = [];
    if (params.level && params.level !== 'ALL') {
      conds.push('lv.code = ?');
      args.push(params.level.toUpperCase());
    }
    if (params.search && params.search.trim()) {
      const like = `%${params.search.trim()}%`;
      conds.push('(g.pattern LIKE ? OR g.meaning_vi LIKE ? OR g.vietnamese_explanation LIKE ? OR g.structure LIKE ?)');
      args.push(like, like, like, like);
    }
    const where = conds.length > 0 ? `WHERE ${conds.join(' AND ')}` : '';
    const total =
      db.get<{ c: number }>(
        `SELECT COUNT(*) as c FROM grammar_points g JOIN jlpt_levels lv ON lv.id = g.level_id ${where}`,
        ...args
      )?.c ?? 0;

    const levelCountsRows = db.all<{ code: string; c: number }>(
      `SELECT lv.code, COUNT(*) as c FROM grammar_points g JOIN jlpt_levels lv ON lv.id = g.level_id GROUP BY lv.code`
    );
    const levelCounts: Record<string, number> = {};
    for (const r of levelCountsRows) levelCounts[r.code] = r.c;

    const page = Math.max(1, params.page || 1);
    const limit = Math.min(600, Math.max(1, params.limit || 24));
    const offset = (page - 1) * limit;

    const rows = db.all<{
      id: string;
      level_id: string;
      level_code: string;
      unit_id: string;
      pattern: string;
      meaning_vi: string;
      structure: string;
      vietnamese_explanation: string;
      context: string;
      examples_json: string;
      similar_patterns_json: string;
      common_mistakes: string;
      exercise_json: string;
      order_index: number;
    }>(
      `SELECT g.*, lv.code as level_code
       FROM grammar_points g
       JOIN jlpt_levels lv ON lv.id = g.level_id
       ${where}
       ORDER BY CASE lv.code WHEN 'N5' THEN 1 WHEN 'N4' THEN 2 WHEN 'N3' THEN 3 WHEN 'N2' THEN 4 ELSE 5 END, g.unit_id ASC, g.order_index ASC
       LIMIT ? OFFSET ?`,
      ...args,
      limit,
      offset
    );

    const items = rows.map((g) => {
      const rawEx = safeJsonParse<{ prompt?: string; question?: string; options?: string[]; correctIndex?: number; explanationVi?: string }>(g.exercise_json, {});
      return {
        id: g.id,
        level_id: g.level_id,
        level_code: g.level_code,
        unit_id: g.unit_id,
        pattern: g.pattern,
        meaning_vi: g.meaning_vi,
        structure: g.structure,
        vietnamese_explanation: g.vietnamese_explanation,
        context: g.context,
        examples: safeJsonParse(g.examples_json, []),
        similar_patterns: safeJsonParse(g.similar_patterns_json, []),
        common_mistakes: g.common_mistakes,
        exercise:
          rawEx.options && rawEx.options.length > 0
            ? {
                question: rawEx.question || rawEx.prompt || '',
                options: rawEx.options,
                correctIndex: rawEx.correctIndex ?? 0,
                explanationVi: rawEx.explanationVi || g.vietnamese_explanation,
              }
            : undefined,
        order_index: g.order_index,
      };
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      levelCounts,
    };
  }

  public static getKanji(params: { level?: string; search?: string; page?: number; limit?: number }) {
    const conds: string[] = [];
    const args: Array<string | number> = [];
    if (params.level && params.level !== 'ALL') {
      conds.push('lv.code = ?');
      args.push(params.level.toUpperCase());
    }
    if (params.search && params.search.trim()) {
      const like = `%${params.search.trim()}%`;
      conds.push('(k.kanji LIKE ? OR k.han_viet LIKE ? OR k.meaning_vi LIKE ? OR k.onyomi LIKE ? OR k.kunyomi LIKE ?)');
      args.push(like, like, like, like, like);
    }
    const where = conds.length > 0 ? `WHERE ${conds.join(' AND ')}` : '';
    const total =
      db.get<{ c: number }>(
        `SELECT COUNT(*) as c FROM kanji_items k JOIN jlpt_levels lv ON lv.id = k.level_id ${where}`,
        ...args
      )?.c ?? 0;

    const levelCountsRows = db.all<{ code: string; c: number }>(
      `SELECT lv.code, COUNT(*) as c FROM kanji_items k JOIN jlpt_levels lv ON lv.id = k.level_id GROUP BY lv.code`
    );
    const levelCounts: Record<string, number> = {};
    for (const r of levelCountsRows) levelCounts[r.code] = r.c;

    const page = Math.max(1, params.page || 1);
    const limit = Math.min(300, Math.max(1, params.limit || 48));
    const offset = (page - 1) * limit;

    const rows = db.all<{
      id: string;
      level_id: string;
      level_code: string;
      unit_id: string | null;
      kanji: string;
      han_viet: string;
      onyomi: string;
      kunyomi: string;
      meaning_vi: string;
      radicals: string;
      stroke_count: number;
      stroke_order_svg: string;
      compound_words_json: string;
      example_japanese: string;
      example_vietnamese: string;
      mnemonic_vi: string;
      structure_type: string;
      components_json: string;
      book_unit: number | null;
      book_number: number | null;
      pictogram_key: string;
    }>(
      `SELECT k.*, lv.code as level_code
       FROM kanji_items k
       JOIN jlpt_levels lv ON lv.id = k.level_id
       ${where}
       ORDER BY CASE lv.code WHEN 'N5' THEN 1 WHEN 'N4' THEN 2 WHEN 'N3' THEN 3 WHEN 'N2' THEN 4 ELSE 5 END,
                COALESCE(k.book_number, 9999) ASC,
                k.unit_id ASC,
                CAST(SUBSTR(k.id, INSTR(k.id, '-k') + 2) AS INTEGER) ASC
       LIMIT ? OFFSET ?`,
      ...args,
      limit,
      offset
    );

    return {
      items: rows.map((k) => ({
        ...k,
        compounds: safeJsonParse(k.compound_words_json, []),
        components: safeJsonParse(k.components_json, []),
      })),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      levelCounts,
    };
  }

  public static getN5KanjiRoadmap() {
    return getN5KanjiRoadmapPayload();
  }

  public static getKaiwaVideos(levelCode?: string) {
    const targetLevel = (levelCode || 'N5').toUpperCase();
    if (targetLevel !== 'ALL' && targetLevel !== 'N5') {
      return [];
    }
    const units = db.all<{
      id: string;
      unit_number: number;
      title: string;
      topic: string;
      description: string;
      dialogue_json: string;
    }>(
      `SELECT u.id, u.unit_number, u.title, u.topic, u.description, u.dialogue_json
       FROM curriculum_units u
       JOIN jlpt_levels lv ON lv.id = u.level_id
       WHERE lv.code = 'N5'
       ORDER BY u.unit_number ASC`
    );

    const out: Array<{
      id: string;
      unitId: string;
      lessonId: string;
      levelCode: 'N5';
      unitNumber: number;
      title: string;
      topic: string;
      description: string;
      videoUrl: string;
      fileSizeMb: number;
      dialogue: Array<{ speaker: string; jp: string; reading: string; vi: string }>;
    }> = [];

    for (const u of units) {
      const meta = getN5KaiwaVideoMeta(u.unit_number);
      if (!meta) continue;
      out.push({
        id: `video-kaiwa-n5-${String(u.unit_number).padStart(2, '0')}`,
        unitId: u.id,
        lessonId: `${u.id}-l4-listening`,
        levelCode: 'N5',
        unitNumber: u.unit_number,
        title: `Kaiwa Bài ${u.unit_number}: ${u.topic}`,
        topic: u.topic,
        description: u.description,
        videoUrl: meta.videoUrl,
        fileSizeMb: Number((meta.fileSizeBytes / (1024 * 1024)).toFixed(1)),
        dialogue: safeJsonParse(u.dialogue_json, []),
      });
    }
    return out;
  }

  public static getSkills(params: { skillType?: string; level?: string }) {
    const conds: string[] = [];
    const args: string[] = [];
    if (params.skillType && params.skillType !== 'ALL') {
      conds.push('s.skill_type = ?');
      args.push(params.skillType.toLowerCase());
    }
    if (params.level && params.level !== 'ALL') {
      conds.push('lv.code = ?');
      args.push(params.level.toUpperCase());
    }
    const where = conds.length > 0 ? `WHERE ${conds.join(' AND ')}` : '';
    const rows = db.all<{
      id: string;
      level_code: string;
      skill_type: 'listening' | 'reading' | 'writing' | 'speaking';
      title: string;
      topic: string;
      payload_json: string;
    }>(
      `SELECT s.id, lv.code as level_code, s.skill_type, s.title, s.topic, s.payload_json
       FROM skill_exercises s
       JOIN jlpt_levels lv ON lv.id = s.level_id
       ${where}
       ORDER BY CASE lv.code WHEN 'N5' THEN 1 WHEN 'N4' THEN 2 WHEN 'N3' THEN 3 WHEN 'N2' THEN 4 ELSE 5 END, s.order_index ASC`,
      ...args
    );

    return rows.map((r) => ({
      id: r.id,
      level_code: r.level_code,
      skill_type: r.skill_type,
      title: r.title,
      topic: r.topic,
      payload: safeJsonParse<Record<string, unknown>>(r.payload_json, {}),
    }));
  }

  public static recordSkillPractice(
    userId: string,
    exerciseId: string,
    data: { score: number; durationSeconds: number; idempotencyKey?: string }
  ) {
    const ex = db.get<{ id: string; title: string; skill_type: string; payload_json: string; level_code: string }>(
      `SELECT s.id, s.title, s.skill_type, s.payload_json, lv.code as level_code
       FROM skill_exercises s JOIN jlpt_levels lv ON lv.id = s.level_id WHERE s.id = ?`,
      exerciseId
    );
    if (!ex) throw new AppError(404, 'Không tìm thấy bài luyện kỹ năng.');

    const key = data.idempotencyKey?.trim() || crypto.randomUUID();
    const dup = db.get<{ id: string }>('SELECT id FROM study_sessions WHERE idempotency_key = ?', key);
    if (dup) {
      return { xpEarned: 0, coinsEarned: 0 };
    }

    const clampedScore = Math.max(0, Math.min(100, Math.round(data.score || 0)));
    const clampedSeconds = Math.max(5, Math.min(3600, Math.round(data.durationSeconds || 60)));
    const payload = safeJsonParse<{ xpReward?: number }>(ex.payload_json, {});
    const baseXp = Math.min(40, Math.max(10, Number(payload.xpReward ?? 20)));
    const xpEarned = clampedScore >= 60 ? baseXp : Math.round(baseXp / 2);
    const coinsEarned = clampedScore >= 60 ? 8 : 3;

    return db.transaction(() => {
      const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
      const { dateStr: localDate } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');
      const minutes = Math.max(1, Math.round(clampedSeconds / 60));

      db.run(
        `UPDATE user_profiles
         SET xp = xp + ?, coins = coins + ?,
             learning_level = MAX(1, CAST((xp + ?) / 200 AS INTEGER) + 1),
             total_study_minutes = total_study_minutes + ?,
             updated_at = datetime('now')
         WHERE user_id = ?`,
        xpEarned,
        coinsEarned,
        xpEarned,
        minutes,
        userId
      );

      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'xp', 'skill_practice', ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        ex.id,
        xpEarned,
        `Luyện kỹ năng: ${ex.title}`
      );
      db.run(
        `INSERT INTO study_sessions
          (id, user_id, activity_type, reference_id, title, level_code, score, xp_earned, coins_earned, duration_seconds, local_date, idempotency_key)
         VALUES (?, ?, 'skill', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        ex.id,
        ex.title,
        ex.level_code,
        clampedScore,
        xpEarned,
        coinsEarned,
        clampedSeconds,
        localDate,
        key
      );

      StreakService.trackNonStreakDailyActivity(userId, { xp: xpEarned, minutes });
      return { xpEarned, coinsEarned };
    });
  }

  public static getMockTests(level?: string) {
    const filter = level && level !== 'ALL' ? 'AND lv.code = ?' : '';
    const args = level && level !== 'ALL' ? [level.toUpperCase()] : [];
    const rows = db.all<{
      id: string;
      level_code: string;
      title: string;
      description: string;
      duration_minutes: number;
      pass_score: number;
      max_score: number;
      questions_json: string;
    }>(
      `SELECT m.id, lv.code as level_code, m.title, m.description, m.duration_minutes, m.pass_score, m.max_score, m.questions_json
       FROM mock_tests m
       JOIN jlpt_levels lv ON lv.id = m.level_id
       WHERE m.is_active = 1 ${filter}
       ORDER BY CASE lv.code WHEN 'N5' THEN 1 WHEN 'N4' THEN 2 WHEN 'N3' THEN 3 WHEN 'N2' THEN 4 ELSE 5 END`,
      ...args
    );

    return rows.map((r) => ({
      id: r.id,
      level_code: r.level_code,
      title: r.title,
      description: r.description,
      duration_minutes: r.duration_minutes,
      pass_score: r.pass_score,
      max_score: r.max_score,
      question_count: safeJsonParse<RawMockQuestion[]>(r.questions_json, []).length,
    }));
  }

  /**
   * Strips `correctIndex` and `explanation` so answers are strictly graded server-side.
   */
  public static getMockTestDetail(testId: string) {
    const row = db.get<{
      id: string;
      level_code: string;
      title: string;
      description: string;
      duration_minutes: number;
      pass_score: number;
      max_score: number;
      questions_json: string;
    }>(
      `SELECT m.id, lv.code as level_code, m.title, m.description, m.duration_minutes, m.pass_score, m.max_score, m.questions_json
       FROM mock_tests m
       JOIN jlpt_levels lv ON lv.id = m.level_id
       WHERE m.id = ? AND m.is_active = 1`,
      testId
    );
    if (!row) throw new AppError(404, 'Không tìm thấy đề thi thử JLPT.');

    const questions = safeJsonParse<RawMockQuestion[]>(row.questions_json, []).map((q) => ({
      id: q.id,
      section: q.section,
      prompt: q.prompt,
      passage: q.passage,
      audioScript: q.audioText,
      options: q.options,
    }));

    return {
      id: row.id,
      level_code: row.level_code,
      title: row.title,
      description: row.description,
      duration_minutes: row.duration_minutes,
      pass_score: row.pass_score,
      max_score: row.max_score,
      questions,
    };
  }

  public static submitMockTest(
    userId: string,
    testId: string,
    data: { answers: Record<string, number>; durationSeconds: number; idempotencyKey: string }
  ) {
    const test = db.get<{
      id: string;
      level_code: string;
      title: string;
      pass_score: number;
      max_score: number;
      questions_json: string;
    }>(
      `SELECT m.id, lv.code as level_code, m.title, m.pass_score, m.max_score, m.questions_json
       FROM mock_tests m JOIN jlpt_levels lv ON lv.id = m.level_id
       WHERE m.id = ?`,
      testId
    );
    if (!test) throw new AppError(404, 'Không tìm thấy đề thi thử JLPT.');

    const key = data.idempotencyKey?.trim() || crypto.randomUUID();
    const existingAttempt = db.get<{
      score_estimated: number;
      max_score: number;
      accuracy: number;
      correct_count: number;
      total_questions: number;
      passed: number;
      duration_seconds: number;
      sections_json: string;
      answers_json: string;
      xp_earned: number;
    }>('SELECT * FROM mock_test_attempts WHERE idempotency_key = ? AND user_id = ?', key, userId);

    const questions = safeJsonParse<RawMockQuestion[]>(test.questions_json, []);
    const answers = data.answers || {};

    if (existingAttempt) {
      const savedAnswers = safeJsonParse<Record<string, number>>(existingAttempt.answers_json, {});
      const questionResults = questions.map((q) => {
        const selected = typeof savedAnswers[q.id] === 'number' ? savedAnswers[q.id] : null;
        return {
          questionId: q.id,
          selectedIndex: selected,
          correctIndex: q.correctIndex,
          isCorrect: selected === q.correctIndex,
          explanationVi: q.explanation,
        };
      });
      return {
        correctCount: existingAttempt.correct_count,
        wrongCount: existingAttempt.total_questions - existingAttempt.correct_count,
        totalQuestions: existingAttempt.total_questions,
        accuracy: existingAttempt.accuracy,
        estimatedScore: existingAttempt.score_estimated,
        maxEstimatedScore: existingAttempt.max_score,
        passedEstimated: existingAttempt.passed === 1,
        formulaNote: `Điểm quy đổi tham khảo (scale 180) = round(tỷ lệ đúng × 180). Ngưỡng đạt tham khảo: ${test.pass_score}/180. Đây là điểm ước lượng luyện tập, không thay thế thang điểm IRT chính thức của JLPT.`,
        xpEarned: existingAttempt.xp_earned,
        coinsEarned: Math.round(existingAttempt.xp_earned / 2),
        durationSeconds: existingAttempt.duration_seconds,
        sections: safeJsonParse(existingAttempt.sections_json, []),
        questionResults,
        recommendations: ['Bài nộp đã được ghi nhận trước đó (idempotent).'],
      };
    }

    const sectionStats: Record<string, { correct: number; total: number }> = {};
    let correctCount = 0;

    const questionResults = questions.map((q) => {
      if (!sectionStats[q.section]) {
        sectionStats[q.section] = { correct: 0, total: 0 };
      }
      sectionStats[q.section].total += 1;

      const selected = typeof answers[q.id] === 'number' ? answers[q.id] : null;
      const isCorrect = selected === q.correctIndex;
      if (isCorrect) {
        correctCount += 1;
        sectionStats[q.section].correct += 1;
      } else {
        recordUserMistake({
          userId,
          itemType: 'exam',
          itemKey: `${testId}-${q.id}`,
          prompt: q.prompt,
          expectedAnswer: q.options[q.correctIndex] || '',
          userAnswer: selected !== null ? q.options[selected] || '' : '(Bỏ trống)',
          explanationVi: q.explanation,
          levelCode: test.level_code,
          sourceType: 'mock_test',
        });
      }
      return {
        questionId: q.id,
        selectedIndex: selected,
        correctIndex: q.correctIndex,
        isCorrect,
        explanationVi: q.explanation,
      };
    });

    const totalQuestions = Math.max(1, questions.length);
    const accuracy = Math.round((correctCount / totalQuestions) * 100);
    const maxScore = test.max_score || 180;
    const estimatedScore = Math.round((correctCount / totalQuestions) * maxScore);
    const clampedDuration = Math.max(10, Math.min(7200, Math.round(data.durationSeconds || 300)));

    const sections = Object.entries(sectionStats).map(([section, st]) => {
      const acc = Math.round((st.correct / Math.max(1, st.total)) * 100);
      const scaledScore60 = Math.round((st.correct / Math.max(1, st.total)) * 60);
      return {
        section,
        correct: st.correct,
        total: st.total,
        accuracy: acc,
        scaledScore60,
        belowCutoff: scaledScore60 < 19,
      };
    });

    const langCorrect = (sectionStats.vocabulary?.correct || 0) + (sectionStats.grammar?.correct || 0);
    const langTotal = (sectionStats.vocabulary?.total || 0) + (sectionStats.grammar?.total || 0);
    const readCorrect = sectionStats.reading?.correct || 0;
    const readTotal = sectionStats.reading?.total || 0;
    const listCorrect = sectionStats.listening?.correct || 0;
    const listTotal = sectionStats.listening?.total || 0;

    const jlptGroups = [
      { key: 'language', label: 'Kiến thức ngôn ngữ (Từ vựng + Ngữ pháp)', score60: Math.round((langCorrect / Math.max(1, langTotal)) * 60), cutoff: 19 },
      { key: 'reading', label: 'Đọc hiểu (読解)', score60: Math.round((readCorrect / Math.max(1, readTotal)) * 60), cutoff: 19 },
      { key: 'listening', label: 'Nghe hiểu (聴解)', score60: Math.round((listCorrect / Math.max(1, listTotal)) * 60), cutoff: 19 },
    ];
    const sectionalWarnings = jlptGroups
      .filter((g) => g.score60 < g.cutoff)
      .map((g) => `Cảnh báo điểm liệt: ${g.label} đạt ${g.score60}/60 (cần tối thiểu ${g.cutoff}/60 theo chuẩn JLPT).`);
    const sectionalFailed = sectionalWarnings.length > 0;
    const passedEstimated = estimatedScore >= test.pass_score && !sectionalFailed;

    const sectionLabel: Record<string, string> = {
      vocabulary: 'Từ vựng & Chữ Hán',
      grammar: 'Ngữ pháp',
      reading: 'Đọc hiểu',
      listening: 'Nghe hiểu',
    };
    const recommendations: string[] = [];
    for (const sec of sections) {
      if (sec.accuracy < 65) {
        recommendations.push(
          `Ưu tiên củng cố phần ${sectionLabel[sec.section] || sec.section} (${sec.accuracy}% đúng) ở lộ trình ${test.level_code}.`
        );
      }
    }
    if (recommendations.length === 0) {
      recommendations.push(
        `Phong độ rất tốt ở trình độ ${test.level_code}! Hãy duy trì ôn SRS và chinh phục cấp độ tiếp theo.`
      );
    }

    const xpEarned = passedEstimated ? 60 + Math.round(accuracy * 0.4) : 25 + Math.round(accuracy * 0.25);
    const coinsEarned = passedEstimated ? 35 : 15;

    db.transaction(() => {
      const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
      const { dateStr: localDate } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');
      const minutes = Math.max(1, Math.round(clampedDuration / 60));

      db.run(
        `INSERT INTO mock_test_attempts
          (id, user_id, mock_test_id, score_estimated, max_score, accuracy, correct_count, total_questions, passed, duration_seconds, sections_json, answers_json, xp_earned, idempotency_key)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        test.id,
        estimatedScore,
        maxScore,
        accuracy,
        correctCount,
        totalQuestions,
        passedEstimated ? 1 : 0,
        clampedDuration,
        JSON.stringify(sections),
        JSON.stringify(answers),
        xpEarned,
        key
      );

      db.run(
        `UPDATE user_profiles
         SET xp = xp + ?, coins = coins + ?,
             learning_level = MAX(1, CAST((xp + ?) / 200 AS INTEGER) + 1),
             total_study_minutes = total_study_minutes + ?,
             updated_at = datetime('now')
         WHERE user_id = ?`,
        xpEarned,
        coinsEarned,
        xpEarned,
        minutes,
        userId
      );

      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'xp', 'mock_test', ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        test.id,
        xpEarned,
        `Hoàn thành ${test.title} (${estimatedScore}/${maxScore})`
      );
      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'coins', 'mock_test', ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        test.id,
        coinsEarned,
        `Thưởng Coin thi thử ${test.level_code}`
      );
      db.run(
        `INSERT INTO study_sessions
          (id, user_id, activity_type, reference_id, title, level_code, score, xp_earned, coins_earned, duration_seconds, local_date, idempotency_key)
         VALUES (?, ?, 'mock_test', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        test.id,
        test.title,
        test.level_code,
        accuracy,
        xpEarned,
        coinsEarned,
        clampedDuration,
        localDate,
        key
      );

      StreakService.trackNonStreakDailyActivity(userId, { xp: xpEarned, minutes });
      RewardService.syncUserAchievements(userId);
    });

    return {
      correctCount,
      wrongCount: totalQuestions - correctCount,
      totalQuestions,
      accuracy,
      estimatedScore,
      maxEstimatedScore: maxScore,
      passedEstimated,
      sectionalFailed,
      sectionalWarnings,
      jlptGroups,
      formulaNote: `Điểm quy đổi tham khảo (scale ${maxScore}) = round(tỷ lệ đúng × ${maxScore}). Ngưỡng đạt tổng: ${test.pass_score}/${maxScore} và KHÔNG có phần thi nào dưới 19/60 (điểm liệt JLPT).`,
      xpEarned,
      coinsEarned,
      durationSeconds: clampedDuration,
      sections,
      questionResults,
      recommendations,
    };
  }

  public static globalSearch(q: string) {
    const query = q.trim();
    if (!query) return [];
    const like = `%${query}%`;
    const results: Array<{ category: string; title: string; subtitle: string; to: string }> = [];

    const units = db.all<{ id: string; title: string; topic: string; code: string }>(
      `SELECT u.id, u.title, u.topic, lv.code
       FROM curriculum_units u JOIN jlpt_levels lv ON lv.id = u.level_id
       WHERE u.title LIKE ? OR u.topic LIKE ? LIMIT 5`,
      like,
      like
    );
    units.forEach((u) =>
      results.push({
        category: `Lộ trình ${u.code}`,
        title: u.title,
        subtitle: u.topic,
        to: `/courses/${u.code}`,
      })
    );

    const vocab = db.all<{ kanji: string; hiragana: string; vietnamese_meaning: string; code: string }>(
      `SELECT v.kanji, v.hiragana, v.vietnamese_meaning, lv.code
       FROM vocabulary_items v JOIN jlpt_levels lv ON lv.id = v.level_id
       WHERE v.kanji LIKE ? OR v.hiragana LIKE ? OR v.vietnamese_meaning LIKE ? OR v.romaji LIKE ? LIMIT 6`,
      like,
      like,
      like,
      like
    );
    vocab.forEach((v) =>
      results.push({
        category: `Từ vựng ${v.code}`,
        title: `${v.kanji} (${v.hiragana})`,
        subtitle: v.vietnamese_meaning,
        to: `/vocabulary?q=${encodeURIComponent(v.kanji)}`,
      })
    );

    const grammar = db.all<{ pattern: string; meaning_vi: string; code: string }>(
      `SELECT g.pattern, g.meaning_vi, lv.code
       FROM grammar_points g JOIN jlpt_levels lv ON lv.id = g.level_id
       WHERE g.pattern LIKE ? OR g.meaning_vi LIKE ? LIMIT 5`,
      like,
      like
    );
    grammar.forEach((g) =>
      results.push({
        category: `Ngữ pháp ${g.code}`,
        title: g.pattern,
        subtitle: g.meaning_vi,
        to: `/grammar?q=${encodeURIComponent(g.pattern)}`,
      })
    );

    const kanji = db.all<{ kanji: string; han_viet: string; meaning_vi: string; code: string }>(
      `SELECT k.kanji, k.han_viet, k.meaning_vi, lv.code
       FROM kanji_items k JOIN jlpt_levels lv ON lv.id = k.level_id
       WHERE k.kanji LIKE ? OR k.han_viet LIKE ? OR k.meaning_vi LIKE ? LIMIT 5`,
      like,
      like,
      like
    );
    kanji.forEach((k) =>
      results.push({
        category: `Kanji ${k.code}`,
        title: `${k.kanji} — ${k.han_viet}`,
        subtitle: k.meaning_vi,
        to: `/kanji?q=${encodeURIComponent(k.kanji)}`,
      })
    );

    const games = db.all<{ code: string; title: string; description: string }>(
      `SELECT code, title, description FROM game_definitions WHERE title LIKE ? OR description LIKE ? LIMIT 4`,
      like,
      like
    );
    games.forEach((g) =>
      results.push({
        category: 'Trò chơi',
        title: g.title,
        subtitle: g.description,
        to: `/games`,
      })
    );

    return results;
  }

  public static getProgressOverview(userId: string) {
    const prof = db.get<{
      total_study_minutes: number;
      lessons_completed: number;
      words_learned: number;
      words_mastered: number;
      timezone: string;
    }>('SELECT total_study_minutes, lessons_completed, words_learned, words_mastered, timezone FROM user_profiles WHERE user_id = ?', userId);

    const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');
    const todayDay = db.get<{ study_minutes: number }>(
      'SELECT study_minutes FROM streak_days WHERE user_id = ? AND local_date = ?',
      userId,
      today
    );

    const totalLessonsCatalog = db.get<{ c: number }>('SELECT COUNT(*) as c FROM lessons')?.c ?? 348;
    const distinctCompletedLessons =
      db.get<{ c: number }>(
        `SELECT COUNT(DISTINCT lesson_id) as c FROM lesson_completion_events WHERE user_id = ? AND validation_status = 'valid'`,
        userId
      )?.c ?? 0;
    const gamesPlayed =
      db.get<{ c: number }>(
        "SELECT COUNT(*) as c FROM game_sessions WHERE user_id = ? AND status = 'completed'",
        userId
      )?.c ?? 0;
    const mockTestsCompleted =
      db.get<{ c: number }>('SELECT COUNT(*) as c FROM mock_test_attempts WHERE user_id = ?', userId)?.c ?? 0;
    const avgAccRow = db.get<{ avg: number | null }>(
      'SELECT AVG(score) as avg FROM study_sessions WHERE user_id = ? AND score > 0',
      userId
    );

    const srsRows = db.all<{ status: string; c: number }>(
      'SELECT status, COUNT(*) as c FROM vocabulary_progress WHERE user_id = ? GROUP BY status',
      userId
    );
    const srsMap = new Map(srsRows.map((r) => [r.status, r.c]));

    const levels = this.getLevels(userId);
    const levelProgress = levels.map((lv) => {
      const total = Math.max(1, lv.actual_lessons ?? 1);
      const completed = lv.completed_lessons ?? 0;
      return {
        code: lv.code,
        completed,
        total,
        percent: Math.min(100, Math.round((completed / total) * 100)),
      };
    });

    return {
      totalStudyMinutes: prof?.total_study_minutes ?? 0,
      todayStudyMinutes: todayDay?.study_minutes ?? 0,
      lessonsCompleted: distinctCompletedLessons,
      totalLessonsCatalog,
      wordsLearned: prof?.words_learned ?? 0,
      wordsMastered: prof?.words_mastered ?? 0,
      gamesPlayed,
      mockTestsCompleted,
      avgAccuracy: Math.round(avgAccRow?.avg ?? 0),
      srsDistribution: {
        learning: srsMap.get('learning') ?? 0,
        reviewing: srsMap.get('reviewing') ?? 0,
        relearning: srsMap.get('relearning') ?? 0,
        mastered: srsMap.get('mastered') ?? 0,
      },
      levelProgress,
    };
  }

  public static getProgressWeekly(userId: string, numDays: number = 7) {
    const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
    const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');
    const startDate = shiftCalendarDate(today, -(numDays - 1));

    const rows = db.all<{ local_date: string; xp_earned: number; study_minutes: number; completed_lessons_count: number }>(
      `SELECT local_date, xp_earned, study_minutes, completed_lessons_count
       FROM streak_days WHERE user_id = ? AND local_date >= ? AND local_date <= ?`,
      userId,
      startDate,
      today
    );
    const map = new Map(rows.map((r) => [r.local_date, r]));

    const days = [];
    for (let i = numDays - 1; i >= 0; i--) {
      const d = shiftCalendarDate(today, -i);
      const rec = map.get(d);
      days.push({
        date: d,
        xp: rec?.xp_earned ?? 0,
        minutes: rec?.study_minutes ?? 0,
        lessons: rec?.completed_lessons_count ?? 0,
      });
    }
    return days;
  }

  public static getHistory(userId: string, params: { type?: string; level?: string; range?: string }) {
    const conds: string[] = ['user_id = ?'];
    const args: Array<string | number> = [userId];

    if (params.type && params.type !== 'ALL') {
      conds.push('activity_type = ?');
      args.push(params.type);
    }
    if (params.level && params.level !== 'ALL') {
      conds.push('level_code = ?');
      args.push(params.level.toUpperCase());
    }
    if (params.range && params.range !== 'ALL') {
      const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
      const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');
      const delta = params.range === '7d' ? -6 : params.range === '30d' ? -29 : 0;
      const since = shiftCalendarDate(today, delta);
      conds.push('local_date >= ?');
      args.push(since);
    }

    return db.all(
      `SELECT id, activity_type, reference_id, title, level_code, score, xp_earned, coins_earned, duration_seconds, local_date, created_at
       FROM study_sessions
       WHERE ${conds.join(' AND ')}
       ORDER BY created_at DESC LIMIT 120`,
      ...args
    );
  }
}
