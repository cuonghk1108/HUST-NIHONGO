export type JlptCode = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface LevelSeed {
  id: string;
  code: JlptCode;
  name: string;
  tagline: string;
  description: string;
  referenceNote: string;
  targetVocab: number;
  targetKanji: number;
  targetGrammar: number;
  totalUnits: number;
  outcomes: string[];
}

export interface VocabTuple {
  kanji: string;
  hiragana: string;
  romaji: string;
  meaningVi: string;
  pos: string;
  exampleJp: string;
  exampleVi: string;
  katakana?: string;
}

export interface GrammarTuple {
  pattern: string;
  meaningVi: string;
  structure: string;
  explanation: string;
  exampleJp: string;
  exampleVi: string;
  mistake: string;
  quizQuestion: string;
  quizOptions: [string, string, string, string];
  quizCorrectIndex: number;
}

export interface KanjiTuple {
  kanji: string;
  hanViet: string;
  onyomi: string;
  kunyomi: string;
  meaningVi: string;
  radical: string;
  strokes: number;
  compounds: Array<{ kanji: string; hiragana: string; meaning: string }>;
  exampleJp: string;
  exampleVi: string;
}

export interface DialogueTuple {
  speaker: string;
  jp: string;
  reading: string;
  vi: string;
}

export interface UnitSeed {
  id: string;
  levelId: string;
  levelCode: JlptCode;
  unitNumber: number;
  title: string;
  description: string;
  topic: string;
  sourceAttribution: string;
  dialogue: DialogueTuple[];
  vocab: VocabTuple[];
  grammar: GrammarTuple[];
  kanji: KanjiTuple[];
}

export const JLPT_LEVEL_SEEDS: LevelSeed[] = [
  {
    id: 'lvl-n5',
    code: 'N5',
    name: 'Nhập môn Sơ cấp',
    tagline: 'Làm chủ Hiragana, Katakana, 220 Kanji chuẩn Minna Tập 1 có hình minh họa và 25 Unit sơ cấp.',
    description: 'Nền tảng Hiragana, Katakana, 220 Kanji (20 Unit + 35 nét cơ bản + 4 mốc Kanji Ninja), 800+ từ vựng và 75+ mẫu ngữ pháp sơ cấp.',
    referenceNote:
      'Tham chiếu khung trình tự Minna no Nihongo Shokyu I & Sách Kanji Bài Học Tập 1 (220 chữ Hán, Tượng hình, Bổ chữ Hán & 7 vị trí Bộ thủ).',
    targetVocab: 800,
    targetKanji: 220,
    targetGrammar: 75,
    totalUnits: 25,
    outcomes: [
      'Đọc viết trôi chảy Hiragana, Katakana và trọn bộ 220 chữ Hán chuẩn Minna Kanji Tập 1 qua hình minh họa & 7 vị trí bộ thủ.',
      'Giao tiếp chào hỏi, thời gian, mua sắm, đi lại và sinh hoạt hằng ngày.',
      'Sử dụng chuẩn trợ từ (は, が, を, に, で, へ) và chia thể ます, て, ない, た.',
    ],
  },
  {
    id: 'lvl-n4',
    code: 'N4',
    name: 'Sơ cấp Nâng cao',
    tagline: 'Chia thể động từ linh hoạt: khả năng, ý chí, bị động, sai khiến và kính ngữ cơ bản.',
    description: 'Hoàn thiện giao tiếp tự nhiên qua 25 Unit sơ cấp nâng cao, ~300 Kanji, 1.500 từ vựng.',
    referenceNote:
      'Tham chiếu khung trình tự sơ cấp II (tương đương Minna no Nihongo Shokyu II) — nội dung biên soạn độc lập bởi HUST Nihongo.',
    targetVocab: 1500,
    targetKanji: 300,
    targetGrammar: 130,
    totalUnits: 25,
    outcomes: [
      'Làm chủ thể khả năng, tự-tha động từ, thể điều kiện (ば, たら, なら) và bị động/sai khiến.',
      'Phân biệt kính ngữ tôn kính (尊敬語) và khiêm nhường (謙譲語) trong trường học & công ty.',
      'Đọc hiểu thông báo, thư từ và nghe hiểu hội thoại tốc độ tự nhiên.',
    ],
  },
  {
    id: 'lvl-n3',
    code: 'N3',
    name: 'Trung cấp Ứng dụng',
    tagline: 'Chuyển giao sang tiếng Nhật thực tế: báo chí đơn giản, thảo luận và môi trường công sở.',
    description: '15 Unit trung cấp cầu nối, sắc thái ngữ pháp thực tế, ~650 Kanji và 3.500 từ vựng.',
    referenceNote:
      'Giáo trình trung cấp biên soạn & kiểm duyệt nội bộ HUST Nihongo (chương trình riêng tách biệt khỏi sơ cấp I–II).',
    targetVocab: 3500,
    targetKanji: 650,
    targetGrammar: 180,
    totalUnits: 15,
    outcomes: [
      'Phân biệt sắc thái nguyên nhân, nhượng bộ, phủ định bộ phận và xu hướng biến đổi.',
      'Đọc hiểu bài báo ngắn, email công việc và tóm tắt quan điểm tác giả.',
      'Nghe hiểu hội thoại tự nhiên trong môi trường đại học và doanh nghiệp.',
    ],
  },
  {
    id: 'lvl-n2',
    code: 'N2',
    name: 'Trung cao cấp Doanh nghiệp',
    tagline: 'Đọc báo cáo kỹ thuật, phỏng vấn việc làm và làm việc chuyên nghiệp tại công ty Nhật.',
    description: '12 Unit trung cao cấp doanh nghiệp & kỹ thuật, ~1.000 Kanji và 6.000 từ vựng.',
    referenceNote:
      'Giáo trình trung cao cấp biên soạn & kiểm duyệt nội bộ HUST Nihongo chuyên sâu cho sinh viên kỹ thuật & doanh nghiệp.',
    targetVocab: 6000,
    targetKanji: 1000,
    targetGrammar: 220,
    totalUnits: 12,
    outcomes: [
      'Đọc nhanh bài nghị luận, báo cáo kỹ thuật và thông báo doanh nghiệp.',
      'Thành thạo mẫu văn viết trang trọng, lập luận logic và kính ngữ thương mại.',
      'Nghe hiểu bản tin, thuyết trình chuyên môn và trao đổi nhóm.',
    ],
  },
  {
    id: 'lvl-n1',
    code: 'N1',
    name: 'Cao cấp Học thuật & Chuyên gia',
    tagline: 'Làm chủ sắc thái tinh tế, văn phong học thuật, xã luận và năng lực cấp độ bản ngữ.',
    description: '10 Unit cao cấp học thuật, lập luận phức tạp, ~2.000 Kanji và 10.000 từ vựng.',
    referenceNote:
      'Giáo trình cao cấp biên soạn & kiểm duyệt nội bộ HUST Nihongo tham chiếu chuẩn năng lực Nhật ngữ N1.',
    targetVocab: 10000,
    targetKanji: 2000,
    targetGrammar: 260,
    totalUnits: 10,
    outcomes: [
      'Đọc hiểu xã luận, bài nghiên cứu khoa học và văn bản pháp lý – kinh tế.',
      'Sử dụng chuẩn xác các cấu trúc văn viết cổ điển và biểu đạt sắc thái tinh vi.',
      'Nắm bắt hàm ý sâu trong bài giảng đại học, phỏng vấn và hội nghị chuyên sâu.',
    ],
  },
];
