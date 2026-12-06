import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { db } from '../db/database.ts';
import { getLocalDateParts } from './streakService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface SpeakingDiffSegment {
  text: string;
  expected?: string;
  status: 'match' | 'wrong' | 'missing' | 'extra';
}

export type SpeakingErrorType =
  | 'particle'
  | 'sokuon'
  | 'long_vowel'
  | 'politeness'
  | 'missing_word'
  | 'wrong_word'
  | 'extra_word';

export interface SpeakingErrorItem {
  type: SpeakingErrorType;
  severity: 'high' | 'medium' | 'low';
  found: string;
  expected: string;
  titleVi: string;
  tipVi: string;
}

export interface SpeakingEvaluationResult {
  overallScore: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  breakdown: {
    contentAccuracy: number;
    particleAccuracy: number;
    rhythmAccuracy: number;
  };
  targetJp: string;
  targetReading: string;
  spokenText: string;
  normalizedSpoken: string;
  normalizedTarget: string;
  diffSegments: SpeakingDiffSegment[];
  errors: SpeakingErrorItem[];
  correctedJp: string;
  correctedReading: string;
  summaryVi: string;
  aiCoachingVi: string;
  aiEngine: 'linguistic_engine' | 'linguistic_engine+gemini';
  xpAwarded: number;
}

export interface KaiwaOption {
  jp: string;
  reading: string;
  vi: string;
  correct: boolean;
  feedbackVi: string;
}

export interface KaiwaTurn {
  speaker: 'partner' | 'user';
  speakerName: string;
  jp: string;
  reading: string;
  vi: string;
  options?: KaiwaOption[];
}

export interface KaiwaScenario {
  id: string;
  level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  title: string;
  titleJa: string;
  sceneVi: string;
  roleVi: string;
  partnerName: string;
  turns: KaiwaTurn[];
}

export interface RoleplayReplyResult {
  score: number;
  isNatural: boolean;
  errors: SpeakingErrorItem[];
  diffSegments: SpeakingDiffSegment[];
  correctedJp: string;
  correctedReading: string;
  correctedVi: string;
  coachingVi: string;
  partnerReply: {
    speakerName: string;
    jp: string;
    reading: string;
    vi: string;
  } | null;
  nextTurnIndex: number;
  isScenarioComplete: boolean;
  aiEngine: 'linguistic_engine' | 'linguistic_engine+gemini';
  xpAwarded: number;
}

// =========================================================================
// KANJI -> HIRAGANA NORMALIZER (BACKED BY OUR 5,607-WORD SQLITE LEXICON)
// =========================================================================
let cachedLexicon: Array<[string, string]> | null = null;
let cachedKaiwaScenarios: KaiwaScenario[] | null = null;

const CORE_KANJI_READINGS: Array<[string, string]> = [
  ['おはようございます', 'おはようございます'],
  ['ありがとうございます', 'ありがとうございます'],
  ['よろしくおねがいします', 'よろしくおねがいします'],
  ['よろしくお願いします', 'よろしくおねがいします'],
  ['申し上げます', 'もうしあげます'],
  ['申し訳ございません', 'もうしわけございません'],
  ['承知いたしました', 'しょうちいたしました'],
  ['お世話になっております', 'おせわになっております'],
  ['ハノイ工科大学', 'はのいこうかだいがく'],
  ['工科大学', 'こうかだいがく'],
  ['日本語', 'にほんご'],
  ['図書館', 'としょかん'],
  ['大学生', 'だいがくせい'],
  ['留学生', 'りゅうがくせい'],
  ['新幹線', 'しんかんせん'],
  ['郵便局', 'ゆうびんきょく'],
  ['冷蔵庫', 'れいぞうこ'],
  ['携帯電話', 'けいたいでんわ'],
  ['勉強', 'べんきょう'],
  ['大学', 'だいがく'],
  ['学生', 'がくせい'],
  ['先生', 'せんせい'],
  ['友達', 'ともだち'],
  ['会社', 'かいしゃ'],
  ['仕事', 'しごと'],
  ['時間', 'じかん'],
  ['今日', 'きょう'],
  ['明日', 'あした'],
  ['昨日', 'きのう'],
  ['毎日', 'まいにち'],
  ['毎週', 'まいしゅう'],
  ['今年', 'ことし'],
  ['来年', 'らいねん'],
  ['去年', 'きょねん'],
  ['日本', 'にほん'],
  ['東京', 'とうきょう'],
  ['電車', 'でんしゃ'],
  ['電話', 'でんわ'],
  ['映画', 'えいが'],
  ['音楽', 'おんがく'],
  ['料理', 'りょうり'],
  ['旅行', 'りょこう'],
  ['写真', 'しゃしん'],
  ['天気', 'てんき'],
  ['元気', 'げんき'],
  ['便利', 'べんり'],
  ['親切', 'しんせつ'],
  ['有名', 'ゆうめい'],
  ['大切', 'たいせつ'],
  ['大丈夫', 'だいじょうぶ'],
  ['練習', 'れんしゅう'],
  ['準備', 'じゅんび'],
  ['予約', 'よやく'],
  ['確認', 'かくにん'],
  ['相談', 'そうだん'],
  ['報告', 'ほうこく'],
  ['連絡', 'れんらく'],
  ['説明', 'せつめい'],
  ['質問', 'しつもん'],
  ['会議', 'かいぎ'],
  ['資料', 'しりょう'],
  ['予定', 'よてい'],
  ['経験', 'けいけん'],
  ['研究', 'けんきゅう'],
  ['問題', 'もんだい'],
  ['解決', 'かいけつ'],
  ['開発', 'かいはつ'],
  ['田中', 'たなか'],
  ['佐藤', 'さとう'],
  ['山田', 'やまだ'],
  ['鈴木', 'すずき'],
  ['高橋', 'たかはし'],
  ['私', 'わたし'],
  ['僕', 'ぼく'],
  ['彼', 'かれ'],
  ['彼女', 'かのじょ'],
  ['人', 'ひと'],
  ['本', 'ほん'],
  ['水', 'みず'],
  ['山', 'やま'],
  ['川', 'かわ'],
  ['車', 'くるま'],
  ['駅', 'えき'],
  ['店', 'みせ'],
  ['家', 'いえ'],
  ['今', 'いま'],
  ['何', 'なに'],
  ['行きます', 'いきます'],
  ['来ます', 'きます'],
  ['帰ります', 'かえります'],
  ['食べます', 'たべます'],
  ['飲みます', 'のみます'],
  ['見ます', 'みます'],
  ['聞きます', 'ききます'],
  ['読みます', 'よみます'],
  ['書きます', 'かきます'],
  ['話します', 'はなします'],
  ['買います', 'かいます'],
  ['作ります', 'つくります'],
  ['使います', 'つかいます'],
  ['思います', 'おもいます'],
  ['分かります', 'わかります'],
  ['知っています', 'しっています'],
  ['お願いします', 'おねがいします'],
  ['すみません', 'すみません'],
];

function getKanjiLexicon(): Array<[string, string]> {
  if (cachedLexicon) return cachedLexicon;
  const map = new Map<string, string>();
  for (const [k, r] of CORE_KANJI_READINGS) {
    map.set(k, r);
  }
  try {
    const rows = db.all<{ kanji: string; hiragana: string }>(
      `SELECT kanji, hiragana FROM vocabulary_items WHERE kanji != '' AND hiragana != '' AND kanji != hiragana`
    );
    for (const row of rows) {
      const k = row.kanji.trim();
      const h = kataToHira(row.hiragana.trim());
      // Only map Kanji-containing words of length >= 2 (avoid single-char ambiguity unless core)
      if (k.length >= 2 && /[\u4E00-\u9FFF]/.test(k) && !map.has(k)) {
        map.set(k, h);
      }
    }
  } catch {
    // DB not ready yet
  }
  // Sort longest Kanji phrase first for greedy matching
  cachedLexicon = Array.from(map.entries()).sort((a, b) => b[0].length - a[0].length);
  return cachedLexicon;
}

export function getKaiwaScenarios(level?: string): KaiwaScenario[] {
  if (!cachedKaiwaScenarios) {
    const p = path.resolve(__dirname, '..', 'db', 'curriculum', 'kaiwaRoleplayCatalog.json');
    if (fs.existsSync(p)) {
      cachedKaiwaScenarios = JSON.parse(fs.readFileSync(p, 'utf8')) as KaiwaScenario[];
    } else {
      cachedKaiwaScenarios = [];
    }
  }
  if (level && level !== 'ALL') {
    return cachedKaiwaScenarios.filter((s) => s.level === level.toUpperCase());
  }
  return cachedKaiwaScenarios;
}

function kataToHira(input: string): string {
  return input.replace(/[\u30A1-\u30F6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function stripPunctuation(input: string): string {
  return input
    .normalize('NFKC')
    .replace(/[\s\u3000。、.,!！?？「」『』（）()・\-~〜～"'：:；;…]/g, '')
    .trim();
}

function toNormalizedKana(input: string, extraPairs: Array<[string, string]> = []): string {
  let s = stripPunctuation(input);
  s = kataToHira(s);
  // Apply sentence-specific pairs first if any
  for (const [k, r] of extraPairs) {
    if (k && r && s.includes(k)) {
      s = s.split(k).join(kataToHira(r));
    }
  }
  if (/[\u4E00-\u9FFF]/.test(s)) {
    const lex = getKanjiLexicon();
    for (const [k, r] of lex) {
      if (s.includes(k)) {
        s = s.split(k).join(r);
        if (!/[\u4E00-\u9FFF]/.test(s)) break;
      }
    }
  }
  return s;
}

// =========================================================================
// DYNAMIC PROGRAMMING CHARACTER ALIGNMENT (LEVENSHTEIN TRACEBACK)
// =========================================================================
interface AlignOp {
  op: 'match' | 'sub' | 'del' | 'ins';
  targetChar: string;
  spokenChar: string;
}

function alignStrings(target: string, spoken: string): { distance: number; ops: AlignOp[] } {
  const m = target.length;
  const n = spoken.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = target[i - 1] === spoken[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }

  const ops: AlignOp[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && target[i - 1] === spoken[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
      ops.push({ op: 'match', targetChar: target[i - 1], spokenChar: spoken[j - 1] });
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      ops.push({ op: 'sub', targetChar: target[i - 1], spokenChar: spoken[j - 1] });
      i--;
      j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      ops.push({ op: 'del', targetChar: target[i - 1], spokenChar: '' });
      i--;
    } else {
      ops.push({ op: 'ins', targetChar: '', spokenChar: spoken[j - 1] });
      j--;
    }
  }
  ops.reverse();
  return { distance: dp[m][n], ops };
}

function buildDiffSegments(ops: AlignOp[]): SpeakingDiffSegment[] {
  const segments: SpeakingDiffSegment[] = [];
  for (const step of ops) {
    const status: SpeakingDiffSegment['status'] =
      step.op === 'match'
        ? 'match'
        : step.op === 'sub'
          ? 'wrong'
          : step.op === 'del'
            ? 'missing'
            : 'extra';
    const text = status === 'missing' ? step.targetChar : step.spokenChar;
    const expected = status === 'wrong' || status === 'missing' ? step.targetChar : undefined;

    const prev = segments[segments.length - 1];
    if (prev && prev.status === status) {
      prev.text += text;
      if (expected) prev.expected = (prev.expected || '') + expected;
    } else {
      segments.push({ text, ...(expected ? { expected } : {}), status });
    }
  }
  return segments;
}

// =========================================================================
// JAPANESE LINGUISTIC ERROR DETECTOR (PARTICLES, SOKUON, LONG VOWEL, POLITENESS)
// =========================================================================
const PARTICLE_SET = new Set(['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'よ', 'ね', 'か']);

const PARTICLE_TIPS: Record<string, string> = {
  は: 'Trợ từ 「は」 (đọc là wa) đánh dấu chủ đề chính của câu.',
  が: 'Trợ từ 「が」 nhấn mạnh chủ ngữ cụ thể, sự tồn tại hoặc đi với thích/ghét/khả năng.',
  を: 'Trợ từ 「を」 (đọc là o) đánh dấu tân ngữ chịu tác động trực tiếp của tha động từ.',
  に: 'Trợ từ 「に」 chỉ điểm đến, thời điểm cụ thể, vị trí tồn tại (います/あります) hoặc đối tượng tiếp nhận.',
  で: 'Trợ từ 「で」 chỉ ĐỊA ĐIỂM diễn ra hành động (ví dụ: 図書館で勉強します) hoặc phương tiện/công cụ.',
  へ: 'Trợ từ 「へ」 (đọc là e) chỉ phương hướng di chuyển (行きます・来ます・帰ります).',
  と: 'Trợ từ 「と」 dùng để liệt kê toàn bộ ("và") hoặc chỉ người cùng thực hiện hành động ("cùng với").',
  も: 'Trợ từ 「も」 mang nghĩa "cũng", thay thế trực tiếp cho は・が・を.',
  の: 'Trợ từ 「の」 nối hai danh từ (sở hữu, thuộc tính, xuất xứ).',
  か: 'Trợ từ 「か」 đặt cuối câu để tạo câu nghi vấn (lên giọng nhẹ ở cuối).',
  ね: 'Trợ từ 「ね」 cuối câu thể hiện sự đồng cảm hoặc xác nhận nhẹ nhàng.',
  よ: 'Trợ từ 「よ」 cuối câu nhấn mạnh thông tin mới cung cấp cho người nghe.',
};

const LONG_VOWEL_CHARS = new Set(['あ', 'い', 'う', 'え', 'お', 'ー']);

function isLikelyLongVowelContinuation(prevChar: string, vowelChar: string): boolean {
  if (vowelChar === 'ー') return true;
  if (!LONG_VOWEL_CHARS.has(vowelChar) || !prevChar) return false;
  // Standard Japanese hiragana row -> long vowel elongation pairings
  const oRow = 'おこそとのほもよろをごぞどのぼぽょ';
  const uRow = 'うくすつぬふむゆるぐずづぶぷゅ';
  const eRow = 'えけせてねへめれげぜでべぺ';
  const iRow = 'いきしちにひみりぎじぢびぴ';
  const aRow = 'あかさたなはまやらわがざだばぱゃ';
  if ((vowelChar === 'う' || vowelChar === 'お') && oRow.includes(prevChar)) return true;
  if (vowelChar === 'う' && uRow.includes(prevChar)) return true;
  if ((vowelChar === 'い' || vowelChar === 'え') && eRow.includes(prevChar)) return true;
  if (vowelChar === 'い' && iRow.includes(prevChar)) return true;
  if (vowelChar === 'あ' && aRow.includes(prevChar)) return true;
  return false;
}

function detectErrorsFromAlignment(
  ops: AlignOp[],
  targetStr: string,
  spokenStr: string
): { errors: SpeakingErrorItem[]; particleAccuracy: number; rhythmAccuracy: number } {
  const errors: SpeakingErrorItem[] = [];
  const seenKeys = new Set<string>();

  const pushError = (err: SpeakingErrorItem) => {
    const key = `${err.type}|${err.found}|${err.expected}`;
    if (seenKeys.has(key) || errors.length >= 6) return;
    seenKeys.add(key);
    errors.push(err);
  };

  let targetParticles = 0;
  let particleErrors = 0;
  let targetRhythmMarks = 0;
  let rhythmErrors = 0;

  // Count target particles & rhythm features for honest denominator
  for (let idx = 0; idx < targetStr.length; idx++) {
    const ch = targetStr[idx];
    if (PARTICLE_SET.has(ch) && idx > 0) targetParticles++;
    if (ch === 'っ' || (idx > 0 && isLikelyLongVowelContinuation(targetStr[idx - 1], ch))) {
      targetRhythmMarks++;
    }
  }

  // Scan alignment operations
  for (let i = 0; i < ops.length; i++) {
    const cur = ops[i];
    if (cur.op === 'match') continue;

    // 1. Sokuon (っ) omission or unwanted insertion
    if (cur.op === 'del' && cur.targetChar === 'っ') {
      rhythmErrors++;
      const ctx = ops
        .slice(Math.max(0, i - 1), Math.min(ops.length, i + 3))
        .map((x) => x.targetChar)
        .join('');
      pushError({
        type: 'sokuon',
        severity: 'high',
        found: ctx.replace('っ', ''),
        expected: ctx,
        titleVi: 'Thiếu âm ngắt (促音 「っ」)',
        tipVi: `Bạn đang đọc lướt qua âm ngắt 「っ」 trong 「${ctx}」. Hãy dừng khựng hơi đúng 1 nhịp (1 mora) trước phụ âm tiếp theo để không làm sai nghĩa từ.`,
      });
      continue;
    }
    if (cur.op === 'ins' && cur.spokenChar === 'っ') {
      rhythmErrors++;
      pushError({
        type: 'sokuon',
        severity: 'medium',
        found: 'っ',
        expected: '(không có âm ngắt)',
        titleVi: 'Thừa âm ngắt (「っ」)',
        tipVi: 'Phát âm có thêm nhịp ngắt 「っ」 không có trong câu chuẩn. Hãy đọc nối âm mượt mà hơn.',
      });
      continue;
    }

    // 2. Long vowel (長音) omission or insertion
    const prevTarget = i > 0 ? ops[i - 1].targetChar : '';
    if (cur.op === 'del' && isLikelyLongVowelContinuation(prevTarget, cur.targetChar)) {
      rhythmErrors++;
      const ctx = ops
        .slice(Math.max(0, i - 2), Math.min(ops.length, i + 2))
        .map((x) => x.targetChar)
        .join('');
      pushError({
        type: 'long_vowel',
        severity: 'high',
        found: ctx.replace(cur.targetChar, ''),
        expected: ctx,
        titleVi: `Thiếu trường âm (長音 「${prevTarget}${cur.targetChar}」)`,
        tipVi: `Chú ý kéo dài nguyên âm đủ 2 nhịp ở cụm 「${prevTarget}${cur.targetChar}」 trong 「${ctx}」. Người Việt hay rút ngắn trường âm làm đổi nghĩa từ tiếng Nhật.`,
      });
      continue;
    }

    // 3. Particle substitution / omission (high priority for Vietnamese learners!)
    if (
      cur.op === 'sub' &&
      PARTICLE_SET.has(cur.targetChar) &&
      PARTICLE_SET.has(cur.spokenChar) &&
      i > 0
    ) {
      particleErrors++;
      const tip = PARTICLE_TIPS[cur.targetChar] || `Cần dùng trợ từ 「${cur.targetChar}」 thay cho 「${cur.spokenChar}」.`;
      pushError({
        type: 'particle',
        severity: 'high',
        found: cur.spokenChar,
        expected: cur.targetChar,
        titleVi: `Nhầm trợ từ 「${cur.spokenChar}」 → 「${cur.targetChar}」`,
        tipVi: `Bạn nói 「${cur.spokenChar}」 nhưng câu đúng dùng 「${cur.targetChar}」. ${tip}`,
      });
      continue;
    }

    if (cur.op === 'del' && PARTICLE_SET.has(cur.targetChar) && i > 0 && ops[i - 1]?.op === 'match') {
      particleErrors++;
      const tip = PARTICLE_TIPS[cur.targetChar] || '';
      pushError({
        type: 'particle',
        severity: 'high',
        found: '(thiếu)',
        expected: cur.targetChar,
        titleVi: `Bỏ sót trợ từ 「${cur.targetChar}」`,
        tipVi: `Bạn đã nuốt mất trợ từ 「${cur.targetChar}」. ${tip}`,
      });
      continue;
    }
  }

  // 4. Politeness / Sentence ending check (です/ます/ございます vs casual)
  const politeEndings = ['ます', 'ました', 'ません', 'です', 'でした', 'でしょうか', 'ございます', 'ください', 'ましょう'];
  const targetIsPolite = politeEndings.some((e) => targetStr.endsWith(e) || targetStr.endsWith(`${e}か`) || targetStr.endsWith(`${e}ね`) || targetStr.endsWith(`${e}よ`));
  const spokenIsPolite = politeEndings.some((e) => spokenStr.endsWith(e) || spokenStr.endsWith(`${e}か`) || spokenStr.endsWith(`${e}ね`) || spokenStr.endsWith(`${e}よ`));
  if (targetIsPolite && !spokenIsPolite && spokenStr.length >= 4) {
    const matchedEnd = politeEndings.find((e) => targetStr.includes(e)) || 'です・ます';
    pushError({
      type: 'politeness',
      severity: 'medium',
      found: spokenStr.slice(-4),
      expected: targetStr.slice(-5),
      titleVi: 'Sai đuôi thể lịch sự (丁寧体)',
      tipVi: `Câu mẫu sử dụng thể lịch sự (kết thúc bằng 「${matchedEnd}」), nhưng câu bạn nói đang thiếu hoặc chưa chia đuôi lịch sự chuẩn xác.`,
    });
  }

  // 5. Group remaining contiguous wrong / missing / extra chunks into clear word-level feedback
  const segs = buildDiffSegments(ops);
  for (const seg of segs) {
    if (seg.status === 'wrong' && seg.text.length >= 1) {
      // Skip if already logged as a single-char particle error
      if (seg.text.length === 1 && seg.expected && PARTICLE_SET.has(seg.expected)) continue;
      pushError({
        type: 'wrong_word',
        severity: seg.text.length >= 2 ? 'high' : 'medium',
        found: seg.text,
        expected: seg.expected || '',
        titleVi: `Phát âm / dùng từ chưa khớp: 「${seg.text}」 → 「${seg.expected}」`,
        tipVi: `Hệ thống nghe thành 「${seg.text}」, trong khi cụm chuẩn là 「${seg.expected}」. Hãy nghe lại audio mẫu tốc độ chậm (0.75x) và đọc tách rõ từng âm tiết.`,
      });
    } else if (seg.status === 'missing' && seg.text.length >= 2) {
      pushError({
        type: 'missing_word',
        severity: 'high',
        found: '(bỏ sót)',
        expected: seg.text,
        titleVi: `Thiếu cụm từ 「${seg.text}」`,
        tipVi: `Bạn đang bỏ sót đoạn 「${seg.text}」 so với câu chuẩn. Thử đọc chậm lại để không nuốt âm giữa câu nhé.`,
      });
    } else if (seg.status === 'extra' && seg.text.length >= 2) {
      pushError({
        type: 'extra_word',
        severity: 'low',
        found: seg.text,
        expected: '(lược bỏ)',
        titleVi: `Dư cụm âm 「${seg.text}」`,
        tipVi: `Có thêm đoạn 「${seg.text}」 không nằm trong câu mẫu. Giữ câu gọn và bám sát nhịp chuẩn nhé.`,
      });
    }
  }

  const particleAccuracy =
    targetParticles === 0
      ? 100
      : Math.max(0, Math.round(((targetParticles - Math.min(targetParticles, particleErrors)) / targetParticles) * 100));

  const rhythmAccuracy =
    targetRhythmMarks === 0
      ? rhythmErrors === 0
        ? 100
        : Math.max(60, 100 - rhythmErrors * 20)
      : Math.max(0, Math.round(((targetRhythmMarks - Math.min(targetRhythmMarks, rhythmErrors)) / targetRhythmMarks) * 100));

  return { errors, particleAccuracy, rhythmAccuracy };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

export class SpeakingCoachService {
  /**
   * Evaluate spoken Japanese against a target sentence (Shadowing / Dialogue line practice).
   * 100% deterministic alignment & Japanese error detection + optional Gemini AI coaching.
   */
  public static async evaluateSpeaking(input: {
    userId?: string;
    targetJp: string;
    targetReading?: string;
    spokenText: string;
    level?: string;
    context?: string;
  }): Promise<SpeakingEvaluationResult> {
    const level = input.level || 'N5';
    const targetJp = input.targetJp.trim();
    const targetReading = (input.targetReading || '').trim();
    const spokenText = input.spokenText.trim();

    // Normalize both direct Japanese (with Kanji->Kana dictionary) and explicit targetReading
    const normSpoken = toNormalizedKana(spokenText);
    const normTargetFromJp = toNormalizedKana(targetJp);
    const normTargetFromReading = targetReading ? toNormalizedKana(targetReading) : '';

    // Pick whichever normalized target representation gives the fair/tighter alignment (prevents Kanji-vs-Kana false errors!)
    const candidateA = alignStrings(normTargetFromJp, normSpoken);
    const candidateB = normTargetFromReading ? alignStrings(normTargetFromReading, normSpoken) : null;

    const useReading = Boolean(candidateB && candidateB.distance <= candidateA.distance);
    const chosenTarget = useReading ? normTargetFromReading : normTargetFromJp;
    const chosenAlign = useReading && candidateB ? candidateB : candidateA;

    const maxLen = Math.max(1, chosenTarget.length, normSpoken.length);
    const contentAccuracy = Math.max(0, Math.min(100, Math.round((1 - chosenAlign.distance / maxLen) * 100)));

    const { errors, particleAccuracy, rhythmAccuracy } = detectErrorsFromAlignment(
      chosenAlign.ops,
      chosenTarget,
      normSpoken
    );
    const diffSegments = buildDiffSegments(chosenAlign.ops);

    const overallScore =
      normSpoken.length === 0
        ? 0
        : Math.max(
            0,
            Math.min(100, Math.round(contentAccuracy * 0.65 + particleAccuracy * 0.2 + rhythmAccuracy * 0.15))
          );

    const grade: SpeakingEvaluationResult['grade'] =
      overallScore >= 95
        ? 'S'
        : overallScore >= 85
          ? 'A'
          : overallScore >= 70
            ? 'B'
            : overallScore >= 50
              ? 'C'
              : 'D';

    let summaryVi = '';
    if (overallScore >= 95 && errors.length === 0) {
      summaryVi = 'Xuất sắc! Phát âm, trợ từ và nhịp điệu tiếng Nhật của bạn khớp chuẩn xác gần như tuyệt đối.';
    } else if (overallScore >= 85) {
      summaryVi = `Rất tốt (${overallScore}/100)! Bạn nắm chắc câu nói, chỉ cần tinh chỉnh nhẹ ${errors.length} điểm nhỏ bên dưới để tự nhiên như người bản xứ.`;
    } else if (overallScore >= 70) {
      summaryVi = `Khá ổn (${overallScore}/100)! Hệ thống phát hiện ${errors.length} lỗi cần sửa về phát âm/trợ từ. Nghe lại mẫu và đọc lại 1 lượt nữa nhé!`;
    } else if (overallScore >= 40) {
      summaryVi = `Cần luyện thêm (${overallScore}/100). Một số cụm từ hoặc trợ từ bị thiếu/sai — hãy tách câu theo nhịp chậm 0.75x trước rồi ghép cả câu.`;
    } else {
      summaryVi = 'Câu nói chưa khớp với câu mẫu. Hãy bấm nghe audio mẫu và đọc rõ từng cụm từ một nhé!';
    }

    // Build deterministic coaching feedback
    let aiCoachingVi =
      errors.length === 0
        ? `Gợi ý nâng cao (${level}): Hãy thử lặp lại câu 「${targetJp}」 ở tốc độ tự nhiên (1.0x) chú ý ngữ điệu lên nhẹ ở dấu phẩy và hạ êm ở cuối câu 「です・ます」.`
        : `Trọng tâm cần sửa ngay: ${errors
            .slice(0, 2)
            .map((e) => e.titleVi)
            .join(' • ')}. Sau khi sửa, hãy thử nói liền mạch lại một lần nữa để đạt điểm S (≥95)!`;

    let aiEngine: SpeakingEvaluationResult['aiEngine'] = 'linguistic_engine';

    // Optional Gemini Sensei enrichment if server has GEMINI_API_KEY
    const ai = getGeminiClient();
    if (ai) {
      try {
        const prompt = [
          `Học viên Việt Nam trình độ JLPT ${level} đang luyện nói câu mẫu: "${targetJp}" (cách đọc: "${targetReading || chosenTarget}").`,
          `Hệ thống nhận diện giọng nói ghi nhận học viên nói: "${spokenText}".`,
          `Điểm khớp nội dung: ${overallScore}/100. Các lỗi hệ thống phát hiện: ${errors.map((e) => e.titleVi).join('; ') || 'Không có lỗi rõ rệt'}.`,
          'Hãy viết 2-3 câu ngắn gọn bằng tiếng Việt nhận xét tự nhiên, chỉ rõ cách sửa phát âm/trọng âm (pitch accent) hoặc trợ từ cho học viên Việt Nam dễ áp dụng ngay.',
        ].join('\n');
        const response = await ai.models.generateContent({
          model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
          contents: prompt,
        });
        const txt = response.text?.trim();
        if (txt) {
          aiCoachingVi = txt;
          aiEngine = 'linguistic_engine+gemini';
        }
      } catch {
        // Gracefully keep deterministic linguistic coaching if Gemini call fails
      }
    }

    // Persist practice log & small XP if logged in (capped cleanly, never falsely bumps streak)
    let xpAwarded = 0;
    if (input.userId && overallScore >= 60) {
      xpAwarded = overallScore >= 90 ? 10 : 5;
      try {
        const prof = db.get<{ timezone: string }>('SELECT timezone FROM user_profiles WHERE user_id = ?', input.userId);
        const { dateStr: today } = getLocalDateParts(prof?.timezone || 'Asia/Ho_Chi_Minh');
        db.run(
          `INSERT INTO study_sessions
            (id, user_id, activity_type, reference_id, title, level_code, score, xp_earned, coins_earned, duration_seconds, local_date)
           VALUES (?, ?, 'skill', ?, ?, ?, ?, ?, 0, 25, ?)`,
          crypto.randomUUID(),
          input.userId,
          `ai-speaking-${level}`,
          `Luyện nói AI: ${targetJp.slice(0, 32)}`,
          level,
          overallScore,
          xpAwarded,
          today
        );
        db.run(
          `UPDATE user_profiles
           SET xp = xp + ?,
               learning_level = MAX(1, CAST((xp + ?) / 200 AS INTEGER) + 1),
               updated_at = datetime('now')
           WHERE user_id = ?`,
          xpAwarded,
          xpAwarded,
          input.userId
        );
      } catch {
        xpAwarded = 0;
      }
    }

    return {
      overallScore,
      grade,
      breakdown: {
        contentAccuracy,
        particleAccuracy,
        rhythmAccuracy,
      },
      targetJp,
      targetReading: targetReading || chosenTarget,
      spokenText,
      normalizedSpoken: normSpoken,
      normalizedTarget: chosenTarget,
      diffSegments,
      errors,
      correctedJp: targetJp,
      correctedReading: targetReading || chosenTarget,
      summaryVi,
      aiCoachingVi,
      aiEngine,
      xpAwarded,
    };
  }

  /**
   * Interactive Roleplay AI Coach:
   * Evaluates learner's spoken Japanese reply in a real multi-turn Kaiwa scenario,
   * detects politeness/pragmatic/particle errors, provides corrected native Japanese,
   * and returns the partner's next conversational turn!
   */
  public static async evaluateRoleplayTurn(input: {
    userId?: string;
    scenarioId: string;
    turnIndex: number;
    spokenText: string;
  }): Promise<RoleplayReplyResult> {
    const scenarios = getKaiwaScenarios();
    const scenario = scenarios.find((s) => s.id === input.scenarioId);
    if (!scenario) {
      throw new Error('Không tìm thấy kịch bản hội thoại Kaiwa.');
    }

    const spokenText = input.spokenText.trim();
    // Locate the user turn at or immediately after turnIndex
    let userTurnIdx = input.turnIndex;
    while (userTurnIdx < scenario.turns.length && scenario.turns[userTurnIdx].speaker !== 'user') {
      userTurnIdx++;
    }
    const userTurn = scenario.turns[userTurnIdx];
    if (!userTurn) {
      return {
        score: 100,
        isNatural: true,
        errors: [],
        diffSegments: [],
        correctedJp: spokenText,
        correctedReading: toNormalizedKana(spokenText),
        correctedVi: 'Bạn đã hoàn thành toàn bộ kịch bản hội thoại này!',
        coachingVi: 'Chúc mừng bạn đã hoàn thành trọn vẹn kịch bản đối đáp Kaiwa!',
        partnerReply: null,
        nextTurnIndex: scenario.turns.length,
        isScenarioComplete: true,
        aiEngine: 'linguistic_engine',
        xpAwarded: 0,
      };
    }

    // Check if learner's spoken Japanese closely matches any known wrong option (pragmatic/cultural pitfall!)
    const normSpoken = toNormalizedKana(spokenText);
    const correctOption = userTurn.options?.find((o) => o.correct);
    const targetJp = correctOption?.jp || userTurn.jp;
    const targetReading = correctOption?.reading || userTurn.reading;
    const targetVi = correctOption?.vi || userTurn.vi;

    let matchedWrongOption: KaiwaOption | null = null;
    if (userTurn.options) {
      for (const opt of userTurn.options) {
        if (opt.correct) continue;
        const optNorm = toNormalizedKana(opt.reading || opt.jp);
        const align = alignStrings(optNorm, normSpoken);
        const sim = 1 - align.distance / Math.max(1, optNorm.length, normSpoken.length);
        if (sim >= 0.72) {
          matchedWrongOption = opt;
          break;
        }
      }
    }

    // Evaluate against the ideal natural response
    const evalRes = await this.evaluateSpeaking({
      userId: input.userId,
      targetJp,
      targetReading,
      spokenText,
      level: scenario.level,
      context: `${scenario.title}: ${scenario.sceneVi}`,
    });

    const errors: SpeakingErrorItem[] = [...evalRes.errors];
    let coachingVi = evalRes.aiCoachingVi;
    let score = evalRes.overallScore;
    let isNatural = score >= 75 && !matchedWrongOption;

    if (matchedWrongOption) {
      score = Math.min(score, 58);
      isNatural = false;
      errors.unshift({
        type: 'politeness',
        severity: 'high',
        found: spokenText,
        expected: targetJp,
        titleVi: 'Lỗi sắc thái giao tiếp / Ngữ cảnh tiếng Nhật',
        tipVi: matchedWrongOption.feedbackVi,
      });
      coachingVi = `${matchedWrongOption.feedbackVi} Câu nói tự nhiên nhất trong tình huống này là: 「${targetJp}」 (${targetVi}).`;
    } else if (correctOption?.feedbackVi && score >= 75) {
      coachingVi = `${correctOption.feedbackVi} ${evalRes.aiEngine === 'linguistic_engine+gemini' ? evalRes.aiCoachingVi : ''}`.trim();
    }

    // Check if user wrote a polite/valid free-form Japanese sentence containing key lexical cues
    // (don't over-penalize natural variations in N3-N1 if Gemini is enabled)
    let aiEngine = evalRes.aiEngine;
    const ai = getGeminiClient();
    if (ai && score < 85 && !matchedWrongOption) {
      try {
        const partnerPrompt = scenario.turns[Math.max(0, userTurnIdx - 1)]?.jp || scenario.sceneVi;
        const prompt = [
          `Tình huống Kaiwa (${scenario.level}): ${scenario.sceneVi} | Vai của học viên: ${scenario.roleVi}`,
          `Đối phương vừa nói: "${partnerPrompt}"`,
          `Câu mẫu gợi ý: "${targetJp}" (${targetVi})`,
          `Học viên Việt Nam đáp lại: "${spokenText}"`,
          'Hãy nhận xét ngắn gọn (2-3 câu tiếng Việt): câu học viên nói có đúng ngữ pháp/tự nhiên không, có lỗi trợ từ hay kính ngữ nào không, và gợi ý cách diễn đạt tự nhiên nhất.',
        ].join('\n');
        const response = await ai.models.generateContent({
          model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
          contents: prompt,
        });
        const txt = response.text?.trim();
        if (txt) {
          coachingVi = txt;
          aiEngine = 'linguistic_engine+gemini';
        }
      } catch {
        // Keep deterministic feedback
      }
    }

    // Advance to the next partner turn
    const nextIdx = userTurnIdx + 1;
    const nextTurn = scenario.turns[nextIdx];
    const partnerReply =
      nextTurn && nextTurn.speaker === 'partner'
        ? {
            speakerName: nextTurn.speakerName,
            jp: nextTurn.jp,
            reading: nextTurn.reading,
            vi: nextTurn.vi,
          }
        : null;

    const afterPartnerIdx = partnerReply ? nextIdx + 1 : nextIdx;
    const isScenarioComplete = afterPartnerIdx >= scenario.turns.length;

    return {
      score,
      isNatural,
      errors,
      diffSegments: evalRes.diffSegments,
      correctedJp: targetJp,
      correctedReading: targetReading,
      correctedVi: targetVi,
      coachingVi,
      partnerReply,
      nextTurnIndex: afterPartnerIdx,
      isScenarioComplete,
      aiEngine,
      xpAwarded: evalRes.xpAwarded,
    };
  }
}
