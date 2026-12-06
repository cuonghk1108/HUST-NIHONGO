import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './database.ts';
import {
  JLPT_LEVEL_SEEDS,
  type DialogueTuple,
  type GrammarTuple,
  type KanjiTuple,
  type UnitSeed,
  type VocabTuple,
} from './curriculum/types.ts';
import { N5_UNITS } from './curriculum/n5Data.ts';
import { N4_UNITS } from './curriculum/n4Data.ts';
import { N3_UNITS } from './curriculum/n3Data.ts';
import { N2_UNITS } from './curriculum/n2Data.ts';
import { N1_UNITS } from './curriculum/n1Data.ts';
import { EXTRA_GRAMMAR_N3, EXTRA_GRAMMAR_N2, EXTRA_GRAMMAR_N1 } from './curriculum/extraGrammarN3N2N1.ts';
import {
  SUPPLEMENTAL_VOCAB_BY_UNIT,
  SUPPLEMENTAL_GRAMMAR_BY_UNIT,
  EXPANDED_SHORT_GRAMMAR_EXPLANATIONS,
} from './curriculum/supplementalCurriculumData.ts';
import { N5_BOOK_KANJI_ALL, N5_BOOK_KANJI_BY_CHAR } from './curriculum/n5KanjiBookData.ts';
import { SKILL_EXERCISE_SEEDS, MOCK_TEST_SEEDS } from './curriculum/skillsAndExamsData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type CompactCatalogTuple = [
  string, // kanji
  string, // hiragana
  string, // katakana
  string, // romaji
  string, // meaningVi
  string, // pos
  string, // exampleJp
  string, // exampleVi
  string, // collocations
  string  // notes (Hán Việt + ngữ cảnh)
];

interface ExpandedVocabItem extends VocabTuple {
  collocations: string;
  notes: string;
}

const VOCAB_CATALOG_PATH = path.resolve(__dirname, 'curriculum', 'vocabCatalog.json');
const KANJI_CATALOG_PATH = path.resolve(__dirname, 'curriculum', 'kanjiCatalog.json');
const GRAMMAR_CATALOG_PATH = path.resolve(__dirname, 'curriculum', 'grammarCatalog.json');
const DIALOGUE_CATALOG_PATH = path.resolve(__dirname, 'curriculum', 'dialogueCatalog.json');

type CompactKanjiTuple = [
  string, // kanji
  string, // hanViet
  string, // onyomi
  string, // kunyomi
  string, // meaningVi
  string, // radical
  number, // strokes
  Array<[string, string, string]>, // compounds
  string, // exampleJp
  string  // exampleVi
];

let cachedExpandedCatalog: Record<string, CompactCatalogTuple[]> | null = null;
let cachedKanjiCatalog: Record<string, CompactKanjiTuple[]> | null = null;
let cachedGrammarCatalog: Record<string, GrammarTuple[]> | null = null;
let cachedDialogueCatalog: Record<string, DialogueTuple[]> | null = null;

function getExpandedVocabCatalog(): Record<string, CompactCatalogTuple[]> {
  if (!cachedExpandedCatalog) {
    if (fs.existsSync(VOCAB_CATALOG_PATH)) {
      cachedExpandedCatalog = JSON.parse(fs.readFileSync(VOCAB_CATALOG_PATH, 'utf8')) as Record<
        string,
        CompactCatalogTuple[]
      >;
    } else {
      cachedExpandedCatalog = {};
    }
  }
  return cachedExpandedCatalog;
}

function getExpandedKanjiCatalog(): Record<string, CompactKanjiTuple[]> {
  if (!cachedKanjiCatalog) {
    if (fs.existsSync(KANJI_CATALOG_PATH)) {
      cachedKanjiCatalog = JSON.parse(fs.readFileSync(KANJI_CATALOG_PATH, 'utf8')) as Record<
        string,
        CompactKanjiTuple[]
      >;
    } else {
      cachedKanjiCatalog = {};
    }
  }
  return cachedKanjiCatalog;
}

function getExpandedGrammarCatalog(): Record<string, GrammarTuple[]> {
  if (!cachedGrammarCatalog) {
    const base: Record<string, GrammarTuple[]> = fs.existsSync(GRAMMAR_CATALOG_PATH)
      ? (JSON.parse(fs.readFileSync(GRAMMAR_CATALOG_PATH, 'utf8')) as Record<string, GrammarTuple[]>)
      : {};

    // Distribute original HUST Nihongo N3, N2, N1 extra grammar cleanly across their units
    const spreadInto = (units: UnitSeed[], list: GrammarTuple[]) => {
      list.forEach((g, idx) => {
        const u = units[idx % units.length];
        if (!base[u.id]) base[u.id] = [];
        base[u.id].push(g);
      });
    };
    spreadInto(N3_UNITS, EXTRA_GRAMMAR_N3);
    spreadInto(N2_UNITS, EXTRA_GRAMMAR_N2);
    spreadInto(N1_UNITS, EXTRA_GRAMMAR_N1);
    cachedGrammarCatalog = base;
  }
  return cachedGrammarCatalog;
}

function getExpandedDialogueCatalog(): Record<string, DialogueTuple[]> {
  if (!cachedDialogueCatalog) {
    if (fs.existsSync(DIALOGUE_CATALOG_PATH)) {
      cachedDialogueCatalog = JSON.parse(fs.readFileSync(DIALOGUE_CATALOG_PATH, 'utf8')) as Record<
        string,
        DialogueTuple[]
      >;
    } else {
      cachedDialogueCatalog = {};
    }
  }
  return cachedDialogueCatalog;
}

function buildAllMergedKanjiByUnit(): Map<string, KanjiTuple[]> {
  const catalog = getExpandedKanjiCatalog();
  const result = new Map<string, KanjiTuple[]>();

  // Authoritative N5 track: exact 220 Kanji from Minna no Nihongo Shokyu I — Kanji I (Tập 1),
  // aligned seamlessly across unit-n5-01..unit-n5-25 in textbook order (#1 日 → #220 考).
  for (const unit of N5_UNITS) {
    result.set(unit.id, []);
  }
  for (const bk of N5_BOOK_KANJI_ALL) {
    const bucket = result.get(bk.n5UnitId);
    if (!bucket) continue;
    bucket.push({
      kanji: bk.kanji,
      hanViet: bk.hanViet,
      onyomi: bk.onyomi,
      kunyomi: bk.kunyomi,
      meaningVi: bk.meaningVi,
      radical: bk.radical,
      strokes: bk.strokeCount,
      compounds: bk.compounds,
      exampleJp: bk.exampleJp,
      exampleVi: bk.exampleVi,
    });
  }

  // N4–N1 levels keep their full distinct curated + catalog Kanji coverage without losing any unit items.
  const upperUnits = ALL_UNITS.filter((u) => u.levelCode !== 'N5');
  const upperSeen = new Set<string>();

  // Pass 1: claim each upper unit's curated core Kanji first
  for (const unit of upperUnits) {
    const arr: KanjiTuple[] = [];
    for (const k of unit.kanji) {
      if (upperSeen.has(k.kanji)) continue;
      upperSeen.add(k.kanji);
      arr.push(k);
    }
    result.set(unit.id, arr);
  }

  // Pass 2: add all remaining N4–N1 Kanji from kanjiCatalog.json into their designated unit
  const unitsByLevel = new Map<string, UnitSeed[]>();
  for (const u of upperUnits) {
    const list = unitsByLevel.get(u.levelCode) ?? [];
    list.push(u);
    unitsByLevel.set(u.levelCode, list);
  }

  for (const [levelCode, levelUnits] of unitsByLevel.entries()) {
    const unassigned: KanjiTuple[] = [];
    for (const u of levelUnits) {
      const extraTuples = catalog[u.id] ?? [];
      for (const t of extraTuples) {
        const ch = t[0];
        if (!ch || upperSeen.has(ch)) continue;
        upperSeen.add(ch);
        const item: KanjiTuple = {
          kanji: ch,
          hanViet: t[1],
          onyomi: t[2],
          kunyomi: t[3],
          meaningVi: t[4],
          radical: t[5],
          strokes: t[6],
          compounds: (t[7] || []).map((c) => ({ kanji: c[0], hiragana: c[1], meaning: c[2] })),
          exampleJp: t[8],
          exampleVi: t[9],
        };
        const bucket = result.get(u.id)!;
        if (levelCode === 'N4' && bucket.length >= 7) {
          unassigned.push(item);
        } else {
          bucket.push(item);
        }
      }
    }
    for (const item of unassigned) {
      let minUnit = levelUnits[0];
      for (const cand of levelUnits) {
        if ((result.get(cand.id)?.length ?? 0) < (result.get(minUnit.id)?.length ?? 0)) {
          minUnit = cand;
        }
      }
      result.get(minUnit.id)!.push(item);
    }
  }

  return result;
}

function getMergedUnitGrammar(unit: UnitSeed): GrammarTuple[] {
  const catalog = getExpandedGrammarCatalog();
  const extra = catalog[unit.id] ?? [];
  const supplemental = SUPPLEMENTAL_GRAMMAR_BY_UNIT[unit.id] ?? [];
  const seen = new Set<string>();
  const merged: GrammarTuple[] = [];
  for (const raw of [...unit.grammar, ...extra, ...supplemental]) {
    const key = raw.pattern.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const expandedExpl = EXPANDED_SHORT_GRAMMAR_EXPLANATIONS[raw.pattern];
    merged.push(expandedExpl ? { ...raw, explanation: expandedExpl } : raw);
  }
  return merged;
}

const GRAMMAR_CONFUSION_GROUPS: string[][] = [
  ['は', 'が', 'も', 'を', 'に', 'で', 'へ'],
  ['これ', 'それ', 'あれ', 'この', 'その', 'あの', 'ここ', 'そこ', 'あそこ'],
  ['から', 'ので', 'ため', 'せい', 'おかげ'],
  ['ために', 'ように', 'のに'],
  ['たら', 'ば', 'と', 'なら', '場合'],
  ['そう', 'よう', 'らしい', 'みたい', 'かも'],
  ['ばかり', 'ところ', 'はず', 'わけ'],
  ['てしまう', 'ておく', 'てある', 'ている', 'てみる'],
  ['あげ', 'もら', 'くれ'],
  ['尊敬', '謙譲', 'いらっしゃ', '参る', 'お～に'],
  ['にあたって', 'に際して', 'をめぐって', 'に対して', 'について'],
  ['につれて', 'に伴って', 'にしたがって', 'とともに'],
  ['にもかかわらず', 'ものの', 'わりに', 'くせに', 'のに'],
  ['ざるを得ない', '余儀なく', 'ないわけにはいかない', 'しかない'],
  ['わけだ', 'わけではない', 'わけがない', 'わけにはいかない'],
];

function buildGrammarExamples(
  g: GrammarTuple,
  unitDialogue: DialogueTuple[]
): Array<{ jp: string; vi: string }> {
  const list: Array<{ jp: string; vi: string }> = [{ jp: g.exampleJp, vi: g.exampleVi }];
  const norm = (s: string) => s.replace(/[\s。、？！?!.()（）「」]/g, '');

  // Try extracting a distinct 2nd real example from the grammar's own handcrafted fill-in-the-blank quiz!
  const answer = g.quizOptions[g.quizCorrectIndex] ?? '';
  if (answer && /(（\s*）|＿{2,})/.test(g.quizQuestion)) {
    let q = g.quizQuestion.trim();
    // Extract trailing Vietnamese translation inside (...) if present
    let viHint = '';
    const parenVi = q.match(/\(([^()]*[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀ-ỹ][^()]*)\)\s*$/);
    if (parenVi) {
      viHint = parenVi[1].trim();
      q = q.slice(0, parenVi.index).trim();
    }
    // Strip Vietnamese instruction prefix up to last colon before Japanese sentence
    if (q.includes(':')) {
      const afterColon = q.slice(q.lastIndexOf(':') + 1).trim();
      if (/[\u3040-\u30FF\u4E00-\u9FFF]/.test(afterColon)) {
        q = afterColon;
      }
    }
    const filledJp = q.replace(/（\s*）|＿{2,}/, answer).trim();
    const isDistinct =
      /[\u3040-\u30FF\u4E00-\u9FFF]/.test(filledJp) &&
      norm(filledJp) !== norm(g.exampleJp) &&
      (!viHint || norm(viHint) !== norm(g.exampleVi));
    if (isDistinct) {
      list.push({
        jp: filledJp,
        vi: viHint || `Ứng dụng mẫu 「${g.pattern}」 (${g.meaningVi}).`,
      });
    }
  }

  // If still only 1 example, match a distinct real line from the unit's cohesive dialogue
  if (list.length < 2 && unitDialogue.length > 0) {
    const picked = unitDialogue.find((d) => norm(d.jp) !== norm(g.exampleJp) && d.jp.length >= 8);
    if (picked) {
      list.push({ jp: picked.jp, vi: `${picked.vi} (Ngữ cảnh hội thoại bài học)` });
    }
  }

  return list;
}

function buildSimilarPatterns(current: GrammarTuple, allUnitGrammar: GrammarTuple[]): string[] {
  const out: string[] = [];
  const p = current.pattern;

  for (const grp of GRAMMAR_CONFUSION_GROUPS) {
    if (grp.some((tok) => p.includes(tok))) {
      for (const other of allUnitGrammar) {
        if (other.pattern !== p && grp.some((tok) => other.pattern.includes(tok))) {
          if (!out.includes(other.pattern)) out.push(other.pattern);
        }
      }
    }
  }

  for (const other of allUnitGrammar) {
    if (out.length >= 3) break;
    if (other.pattern !== p && !out.includes(other.pattern)) {
      out.push(other.pattern);
    }
  }

  return out.slice(0, 3);
}

function getMergedUnitDialogue(unit: UnitSeed): DialogueTuple[] {
  const catalog = getExpandedDialogueCatalog();
  const expanded = catalog[unit.id];
  return expanded && expanded.length >= unit.dialogue.length ? expanded : unit.dialogue;
}

function getMergedUnitVocab(unit: UnitSeed): ExpandedVocabItem[] {
  const catalog = getExpandedVocabCatalog();
  const byNumberKey = `unit-${unit.levelCode.toLowerCase()}-${String(unit.unitNumber).padStart(2, '0')}`;
  const extraTuples = catalog[unit.id] ?? catalog[byNumberKey] ?? [];

  // Map extra notes/collocations by kanji so curated core words also inherit Hán Việt notes
  const extraMetaByKanji = new Map<string, { collocations: string; notes: string }>();
  for (const t of extraTuples) {
    if (!extraMetaByKanji.has(t[0])) {
      extraMetaByKanji.set(t[0], { collocations: t[8] || '', notes: t[9] || '' });
    }
  }

  const seen = new Set<string>();
  const merged: ExpandedVocabItem[] = [];

  for (const v of unit.vocab) {
    const key = `${v.kanji}|${v.hiragana}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const meta = extraMetaByKanji.get(v.kanji);
    merged.push({
      ...v,
      collocations: meta?.collocations ?? '',
      notes: meta?.notes ?? '',
    });
  }

  for (const t of extraTuples) {
    const [kanji, hiragana, katakana, romaji, meaningVi, pos, exampleJp, exampleVi, collocations, notes] = t;
    const key = `${kanji}|${hiragana}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({
      kanji,
      hiragana,
      katakana: katakana || '',
      romaji,
      meaningVi,
      pos,
      exampleJp,
      exampleVi,
      collocations: collocations || '',
      notes: notes || '',
    });
  }

  for (const sv of SUPPLEMENTAL_VOCAB_BY_UNIT[unit.id] ?? []) {
    const key = `${sv.kanji}|${sv.hiragana}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({
      ...sv,
      katakana: sv.katakana ?? '',
      collocations: '',
      notes: `Từ vựng trọng tâm ${unit.levelCode}`,
    });
  }

  return merged;
}

const ALL_UNITS: UnitSeed[] = [...N5_UNITS, ...N4_UNITS, ...N3_UNITS, ...N2_UNITS, ...N1_UNITS];

interface LessonQuizQuestion {
  id: string;
  prompt: string;
  audioText?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

function deterministicHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffleOptionsWithAnswer(
  seedKey: string,
  options: [string, string, string, string],
  correctIndex: number
): { options: [string, string, string, string]; correctIndex: number } {
  const tagged = options.map((text, idx) => ({ text, isCorrect: idx === correctIndex }));
  let seed = deterministicHash(seedKey);
  for (let i = tagged.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = tagged[i];
    tagged[i] = tagged[j];
    tagged[j] = tmp;
  }
  return {
    options: [tagged[0].text, tagged[1].text, tagged[2].text, tagged[3].text],
    correctIndex: tagged.findIndex((item) => item.isCorrect),
  };
}

function pickDistractors(
  pool: string[],
  correct: string,
  seedKey: string
): [string, string, string] {
  const unique = Array.from(new Set(pool.filter((v) => v && v.trim() !== correct.trim())));
  let seed = deterministicHash(seedKey);
  for (let i = unique.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = unique[i];
    unique[i] = unique[j];
    unique[j] = tmp;
  }
  const fallback = ['Phương án khác A', 'Phương án khác B', 'Phương án khác C'];
  const out: string[] = [];
  for (const cand of unique) {
    if (out.length === 3) break;
    out.push(cand);
  }
  while (out.length < 3) {
    out.push(fallback[out.length]);
  }
  return [out[0], out[1], out[2]];
}

function buildLessonQuizzes(
  unit: UnitSeed,
  mergedVocab: ExpandedVocabItem[],
  mergedGrammar: GrammarTuple[],
  mergedKanji: KanjiTuple[],
  mergedDialogue: DialogueTuple[],
  levelVocabMeanings: string[],
  levelVocabReadings: string[],
  levelKanjiMeanings: string[],
  levelKanjiHanViet: string[]
): {
  vocabQuiz: LessonQuizQuestion[];
  grammarQuiz: LessonQuizQuestion[];
  kanjiQuiz: LessonQuizQuestion[];
  listeningQuiz: LessonQuizQuestion[];
} {
  // 1. Vocabulary lesson quiz (8 questions sampled across the unit's expanded vocab bank)
  const sampleStep = Math.max(1, Math.floor(mergedVocab.length / 8));
  const sampledVocab: ExpandedVocabItem[] = [];
  for (let i = 0; i < mergedVocab.length && sampledVocab.length < 8; i += sampleStep) {
    sampledVocab.push(mergedVocab[i]);
  }
  const vocabQuiz: LessonQuizQuestion[] = sampledVocab.map((v, idx) => {
    const qId = `${unit.id}-vq-${idx + 1}`;
    if (idx % 2 === 0) {
      const distractors = pickDistractors(
        [...mergedVocab.map((x) => x.meaningVi), ...levelVocabMeanings],
        v.meaningVi,
        qId
      );
      const shuffled = shuffleOptionsWithAnswer(qId, [v.meaningVi, ...distractors], 0);
      return {
        id: qId,
        prompt: `Nghĩa tiếng Việt đúng của từ 「${v.kanji}（${v.hiragana}）」 là gì?`,
        audioText: v.hiragana,
        options: shuffled.options,
        correctIndex: shuffled.correctIndex,
        explanation: `${v.kanji} (${v.hiragana} / ${v.romaji}) = ${v.meaningVi}. Ví dụ: ${v.exampleJp}`,
      };
    }
    const distractors = pickDistractors(
      [...mergedVocab.map((x) => x.hiragana), ...levelVocabReadings],
      v.hiragana,
      qId
    );
    const shuffled = shuffleOptionsWithAnswer(qId, [v.hiragana, ...distractors], 0);
    return {
      id: qId,
      prompt: `Cách đọc Hiragana đúng cho từ 「${v.kanji}」 (nghĩa: ${v.meaningVi}) là gì?`,
      options: shuffled.options,
      correctIndex: shuffled.correctIndex,
      explanation: `${v.kanji} đọc là ${v.hiragana} (${v.romaji}) — ${v.meaningVi}.`,
    };
  });

  // 2. Grammar lesson quiz (6 unit-specific grammar MCQ questions covering all unit patterns)
  const grammarSample = mergedGrammar.slice(0, 6);
  const grammarQuiz: LessonQuizQuestion[] = grammarSample.map((g, idx) => {
    const qId = `${unit.id}-gq-${idx + 1}`;
    const shuffled = shuffleOptionsWithAnswer(qId, g.quizOptions, g.quizCorrectIndex);
    return {
      id: qId,
      prompt: g.quizQuestion,
      options: shuffled.options,
      correctIndex: shuffled.correctIndex,
      explanation: `Mẫu ${g.pattern} (${g.meaningVi}): ${g.explanation} Ví dụ: ${g.exampleJp}`,
    };
  });
  if (grammarQuiz.length < 3 && mergedGrammar[0]) {
    const g0 = mergedGrammar[0];
    const qId = `${unit.id}-gq-${grammarQuiz.length + 1}`;
    const distractors = pickDistractors(
      [
        ...mergedGrammar.slice(1).map((x) => x.meaningVi),
        'Hành động xảy ra ngẫu nhiên không có chủ đích',
        'Liệt kê tuần tự hành động trong quá khứ',
        'Bày tỏ sự nghi ngờ tuyệt đối không thể xảy ra',
      ],
      g0.meaningVi,
      qId
    );
    const shuffled = shuffleOptionsWithAnswer(qId, [g0.meaningVi, ...distractors], 0);
    grammarQuiz.push({
      id: qId,
      prompt: `Ý nghĩa chính xác của mẫu ngữ pháp 「${g0.pattern}」 là gì?`,
      options: shuffled.options,
      correctIndex: shuffled.correctIndex,
      explanation: `${g0.pattern}: ${g0.meaningVi}. Cấu trúc: ${g0.structure}`,
    });
  }

  // 3. Kanji lesson quiz (6 unit-specific Kanji questions: Hán Việt + Compounds)
  const kanjiQuiz: LessonQuizQuestion[] = [];
  const kanjiSample = mergedKanji.slice(0, 4);
  kanjiSample.forEach((k, idx) => {
    const qId = `${unit.id}-kq-${idx + 1}`;
    const answerLabel = `${k.hanViet} (${k.meaningVi})`;
    const distractors = pickDistractors(
      [...mergedKanji.map((x) => `${x.hanViet} (${x.meaningVi})`), ...levelKanjiHanViet],
      answerLabel,
      qId
    );
    const shuffled = shuffleOptionsWithAnswer(qId, [answerLabel, ...distractors], 0);
    kanjiQuiz.push({
      id: qId,
      prompt: `Âm Hán Việt và ý nghĩa của chữ Hán 「${k.kanji}」 (Bộ: ${k.radical}, ${k.strokes} nét) là gì?`,
      options: shuffled.options,
      correctIndex: shuffled.correctIndex,
      explanation: `Chữ ${k.kanji} — Hán Việt: ${k.hanViet} (${k.meaningVi}). On: ${k.onyomi} | Kun: ${k.kunyomi}.`,
    });
  });
  const kanjiWithComps = mergedKanji.filter((k) => k.compounds && k.compounds.length > 0).slice(0, 2);
  kanjiWithComps.forEach((k0) => {
    const comp = k0.compounds[0];
    if (!comp) return;
    const qId = `${unit.id}-kq-${kanjiQuiz.length + 1}`;
    const distractors = pickDistractors(
      [...levelKanjiMeanings, ...mergedVocab.map((v) => v.meaningVi)],
      comp.meaning,
      qId
    );
    const shuffled = shuffleOptionsWithAnswer(qId, [comp.meaning, ...distractors], 0);
    kanjiQuiz.push({
      id: qId,
      prompt: `Từ ghép chứa chữ 「${k0.kanji}」 là 「${comp.kanji}（${comp.hiragana}）」 có nghĩa là gì?`,
      audioText: comp.hiragana,
      options: shuffled.options,
      correctIndex: shuffled.correctIndex,
      explanation: `${comp.kanji} (${comp.hiragana}) có nghĩa là "${comp.meaning}".`,
    });
  });

  // 4. Listening & Dialogue quiz (6 unit-specific multi-turn & audio vocabulary questions)
  const listeningQuiz: LessonQuizQuestion[] = [];
  mergedDialogue.slice(0, 4).forEach((line, idx) => {
    const qId = `${unit.id}-dq-${idx + 1}`;
    const otherMeanings = [
      ...mergedDialogue.filter((_, i) => i !== idx).map((d) => d.vi),
      ...mergedVocab.map((v) => v.exampleVi),
    ];
    const distractors = pickDistractors(otherMeanings, line.vi, qId);
    const shuffled = shuffleOptionsWithAnswer(qId, [line.vi, ...distractors], 0);
    listeningQuiz.push({
      id: qId,
      prompt: `Nghe câu thoại của ${line.speaker}: 「${line.jp}」. Chọn bản dịch tiếng Việt đúng nhất:`,
      audioText: line.reading || line.jp,
      options: shuffled.options,
      correctIndex: shuffled.correctIndex,
      explanation: `${line.jp} (${line.reading}) → "${line.vi}".`,
    });
  });
  const audioVocabIndices = [Math.min(5, mergedVocab.length - 1), Math.min(12, mergedVocab.length - 1)];
  for (const vIdx of audioVocabIndices) {
    const keyVocab = mergedVocab[vIdx];
    if (!keyVocab) continue;
    const qId = `${unit.id}-dq-${listeningQuiz.length + 1}`;
    const distractors = pickDistractors(
      [...mergedVocab.map((x) => x.meaningVi), ...levelVocabMeanings],
      keyVocab.meaningVi,
      qId
    );
    const shuffled = shuffleOptionsWithAnswer(qId, [keyVocab.meaningVi, ...distractors], 0);
    listeningQuiz.push({
      id: qId,
      prompt: `Nghe và chọn nghĩa của từ khóa trong bài 「${keyVocab.kanji}」:`,
      audioText: keyVocab.hiragana,
      options: shuffled.options,
      correctIndex: shuffled.correctIndex,
      explanation: `${keyVocab.kanji} (${keyVocab.hiragana}) nghĩa là "${keyVocab.meaningVi}".`,
    });
  }

  return { vocabQuiz, grammarQuiz, kanjiQuiz, listeningQuiz };
}

const STREAK_MILESTONES_SEED = [
  { id: 'ms-1', days: 1, title: 'Khởi hành (Day 1)', description: 'Hoàn thành ngày học hợp lệ đầu tiên trên HUST Nihongo.', badgeId: 'badge-streak-1', badgeIcon: 'flame-spark', xp: 10, coins: 10, rewardText: 'Huy hiệu Khởi hành + 10 XP' },
  { id: 'ms-3', days: 3, title: 'Giữ nhịp (3 Ngày)', description: 'Duy trì học tập liên tiếp 3 ngày không gián đoạn.', badgeId: 'badge-streak-3', badgeIcon: 'flame-warm', xp: 30, coins: 20, rewardText: 'Huy hiệu Giữ nhịp + 30 XP' },
  { id: 'ms-7', days: 7, title: 'Tuần lễ Vàng (7 Ngày)', description: 'Trọn 1 tuần rèn luyện tiếng Nhật đều đặn mỗi ngày.', badgeId: 'badge-streak-7', badgeIcon: 'trophy-bronze', xp: 70, coins: 50, rewardText: 'Huy hiệu Tuần lễ Vàng + 70 XP + 50 Coin' },
  { id: 'ms-14', days: 14, title: 'Thói quen Vững (14 Ngày)', description: 'Hai tuần liên tiếp hình thành thói quen học tự nhiên.', badgeId: 'badge-streak-14', badgeIcon: 'trophy-silver', xp: 120, coins: 100, rewardText: 'Huy hiệu Thói quen Vững + 120 XP' },
  { id: 'ms-30', days: 30, title: 'Chiến binh Tháng (30 Ngày)', description: '30 ngày kiên trì chinh phục Nhật ngữ.', badgeId: 'badge-streak-30', badgeIcon: 'crown-bronze', xp: 300, coins: 200, rewardText: 'Huy hiệu Chiến binh 30 ngày + 300 XP + 1 Streak Freeze', bonusFreeze: 1 },
  { id: 'ms-60', days: 60, title: 'Bền bỉ Bách khoa (60 Ngày)', description: 'Hai tháng duy trì ngọn lửa học tập không tắt.', badgeId: 'badge-streak-60', badgeIcon: 'crown-silver', xp: 600, coins: 350, rewardText: 'Huy hiệu Bền bỉ 60 ngày + 600 XP' },
  { id: 'ms-100', days: 100, title: 'Bách nhật Bất bại (100 Ngày)', description: 'Cột mốc 100 ngày học tiếng Nhật liên tục xuất sắc.', badgeId: 'badge-streak-100', badgeIcon: 'crown-gold', xp: 1000, coins: 600, rewardText: 'Danh hiệu Bách nhật Bất bại + 1.000 XP + 1 Streak Freeze', bonusFreeze: 1 },
  { id: 'ms-180', days: 180, title: 'Nửa năm Vượt trội (180 Ngày)', description: 'Nửa năm đồng hành mỗi ngày cùng HUST Nihongo.', badgeId: 'badge-streak-180', badgeIcon: 'diamond-red', xp: 1800, coins: 1000, rewardText: 'Danh hiệu Bậc thầy Kiên trì + 1.800 XP' },
  { id: 'ms-365', days: 365, title: 'Huyền thoại 365 Ngày', description: 'Trọn vẹn một năm 365 ngày học tiếng Nhật không bỏ lỡ.', badgeId: 'badge-streak-365', badgeIcon: 'legend-365', xp: 3650, coins: 2500, rewardText: 'Danh hiệu Huyền thoại HUST Nihongo + 3.650 XP + 2 Streak Freeze', bonusFreeze: 2 },
];

const ACHIEVEMENTS_SEED = [
  { id: 'ach-first-lesson', code: 'first_lesson', title: 'Bước chân Đầu tiên', description: 'Hoàn thành bài học đầu tiên có xác thực.', category: 'learning', icon: 'book-open', target: 1, xp: 50, coins: 20 },
  { id: 'ach-streak-7', code: 'streak_7', title: 'Ngọn lửa 7 Ngày', description: 'Đạt chuỗi học tập liên tiếp 7 ngày.', category: 'streak', icon: 'flame', target: 7, xp: 70, coins: 40 },
  { id: 'ach-streak-30', code: 'streak_30', title: 'Ngọn lửa 30 Ngày', description: 'Đạt chuỗi học tập liên tiếp 30 ngày.', category: 'streak', icon: 'flame', target: 30, xp: 300, coins: 150 },
  { id: 'ach-streak-100', code: 'streak_100', title: 'Bách nhật Kiên cường', description: 'Đạt chuỗi học tập liên tiếp 100 ngày.', category: 'streak', icon: 'crown', target: 100, xp: 1000, coins: 500 },
  { id: 'ach-streak-365', code: 'streak_365', title: 'Huyền thoại 365 Ngày', description: 'Đạt chuỗi học tập liên tiếp 365 ngày.', category: 'streak', icon: 'trophy', target: 365, xp: 3650, coins: 2000 },
  { id: 'ach-vocab-100', code: 'vocab_100', title: 'Kho từ 100', description: 'Học và ôn tập thành thạo 100 từ vựng.', category: 'vocabulary', icon: 'sparkles', target: 100, xp: 150, coins: 60 },
  { id: 'ach-vocab-500', code: 'vocab_500', title: 'Kho từ 500', description: 'Tích lũy 500 từ vựng tiếng Nhật qua SRS.', category: 'vocabulary', icon: 'layers', target: 500, xp: 400, coins: 200 },
  { id: 'ach-vocab-1000', code: 'vocab_1000', title: 'Bậc thầy 1.000 Từ', description: 'Làm chủ 1.000 từ vựng đa cấp độ.', category: 'vocabulary', icon: 'award', target: 1000, xp: 1000, coins: 500 },
  { id: 'ach-first-mock', code: 'first_mock_test', title: 'Chinh phục Thi thử', description: 'Hoàn thành bài thi thử JLPT đầu tiên.', category: 'exam', icon: 'clipboard-check', target: 1, xp: 120, coins: 60 },
  { id: 'ach-kanji-starter', code: 'kanji_starter', title: 'Khởi đầu Kanji', description: 'Hoàn thành 5 bài học Kanji hoặc luyện viết chữ Hán.', category: 'kanji', icon: 'pen-tool', target: 5, xp: 100, coins: 40 },
  { id: 'ach-grammar-master', code: 'grammar_master', title: 'Vững vàng Ngữ pháp', description: 'Hoàn thành 10 bài học ngữ pháp N5–N1.', category: 'grammar', icon: 'graduation-cap', target: 10, xp: 200, coins: 80 },
  { id: 'ach-game-master', code: 'game_master', title: 'Cao thủ Trò chơi', description: 'Hoàn thành 5 phiên trò chơi tương tác tiếng Nhật.', category: 'game', icon: 'gamepad-2', target: 5, xp: 150, coins: 75 },
];

const GAME_DEFINITIONS_SEED = [
  { id: 'game-01', code: 'word_match', title: 'Word Match', description: 'Ghép đôi từ tiếng Nhật với nghĩa tiếng Việt tương ứng trên bảng ghép cặp.', gameType: 'match_board', category: 'vocabulary', icon: 'link-2', rules: 'Chọn lần lượt 1 thẻ tiếng Nhật và 1 thẻ nghĩa tiếng Việt khớp nhau. Sai trừ điểm combo.', xp: 25 },
  { id: 'game-02', code: 'flashcard_rush', title: 'Flashcard Rush', description: 'Lật và chốt nghĩa tốc độ cao trong 45 giây với hiệu ứng tăng nhịp combo.', gameType: 'timed_flash', category: 'speed', icon: 'zap', rules: 'Phán đoán nhanh nghĩa của thẻ từ đang chạy trước khi hết giờ đếm ngược.', xp: 30 },
  { id: 'game-03', code: 'speed_vocab', title: 'Speed Vocabulary', description: 'Trả lời liên hoàn 8 câu từ vựng dưới áp lực đồng hồ từng câu 8 giây.', gameType: 'per_question_timer', category: 'speed', icon: 'timer', rules: 'Mỗi câu chỉ có 8 giây phản xạ. Trả lời càng nhanh điểm thưởng càng cao.', xp: 30 },
  { id: 'game-04', code: 'memory_flip', title: 'Memory Card Flip', description: 'Lật tìm 6 cặp thẻ ẩn ghi nhớ vị trí Kanji – Nghĩa trên lưới 4×3.', gameType: 'memory_grid', category: 'memory', icon: 'grid-3x3', rules: 'Lật tối đa 2 thẻ mỗi lượt để tìm đủ 6 cặp trùng khớp với số lượt ít nhất.', xp: 30 },
  { id: 'game-05', code: 'listen_pick', title: 'Listen & Pick', description: 'Nghe phát âm tiếng Nhật ẩn mặt chữ và chọn đúng từ tương ứng.', gameType: 'blind_audio', category: 'listening', icon: 'headphones', rules: 'Chạm nút nghe phát âm (có thể nghe lại tốc độ chậm) và chọn đáp án đúng.', xp: 30 },
  { id: 'game-06', code: 'word_builder', title: 'Word Builder', description: 'Ghép các ô Hiragana rời rạc thành cách đọc chuẩn của từ tiếng Nhật.', gameType: 'tile_builder', category: 'vocabulary', icon: 'blocks', rules: 'Chạm từng mảnh Kana theo đúng thứ tự để tạo thành từ hoàn chỉnh.', xp: 35 },
  { id: 'game-07', code: 'kanji_match', title: 'Kanji Match', description: 'Ghép chữ Kanji với âm Hán Việt, âm On/Kun và ý nghĩa chuẩn.', gameType: 'kanji_quiz', category: 'kanji', icon: 'languages', rules: 'Nhận diện chính xác chữ Hán qua nghĩa và bộ thủ để đạt chuỗi combo.', xp: 35 },
  { id: 'game-08', code: 'meaning_sprint', title: 'Meaning Sprint', description: 'Chạy nước rút 10 câu dịch nghĩa hai chiều Nhật→Việt & Việt→Nhật.', gameType: 'bidirectional_sprint', category: 'speed', icon: 'rocket', rules: 'Hoàn thành chặng nước rút 10 câu liên tiếp với độ chính xác cao nhất.', xp: 30 },
  { id: 'game-09', code: 'sentence_master', title: 'Sentence Master', description: 'Sắp xếp các mảnh từ bị đảo lộn thành câu tiếng Nhật đúng ngữ pháp.', gameType: 'sentence_reorder', category: 'grammar', icon: 'align-left', rules: 'Chọn tuần tự các mảnh cụm từ để hoàn thiện câu chuẩn cấu trúc Nhật ngữ.', xp: 40 },
  { id: 'game-10', code: 'word_hunt', title: 'Word Hunt', description: 'Truy tìm chữ Kanji hoặc từ mục tiêu ẩn giữa ma trận ký tự Nhật 4×4.', gameType: 'matrix_hunt', category: 'vocabulary', icon: 'search', rules: 'Tìm và nhấn đúng ô chứa ký tự mục tiêu ẩn trong bảng ma trận.', xp: 30 },
  { id: 'game-11', code: 'image_to_word', title: 'Image to Word', description: 'Nhìn biểu tượng trực quan và ngữ cảnh chủ đề để chọn đúng từ tiếng Nhật.', gameType: 'visual_context', category: 'vocabulary', icon: 'image', rules: 'Quan sát biểu tượng minh họa và gợi ý bối cảnh để chọn từ vựng tương khớp.', xp: 25 },
  { id: 'game-12', code: 'survival_mode', title: 'Survival Mode', description: 'Thử thách sinh tồn với đúng 3 mạng (♥ ♥ ♥) — sai 3 lần lập tức dừng cuộc chơi.', gameType: 'survival_hearts', category: 'challenge', icon: 'heart', rules: 'Bạn có 3 trái tim sinh tồn. Vượt qua càng nhiều câu liên tiếp điểm thưởng càng cao.', xp: 45 },
  { id: 'game-13', code: 'boss_battle', title: 'Boss Battle', description: 'Đánh bại Boss Học thuật bằng sát thương từ mỗi câu trả lời chuẩn xác và combo.', gameType: 'boss_hp', category: 'challenge', icon: 'swords', rules: 'Trả lời đúng gây sát thương lên thanh máu Boss; trả lời sai bạn sẽ bị mất HP.', xp: 50 },
  { id: 'game-14', code: 'daily_quest', title: 'Daily Quest Game', description: 'Thử thách tổng hợp hằng ngày kết hợp Từ vựng, Ngữ pháp, Kanji và Nghe.', gameType: 'daily_mix', category: 'daily', icon: 'calendar-check', rules: 'Chinh phục bộ câu hỏi hỗn hợp xoay vòng theo ngày để nhận thưởng Daily Quest.', xp: 35 },
  { id: 'game-15', code: 'vocab_battle', title: 'Vocab Battle', description: 'Đấu điểm đối kháng từng hiệp với AI Bot tốc độ cao theo cấp độ JLPT.', gameType: 'bot_duel', category: 'challenge', icon: 'shield', rules: 'Mỗi câu trả lời đúng và nhanh hơn AI Bot sẽ cộng điểm dẫn trước qua 6 hiệp đấu.', xp: 40 },
  { id: 'game-16', code: 'grammar_detective', title: 'Grammar Detective', description: 'Thám tử ngữ pháp: phân tích câu và phát hiện trợ từ / chia thể phù hợp nhất.', gameType: 'grammar_case', category: 'grammar', icon: 'microscope', rules: 'Đọc manh mối câu ví dụ và chọn mảnh ngữ pháp đúng để phá án.', xp: 40 },
  { id: 'game-17', code: 'typo_spotter', title: 'Typo Spotter', description: 'Truy tìm chữ đọc sai chính tả Kana / trường âm / âm ngắt trong 4 phương án.', gameType: 'typo_find', category: 'kanji', icon: 'eye', rules: 'Quan sát kỹ trường âm và âm ngắt để chỉ ra duy nhất phương án bị sai lỗi đọc.', xp: 35 },
  { id: 'game-18', code: 'word_snake', title: 'Word Snake (Shiritori)', description: 'Trò chơi nối đuôi âm tiết truyền thống Shiritori của Nhật Bản.', gameType: 'shiritori_chain', category: 'vocabulary', icon: 'waypoints', rules: 'Chọn từ bắt đầu bằng chữ cái Hiragana cuối cùng của từ đứng trước để kéo dài chuỗi rắn.', xp: 35 },
];

export function runSeeds(): void {
  db.transaction(() => {
    // 1. Seed JLPT Levels (N5 - N1)
    for (const lvl of JLPT_LEVEL_SEEDS) {
      db.run(
        `INSERT OR REPLACE INTO jlpt_levels
          (id, code, name, tagline, description, reference_note, target_vocab, target_kanji, target_grammar, total_units, outcomes_json, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        lvl.id,
        lvl.code,
        lvl.name,
        lvl.tagline,
        lvl.description,
        lvl.referenceNote,
        lvl.targetVocab,
        lvl.targetKanji,
        lvl.targetGrammar,
        lvl.totalUnits,
        JSON.stringify(lvl.outcomes)
      );
    }

    // Build distractor pools grouped by level
    const vocabMeaningsByLevel = new Map<string, string[]>();
    const vocabReadingsByLevel = new Map<string, string[]>();
    const kanjiMeaningsByLevel = new Map<string, string[]>();
    const kanjiHanVietByLevel = new Map<string, string[]>();
    for (const unit of ALL_UNITS) {
      const vm = vocabMeaningsByLevel.get(unit.levelId) ?? [];
      const vr = vocabReadingsByLevel.get(unit.levelId) ?? [];
      const km = kanjiMeaningsByLevel.get(unit.levelId) ?? [];
      const kh = kanjiHanVietByLevel.get(unit.levelId) ?? [];
      unit.vocab.forEach((v) => {
        vm.push(v.meaningVi);
        vr.push(v.hiragana);
      });
      unit.kanji.forEach((k) => {
        km.push(k.meaningVi);
        kh.push(`${k.hanViet} (${k.meaningVi})`);
      });
      vocabMeaningsByLevel.set(unit.levelId, vm);
      vocabReadingsByLevel.set(unit.levelId, vr);
      kanjiMeaningsByLevel.set(unit.levelId, km);
      kanjiHanVietByLevel.set(unit.levelId, kh);
    }

    // Remove legacy unit/lesson IDs that don't match our clean unified N5-N1 IDs if orphaned
    // (only remove non-matching curriculum rows if they aren't referenced by completions)
    const validUnitIds = new Set(ALL_UNITS.map((u) => u.id));
    const existingUnits = db.all<{ id: string }>('SELECT id FROM curriculum_units');
    for (const eu of existingUnits) {
      if (!validUnitIds.has(eu.id)) {
        const hasEvents = db.get<{ c: number }>(
          `SELECT COUNT(*) as c FROM lesson_completion_events lce
           JOIN lessons l ON l.id = lce.lesson_id WHERE l.unit_id = ?`,
          eu.id
        );
        if (!hasEvents || hasEvents.c === 0) {
          db.run('DELETE FROM curriculum_units WHERE id = ?', eu.id);
        }
      }
    }

    // 2. Seed all 87 Curriculum Units, 348 Lessons, 5,600+ Vocab, 530+ Grammar, 2,200+ Kanji, 580+ Dialogue lines
    const xpByLevel: Record<string, number> = { N5: 25, N4: 30, N3: 35, N2: 40, N1: 50 };
    const durationByLevel: Record<string, number> = { N5: 10, N4: 12, N3: 15, N2: 18, N1: 20 };
    const mergedKanjiByUnit = buildAllMergedKanjiByUnit();
    // Clean stale kanji rows before atomic re-seed so re-oriented N5 220-Kanji units stay exact
    db.run('DELETE FROM kanji_items');

    for (const unit of ALL_UNITS) {
      const mergedVocab = getMergedUnitVocab(unit);
      const mergedGrammar = getMergedUnitGrammar(unit);
      const mergedKanji = mergedKanjiByUnit.get(unit.id) ?? unit.kanji;
      const mergedDialogue = getMergedUnitDialogue(unit);

      db.run(
        `INSERT OR REPLACE INTO curriculum_units
          (id, level_id, unit_number, title, description, topic, source_attribution, dialogue_json, order_index)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        unit.id,
        unit.levelId,
        unit.unitNumber,
        unit.title,
        unit.description,
        unit.topic,
        unit.sourceAttribution,
        JSON.stringify(mergedDialogue),
        unit.unitNumber
      );

      const quizzes = buildLessonQuizzes(
        unit,
        mergedVocab,
        mergedGrammar,
        mergedKanji,
        mergedDialogue,
        vocabMeaningsByLevel.get(unit.levelId) ?? [],
        vocabReadingsByLevel.get(unit.levelId) ?? [],
        kanjiMeaningsByLevel.get(unit.levelId) ?? [],
        kanjiHanVietByLevel.get(unit.levelId) ?? []
      );

      const baseXp = xpByLevel[unit.levelCode] ?? 25;
      const baseDur = durationByLevel[unit.levelCode] ?? 12;

      const lessonDefs = [
        {
          id: `${unit.id}-l1-vocab`,
          number: 1,
          title: `Từ vựng: ${unit.topic}`,
          type: 'vocabulary',
          xp: baseXp,
          duration: baseDur,
          quiz: quizzes.vocabQuiz,
        },
        {
          id: `${unit.id}-l2-grammar`,
          number: 2,
          title: `Ngữ pháp: ${unit.topic}`,
          type: 'grammar',
          xp: baseXp + 5,
          duration: baseDur + 3,
          quiz: quizzes.grammarQuiz,
        },
        {
          id: `${unit.id}-l3-kanji`,
          number: 3,
          title: `Kanji: ${mergedKanji.slice(0, 4).map((k) => k.kanji).join('・')}${mergedKanji.length > 4 ? ` (+${mergedKanji.length - 4})` : ''}`,
          type: 'kanji',
          xp: baseXp + 5,
          duration: baseDur,
          quiz: quizzes.kanjiQuiz,
        },
        {
          id: `${unit.id}-l4-listening`,
          number: 4,
          title: `Hội thoại & Nghe hiểu: ${unit.topic}`,
          type: 'listening',
          xp: baseXp + 10,
          duration: baseDur + 2,
          quiz: quizzes.listeningQuiz,
        },
      ];

      for (const l of lessonDefs) {
        db.run(
          `INSERT OR REPLACE INTO lessons
            (id, unit_id, lesson_number, title, lesson_type, estimated_minutes, xp_reward, completion_rule, min_pass_score, quiz_json, order_index)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'min_quiz_score_60', 60, ?, ?)`,
          l.id,
          unit.id,
          l.number,
          l.title,
          l.type,
          l.duration,
          l.xp,
          JSON.stringify(l.quiz),
          l.number
        );
      }

      mergedVocab.forEach((v, idx) => {
        const vid = `${unit.id}-v${idx + 1}`;
        db.run(
          `INSERT OR REPLACE INTO vocabulary_items
            (id, level_id, unit_id, kanji, hiragana, katakana, furigana, romaji, vietnamese_meaning, part_of_speech, topic, example_japanese, example_reading, example_vietnamese, collocations, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          vid,
          unit.levelId,
          unit.id,
          v.kanji,
          v.hiragana,
          v.katakana ?? '',
          `${v.kanji}（${v.hiragana}）`,
          v.romaji,
          v.meaningVi,
          v.pos,
          unit.topic,
          v.exampleJp,
          v.hiragana,
          v.exampleVi,
          v.collocations ?? '',
          v.notes ?? ''
        );
      });

      mergedGrammar.forEach((g, idx) => {
        const gid = `${unit.id}-g${idx + 1}`;
        const richExamples = buildGrammarExamples(g, mergedDialogue);
        const similarPatterns = buildSimilarPatterns(g, mergedGrammar);
        db.run(
          `INSERT OR REPLACE INTO grammar_points
            (id, level_id, unit_id, pattern, meaning_vi, structure, vietnamese_explanation, context, examples_json, similar_patterns_json, common_mistakes, exercise_json, order_index)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          gid,
          unit.levelId,
          unit.id,
          g.pattern,
          g.meaningVi,
          g.structure,
          g.explanation,
          unit.topic,
          JSON.stringify(richExamples),
          JSON.stringify(similarPatterns),
          g.mistake,
          JSON.stringify({
            prompt: g.quizQuestion,
            options: g.quizOptions,
            correctIndex: g.quizCorrectIndex,
          }),
          idx + 1
        );
      });

      mergedKanji.forEach((k, idx) => {
        const kid = `${unit.id}-k${idx + 1}`;
        const bookMeta = N5_BOOK_KANJI_BY_CHAR.get(k.kanji);
        db.run(
          `INSERT OR REPLACE INTO kanji_items
            (id, level_id, unit_id, kanji, han_viet, onyomi, kunyomi, meaning_vi, radicals, stroke_count, stroke_order_svg, compound_words_json, example_japanese, example_vietnamese, mnemonic_vi, structure_type, components_json, book_unit, book_number, pictogram_key)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          kid,
          unit.levelId,
          unit.id,
          k.kanji,
          k.hanViet,
          k.onyomi,
          k.kunyomi,
          k.meaningVi,
          k.radical,
          k.strokes,
          JSON.stringify(k.compounds),
          k.exampleJp,
          k.exampleVi,
          bookMeta?.visualMnemonic ?? '',
          bookMeta?.structureType ?? '',
          JSON.stringify(bookMeta?.components ?? []),
          unit.levelCode === 'N5' ? (bookMeta?.bookUnit ?? null) : null,
          unit.levelCode === 'N5' ? (bookMeta?.bookNumber ?? null) : null,
          bookMeta?.pictogramKey ?? ''
        );
      });
    }

    // 3. Seed 40 Skill Exercises (Listening, Reading, Writing, Speaking across N5-N1)
    SKILL_EXERCISE_SEEDS.forEach((sk, idx) => {
      db.run(
        `INSERT OR REPLACE INTO skill_exercises
          (id, level_id, skill_type, title, topic, payload_json, order_index)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        sk.id,
        sk.levelId,
        sk.skillType,
        sk.title,
        sk.description,
        JSON.stringify({ ...sk.content, xpReward: sk.xpReward, description: sk.description }),
        idx + 1
      );
    });

    // 4. Seed 10 JLPT Mock Tests (2 full sets per level: Đề chuẩn số 1 + Đề luyện tập số 2 cho N5-N1)
    for (const mt of MOCK_TEST_SEEDS) {
      const shuffledQuestions = mt.questions.map((q) => {
        const sh = shuffleOptionsWithAnswer(q.id, q.options, q.correctIndex);
        return { ...q, options: sh.options, correctIndex: sh.correctIndex };
      });
      const passScore180 = Math.round((mt.passingScore / 100) * 180);
      db.run(
        `INSERT OR REPLACE INTO mock_tests
          (id, level_id, title, description, duration_minutes, pass_score, max_score, questions_json, is_active)
         VALUES (?, ?, ?, ?, ?, ?, 180, ?, 1)`,
        mt.id,
        mt.levelId,
        mt.title,
        mt.description,
        mt.durationMinutes,
        passScore180,
        JSON.stringify(shuffledQuestions)
      );

      // Generate Set B (Đề thi thử số 2) directly from the expanded level vocab, grammar & dialogue banks
      const lvlCode = mt.levelId.replace('lvl-', '').toUpperCase();
      const lvlUnits = ALL_UNITS.filter((u) => u.levelCode === lvlCode);
      const setBQuestions: Array<{
        id: string;
        section: 'vocabulary' | 'grammar' | 'reading' | 'listening';
        prompt: string;
        passage?: string;
        audioText?: string;
        options: [string, string, string, string];
        correctIndex: number;
        explanation: string;
      }> = [];

      // 3 Vocabulary questions
      lvlUnits.slice(0, 3).forEach((u, i) => {
        const vList = getMergedUnitVocab(u);
        const v = vList[Math.min(10 + i * 3, vList.length - 1)] || vList[0];
        const qId = `${mt.id}-b-v${i + 1}`;
        const dist = pickDistractors(vocabMeaningsByLevel.get(mt.levelId) ?? [], v.meaningVi, qId);
        const sh = shuffleOptionsWithAnswer(qId, [v.meaningVi, ...dist], 0);
        setBQuestions.push({
          id: qId,
          section: 'vocabulary',
          prompt: `Chọn nghĩa tiếng Việt đúng của từ 「${v.kanji}（${v.hiragana}）」:`,
          options: sh.options,
          correctIndex: sh.correctIndex,
          explanation: `${v.kanji} (${v.hiragana}) nghĩa là "${v.meaningVi}".`,
        });
      });

      // 3 Grammar questions
      lvlUnits.slice(2, 5).forEach((u, i) => {
        const gList = getMergedUnitGrammar(u);
        const g = gList[Math.min(2, gList.length - 1)] || gList[0];
        const qId = `${mt.id}-b-g${i + 1}`;
        const sh = shuffleOptionsWithAnswer(qId, g.quizOptions, g.quizCorrectIndex);
        setBQuestions.push({
          id: qId,
          section: 'grammar',
          prompt: g.quizQuestion,
          options: sh.options,
          correctIndex: sh.correctIndex,
          explanation: `${g.pattern} (${g.meaningVi}): ${g.explanation}`,
        });
      });

      // 3 Reading questions
      lvlUnits.slice(4, 7).forEach((u, i) => {
        const dList = getMergedUnitDialogue(u);
        const passage = dList.slice(0, 3).map((d) => `${d.speaker}: ${d.jp}`).join('\n');
        const target = dList[1] || dList[0];
        const qId = `${mt.id}-b-r${i + 1}`;
        const dist = pickDistractors(
          [...dList.filter((x) => x !== target).map((x) => x.vi), ...(vocabMeaningsByLevel.get(mt.levelId) ?? [])],
          target.vi,
          qId
        );
        const sh = shuffleOptionsWithAnswer(qId, [target.vi, ...dist], 0);
        setBQuestions.push({
          id: qId,
          section: 'reading',
          passage,
          prompt: `Theo đoạn hội thoại trên, ý nào diễn đạt đúng phát biểu của ${target.speaker}?`,
          options: sh.options,
          correctIndex: sh.correctIndex,
          explanation: `${target.jp} → "${target.vi}".`,
        });
      });

      // 3 Listening questions
      lvlUnits.slice(6, 9).forEach((u, i) => {
        const dList = getMergedUnitDialogue(u);
        const target = dList[0];
        const qId = `${mt.id}-b-l${i + 1}`;
        const dist = pickDistractors(
          [...dList.slice(1).map((x) => x.vi), ...(vocabMeaningsByLevel.get(mt.levelId) ?? [])],
          target.vi,
          qId
        );
        const sh = shuffleOptionsWithAnswer(qId, [target.vi, ...dist], 0);
        setBQuestions.push({
          id: qId,
          section: 'listening',
          audioText: target.reading || target.jp,
          prompt: `Nghe câu thoại của ${target.speaker} và chọn ý nghĩa chính xác nhất:`,
          options: sh.options,
          correctIndex: sh.correctIndex,
          explanation: `${target.jp} (${target.reading}) → "${target.vi}".`,
        });
      });

      db.run(
        `INSERT OR REPLACE INTO mock_tests
          (id, level_id, title, description, duration_minutes, pass_score, max_score, questions_json, is_active)
         VALUES (?, ?, ?, ?, ?, ?, 180, ?, 1)`,
        `${mt.id}-b`,
        mt.levelId,
        `Đề thi thử JLPT ${lvlCode} — Bộ đề 2 (Tổng hợp mở rộng)`,
        `Bộ đề luyện tập số 2 chuẩn cấu trúc 4 phần ${lvlCode} có cảnh báo điểm liệt từng phần (<19/60) và biểu đồ Radar.`,
        mt.durationMinutes,
        passScore180,
        JSON.stringify(setBQuestions)
      );
    }

    // 5. Seed 9 Streak Milestones
    for (const ms of STREAK_MILESTONES_SEED) {
      db.run(
        `INSERT OR REPLACE INTO streak_milestones
          (id, milestone_days, title, description, xp_reward, coin_reward, badge_id, badge_icon, reward_config_json, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        ms.id,
        ms.days,
        ms.title,
        ms.description,
        ms.xp,
        ms.coins,
        ms.badgeId,
        ms.badgeIcon,
        JSON.stringify({ rewardText: ms.rewardText, bonusFreeze: ms.bonusFreeze ?? 0 })
      );
    }

    // 6. Seed 12 Achievements (prune legacy unreferenced achievements)
    const validAchCodes = new Set(ACHIEVEMENTS_SEED.map((a) => a.code));
    const existingAchs = db.all<{ id: string; code: string }>('SELECT id, code FROM achievements');
    for (const ea of existingAchs) {
      if (!validAchCodes.has(ea.code)) {
        db.run('DELETE FROM achievements WHERE id = ?', ea.id);
      }
    }
    for (const ach of ACHIEVEMENTS_SEED) {
      db.run(
        `INSERT OR REPLACE INTO achievements
          (id, code, title, description, category, target_value, xp_reward, coin_reward, badge_icon)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ach.id,
        ach.code,
        ach.title,
        ach.description,
        ach.category,
        ach.target,
        ach.xp,
        ach.coins,
        ach.icon
      );
    }

    // 7. Seed 18 Distinct Game Definitions (all counts_for_streak = 0)
    // Remove legacy game codes if any
    const validGameCodes = new Set(GAME_DEFINITIONS_SEED.map((g) => g.code));
    const existingGames = db.all<{ id: string; code: string }>('SELECT id, code FROM game_definitions');
    for (const eg of existingGames) {
      if (!validGameCodes.has(eg.code)) {
        const hasSessions = db.get<{ c: number }>('SELECT COUNT(*) as c FROM game_sessions WHERE game_id = ?', eg.id);
        if (!hasSessions || hasSessions.c === 0) {
          db.run('DELETE FROM game_definitions WHERE id = ?', eg.id);
        }
      }
    }
    for (const g of GAME_DEFINITIONS_SEED) {
      db.run(
        `INSERT OR REPLACE INTO game_definitions
          (id, code, title, description, rules, game_type, category, icon, default_xp_reward, counts_for_streak, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1)`,
        g.id,
        g.code,
        g.title,
        g.description,
        g.rules,
        g.gameType,
        g.category,
        g.icon,
        g.xp
      );
    }

    // 8. Clean up legacy polluted automated test users in disk DB if any exist
    db.run(
      `DELETE FROM users WHERE email LIKE 'test_%@%' OR email LIKE 'student_%@%' OR email LIKE 'duplicate_%@%' OR email LIKE 'login_%@%' OR email LIKE 'profile_%@%' OR email LIKE 'streak_%@%' OR email LIKE 'smoke_%@%'`
    );

    // 9. Seed official Admin & Demo Learner accounts idempotently
    // SEC-014: Never seed hardcoded default admin credentials in production unless explicitly supplied via env
    const isProd = process.env.NODE_ENV === 'production';
    const seedAccounts = [
      ...(!isProd || (process.env.SEED_ADMIN_PASSWORD && process.env.SEED_ADMIN_PASSWORD.length >= 12)
        ? [
            {
              id: 'usr-admin-hust',
              email: 'admin@hust.edu.vn',
              password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123456',
              fullName: 'Quản trị viên HUST Nihongo',
              displayName: 'Admin HUST',
              role: 'admin',
              currentLevel: 'N1',
              targetLevel: 'N1',
              goal: 'Quản trị và kiểm duyệt chất lượng nền tảng HUST Nihongo',
              dailyMinutes: 30,
            },
          ]
        : []),
      ...(!isProd || (process.env.SEED_DEMO_PASSWORD && process.env.SEED_DEMO_PASSWORD.length >= 12)
        ? [
            {
              id: 'usr-demo-cuongdev',
              email: 'cuongdev1108@hust.edu.vn',
              password: process.env.SEED_DEMO_PASSWORD || 'Cuongdev@123',
              fullName: 'Nguyễn Cường',
              displayName: 'Cuongdev1108',
              role: 'user',
              currentLevel: 'N5',
              targetLevel: 'N2',
              goal: 'Chinh phục tiếng Nhật từ N5 đến N2 mỗi ngày một bước',
              dailyMinutes: 20,
            },
          ]
        : []),
    ];

    for (const acc of seedAccounts) {
      const existing = db.get<{ id: string }>('SELECT id FROM users WHERE email = ?', acc.email);
      const userId = existing ? existing.id : acc.id;
      if (!existing) {
        const hash = bcrypt.hashSync(acc.password, 10);
        db.run(
          `INSERT INTO users (id, email, password_hash, display_name, full_name, role, is_verified, profile_completed, status)
           VALUES (?, ?, ?, ?, ?, ?, 1, 1, 'active')`,
          userId,
          acc.email,
          hash,
          acc.displayName,
          acc.fullName,
          acc.role
        );
      } else {
        db.run(
          `UPDATE users SET role = ?, status = 'active', is_verified = 1, profile_completed = 1 WHERE id = ?`,
          acc.role,
          userId
        );
      }

      db.run(
        `INSERT OR IGNORE INTO user_profiles (id, user_id, study_goal, current_level, target_level, daily_target_minutes, timezone)
         VALUES (?, ?, ?, ?, ?, ?, 'Asia/Ho_Chi_Minh')`,
        `prof-${userId}`,
        userId,
        acc.goal,
        acc.currentLevel,
        acc.targetLevel,
        acc.dailyMinutes
      );
      db.run(
        `INSERT OR IGNORE INTO user_streaks (id, user_id, current_streak, longest_streak, total_study_days, timezone, streak_freezes_left)
         VALUES (?, ?, 0, 0, 0, 'Asia/Ho_Chi_Minh', 1)`,
        `stk-${userId}`,
        userId
      );
      db.run(
        `INSERT OR IGNORE INTO user_settings (id, user_id, streak_reminder_enabled, reminder_time, quiet_hours_start, quiet_hours_end, reduce_motion, haptic_enabled, show_romaji)
         VALUES (?, ?, 1, '20:00', '22:30', '07:00', 0, 1, 1)`,
        crypto.randomUUID(),
        userId
      );
    }
  });
}

// Allow running directly via `npx tsx server/db/seeds.ts`
const invokedScript = process.argv[1] || '';
if (invokedScript.endsWith('seeds.ts') || invokedScript.endsWith('seeds.js')) {
  runSeeds();
  const counts = {
    levels: db.get<{ c: number }>('SELECT COUNT(*) as c FROM jlpt_levels')?.c ?? 0,
    units: db.get<{ c: number }>('SELECT COUNT(*) as c FROM curriculum_units')?.c ?? 0,
    lessons: db.get<{ c: number }>('SELECT COUNT(*) as c FROM lessons')?.c ?? 0,
    vocab: db.get<{ c: number }>('SELECT COUNT(*) as c FROM vocabulary_items')?.c ?? 0,
    grammar: db.get<{ c: number }>('SELECT COUNT(*) as c FROM grammar_points')?.c ?? 0,
    kanji: db.get<{ c: number }>('SELECT COUNT(*) as c FROM kanji_items')?.c ?? 0,
    skills: db.get<{ c: number }>('SELECT COUNT(*) as c FROM skill_exercises')?.c ?? 0,
    mockTests: db.get<{ c: number }>('SELECT COUNT(*) as c FROM mock_tests')?.c ?? 0,
    games: db.get<{ c: number }>('SELECT COUNT(*) as c FROM game_definitions')?.c ?? 0,
    milestones: db.get<{ c: number }>('SELECT COUNT(*) as c FROM streak_milestones')?.c ?? 0,
    achievements: db.get<{ c: number }>('SELECT COUNT(*) as c FROM achievements')?.c ?? 0,
    users: db.get<{ c: number }>('SELECT COUNT(*) as c FROM users')?.c ?? 0,
  };
  console.log('[HUST Nihongo] Seed completed successfully:', JSON.stringify(counts));
}
