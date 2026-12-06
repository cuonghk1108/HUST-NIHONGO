export type KanjiStructureType =
  | 'single'
  | 'left_right'
  | 'top_bottom'
  | 'top_left'
  | 'bottom_left'
  | 'full_enclose'
  | 'open_bottom'
  | 'open_top_right';

export type RadicalPositionCode =
  | 'single'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom'
  | 'top_left'
  | 'bottom_left'
  | 'enclosure';

export interface KanjiComponentPart {
  symbol: string;
  labelVi: string;
}

export interface KanjiCompoundWord {
  kanji: string;
  hiragana: string;
  meaning: string;
}

export interface N5BookKanji {
  bookNumber: number;
  bookUnit: number;
  n5UnitId: string;
  minnaLessonRef: string;
  kanji: string;
  hanViet: string;
  onyomi: string;
  kunyomi: string;
  meaningVi: string;
  strokeCount: number;
  radical: string;
  structureType: KanjiStructureType;
  radicalPosition: RadicalPositionCode;
  components: KanjiComponentPart[];
  visualMnemonic: string;
  pictogramKey?: string;
  isBasicStroke35?: boolean;
  basicStrokeGroup?: 1 | 2 | 3 | 4;
  compounds: KanjiCompoundWord[];
  exampleJp: string;
  exampleReading: string;
  exampleVi: string;
}

/** Compact tuple format for clean authoring of all 220 textbook Kanji */
export type CompactBookKanjiTuple = [
  bookNumber: number,
  bookUnit: number,
  n5UnitId: string,
  kanji: string,
  hanViet: string,
  onyomi: string,
  kunyomi: string,
  meaningVi: string,
  strokeCount: number,
  radical: string,
  structureType: KanjiStructureType,
  radicalPosition: RadicalPositionCode,
  components: Array<[string, string]>,
  visualMnemonic: string,
  compounds: Array<[string, string, string]>,
  exampleJp: string,
  exampleReading: string,
  exampleVi: string,
  pictogramKey?: string,
  basicStrokeGroup?: 1 | 2 | 3 | 4,
];

export const UNIT_MINNA_REF: Record<number, string> = {
  1: 'Sau Bài 5 (Minna 1–5)',
  2: 'Sau Bài 5 (Minna 1–5)',
  3: 'Sau Bài 5 (Minna 1–5)',
  4: 'Sau Bài 5 (Minna 1–5)',
  5: 'Sau Bài 5 (Minna 1–5)',
  6: 'Sau Bài 10 (Minna 6–10)',
  7: 'Sau Bài 10 (Minna 6–10)',
  8: 'Sau Bài 10 (Minna 6–10)',
  9: 'Sau Bài 10 (Minna 6–10)',
  10: 'Sau Bài 10 (Minna 6–10)',
  11: 'Sau Bài 15 (Minna 11–15)',
  12: 'Sau Bài 15 (Minna 11–15)',
  13: 'Sau Bài 20 (Minna 16–20)',
  14: 'Sau Bài 20 (Minna 16–20)',
  15: 'Sau Bài 20 (Minna 16–20)',
  16: 'Sau Bài 21 (Minna 21)',
  17: 'Sau Bài 22 (Minna 22)',
  18: 'Sau Bài 23 (Minna 23)',
  19: 'Sau Bài 24 (Minna 24)',
  20: 'Sau Bài 25 (Minna 25)',
};

export function expandBookKanji(tuples: CompactBookKanjiTuple[]): N5BookKanji[] {
  return tuples.map((t) => ({
    bookNumber: t[0],
    bookUnit: t[1],
    n5UnitId: t[2],
    minnaLessonRef: UNIT_MINNA_REF[t[1]] ?? 'Minna sơ cấp I',
    kanji: t[3],
    hanViet: t[4],
    onyomi: t[5],
    kunyomi: t[6],
    meaningVi: t[7],
    strokeCount: t[8],
    radical: t[9],
    structureType: t[10],
    radicalPosition: t[11],
    components: t[12].map(([symbol, labelVi]) => ({ symbol, labelVi })),
    visualMnemonic: t[13],
    compounds: t[14].map(([kanji, hiragana, meaning]) => ({ kanji, hiragana, meaning })),
    exampleJp: t[15],
    exampleReading: t[16],
    exampleVi: t[17],
    pictogramKey: t[18],
    isBasicStroke35: Boolean(t[19]),
    basicStrokeGroup: t[19],
  }));
}
