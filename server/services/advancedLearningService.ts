import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { db } from '../db/database.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { getLocalDateParts, shiftCalendarDate } from './streakService.ts';
import { parseJapaneseSentence, getPitchAccent } from './japaneseLinguisticsService.ts';
import { SpeakingCoachService } from './speakingCoachService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADED_VIDEO_DIR = path.resolve(__dirname, '..', '..', 'media', 'kaiwa-uploads');

function getGemini(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY' || key.trim() === '') return null;
  return new GoogleGenAI({ apiKey: key });
}

// =========================================================================
// 1. SMART MISTAKE NOTEBOOK & EXTENDED SM-2 SRS (VOCAB / KANJI / GRAMMAR / SPEAKING)
// =========================================================================
export function recordUserMistake(input: {
  userId: string;
  itemType: 'vocab' | 'kanji' | 'grammar' | 'speaking' | 'conjugation' | 'exam';
  itemKey: string;
  prompt: string;
  expectedAnswer: string;
  userAnswer?: string;
  explanationVi?: string;
  levelCode?: string;
  sourceType?: string;
}): void {
  try {
    const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', input.userId);
    const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');
    const existing = db.get<{ id: string; wrong_count: number }>(
      'SELECT id, wrong_count FROM user_mistakes WHERE user_id = ? AND item_type = ? AND item_key = ?',
      input.userId,
      input.itemType,
      input.itemKey
    );
    if (existing) {
      db.run(
        `UPDATE user_mistakes
         SET wrong_count = wrong_count + 1, user_answer = ?, status = 'relearning',
             due_date = ?, repetition = 0, interval_days = 1
         WHERE id = ?`,
        input.userAnswer || '',
        today,
        existing.id
      );
    } else {
      db.run(
        `INSERT INTO user_mistakes
          (id, user_id, item_type, item_key, prompt, expected_answer, user_answer, explanation_vi, level_code, source_type, due_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        crypto.randomUUID(),
        input.userId,
        input.itemType,
        input.itemKey,
        input.prompt,
        input.expectedAnswer,
        input.userAnswer || '',
        input.explanationVi || '',
        input.levelCode || 'N5',
        input.sourceType || 'drill',
        today
      );
    }
  } catch {
    // Non-blocking telemetry
  }
}

export class AdvancedLearningService {
  // ---- Smart Mistake Notebook + Extended SM-2 Review ----
  public static getMistakes(userId: string, itemType?: string) {
    const conds = ['user_id = ?'];
    const args: string[] = [userId];
    if (itemType && itemType !== 'ALL') {
      conds.push('item_type = ?');
      args.push(itemType);
    }
    const items = db.all<Record<string, unknown>>(
      `SELECT * FROM user_mistakes WHERE ${conds.join(' AND ')}
       ORDER BY CASE status WHEN 'relearning' THEN 0 WHEN 'learning' THEN 1 WHEN 'reviewing' THEN 2 ELSE 3 END,
                due_date ASC, wrong_count DESC
       LIMIT 100`,
      ...args
    );
    const counts = db.all<{ item_type: string; c: number }>(
      'SELECT item_type, COUNT(*) as c FROM user_mistakes WHERE user_id = ? GROUP BY item_type',
      userId
    );
    const countMap: Record<string, number> = {};
    for (const r of counts) countMap[r.item_type] = r.c;

    // Also include extended Kanji & Grammar SRS starter items when user's mistake notebook is still fresh
    const extendedKanji = db.all<{ id: string; kanji: string; han_viet: string; meaning_vi: string; onyomi: string; kunyomi: string; level_code: string }>(
      `SELECT k.id, k.kanji, k.han_viet, k.meaning_vi, k.onyomi, k.kunyomi, lv.code as level_code
       FROM kanji_items k JOIN jlpt_levels lv ON lv.id = k.level_id
       ORDER BY CASE lv.code WHEN 'N5' THEN 1 WHEN 'N4' THEN 2 ELSE 3 END, k.id ASC LIMIT 12`
    );
    const extendedGrammar = db.all<{ id: string; pattern: string; meaning_vi: string; structure: string; vietnamese_explanation: string; level_code: string }>(
      `SELECT g.id, g.pattern, g.meaning_vi, g.structure, g.vietnamese_explanation, lv.code as level_code
       FROM grammar_points g JOIN jlpt_levels lv ON lv.id = g.level_id
       ORDER BY CASE lv.code WHEN 'N5' THEN 1 WHEN 'N4' THEN 2 ELSE 3 END, g.id ASC LIMIT 12`
    );

    return { items, countMap, total: items.length, extendedKanji, extendedGrammar };
  }

  public static reviewMistakeSM2(userId: string, mistakeId: string, rating: number) {
    const q = Math.max(0, Math.min(5, Math.round(rating)));
    const row = db.get<{
      id: string;
      interval_days: number;
      repetition: number;
      ease_factor: number;
      prompt: string;
    }>('SELECT id, interval_days, repetition, ease_factor, prompt FROM user_mistakes WHERE id = ? AND user_id = ?', mistakeId, userId);
    if (!row) throw new AppError(404, 'Không tìm thấy mục lỗi sai này.');

    const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
    const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');

    let rep = row.repetition;
    let interval = row.interval_days;
    let ef = row.ease_factor;
    let status: 'relearning' | 'learning' | 'reviewing' | 'mastered' = 'learning';

    if (q < 3) {
      rep = 0;
      interval = 1;
      status = 'relearning';
    } else {
      if (rep === 0) interval = 1;
      else if (rep === 1) interval = 6;
      else interval = Math.max(1, Math.round(interval * ef));
      rep += 1;
      status = rep >= 3 && interval >= 14 ? 'mastered' : rep >= 2 ? 'reviewing' : 'learning';
    }
    ef = Math.max(1.3, Number((ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)));
    const dueDate = shiftCalendarDate(today, interval);

    db.run(
      `UPDATE user_mistakes
       SET interval_days = ?, repetition = ?, ease_factor = ?, due_date = ?, status = ?, last_reviewed_at = datetime('now')
       WHERE id = ?`,
      interval,
      rep,
      ef,
      dueDate,
      status,
      row.id
    );

    const xpEarned = q >= 3 ? 6 : 2;
    db.run(
      `UPDATE user_profiles SET xp = xp + ?, learning_level = MAX(1, CAST((xp + ?) / 200 AS INTEGER) + 1) WHERE user_id = ?`,
      xpEarned,
      xpEarned,
      userId
    );
    return { status, nextReviewDays: interval, dueDate, xpEarned };
  }

  // ---- Adaptive Placement Test (N5 -> N1) & JLPT Countdown Plan ----
  public static getPlacementQuestions() {
    // Curated 15-question progressive adaptive ladder: 3 N5 -> 3 N4 -> 3 N3 -> 3 N2 -> 3 N1
    return [
      { id: 'pl-1', level: 'N5', skill: 'Từ vựng', prompt: 'Nghĩa của từ 「図書館（としょかん）」 là gì?', options: ['Thư viện', 'Bệnh viện', 'Bưu điện', 'Nhà ga'], correctIndex: 0 },
      { id: 'pl-2', level: 'N5', skill: 'Ngữ pháp', prompt: '毎日、バス（　）大学へ行きます。', options: ['で', 'を', 'が', 'へ'], correctIndex: 0 },
      { id: 'pl-3', level: 'N5', skill: 'Kanji', prompt: 'Cách đọc đúng của 「食べる」 là gì?', options: ['たべる', 'のべる', 'みる', 'きく'], correctIndex: 0 },
      { id: 'pl-4', level: 'N4', skill: 'Ngữ pháp', prompt: '友達が私にプレゼントを（　　）。', options: ['くれました', 'あげました', 'もらいました', 'さしあげました'], correctIndex: 0 },
      { id: 'pl-5', level: 'N4', skill: 'Chia thể', prompt: 'Thể khả năng (có thể viết) của động từ 「書く」 là:', options: ['書ける', '書かれる', '書かせる', '書こう'], correctIndex: 0 },
      { id: 'pl-6', level: 'N4', skill: 'Từ vựng', prompt: 'Từ 「準備（じゅんび）」 mang nghĩa nào?', options: ['Chuẩn bị', 'Giải thích', 'Luyện tập', 'Báo cáo'], correctIndex: 0 },
      { id: 'pl-7', level: 'N3', skill: 'Ngữ pháp', prompt: '先生（　　）、無事に合格できました。', options: ['のおかげで', 'のせいで', 'のくせに', 'のかわりに'], correctIndex: 0 },
      { id: 'pl-8', level: 'N3', skill: 'Ngữ pháp', prompt: '一人暮らしは野菜が不足（　　）です。', options: ['がち', 'かけ', 'きり', 'だらけ'], correctIndex: 0 },
      { id: 'pl-9', level: 'N3', skill: 'Kanji', prompt: 'Hán Việt và nghĩa của 「経験」 là gì?', options: ['KINH NGHIỆM — kinh nghiệm', 'QUẢN LÝ — quản lý', 'LIÊN LẠC — liên lạc', 'PHÁT TRIỂN — phát triển'], correctIndex: 0 },
      { id: 'pl-10', level: 'N2', skill: 'Ngữ pháp', prompt: '引き受けた（　　）、最後まで責任を持ってやり遂げます。', options: ['以上は', '反面', 'わりに', 'くせに'], correctIndex: 0 },
      { id: 'pl-11', level: 'N2', skill: 'Ngữ pháp', prompt: 'アンケートの結果（　　）、サービスを改善した。', options: ['に基づいて', 'に反して', 'にかかわらず', 'にあたらない'], correctIndex: 0 },
      { id: 'pl-12', level: 'N2', skill: 'Kính ngữ', prompt: 'Cách trả lời "Tôi đã rõ rồi ạ" chuẩn mực nhất với khách hàng Nhật:', options: ['承知いたしました', '了解です', '分かりましたよ', 'いいですよ'], correctIndex: 0 },
      { id: 'pl-13', level: 'N1', skill: 'Ngữ pháp', prompt: '目標を達成（　　）、綿密な学習計画を立てた。', options: ['すべく', 'すべくもない', 'まじき', 'が早いか'], correctIndex: 0 },
      { id: 'pl-14', level: 'N1', skill: 'Ngữ pháp', prompt: '透明な管理体制（　　）AI教育だと確信している。', options: ['あっての', 'をよそに', 'を限りに', 'ときたら'], correctIndex: 0 },
      { id: 'pl-15', level: 'N1', skill: 'Từ vựng', prompt: 'Cụm 「抜本的な対策」 mang nghĩa chính xác nhất là:', options: ['Biện pháp cải cách triệt để tận gốc', 'Biện pháp tạm thời ngắn hạn', 'Kế hoạch chi tiêu cá nhân', 'Thủ tục hành chính đơn giản'], correctIndex: 0 },
    ];
  }

  public static submitPlacement(
    userId: string,
    answers: Record<string, number>,
    targetExamDate = '2026-07-05'
  ) {
    const qs = this.getPlacementQuestions();
    const byLevel: Record<string, { correct: number; total: number }> = {
      N5: { correct: 0, total: 0 },
      N4: { correct: 0, total: 0 },
      N3: { correct: 0, total: 0 },
      N2: { correct: 0, total: 0 },
      N1: { correct: 0, total: 0 },
    };
    let totalCorrect = 0;
    for (const q of qs) {
      byLevel[q.level].total += 1;
      if (answers[q.id] === q.correctIndex) {
        totalCorrect += 1;
        byLevel[q.level].correct += 1;
      }
    }
    const accuracy = Math.round((totalCorrect / qs.length) * 100);
    // Determine recommended starting level based on progressive mastery
    let recommended: 'N5' | 'N4' | 'N3' | 'N2' | 'N1' = 'N5';
    if (byLevel.N5.correct >= 2 && byLevel.N4.correct >= 2 && byLevel.N3.correct >= 2 && byLevel.N2.correct >= 2 && byLevel.N1.correct >= 2) {
      recommended = 'N1';
    } else if (byLevel.N5.correct >= 2 && byLevel.N4.correct >= 2 && byLevel.N3.correct >= 2 && byLevel.N2.correct >= 2) {
      recommended = 'N1';
    } else if (byLevel.N5.correct >= 2 && byLevel.N4.correct >= 2 && byLevel.N3.correct >= 2) {
      recommended = 'N2';
    } else if (byLevel.N5.correct >= 2 && byLevel.N4.correct >= 2) {
      recommended = 'N3';
    } else if (byLevel.N5.correct >= 2) {
      recommended = 'N4';
    }

    const kpi = this.computeDailyExamKpi(recommended, targetExamDate);

    db.run(
      `INSERT INTO placement_plans
        (user_id, recommended_level, placement_score, accuracy, breakdown_json, target_exam_level, target_exam_date, daily_lesson_kpi, daily_srs_kpi, taken_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET
        recommended_level = excluded.recommended_level,
        placement_score = excluded.placement_score,
        accuracy = excluded.accuracy,
        breakdown_json = excluded.breakdown_json,
        target_exam_level = excluded.target_exam_level,
        target_exam_date = excluded.target_exam_date,
        daily_lesson_kpi = excluded.daily_lesson_kpi,
        daily_srs_kpi = excluded.daily_srs_kpi,
        taken_at = datetime('now'),
        updated_at = datetime('now')`,
      userId,
      recommended,
      Math.round(accuracy * 1.8),
      accuracy,
      JSON.stringify(byLevel),
      recommended,
      targetExamDate,
      kpi.dailyLessons,
      kpi.dailySrs
    );

    db.run(
      "UPDATE user_profiles SET current_level = ?, target_level = ?, updated_at = datetime('now') WHERE user_id = ?",
      recommended,
      recommended,
      userId
    );

    return {
      recommendedLevel: recommended,
      totalCorrect,
      totalQuestions: qs.length,
      accuracy,
      breakdown: byLevel,
      targetExamDate,
      daysRemaining: kpi.daysRemaining,
      dailyLessonKpi: kpi.dailyLessons,
      dailySrsKpi: kpi.dailySrs,
    };
  }

  public static computeDailyExamKpi(targetLevel: string, targetExamDate: string) {
    const now = new Date();
    const target = new Date(`${targetExamDate}T00:00:00`);
    const daysRemaining = Math.max(7, Math.ceil((target.getTime() - now.getTime()) / 86_400_000));
    const lessonsInLevel: Record<string, number> = { N5: 100, N4: 100, N3: 60, N2: 48, N1: 40 };
    const vocabInLevel: Record<string, number> = { N5: 1143, N4: 1151, N3: 875, N2: 1210, N1: 1228 };
    const totalLessons = lessonsInLevel[targetLevel] || 80;
    const totalVocab = vocabInLevel[targetLevel] || 1000;
    return {
      daysRemaining,
      dailyLessons: Math.max(1, Math.min(6, Math.ceil(totalLessons / Math.min(daysRemaining, 120)))),
      dailySrs: Math.max(10, Math.min(60, Math.ceil(totalVocab / Math.min(daysRemaining, 120)))),
    };
  }

  public static getExamPlan(userId: string) {
    const row = db.get<{
      recommended_level: string;
      placement_score: number;
      accuracy: number;
      breakdown_json: string;
      target_exam_level: string;
      target_exam_date: string;
      daily_lesson_kpi: number;
      daily_srs_kpi: number;
      taken_at: string | null;
    }>('SELECT * FROM placement_plans WHERE user_id = ?', userId);

    const targetLevel = row?.target_exam_level || 'N5';
    const targetDate = row?.target_exam_date || '2026-07-05';
    const kpi = this.computeDailyExamKpi(targetLevel, targetDate);

    return {
      hasTakenPlacement: Boolean(row?.taken_at),
      recommendedLevel: row?.recommended_level || 'N5',
      accuracy: row?.accuracy || 0,
      breakdown: row ? JSON.parse(row.breakdown_json) : null,
      targetExamLevel: targetLevel,
      targetExamDate: targetDate,
      daysRemaining: kpi.daysRemaining,
      dailyLessonKpi: row?.daily_lesson_kpi || kpi.dailyLessons,
      dailySrsKpi: row?.daily_srs_kpi || kpi.dailySrs,
      takenAt: row?.taken_at || null,
    };
  }

  public static updateExamPlan(userId: string, targetExamLevel: string, targetExamDate: string) {
    const kpi = this.computeDailyExamKpi(targetExamLevel, targetExamDate);
    db.run(
      `INSERT INTO placement_plans
        (user_id, recommended_level, target_exam_level, target_exam_date, daily_lesson_kpi, daily_srs_kpi, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET
        target_exam_level = excluded.target_exam_level,
        target_exam_date = excluded.target_exam_date,
        daily_lesson_kpi = excluded.daily_lesson_kpi,
        daily_srs_kpi = excluded.daily_srs_kpi,
        updated_at = datetime('now')`,
      userId,
      targetExamLevel,
      targetExamLevel,
      targetExamDate,
      kpi.dailyLessons,
      kpi.dailySrs
    );
    return this.getExamPlan(userId);
  }

  // ---- Daily 3-Sentence Japanese Journal (AI Corrected) ----
  public static getJournalEntries(userId: string) {
    const entries = db.all<Record<string, unknown>>(
      'SELECT * FROM journal_entries WHERE user_id = ? ORDER BY created_at DESC LIMIT 30',
      userId
    );
    const dailyTopics = [
      'Hôm nay bạn đã học hoặc làm những việc gì? (Thử dùng 〜ました / 〜てから)',
      'Món ăn bạn thích nhất hôm nay và cảm nhận của bạn (Thử dùng tính từ い/な)',
      'Kế hoạch cuối tuần này của bạn là gì? (Thử dùng 〜たいです / 〜つもりです)',
      'Một kỷ niệm thú vị ở trường Đại học hoặc nơi làm việc của bạn',
      'Mục tiêu chinh phục JLPT tháng này của bạn',
    ];
    return {
      entries: entries.map((e) => ({ ...e, errors: JSON.parse(String(e.errors_json || '[]')) })),
      dailyTopics,
    };
  }

  public static async submitJournalEntry(userId: string, input: { topicVi: string; contentJp: string; levelCode: string }) {
    const content = input.contentJp.trim();
    const parsed = parseJapaneseSentence(content);
    const errors: Array<{ titleVi: string; tipVi: string }> = [];

    const sentences = content.split(/[。！？\n]+/).filter((s) => s.trim().length > 0);
    if (sentences.length < 2) {
      errors.push({
        titleVi: 'Đoạn nhật ký còn hơi ngắn',
        tipVi: 'Hãy viết ít nhất 2–3 câu hoàn chỉnh kết thúc bằng dấu 「。」 để rèn khả năng liên kết mạch văn.',
      });
    }
    if (content.includes('を勉強') === false && content.includes('図書館を勉強')) {
      errors.push({
        titleVi: 'Nhầm trợ từ địa điểm 「を」 → 「で」',
        tipVi: 'Địa điểm diễn ra hành động phải đi với trợ từ 「で」 (ví dụ: 図書館で勉強します).',
      });
    }
    const hasPolite = /(です|ます|ました|ません|でした)/.test(content);
    const hasPlain = /(だ。|る。|た。|ない。)/.test(content);
    if (hasPolite && hasPlain) {
      errors.push({
        titleVi: 'Trộn lẫn thể lịch sự (です・ます) và thể thường (だ・る)',
        tipVi: 'Trong cùng một đoạn nhật ký tiếng Nhật, hãy giữ thống nhất 1 văn phong (nên thống nhất dùng thể lịch sự です・ます).',
      });
    }
    if (!/[。！？]$/.test(content)) {
      errors.push({
        titleVi: 'Thiếu dấu chấm câu tiếng Nhật 「。」 ở cuối đoạn',
        tipVi: 'Luôn kết thúc câu tiếng Nhật bằng dấu 「。」.',
      });
    }

    let correctedJp = content.replace(/図書館を勉強/g, '図書館で勉強');
    if (!/[。！？]$/.test(correctedJp)) correctedJp += '。';

    let feedbackVi =
      errors.length === 0
        ? `Rất tốt! Nhật ký gồm ${sentences.length} câu rõ ràng, cấu trúc câu và trợ từ (${parsed.particleCount} trợ từ) cân đối. ${parsed.summaryVi}`
        : `Đoạn viết có ${sentences.length} câu — hệ thống phát hiện ${errors.length} điểm nhỏ có thể làm tự nhiên hơn. ${parsed.summaryVi}`;

    // Optional Gemini Sensei rewrite if configured
    const ai = getGemini();
    if (ai) {
      try {
        const res = await ai.models.generateContent({
          model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
          contents: `Học viên Việt Nam (${input.levelCode}) viết nhật ký chủ đề "${input.topicVi}":\n"${content}"\nTrả về JSON thuần {"correctedJp":"...","feedbackVi":"..."} với bản viết lại tự nhiên chuẩn Nhật và nhận xét 2 câu tiếng Việt.`,
        });
        const txt = res.text?.trim() || '';
        const m = txt.match(/\{[\s\S]*\}/);
        if (m) {
          const obj = JSON.parse(m[0]) as { correctedJp?: string; feedbackVi?: string };
          if (obj.correctedJp) correctedJp = obj.correctedJp;
          if (obj.feedbackVi) feedbackVi = obj.feedbackVi;
        }
      } catch {
        // Keep deterministic coaching
      }
    }

    const aiScore = Math.max(55, Math.min(100, 96 - errors.length * 10 + Math.min(4, sentences.length)));
    const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', userId);
    const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');
    const id = crypto.randomUUID();

    db.run(
      `INSERT INTO journal_entries (id, user_id, topic_vi, content_jp, corrected_jp, ai_score, feedback_vi, errors_json, level_code, local_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      userId,
      input.topicVi,
      content,
      correctedJp,
      aiScore,
      feedbackVi,
      JSON.stringify(errors),
      input.levelCode,
      today
    );
    db.run(
      `UPDATE user_profiles SET xp = xp + 15, learning_level = MAX(1, CAST((xp + 15) / 200 AS INTEGER) + 1) WHERE user_id = ?`,
      userId
    );

    return {
      id,
      topicVi: input.topicVi,
      contentJp: content,
      correctedJp,
      aiScore,
      feedbackVi,
      errors,
      tokens: parsed.tokens,
      xpAwarded: 15,
    };
  }

  // ---- AI OCR Image / Text to SRS Vocabulary Extractor ----
  public static async extractVocabFromScan(input: { text?: string; imageBase64?: string; mimeType?: string }) {
    let extractedText = (input.text || '').trim();
    let engine: 'lexicon_scanner' | 'gemini_vision+lexicon' = 'lexicon_scanner';

    if (input.imageBase64 && !extractedText) {
      const ai = getGemini();
      if (ai) {
        try {
          const cleanB64 = input.imageBase64.replace(/^data:[^;]+;base64,/, '');
          const resp = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
            contents: [
              { inlineData: { data: cleanB64, mimeType: input.mimeType || 'image/png' } },
              'Trích xuất toàn bộ văn bản tiếng Nhật có trong ảnh này, chỉ trả về nguyên văn tiếng Nhật.',
            ],
          });
          extractedText = resp.text?.trim() || '';
          if (extractedText) engine = 'gemini_vision+lexicon';
        } catch {
          // fallback
        }
      }
    }

    if (!extractedText) {
      return {
        engine,
        extractedText: '',
        matchedVocab: [],
        matchedKanji: [],
        noteVi:
          'Chưa cấu hình GEMINI_API_KEY để OCR trực tiếp từ ảnh trên máy chủ. Bạn có thể dán hoặc nhập đoạn văn tiếng Nhật từ ảnh vào ô bên dưới để hệ thống tự tách từ vựng & lưu thẳng vào SRS!',
      };
    }

    // Match all real vocabulary items & Kanji characters found in extractedText against our 5,607 vocab + 2,208 Kanji DB!
    const allVocab = db.all<{
      id: string;
      kanji: string;
      hiragana: string;
      vietnamese_meaning: string;
      part_of_speech: string;
      notes: string;
      level_code: string;
    }>(
      `SELECT v.id, v.kanji, v.hiragana, v.vietnamese_meaning, v.part_of_speech, v.notes, lv.code as level_code
       FROM vocabulary_items v JOIN jlpt_levels lv ON lv.id = v.level_id`
    );

    const matchedVocab: Array<{
      id: string;
      kanji: string;
      hiragana: string;
      meaningVi: string;
      levelCode: string;
      notes: string;
      pitch: ReturnType<typeof getPitchAccent>;
    }> = [];
    const seenVocab = new Set<string>();
    for (const v of allVocab) {
      if (matchedVocab.length >= 25) break;
      if (v.kanji && v.kanji.length >= 2 && extractedText.includes(v.kanji) && !seenVocab.has(v.kanji)) {
        seenVocab.add(v.kanji);
        matchedVocab.push({
          id: v.id,
          kanji: v.kanji,
          hiragana: v.hiragana,
          meaningVi: v.vietnamese_meaning,
          levelCode: v.level_code,
          notes: v.notes || '',
          pitch: getPitchAccent(v.hiragana),
        });
      }
    }

    const kanjiChars = Array.from(new Set(extractedText.match(/[\u4E00-\u9FFF]/g) || [])).slice(0, 24);
    const matchedKanji = kanjiChars
      .map((ch) =>
        db.get<{ id: string; kanji: string; han_viet: string; meaning_vi: string; onyomi: string; kunyomi: string }>(
          'SELECT id, kanji, han_viet, meaning_vi, onyomi, kunyomi FROM kanji_items WHERE kanji = ? LIMIT 1',
          ch
        )
      )
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    return {
      engine,
      extractedText,
      matchedVocab,
      matchedKanji,
      noteVi: `Đã phát hiện ${matchedVocab.length} từ vựng và ${matchedKanji.length} chữ Kanji khớp với kho từ điển HUST Nihongo. Bấm "+ SRS" để thêm vào hàng đợi ôn tập!`,
    };
  }

  // ---- Commute Podcast / Hands-Free Audio Playlist ----
  public static getPodcastPlaylist(userId?: string, level = 'N5') {
    const lv = level.toUpperCase();
    const vocabRows = db.all<{
      id: string;
      kanji: string;
      hiragana: string;
      vietnamese_meaning: string;
      example_japanese: string;
      example_vietnamese: string;
      level_code: string;
    }>(
      `SELECT v.id, v.kanji, v.hiragana, v.vietnamese_meaning, v.example_japanese, v.example_vietnamese, lv.code as level_code
       FROM vocabulary_items v JOIN jlpt_levels lv ON lv.id = v.level_id
       ${lv !== 'ALL' ? 'WHERE lv.code = ?' : ''}
       ORDER BY v.id ASC LIMIT 30`,
      ...(lv !== 'ALL' ? [lv] : [])
    );

    const tracks = vocabRows.map((v, idx) => ({
      id: v.id,
      index: idx + 1,
      jp: v.kanji,
      reading: v.hiragana,
      meaningVi: v.vietnamese_meaning,
      exampleJp: v.example_japanese,
      exampleVi: v.example_vietnamese,
      levelCode: v.level_code,
      pitch: getPitchAccent(v.hiragana),
    }));

    return { level: lv, userId: userId || null, total: tracks.length, tracks };
  }

  // ---- Hands-Free Voice Call AI Turn ----
  public static async voiceCallAiTurn(input: {
    userId?: string;
    level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
    topic: string;
    spokenText: string;
    history?: Array<{ role: 'user' | 'ai'; text: string }>;
  }) {
    const spoken = input.spokenText.trim();
    const parsed = parseJapaneseSentence(spoken);
    const errors: Array<{ titleVi: string; tipVi: string }> = [];

    if (spoken.includes('を勉強') === false && spoken.includes('図書館を')) {
      errors.push({ titleVi: 'Nhầm trợ từ 「を」 → 「で」', tipVi: 'Dùng 「で」 chỉ nơi diễn ra hành động.' });
    }
    if (spoken.includes('もしもし') && (input.topic.includes('công sở') || input.level === 'N2' || input.level === 'N1')) {
      errors.push({ titleVi: 'Không dùng 「もしもし」 khi gọi công việc', tipVi: 'Dùng 「お世話になっております」 thay thế.' });
    }
    if (spoken.includes('了解')) {
      errors.push({ titleVi: 'Tránh dùng 「了解」 với cấp trên/khách hàng', tipVi: 'Dùng 「承知いたしました」.' });
    }

    // Generate natural Japanese AI Sensei reply (Gemini if configured, otherwise contextual Japanese conversation engine!)
    let aiReplyJp = '';
    let aiReplyReading = '';
    let aiReplyVi = '';
    let aiEngine: 'linguistic_engine' | 'linguistic_engine+gemini' = 'linguistic_engine';

    const ai = getGemini();
    if (ai) {
      try {
        const histStr = (input.history || []).slice(-4).map((h) => `${h.role === 'user' ? 'Học viên' : 'Sensei'}: ${h.text}`).join('\n');
        const res = await ai.models.generateContent({
          model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
          contents: `Bạn là AI Sensei người Nhật nói chuyện thoại tự nhiên ở trình độ JLPT ${input.level}, chủ đề "${input.topic}".\n${histStr}\nHọc viên vừa nói: "${spoken}"\nHãy trả lời ngắn gọn 1-2 câu tiếng Nhật tự nhiên, đặt 1 câu hỏi gợi mở tiếp nối. Trả về JSON thuần: {"jp":"...","reading":"...","vi":"...","tipVi":"..."}.`,
        });
        const m = (res.text || '').match(/\{[\s\S]*\}/);
        if (m) {
          const obj = JSON.parse(m[0]) as { jp?: string; reading?: string; vi?: string; tipVi?: string };
          if (obj.jp) {
            aiReplyJp = obj.jp;
            aiReplyReading = obj.reading || obj.jp;
            aiReplyVi = obj.vi || '';
            aiEngine = 'linguistic_engine+gemini';
            if (obj.tipVi) errors.push({ titleVi: 'Gợi ý tự nhiên từ AI Sensei', tipVi: obj.tipVi });
          }
        }
      } catch {
        // fallback below
      }
    }

    if (!aiReplyJp) {
      const turnNum = (input.history?.length || 0) / 2;
      if (spoken.includes('はじめまして') || spoken.includes('よろしく')) {
        aiReplyJp = 'はじめまして！お話しできてうれしいです。普段どんな日本語の勉強をしていますか。';
        aiReplyReading = 'はじめまして！おはなしできてうれしいです。ふだんどんなにほんごのべんきょうをしていますか。';
        aiReplyVi = 'Rất vui được trò chuyện cùng bạn! Bình thường bạn hay học tiếng Nhật theo cách nào?';
      } else if (spoken.includes('仕事') || spoken.includes('会社') || spoken.includes('エンジニア')) {
        aiReplyJp = '素晴らしいお仕事ですね！一番やりがいを感じるのはどんなときですか。';
        aiReplyReading = 'すばらしいおしごとですね！いちばんやりがいをかんじるのはどんなときですか。';
        aiReplyVi = 'Công việc tuyệt vời quá! Lúc nào bạn thấy có cảm hứng và ý nghĩa nhất?';
      } else if (spoken.includes('好き') || spoken.includes('食べ') || spoken.includes('料理')) {
        aiReplyJp = 'おいしそうですね！日本の料理の中で、ほかにも食べてみたいものはありますか。';
        aiReplyReading = 'おいしそうですね！にほんのりょうりのなかで、ほかにもたべてみたいものはありますか。';
        aiReplyVi = 'Nghe ngon quá nhỉ! Trong các món ăn Nhật, bạn còn muốn thử món nào khác nữa không?';
      } else if (turnNum >= 2) {
        aiReplyJp = 'なるほど、よく分かりました！とても自然な日本語ですね。もう少し詳しく教えていただけますか。';
        aiReplyReading = 'なるほど、よくわかりました！とてもしぜんなにほんごですね。もうすこしくわしくおしえていただけますか。';
        aiReplyVi = 'Ra vậy, tôi hiểu rõ rồi! Tiếng Nhật của bạn tự nhiên lắm. Bạn có thể kể chi tiết thêm chút nữa không?';
      } else {
        aiReplyJp = 'そうなんですね！とても興味深いです。それについて、週末や普段はどう過ごしていますか。';
        aiReplyReading = 'そうなんですね！とてもきょうみぶかいです。それについて、しゅうまつやふだんはどうすごしていますか。';
        aiReplyVi = 'Thế à! Thú vị thật đấy. Về chuyện đó thì cuối tuần hoặc bình thường bạn hay trải qua như thế nào?';
      }
    }

    return {
      aiReplyJp,
      aiReplyReading,
      aiReplyVi,
      userPitch: getPitchAccent(spoken),
      tokens: parsed.tokens,
      errors,
      aiEngine,
    };
  }

  // ---- Career Japanese: AI Job Interview Simulator & Business Email Studio ----
  public static getInterviewTracks() {
    return [
      {
        id: 'int-it-brse',
        title: 'Phỏng vấn Kỹ sư IT / BrSE tại Doanh nghiệp Nhật',
        level: 'N3' as const,
        companyType: 'Công ty Phần mềm Nhật Bản (Tokyo / Offshore)',
        questions: [
          {
            id: 'q1',
            interviewerJp: '本日はありがとうございます。まず、簡単な自己紹介と大学での専攻を教えていただけますか。',
            interviewerVi: 'Cảm ơn bạn đã tham gia hôm nay. Trước hết hãy tự giới thiệu ngắn gọn và cho biết chuyên ngành đại học của bạn.',
            modelAnswerJp: 'はじめまして。ハノイ工科大学で情報技術を専攻しておりますミンと申します。Web開発とAI応用を学んでおり、本日はよろしくお願いいたします。',
            modelAnswerVi: 'Xin chào quý công ty. Tôi tên là Minh, chuyên ngành Công nghệ thông tin Đại học Bách khoa Hà Nội. Tôi nghiên cứu phát triển Web và ứng dụng AI, rất mong được quý vị giúp đỡ hôm nay.',
            keyPoints: ['Xưng tên bằng 「〜と申します」', 'Nêu rõ trường & chuyên ngành', 'Kết thúc bằng 「よろしくお願いいたします」'],
          },
          {
            id: 'q2',
            interviewerJp: '御社の志望動機と、入社後に挑戦してみたいことを聞かせてください。',
            interviewerVi: 'Hãy cho biết lý do bạn ứng tuyển công ty chúng tôi và điều bạn muốn thử sức sau khi gia nhập.',
            modelAnswerJp: '御社の高品質なプロダクト開発力に強く惹かれました。入社後はベトナムと日本の開発チームをつなぐエンジニアとして、サービス改善に貢献したいと考えております。',
            modelAnswerVi: 'Tôi rất ấn tượng với năng lực phát triển sản phẩm chất lượng cao của quý công ty. Sau khi gia nhập, tôi muốn đóng góp cải tiến dịch vụ với vai trò kỹ sư kết nối đội ngũ Việt – Nhật.',
            keyPoints: ['Dùng 「御社 (おんしゃ)」 khi nói (KHÔNG dùng 貴社)', 'Dùng khiêm nhường 「〜と考えております」', 'Nêu giá trị đóng góp cụ thể'],
          },
          {
            id: 'q3',
            interviewerJp: '開発中に納期に間に合いそうもないトラブルが起きたら、どう対応しますか。',
            interviewerVi: 'Nếu trong quá trình phát triển xảy ra sự cố có nguy cơ trễ deadline, bạn sẽ xử lý thế nào?',
            modelAnswerJp: 'まず直ちに上司へ状況を報告し、原因と影響範囲を共有いたします。その上で優先順位を見直し、現実的な回復スケジュールを提案します。',
            modelAnswerVi: 'Trước hết tôi sẽ lập tức báo cáo tình hình cho cấp trên, chia sẻ nguyên nhân và phạm vi ảnh hưởng. Trên cơ sở đó rà soát ưu tiên và đề xuất lộ trình khắc phục thực tế.',
            keyPoints: ['Tuân thủ Ho-Ren-So (báo cáo sớm)', 'Nêu rõ hướng khắc phục chủ động', 'Thể lịch sự / khiêm nhường chuẩn mực'],
          },
        ],
      },
      {
        id: 'int-mech-intern',
        title: 'Phỏng vấn Thực tập sinh Kỹ thuật / Cơ khí – Điện tử',
        level: 'N4' as const,
        companyType: 'Tập đoàn Sản xuất & Tự động hóa Nhật Bản',
        questions: [
          {
            id: 'm1',
            interviewerJp: 'ご自身の長所と短所を教えていただけますか。',
            interviewerVi: 'Bạn có thể cho biết điểm mạnh và điểm yếu của bản thân không?',
            modelAnswerJp: '長所は計画的に粘り強く取り組むことです。短所は細部にこだわりすぎることがありますが、優先順位を決めて改善するよう心がけています。',
            modelAnswerVi: 'Điểm mạnh của tôi là làm việc có kế hoạch và kiên trì. Điểm yếu là đôi khi quá chú ý tiểu tiết, nhưng tôi đang rèn luyện đặt thứ tự ưu tiên để cải thiện.',
            keyPoints: ['Nêu điểm mạnh kèm thái độ tích cực', 'Khi nói điểm yếu luôn kèm giải pháp đang khắc phục'],
          },
          {
            id: 'm2',
            interviewerJp: '日本で働く上で一番大切にしたいことは何ですか。',
            interviewerVi: 'Điều bạn coi trọng nhất khi làm việc tại Nhật Bản là gì?',
            modelAnswerJp: 'チームワークと時間厳守を一番大切にしたいです。周囲の方々と丁寧にコミュニケーションを取りながら成長していきたいです。',
            modelAnswerVi: 'Tôi coi trọng nhất tinh thần làm việc nhóm và tuân thủ giờ giấc. Tôi muốn vừa giao tiếp cẩn thận với mọi người xung quanh vừa trưởng thành hơn.',
            keyPoints: ['Nhấn mạnh làm việc nhóm & đúng giờ', 'Thể lịch sự tự tin'],
          },
        ],
      },
    ];
  }

  public static async evaluateInterviewAnswer(input: {
    userId?: string;
    trackId: string;
    questionId: string;
    answerJp: string;
  }) {
    const track = this.getInterviewTracks().find((t) => t.id === input.trackId);
    const q = track?.questions.find((x) => x.id === input.questionId);
    if (!track || !q) throw new AppError(404, 'Không tìm thấy câu hỏi phỏng vấn.');

    const evalRes = await SpeakingCoachService.evaluateSpeaking({
      userId: input.userId,
      targetJp: q.modelAnswerJp,
      spokenText: input.answerJp,
      level: track.level,
      context: `Phỏng vấn: ${track.title}`,
    });

    const businessWarnings: string[] = [];
    if (input.answerJp.includes('貴社')) {
      businessWarnings.push('Lỗi phỏng vấn kinh điển: Trong văn NÓI phải dùng 「御社 (おんしゃ)」, 「貴社 (きしゃ)」 chỉ dùng trong văn viết / CV!');
    }
    if (input.answerJp.includes('了解')) {
      businessWarnings.push('Tránh dùng 「了解」 với nhà tuyển dụng — hãy dùng 「承知いたしました」.');
    }
    if (!/(ます|です|おります|いたします|申します)/.test(input.answerJp)) {
      businessWarnings.push('Thiếu thể lịch sự / khiêm nhường ngữ (です・ます・おります) bắt buộc trong phỏng vấn Nhật Bản.');
    }

    const finalScore = Math.max(35, evalRes.overallScore - businessWarnings.length * 12);
    return {
      score: finalScore,
      keigoGrade: finalScore >= 85 ? 'Xuất sắc (Chuẩn Doanh nghiệp Nhật)' : finalScore >= 65 ? 'Khá (Cần chỉnh kính ngữ)' : 'Cần luyện thêm thể lịch sự',
      businessWarnings,
      speakingEval: evalRes,
      modelAnswerJp: q.modelAnswerJp,
      modelAnswerVi: q.modelAnswerVi,
      keyPoints: q.keyPoints,
    };
  }

  public static getBusinessEmailTemplates() {
    return [
      {
        id: 'em-progress',
        title: 'Báo cáo tiến độ dự án (Ho-Ren-So)',
        situationVi: 'Báo cáo cho Trưởng dự án Sato về việc hoàn thành module đăng nhập và hỏi xác nhận lịch họp ngày mai.',
        sampleSubject: '【ご報告】ログイン機能の進捗および明日の打ち合わせについて',
        sampleBody:
          '佐藤様\n\nいつもお世話になっております。開発チームのミンです。\nログイン機能の実装およびテストが完了いたしましたのでご報告申し上げます。\nつきましては、明日の14時よりレビューのお時間をいただけますでしょうか。\n\nお忙しいところ恐縮ですが、ご確認のほどよろしくお願いいたします。',
        checklist: ['Xưng hô + 様', 'Lời chào 「お世話になっております」', 'Động từ khiêm nhường 「ご報告申し上げます / いたします」', 'Câu kết 「よろしくお願いいたします」'],
      },
      {
        id: 'em-apology',
        title: 'Xin lỗi chậm phản hồi & gửi bổ sung tài liệu',
        situationVi: 'Xin lỗi khách hàng Watanabe vì phản hồi chậm nửa ngày và đính kèm bản báo giá mới nhất.',
        sampleSubject: '【お詫び】お見積書送付遅延のお詫びと資料のご送付',
        sampleBody:
          '渡辺様\n\n大変お世話になっております。HUST Nihongoのミンでございます。\nご連絡が遅くなり、大変申し訳ございません。\nご依頼いただきました最新のお見積書を添付にてお送りいたしますので、ご査収のほどよろしくお願いいたします。\n\n今後とも何卒よろしくお願い申し上げます。',
        checklist: ['Xưng hô + 様', 'Câu xin lỗi trang trọng 「申し訳ございません」', 'Dùng 「添付にてお送りいたします」', 'Lời kết chuẩn thương mại'],
      },
      {
        id: 'em-absence',
        title: 'Xin nghỉ ốm lịch sự (欠勤連絡)',
        situationVi: 'Sáng sớm bị sốt, viết email báo trưởng phòng xin nghỉ hôm nay và nhờ bàn giao việc gấp.',
        sampleSubject: '【欠勤のご連絡】体調不良による本日のお休みについて（ミン）',
        sampleBody:
          '部長\n\nお疲れ様です。ミンです。\n今朝より発熱しており体調が優れないため、大変申し訳ございませんが本日お休みをいただけますでしょうか。\n急ぎの案件につきましては田中様へ引き継ぎ済みでございます。\n\nご迷惑をおかけし誠に申し訳ございません。よろしくお願いいたします。',
        checklist: ['Chào nội bộ 「お疲れ様です」', 'Nêu rõ lý do & xin phép', 'Báo đã bàn giao công việc (引き継ぎ)', 'Xin lỗi vì gây phiền'],
      },
    ];
  }

  public static evaluateBusinessEmail(input: { subject: string; body: string }) {
    const body = input.body.trim();
    const subject = input.subject.trim();
    const checks = [
      { label: 'Tiêu đề email ngắn gọn, rõ chủ đề', passed: subject.length >= 6 },
      { label: 'Có xưng hô đối phương chuẩn (〜様 / 部長 / 先生)', passed: /(様|部長|課長|先生)/.test(body) },
      { label: 'Có lời mở đầu chuẩn công sở (お世話になっております / お疲れ様です)', passed: /(お世話になっております|お疲れ様です)/.test(body) },
      { label: 'Dùng kính ngữ / khiêm nhường (いたします / 申し上げます / ございます / でしょうか)', passed: /(いたします|申し上げます|ございます|でしょうか|いただけます)/.test(body) },
      { label: 'Không dùng từ cấm công sở (もしもし / 了解 / よろしくね)', passed: !/(もしもし|了解です|よろしくね|ごめん)/.test(body) },
      { label: 'Có câu kết lịch sự chuẩn Nhật (よろしくお願いいたします)', passed: /(よろしくお願いいたします|よろしくお願い申し上げます)/.test(body) },
    ];
    const passedCount = checks.filter((c) => c.passed).length;
    const score = Math.round((passedCount / checks.length) * 100);
    return {
      score,
      grade: score >= 85 ? 'Chuẩn Business Nhật Bản' : score >= 60 ? 'Khá ổn — cần bổ sung thêm nghi thức' : 'Chưa đạt chuẩn Email công sở Nhật',
      checks,
      adviceVi:
        score === 100
          ? 'Email hoàn chỉnh theo đúng chuẩn thương mại Nhật Bản (ビジネスメール)!'
          : `Hãy bổ sung các mục chưa đạt (${checks.filter((c) => !c.passed).map((c) => c.label).join('; ')}) để email chuyên nghiệp hơn.`,
    };
  }

  // ---- Custom Specialty Decks + QR Share + Anki CSV Import/Export ----
  public static ensureStarterCustomDecks(): void {
    const existing = db.get<{ c: number }>('SELECT COUNT(*) as c FROM custom_decks')?.c ?? 0;
    if (existing > 0) return;

    const starters = [
      {
        id: 'deck-hust-it',
        shareCode: 'HUST-IT01',
        title: 'Tiếng Nhật IT & BrSE Thực chiến',
        category: 'IT & Kỹ thuật',
        description: 'Thuật ngữ thiết kế đặc tả, review code, quản lý bug và báo cáo khách hàng Nhật.',
        levelCode: 'N3',
        cards: [
          ['仕様書', 'しようしょ', 'Tài liệu đặc tả yêu cầu (Spec)', '仕様書を確認してください。', 'Từ khóa số 1 của kỹ sư IT'],
          ['納期', 'のうき', 'Hạn bàn giao (Deadline)', '納期に間に合うよう調整します。', 'NỘI KỲ'],
          ['不具合', 'ふぐあい', 'Lỗi phần mềm / Bug', '不具合の原因を特定しました。', 'Dùng lịch sự hơn エラー'],
          ['進捗', 'しんちょく', 'Tiến độ công việc', '進捗をご報告いたします。', 'TIẾN TRẮC'],
          ['単体テスト', 'たんたいてすと', 'Kiểm thử đơn vị (Unit Test)', '単体テストを完了しました。', 'QA IT'],
          ['本番環境', 'ほんばんかんきょう', 'Môi trường Production', '本番環境へデプロイします。', 'BẢN PHIÊN HOÀN CẢNH'],
        ],
      },
      {
        id: 'deck-hust-mech',
        shareCode: 'HUST-MC02',
        title: 'Tiếng Nhật Cơ khí – Tự động hóa',
        category: 'Cơ khí & Điện tử',
        description: 'Từ vựng xưởng sản xuất, bản vẽ CAD, an toàn lao động và kiểm soát chất lượng QC.',
        levelCode: 'N4',
        cards: [
          ['図面', 'ずめん', 'Bản vẽ kỹ thuật', '図面どおりに加工します。', 'ĐỒ DIỆN'],
          ['品質管理', 'ひんしつかんり', 'Quản lý chất lượng (QC)', '品質管理を徹底します。', 'PHẨM CHẤT QUẢN LÝ'],
          ['安全確認', 'あんぜんかくにん', 'Kiểm tra an toàn', '作業前に安全確認を行います。', 'AN TOÀN XÁC NHẬN'],
          ['点検', 'てんけん', 'Kiểm tra bảo dưỡng máy', '毎朝機械を点検します。', 'ĐIỂM KIỂM'],
          ['不良品', 'ふりょうひん', 'Sản phẩm lỗi', '不良品を減らす対策を考えます。', 'BẤT LƯƠNG PHẨM'],
        ],
      },
      {
        id: 'deck-hust-service',
        shareCode: 'HUST-SV03',
        title: 'Tiếng Nhật Nhà hàng – Y tế & Làm thêm',
        category: 'Dịch vụ & Y tế',
        description: 'Mẫu câu và từ vựng thiết yếu cho du học sinh đi làm thêm Baito và đi khám bệnh tại Nhật.',
        levelCode: 'N5',
        cards: [
          ['いらっしゃいませ', 'いらっしゃいませ', 'Kính chào quý khách', 'いらっしゃいませ、何名様ですか。', 'Câu chào cửa hàng'],
          ['お会計', 'おかいけい', 'Thanh toán tính tiền', 'お会計はレジでお願いします。', 'HỘI KẾ'],
          ['処方箋', 'しょほうせん', 'Đơn thuốc bác sĩ', '薬局に処方箋を出します。', 'XỬ PHƯƠNG TIÊN'],
          ['予約確認', 'よやくかくにん', 'Xác nhận đặt lịch', 'ご予約の確認をいたします。', 'DỰ ƯỚC'],
        ],
      },
    ];

    db.transaction(() => {
      for (const d of starters) {
        db.run(
          `INSERT OR IGNORE INTO custom_decks (id, user_id, share_code, title, category, description, level_code, is_public)
           VALUES (?, NULL, ?, ?, ?, ?, ?, 1)`,
          d.id,
          d.shareCode,
          d.title,
          d.category,
          d.description,
          d.levelCode
        );
        d.cards.forEach((c, idx) => {
          db.run(
            `INSERT OR IGNORE INTO custom_deck_cards (id, deck_id, front_jp, reading, meaning_vi, example_jp, notes, order_index)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            `${d.id}-c${idx + 1}`,
            d.id,
            c[0],
            c[1],
            c[2],
            c[3],
            c[4],
            idx + 1
          );
        });
      }
    });
  }

  public static getCustomDecks(userId?: string) {
    this.ensureStarterCustomDecks();
    const decks = db.all<{
      id: string;
      user_id: string | null;
      share_code: string;
      title: string;
      category: string;
      description: string;
      level_code: string;
      is_public: number;
      created_at: string;
    }>(
      userId
        ? 'SELECT * FROM custom_decks WHERE is_public = 1 OR user_id = ? ORDER BY created_at DESC'
        : 'SELECT * FROM custom_decks WHERE is_public = 1 ORDER BY created_at DESC',
      ...(userId ? [userId] : [])
    );

    return decks.map((d) => {
      const cards = db.all<Record<string, unknown>>(
        'SELECT * FROM custom_deck_cards WHERE deck_id = ? ORDER BY order_index ASC, created_at ASC',
        d.id
      );
      return { ...d, cardCount: cards.length, cards };
    });
  }

  public static createCustomDeck(
    userId: string,
    input: { title: string; category: string; description: string; levelCode: string }
  ) {
    const id = crypto.randomUUID();
    const shareCode = `HUST-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    db.run(
      `INSERT INTO custom_decks (id, user_id, share_code, title, category, description, level_code, is_public)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      id,
      userId,
      shareCode,
      input.title.trim(),
      input.category.trim(),
      input.description.trim(),
      input.levelCode
    );
    return { id, shareCode, ...input, cardCount: 0, cards: [] };
  }

  public static addCustomDeckCard(
    userId: string,
    deckId: string,
    card: { frontJp: string; reading: string; meaningVi: string; exampleJp?: string; notes?: string },
    isAdmin = false
  ) {
    const deck = db.get<{ id: string; user_id: string | null }>('SELECT id, user_id FROM custom_decks WHERE id = ?', deckId);
    if (!deck) throw new AppError(404, 'Không tìm thấy bộ thẻ.');
    // SEC-002: System starter decks (user_id IS NULL) are read-only for regular users (admin-only mutation)
    if (!isAdmin && (!deck.user_id || deck.user_id !== userId)) {
      throw new AppError(403, 'Bạn chỉ có thể thêm thẻ vào bộ thẻ do chính mình tạo.');
    }
    const id = crypto.randomUUID();
    const order = (db.get<{ c: number }>('SELECT COUNT(*) as c FROM custom_deck_cards WHERE deck_id = ?', deckId)?.c ?? 0) + 1;
    if (order > 500) {
      throw new AppError(400, 'Mỗi bộ thẻ chỉ hỗ trợ tối đa 500 thẻ.');
    }
    db.run(
      `INSERT INTO custom_deck_cards (id, deck_id, front_jp, reading, meaning_vi, example_jp, notes, order_index)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      deckId,
      card.frontJp.trim().slice(0, 200),
      card.reading.trim().slice(0, 200),
      card.meaningVi.trim().slice(0, 300),
      (card.exampleJp || '').trim().slice(0, 400),
      (card.notes || '').trim().slice(0, 400),
      order
    );
    return { id, deck_id: deckId, front_jp: card.frontJp, reading: card.reading, meaning_vi: card.meaningVi };
  }

  public static getDeckByShareCode(shareCode: string) {
    this.ensureStarterCustomDecks();
    const deck = db.get<Record<string, unknown>>(
      'SELECT * FROM custom_decks WHERE UPPER(share_code) = UPPER(?) AND is_public = 1',
      shareCode.trim()
    );
    if (!deck) throw new AppError(404, 'Không tìm thấy mã chia sẻ bộ thẻ này.');
    const cards = db.all<Record<string, unknown>>(
      'SELECT * FROM custom_deck_cards WHERE deck_id = ? ORDER BY order_index ASC',
      String(deck.id)
    );
    return { ...deck, cardCount: cards.length, cards };
  }

  public static exportDeckAnkiCsv(deckId: string, requesterUserId?: string): { filename: string; csv: string } {
    const deck = db.get<{ id: string; user_id: string | null; is_public: number; share_code: string; title: string }>(
      'SELECT id, user_id, is_public, share_code, title FROM custom_decks WHERE id = ?',
      deckId
    );
    if (!deck) throw new AppError(404, 'Không tìm thấy bộ thẻ để xuất.');
    if (deck.is_public !== 1 && deck.user_id !== requesterUserId) {
      throw new AppError(403, 'Bạn không có quyền xuất bộ thẻ riêng tư này.');
    }
    const cards = db.all<{ front_jp: string; reading: string; meaning_vi: string; example_jp: string; notes: string }>(
      'SELECT front_jp, reading, meaning_vi, example_jp, notes FROM custom_deck_cards WHERE deck_id = ? ORDER BY order_index ASC',
      deckId
    );
    // Neutralize CSV formula injection (=, +, -, @, \t, \r — CWE-1236)
    const esc = (raw: string) => {
      let s = String(raw || '');
      if (/^[=+\-@\t\r]/.test(s)) {
        s = `'${s}`;
      }
      return `"${s.replace(/"/g, '""')}"`;
    };
    const lines = [
      'Front_Japanese,Reading_Hiragana,Meaning_Vietnamese,Example_Japanese,Notes',
      ...cards.map((c) => [c.front_jp, c.reading, c.meaning_vi, c.example_jp, c.notes].map(esc).join(',')),
    ];
    const safeShare = deck.share_code.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    return {
      filename: `${safeShare || 'deck'}-anki.csv`,
      csv: '\uFEFF' + lines.join('\n'),
    };
  }

  public static importDeckAnkiCsv(
    userId: string,
    deckId: string,
    csvText: string,
    isAdmin = false
  ): { importedCount: number } {
    const deck = db.get<{ id: string; user_id: string | null }>('SELECT id, user_id FROM custom_decks WHERE id = ?', deckId);
    if (!deck) throw new AppError(404, 'Không tìm thấy bộ thẻ.');
    if (!isAdmin && (!deck.user_id || deck.user_id !== userId)) {
      throw new AppError(403, 'Bạn không có quyền nhập thẻ vào bộ thẻ hệ thống hoặc bộ thẻ của người khác.');
    }
    if (csvText.length > 100_000) {
      throw new AppError(400, 'Nội dung CSV vượt quá giới hạn tối đa 100 KB.');
    }

    const rawLines = csvText
      .replace(/^\uFEFF/, '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 200);
    let importedCount = 0;
    const baseOrder = db.get<{ c: number }>('SELECT COUNT(*) as c FROM custom_deck_cards WHERE deck_id = ?', deckId)?.c ?? 0;

    db.transaction(() => {
      rawLines.forEach((line, idx) => {
        if (idx === 0 && /front|japanese|kanji/i.test(line)) return; // Skip header row
        const sep = line.includes('\t') ? '\t' : ',';
        const parts = line.split(sep).map((p) => p.replace(/^"|"$/g, '').replace(/""/g, '"').trim());
        const frontJp = (parts[0] || '').slice(0, 200);
        const reading = (parts.length >= 3 ? parts[1] : '').slice(0, 200);
        const meaningVi = (parts.length >= 3 ? parts[2] : parts[1] || '').slice(0, 300);
        const exampleJp = (parts[3] || '').slice(0, 400);
        const notes = (parts[4] || '').slice(0, 400);
        if (!frontJp || !meaningVi) return;

        db.run(
          `INSERT INTO custom_deck_cards (id, deck_id, front_jp, reading, meaning_vi, example_jp, notes, order_index)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          crypto.randomUUID(),
          deckId,
          frontJp,
          reading,
          meaningVi,
          exampleJp,
          notes,
          baseOrder + importedCount + 1
        );
        importedCount += 1;
      });
    });
    return { importedCount };
  }

  // ---- Weekly Leagues (5 Tiers) + Study Clans + Live 1v1 Arena ----
  public static getWeeklyLeagues(currentUserId?: string) {
    // SEC-018: Fixed column references (u.display_name & u.status matching schema.sql)
    const rows = db.all<{
      id: string;
      display_name: string;
      xp: number;
      current_streak: number;
      current_level: string;
    }>(
      `SELECT u.id, u.display_name, up.xp, COALESCE(us.current_streak, 0) as current_streak, up.current_level
       FROM users u
       JOIN user_profiles up ON up.user_id = u.id
       LEFT JOIN user_streaks us ON us.user_id = u.id
       WHERE u.status = 'active'
       ORDER BY up.xp DESC, current_streak DESC
       LIMIT 30`
    );

    const tierForXp = (xp: number) => {
      if (xp >= 2000) return { code: 'hust_legend', name: 'Hạng Bách Khoa', color: '#C8102E' };
      if (xp >= 1000) return { code: 'platinum', name: 'Hạng Bạch Kim', color: '#0284C7' };
      if (xp >= 450) return { code: 'gold', name: 'Hạng Vàng', color: '#D97706' };
      if (xp >= 150) return { code: 'silver', name: 'Hạng Bạc', color: '#64748B' };
      return { code: 'bronze', name: 'Hạng Đồng', color: '#92400E' };
    };

    const leaderboard = rows.map((r, i) => ({
      rank: i + 1,
      userId: r.id,
      displayName: r.display_name,
      xp: r.xp,
      currentStreak: r.current_streak,
      level: r.current_level,
      tier: tierForXp(r.xp),
      isMe: r.id === currentUserId,
    }));

    return {
      tiers: [
        { name: 'Hạng Đồng', minXp: 0 },
        { name: 'Hạng Bạc', minXp: 150 },
        { name: 'Hạng Vàng', minXp: 450 },
        { name: 'Hạng Bạch Kim', minXp: 1000 },
        { name: 'Hạng Bách Khoa', minXp: 2000 },
      ],
      leaderboard,
    };
  }

  public static ensureStarterClan(): void {
    const count = db.get<{ c: number }>('SELECT COUNT(*) as c FROM study_clans')?.c ?? 0;
    if (count > 0) return;
    db.run(
      `INSERT OR IGNORE INTO study_clans (id, name, code, slogan, owner_id)
       VALUES ('clan-hust-k68', 'CLB Nhật Ngữ Bách Khoa (HUST)', 'HUST-JP', 'Mỗi ngày một bài học — Quyết tâm đỗ JLPT cùng đồng đội!', NULL)`
    );
  }

  public static getStudyClans(userId?: string) {
    this.ensureStarterClan();
    const clans = db.all<{ id: string; name: string; code: string; slogan: string; created_at: string }>(
      'SELECT id, name, code, slogan, created_at FROM study_clans ORDER BY created_at DESC'
    );
    return clans.map((c) => {
      const members = db.all<{ user_id: string; display_name: string; current_streak: number; xp: number }>(
        `SELECT m.user_id, u.display_name, COALESCE(us.current_streak, 0) as current_streak, up.xp
         FROM study_clan_members m
         JOIN users u ON u.id = m.user_id
         JOIN user_profiles up ON up.user_id = m.user_id
         LEFT JOIN user_streaks us ON us.user_id = m.user_id
         WHERE m.clan_id = ? AND u.status = 'active'
         ORDER BY current_streak DESC, up.xp DESC`,
        c.id
      );
      const totalClanStreak = members.reduce((s, m) => s + m.current_streak, 0);
      return {
        ...c,
        memberCount: members.length,
        totalClanStreak,
        isMember: Boolean(userId && members.some((m) => m.user_id === userId)),
        members,
      };
    });
  }

  public static createStudyClan(userId: string, name: string, slogan: string) {
    const id = crypto.randomUUID();
    const code = `CLAN-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    db.transaction(() => {
      db.run('INSERT INTO study_clans (id, name, code, slogan, owner_id) VALUES (?, ?, ?, ?, ?)', id, name.trim(), code, slogan.trim(), userId);
      db.run("INSERT OR IGNORE INTO study_clan_members (clan_id, user_id, role) VALUES (?, ?, 'owner')", id, userId);
    });
    return { id, name, code, slogan };
  }

  public static joinStudyClan(userId: string, code: string) {
    this.ensureStarterClan();
    const clan = db.get<{ id: string; name: string }>('SELECT id, name FROM study_clans WHERE UPPER(code) = UPPER(?)', code.trim());
    if (!clan) throw new AppError(404, 'Không tìm thấy mã nhóm học (Clan) này.');
    db.run("INSERT OR IGNORE INTO study_clan_members (clan_id, user_id, role) VALUES (?, ?, 'member')", clan.id, userId);
    return clan;
  }

  public static buildArenaQuestions(levelCode = 'N5', mode: 'vocab' | 'kanji' = 'vocab') {
    const lv = levelCode.toUpperCase();
    if (mode === 'kanji') {
      const rows = db.all<{ kanji: string; han_viet: string; meaning_vi: string }>(
        `SELECT k.kanji, k.han_viet, k.meaning_vi FROM kanji_items k JOIN jlpt_levels lv ON lv.id = k.level_id
         WHERE lv.code = ? ORDER BY RANDOM() LIMIT 24`,
        lv
      );
      const pool = rows.map((r) => `${r.han_viet} (${r.meaning_vi})`);
      return rows.slice(0, 6).map((r, idx) => {
        const correct = `${r.han_viet} (${r.meaning_vi})`;
        const wrong = pool.filter((p) => p !== correct).slice(0, 3);
        const options = [correct, ...wrong].sort(() => Math.random() - 0.5);
        return {
          id: `aq-${idx + 1}`,
          prompt: `Âm Hán Việt & nghĩa của chữ Hán 「${r.kanji}」 là gì?`,
          options,
          correctAnswer: correct,
        };
      });
    }
    const rows = db.all<{ kanji: string; hiragana: string; vietnamese_meaning: string }>(
      `SELECT v.kanji, v.hiragana, v.vietnamese_meaning FROM vocabulary_items v JOIN jlpt_levels lv ON lv.id = v.level_id
       WHERE lv.code = ? ORDER BY RANDOM() LIMIT 24`,
      lv
    );
    const pool = rows.map((r) => r.vietnamese_meaning);
    return rows.slice(0, 6).map((r, idx) => {
      const correct = r.vietnamese_meaning;
      const wrong = Array.from(new Set(pool.filter((p) => p !== correct))).slice(0, 3);
      const options = [correct, ...wrong].sort(() => Math.random() - 0.5);
      return {
        id: `aq-${idx + 1}`,
        prompt: `Nghĩa tiếng Việt của từ 「${r.kanji}（${r.hiragana}）」 là gì?`,
        options,
        correctAnswer: correct,
      };
    });
  }

  public static recordArenaMatch(
    userId: string,
    input: {
      roomCode?: string;
      levelCode: string;
      mode: string;
      player1Score: number;
      player2Score: number;
      opponentName?: string;
    }
  ) {
    const p1 = Math.max(0, Math.min(600, Math.round(Number(input.player1Score) || 0)));
    const p2 = Math.max(0, Math.min(600, Math.round(Number(input.player2Score) || 0)));
    const roomCode = (input.roomCode?.trim() || `ARENA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`).slice(0, 32);

    return db.transaction(() => {
      // Idempotency check when client provides explicit roomCode (prevents replay XP/Coin farming — SEC-004)
      if (input.roomCode?.trim()) {
        const existing = db.get<{ id: string; winner_id: string | null }>(
          'SELECT id, winner_id FROM arena_matches WHERE player1_id = ? AND room_code = ? LIMIT 1',
          userId,
          roomCode
        );
        if (existing) {
          return {
            id: existing.id,
            roomCode,
            won: existing.winner_id === userId,
            xpEarned: 0,
            coinsEarned: 0,
            idempotent: true,
          };
        }
      }

      const id = crypto.randomUUID();
      const won = p1 >= p2;
      const xpEarned = won ? 35 : 15;
      const coinsEarned = won ? 15 : 5;
      db.run(
        `INSERT INTO arena_matches (id, room_code, level_code, mode, player1_id, player2_name, player1_score, player2_score, winner_id, status, finished_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', datetime('now'))`,
        id,
        roomCode,
        input.levelCode,
        input.mode,
        userId,
        (input.opponentName || 'HUST Rival Bot').slice(0, 60),
        p1,
        p2,
        won ? userId : null
      );
      db.run(
        `UPDATE user_profiles SET xp = xp + ?, coins = coins + ?, learning_level = MAX(1, CAST((xp + ?) / 200 AS INTEGER) + 1) WHERE user_id = ?`,
        xpEarned,
        coinsEarned,
        xpEarned,
        userId
      );
      return { id, roomCode, won, xpEarned, coinsEarned, idempotent: false };
    });
  }

  // ---- Admin CMS: Classrooms + Kaiwa Video Upload (N5-N1) ----
  public static getClassrooms() {
    const rows = db.all<{ id: string; name: string; code: string; level_code: string; description: string; created_at: string }>(
      'SELECT id, name, code, level_code, description, created_at FROM classrooms ORDER BY created_at DESC'
    );
    return rows.map((c) => ({
      ...c,
      assignments: db.all<Record<string, unknown>>(
        'SELECT * FROM classroom_assignments WHERE classroom_id = ? ORDER BY due_date ASC',
        c.id
      ),
    }));
  }

  public static createClassroom(adminUserId: string, input: { name: string; levelCode: string; description: string }) {
    const id = crypto.randomUUID();
    const code = `CLS-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    db.transaction(() => {
      db.run(
        'INSERT INTO classrooms (id, name, code, teacher_id, level_code, description) VALUES (?, ?, ?, ?, ?, ?)',
        id,
        input.name.trim().slice(0, 120),
        code,
        adminUserId,
        input.levelCode,
        input.description.trim().slice(0, 400)
      );
      db.run(
        `INSERT INTO admin_audit_logs (id, admin_user_id, action, target_type, target_id, reason, details_json)
         VALUES (?, ?, 'CLASSROOM_CREATE', 'classroom', ?, ?, ?)`,
        crypto.randomUUID(),
        adminUserId,
        id,
        `Tạo lớp học ${input.name.trim().slice(0, 80)}`,
        JSON.stringify({ code, levelCode: input.levelCode })
      );
    });
    return { id, code, ...input, assignments: [] };
  }

  public static addClassroomAssignment(
    classroomId: string,
    input: { unitId: string; title: string; dueDate: string; notes?: string },
    adminUserId?: string
  ) {
    const exists = db.get<{ id: string }>('SELECT id FROM classrooms WHERE id = ?', classroomId);
    if (!exists) throw new AppError(404, 'Không tìm thấy lớp học.');
    const id = crypto.randomUUID();
    db.transaction(() => {
      db.run(
        'INSERT INTO classroom_assignments (id, classroom_id, unit_id, title, due_date, notes) VALUES (?, ?, ?, ?, ?, ?)',
        id,
        classroomId,
        input.unitId,
        input.title.trim().slice(0, 160),
        input.dueDate,
        (input.notes || '').trim().slice(0, 500)
      );
      if (adminUserId) {
        db.run(
          `INSERT INTO admin_audit_logs (id, admin_user_id, action, target_type, target_id, reason, details_json)
           VALUES (?, ?, 'ASSIGNMENT_CREATE', 'classroom', ?, ?, ?)`,
          crypto.randomUUID(),
          adminUserId,
          classroomId,
          `Giao bài tập: ${input.title.trim().slice(0, 80)}`,
          JSON.stringify({ assignmentId: id, unitId: input.unitId, dueDate: input.dueDate })
        );
      }
    });
    return { id, classroom_id: classroomId, ...input };
  }

  public static saveUploadedKaiwaVideo(
    adminUserId: string,
    input: { levelCode: 'N5' | 'N4' | 'N3' | 'N2' | 'N1'; unitNumber: number; title: string; base64Data: string }
  ) {
    // SEC-003: Validate optional data URI prefix (only video/mp4 allowed) + MP4 ISO-BMFF magic bytes ('ftyp')
    const dataUriMatch = input.base64Data.match(/^data:([^;]+);base64,/i);
    if (dataUriMatch) {
      const mime = dataUriMatch[1].toLowerCase();
      if (mime !== 'video/mp4' && mime !== 'application/octet-stream') {
        throw new AppError(400, 'Chỉ chấp nhận tệp video định dạng MP4 (video/mp4).', 'INVALID_VIDEO_MIME');
      }
    }
    const cleanB64 = input.base64Data.replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '');
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleanB64)) {
      throw new AppError(400, 'Dữ liệu Base64 của video không hợp lệ.', 'INVALID_BASE64');
    }
    const buf = Buffer.from(cleanB64, 'base64');
    if (buf.length < 12 || buf.length > 40 * 1024 * 1024) {
      throw new AppError(400, 'Tệp video không hợp lệ (tối thiểu 12 byte, tối đa 40 MB).', 'INVALID_VIDEO_SIZE');
    }
    // Verify genuine MP4 / ISO Base Media File Format box header ('ftyp' at bytes 4..7)
    const boxType = buf.subarray(4, 8).toString('ascii');
    if (boxType !== 'ftyp') {
      throw new AppError(400, 'Nội dung tệp không phải định dạng MP4 hợp lệ (thiếu chữ ký ftyp).', 'INVALID_MP4_SIGNATURE');
    }

    if (!fs.existsSync(UPLOADED_VIDEO_DIR)) {
      fs.mkdirSync(UPLOADED_VIDEO_DIR, { recursive: true });
    }
    const filename = `upload-${input.levelCode.toLowerCase()}-u${String(input.unitNumber).padStart(2, '0')}.mp4`;
    const fullPath = path.resolve(UPLOADED_VIDEO_DIR, filename);
    if (!fullPath.startsWith(path.resolve(UPLOADED_VIDEO_DIR) + path.sep)) {
      throw new AppError(400, 'Đường dẫn tệp video không hợp lệ.', 'PATH_TRAVERSAL_BLOCKED');
    }
    fs.writeFileSync(fullPath, buf);

    const id = crypto.randomUUID();
    db.transaction(() => {
      db.run(
        `INSERT INTO uploaded_kaiwa_videos (id, level_code, unit_number, title, filename, file_size_bytes, uploaded_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(level_code, unit_number) DO UPDATE SET
          title = excluded.title,
          filename = excluded.filename,
          file_size_bytes = excluded.file_size_bytes,
          uploaded_by = excluded.uploaded_by,
          created_at = datetime('now')`,
        id,
        input.levelCode,
        input.unitNumber,
        input.title.trim(),
        filename,
        buf.length,
        adminUserId
      );
      db.run(
        `INSERT INTO admin_audit_logs (id, admin_user_id, action, target_type, target_id, reason, details_json)
         VALUES (?, ?, 'VIDEO_UPLOAD', 'kaiwa_video', ?, ?, ?)`,
        crypto.randomUUID(),
        adminUserId,
        filename,
        `Tải lên video Kaiwa ${input.levelCode} Unit ${input.unitNumber}: ${input.title.trim().slice(0, 80)}`,
        JSON.stringify({ levelCode: input.levelCode, unitNumber: input.unitNumber, fileSizeBytes: buf.length })
      );
    });
    return {
      id,
      levelCode: input.levelCode,
      unitNumber: input.unitNumber,
      title: input.title,
      videoUrl: `/api/v1/media/uploads/${filename}`,
      fileSizeMb: Number((buf.length / (1024 * 1024)).toFixed(2)),
    };
  }

  public static getUploadedKaiwaVideos() {
    return db
      .all<{
        id: string;
        level_code: string;
        unit_number: number;
        title: string;
        filename: string;
        file_size_bytes: number;
        created_at: string;
      }>('SELECT * FROM uploaded_kaiwa_videos ORDER BY level_code ASC, unit_number ASC')
      .map((r) => ({
        ...r,
        videoUrl: `/api/v1/media/uploads/${r.filename}`,
        fileSizeMb: Number((r.file_size_bytes / (1024 * 1024)).toFixed(2)),
      }));
  }
}
