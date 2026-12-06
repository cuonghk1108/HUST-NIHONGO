import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/database.ts';
import { authMiddleware, optionalAuthMiddleware, createRateLimiter, type AuthRequest } from '../middleware/auth.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { StreakService } from '../services/streakService.ts';
import {
  HIRAGANA_CATALOG,
  KATAKANA_CATALOG,
  ONOMATOPOEIA_LIST,
  IDIOMS_CATALOG,
  NOISE_LISTENING_SCENARIOS,
  JAPAN_SURVIVAL_STAGES,
  SAKURA_GARDEN_CATALOG,
} from '../db/curriculum/v3ContentData.ts';

const router = Router();
const kanaPracticeRateLimit = createRateLimiter('v3-kana', 120, 60_000);
const pomodoroRateLimit = createRateLimiter('v3-pomodoro', 10, 60 * 60_000);

const HIRAGANA_SET = new Set(HIRAGANA_CATALOG.map((k) => k.char));
const KATAKANA_SET = new Set(KATAKANA_CATALOG.map((k) => k.char));
const HIRAGANA_BASIC_SET = new Set(HIRAGANA_CATALOG.filter((k) => k.group === 'basic').map((k) => k.char));
const KATAKANA_BASIC_SET = new Set(KATAKANA_CATALOG.filter((k) => k.group === 'basic').map((k) => k.char));

export interface JapaneseEraResult {
  eraJp: string;
  eraYear: number;
  eraYearLabel: string;
  westernYear: number;
  displayJp: string;
}

export function toJapaneseEra(isoDateOrYear: string | number): JapaneseEraResult {
  const raw = String(isoDateOrYear ?? '').trim();
  const match = raw.match(/^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?/);
  const year = match ? Number(match[1]) : new Date().getFullYear();
  const month = match && match[2] ? Number(match[2]) : 6;
  const day = match && match[3] ? Number(match[3]) : 1;
  const ymd = year * 10000 + month * 100 + day;

  let eraJp = '西暦';
  let eraYear = year;

  if (ymd >= 20190501) {
    eraJp = '令和';
    eraYear = year - 2018;
  } else if (ymd >= 19890108) {
    eraJp = '平成';
    eraYear = year - 1988;
  } else if (ymd >= 19261225) {
    eraJp = '昭和';
    eraYear = year - 1925;
  } else if (ymd >= 19120730) {
    eraJp = '大正';
    eraYear = year - 1911;
  }

  const eraYearLabel = eraJp !== '西暦' && eraYear === 1 ? '元年' : `${eraYear}年`;
  const displayJp = eraJp === '西暦' ? `${year}年` : `${eraJp}${eraYearLabel}`;
  return {
    eraJp,
    eraYear,
    eraYearLabel,
    westernYear: year,
    displayJp,
  };
}

const JIKO_PR_TEMPLATES = [
  {
    id: 'it-fullstack',
    labelVi: 'Kỹ sư Phần mềm / IT (HUST)',
    jikoPr:
      '私はハノイ工科大学で情報技術を専攻し、Webアプリケーション開発とデータベース設計を学んでまいりました。課題に対して粘り強く取り組む強みがあり、チーム開発ではコードレビューを通じて品質向上に貢献しました。日本語学習も毎日継続しており、貴社の開発チームで早期に戦力となれるよう尽力いたします。',
    shiboDoki:
      '日本の高い技術力とものづくり文化に強く惹かれ、貴社のグローバル開発案件に挑戦したいと考え志望いたしました。大学で培った問題解決能力と日本語コミュニケーション力を活かし、ユーザーに価値あるシステムを届けたいです。',
  },
  {
    id: 'brse',
    labelVi: 'Kỹ sư Cầu nối (BrSE)',
    jikoPr:
      '私の強みは、技術的な理解力と円滑なコミュニケーション力です。開発現場での仕様整理やスケジュール調整を正確に行い、ベトナムと日本のメンバー間の認識齟齬を防ぐことを常に心がけております。報連相（報告・連絡・相談）を徹底し、信頼されるエンジニアを目指します。',
    shiboDoki:
      '日越の架け橋としてオフショア開発を成功に導く貴社の事業方針に深く共感いたしました。これまで培った日本語力とIT基礎力を最大限に活かし、顧客満足度の高いプロジェクト推進に貢献したいと考えております。',
  },
  {
    id: 'engineering',
    labelVi: 'Kỹ sư Cơ khí / Điện tử / Tự động hóa',
    jikoPr:
      '大学では制御工学と組み込みシステムを専攻し、研究室ではセンサーを用いた自動化プロトタイプを製作いたしました。安全第一と5Sの意識を大切にし、細部まで妥協せずに改善を積み重ねる姿勢が強みです。',
    shiboDoki:
      '世界をリードする日本の精密技術に強い関心を持ち、貴社の製造・研究開発の現場で専門性を高めたいと思い志望いたしました。一日も早く業務を習得し、品質向上と技術革新に貢献いたします。',
  },
  {
    id: 'student',
    labelVi: 'Du học sinh / Thực tập sinh',
    jikoPr:
      '私は目標に向かって計画的に努力を継続できることが強みです。ハノイで毎日欠かさず日本語と日本文化を学び、異文化環境でも積極的に周囲と協力する柔軟性を身につけました。何事にも誠実に取り組みます。',
    shiboDoki:
      '日本の礼儀正しさと高いサービス品質に感銘を受け、実際に日本で学びながら成長したいと考え応募いたしました。真摯な姿勢で学び続け、周囲の方々に貢献できるよう努めてまいります。',
  },
];

// =========================================================================
// 1. HIRAGANA & KATAKANA ACADEMY (/api/v1/v3/kana)
// =========================================================================
router.get('/kana', optionalAuthMiddleware, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  let progressRows: Array<{
    kana_char: string;
    script_type: string;
    mastery_level: number;
    practice_count: number;
    last_practiced_at: string;
  }> = [];

  if (userId) {
    progressRows = db.all(
      `SELECT kana_char, script_type, mastery_level, practice_count, last_practiced_at
       FROM kana_progress WHERE user_id = ?`,
      userId
    );
  }

  const masteredChars = progressRows.filter((r) => r.mastery_level >= 1).map((r) => r.kana_char);
  const masteredSet = new Set(masteredChars);
  const progressMap: Record<string, { masteryLevel: number; practiceCount: number }> = {};
  for (const r of progressRows) {
    progressMap[r.kana_char] = {
      masteryLevel: r.mastery_level,
      practiceCount: r.practice_count,
    };
  }

  let hiraganaBasicMastered = 0;
  for (const c of HIRAGANA_BASIC_SET) {
    if (masteredSet.has(c)) hiraganaBasicMastered += 1;
  }
  let katakanaBasicMastered = 0;
  for (const c of KATAKANA_BASIC_SET) {
    if (masteredSet.has(c)) katakanaBasicMastered += 1;
  }

  res.json({
    success: true,
    hiragana: HIRAGANA_CATALOG,
    katakana: KATAKANA_CATALOG,
    masteredChars,
    progressMap,
    stats: {
      hiraganaBasicTotal: HIRAGANA_BASIC_SET.size,
      hiraganaBasicMastered,
      katakanaBasicTotal: KATAKANA_BASIC_SET.size,
      katakanaBasicMastered,
      hiraganaTotal: HIRAGANA_CATALOG.length,
      katakanaTotal: KATAKANA_CATALOG.length,
      totalMastered: masteredChars.length,
      totalCatalog: HIRAGANA_CATALOG.length + KATAKANA_CATALOG.length,
    },
  });
});

const kanaPracticeSchema = z.object({
  kanaChar: z.string().trim().min(1).max(4),
  scriptType: z.enum(['hiragana', 'katakana']),
  mastered: z.boolean().default(true),
});

router.post('/kana/practice', authMiddleware, kanaPracticeRateLimit, (req: AuthRequest, res, next) => {
  try {
    const parsed = kanaPracticeSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'Ký tự Kana không hợp lệ.', 'INVALID_KANA');
    }
    const { kanaChar, scriptType, mastered } = parsed.data;
    const validSet = scriptType === 'hiragana' ? HIRAGANA_SET : KATAKANA_SET;
    if (!validSet.has(kanaChar)) {
      throw new AppError(400, 'Ký tự không thuộc bảng chữ cái Hiragana/Katakana.', 'UNKNOWN_KANA');
    }

    const userId = req.user!.id;
    const xpEarned = 3;

    const result = db.transaction(() => {
      const existing = db.get<{ mastery_level: number; practice_count: number }>(
        'SELECT mastery_level, practice_count FROM kana_progress WHERE user_id = ? AND kana_char = ?',
        userId,
        kanaChar
      );
      const nextMastery = mastered
        ? Math.min(3, Math.max(1, (existing?.mastery_level ?? 0) + 1))
        : existing?.mastery_level ?? 0;

      if (existing) {
        db.run(
          `UPDATE kana_progress
           SET mastery_level = ?, practice_count = practice_count + 1, last_practiced_at = datetime('now')
           WHERE user_id = ? AND kana_char = ?`,
          nextMastery,
          userId,
          kanaChar
        );
      } else {
        db.run(
          `INSERT INTO kana_progress (user_id, kana_char, script_type, mastery_level, practice_count, last_practiced_at)
           VALUES (?, ?, ?, ?, 1, datetime('now'))`,
          userId,
          kanaChar,
          scriptType,
          nextMastery
        );
      }

      db.run(
        `UPDATE user_profiles SET xp = xp + ?, updated_at = datetime('now') WHERE user_id = ?`,
        xpEarned,
        userId
      );

      StreakService.trackNonStreakDailyActivity(userId, { xp: xpEarned });

      const countRow = db.get<{ c: number }>(
        'SELECT COUNT(*) as c FROM kana_progress WHERE user_id = ? AND mastery_level >= 1',
        userId
      );
      return {
        masteryLevel: nextMastery,
        practiceCount: (existing?.practice_count ?? 0) + 1,
        totalMastered: countRow?.c ?? 0,
      };
    });

    res.json({
      success: true,
      kanaChar,
      scriptType,
      xpEarned,
      ...result,
    });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 2, 3, 4. ONOMATOPOEIA, IDIOMS & REAL-LIFE NOISE LISTENING
// =========================================================================
router.get('/onomatopoeia', (_req, res) => {
  res.json({
    success: true,
    total: ONOMATOPOEIA_LIST.length,
    items: ONOMATOPOEIA_LIST,
  });
});

router.get('/idioms', (_req, res) => {
  res.json({
    success: true,
    total: IDIOMS_CATALOG.length,
    items: IDIOMS_CATALOG,
  });
});

router.get('/noise-listening', (_req, res) => {
  res.json({
    success: true,
    total: NOISE_LISTENING_SCENARIOS.length,
    scenarios: NOISE_LISTENING_SCENARIOS,
  });
});

// =========================================================================
// 5. JAPAN SURVIVAL SIMULATOR (6 STAGES)
// =========================================================================
router.get('/survival', optionalAuthMiddleware, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const completedRows = userId
    ? db.all<{ stage_id: string }>('SELECT stage_id FROM survival_progress WHERE user_id = ?', userId)
    : [];
  const completedStageIds = completedRows.map((r) => r.stage_id);

  res.json({
    success: true,
    totalStages: JAPAN_SURVIVAL_STAGES.length,
    completedStageIds,
    stages: JAPAN_SURVIVAL_STAGES,
  });
});

router.post('/survival/:stageId/complete', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const stageId = String(req.params.stageId ?? '').trim();
    const stage = JAPAN_SURVIVAL_STAGES.find((s) => s.id === stageId);
    if (!stage) {
      throw new AppError(404, 'Chặng sinh tồn không tồn tại.', 'STAGE_NOT_FOUND');
    }

    const userId = req.user!.id;
    const result = db.transaction(() => {
      const existing = db.get<{ stage_id: string }>(
        'SELECT stage_id FROM survival_progress WHERE user_id = ? AND stage_id = ?',
        userId,
        stageId
      );

      let xpEarned = 0;
      let coinsEarned = 0;
      let alreadyCompleted = false;

      if (existing) {
        alreadyCompleted = true;
      } else {
        xpEarned = 20;
        coinsEarned = 10;
        db.run(
          `INSERT INTO survival_progress (user_id, stage_id, completed_at)
           VALUES (?, ?, datetime('now'))`,
          userId,
          stageId
        );
        db.run(
          `UPDATE user_profiles
           SET xp = xp + ?, coins = coins + ?, updated_at = datetime('now')
           WHERE user_id = ?`,
          xpEarned,
          coinsEarned,
          userId
        );
        db.run(
          `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
           VALUES (?, ?, 'xp', 'skill_practice', ?, ?, ?)`,
          crypto.randomUUID(),
          userId,
          stageId,
          xpEarned,
          `Hoàn thành chặng sinh tồn tại Nhật: ${stage.title}`
        );
        db.run(
          `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
           VALUES (?, ?, 'coins', 'skill_practice', ?, ?, ?)`,
          crypto.randomUUID(),
          userId,
          stageId,
          coinsEarned,
          `Thưởng Coin hoàn thành chặng sinh tồn: ${stage.title}`
        );
        StreakService.trackNonStreakDailyActivity(userId, { xp: xpEarned });
      }

      const completedStageIds = db
        .all<{ stage_id: string }>('SELECT stage_id FROM survival_progress WHERE user_id = ?', userId)
        .map((r) => r.stage_id);

      return { alreadyCompleted, xpEarned, coinsEarned, completedStageIds };
    });

    res.json({
      success: true,
      stageId,
      ...result,
    });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 6. JAPANESE RIREKISHO (履歴書) CV BUILDER & JAPANESE ERA CONVERTER
// =========================================================================
const resumeRowSchema = z.object({
  yearMonth: z.string().trim().max(30).default(''),
  detail: z.string().trim().max(240).default(''),
});

const resumeSaveSchema = z.object({
  fullNameKanji: z.string().trim().max(120).default(''),
  fullNameFurigana: z.string().trim().max(120).default(''),
  birthDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày sinh phải theo định dạng YYYY-MM-DD')
    .refine((val) => {
      const [y, m, d] = val.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      return dt.getUTCFullYear() === y && dt.getUTCMonth() + 1 === m && dt.getUTCDate() === d && y >= 1900 && y <= 2100;
    }, 'Ngày sinh không tồn tại trên lịch.')
    .default('2003-01-15'),
  gender: z.enum(['男', '女', 'その他']).default('男'),
  email: z.string().trim().max(160).default(''),
  phone: z.string().trim().max(40).default(''),
  address: z.string().trim().max(240).default(''),
  education: z.array(resumeRowSchema).max(15).default([]),
  licenses: z.array(resumeRowSchema).max(15).default([]),
  jikoPr: z.string().trim().max(2000).default(''),
  shiboDoki: z.string().trim().max(2000).default(''),
});

function parseJsonRows(raw: string | undefined | null): Array<{ yearMonth: string; detail: string }> {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((r) => r && typeof r === 'object')
      .map((r) => ({
        yearMonth: String((r as { yearMonth?: unknown }).yearMonth ?? ''),
        detail: String((r as { detail?: unknown }).detail ?? ''),
      }));
  } catch {
    return [];
  }
}

router.get('/resume', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const userRow = db.get<{ full_name: string; display_name: string; email: string }>(
    'SELECT full_name, display_name, email FROM users WHERE id = ?',
    userId
  );
  const existing = db.get<{
    full_name_kanji: string;
    full_name_furigana: string;
    birth_date: string;
    gender: string;
    email: string;
    phone: string;
    address: string;
    education_json: string;
    licenses_json: string;
    jiko_pr: string;
    shibo_doki: string;
    updated_at: string;
  }>('SELECT * FROM japanese_resumes WHERE user_id = ?', userId);

  const defaultEducation = [
    { yearMonth: '2021-09', detail: 'ハノイ工科大学（HUST）情報技術学部 入学' },
    { yearMonth: '2026-06', detail: 'ハノイ工科大学（HUST）卒業見込み' },
  ];
  const defaultLicenses = [
    { yearMonth: '2025-12', detail: '日本語能力試験（JLPT）N3 合格' },
    { yearMonth: '2026-03', detail: '基本情報技術者試験（FE）相当 合格' },
  ];

  const birthDate = existing?.birth_date || '2003-01-15';
  const resume = {
    fullNameKanji: existing?.full_name_kanji || userRow?.full_name || userRow?.display_name || 'グエン・ヴァン・アン',
    fullNameFurigana: existing?.full_name_furigana || 'グエン ヴァン アン',
    birthDate,
    gender: (existing?.gender as '男' | '女' | 'その他') || '男',
    email: existing?.email || userRow?.email || '',
    phone: existing?.phone || '0912-345-678',
    address: existing?.address || 'ハノイ市ハイバーチュン区ダイコーヴィエット通り1番',
    education: existing ? parseJsonRows(existing.education_json) : defaultEducation,
    licenses: existing ? parseJsonRows(existing.licenses_json) : defaultLicenses,
    jikoPr: existing?.jiko_pr || JIKO_PR_TEMPLATES[0].jikoPr,
    shiboDoki: existing?.shibo_doki || JIKO_PR_TEMPLATES[0].shiboDoki,
    updatedAt: existing?.updated_at || null,
  };

  const todayIso = new Date().toISOString().slice(0, 10);
  res.json({
    success: true,
    resume,
    birthEra: toJapaneseEra(birthDate),
    todayEra: toJapaneseEra(todayIso),
    templates: JIKO_PR_TEMPLATES,
  });
});

router.put('/resume', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const parsed = resumeSaveSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'Dữ liệu CV tiếng Nhật (履歴書) không hợp lệ.', 'INVALID_RESUME');
    }

    const userId = req.user!.id;
    const d = parsed.data;

    db.run(
      `INSERT INTO japanese_resumes (
         user_id, full_name_kanji, full_name_furigana, birth_date, gender,
         email, phone, address, education_json, licenses_json, jiko_pr, shibo_doki, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET
         full_name_kanji = excluded.full_name_kanji,
         full_name_furigana = excluded.full_name_furigana,
         birth_date = excluded.birth_date,
         gender = excluded.gender,
         email = excluded.email,
         phone = excluded.phone,
         address = excluded.address,
         education_json = excluded.education_json,
         licenses_json = excluded.licenses_json,
         jiko_pr = excluded.jiko_pr,
         shibo_doki = excluded.shibo_doki,
         updated_at = datetime('now')`,
      userId,
      d.fullNameKanji,
      d.fullNameFurigana,
      d.birthDate,
      d.gender,
      d.email,
      d.phone,
      d.address,
      JSON.stringify(d.education),
      JSON.stringify(d.licenses),
      d.jikoPr,
      d.shiboDoki
    );

    const birthEra = toJapaneseEra(d.birthDate);
    const todayEra = toJapaneseEra(new Date().toISOString().slice(0, 10));

    res.json({
      success: true,
      resume: { ...d, updatedAt: new Date().toISOString() },
      birthEra,
      todayEra,
    });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 7. PRINTABLE A4 GENKOUYOUSHI KANJI & GRAMMAR CHEAT-SHEET GENERATOR
// =========================================================================
router.get('/worksheets', optionalAuthMiddleware, (req: AuthRequest, res) => {
  const typeRaw = String(req.query.type ?? 'kanji').toLowerCase();
  const type: 'kanji' | 'grammar' | 'mistakes' =
    typeRaw === 'grammar' || typeRaw === 'mistakes' ? typeRaw : 'kanji';
  const levelRaw = String(req.query.level ?? 'N5').toUpperCase();
  const levelCode = ['N5', 'N4', 'N3', 'N2', 'N1'].includes(levelRaw) ? levelRaw : 'N5';
  const limitNum = Math.min(40, Math.max(5, Number(req.query.limit ?? 20) || 20));

  const levelRow = db.get<{ id: string; code: string; name: string }>(
    'SELECT id, code, name FROM jlpt_levels WHERE code = ?',
    levelCode
  );

  if (type === 'kanji') {
    const rows = levelRow
      ? db.all<{
          id: string;
          kanji: string;
          han_viet: string;
          onyomi: string;
          kunyomi: string;
          meaning_vi: string;
          radicals: string;
          stroke_count: number;
          example_japanese: string;
          example_vietnamese: string;
        }>(
          `SELECT id, kanji, han_viet, onyomi, kunyomi, meaning_vi, radicals, stroke_count, example_japanese, example_vietnamese
           FROM kanji_items WHERE level_id = ? ORDER BY id ASC LIMIT ?`,
          levelRow.id,
          limitNum
        )
      : [];

    res.json({
      success: true,
      type,
      levelCode,
      title: `Phiếu Tập Viết Kanji Ô Vuông (原稿用紙) — JLPT ${levelCode}`,
      total: rows.length,
      items: rows,
    });
    return;
  }

  if (type === 'grammar') {
    const rows = levelRow
      ? db.all<{
          id: string;
          pattern: string;
          meaning_vi: string;
          structure: string;
          vietnamese_explanation: string;
          examples_json: string;
          common_mistakes: string;
        }>(
          `SELECT id, pattern, meaning_vi, structure, vietnamese_explanation, examples_json, common_mistakes
           FROM grammar_points WHERE level_id = ? ORDER BY order_index ASC, id ASC LIMIT ?`,
          levelRow.id,
          limitNum
        )
      : [];

    const items = rows.map((r) => {
      let firstExample = { jp: '', vi: '' };
      try {
        const parsed = JSON.parse(r.examples_json);
        if (Array.isArray(parsed) && parsed.length > 0) {
          firstExample = {
            jp: String(parsed[0].japanese ?? parsed[0].jp ?? ''),
            vi: String(parsed[0].vietnamese ?? parsed[0].vi ?? ''),
          };
        }
      } catch {
        // ignore parse errors
      }
      return {
        id: r.id,
        pattern: r.pattern,
        meaning_vi: r.meaning_vi,
        structure: r.structure,
        vietnamese_explanation: r.vietnamese_explanation,
        common_mistakes: r.common_mistakes,
        exampleJp: firstExample.jp,
        exampleVi: firstExample.vi,
      };
    });

    res.json({
      success: true,
      type,
      levelCode,
      title: `Tờ Tóm Tắt Ngữ Pháp 1 Trang (Cheat-Sheet) — JLPT ${levelCode}`,
      total: items.length,
      items,
    });
    return;
  }

  // Mistakes review worksheet
  const userId = req.user?.id;
  if (!userId) {
    res.json({
      success: true,
      type: 'mistakes',
      levelCode,
      title: 'Phiếu Ôn Tập Sổ Tay Lỗi Sai Cá Nhân',
      requiresAuth: true,
      total: 0,
      items: [],
    });
    return;
  }

  const mistakes = db.all<{
    id: string;
    item_type: string;
    prompt: string;
    expected_answer: string;
    user_answer: string;
    explanation_vi: string;
    level_code: string;
    wrong_count: number;
  }>(
    `SELECT id, item_type, prompt, expected_answer, user_answer, explanation_vi, level_code, wrong_count
     FROM user_mistakes
     WHERE user_id = ?
     ORDER BY wrong_count DESC, due_date ASC
     LIMIT ?`,
    userId,
    limitNum
  );

  res.json({
    success: true,
    type: 'mistakes',
    levelCode,
    title: 'Phiếu Ôn Tập Sổ Tay Lỗi Sai Cá Nhân — HUST Nihongo',
    requiresAuth: false,
    total: mistakes.length,
    items: mistakes,
  });
});

// =========================================================================
// 8. HUST SAKURA GARDEN & COIN SHOP (/api/v1/v3/garden)
// =========================================================================
function computeTreeStage(streakDays: number) {
  if (streakDays >= 100) {
    return {
      stage: 4,
      title: 'Rừng Anh Đào Nở Rộ Vĩnh Cửu (満開)',
      descriptionVi: '100+ ngày kỷ luật thép! Cây Sakura Bách Khoa bừng nở rực rỡ suốt bốn mùa.',
      bloomPercent: 100,
      nextStageDays: 365,
    };
  }
  if (streakDays >= 30) {
    return {
      stage: 3,
      title: 'Anh Đào Chớm Nở Rực Rỡ (七分咲き)',
      descriptionVi: '30+ ngày liên tiếp! Những cánh hoa anh đào đầu tiên đã phủ hồng tán cây.',
      bloomPercent: 75,
      nextStageDays: 100,
    };
  }
  if (streakDays >= 7) {
    return {
      stage: 2,
      title: 'Cây Anh Đào Kết Nụ Hồng (つぼみ)',
      descriptionVi: '7+ ngày kiên trì! Cành cây đã cứng cáp và kết đầy nụ hoa sẵn sàng bung nở.',
      bloomPercent: 45,
      nextStageDays: 30,
    };
  }
  if (streakDays >= 1) {
    return {
      stage: 1,
      title: 'Chồi Non Bách Khoa (若葉)',
      descriptionVi: 'Hành trình đã bắt đầu! Duy trì Streak đạt 7 ngày để cây kết nụ hoa anh đào.',
      bloomPercent: 20,
      nextStageDays: 7,
    };
  }
  return {
    stage: 0,
    title: 'Hạt Mầm Anh Đào (種)',
    descriptionVi: 'Hoàn thành 1 bài học hôm nay để tưới nước cho hạt mầm Sakura nảy lộc!',
    bloomPercent: 5,
    nextStageDays: 1,
  };
}

router.get('/garden', optionalAuthMiddleware, (req: AuthRequest, res) => {
  const userId = req.user?.id;
  if (!userId) {
    res.json({
      success: true,
      authenticated: false,
      catalog: SAKURA_GARDEN_CATALOG,
      unlockedCodes: [] as string[],
      coins: 0,
      xp: 0,
      totalStudyMinutes: 0,
      currentStreak: 0,
      longestStreak: 0,
      treeStage: computeTreeStage(0),
    });
    return;
  }

  const profile = db.get<{ coins: number; xp: number; total_study_minutes: number }>(
    'SELECT coins, xp, total_study_minutes FROM user_profiles WHERE user_id = ?',
    userId
  );
  const streakStatus = StreakService.getStreakStatus(userId);
  const unlockedCodes = db
    .all<{ item_code: string }>('SELECT item_code FROM sakura_garden_items WHERE user_id = ?', userId)
    .map((r) => r.item_code);

  res.json({
    success: true,
    authenticated: true,
    catalog: SAKURA_GARDEN_CATALOG,
    unlockedCodes,
    coins: profile?.coins ?? 0,
    xp: profile?.xp ?? 0,
    totalStudyMinutes: profile?.total_study_minutes ?? 0,
    currentStreak: streakStatus.currentStreak,
    longestStreak: streakStatus.longestStreak,
    treeStage: computeTreeStage(streakStatus.currentStreak),
  });
});

const buyGardenSchema = z.object({
  itemCode: z.string().trim().min(2).max(60),
});

router.post('/garden/buy', authMiddleware, (req: AuthRequest, res, next) => {
  try {
    const parsed = buyGardenSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'Mã vật phẩm không hợp lệ.', 'INVALID_ITEM');
    }

    const item = SAKURA_GARDEN_CATALOG.find((i) => i.code === parsed.data.itemCode);
    if (!item) {
      throw new AppError(404, 'Vật phẩm Vườn Sakura không tồn tại.', 'ITEM_NOT_FOUND');
    }

    const userId = req.user!.id;
    const txResult = db.transaction(() => {
      const owned = db.get<{ item_code: string }>(
        'SELECT item_code FROM sakura_garden_items WHERE user_id = ? AND item_code = ?',
        userId,
        item.code
      );
      if (owned) {
        throw new AppError(409, 'Bạn đã sở hữu vật phẩm này trong Vườn Sakura rồi.', 'ALREADY_OWNED');
      }

      const prof = db.get<{ coins: number }>(
        'SELECT coins FROM user_profiles WHERE user_id = ?',
        userId
      );
      const currentCoins = prof?.coins ?? 0;
      if (currentCoins < item.costCoins) {
        throw new AppError(
          400,
          `Bạn cần ${item.costCoins} Coin để mở khóa "${item.name}" (hiện có ${currentCoins} Coin).`,
          'INSUFFICIENT_COINS'
        );
      }

      const coinsRemaining = currentCoins - item.costCoins;
      db.run(
        `UPDATE user_profiles SET coins = ?, updated_at = datetime('now') WHERE user_id = ?`,
        coinsRemaining,
        userId
      );
      db.run(
        `INSERT INTO sakura_garden_items (user_id, item_code, unlocked_at)
         VALUES (?, ?, datetime('now'))`,
        userId,
        item.code
      );
      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'coins', 'skill_practice', ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        `garden:${item.code}`,
        -item.costCoins,
        `Mở khóa vật phẩm Vườn Sakura: ${item.name}`
      );

      const unlockedCodes = db
        .all<{ item_code: string }>('SELECT item_code FROM sakura_garden_items WHERE user_id = ?', userId)
        .map((r) => r.item_code);

      return { coinsRemaining, unlockedCodes };
    });

    res.json({
      success: true,
      item,
      ...txResult,
    });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// 9. JAPANESE FOCUS POMODORO SESSION PERSISTENCE (/api/v1/v3/pomodoro/complete)
// =========================================================================
const pomodoroCompleteSchema = z.object({
  minutes: z.number().int().min(1).max(120),
  modeLabel: z.string().trim().max(80).default('Pomodoro 25/5'),
  soundscape: z.string().trim().max(40).default('rain'),
  idempotencyKey: z.string().trim().max(120).optional(),
});

router.post('/pomodoro/complete', authMiddleware, pomodoroRateLimit, (req: AuthRequest, res, next) => {
  try {
    const parsed = pomodoroCompleteSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'Thời lượng Pomodoro không hợp lệ (1–120 phút).', 'INVALID_POMODORO');
    }

    const userId = req.user!.id;
    const { minutes, modeLabel, idempotencyKey } = parsed.data;
    const xpEarned = Math.min(40, Math.max(5, Math.round(minutes * 0.8)));
    const coinsEarned = minutes >= 25 ? 5 : 2;

    const result = db.transaction(() => {
      if (idempotencyKey) {
        const dup = db.get<{ id: string; local_date: string }>(
          'SELECT id, local_date FROM study_sessions WHERE user_id = ? AND idempotency_key = ? LIMIT 1',
          userId,
          idempotencyKey
        );
        if (dup) {
          const profNow = db.get<{ total_study_minutes: number; xp: number; coins: number }>(
            'SELECT total_study_minutes, xp, coins FROM user_profiles WHERE user_id = ?',
            userId
          );
          return {
            idempotent: true,
            sessionId: dup.id,
            localDate: dup.local_date,
            totalStudyMinutes: profNow?.total_study_minutes ?? 0,
            totalXp: profNow?.xp ?? 0,
            totalCoins: profNow?.coins ?? 0,
          };
        }
      }

      const prof = db.get<{ current_level: string; total_study_minutes: number }>(
        'SELECT current_level, total_study_minutes FROM user_profiles WHERE user_id = ?',
        userId
      );
      const levelCode = prof?.current_level || 'N5';

      // Track daily minutes/XP WITHOUT falsely triggering Daily Streak!
      const localDate = StreakService.trackNonStreakDailyActivity(userId, {
        xp: xpEarned,
        minutes,
      });

      const sessionId = crypto.randomUUID();
      db.run(
        `INSERT INTO study_sessions (
           id, user_id, activity_type, reference_id, title, level_code,
           score, xp_earned, coins_earned, duration_seconds, local_date, idempotency_key
         ) VALUES (?, ?, 'skill', ?, ?, ?, 100, ?, ?, ?, ?, ?)`,
        sessionId,
        userId,
        `pomodoro:${modeLabel}`,
        `Tập trung Pomodoro Nhật ngữ (${minutes} phút)`,
        levelCode,
        xpEarned,
        coinsEarned,
        minutes * 60,
        localDate,
        idempotencyKey || null
      );

      db.run(
        `UPDATE user_profiles
         SET total_study_minutes = total_study_minutes + ?,
             xp = xp + ?,
             coins = coins + ?,
             updated_at = datetime('now')
         WHERE user_id = ?`,
        minutes,
        xpEarned,
        coinsEarned,
        userId
      );

      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'xp', 'skill_practice', ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        sessionId,
        xpEarned,
        `Hoàn thành phiên tập trung ${modeLabel} (${minutes} phút)`
      );
      db.run(
        `INSERT INTO reward_transactions (id, user_id, reward_type, reward_source, source_id, amount, description)
         VALUES (?, ?, 'coins', 'skill_practice', ?, ?, ?)`,
        crypto.randomUUID(),
        userId,
        sessionId,
        coinsEarned,
        `Thưởng Coin tập trung ${modeLabel}`
      );

      const updatedProf = db.get<{ total_study_minutes: number; xp: number; coins: number }>(
        'SELECT total_study_minutes, xp, coins FROM user_profiles WHERE user_id = ?',
        userId
      );

      return {
        sessionId,
        localDate,
        totalStudyMinutes: updatedProf?.total_study_minutes ?? (prof?.total_study_minutes ?? 0) + minutes,
        totalXp: updatedProf?.xp ?? xpEarned,
        totalCoins: updatedProf?.coins ?? coinsEarned,
      };
    });

    res.json({
      success: true,
      minutesLogged: minutes,
      xpEarned,
      coinsEarned,
      ...result,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
