import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../db/database.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const KANJIVG_CACHE_DIR = path.resolve(__dirname, '..', '..', 'media', 'kanjivg-cache');

// =========================================================================
// 1. PITCH ACCENT (高低アクセント) MORA CONTOUR ENGINE
// =========================================================================
export interface PitchAccentInfo {
  reading: string;
  moras: string[];
  pattern: Array<'L' | 'H'>;
  downstep: number; // 0 = Heiban (平板), 1 = Atamadaka (頭高), 2..n-1 = Nakadaka (中高), n = Odaka (尾高)
  typeLabelVi: string;
  minimalPairNote?: string;
}

// Curated Tokyo standard pitch accent dictionary (nucleus index) + minimal pairs famous for Vietnamese learners
const KNOWN_PITCH_ACCENTS: Record<string, { downstep: number; note?: string }> = {
  はし: { downstep: 1, note: 'は↓し (1 - Đũa) ≠ はし↑ (2 - Cây cầu) ≠ はし (0 - Mép/rìa)' },
  あめ: { downstep: 1, note: 'あ↓め (1 - Cơn mưa) ≠ あめ (0 - Kẹo ngọt)' },
  かき: { downstep: 0, note: 'かき (0 - Quả hồng) ≠ か↓き (1 - Con hàu)' },
  あさ: { downstep: 1, note: 'あ↓さ (1 - Buổi sáng) ≠ あさ (0 - Cây gai)' },
  かえる: { downstep: 1, note: 'か↓える (1 - Trở về) ≠ かえる (0 - Con ếch)' },
  あつい: { downstep: 2, note: 'あつ↓い (2 - Nóng/nhiệt độ) ≠ あつい (0 - Dày)' },
  さけ: { downstep: 0, note: 'さけ (0 - Rượu sake) ≠ さ↓け (1 - Cá hồi)' },
  にほん: { downstep: 2, note: 'にほ↓ん (2 - Nhật Bản)' },
  にほんご: { downstep: 0, note: 'にほんご (0 - Tiếng Nhật, ngang bằng)' },
  わたし: { downstep: 0 },
  がくせい: { downstep: 0 },
  せんせい: { downstep: 3 },
  だいがく: { downstep: 0 },
  べんきょう: { downstep: 0 },
  としょかん: { downstep: 2 },
  ともだち: { downstep: 0 },
  かいしゃ: { downstep: 0 },
  しごと: { downstep: 0 },
  でんしゃ: { downstep: 1 },
  でんわ: { downstep: 0 },
  ありがとう: { downstep: 2 },
  おはようございます: { downstep: 6 },
  すみません: { downstep: 4 },
  たべます: { downstep: 3 },
  のみます: { downstep: 3 },
  いきます: { downstep: 3 },
  きます: { downstep: 2 },
  かえります: { downstep: 4 },
};

export function splitJapaneseMoras(kana: string): string[] {
  const clean = kana
    .replace(/[\u30A1-\u30F6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[^\u3041-\u3096ー]/g, '');
  const smallYoon = new Set(['ゃ', 'ゅ', 'ょ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ']);
  const moras: string[] = [];
  for (const ch of clean) {
    if (smallYoon.has(ch) && moras.length > 0) {
      moras[moras.length - 1] += ch;
    } else {
      moras.push(ch);
    }
  }
  return moras;
}

export function getPitchAccent(reading: string): PitchAccentInfo {
  const moras = splitJapaneseMoras(reading);
  const n = moras.length;
  if (n === 0) {
    return { reading, moras: [], pattern: [], downstep: 0, typeLabelVi: 'Bằng phẳng (平板)' };
  }
  const cleanKey = moras.join('');
  const known = KNOWN_PITCH_ACCENTS[cleanKey];

  // Deterministic Tokyo pitch contour: known dict or standard Heiban(0)/Nakadaka(-3) rule for polite verbs
  let downstep = known ? known.downstep : 0;
  if (!known) {
    if (cleanKey.endsWith('ます') || cleanKey.endsWith('ました') || cleanKey.endsWith('ません')) {
      downstep = Math.max(1, n - 1);
    } else if (cleanKey.endsWith('です')) {
      downstep = Math.max(1, n - 2);
    } else if (n >= 4 && cleanKey.endsWith('い')) {
      downstep = n - 1;
    } else {
      downstep = 0; // Heiban (most common Tokyo standard pattern)
    }
  }

  const pattern: Array<'L' | 'H'> = [];
  for (let i = 0; i < n; i++) {
    if (downstep === 1) {
      pattern.push(i === 0 ? 'H' : 'L');
    } else if (downstep === 0) {
      pattern.push(i === 0 ? 'L' : 'H');
    } else {
      if (i === 0) pattern.push('L');
      else if (i < downstep) pattern.push('H');
      else pattern.push('L');
    }
  }

  const typeLabelVi =
    downstep === 0
      ? 'Heiban (平板 — Thấp rồi ngang cao)'
      : downstep === 1
        ? 'Atamadaka (頭高 — Cao âm đầu rồi hạ)'
        : downstep >= n
          ? 'Odaka (尾高 — Hạ ở trợ từ sau)'
          : `Nakadaka (中高 — Hạ sau nhịp ${downstep})`;

  return {
    reading: cleanKey,
    moras,
    pattern,
    downstep,
    typeLabelVi,
    minimalPairNote: known?.note,
  };
}

// =========================================================================
// 2. MORPHOLOGICAL CONJUGATION DRILL ENGINE (9 FORMS, VERBS & ADJECTIVES)
// =========================================================================
export type ConjugationTargetForm =
  | 'masu'
  | 'te'
  | 'ta'
  | 'nai'
  | 'potential'
  | 'volitional'
  | 'passive'
  | 'causative'
  | 'honorific';

export interface ConjugationWord {
  id: string;
  dict: string;
  reading: string;
  meaningVi: string;
  group: 'godan' | 'ichidan' | 'irregular' | 'i_adj' | 'na_adj';
  level: 'N5' | 'N4' | 'N3';
}

export const CONJUGATION_WORDS: ConjugationWord[] = [
  // Group 1 (Godan)
  { id: 'c1', dict: '書く', reading: 'かく', meaningVi: 'Viết', group: 'godan', level: 'N5' },
  { id: 'c2', dict: '聞く', reading: 'きく', meaningVi: 'Nghe / hỏi', group: 'godan', level: 'N5' },
  { id: 'c3', dict: '行く', reading: 'いく', meaningVi: 'Đi (ngoại lệ て/た)', group: 'godan', level: 'N5' },
  { id: 'c4', dict: '泳ぐ', reading: 'およぐ', meaningVi: 'Bơi', group: 'godan', level: 'N5' },
  { id: 'c5', dict: '話す', reading: 'はなす', meaningVi: 'Nói chuyện', group: 'godan', level: 'N5' },
  { id: 'c6', dict: '待つ', reading: 'まつ', meaningVi: 'Chờ đợi', group: 'godan', level: 'N5' },
  { id: 'c7', dict: '飲む', reading: 'のむ', meaningVi: 'Uống', group: 'godan', level: 'N5' },
  { id: 'c8', dict: '読む', reading: 'よむ', meaningVi: 'Đọc', group: 'godan', level: 'N5' },
  { id: 'c9', dict: '遊ぶ', reading: 'あそぶ', meaningVi: 'Chơi', group: 'godan', level: 'N5' },
  { id: 'c10', dict: '買う', reading: 'かう', meaningVi: 'Mua', group: 'godan', level: 'N5' },
  { id: 'c11', dict: '作る', reading: 'つくる', meaningVi: 'Làm / chế tạo', group: 'godan', level: 'N5' },
  { id: 'c12', dict: '帰る', reading: 'かえる', meaningVi: 'Trở về (nhóm 1 ngoại lệ)', group: 'godan', level: 'N5' },
  { id: 'c13', dict: '死ぬ', reading: 'しぬ', meaningVi: 'Chết (đuôi ぬ)', group: 'godan', level: 'N4' },
  { id: 'c14', dict: '急ぐ', reading: 'いそぐ', meaningVi: 'Vội vàng', group: 'godan', level: 'N4' },
  { id: 'c15', dict: '選ぶ', reading: 'えらぶ', meaningVi: 'Chọn lựa', group: 'godan', level: 'N4' },
  { id: 'c16', dict: '運ぶ', reading: 'はこぶ', meaningVi: 'Vận chuyển', group: 'godan', level: 'N4' },
  { id: 'c17', dict: '直す', reading: 'なおす', meaningVi: 'Sửa chữa', group: 'godan', level: 'N4' },
  { id: 'c18', dict: '払う', reading: 'はらう', meaningVi: 'Thanh toán', group: 'godan', level: 'N4' },
  // Group 2 (Ichidan)
  { id: 'c19', dict: '食べる', reading: 'たべる', meaningVi: 'Ăn', group: 'ichidan', level: 'N5' },
  { id: 'c20', dict: '見る', reading: 'みる', meaningVi: 'Xem / nhìn', group: 'ichidan', level: 'N5' },
  { id: 'c21', dict: '起きる', reading: 'おきる', meaningVi: 'Thức dậy', group: 'ichidan', level: 'N5' },
  { id: 'c22', dict: '教える', reading: 'おしえる', meaningVi: 'Dạy / chỉ bảo', group: 'ichidan', level: 'N5' },
  { id: 'c23', dict: '覚える', reading: 'おぼえる', meaningVi: 'Ghi nhớ', group: 'ichidan', level: 'N5' },
  { id: 'c24', dict: '調べる', reading: 'しらべる', meaningVi: 'Tra cứu / điều tra', group: 'ichidan', level: 'N4' },
  { id: 'c25', dict: '決める', reading: 'きめる', meaningVi: 'Quyết định', group: 'ichidan', level: 'N4' },
  { id: 'c26', dict: '続ける', reading: 'つづける', meaningVi: 'Tiếp tục', group: 'ichidan', level: 'N4' },
  // Group 3 (Irregular)
  { id: 'c27', dict: 'する', reading: 'する', meaningVi: 'Làm (Nhóm 3)', group: 'irregular', level: 'N5' },
  { id: 'c28', dict: '来る', reading: 'くる', meaningVi: 'Đến (Nhóm 3)', group: 'irregular', level: 'N5' },
  { id: 'c29', dict: '勉強する', reading: 'べんきょうする', meaningVi: 'Học tập (Nhóm 3)', group: 'irregular', level: 'N5' },
  // Adjectives
  { id: 'c30', dict: '高い', reading: 'たかい', meaningVi: 'Cao / đắt (Tính từ い)', group: 'i_adj', level: 'N5' },
  { id: 'c31', dict: '新しい', reading: 'あたらしい', meaningVi: 'Mới (Tính từ い)', group: 'i_adj', level: 'N5' },
  { id: 'c32', dict: '静か', reading: 'しずか', meaningVi: 'Yên tĩnh (Tính từ な)', group: 'na_adj', level: 'N5' },
  { id: 'c33', dict: '便利', reading: 'べんり', meaningVi: 'Tiện lợi (Tính từ な)', group: 'na_adj', level: 'N5' },
];

const GODAN_I: Record<string, string> = { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' };
const GODAN_A: Record<string, string> = { う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら' };
const GODAN_E: Record<string, string> = { う: 'え', く: 'け', ぐ: 'げ', す: 'せ', つ: 'て', ぬ: 'ね', ぶ: 'べ', む: 'め', る: 'れ' };
const GODAN_O: Record<string, string> = { う: 'おう', く: 'こう', ぐ: 'ごう', す: 'そう', つ: 'とう', ぬ: 'のう', ぶ: 'ぼう', む: 'もう', る: 'ろう' };

export function conjugateWord(
  word: ConjugationWord,
  form: ConjugationTargetForm
): { answerKanji: string; answerReading: string; formLabelVi: string; ruleVi: string } {
  const FORM_LABELS: Record<ConjugationTargetForm, string> = {
    masu: 'Thể lịch sự (ます)',
    te: 'Thể て (nối câu / nhờ vả)',
    ta: 'Thể quá khứ thường (た)',
    nai: 'Thể phủ định thường (ない)',
    potential: 'Thể khả năng (có thể...)',
    volitional: 'Thể ý chí (hãy / định...)',
    passive: 'Thể bị động (bị / được...)',
    causative: 'Thể sai khiến (bắt / cho phép...)',
    honorific: 'Thể tôn kính (お〜になる / đặc biệt)',
  };

  const stemK = word.dict.slice(0, -1);
  const stemR = word.reading.slice(0, -1);
  const last = word.reading.slice(-1);

  if (word.group === 'i_adj') {
    if (form === 'masu') return { answerKanji: `${word.dict}です`, answerReading: `${word.reading}です`, formLabelVi: FORM_LABELS[form], ruleVi: 'Tính từ đuôi い giữ nguyên + です để nói lịch sự.' };
    if (form === 'te') return { answerKanji: `${stemK}くて`, answerReading: `${stemR}くて`, formLabelVi: FORM_LABELS[form], ruleVi: 'Tính từ đuôi い: bỏ い + くて.' };
    if (form === 'ta') return { answerKanji: `${stemK}かった`, answerReading: `${stemR}かった`, formLabelVi: FORM_LABELS[form], ruleVi: 'Tính từ đuôi い quá khứ: bỏ い + かった.' };
    return { answerKanji: `${stemK}くない`, answerReading: `${stemR}くない`, formLabelVi: FORM_LABELS.nai, ruleVi: 'Tính từ đuôi い phủ định: bỏ い + くない.' };
  }

  if (word.group === 'na_adj') {
    if (form === 'masu') return { answerKanji: `${word.dict}です`, answerReading: `${word.reading}です`, formLabelVi: FORM_LABELS[form], ruleVi: 'Tính từ な + です.' };
    if (form === 'te') return { answerKanji: `${word.dict}で`, answerReading: `${word.reading}で`, formLabelVi: FORM_LABELS[form], ruleVi: 'Tính từ な thể nối: bỏ な + で.' };
    if (form === 'ta') return { answerKanji: `${word.dict}だった`, answerReading: `${word.reading}だった`, formLabelVi: FORM_LABELS[form], ruleVi: 'Tính từ な quá khứ thường: + だった.' };
    return { answerKanji: `${word.dict}じゃない`, answerReading: `${word.reading}じゃない`, formLabelVi: FORM_LABELS.nai, ruleVi: 'Tính từ な phủ định thường: + じゃない (hoặc ではない).' };
  }

  if (word.group === 'irregular') {
    const isKuru = word.reading === 'くる';
    const preK = isKuru ? '' : word.dict.replace(/する$/, '');
    const preR = isKuru ? '' : word.reading.replace(/する$/, '');
    if (isKuru) {
      const tbl: Record<ConjugationTargetForm, [string, string, string]> = {
        masu: ['来ます', 'きます', 'Nhóm 3 bất quy tắc: 来る(くる) → 来ます(きます).'],
        te: ['来て', 'きて', 'Nhóm 3: 来る → 来て(きて).'],
        ta: ['来た', 'きた', 'Nhóm 3: 来る → 来た(きた).'],
        nai: ['来ない', 'こない', 'Nhóm 3 đặc biệt: 来る → 来ない(こない).'],
        potential: ['来られる', 'こられる', 'Nhóm 3 khả năng: 来る → 来られる(こられる).'],
        volitional: ['来よう', 'こよう', 'Nhóm 3 ý chí: 来る → 来よう(こよう).'],
        passive: ['来られる', 'こられる', 'Nhóm 3 bị động: 来る → 来られる(こられる).'],
        causative: ['来させる', 'こさせる', 'Nhóm 3 sai khiến: 来る → 来させる(こさせる).'],
        honorific: ['いらっしゃる', 'いらっしゃる', 'Tôn kính ngữ đặc biệt của 来る là いらっしゃる (hoặc お越しになる).'],
      };
      const [k, r, rule] = tbl[form];
      return { answerKanji: k, answerReading: r, formLabelVi: FORM_LABELS[form], ruleVi: rule };
    } else {
      const tbl: Record<ConjugationTargetForm, [string, string, string]> = {
        masu: [`${preK}します`, `${preR}します`, 'Nhóm 3: する → します.'],
        te: [`${preK}して`, `${preR}して`, 'Nhóm 3: する → して.'],
        ta: [`${preK}した`, `${preR}した`, 'Nhóm 3: する → した.'],
        nai: [`${preK}しない`, `${preR}しない`, 'Nhóm 3: する → しない.'],
        potential: [`${preK}できる`, `${preR}できる`, 'Nhóm 3 khả năng: する → できる.'],
        volitional: [`${preK}しよう`, `${preR}しよう`, 'Nhóm 3 ý chí: する → しよう.'],
        passive: [`${preK}される`, `${preR}される`, 'Nhóm 3 bị động: する → される.'],
        causative: [`${preK}させる`, `${preR}させる`, 'Nhóm 3 sai khiến: する → させる.'],
        honorific: [preK ? `ご${preK}になる` : 'なさる', preR ? `ご${preR}になる` : 'なさる', 'Tôn kính ngữ của する là なさる (với danh động từ: ご + N + になる / なさる).'],
      };
      const [k, r, rule] = tbl[form];
      return { answerKanji: k, answerReading: r, formLabelVi: FORM_LABELS[form], ruleVi: rule };
    }
  }

  if (word.group === 'ichidan') {
    const tbl: Record<ConjugationTargetForm, [string, string, string]> = {
      masu: [`${stemK}ます`, `${stemR}ます`, 'Nhóm 2 (Ichidan): bỏ る + ます.'],
      te: [`${stemK}て`, `${stemR}て`, 'Nhóm 2: bỏ る + て.'],
      ta: [`${stemK}た`, `${stemR}た`, 'Nhóm 2: bỏ る + た.'],
      nai: [`${stemK}ない`, `${stemR}ない`, 'Nhóm 2: bỏ る + ない.'],
      potential: [`${stemK}られる`, `${stemR}られる`, 'Nhóm 2 khả năng chuẩn: bỏ る + られる.'],
      volitional: [`${stemK}よう`, `${stemR}よう`, 'Nhóm 2 ý chí: bỏ る + よう.'],
      passive: [`${stemK}られる`, `${stemR}られる`, 'Nhóm 2 bị động: bỏ る + られる.'],
      causative: [`${stemK}させる`, `${stemR}させる`, 'Nhóm 2 sai khiến: bỏ る + させる.'],
      honorific: [
        word.reading === 'たべる' ? '召し上がる' : word.reading === 'みる' ? 'ご覧になる' : `お${stemK}になる`,
        word.reading === 'たべる' ? 'めしあがる' : word.reading === 'みる' ? 'ごらんになる' : `お${stemR}になる`,
        word.reading === 'たべる'
          ? 'Tôn kính đặc biệt: 食べる → 召し上がる (めしあがる).'
          : word.reading === 'みる'
            ? 'Tôn kính đặc biệt: 見る → ご覧になる (ごらんになる).'
            : 'Công thức tôn kính chung: お + V(bỏ ます) + になる.',
      ],
    };
    const [k, r, rule] = tbl[form];
    return { answerKanji: k, answerReading: r, formLabelVi: FORM_LABELS[form], ruleVi: rule };
  }

  // Group 1 (Godan)
  const iCol = GODAN_I[last] || 'い';
  const aCol = GODAN_A[last] || 'わ';
  const eCol = GODAN_E[last] || 'え';
  const oCol = GODAN_O[last] || 'おう';

  if (form === 'masu') {
    return { answerKanji: `${stemK}${iCol}ます`, answerReading: `${stemR}${iCol}ます`, formLabelVi: FORM_LABELS[form], ruleVi: `Nhóm 1: đổi cột う (${last}) → cột い (${iCol}) + ます.` };
  }
  if (form === 'te' || form === 'ta') {
    const endChar = form === 'te' ? 'て' : 'た';
    const dChar = form === 'te' ? 'で' : 'だ';
    if (word.reading === 'いく') {
      return { answerKanji: `行っ${endChar}`, answerReading: `いっ${endChar}`, formLabelVi: FORM_LABELS[form], ruleVi: `Ngoại lệ kinh điển của Nhóm 1: 行く → 行っ${endChar} (không phải 行い${endChar}).` };
    }
    if ('うつる'.includes(last)) {
      return { answerKanji: `${stemK}っ${endChar}`, answerReading: `${stemR}っ${endChar}`, formLabelVi: FORM_LABELS[form], ruleVi: `Nhóm 1 đuôi う・つ・る → biến âm ngắt っ${endChar}.` };
    }
    if ('ぬぶむ'.includes(last)) {
      return { answerKanji: `${stemK}ん${dChar}`, answerReading: `${stemR}ん${dChar}`, formLabelVi: FORM_LABELS[form], ruleVi: `Nhóm 1 đuôi ぬ・ぶ・む → biến âm mũi ん${dChar}.` };
    }
    if (last === 'く') {
      return { answerKanji: `${stemK}い${endChar}`, answerReading: `${stemR}い${endChar}`, formLabelVi: FORM_LABELS[form], ruleVi: `Nhóm 1 đuôi く → い${endChar}.` };
    }
    if (last === 'ぐ') {
      return { answerKanji: `${stemK}い${dChar}`, answerReading: `${stemR}い${dChar}`, formLabelVi: FORM_LABELS[form], ruleVi: `Nhóm 1 đuôi ぐ → い${dChar} (có âm đục).` };
    }
    return { answerKanji: `${stemK}し${endChar}`, answerReading: `${stemR}し${endChar}`, formLabelVi: FORM_LABELS[form], ruleVi: `Nhóm 1 đuôi す → し${endChar}.` };
  }
  if (form === 'nai') {
    return {
      answerKanji: `${stemK}${aCol}ない`,
      answerReading: `${stemR}${aCol}ない`,
      formLabelVi: FORM_LABELS[form],
      ruleVi: last === 'う' ? 'Nhóm 1 đuôi う đặc biệt đổi sang わ (không phải あ) + ない.' : `Nhóm 1: đổi ${last} → cột あ (${aCol}) + ない.`,
    };
  }
  if (form === 'potential') {
    return { answerKanji: `${stemK}${eCol}る`, answerReading: `${stemR}${eCol}る`, formLabelVi: FORM_LABELS[form], ruleVi: `Nhóm 1 khả năng: đổi ${last} → cột え (${eCol}) + る.` };
  }
  if (form === 'volitional') {
    return { answerKanji: `${stemK}${oCol}`, answerReading: `${stemR}${oCol}`, formLabelVi: FORM_LABELS[form], ruleVi: `Nhóm 1 ý chí: đổi ${last} → cột お + う (${oCol}).` };
  }
  if (form === 'passive') {
    return { answerKanji: `${stemK}${aCol}れる`, answerReading: `${stemR}${aCol}れる`, formLabelVi: FORM_LABELS[form], ruleVi: `Nhóm 1 bị động: đổi ${last} → cột あ (${aCol}) + れる.` };
  }
  if (form === 'causative') {
    return { answerKanji: `${stemK}${aCol}せる`, answerReading: `${stemR}${aCol}せる`, formLabelVi: FORM_LABELS[form], ruleVi: `Nhóm 1 sai khiến: đổi ${last} → cột あ (${aCol}) + せる.` };
  }
  // honorific
  if (word.reading === 'いく') {
    return { answerKanji: 'いらっしゃる', answerReading: 'いらっしゃる', formLabelVi: FORM_LABELS[form], ruleVi: 'Tôn kính ngữ đặc biệt: 行く → いらっしゃる.' };
  }
  if (word.reading === 'のむ') {
    return { answerKanji: '召し上がる', answerReading: 'めしあがる', formLabelVi: FORM_LABELS[form], ruleVi: 'Tôn kính ngữ đặc biệt: 飲む → 召し上がる (めしあがる).' };
  }
  return {
    answerKanji: `お${stemK}${iCol}になる`,
    answerReading: `お${stemR}${iCol}になる`,
    formLabelVi: FORM_LABELS[form],
    ruleVi: `Công thức tôn kính chung: お + V(bỏ ます: ${stemK}${iCol}) + になる.`,
  };
}

// =========================================================================
// 3. SENTENCE X-RAY & PARTICLE BREAKDOWN PARSER
// =========================================================================
export interface ParsedToken {
  surface: string;
  reading: string;
  role: 'particle' | 'grammar' | 'verb' | 'noun' | 'adjective' | 'punctuation' | 'other';
  roleVi: string;
  meaningVi: string;
  hanViet?: string;
  explanationVi: string;
  pitch?: PitchAccentInfo;
}

const PARTICLE_GLOSS: Record<string, { meaning: string; explain: string }> = {
  は: { meaning: 'Chủ đề (wa)', explain: 'Đánh dấu chủ đề chính của câu; đối chiếu hoặc giới thiệu đối tượng.' },
  が: { meaning: 'Chủ ngữ (ga)', explain: 'Nhấn mạnh chủ thể thực hiện hành động, sự tồn tại hoặc năng lực/sở thích.' },
  を: { meaning: 'Tân ngữ (o)', explain: 'Đánh dấu đối tượng chịu tác động trực tiếp của tha động từ.' },
  に: { meaning: 'Đến / Tại / Vào lúc', explain: 'Chỉ thời điểm cụ thể, điểm đến di chuyển, nơi tồn tại hoặc người nhận.' },
  で: { meaning: 'Tại (hành động) / Bằng', explain: 'Chỉ địa điểm diễn ra hành động hoặc phương tiện, công cụ, nguyên nhân.' },
  へ: { meaning: 'Hướng tới (e)', explain: 'Chỉ phương hướng di chuyển (行きます・来ます・帰ります).' },
  と: { meaning: 'Và / Cùng với / Rằng', explain: 'Liệt kê đầy đủ, chỉ người đi cùng hoặc trích dẫn nội dung (〜と思います).' },
  の: { meaning: 'Của / Bổ nghĩa', explain: 'Nối 2 danh từ (sở hữu, thuộc tính, xuất xứ) hoặc danh từ hóa.' },
  も: { meaning: 'Cũng', explain: 'Thay thế は・が・を để diễn tả sự tương đồng "cũng...".' },
  から: { meaning: 'Từ / Bởi vì', explain: 'Chỉ mốc xuất phát (thời gian/nơi chốn) hoặc nêu lý do ở cuối vế.' },
  まで: { meaning: 'Cho đến tận', explain: 'Chỉ điểm kết thúc của thời gian, địa điểm hoặc giới hạn mức độ.' },
  より: { meaning: 'Hơn là', explain: 'Đặt sau mốc so sánh ("hơn so với...").' },
  か: { meaning: 'Không? (Nghi vấn)', explain: 'Đặt cuối câu tạo câu hỏi hoặc nối 2 lựa chọn ("hay là").' },
  ね: { meaning: 'Nhỉ / Đúng không', explain: 'Trợ từ cuối câu bày tỏ sự đồng cảm hoặc xác nhận nhẹ nhàng.' },
  よ: { meaning: 'Đấy / Nhé', explain: 'Trợ từ cuối câu nhấn mạnh thông tin mới truyền đạt cho người nghe.' },
  けど: { meaning: 'Nhưng mà', explain: 'Nối hai vế tương phản hoặc mở lời mềm mại trong hội thoại.' },
  けれど: { meaning: 'Tuy nhiên', explain: 'Dạng đầy đủ lịch sự hơn của けど.' },
  ので: { meaning: 'Bởi vì (khách quan)', explain: 'Nêu nguyên nhân mang tính khách quan, mềm mại và lịch sự hơn から.' },
  のに: { meaning: 'Mặc dù... thế mà', explain: 'Nối hai vế trái ngược mang sắc thái ngạc nhiên hoặc tiếc nuối.' },
  ながら: { meaning: 'Vừa... vừa...', explain: 'Hai hành động diễn ra song song do cùng một chủ ngữ.' },
};

const GRAMMAR_ENDINGS: Array<[string, string, string]> = [
  ['ています', 'Đang... / Trạng thái tiếp diễn', 'Thể て + います diễn tả hành động đang diễn ra hoặc kết quả trạng thái duy trì.'],
  ['ていました', 'Đã đang...', 'Quá khứ tiếp diễn của thể ている.'],
  ['てください', 'Xin hãy...', 'Yêu cầu, nhờ vả lịch sự người khác làm hành động.'],
  ['なければなりません', 'Phải làm...', 'Nghĩa vụ bắt buộc phải thực hiện hành động.'],
  ['ことができます', 'Có thể...', 'Diễn tả năng lực hoặc khả năng thực hiện.'],
  ['と思います', 'Tôi nghĩ rằng...', 'Trình bày suy nghĩ, nhận định cá nhân một cách lịch sự.'],
  ['でしょう', 'Có lẽ / Chắc là', 'Suy đoán lịch sự hoặc xác nhận nhẹ nhàng.'],
  ['でしょうか', 'Liệu có... không ạ?', 'Câu hỏi suy đoán rất lịch sự.'],
  ['ませんでした', 'Đã không...', 'Phủ định quá khứ thể lịch sự của động từ.'],
  ['ました', 'Đã... (Lịch sự)', 'Đuôi quá khứ khẳng định thể lịch sự ます.'],
  ['ません', 'Không... (Lịch sự)', 'Đuôi phủ định hiện tại/tương lai thể lịch sự.'],
  ['ましょう', 'Hãy cùng...', 'Lời rủ rê, đề nghị lịch sự cùng làm gì đó.'],
  ['ます', 'Đuôi lịch sự động từ', 'Thể lịch sự hiện tại/tương lai (丁寧体).'],
  ['でした', 'Đã là... (Lịch sự)', 'Quá khứ lịch sự của danh từ / tính từ な.'],
  ['です', 'Là... (Lịch sự)', 'Đuôi khẳng định lịch sự cho danh từ / tính từ.'],
  ['たいです', 'Muốn làm...', 'Diễn tả mong muốn của bản thân (ngôi thứ nhất).'],
  ['ないで', 'Đừng / Mà không...', 'Phủ định hành động đi kèm hoặc yêu cầu đừng làm.'],
];

interface VocabDictEntry {
  kanji: string;
  hiragana: string;
  meaning: string;
  pos: string;
  notes: string;
}

let cachedParserDict: Map<string, VocabDictEntry> | null = null;
let cachedParserKeys: string[] | null = null;

function getParserDictionary(): { map: Map<string, VocabDictEntry>; keys: string[] } {
  if (cachedParserDict && cachedParserKeys) {
    return { map: cachedParserDict, keys: cachedParserKeys };
  }
  const map = new Map<string, VocabDictEntry>();
  try {
    const rows = db.all<{ kanji: string; hiragana: string; vietnamese_meaning: string; part_of_speech: string; notes: string }>(
      `SELECT kanji, hiragana, vietnamese_meaning, part_of_speech, notes FROM vocabulary_items`
    );
    for (const r of rows) {
      const entry: VocabDictEntry = {
        kanji: r.kanji,
        hiragana: r.hiragana,
        meaning: r.vietnamese_meaning,
        pos: r.part_of_speech,
        notes: r.notes || '',
      };
      if (r.kanji && !map.has(r.kanji)) map.set(r.kanji, entry);
      if (r.hiragana && r.hiragana.length >= 2 && !map.has(r.hiragana)) map.set(r.hiragana, entry);
    }
  } catch {
    // ignore if DB not seeded yet
  }
  // Ensure essential pronouns / nouns always present
  const extras: Array<[string, VocabDictEntry]> = [
    ['私', { kanji: '私', hiragana: 'わたし', meaning: 'Tôi', pos: 'Đại từ', notes: 'Hán Việt: TƯ' }],
    ['わたし', { kanji: '私', hiragana: 'わたし', meaning: 'Tôi', pos: 'Đại từ', notes: 'Hán Việt: TƯ' }],
    ['ハノイ工科大学', { kanji: 'ハノイ工科大学', hiragana: 'はのいこうかだいがく', meaning: 'Đại học Bách khoa Hà Nội', pos: 'Danh từ', notes: '' }],
    ['日本語', { kanji: '日本語', hiragana: 'にほんご', meaning: 'Tiếng Nhật', pos: 'Danh từ', notes: 'Hán Việt: NHẬT BẢN NGỮ' }],
    ['図書館', { kanji: '図書館', hiragana: 'としょかん', meaning: 'Thư viện', pos: 'Danh từ', notes: 'Hán Việt: ĐỒ THƯ QUÁN' }],
    ['勉強', { kanji: '勉強', hiragana: 'べんきょう', meaning: 'Học tập', pos: 'Danh từ / Động từ する', notes: 'Hán Việt: MIỄN CƯỜNG' }],
    ['毎日', { kanji: '毎日', hiragana: 'まいにち', meaning: 'Mỗi ngày', pos: 'Danh từ thời gian', notes: 'Hán Việt: MỖI NHẬT' }],
  ];
  for (const [k, v] of extras) {
    if (!map.has(k)) map.set(k, v);
  }
  cachedParserDict = map;
  cachedParserKeys = Array.from(map.keys()).sort((a, b) => b.length - a.length);
  return { map, keys: cachedParserKeys };
}

export function parseJapaneseSentence(sentence: string): {
  sentence: string;
  tokens: ParsedToken[];
  summaryVi: string;
  particleCount: number;
  grammarPatternsFound: string[];
} {
  const clean = sentence.trim();
  const { map } = getParserDictionary();
  const tokens: ParsedToken[] = [];
  const grammarFound: string[] = [];
  let i = 0;

  while (i < clean.length) {
    const ch = clean[i];
    if (/[\s\u3000]/.test(ch)) {
      i++;
      continue;
    }
    if (/[。、.,!！?？「」『』（）()]/.test(ch)) {
      tokens.push({
        surface: ch,
        reading: ch,
        role: 'punctuation',
        roleVi: 'Dấu câu',
        meaningVi: 'Ngắt nhịp câu',
        explanationVi: 'Dấu ngắt câu tiếng Nhật.',
      });
      i++;
      continue;
    }

    // 1. Check multi-char grammar endings first
    let matchedGrammar = false;
    for (const [gSurf, gMeaning, gExp] of GRAMMAR_ENDINGS) {
      if (clean.startsWith(gSurf, i)) {
        tokens.push({
          surface: gSurf,
          reading: gSurf,
          role: 'grammar',
          roleVi: 'Cụm ngữ pháp / Đuôi chia',
          meaningVi: gMeaning,
          explanationVi: gExp,
        });
        grammarFound.push(`${gSurf} (${gMeaning})`);
        i += gSurf.length;
        matchedGrammar = true;
        break;
      }
    }
    if (matchedGrammar) continue;

    // 2. Greedy longest dictionary lookup (up to 10 chars)
    let matchedVocab: { surf: string; entry: VocabDictEntry } | null = null;
    const maxTry = Math.min(10, clean.length - i);
    for (let len = maxTry; len >= 1; len--) {
      const sub = clean.slice(i, i + len);
      // Avoid grabbing a single-char particle as a random word unless it's Kanji
      if (len === 1 && PARTICLE_GLOSS[sub]) continue;
      const hit = map.get(sub);
      if (hit) {
        matchedVocab = { surf: sub, entry: hit };
        break;
      }
    }
    if (matchedVocab) {
      const posLow = matchedVocab.entry.pos.toLowerCase();
      const role: ParsedToken['role'] = posLow.includes('động từ')
        ? 'verb'
        : posLow.includes('tính từ')
          ? 'adjective'
          : 'noun';
      tokens.push({
        surface: matchedVocab.surf,
        reading: matchedVocab.entry.hiragana,
        role,
        roleVi: matchedVocab.entry.pos || 'Từ vựng',
        meaningVi: matchedVocab.entry.meaning,
        hanViet: matchedVocab.entry.notes || undefined,
        explanationVi: `${matchedVocab.entry.kanji} (${matchedVocab.entry.hiragana}): ${matchedVocab.entry.meaning}${matchedVocab.entry.notes ? ` • ${matchedVocab.entry.notes}` : ''}`,
        pitch: getPitchAccent(matchedVocab.entry.hiragana),
      });
      i += matchedVocab.surf.length;
      continue;
    }

    // 3. Check 2-char / 1-char particles
    const p3 = clean.slice(i, i + 3);
    const p2 = clean.slice(i, i + 2);
    if (PARTICLE_GLOSS[p3]) {
      tokens.push({
        surface: p3,
        reading: p3,
        role: 'particle',
        roleVi: 'Trợ từ liên kết',
        meaningVi: PARTICLE_GLOSS[p3].meaning,
        explanationVi: PARTICLE_GLOSS[p3].explain,
      });
      i += 3;
      continue;
    }
    if (PARTICLE_GLOSS[p2]) {
      tokens.push({
        surface: p2,
        reading: p2,
        role: 'particle',
        roleVi: 'Trợ từ liên kết',
        meaningVi: PARTICLE_GLOSS[p2].meaning,
        explanationVi: PARTICLE_GLOSS[p2].explain,
      });
      i += 2;
      continue;
    }
    if (PARTICLE_GLOSS[ch]) {
      tokens.push({
        surface: ch,
        reading: ch,
        role: 'particle',
        roleVi: 'Trợ từ',
        meaningVi: PARTICLE_GLOSS[ch].meaning,
        explanationVi: PARTICLE_GLOSS[ch].explain,
      });
      i += 1;
      continue;
    }

    // 4. Fallback: accumulate unrecognized kana/kanji chunk until next particle/punctuation
    let j = i + 1;
    while (j < clean.length && !PARTICLE_GLOSS[clean[j]] && !/[。、.,!！?？\s]/.test(clean[j]) && !map.has(clean.slice(j, j + 2))) {
      j++;
      if (j - i >= 5) break;
    }
    const raw = clean.slice(i, j);
    tokens.push({
      surface: raw,
      reading: raw,
      role: 'other',
      roleVi: 'Thành phần câu',
      meaningVi: 'Cụm từ / tên riêng / biến thể chia thể',
      explanationVi: `Cụm 「${raw}」 — xem ngữ cảnh kết hợp với trợ từ đứng ngay sau.`,
    });
    i = j;
  }

  const particleCount = tokens.filter((t) => t.role === 'particle').length;
  const vocabTokens = tokens.filter((t) => t.role === 'noun' || t.role === 'verb' || t.role === 'adjective');
  const summaryVi = `Đã phân tách ${tokens.filter((t) => t.role !== 'punctuation').length} thành phần (${vocabTokens.length} từ vựng khớp từ điển HUST, ${particleCount} trợ từ, ${grammarFound.length} cụm ngữ pháp/đuôi chia).`;

  return { sentence: clean, tokens, summaryVi, particleCount, grammarPatternsFound: grammarFound };
}

// =========================================================================
// 4. KEIGO 3-LEVEL TRANSFORMER (PLAIN <-> POLITE <-> HONORIFIC / HUMBLE)
// =========================================================================
export interface KeigoTriple {
  id: string;
  category: string;
  meaningVi: string;
  plainJp: string;
  politeJp: string;
  honorificJp: string; // 尊敬語 (nâng đối phương)
  humbleJp: string; // 謙譲語 (hạ bản thân)
  noteVi: string;
}

export const KEIGO_PRESETS: KeigoTriple[] = [
  {
    id: 'k1',
    category: 'Di chuyển',
    meaningVi: 'Đi / Đến / Có mặt',
    plainJp: '行く・来る・いる',
    politeJp: '行きます・来ます・います',
    honorificJp: 'いらっしゃる / お越しになる',
    humbleJp: '参る (まいる) / 伺う (うかがう) / おる',
    noteVi: 'Khi hỏi sếp "Sếp có đi không?" → いらっしゃいますか. Khi nói "Tôi sẽ đến văn phòng quý công ty" → 伺います.',
  },
  {
    id: 'k2',
    category: 'Giao tiếp',
    meaningVi: 'Nói / Phát biểu',
    plainJp: '言う',
    politeJp: '言います',
    honorificJp: 'おっしゃる',
    humbleJp: '申す (もうす) / 申し上げる',
    noteVi: 'Xưng tên lịch sự: 「ミンと申します」; nhắc lời sếp: 「部長がおっしゃいました」.',
  },
  {
    id: 'k3',
    category: 'Nhận thức',
    meaningVi: 'Biết / Nghĩ',
    plainJp: '知っている・思う',
    politeJp: '知っています・思います',
    honorificJp: 'ご存じだ (ごぞんじだ)',
    humbleJp: '存じる / 存じ上げる / 存じます',
    noteVi: 'Khi hỏi khách hàng: 「ご存じでしょうか」; khi trả lời mình biết: 「承知しております / 存じております」.',
  },
  {
    id: 'k4',
    category: 'Quan sát',
    meaningVi: 'Xem / Đọc tài liệu',
    plainJp: '見る・読む',
    politeJp: '見ます・読みます',
    honorificJp: 'ご覧になる (ごらんになる)',
    humbleJp: '拝見する (はいけんする)',
    noteVi: 'Nhờ khách xem tài liệu: 「資料をご覧ください」; báo mình đã đọc email khách: 「メールを拝見いたしました」.',
  },
  {
    id: 'k5',
    category: 'Hành động',
    meaningVi: 'Làm / Thực hiện',
    plainJp: 'する',
    politeJp: 'します',
    honorificJp: 'なさる',
    humbleJp: 'いたす (いたします)',
    noteVi: 'Mọi động từ nhóm 3 khi nói về việc mình làm cho khách đều đổi する → いたします (確認いたします).',
  },
  {
    id: 'k6',
    category: 'Ăn uống',
    meaningVi: 'Ăn / Uống',
    plainJp: '食べる・飲む',
    politeJp: '食べます・飲みます',
    honorificJp: '召し上がる (めしあがる)',
    humbleJp: 'いただく',
    noteVi: 'Mời khách dùng trà: 「どうぞお召し上がりください」; mình uống: 「ありがたくいただきます」.',
  },
  {
    id: 'k7',
    category: 'Gặp gỡ',
    meaningVi: 'Gặp mặt',
    plainJp: '会う',
    politeJp: '会います',
    honorificJp: 'お会いになる',
    humbleJp: 'お目にかかる (おめにかかる)',
    noteVi: 'Câu kinh điển khi gặp đối tác lần đầu: 「お目にかかれて光栄です」.',
  },
  {
    id: 'k8',
    category: 'Nghe / Hỏi',
    meaningVi: 'Nghe / Hỏi ý kiến',
    plainJp: '聞く',
    politeJp: '聞きます',
    honorificJp: 'お聞きになる',
    humbleJp: '伺う (うかがう) / 拝聴する',
    noteVi: 'Xin phép hỏi khách hàng/giáo sư: 「一点お伺いしてもよろしいでしょうか」.',
  },
  {
    id: 'k9',
    category: 'Cho / Nhận',
    meaningVi: 'Nhận được / Được làm giúp',
    plainJp: 'もらう・くれる',
    politeJp: 'もらいます・くれます',
    honorificJp: 'くださる',
    humbleJp: 'いただく / 頂戴する',
    noteVi: 'Cảm ơn khách gửi tài liệu: 「資料を送ってくださりありがとうございます」 hoặc 「頂戴いたしました」.',
  },
  {
    id: 'k10',
    category: 'Câu công sở',
    meaningVi: 'Tôi đã hiểu rồi',
    plainJp: '分かった',
    politeJp: '分かりました',
    honorificJp: 'ご理解いただけましたでしょうか (hỏi khách)',
    humbleJp: '承知いたしました / かしこまりました',
    noteVi: 'Tuyệt đối không dùng 「了解です」 với cấp trên/khách hàng — luôn dùng 「承知いたしました」!',
  },
  {
    id: 'k11',
    category: 'Câu công sở',
    meaningVi: 'Xin chờ một chút',
    plainJp: 'ちょっと待って',
    politeJp: '少し待ってください',
    honorificJp: '少々お待ちいただけますでしょうか',
    humbleJp: 'お待たせいたしました (khi quay lại)',
    noteVi: 'Dùng 「少々お待ちください」 hoặc 「お待ちいただけますでしょうか」 khi giữ máy/tiếp khách.',
  },
  {
    id: 'k12',
    category: 'Câu công sở',
    meaningVi: 'Tôi gửi tài liệu ngay',
    plainJp: '資料を送るよ',
    politeJp: '資料を送ります',
    honorificJp: '資料をお送りいただけますか (nhờ khách)',
    humbleJp: '資料をご送付いたします / お送りいたします',
    noteVi: 'Khi mình gửi cho đối tác, dùng 「お送りいたします」 hoặc 「送付いたします」.',
  },
];

export function transformJapaneseKeigo(inputJp: string): {
  input: string;
  plain: string;
  polite: string;
  honorific: string;
  humble: string;
  explanationVi: string;
} {
  const s = inputJp.trim();
  const matched = KEIGO_PRESETS.find(
    (p) =>
      p.plainJp.includes(s) ||
      p.politeJp.includes(s) ||
      s.includes(p.plainJp.split('・')[0]) ||
      s.includes(p.politeJp.split('・')[0])
  );
  if (matched) {
    return {
      input: s,
      plain: matched.plainJp,
      polite: matched.politeJp,
      honorific: matched.honorificJp,
      humble: matched.humbleJp,
      explanationVi: matched.noteVi,
    };
  }

  // Dynamic heuristic transformation for arbitrary Japanese sentences
  let polite = s;
  let plain = s;
  let honorific = s;
  let humble = s;

  if (s.endsWith('します') || s.endsWith('する')) {
    const base = s.replace(/(します|する)$/, '');
    plain = `${base}する`;
    polite = `${base}します`;
    honorific = `${base}なさいます`;
    humble = `${base}いたします`;
  } else if (s.endsWith('ます')) {
    const base = s.replace(/ます$/, '');
    plain = `${base}る (thể thường)`;
    polite = s;
    honorific = `お${base}になります`;
    humble = `お${base}いたします`;
  } else if (s.endsWith('です') || s.endsWith('だ')) {
    const base = s.replace(/(です|だ)$/, '');
    plain = `${base}だ`;
    polite = `${base}です`;
    honorific = `${base}でいらっしゃいます`;
    humble = `${base}でございます`;
  } else {
    polite = `${s}です`;
    honorific = `${s}でいらっしゃいます`;
    humble = `${s}でございます`;
  }

  return {
    input: s,
    plain,
    polite,
    honorific,
    humble,
    explanationVi:
      'Quy tắc chuyển đổi: 丁寧語 (です・ます) dùng hàng ngày; 尊敬語 (お〜になる / なさる) nâng hành động của khách hàng/cấp trên; 謙譲語 (お〜いたします / でございます) hạ hành động của bản thân.',
  };
}

// =========================================================================
// 5. JAPANESE COUNTERS VISUAL TRAINER (助数詞)
// =========================================================================
export interface CounterFamily {
  id: string;
  counter: string;
  reading: string;
  nameVi: string;
  usageVi: string;
  iconEmoji: string;
  items: Array<{ n: number; jp: string; reading: string; irregular: boolean }>;
  tipVi: string;
}

export const COUNTERS_CATALOG: CounterFamily[] = [
  {
    id: 'cnt-tsu',
    counter: '〜つ',
    reading: 'つ',
    nameVi: 'Đếm đồ vật nói chung (1–10)',
    usageVi: 'Dùng đa năng cho đồ vật không có hình dạng đặc thù, tuổi nhỏ hoặc gọi món.',
    iconEmoji: '📦',
    items: [
      { n: 1, jp: '一つ', reading: 'ひとつ', irregular: true },
      { n: 2, jp: '二つ', reading: 'ふたつ', irregular: true },
      { n: 3, jp: '三つ', reading: 'みっつ', irregular: true },
      { n: 4, jp: '四つ', reading: 'よっつ', irregular: true },
      { n: 5, jp: '五つ', reading: 'いつつ', irregular: true },
      { n: 6, jp: '六つ', reading: 'むっつ', irregular: true },
      { n: 7, jp: '七つ', reading: 'ななつ', irregular: true },
      { n: 8, jp: '八つ', reading: 'やっつ', irregular: true },
      { n: 9, jp: '九つ', reading: 'ここのつ', irregular: true },
      { n: 10, jp: '十', reading: 'とお', irregular: true },
    ],
    tipVi: 'Từ 11 trở lên không dùng 〜つ mà dùng số đếm bình thường (じゅういち...). Câu hỏi là 「いくつ」.',
  },
  {
    id: 'cnt-nin',
    counter: '〜人',
    reading: 'にん',
    nameVi: 'Đếm người',
    usageVi: 'Số thành viên gia đình, số khách đặt bàn nhà hàng, số sinh viên trong lớp.',
    iconEmoji: '👥',
    items: [
      { n: 1, jp: '一人', reading: 'ひとり', irregular: true },
      { n: 2, jp: '二人', reading: 'ふたり', irregular: true },
      { n: 3, jp: '三人', reading: 'さんにん', irregular: false },
      { n: 4, jp: '四人', reading: 'よにん', irregular: true },
      { n: 5, jp: '五人', reading: 'ごにん', irregular: false },
      { n: 6, jp: '六人', reading: 'ろくにん', irregular: false },
      { n: 7, jp: '七人', reading: 'しちにん・ななにん', irregular: false },
      { n: 8, jp: '八人', reading: 'はちにん', irregular: false },
      { n: 9, jp: '九人', reading: 'きゅうにん', irregular: false },
      { n: 10, jp: '十人', reading: 'じゅうにん', irregular: false },
    ],
    tipVi: 'Cực kỳ chú ý 3 số đặc biệt: 1 người = ひとり, 2 người = ふたり, 4 người = よにん (không đọc よんにん).',
  },
  {
    id: 'cnt-hon',
    counter: '〜本',
    reading: 'ほん',
    nameVi: 'Vật dài, hình trụ',
    usageVi: 'Bút, ô (dù), chai nước, cây xanh, chuối, chuyến tàu, cuộc điện thoại.',
    iconEmoji: '✏️',
    items: [
      { n: 1, jp: '一本', reading: 'いっぽん', irregular: true },
      { n: 2, jp: '二本', reading: 'にほん', irregular: false },
      { n: 3, jp: '三本', reading: 'さんぼん', irregular: true },
      { n: 4, jp: '四本', reading: 'よんほん', irregular: false },
      { n: 5, jp: '五本', reading: 'ごほん', irregular: false },
      { n: 6, jp: '六本', reading: 'ろっぽん', irregular: true },
      { n: 7, jp: '七本', reading: 'ななほん', irregular: false },
      { n: 8, jp: '八本', reading: 'はっぽん', irregular: true },
      { n: 9, jp: '九本', reading: 'きゅうほん', irregular: false },
      { n: 10, jp: '十本', reading: 'じゅっぽん', irregular: true },
    ],
    tipVi: 'Quy tắc vàng nhóm âm H: 1, 6, 8, 10 biến âm っ + ぽん; số 3 biến âm đục さんぼん; câu hỏi 「なんぼん」.',
  },
  {
    id: 'cnt-mai',
    counter: '〜枚',
    reading: 'まい',
    nameVi: 'Vật mỏng, phẳng',
    usageVi: 'Giấy, vé tàu, áo sơ mi, đĩa ăn, ảnh chụp, thẻ sinh viên, tem thư.',
    iconEmoji: '📄',
    items: [
      { n: 1, jp: '一枚', reading: 'いちまい', irregular: false },
      { n: 2, jp: '二枚', reading: 'にまい', irregular: false },
      { n: 3, jp: '三枚', reading: 'さんまい', irregular: false },
      { n: 4, jp: '四枚', reading: 'よんまい', irregular: false },
      { n: 5, jp: '五枚', reading: 'ごまい', irregular: false },
      { n: 6, jp: '六枚', reading: 'ろくまい', irregular: false },
      { n: 7, jp: '七枚', reading: 'ななまい', irregular: false },
      { n: 8, jp: '八枚', reading: 'はちまい', irregular: false },
      { n: 9, jp: '九枚', reading: 'きゅうまい', irregular: false },
      { n: 10, jp: '十枚', reading: 'じゅうまい', irregular: false },
    ],
    tipVi: 'Lượng từ dễ nhớ nhất vì KHÔNG có biến âm đặc biệt nào! Câu hỏi là 「なんまい」.',
  },
  {
    id: 'cnt-hiki',
    counter: '〜匹',
    reading: 'ひき',
    nameVi: 'Động vật nhỏ, cá, côn trùng',
    usageVi: 'Chó, mèo, cá, chuột, côn trùng (động vật lớn như voi/ngựa dùng 〜頭 とう).',
    iconEmoji: '🐱',
    items: [
      { n: 1, jp: '一匹', reading: 'いっぴき', irregular: true },
      { n: 2, jp: '二匹', reading: 'にひき', irregular: false },
      { n: 3, jp: '三匹', reading: 'さんびき', irregular: true },
      { n: 4, jp: '四匹', reading: 'よんひき', irregular: false },
      { n: 5, jp: '五匹', reading: 'ごひき', irregular: false },
      { n: 6, jp: '六匹', reading: 'ろっぴき', irregular: true },
      { n: 7, jp: '七匹', reading: 'ななひき', irregular: false },
      { n: 8, jp: '八匹', reading: 'はっぴき', irregular: true },
      { n: 9, jp: '九匹', reading: 'きゅうひき', irregular: false },
      { n: 10, jp: '十匹', reading: 'じゅっぴき', irregular: true },
    ],
    tipVi: 'Cùng quy luật biến âm như 〜本: 1, 6, 8, 10 → っぴき; 3 → さんびき; câu hỏi 「なんびき」.',
  },
  {
    id: 'cnt-dai',
    counter: '〜台',
    reading: 'だい',
    nameVi: 'Máy móc & Phương tiện',
    usageVi: 'Ô tô, xe đạp, máy tính, điện thoại, tivi, điều hòa, máy giặt.',
    iconEmoji: '💻',
    items: [
      { n: 1, jp: '一台', reading: 'いちだい', irregular: false },
      { n: 2, jp: '二台', reading: 'にだい', irregular: false },
      { n: 3, jp: '三台', reading: 'さんだい', irregular: false },
      { n: 4, jp: '四台', reading: 'よんだい', irregular: false },
      { n: 5, jp: '五台', reading: 'ごだい', irregular: false },
      { n: 6, jp: '六台', reading: 'ろくだい', irregular: false },
      { n: 7, jp: '七台', reading: 'ななだい', irregular: false },
      { n: 8, jp: '八台', reading: 'はちだい', irregular: false },
      { n: 9, jp: '九台', reading: 'きゅうだい', irregular: false },
      { n: 10, jp: '十台', reading: 'じゅうだい', irregular: false },
    ],
    tipVi: 'Không biến âm! Rất hay gặp trong bài nghe N5–N4 khi mua đồ điện tử hoặc hỏi số xe.',
  },
  {
    id: 'cnt-kai',
    counter: '〜階',
    reading: 'かい',
    nameVi: 'Số tầng lầu tòa nhà',
    usageVi: 'Hỏi vị trí phòng học, quầy hàng trong trung tâm thương mại, tầng công ty.',
    iconEmoji: '🏢',
    items: [
      { n: 1, jp: '一階', reading: 'いっかい', irregular: true },
      { n: 2, jp: '二階', reading: 'にかい', irregular: false },
      { n: 3, jp: '三階', reading: 'さんがい', irregular: true },
      { n: 4, jp: '四階', reading: 'よんかい', irregular: false },
      { n: 5, jp: '五階', reading: 'ごかい', irregular: false },
      { n: 6, jp: '六階', reading: 'ろっかい', irregular: true },
      { n: 7, jp: '七階', reading: 'ななかい', irregular: false },
      { n: 8, jp: '八階', reading: 'はっかい', irregular: true },
      { n: 9, jp: '九階', reading: 'きゅうかい', irregular: false },
      { n: 10, jp: '十階', reading: 'じゅっかい', irregular: true },
    ],
    tipVi: 'Chú ý tầng 3 đọc biến âm đục 「さんがい」 và câu hỏi 「なんがい」; 1, 6, 8, 10 có âm ngắt っ!',
  },
  {
    id: 'cnt-day',
    counter: '〜日',
    reading: 'か・にち',
    nameVi: 'Ngày trong tháng (Mùng 1–10)',
    usageVi: 'Nói ngày sinh nhật, hạn nộp báo cáo, ngày hẹn gặp, số ngày du lịch.',
    iconEmoji: '📅',
    items: [
      { n: 1, jp: '一日', reading: 'ついたち', irregular: true },
      { n: 2, jp: '二日', reading: 'ふつか', irregular: true },
      { n: 3, jp: '三日', reading: 'みっか', irregular: true },
      { n: 4, jp: '四日', reading: 'よっか', irregular: true },
      { n: 5, jp: '五日', reading: 'いつか', irregular: true },
      { n: 6, jp: '六日', reading: 'むいか', irregular: true },
      { n: 7, jp: '七日', reading: 'なのか', irregular: true },
      { n: 8, jp: '八日', reading: 'ようか', irregular: true },
      { n: 9, jp: '九日', reading: 'ここのか', irregular: true },
      { n: 10, jp: '十日', reading: 'とおか', irregular: true },
    ],
    tipVi: 'Cần thuộc lòng 10 ngày đầu + ngày 14 (じゅうよっか), 20 (はつか), 24 (にじゅうよっか)!',
  },
];

// =========================================================================
// 6. KANJI MINDMAP CLUSTERS & CONFUSABLE PAIR LAB
// =========================================================================
export const KANJI_MINDMAP_CLUSTERS = [
  {
    id: 'cl-tera',
    coreRadical: '寺 (TỰ — Chùa)',
    title: 'Nhóm chữ Hán cùng thành phần 「寺」',
    mnemonicVi: 'Chỉ khác đúng bộ thủ bên trái: Nhân đứng (侍), Tay cầm (持), Đi chờ (待), Mặt trời giờ giấc (時), Con trâu đặc biệt (特).',
    nodes: [
      { kanji: '待', hanViet: 'ĐÃI', meaningVi: 'Chờ đợi (待つ)', diffHint: 'Bộ Xích 彳 (bước chân đứng chờ)' },
      { kanji: '持', hanViet: 'TRÌ', meaningVi: 'Cầm, mang (持つ)', diffHint: 'Bộ Thủ 扌 (dùng tay cầm)' },
      { kanji: '時', hanViet: 'THỜI', meaningVi: 'Thời gian, giờ (時間)', diffHint: 'Bộ Nhật 日 (mặt trời chỉ giờ)' },
      { kanji: '特', hanViet: 'ĐẶC', meaningVi: 'Đặc biệt (特別)', diffHint: 'Bộ Ngưu 牜 (con trâu hiến tế đặc biệt)' },
      { kanji: '侍', hanViet: 'THỊ', meaningVi: 'Võ sĩ Samurai (侍)', diffHint: 'Bộ Nhân 亻 (người hầu cận)' },
    ],
  },
  {
    id: 'cl-ao',
    coreRadical: '青 (THANH — Xanh)',
    title: 'Nhóm chữ Hán cùng thành phần 「青」 (Âm On đều là セイ!)',
    mnemonicVi: 'Mẹo siêu hay: Đa số chữ chứa 「青」 đều đọc âm On là セイ (hoặc ジョウ): Trời nắng (晴), Nước trong (清), Tinh thần (精), Thỉnh cầu (請), Tình cảm (情).',
    nodes: [
      { kanji: '晴', hanViet: 'TÌNH', meaningVi: 'Trời nắng quang (晴れる)', diffHint: 'Bộ Nhật 日 (mặt trời sáng)' },
      { kanji: '清', hanViet: 'THANH', meaningVi: 'Trong sạch (清潔)', diffHint: 'Bộ Thủy 氵 (nước trong)' },
      { kanji: '精', hanViet: 'TINH', meaningVi: 'Tinh túy, tinh thần (精神)', diffHint: 'Bộ Mễ 米 (hạt gạo chọn lọc)' },
      { kanji: '請', hanViet: 'THỈNH', meaningVi: 'Thỉnh cầu, đăng ký (申請)', diffHint: 'Bộ Ngôn 言 (lời yêu cầu)' },
      { kanji: '情', hanViet: 'TÌNH', meaningVi: 'Tình cảm, thông tin (情報)', diffHint: 'Bộ Tâm 忄 (trái tim)' },
    ],
  },
  {
    id: 'cl-sue',
    coreRadical: '木 / 未 / 末 / 本',
    title: 'Bộ 4 chữ cực hay nhìn nhầm: 「木・本・未・末」',
    mnemonicVi: 'Nét ngang ở dưới cùng là GỐC (本); nét trên ngắn = CHƯA lớn hết (未); nét trên dài = NGỌN/CUỐI (末).',
    nodes: [
      { kanji: '木', hanViet: 'MỘC', meaningVi: 'Cây cối (木曜日)', diffHint: 'Gốc hình cái cây' },
      { kanji: '本', hanViet: 'BẢN', meaningVi: 'Sách, gốc rễ (日本)', diffHint: 'Nét gạch ở phần GỐC dưới cùng' },
      { kanji: '未', hanViet: 'VỊ', meaningVi: 'Chưa, tương lai (未来)', diffHint: 'Nét ngang TRÊN ngắn hơn nét dưới' },
      { kanji: '末', hanViet: 'MẠT', meaningVi: 'Cuối cùng (週末・月末)', diffHint: 'Nét ngang TRÊN dài hơn nét dưới' },
    ],
  },
  {
    id: 'cl-kou',
    coreRadical: '交 (GIAO) — 校・効・郊・絞',
    title: 'Nhóm chữ âm On 「コウ」 từ gốc 「交」',
    mnemonicVi: 'Trường học gỗ (校), Lực hiệu quả (効), Vùng ngoại ô (郊), Sợi chỉ vắt (絞).',
    nodes: [
      { kanji: '校', hanViet: 'HIỆU', meaningVi: 'Trường học (学校)', diffHint: 'Bộ Mộc 木' },
      { kanji: '効', hanViet: 'HIỆU', meaningVi: 'Hiệu quả (効果)', diffHint: 'Bộ Lực 力' },
      { kanji: '郊', hanViet: 'GIAO', meaningVi: 'Ngoại ô (郊外)', diffHint: 'Bộ Ấp 阝' },
      { kanji: '絞', hanViet: 'GIẢO', meaningVi: 'Vắt, thu hẹp (絞る)', diffHint: 'Bộ Mịch 糸' },
    ],
  },
];

export const CONFUSABLE_PAIRS = [
  {
    id: 'cp-1',
    level: 'N5',
    pairTitle: 'は vs が (Chủ đề vs Chủ ngữ nhấn mạnh)',
    leftLabel: 'は (Wa)',
    rightLabel: 'が (Ga)',
    differenceVi: '「は」 giới thiệu chủ đề chung hoặc nhấn mạnh phần đứng SAU nó; 「が」 nhấn mạnh chính chủ thể đứng TRƯỚC nó, hoặc dùng cho tồn tại (あります/います), thích/ghét, khả năng.',
    leftExample: '私は学生です。(Nói về tôi thì tôi là sinh viên)',
    rightExample: 'あそこに犬がいます。(Đằng kia có con chó)',
    quizPrompt: 'Ai là người đã làm bánh này? — 「私（　）作りました。」 (Nhấn mạnh CHÍNH TÔI)',
    quizOptions: ['が', 'は', 'を', 'に'],
    correctIndex: 0,
  },
  {
    id: 'cp-2',
    level: 'N5',
    pairTitle: 'に vs で (Nơi tồn tại vs Nơi diễn ra hành động)',
    leftLabel: 'に (Ni)',
    rightLabel: 'で (De)',
    differenceVi: 'Dùng 「に」 với động từ tĩnh/tồn tại (います, あります, 住んでいます); dùng 「で」 với động từ có hành động xảy ra tại địa điểm đó (勉強します, 食べます, 働きます).',
    leftExample: '教室に先生がいます。(Trong lớp có thầy giáo)',
    rightExample: '図書館で日本語を勉強します。(Học tiếng Nhật tại thư viện)',
    quizPrompt: '私は毎日カフェ（　）コーヒーを飲みます。',
    quizOptions: ['で', 'に', 'へ', 'を'],
    correctIndex: 0,
  },
  {
    id: 'cp-3',
    level: 'N4',
    pairTitle: '自動詞 vs 他動詞 (Tự động từ vs Tha động từ)',
    leftLabel: '自動詞 (が + Tự xảy ra)',
    rightLabel: '他動詞 (を + Người tác động)',
    differenceVi: 'Tự động từ đi với 「が」 diễn tả trạng thái tự biến đổi (ドアが開く); Tha động từ đi với 「を」 có chủ thể cố ý tác động (ドアを開ける).',
    leftExample: '風が吹いて、窓が閉まりました。(Gió thổi làm cửa sổ đóng lại)',
    rightExample: '寒いので、私が窓を閉めました。(Vì lạnh nên tôi đã đóng cửa sổ)',
    quizPrompt: '部屋の電気（　）消えました。(Đèn phòng tự tắt)',
    quizOptions: ['が', 'を', 'で', 'へ'],
    correctIndex: 0,
  },
  {
    id: 'cp-4',
    level: 'N4',
    pairTitle: 'あげる vs くれる vs もらう (Cho / Được cho / Nhận)',
    leftLabel: 'あげる (Mình cho người)',
    rightLabel: 'くれる (Người cho mình)',
    differenceVi: 'Khi người nhận là BẢN THÂN hoặc người nhà mình, TUYỆT ĐỐI dùng 「くれる」 (không bao giờ nói 友達が私にあげた).',
    leftExample: '私は友達に本をあげました。(Tôi tặng bạn sách)',
    rightExample: '友達が私に本をくれました。(Bạn tặng tôi sách)',
    quizPrompt: '誕生日に母が私に時計を（　　）。',
    quizOptions: ['くれました', 'あげました', 'もらいました', 'さしあげました'],
    correctIndex: 0,
  },
  {
    id: 'cp-5',
    level: 'N4',
    pairTitle: '〜ために vs 〜ように (Mục đích có chủ ý vs Trạng thái/Khả năng)',
    leftLabel: 'Vる(ý chí) / Nの + ために',
    rightLabel: 'V(khả năng) / Vない + ように',
    differenceVi: '「ために」 đi với động từ có ý chí kiểm soát được và cùng chủ ngữ; 「ように」 đi với động từ khả năng, phủ định (忘れないように) hoặc trạng thái không kiểm soát trực tiếp.',
    leftExample: '日本へ留学するために貯金しています。(Tiết kiệm để đi du học)',
    rightExample: '日本語が話せるように毎日練習します。(Luyện mỗi ngày để có thể nói được)',
    quizPrompt: '遅刻しない（　　）、早く家を出ました。',
    quizOptions: ['ように', 'ために', 'ばかりに', 'せいで'],
    correctIndex: 0,
  },
  {
    id: 'cp-6',
    level: 'N3',
    pairTitle: '〜おかげで vs 〜せいで (Nhờ có vs Tại vì)',
    leftLabel: 'おかげで (Kết quả TỐT)',
    rightLabel: 'せいで (Kết quả XẤU)',
    differenceVi: 'Cả hai đều chỉ nguyên nhân nhưng 「おかげで」 bày tỏ lòng biết ơn vì kết quả tích cực; 「せいで」 mang sắc thái đổ lỗi/tiếc nuối vì kết quả tiêu cực.',
    leftExample: '先生のおかげでN3に合格しました。(Nhờ thầy mà tôi đỗ N3)',
    rightExample: '雨のせいで試合が中止になった。(Tại mưa mà trận đấu bị hủy)',
    quizPrompt: '毎日SRSで復習した（　　）、漢字をたくさん覚えられた。',
    quizOptions: ['おかげで', 'せいで', 'くせに', 'ばかりに'],
    correctIndex: 0,
  },
  {
    id: 'cp-7',
    level: 'N3',
    pairTitle: '〜ばかり vs 〜ところ (Vừa mới — cảm giác vs tức thì)',
    leftLabel: 'Vたばかり (Cảm giác chủ quan)',
    rightLabel: 'Vたところ (Ngay tức thì)',
    differenceVi: '「Vたばかり」 dùng được cho việc đã qua vài tuần/tháng miễn người nói thấy còn mới (先月日本に来たばかり); 「Vたところ」 chỉ khoảnh khắc vừa dứt ngay lúc nói.',
    leftExample: '先月この会社に入ったばかりです。(Mới vào công ty tháng trước)',
    rightExample: '今ちょうど駅に着いたところです。(Đúng lúc vừa mới tới ga xong)',
    quizPrompt: '去年結婚した（　　）なので、まだ新婚気分です。',
    quizOptions: ['ばかり', 'ところ', '最中', 'とたん'],
    correctIndex: 0,
  },
  {
    id: 'cp-8',
    level: 'N2',
    pairTitle: '〜にかかわらず vs 〜にもかかわらず (Bất kể vs Mặc dù)',
    leftLabel: 'にかかわらず (Bất kể điều kiện)',
    rightLabel: 'にもかかわらず (Mặc dù thực tế)',
    differenceVi: '「にかかわらず」 mang nghĩa dù điều kiện là gì kết quả cũng không đổi (thời tiết, tuổi tác); 「にもかかわらず」 diễn tả sự trái ngược bất ngờ với thực tế đã xảy ra.',
    leftExample: '天候にかかわらず、予定通り出発します。(Bất kể thời tiết thế nào)',
    rightExample: '大雨にもかかわらず、大勢の人が集まった。(Mặc dù trời mưa to thế mà)',
    quizPrompt: '経験の有無（　　）、やる気のある方を募集します。',
    quizOptions: ['にかかわらず', 'にもかかわらず', 'に反して', 'に際して'],
    correctIndex: 0,
  },
];

// =========================================================================
// 7. KANJIVG STROKE ORDER SVG LOADER (ON-DEMAND CACHE + GRACEFUL FALLBACK)
// =========================================================================
export interface KanjiStrokeData {
  kanji: string;
  codeHex: string;
  source: 'kanjivg' | 'fallback_guide';
  strokeCount: number;
  paths: string[];
  rulesVi: string[];
}

export async function getKanjiStrokeData(char: string, expectedStrokeCount = 4): Promise<KanjiStrokeData> {
  const ch = char.trim().slice(0, 1);
  const isValidJapaneseChar = /^[\u3040-\u30FF\u4E00-\u9FFF]$/.test(ch);
  const codeHex = (isValidJapaneseChar ? ch.codePointAt(0) : 0x4e00)?.toString(16).padStart(5, '0') || '04e00';
  const rulesVi = [
    'Quy tắc 1: Viết từ TRÊN xuống DƯỚI, từ TRÁI sang PHẢI.',
    'Quy tắc 2: Nét NGANG trước, nét SỔ DỌC sau; nét PHẨY trái trước, nét MÁC phải sau.',
    'Quy tắc 3: Với chữ có khung bao (như 国, 日): viết nét ngoài trái → trên-phải → ruột bên trong → đóng nét đáy cuối cùng.',
  ];

  // Check local cache first (only for verified CJK/Kana characters — SEC-010)
  if (isValidJapaneseChar) try {
    if (!fs.existsSync(KANJIVG_CACHE_DIR)) {
      fs.mkdirSync(KANJIVG_CACHE_DIR, { recursive: true });
    }
    const cacheFile = path.join(KANJIVG_CACHE_DIR, `${codeHex}.json`);
    if (fs.existsSync(cacheFile)) {
      const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf8')) as { paths: string[] };
      if (Array.isArray(cached.paths) && cached.paths.length > 0) {
        return {
          kanji: ch,
          codeHex,
          source: 'kanjivg',
          strokeCount: cached.paths.length,
          paths: cached.paths,
          rulesVi,
        };
      }
    }

    // Fetch real KanjiVG SVG (CC BY-SA 3.0) with tight 3.5s timeout so API never hangs
    if (process.env.NODE_ENV !== 'test') {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      try {
        const resp = await fetch(
          `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${codeHex}.svg`,
          { signal: controller.signal }
        );
        if (resp.ok) {
          const svg = await resp.text();
          const paths: string[] = [];
          const re = /<path[^>]*\sd="([^"]+)"/g;
          let m: RegExpExecArray | null;
          while ((m = re.exec(svg)) !== null) {
            paths.push(m[1]);
          }
          if (paths.length > 0) {
            fs.writeFileSync(cacheFile, JSON.stringify({ paths }));
            return {
              kanji: ch,
              codeHex,
              source: 'kanjivg',
              strokeCount: paths.length,
              paths,
              rulesVi,
            };
          }
        }
      } catch {
        // Fallback smoothly if offline or GitHub unavailable
      } finally {
        clearTimeout(timer);
      }
    }
  } catch {
    // ignore filesystem errors
  }

  // Deterministic geometric fallback guide strokes (viewBox 0 0 109 109) when offline/test
  const count = Math.max(1, Math.min(20, expectedStrokeCount));
  const fallbackPaths: string[] = [];
  for (let i = 0; i < count; i++) {
    const y = 20 + Math.round((i / Math.max(1, count - 1)) * 68);
    if (i % 3 === 0) {
      fallbackPaths.push(`M 22,${y} C 45,${y - 2} 68,${y - 2} 88,${y}`);
    } else if (i % 3 === 1) {
      const x = 30 + ((i * 19) % 52);
      fallbackPaths.push(`M ${x},18 C ${x},42 ${x},68 ${x},92`);
    } else {
      const x = 28 + ((i * 17) % 44);
      fallbackPaths.push(`M ${x + 12},24 C ${x + 4},48 ${x - 4},72 ${x - 8},88`);
    }
  }

  return {
    kanji: ch,
    codeHex,
    source: 'fallback_guide',
    strokeCount: count,
    paths: fallbackPaths,
    rulesVi,
  };
}
