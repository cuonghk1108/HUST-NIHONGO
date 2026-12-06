import { expandBookKanji, type KanjiStructureType, type N5BookKanji, type RadicalPositionCode } from './n5KanjiTypes.ts';
import { N5_KANJI_ENTRIES_PART_A } from './n5KanjiEntriesPartA.ts';
import { N5_KANJI_ENTRIES_PART_B } from './n5KanjiEntriesPartB.ts';

export type { N5BookKanji, KanjiStructureType, RadicalPositionCode };

export const N5_BOOK_KANJI_ALL: N5BookKanji[] = expandBookKanji([
  ...N5_KANJI_ENTRIES_PART_A,
  ...N5_KANJI_ENTRIES_PART_B,
]);

export const N5_BOOK_KANJI_BY_CHAR = new Map<string, N5BookKanji>(
  N5_BOOK_KANJI_ALL.map((k) => [k.kanji, k])
);

export const N5_KANJI_METHODOLOGY = {
  bookTitle: 'みんなの日本語 初級I 第2版 漢字 (Sách Kanji Bài Học - Tập 1)',
  author: 'Nishiguchi Koichi / 3A Corporation — Định hướng lại cho N5 HUST Nihongo',
  totalKanji: 220,
  totalUnits: 20,
  totalBasicStrokes: 35,
  totalNinjaReviews: 4,
  corePhilosophy:
    'Không chép phạt chữ Hán rời rạc, cũng không ép nhớ những từ hiếm gặp chỉ để chiều theo bảng bộ thủ. Cách học nhanh và bền nhất là học Kanji ngay bên trong các từ vựng và câu văn Minna no Nihongo bạn đã biết, kết hợp đồng thời nhận diện hình tượng (Tượng hình), kỹ năng bổ chữ thành 7 khung cấu trúc và phản xạ viết 35 nét cơ bản.',
  fiveSteps: [
    {
      step: 1,
      jp: '絵から漢字へ',
      title: 'Khởi động bằng Tượng hình & Tinh mắt (Phần I)',
      desc: 'Hiểu rõ vai trò 4 hệ chữ Nhật, ngắm hình ảnh chuyển hóa từ sự vật thật → chữ Hán (28 chữ tượng hình nền tảng) và tập phân biệt các cặp chữ na ná nhau (白/自, 犬/大, 持/待).',
    },
    {
      step: 2,
      jp: 'ベーシック・ストローク & 漢字を切る',
      title: 'Làm chủ 35 Nét cơ bản & Bổ chữ Hán (Phần II)',
      desc: 'Luyện tay thành thạo 4 nhóm nét vận động tâm lý (35 chữ gốc), sau đó rèn kỹ năng "Bổ chữ Hán" vào 7 khung hình học (Trái–Phải, Trên–Dưới, Đóng khung...) để nhìn chữ 15 nét nhẹ như ghép Lego 2–3 mảnh.',
    },
    {
      step: 3,
      jp: '読み方 (Từ ghép quen thuộc)',
      title: 'Học đọc qua Từ ghép chuẩn Minna (Phần III - Bước 1)',
      desc: 'Thay vì học vẹt danh sách âm On/Kun rời rạc, ghi nhớ ngay 351 từ ghép cốt lõi gắn liền từng bài Minna 1–25 (vd: 日本・日曜日・毎日 cùng chứa 日).',
    },
    {
      step: 4,
      jp: '書き方 & 使い方 (Viết & Đọc câu thật)',
      title: 'Tập viết chuẩn nét KanjiVG & Đọc câu ngữ cảnh',
      desc: 'Viết từng chữ trên bảng nét động KanjiVG rồi đọc ngay câu ví dụ + đoạn văn 漢字博士 (Tiến sĩ Chữ Hán) để kích hoạt trí nhớ dài hạn.',
    },
    {
      step: 5,
      jp: '漢字忍者 & 7 vị trí Bộ thủ',
      title: 'Tổng ôn 4 mốc Kanji Ninja & Bản đồ 7 vị trí Bộ thủ',
      desc: 'Sau mỗi 5 Unit, vượt ải 漢字忍者 để hệ thống hóa từ trái nghĩa, cặp chữ dễ nhầm và làm chủ trọn bộ 7 vị trí Bộ thủ (Trái, Phải, Trên, Dưới, Góc trên trái, Góc dưới trái, Đóng khung).',
    },
  ],
  minnaScheduleMap: [
    { minnaRange: 'Minna Bài 1 – 5', target: 'Phần I (Tượng hình) + Phần II (35 Nét & Bổ chữ Hán)', kanjiCount: 'Khởi động' },
    { minnaRange: 'Sau Minna Bài 5', target: 'Unit 1 – 5 + 漢字忍者 1', kanjiCount: '60 chữ (#1–#60)' },
    { minnaRange: 'Sau Minna Bài 10', target: 'Unit 6 – 10 + 漢字忍者 2', kanjiCount: '51 chữ (#61–#111)' },
    { minnaRange: 'Sau Minna Bài 15', target: 'Unit 11 – 12', kanjiCount: '20 chữ (#112–#131)' },
    { minnaRange: 'Sau Minna Bài 20', target: 'Unit 13 – 15 + 漢字忍者 3', kanjiCount: '34 chữ (#132–#165)' },
    { minnaRange: 'Sau Minna Bài 21 – 25', target: 'Unit 16 – 20 (1 Unit/bài) + 漢字忍者 4', kanjiCount: '55 chữ (#166–#220)' },
  ],
};

export const N5_KANJI_PART1 = {
  title: 'Phần I — Làm quen với Chữ Hán & Tượng hình (漢字に親しもう)',
  subtitle: 'Hiểu bản chất 4 hệ chữ Nhật, nhớ chữ qua hình vẽ chuyển hóa trực quan và rèn đôi mắt tinh tường phân biệt nét.',
  scriptsComparison: [
    {
      name: '漢字 (Kanji — Chữ Hán)',
      role: 'Biểu ý (mỗi chữ mang sẵn ý nghĩa cốt lõi)',
      example: '日本・学校・食べます・新しい',
      tip: 'Giúp mắt lướt câu cực nhanh mà hiểu ngay trọng tâm ý nghĩa mà không cần dấu cách giữa các từ.',
    },
    {
      name: 'ひらがな (Hiragana)',
      role: 'Biểu âm — trợ từ, đuôi chia động từ/tính từ',
      example: 'は・が・を・に・ます・て・い',
      tip: 'Nét mềm tròn; đóng vai trò "keo ngữ pháp" kết nối các chữ Hán thành câu hoàn chỉnh.',
    },
    {
      name: 'カタカナ (Katakana)',
      role: 'Từ mượn nước ngoài, tên riêng quốc tế, từ tượng thanh',
      example: 'カメラ・コーヒー・ベトナム・パソコン',
      tip: 'Nét thẳng góc cạnh; dễ nhận diện ngay các từ ngoại lai trong câu.',
    },
    {
      name: 'Rōma-ji (Chữ Latin)',
      role: 'Biển chỉ dẫn, tên ga tàu, ký hiệu quốc tế',
      example: 'TOKYO・JR・ATM・HUST',
      tip: 'Chỉ dùng hỗ trợ giai đoạn nhập môn — hãy chuyển sang đọc thẳng Kana + Kanji càng sớm càng tốt!',
    },
  ],
  pictogramBoards: [
    {
      id: 'nature',
      title: 'Bảng Tượng hình 1: Thiên nhiên & 7 ngày trong tuần',
      subtitle: '10 chữ Hán cốt lõi ra đời trực tiếp từ hình vẽ mặt trời, mặt trăng, lửa, nước, cây, núi, sông, ruộng lúa.',
      imageUrl: '/images/kanji/nature-pictograms.jpg',
      chars: ['日', '月', '火', '水', '木', '金', '土', '山', '川', '田'],
    },
    {
      id: 'human',
      title: 'Bảng Tượng hình 2: Con người, Cơ thể & Đời sống',
      subtitle: 'Từ dáng người bước đi, đôi mắt, cái miệng, bàn tay, em bé đến cánh cổng lớn — ngắm hình 1 giây nhớ mãi!',
      imageUrl: '/images/kanji/human-pictograms.jpg',
      chars: ['人', '口', '目', '手', '足', '子', '女', '犬', '魚', '雨', '花', '車', '上', '下', '大', '小', '中', '天'],
    },
  ],
  lookalikeDrills: [
    {
      id: 'la-1',
      pair: ['白', '自'],
      prompt: 'Chữ nào mang nghĩa "Màu trắng (BẠCH)" và chữ nào mang nghĩa "Tự mình (TỰ)"?',
      targetChar: '白',
      tip: '白 (Trắng) chỉ có 1 gạch ngang bên trong (như 日 thêm phẩy); 自 (Tự - cái mũi) có 2 gạch ngang bên trong (như 目 thêm phẩy).',
    },
    {
      id: 'la-2',
      pair: ['大', '犬'],
      prompt: 'Tìm chữ mang nghĩa "Con chó (KHUYỂN)" — chú ý chiếc chấm nhỏ như tai vểnh!',
      targetChar: '犬',
      tip: '大 (To lớn) không có chấm; 犬 (Con chó) có thêm 1 chấm nhỏ bên phải trên vai giống chiếc tai chú cún.',
    },
    {
      id: 'la-3',
      pair: ['持', '待'],
      prompt: 'Phân biệt bộ thủ bên trái: Chữ nào mang nghĩa "Cầm, mang theo (TRÌ)"?',
      targetChar: '持',
      tip: '持 có bộ Thủ 扌 (bàn tay → Cầm); 待 có bộ Xích 彳 (bước chân → Đứng chờ); 時 có bộ Nhật 日 (mặt trời → Giờ giấc)!',
    },
    {
      id: 'la-4',
      pair: ['日', '目'],
      prompt: 'Chữ nào là "Đôi mắt (MỤC)" có 2 vạch ngang ở giữa?',
      targetChar: '目',
      tip: '日 (Mặt trời) có 1 vạch giữa (4 nét); 目 (Con mắt) có 2 vạch giữa tạo 3 ngăn như mí trên – con ngươi – mí dưới (5 nét).',
    },
    {
      id: 'la-5',
      pair: ['万', '方'],
      prompt: 'Chữ nào mang nghĩa "Phương hướng / Cách làm (〜方)"?',
      targetChar: '方',
      tip: '万 (Một vạn - 10.000) đầu bằng phẳng; 方 (Phương hướng) có thêm 1 chấm đầu trên cùng như mũi tên la bàn.',
    },
    {
      id: 'la-6',
      pair: ['左', '右'],
      prompt: 'Nhớ mẹo: Tay phải cầm đũa đưa vào miệng (口). Vậy chữ nào là "Bên trái (TẢ)"?',
      targetChar: '左',
      tip: '左 có chữ 工 (thước thợ chữ I — tay trái giữ thước); 右 có chữ 口 (cái miệng — tay phải cầm đũa).',
    },
    {
      id: 'la-7',
      pair: ['人', '入'],
      prompt: 'Chữ nào là "Đi vào (NHẬP)" trong 入口 (lối vào)?',
      targetChar: '入',
      tip: '人 (Người) nét phẩy bên trái dài che lên; 入 (Vào) nét mác bên phải cao hơn vươn lên như mái cổng mở vào trong.',
    },
    {
      id: 'la-8',
      pair: ['木', '本'],
      prompt: 'Chữ nào là "Quyển sách / Gốc rễ (BẢN)"?',
      targetChar: '本',
      tip: '木 là cái cây; thêm 1 gạch ngang đánh dấu ngay phần gốc rễ phía dưới trở thành 本 (Bản — gốc, sách).',
    },
    {
      id: 'la-9',
      pair: ['天', '大'],
      prompt: 'Chữ nào mang nghĩa "Bầu trời (THIÊN)" trong 天気 (thời tiết)?',
      targetChar: '天',
      tip: '大 là người dang tay; đặt thêm 1 vạch ngang cao nhất trên đầu người trở thành 天 (Bầu trời).',
    },
    {
      id: 'la-10',
      pair: ['開', '閉'],
      prompt: 'Phân biệt hai cánh cổng: Chữ nào là "Mở cửa (KHAI)"?',
      targetChar: '開',
      tip: '開 (Mở) bên trong cổng 門 có hình hai tay tháo chốt 开; 閉 (Đóng) bên trong cổng có thanh cài 才 chặn chặt!',
    },
  ],
};

export const N5_KANJI_PART2 = {
  title: 'Phần II — 35 Chữ Nét Cơ Bản & Kỹ Thuật "Bổ Chữ Hán" (漢字を切る!)',
  subtitle: 'Luyện đúng kỹ thuật viết 4 nhóm nét vận động tâm lý và phân tách mọi chữ Hán phức tạp vào 7 khung ghép khối trực quan.',
  slicingIllustrationUrl: '/images/kanji/kanji-slicing-structure.jpg',
  basicStrokeGroups: [
    {
      group: 1,
      name: 'Nhóm 1: Nét Ngang & Nét Sổ Thẳng (一・十)',
      strokeTip: 'Luôn viết từ trái sang phải, từ trên xuống dưới. Với 土 (Thổ), viết nét sổ trước rồi mới đóng nét ngang dài dưới cùng.',
      chars: ['一', '二', '三', '十', '土'],
    },
    {
      group: 2,
      name: 'Nhóm 2: Nét Ngang Gập (折れ) & Đóng Khung (口・日・田)',
      strokeTip: 'Nét ngang + sổ bên phải của khung vuông viết LIỀN 1 NÉT (không nhấc bút!). Nguyên tắc vàng: Vào nhà (viết bên trong) rồi mới đóng cửa (nét đáy cuối cùng).',
      chars: ['口', '古', '日', '目', '田', '中', '車'],
    },
    {
      group: 3,
      name: 'Nhóm 3: Nét Sổ Gập Ngang (山・出)',
      strokeTip: 'Viết trục giữa thẳng trước (山), sau đó kéo nét sổ gập ngang bên trái liền mạch rồi mới dựng vách phải.',
      chars: ['山', '出'],
    },
    {
      group: 4,
      name: 'Nhóm 4: Nét Phẩy, Mác, Móc & Chấm (川・水・人・木・手・子)',
      strokeTip: 'Luyện cảm giác thả tay mềm ở nét phẩy (ノ), nhấn đuôi ở nét mác (乀) và hất nhẹ đầu bút ở nét móc (亅). Làm chủ 21 chữ này là viết đẹp toàn bộ N5–N3!',
      chars: ['川', '月', '円', '人', '大', '火', '八', '分', '父', '小', '少', '水', '木', '本', '東', '京', '見', '先', '生', '手', '子'],
    },
  ],
  structureFrames: [
    {
      type: 'left_right' as KanjiStructureType,
      nameVi: 'Khung 1: Trái – Phải',
      nameJp: '左右 (へん + つくり)',
      desc: 'Phổ biến nhất! Bộ thủ bên trái thường gợi ý NGHĨA (亻 người, 氵 nước, 言 lời nói, 木 cây), phần bên phải hay gợi ÂM ĐỌC.',
      examples: ['休', '明', '好', '新', '駅', '読', '話', '海', '持'],
    },
    {
      type: 'top_bottom' as KanjiStructureType,
      nameVi: 'Khung 2: Trên – Dưới',
      nameJp: '上下 (かんむり + あし)',
      desc: 'Xếp tầng trên – dưới như mái nhà (宀), cỏ cây (艹), mưa (雨) ở trên hoặc trái tim (心), lửa (灬) ở dưới.',
      examples: ['安', '花', '電', '男', '思', '学', '字', '春', '窓'],
    },
    {
      type: 'top_left' as KanjiStructureType,
      nameVi: 'Khung 3: Góc Trên Trái',
      nameJp: 'たれ (垂)',
      desc: 'Giống mái hiên che từ trên và bên trái xuống: bộ Nghiễm 广 (cửa tiệm), bộ Nạch 疒 (bệnh viện), bộ Thi 尸 (mái nhà).',
      examples: ['店', '広', '度', '病', '屋', '左', '右', '昼'],
    },
    {
      type: 'bottom_left' as KanjiStructureType,
      nameVi: 'Khung 4: Góc Dưới Trái',
      nameJp: 'にょう (繞)',
      desc: 'Như con đường trải đỡ bên trái và phía dưới: bộ Sước 辶 (đi lại, đường xá), bộ Tẩu 走 (chạy), bộ Dẫn 廴 (xây dựng).',
      examples: ['週', '近', '道', '運', '送', '起', '勉', '建'],
    },
    {
      type: 'full_enclose' as KanjiStructureType,
      nameVi: 'Khung 5: Đóng Kín 4 Phía',
      nameJp: 'くにがまえ (構)',
      desc: 'Khung vuông 囗 bao trọn bốn mặt (vẽ 3 cạnh trước → viết ruột bên trong → đóng nét đáy cuối cùng!).',
      examples: ['国', '図', '四', '田'],
    },
    {
      type: 'open_bottom' as KanjiStructureType,
      nameVi: 'Khung 6: Bao 3 Phía (Mở Đáy)',
      nameJp: 'もんがまえ・どうがまえ',
      desc: 'Cánh cổng lớn 門 hoặc mái vòm 冂 che 3 phía trên – trái – phải và mở thoáng ở phía dưới.',
      examples: ['間', '聞', '開', '閉', '同', '内', '円', '肉'],
    },
    {
      type: 'open_top_right' as KanjiStructureType,
      nameVi: 'Khung 7: Bao 3 Phía (Mở Trên/Phải)',
      nameJp: 'はこがまえ・うけばこ',
      desc: 'Chiếc hộp mở sang phải (匚 trong 医 — hộp thuốc) hoặc khung tranh mở phía trên (凵 trong 画 — khung tranh).',
      examples: ['医', '画'],
    },
  ],
  sharedComponentGroups: [
    { radical: '亻', nameVi: 'Nhân đứng (Con người)', chars: ['休', '何', '体', '使', '作', '住', '借', '仕', '便'] },
    { radical: '日', nameVi: 'Nhật (Mặt trời / Thời gian)', chars: ['時', '明', '暗', '早', '晩', '映', '曜', '春'] },
    { radical: '寺', nameVi: 'Tự (Ngôi chùa — Bộ 3 kinh điển!)', chars: ['時', '待', '持'] },
    { radical: '辶', nameVi: 'Sước (Con đường / Di chuyển)', chars: ['週', '近', '道', '運', '送', '達'] },
    { radical: '宀', nameVi: 'Miên (Mái nhà)', chars: ['安', '家', '字', '室', '寝'] },
    { radical: '門', nameVi: 'Môn (Hai cánh cổng)', chars: ['間', '聞', '開', '閉'] },
    { radical: '言', nameVi: 'Ngôn (Lời nói / Ngôn ngữ)', chars: ['語', '話', '読', '計'] },
    { radical: '氵', nameVi: 'Chấm Thủy (Nước / Chất lỏng)', chars: ['酒', '海', '漢'] },
    { radical: '艹', nameVi: 'Thảo đầu (Cỏ cây / Hoa lá)', chars: ['花', '茶', '英'] },
    { radical: '广', nameVi: 'Nghiễm (Mái nhà rộng)', chars: ['店', '広', '度'] },
    { radical: '女', nameVi: 'Nữ (Phụ nữ / Gia đình)', chars: ['好', '安', '姉', '妹'] },
    { radical: '心', nameVi: 'Tâm (Trái tim / Cảm xúc)', chars: ['思', '悪', '意', '窓'] },
  ],
};

export interface N5BookUnitMeta {
  unitNumber: number;
  title: string;
  titleJp: string;
  minnaLessonRef: string;
  bannerImage: string;
  themeFocus: string;
  kanjiRange: [number, number];
  hakaseTitle: string;
  hakaseTips: string[];
  readingTitle: string;
  readingLines: Array<{ jp: string; reading: string; vi: string }>;
}

export const N5_KANJI_BOOK_UNITS: N5BookUnitMeta[] = [
  {
    unitNumber: 1,
    title: 'Unit 1: Thiên nhiên, 7 Thứ trong tuần & Họ người Nhật',
    titleJp: '自然・曜日・日本の苗字',
    minnaLessonRef: 'Sau Minna Bài 5',
    bannerImage: '/images/kanji/nature-pictograms.jpg',
    themeFocus: '10 chữ tượng hình thiên nhiên ghép ngay thành 7 thứ trong tuần (月・火・水・木・金・土・日) và 4 họ phổ biến nhất Nhật Bản (山田・田中・山川・木村).',
    kanjiRange: [1, 10],
    hakaseTitle: '漢字博士 1: Quy luật 7 thứ Ngũ hành + Nhật Nguyệt',
    hakaseTips: [
      'Ghép 7 chữ đầu tiên + 曜日 là thuộc ngay 7 ngày trong tuần: 日・月・火・水・木・金・土!',
      'Người Nhật hay lấy cảnh thiên nhiên đặt họ: 山田 (Yamada - ruộng trên núi), 田中 (Tanaka - giữa ruộng), 木村 (Kimura).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Lịch tuần của anh Yamada',
    readingLines: [
      { jp: '山田さんは月曜日から金曜日まで働きます。', reading: 'やまださんは げつようびから きんようびまで はたらきます。', vi: 'Anh Yamada làm việc từ thứ Hai đến thứ Sáu.' },
      { jp: '土曜日と日曜日は休みです。', reading: 'どようびと にちようびは やすみです。', vi: 'Thứ Bảy và Chủ Nhật là ngày nghỉ.' },
      { jp: '日曜日に山や川へ行きます。', reading: 'にちようびに やまや かわへ いきます。', vi: 'Chủ nhật anh ấy đi núi và đi sông.' },
    ],
  },
  {
    unitNumber: 2,
    title: 'Unit 2: Số đếm, Ngày tháng & Đơn vị Tiền tệ',
    titleJp: '数字・日付・お金',
    minnaLessonRef: 'Sau Minna Bài 5',
    bannerImage: '/images/kanji/daily-life-japan.jpg',
    themeFocus: '14 chữ số từ 一 đến 万 và đồng 円 — đọc được ngay giá tiền, ngày sinh, số điện thoại và lịch 12 tháng.',
    kanjiRange: [11, 24],
    hakaseTitle: '漢字博士 2: Biến âm số đếm cần nhớ (三百・六百・八百・三千・八千)',
    hakaseTips: [
      'Cẩn thận biến âm hàng trăm: 三百 (さんびゃく), 六百 (ろっぴゃく), 八百 (はっぴゃく).',
      'Tiếng Nhật tách số theo bậc 万 (10.000) chứ không phải nghìn: 10.000 = 一万, 50.000 = 五万!',
    ],
    readingTitle: 'Đoạn đọc thực hành: Mua sắm ngày mồng 3 tháng 4',
    readingLines: [
      { jp: '四月三日にデパートへ行きました。', reading: 'しがつ みっかに デパートへ いきました。', vi: 'Ngày 3 tháng 4 tôi đã đi trung tâm thương mại.' },
      { jp: 'シャツは三千五百円でした。', reading: 'シャツは さんぜんごひゃくえんでした。', vi: 'Chiếc áo sơ mi giá 3.500 yên.' },
      { jp: 'くつは一万二千円でした。', reading: 'くつは いちまんにせんえんでした。', vi: 'Đôi giày giá 12.000 yên.' },
    ],
  },
  {
    unitNumber: 3,
    title: 'Unit 3: Trường học, Công ty, Nghề nghiệp & Quốc gia',
    titleJp: '学校・会社・仕事・国',
    minnaLessonRef: 'Sau Minna Bài 5',
    bannerImage: '/images/kanji/daily-life-japan.jpg',
    themeFocus: '12 chữ nền tảng cho màn tự giới thiệu (Minna Bài 1): 学生, 先生, 会社員, 医者, 日本人, 中国人.',
    kanjiRange: [25, 36],
    hakaseTitle: '漢字博士 3: Cách ghép từ chỉ Nghề nghiệp & Quốc tịch',
    hakaseTips: [
      'Tên nước + 人 = Quốc tịch: 日本人 (người Nhật), 中国人 (người Trung Quốc).',
      'Học theo cặp ghép 2 chữ cố định: 学+生 (sinh viên), 先+生 (giáo viên), 会+社+員 (nhân viên công ty), 医+者 (bác sĩ).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Tự giới thiệu tại Đại học',
    readingLines: [
      { jp: '私は日本の大学の学生です。', reading: 'わたしは にほんの だいがくの がくせいです。', vi: 'Tôi là sinh viên đại học ở Nhật Bản.' },
      { jp: '田中先生は日本語の先生です。', reading: 'たなかせんせいは にほんごの せんせいです。', vi: 'Thầy Tanaka là giáo viên tiếng Nhật.' },
      { jp: 'ワンさんは中国人で、会社員です。', reading: 'ワンさんは ちゅうごくじんで、かいしゃいんです。', vi: 'Anh Wang là người Trung Quốc và là nhân viên công ty.' },
    ],
  },
  {
    unitNumber: 4,
    title: 'Unit 4: Thời gian trong ngày, Giờ giấc & Lịch trình',
    titleJp: '時間・一日・スケジュール',
    minnaLessonRef: 'Sau Minna Bài 5',
    bannerImage: '/images/kanji/daily-life-japan.jpg',
    themeFocus: '13 chữ diễn đạt trọn vẹn lịch sinh hoạt 24 giờ: 今・朝・昼・晩・時・分・半・午前・午後・休・毎・何.',
    kanjiRange: [37, 49],
    hakaseTitle: '漢字博士 4: Mốc thời gian nối tiếp (朝 → 昼 → 晩 & 午前 → 午後)',
    hakaseTips: [
      'Ghép 毎 (mỗi) trước 朝・昼・晩・日 tạo ngay: 毎朝 (mỗi sáng), 毎晩 (mỗi tối), 毎日 (mỗi ngày).',
      'Nhớ cặp 午前 (AM - trước 12 giờ Ngọ) và 午後 (PM - sau 12 giờ Ngọ).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Một ngày của nhân viên văn phòng',
    readingLines: [
      { jp: '毎日午前九時から午後五時半まで働きます。', reading: 'まいにち ごぜん くじから ごご ごじはんまで はたらきます。', vi: 'Mỗi ngày tôi làm từ 9 giờ sáng đến 5 giờ rưỡi chiều.' },
      { jp: '昼休みは十二時から一時までです。', reading: 'ひるやすみは じゅうにじから いちじまでです。', vi: 'Giờ nghỉ trưa từ 12 giờ đến 1 giờ.' },
      { jp: '毎晩九時に日本語を勉強します。', reading: 'まいばん くじに にほんごを べんきょうします。', vi: 'Mỗi tối 9 giờ tôi học tiếng Nhật.' },
    ],
  },
  {
    unitNumber: 5,
    title: 'Unit 5: Di chuyển, Phương tiện & Mốc Tuần – Năm',
    titleJp: '移動・乗り物・週と年',
    minnaLessonRef: 'Sau Minna Bài 5',
    bannerImage: '/images/kanji/daily-life-japan.jpg',
    themeFocus: '11 chữ về đi lại và thời gian: 行・来・学校・今週/先週/来週・去年/今年/来年・駅・電車・自転車.',
    kanjiRange: [50, 60],
    hakaseTitle: '漢字博士 5: Bảng Ma trận Thời gian (Quá khứ – Hiện tại – Tương lai)',
    hakaseTips: [
      'Tuần (週): 先週 (tuần trước) → 今週 (tuần này) → 来週 (tuần sau).',
      'Tháng (月): 先月 (tháng trước) → 今月 (tháng này) → 来月 (tháng sau).',
      'Năm (年): 去年 (năm ngoái) → 今年 (năm nay - đọc đặc biệt ことし!) → 来年 (năm sau).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Con đường đến trường',
    readingLines: [
      { jp: '私は去年、日本へ来ました。', reading: 'わたしは きょねん、にほんへ きました。', vi: 'Năm ngoái tôi đã đến Nhật Bản.' },
      { jp: '毎日自転車で駅へ行きます。', reading: 'まいにち じてんしゃで えきへ いきます。', vi: 'Mỗi ngày tôi đạp xe đạp ra nhà ga.' },
      { jp: 'それから電車で学校へ行きます。', reading: 'それから でんしゃで がっこうへ いきます。', vi: 'Sau đó tôi đi học bằng tàu điện.' },
    ],
  },
  {
    unitNumber: 6,
    title: 'Unit 6: Tính từ Đối lập & 4 Màu sắc Cơ bản',
    titleJp: '反対の形容詞と色',
    minnaLessonRef: 'Sau Minna Bài 10',
    bannerImage: '/images/kanji/daily-life-japan.jpg',
    themeFocus: '10 chữ học theo cặp đối lập nhớ nhanh gấp đôi: 高⇄安, 大⇄小, 新⇄古 và 4 màu 青・白・赤・黒.',
    kanjiRange: [61, 70],
    hakaseTitle: '漢字博士 6: Học Kanji theo cặp Trái nghĩa (対義語)',
    hakaseTips: [
      'Luôn ghép thành cặp để nhớ đồng thời 2 chữ: 高い ⇄ 安い (đắt ⇄ rẻ), 大きい ⇄ 小さい (to ⇄ nhỏ), 新しい ⇄ 古い (mới ⇄ cũ).',
      'Chỉ có 4 màu dùng tính từ đuôi い trực tiếp: 青い (xanh), 白い (trắng), 赤い (đỏ), 黒い (đen)!',
    ],
    readingTitle: 'Đoạn đọc thực hành: Khu phố cổ và cửa hàng mới',
    readingLines: [
      { jp: '駅の近くに新しい白いビルがあります。', reading: 'えきの ちかくに あたらしい しろい ビルが あります。', vi: 'Gần ga có tòa nhà màu trắng mới.' },
      { jp: '古い小さい店ですが、とても安いです。', reading: 'ふるい ちいさい みせですが、とても やすいです。', vi: 'Là cửa hàng cũ và nhỏ nhưng rất rẻ.' },
      { jp: '赤いりんごを三つ買いました。', reading: 'あかい りんごを みっつ かいました。', vi: 'Tôi đã mua 3 quả táo đỏ.' },
    ],
  },
  {
    unitNumber: 7,
    title: 'Unit 7: Vị trí Trên/Dưới, Gia đình, Sở thích & Ẩm thực',
    titleJp: '位置・家族・食べ物と飲み物',
    minnaLessonRef: 'Sau Minna Bài 10',
    bannerImage: '/images/kanji/daily-life-japan.jpg',
    themeFocus: '13 chữ cực gần gũi trong đời sống: 上・下, 父・母・子・主人, 上手/下手, 好き, 肉・魚・食べ物・飲み物.',
    kanjiRange: [71, 83],
    hakaseTitle: '漢字博士 7: Bí quyết ghép với 物 (Đồ vật) và 手 (Tay nghề)',
    hakaseTips: [
      'Động từ bỏ ます + 物 tạo danh từ: 食べ物 (đồ ăn), 飲み物 (đồ uống), 買い物 (việc mua sắm).',
      '上 + 手 = 上手 (じょうず - giỏi, tay cao); 下 + 手 = 下手 (へた - kém, tay thấp)!',
    ],
    readingTitle: 'Đoạn đọc thực hành: Sở thích của gia đình tôi',
    readingLines: [
      { jp: '母は料理がとても上手です。', reading: 'ははは りょうりが とても じょうずです。', vi: 'Mẹ tôi nấu ăn rất giỏi.' },
      { jp: '父は肉より魚が好きです。', reading: 'ちちは にくより さかなが すきです。', vi: 'Bố tôi thích cá hơn thịt.' },
      { jp: '子どもたちは甘い食べ物が大好きです。', reading: 'こどもたちは あまい たべものが だいすきです。', vi: 'Bọn trẻ rất thích đồ ăn ngọt.' },
    ],
  },
  {
    unitNumber: 8,
    title: 'Unit 8: Phương vị Không gian & Giới tính',
    titleJp: '場所・方向・男女',
    minnaLessonRef: 'Sau Minna Bài 10',
    bannerImage: '/images/kanji/daily-life-japan.jpg',
    themeFocus: '8 chữ miêu tả vị trí không gian (Minna Bài 10): 近く・間・右・左・外 và 男の人・女の人・犬.',
    kanjiRange: [84, 91],
    hakaseTitle: '漢字博士 8: Sơ đồ 6 vị trí chuẩn Minna Bài 10',
    hakaseTips: [
      'Tổng hợp các từ chỉ vị trí đã học: 上 (trên) ⇄ 下 (dưới), 前 (trước) ⇄ 後ろ (sau), 右 (phải) ⇄ 左 (trái), 中 (trong) ⇄ 外 (ngoài), 間 (giữa), 近く (gần).',
      'Chú ý cấu trúc khung bọc ở 3 chữ mới: 左 (góc trên trái), 近 (góc dưới trái), 間 (bao 3 phía mở đáy).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Chỉ đường quanh bưu điện',
    readingLines: [
      { jp: '銀行は駅の近くにあります。', reading: 'ぎんこうは えきの ちかくに あります。', vi: 'Ngân hàng nằm ở gần nhà ga.' },
      { jp: '銀行と本屋の間に小さい喫茶店があります。', reading: 'ぎんこうと ほんやの あいだに ちいさい きっさてんが あります。', vi: 'Giữa ngân hàng và hiệu sách có quán cà phê nhỏ.' },
      { jp: '店の外に白い犬がいます。', reading: 'みせの そとに しろい いぬが います。', vi: 'Bên ngoài cửa hàng có chú chó trắng.' },
    ],
  },
  {
    unitNumber: 9,
    title: 'Unit 9: 8 Động từ Sinh hoạt hằng ngày & Bạn bè',
    titleJp: '毎日の動詞と友達',
    minnaLessonRef: 'Sau Minna Bài 10',
    bannerImage: '/images/kanji/daily-life-japan.jpg',
    themeFocus: '10 chữ động từ tần suất cao nhất N5: 書・聞・読・見・話・買・起・帰 cùng từ ghép 友達 (bạn bè).',
    kanjiRange: [92, 101],
    hakaseTitle: '漢字博士 9: Nhận diện chữ Hán đi cùng đuôi Okurigana',
    hakaseTips: [
      'Động từ Nhật kết hợp Kanji (phần gốc nghĩa) + Hiragana phía sau (Okurigana): 書きます, 聞きます, 読みます, 見ます, 話します, 買います, 起きます, 帰ります.',
      'Chú ý 2 chữ chứa bộ Ngôn (言): 読 (Đọc) và 話 (Nói chuyện)!',
    ],
    readingTitle: 'Đoạn đọc thực hành: Ngày chủ nhật cùng bạn bè',
    readingLines: [
      { jp: '日曜日に友達とデパートで買い物をしました。', reading: 'にちようびに ともだちと デパートで かいものを しました。', vi: 'Chủ nhật tôi đi mua sắm ở bách hóa cùng bạn.' },
      { jp: 'それからカフェでたくさん話しました。', reading: 'それから カフェで たくさん はなしました。', vi: 'Sau đó chúng tôi nói chuyện rất nhiều ở quán cà phê.' },
      { jp: '夜七時にうちへ帰りました。', reading: 'よる しちじに うちへ かえりました。', vi: '7 giờ tối tôi về đến nhà.' },
    ],
  },
  {
    unitNumber: 10,
    title: 'Unit 10: Giải trí, Phim ảnh, Thư từ & Ngoại ngữ',
    titleJp: '趣味・映画・手紙・外国語',
    minnaLessonRef: 'Sau Minna Bài 10',
    bannerImage: '/images/kanji/daily-life-japan.jpg',
    themeFocus: '10 chữ chủ đề thư giãn & văn hóa: お茶・お酒・写真・手紙・映画・店・英語・日本語.',
    kanjiRange: [102, 111],
    hakaseTitle: '漢字博士 10: Những từ ghép 2 chữ đầy hình ảnh',
    hakaseTips: [
      '写 (chụp) + 真 (thật) = 写真 (bức ảnh); 映 (chiếu) + 画 (tranh) = 映画 (phim điện ảnh); 手 (tay) + 紙 (giấy) = 手紙 (lá thư)!',
      'Nhớ cặp bộ Thảo (艹) dễ nhầm: 茶 (Trà) và 英 (Anh - tiếng Anh 英語).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Món đồ tôi yêu thích',
    readingLines: [
      { jp: '私は日本の映画とお茶が好きです。', reading: 'わたしは にほんの えいがと おちゃが すきです。', vi: 'Tôi thích phim Nhật và trà Nhật.' },
      { jp: '休みの日に友達と写真を撮りました。', reading: 'やすみの ひに ともだちと しゃしんを とりました。', vi: 'Ngày nghỉ tôi đã chụp ảnh cùng bạn.' },
      { jp: '国のお母さんに手紙と写真を送ります。', reading: 'くにの おかあさんに てがみと しゃしんを おくります。', vi: 'Tôi sẽ gửi thư và ảnh cho mẹ ở quê nhà.' },
    ],
  },
  {
    unitNumber: 11,
    title: 'Unit 11: Cho–Nhận, Học tập, Du lịch & Hoa',
    titleJp: 'あげます・もらいます・勉強・旅行',
    minnaLessonRef: 'Sau Minna Bài 15',
    bannerImage: '/images/kanji/four-seasons-town.jpg',
    themeFocus: '10 chữ gắn liền Minna Bài 7 & 11–15: 送・切手・貸⇄借・旅行・教⇄習・勉強・花.',
    kanjiRange: [112, 121],
    hakaseTitle: '漢字博士 11: Hai cặp động từ đối ứng cốt lõi',
    hakaseTips: [
      '貸します (cho mượn — có bộ 貝 tiền) ⇄ 借ります (mượn — có bộ 亻 người).',
      '教えます (dạy) ⇄ 習います (học từ thầy). Nhớ luôn 切手 (きって - con tem)!',
    ],
    readingTitle: 'Đoạn đọc thực hành: Kế hoạch du lịch và học tập',
    readingLines: [
      { jp: '図書館で旅行の本を借りました。', reading: 'としょかんで りょこうの ほんを かりました。', vi: 'Tôi đã mượn sách du lịch ở thư viện.' },
      { jp: '先生は親切に日本語を教えてくれます。', reading: 'せんせいは しんせつに にほんごを おしえてくれます。', vi: 'Thầy giáo dạy tiếng Nhật rất tận tình.' },
      { jp: '来月、桜の花を見に行きます。', reading: 'らいげつ、さくらの はなを みに いきます。', vi: 'Tháng sau tôi sẽ đi ngắm hoa anh đào.' },
    ],
  },
  {
    unitNumber: 12,
    title: 'Unit 12: Hành động Ngoài phố, Thời tiết & Mua bán',
    titleJp: '町の行動・雨・売買',
    minnaLessonRef: 'Sau Minna Bài 15',
    bannerImage: '/images/kanji/four-seasons-town.jpg',
    themeFocus: '10 chữ động từ thông dụng khi đi ngoài phố: 歩・待・立・止・雨・入⇄出・売・使・作.',
    kanjiRange: [122, 131],
    hakaseTitle: '漢字博士 12: Cặp vào–ra & mua–bán chuẩn JLPT',
    hakaseTips: [
      '入ります (vào) ⇄ 出ます (ra) → 入口 (いりぐち - lối vào) ⇄ 出口 (でぐち - lối ra).',
      '買います (mua - có lưới 罒 + tiền 貝) ⇄ 売ります (bán - có 士 trên đầu).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Buổi chiều trời mưa ở phố',
    readingLines: [
      { jp: '雨が降っていますから、駅の出口で待ちます。', reading: 'あめが ふっていますから、えきの でぐちで まちます。', vi: 'Vì trời đang mưa nên tôi đợi ở cửa ra nhà ga.' },
      { jp: 'あの店で安い傘を売っています。', reading: 'あの みせで やすい かさを うっています。', vi: 'Cửa hàng kia đang bán ô giá rẻ.' },
      { jp: 'うちへ帰ってから、晩ごはんを作ります。', reading: 'うちへ かえってから、ばんごはんを つくります。', vi: 'Sau khi về nhà tôi sẽ nấu bữa tối.' },
    ],
  },
  {
    unitNumber: 13,
    title: 'Unit 13: Tính từ Miêu tả Mở rộng (Đối lập)',
    titleJp: 'いろいろな形容詞',
    minnaLessonRef: 'Sau Minna Bài 20',
    bannerImage: '/images/kanji/four-seasons-town.jpg',
    themeFocus: '11 tính từ đuôi い cực quan trọng: 明⇄暗, 広, 多⇄少, 長⇄短, 悪, 重⇄軽, 早.',
    kanjiRange: [132, 142],
    hakaseTitle: '漢字博士 13: 5 Cặp tính từ trái nghĩa cần thuộc nằm lòng',
    hakaseTips: [
      '明るい (sáng) ⇄ 暗い (tối) • 多い (nhiều) ⇄ 少ない (ít) • 長い (dài) ⇄ 短い (ngắn) • 重い (nặng) ⇄ 軽い (nhẹ).',
      'Chú ý cách dùng: 多い và 少ない không đứng trực tiếp trước danh từ như các tính từ khác (nói 人が多い, không nói 多い人!).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Căn phòng mới của tôi',
    readingLines: [
      { jp: '新しい部屋は広くて明るいです。', reading: 'あたらしい へやは ひろくて あかるいです。', vi: 'Căn phòng mới vừa rộng vừa sáng sủa.' },
      { jp: '前の部屋は少し暗かったです。', reading: 'まえの へやは すこし くらかったです。', vi: 'Phòng trước hơi tối một chút.' },
      { jp: 'このかばんは軽いですから、毎日使っています。', reading: 'この かばんは かるいですから、まいにち つかっています。', vi: 'Chiếc cặp này nhẹ nên tôi dùng mỗi ngày.' },
    ],
  },
  {
    unitNumber: 14,
    title: 'Unit 14: Tính từ な, Tàu điện ngầm & Công việc',
    titleJp: 'な形容詞・地下鉄・仕事',
    minnaLessonRef: 'Sau Minna Bài 20',
    bannerImage: '/images/kanji/four-seasons-town.jpg',
    themeFocus: '11 chữ tạo ra hàng loạt từ ghép 2 chữ quen thuộc: 便利, 元気, 親切, 有名, 地下鉄, 仕事.',
    kanjiRange: [143, 153],
    hakaseTitle: '漢字博士 14: Nhớ theo cụm 2 chữ (熟語) siêu tốc',
    hakaseTips: [
      'Cả 11 chữ Unit 14 gần như luôn xuất hiện theo cặp đôi: 便+利 (tiện lợi), 元+気 (khỏe mạnh), 親+切 (tử tế), 有+名 (nổi tiếng), 地+下+鉄 (tàu điện ngầm), 仕+事 (công việc)!',
      'Mẹo: Chỉ cần thuộc 6 từ ghép đó là bạn đã nhớ sạch cả 11 chữ Hán của Unit 14!',
    ],
    readingTitle: 'Đoạn đọc thực hành: Cuộc sống tại thành phố lớn',
    readingLines: [
      { jp: '東京は地下鉄があって、とても便利です。', reading: 'とうきょうは ちかてつが あって、とても べんりです。', vi: 'Tokyo có tàu điện ngầm nên rất tiện lợi.' },
      { jp: '会社の人はみんな親切で元気です。', reading: 'かいしゃの ひとは みんな しんせつで げんきです。', vi: 'Mọi người ở công ty đều tử tế và tràn đầy năng lượng.' },
      { jp: '仕事は忙しいですが、楽しいです。', reading: 'しごとは いそがしいですが、たのしいです。', vi: 'Công việc tuy bận nhưng rất vui.' },
    ],
  },
  {
    unitNumber: 15,
    title: 'Unit 15: 4 Phương hướng, Tokyo, Ẩm thực & Cơ thể',
    titleJp: '東西南北・東京・料理・体',
    minnaLessonRef: 'Sau Minna Bài 20',
    bannerImage: '/images/kanji/four-seasons-town.jpg',
    themeFocus: '12 chữ cốt lõi: 東・西・南・北, 東京, 夜, 料理, 口・目・足 và 曜日.',
    kanjiRange: [154, 165],
    hakaseTitle: '漢字博士 15: Bản đồ 4 hướng & 4 cửa ra nhà ga',
    hakaseTips: [
      'Ghép 4 hướng + 口 (cửa): 東口 (cửa Đông), 西口 (cửa Tây), 南口 (cửa Nam), 北口 (cửa Bắc) — cực kỳ thực dụng khi đi ga tàu ở Nhật!',
      'Chữ 曜 (18 nét) trông có vẻ nhiều nét nhưng bổ ra chỉ gồm 3 mảnh quen: 日 (mặt trời) + 羽 (cánh) + 隹 (chim).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Cuối tuần của mình',
    readingLines: [
      { jp: '東京駅の東口で友達に会いました。', reading: 'とうきょうえきの ひがしぐちで ともだちに あいました。', vi: 'Tôi đã gặp bạn ở cửa Đông ga Tokyo.' },
      { jp: '昼にベトナム料理を食べました。', reading: 'ひるに ベトナムりょうりを たべました。', vi: 'Buổi trưa chúng tôi ăn món Việt Nam.' },
      { jp: 'たくさん歩いたので、夜は足が痛くなりました。', reading: 'たくさん あるいたので、よるは あしが いたくなりました。', vi: 'Vì đi bộ nhiều nên tối chân bị đau.' },
    ],
  },
  {
    unitNumber: 16,
    title: 'Unit 16: Suy nghĩ, Lời nói, Chữ Hán & Cách làm (〜方)',
    titleJp: '思う・言う・漢字・〜方',
    minnaLessonRef: 'Sau Minna Bài 21',
    bannerImage: '/images/kanji/four-seasons-town.jpg',
    themeFocus: '11 chữ gắn trực tiếp với Minna Bài 21 (〜と思います・〜と言いました): 降・思・寝・終・言・知・動・同・漢字・方.',
    kanjiRange: [166, 176],
    hakaseTitle: '漢字博士 16: Mẫu danh từ hóa "Cách làm 〜方"',
    hakaseTips: [
      'Động từ thể ます bỏ ます + 方 (かた) = Cách làm: 読み方 (cách đọc), 書き方 (cách viết), 作り方 (cách làm), 使い方 (cách dùng).',
      '降ります có 2 nghĩa: 雨が降ります (ふります - mưa rơi) và 電車を降ります (おります - xuống tàu).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Ý kiến về việc học chữ Hán',
    readingLines: [
      { jp: '私は漢字の勉強は面白いと思います。', reading: 'わたしは かんじの べんきょうは おもしろいと おもいます。', vi: 'Tôi nghĩ việc học chữ Hán rất thú vị.' },
      { jp: '同じ形を覚えると、すぐ分かります。', reading: 'おなじ かたちを おぼえると、すぐ わかります。', vi: 'Nếu nhớ các phần hình giống nhau thì sẽ hiểu ngay.' },
      { jp: '授業が終わってから、友達と運動します。', reading: 'じゅぎょうが おわってから、ともだちと うんどうします。', vi: 'Sau khi tan học, tôi đi tập thể dục cùng bạn.' },
    ],
  },
  {
    unitNumber: 17,
    title: 'Unit 17: Bản đồ Khu phố, Quần áo & Âm nhạc',
    titleJp: '町の地図・服・音楽',
    minnaLessonRef: 'Sau Minna Bài 22',
    bannerImage: '/images/kanji/four-seasons-town.jpg',
    themeFocus: '11 chữ gắn liền Minna Bài 22 (mệnh đề bổ nghĩa): 地図・図書館・銀行・町・住・度・服・着・音楽・持.',
    kanjiRange: [177, 187],
    hakaseTitle: '漢字博士 17: Bộ 3 chữ cùng thành phần 寺 (時・待・持)',
    hakaseTips: [
      'Chốt trọn bộ 3 huyền thoại N5: 時 (日 mặt trời → Giờ) • 待 (彳 bước chân → Đợi) • 持 (扌 bàn tay → Cầm/Mang)!',
      'Nhớ cặp công trình: 図書館 (thư viện), 映画館 (rạp phim), 銀行 (ngân hàng).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Khu phố tôi đang sống',
    readingLines: [
      { jp: '私が住んでいる町に大きい図書館があります。', reading: 'わたしが すんでいる まちに おおきい としょかんが あります。', vi: 'Khu phố tôi đang sống có thư viện lớn.' },
      { jp: '青い服を着ている人が田中さんです。', reading: 'あおい ふくを きている ひとが たなかさんです。', vi: 'Người đang mặc áo xanh là anh Tanaka.' },
      { jp: 'もう一度音楽を聞きに行きたいです。', reading: 'もういちど おんがくを ききに いきたいです。', vi: 'Tôi muốn đi nghe hòa nhạc thêm một lần nữa.' },
    ],
  },
  {
    unitNumber: 18,
    title: 'Unit 18: Bốn mùa, Kiến trúc, Bệnh viện & Lái xe',
    titleJp: '春夏秋冬・建物・病院・運転',
    minnaLessonRef: 'Sau Minna Bài 23',
    bannerImage: '/images/kanji/four-seasons-town.jpg',
    themeFocus: '12 chữ gắn liền Minna Bài 23 (〜とき・〜と): 春・夏・秋・冬, 道・食堂・建物, 病院・体, 運転・乗.',
    kanjiRange: [188, 199],
    hakaseTitle: '漢字博士 18: 4 Mùa Nhật Bản & Động từ Lên/Xuống tàu',
    hakaseTips: [
      '4 mùa cực đẹp: 春 (Xuân - mặt trời ấp mầm), 夏 (Hạ - đội mũ trẩy hội), 秋 (Thu - lúa vàng & lá đỏ lửa), 冬 (Đông - băng giá).',
      'Cặp đi phương tiện: 電車に乗ります (lên tàu) ⇄ 電車を降ります (xuống tàu).',
    ],
    readingTitle: 'Đoạn đọc thực hành: Bốn mùa Nhật Bản',
    readingLines: [
      { jp: '春になると、道にきれいな花が咲きます。', reading: 'はるに なると、みちに きれいな はなが さきます。', vi: 'Hễ sang xuân là hoa đẹp nở dọc con đường.' },
      { jp: '冬は寒いですから、体に気をつけます。', reading: 'ふゆは さむいですから、からだに きをつけます。', vi: 'Mùa đông lạnh nên tôi giữ gìn sức khỏe.' },
      { jp: '病気のとき、近くの病院へ行きます。', reading: 'びょうきの とき、ちかくの びょういんへ いきます。', vi: 'Khi bị ốm thì tôi đến bệnh viện gần nhà.' },
    ],
  },
  {
    unitNumber: 19,
    title: 'Unit 19: Gia phả Gia đình, Biển & Đồng hồ',
    titleJp: '家族の呼び方・海・時計',
    minnaLessonRef: 'Sau Minna Bài 24',
    bannerImage: '/images/kanji/four-seasons-town.jpg',
    themeFocus: '10 chữ gắn liền Minna Bài 24 (cho–nhận trong gia đình): 家族・家内・奥さん・兄・弟・姉・妹・海・時計.',
    kanjiRange: [200, 209],
    hakaseTitle: '漢字博士 19: Bảng Xưng hô Gia đình (Nhà mình vs Nhà người khác)',
    hakaseTips: [
      'Bố mẹ: 父/母 (mình) ⇄ お父さん/お母さん (người khác).',
      'Anh chị em: 兄・姉・弟・妹 (mình) ⇄ お兄さん・お姉さん・弟さん・妹さん (người khác).',
      'Vợ chồng: 主人・家内 (mình) ⇄ ご主人・奥さん (người khác)!',
    ],
    readingTitle: 'Đoạn đọc thực hành: Quà sinh nhật từ gia đình',
    readingLines: [
      { jp: '誕生日に兄から時計をもらいました。', reading: 'たんじょうびに あにから とけいを もらいました。', vi: 'Dịp sinh nhật tôi được anh trai tặng đồng hồ.' },
      { jp: '姉は家族の写真を撮ってくれました。', reading: 'あねは かぞくの しゃしんを とってくれました。', vi: 'Chị gái đã chụp ảnh gia đình giúp tôi.' },
      { jp: '夏休みに弟と妹と海へ行きます。', reading: 'なつやすみに おとうとと いもうとと うみへ いきます。', vi: 'Nghỉ hè tôi đi biển cùng em trai và em gái.' },
    ],
  },
  {
    unitNumber: 20,
    title: 'Unit 20: Phòng ốc, Cửa sổ, Ca hát, Thời tiết & Suy ngẫm',
    titleJp: '部屋・窓の開閉・歌・天気・考える',
    minnaLessonRef: 'Sau Minna Bài 25',
    bannerImage: '/images/kanji/four-seasons-town.jpg',
    themeFocus: '11 chữ khép lại hành trình 220 Kanji Tập 1: 部屋・教室・窓・開⇄閉・歌・意味・天気・考.',
    kanjiRange: [210, 220],
    hakaseTitle: '漢字博士 20: Chinh phục trọn bộ 220 chữ Hán Sơ cấp I!',
    hakaseTips: [
      'Phân biệt 開けます (mở) ⇄ 閉めます (đóng) — cả hai cùng dùng khung cổng 門!',
      'Chữ 屋 ghép sau tên đồ vật biến thành tên tiệm: 本屋 (hiệu sách), 花屋 (tiệm hoa), 魚屋 (hàng cá), 肉屋 (hàng thịt)!',
    ],
    readingTitle: 'Đoạn đọc thực hành: Tốt nghiệp 220 chữ Hán N5!',
    readingLines: [
      { jp: '天気がいいですから、教室の窓を開けましょう。', reading: 'てんきが いいですから、きょうしつの まどを あけましょう。', vi: 'Vì thời tiết đẹp nên chúng ta hãy mở cửa sổ lớp học nhé.' },
      { jp: '日本語の歌の意味がよく分かりました。', reading: 'にほんごの うたの いみが よく わかりました。', vi: 'Tôi đã hiểu rõ ý nghĩa của bài hát tiếng Nhật.' },
      { jp: 'これからも毎日漢字の勉強を続けようと考えています。', reading: 'これからも まいにち かんじの べんきょうを つづけようと かんがえています。', vi: 'Từ nay về sau tôi cũng dự định tiếp tục học Kanji mỗi ngày.' },
    ],
  },
];

export interface RadicalPositionGroup {
  id: RadicalPositionCode;
  roman: string;
  nameJp: string;
  nameVi: string;
  description: string;
  radicals: Array<{
    symbol: string;
    nameVi: string;
    meaningVi: string;
    examples: string[];
  }>;
}

export const SEVEN_RADICAL_POSITIONS: RadicalPositionGroup[] = [
  {
    id: 'left',
    roman: 'I',
    nameJp: '偏 (へん)',
    nameVi: 'Vị trí Bên trái',
    description: 'Chiếm số lượng lớn nhất trong chữ Hán — phần bên trái thường tiết lộ nhóm NGHĨA của chữ.',
    radicals: [
      { symbol: '亻', nameVi: 'Nhân đứng', meaningVi: 'Con người, hành động người', examples: ['休', '何', '体', '使', '作', '住', '借', '仕', '便'] },
      { symbol: '彳', nameVi: 'Xích', meaningVi: 'Bước đi, đường phố', examples: ['行', '後', '待'] },
      { symbol: '氵', nameVi: 'Chấm Thủy', meaningVi: 'Nước, chất lỏng', examples: ['酒', '海', '漢'] },
      { symbol: '女', nameVi: 'Nữ', meaningVi: 'Phụ nữ, gia đình', examples: ['好', '姉', '妹'] },
      { symbol: '扌', nameVi: 'Thủ gẩy', meaningVi: 'Bàn tay, cầm nắm', examples: ['持'] },
      { symbol: '木', nameVi: 'Mộc', meaningVi: 'Cây cối, trường học', examples: ['校'] },
      { symbol: '日', nameVi: 'Nhật', meaningVi: 'Mặt trời, ánh sáng, thời gian', examples: ['時', '晩', '明', '暗', '映', '曜'] },
      { symbol: '言', nameVi: 'Ngôn', meaningVi: 'Lời nói, đọc, ngôn ngữ', examples: ['読', '話', '語', '計'] },
      { symbol: '車', nameVi: 'Xa', meaningVi: 'Xe cộ, vận chuyển', examples: ['転', '軽'] },
      { symbol: '金', nameVi: 'Kim', meaningVi: 'Kim loại, sắt, bạc', examples: ['鉄', '銀'] },
      { symbol: '飠', nameVi: 'Thực', meaningVi: 'Đồ ăn, uống, quán xá', examples: ['飲', '館'] },
      { symbol: '糸', nameVi: 'Mịch', meaningVi: 'Sợi chỉ, giấy, kết nối', examples: ['紙', '終'] },
    ],
  },
  {
    id: 'right',
    roman: 'II',
    nameJp: '旁 (つくり)',
    nameVi: 'Vị trí Bên phải',
    description: 'Nằm ở nửa phải chữ Hán — thường mang vai trò chỉ công cụ, hành động hoặc âm đọc Onyomi.',
    radicals: [
      { symbol: '力', nameVi: 'Lực', meaningVi: 'Sức mạnh, chuyển động', examples: ['動', '勉'] },
      { symbol: '刀・刂', nameVi: 'Đao đứng', meaningVi: 'Con dao, cắt, sắc bén', examples: ['切', '利', '前'] },
      { symbol: '攵', nameVi: 'Phộc', meaningVi: 'Cầm gậy/thước chỉ dạy', examples: ['教'] },
      { symbol: '欠', nameVi: 'Khiếm', meaningVi: 'Há miệng uống / hát', examples: ['飲', '歌'] },
      { symbol: '寺', nameVi: 'Tự', meaningVi: 'Chùa (bộ 3 時・待・持)', examples: ['時', '待', '持'] },
      { symbol: '阝', nameVi: 'Ấp (phải)', meaningVi: 'Khu vực, bộ phận', examples: ['部'] },
      { symbol: '斤', nameVi: 'Cân', meaningVi: 'Chiếc rìu đẽo gỗ', examples: ['新', '近'] },
    ],
  },
  {
    id: 'top',
    roman: 'III',
    nameJp: '冠 (かんむり)',
    nameVi: 'Vị trí Phía trên (Đội đầu)',
    description: 'Đội lên phía trên như chiếc vương miện hay mái nhà che chở cho phần dưới.',
    radicals: [
      { symbol: '宀', nameVi: 'Miên', meaningVi: 'Mái nhà, phòng ốc', examples: ['安', '家', '字', '室', '寝'] },
      { symbol: '艹', nameVi: 'Thảo đầu', meaningVi: 'Cỏ cây, hoa lá, trà', examples: ['花', '茶', '英'] },
      { symbol: '雨', nameVi: 'Vũ', meaningVi: 'Mưa, sấm sét, điện', examples: ['雨', '電'] },
      { symbol: '𠆢', nameVi: 'Nhân nóc', meaningVi: 'Tụ họp dưới mái che', examples: ['金', '会', '今', '食'] },
      { symbol: '穴', nameVi: 'Huyệt', meaningVi: 'Ô trống, cửa sổ', examples: ['窓'] },
      { symbol: '耂', nameVi: 'Lão', meaningVi: 'Bậc trưởng bối, suy ngẫm', examples: ['者', '考'] },
      { symbol: '⺍・亠', nameVi: 'Đầu / Tia sáng', meaningVi: 'Đỉnh cao, tri thức', examples: ['学', '高', '京', '夜', '六'] },
    ],
  },
  {
    id: 'bottom',
    roman: 'IV',
    nameJp: '脚 (あし)',
    nameVi: 'Vị trí Phía dưới (Chân đế)',
    description: 'Làm bệ đỡ vững chắc ở nửa dưới của chữ Hán (đôi chân, trái tim, tiền tệ, ngọn lửa).',
    radicals: [
      { symbol: '心', nameVi: 'Tâm', meaningVi: 'Trái tim, suy nghĩ, cảm xúc', examples: ['思', '悪', '意', '窓'] },
      { symbol: '儿', nameVi: 'Nhi', meaningVi: 'Đôi chân bước đi', examples: ['先', '見', '元', '兄', '売'] },
      { symbol: '貝', nameVi: 'Bối', meaningVi: 'Tiền bạc (vỏ sò xưa)', examples: ['員', '買', '貸'] },
      { symbol: '灬', nameVi: 'Hỏa nằm', meaningVi: '4 đốm lửa / đuôi cá', examples: ['黒', '魚'] },
      { symbol: '子', nameVi: 'Tử', meaningVi: 'Đứa trẻ, học sinh', examples: ['学', '字'] },
      { symbol: '木', nameVi: 'Mộc đế', meaningVi: 'Giá gỗ, gốc cây', examples: ['楽', '休'] },
    ],
  },
  {
    id: 'top_left',
    roman: 'V',
    nameJp: '垂 (たれ)',
    nameVi: 'Vị trí Góc trên trái',
    description: 'Che phủ từ đỉnh trên kéo dọc xuống cạnh trái như một mái hiên hay tấm rèm.',
    radicals: [
      { symbol: '广', nameVi: 'Nghiễm', meaningVi: 'Mái nhà rộng, cửa hiệu', examples: ['店', '広', '度'] },
      { symbol: '疒', nameVi: 'Nạch', meaningVi: 'Giường bệnh, ốm đau', examples: ['病'] },
      { symbol: '尸', nameVi: 'Thi', meaningVi: 'Mái nhà, bóng người', examples: ['屋', '昼'] },
      { symbol: '𠂇', nameVi: 'Tả hữu', meaningVi: 'Bàn tay vươn ra', examples: ['左', '右', '友', '有'] },
    ],
  },
  {
    id: 'bottom_left',
    roman: 'VI',
    nameJp: '繞 (にょう)',
    nameVi: 'Vị trí Góc dưới trái',
    description: 'Ôm vòng từ bên trái uốn ngang sang đáy như con đường dẫn bước hoặc nền móng công trình.',
    radicals: [
      { symbol: '辶', nameVi: 'Sước', meaningVi: 'Con đường, đi lại, gửi đi', examples: ['週', '近', '道', '運', '送', '達'] },
      { symbol: '走', nameVi: 'Tẩu', meaningVi: 'Chạy, đứng bật dậy', examples: ['起'] },
      { symbol: '廴', nameVi: 'Dẫn', meaningVi: 'Nền móng kéo dài', examples: ['建'] },
      { symbol: '免', nameVi: 'Miễn', meaningVi: 'Nỗ lực vượt qua', examples: ['勉'] },
    ],
  },
  {
    id: 'enclosure',
    roman: 'VII',
    nameJp: '構 (かまえ)',
    nameVi: 'Vị trí Đóng khung (Bao quanh)',
    description: 'Bao bọc bên ngoài phần lõi ở giữa (4 phía kín, 3 phía mở đáy, hoặc hộp chữ U/C).',
    radicals: [
      { symbol: '囗', nameVi: 'Vi (4 phía)', meaningVi: 'Biên giới, khung bản đồ', examples: ['国', '図', '四', '田'] },
      { symbol: '門', nameVi: 'Môn (cổng)', meaningVi: 'Hai cánh cửa mở/đóng/nghe', examples: ['間', '聞', '開', '閉'] },
      { symbol: '冂', nameVi: 'Quynh (mái)', meaningVi: 'Không gian bên trong', examples: ['同', '内', '円', '肉'] },
      { symbol: '匚・凵', nameVi: 'Hộp / Khung', meaningVi: 'Hộp thuốc, khung tranh', examples: ['医', '画'] },
    ],
  },
];

export const N5_KANJI_NINJA_REVIEWS = [
  {
    ninjaNumber: 1,
    title: '漢字忍者 1 — Tổng ôn Unit 1 – 5 (60 chữ nền tảng)',
    rangeLabel: 'Unit 1–5 (#1 日 → #60 転)',
    minnaMilestone: 'Hoàn thành sau Minna Bài 5',
    badgeTitle: 'Hạ Nhẫn Chữ Hán (60 chữ)',
    bannerImage: '/images/kanji/daily-life-japan.jpg',
    focusSkills: [
      'Đọc trôi chảy lịch thứ – ngày – tháng – năm và giá tiền Yên Nhật.',
      'Phân biệt cấu trúc Trên–Dưới (学・今・会・電) với Trái–Phải (休・時・校・駅).',
      'Đọc hiểu toàn bộ đoạn văn tự giới thiệu và lịch trình hằng ngày không cần Romaji.',
    ],
    readingPassage: {
      title: 'Bài đọc tổng hợp Ninja 1: Một tuần của anh Tanaka',
      jp: '田中さんは日本の会社の会社員です。毎朝七時半に家を出ます。自転車で駅へ行って、電車で会社へ行きます。午前九時から午後五時まで働きます。土曜日と日曜日は休みです。来週の日曜日に友達と山へ行きます。',
      reading: 'たなかさんは にほんの かいしゃの かいしゃいんです。まいあさ しちじはんに いえを でます。じてんしゃで えきへ いって、でんしゃで かいしゃへ いきます。ごぜん くじから ごご ごじまで はたらきます。どようびと にちようびは やすみです。らいしゅうの にちようびに ともだちと やまへ いきます。',
      vi: 'Anh Tanaka là nhân viên một công ty Nhật. Mỗi sáng anh rời nhà lúc 7 giờ rưỡi. Anh đạp xe ra ga rồi đi tàu điện tới công ty. Anh làm việc từ 9 giờ sáng đến 5 giờ chiều. Thứ Bảy và Chủ Nhật là ngày nghỉ. Chủ nhật tuần sau anh sẽ đi leo núi cùng bạn.',
    },
    quiz: [
      { prompt: '「今月の三日」 đọc chính xác là gì?', options: ['こんげつの みっか', 'いまつきの さんにち', 'こんがつの みっか', 'こんげつの さんか'], correctIndex: 0, explanation: '今月 đọc là こんげつ, 三日 là ngày mồng 3 (みっか).' },
      { prompt: 'Từ ghép 「自転車」 gồm 3 chữ Hán mang nghĩa gì?', options: ['Tàu điện', 'Xe đạp', 'Xe buýt', 'Nhà ga'], correctIndex: 1, explanation: '自 (tự) + 転 (lăn chuyển) + 車 (xe) = Xe đạp (じてんしゃ).' },
      { prompt: 'Chữ 「休」 ghép từ hai bộ thủ nào?', options: ['亻 (Người) + 木 (Cây)', '日 (Mặt trời) + 木 (Cây)', '亻 (Người) + 本 (Sách)', '木 (Cây) + 口 (Miệng)'], correctIndex: 0, explanation: 'Người (亻) dựa vào gốc cây (木) để nghỉ ngơi → 休 (やすみます).' },
    ],
  },
  {
    ninjaNumber: 2,
    title: '漢字忍者 2 — Tổng ôn Unit 6 – 10 (51 chữ đời sống)',
    rangeLabel: 'Unit 6–10 (#61 高 → #111 語)',
    minnaMilestone: 'Hoàn thành sau Minna Bài 10',
    badgeTitle: 'Trung Nhẫn Đời Sống (111 chữ)',
    bannerImage: '/images/kanji/daily-life-japan.jpg',
    focusSkills: [
      'Nắm chắc cặp trái nghĩa (高⇄安, 大⇄小, 新⇄古, 上⇄下, 右⇄左, 男⇄女).',
      'Nhận diện nhanh 3 kiểu khung mở rộng: 左 (trên trái), 近 (dưới trái), 間/聞 (cổng 門).',
      'Đọc thông thạo bài văn miêu tả sở thích, món ăn và hoạt động cuối tuần.',
    ],
    readingPassage: {
      title: 'Bài đọc tổng hợp Ninja 2: 「私の好きな物」 (Những điều tôi thích)',
      jp: '私は日本の食べ物と映画が大好きです。特に魚とお茶が好きです。駅の近くに安くて古い店があります。日曜日に友達とその店で昼ごはんを食べて、写真を撮りました。それから映画を見て、夜七時に帰りました。',
      reading: 'わたしは にほんの たべものと えいがが だいすきです。とくに さかなと おちゃが すきです。えきの ちかくに やすくて ふるい みせが あります。にちようびに ともだちと そのみせで ひるごはんを たべて、しゃしんを とりました。それから えいがを みて、よる しちじに かえりました。',
      vi: 'Tôi rất thích đồ ăn Nhật và phim ảnh. Đặc biệt tôi thích cá và trà. Gần ga có một quán ăn vừa rẻ vừa cổ. Chủ nhật tôi ăn trưa cùng bạn ở quán đó và chụp ảnh. Sau đó xem phim rồi về nhà lúc 7 giờ tối.',
    },
    quiz: [
      { prompt: 'Cặp chữ trái nghĩa với 「新しい」 là gì?', options: ['古い', '安い', '小さい', '白い'], correctIndex: 0, explanation: '新しい (mới) ⇄ 古い (cũ).' },
      { prompt: 'Từ 「新聞」 được ghép từ 新 (mới) + 聞 (nghe) có nghĩa là gì?', options: ['Bức thư', 'Tờ báo', 'Bộ phim', 'Bức ảnh'], correctIndex: 1, explanation: '新聞 (しんぶん) = tin tức mới nghe được = Tờ báo!' },
      { prompt: 'Chữ 「間」 và 「聞」 thuộc khung cấu trúc nào?', options: ['Trái – Phải', 'Trên – Dưới', 'Bao 3 phía mở đáy (Cổng 門)', 'Đóng kín 4 phía'], correctIndex: 2, explanation: 'Cả 間 (khoảng giữa) và 聞 (nghe) đều dùng bộ Môn 門 mở đáy.' },
    ],
  },
  {
    ninjaNumber: 3,
    title: '漢字忍者 3 — Tổng ôn Unit 11 – 15 (54 chữ mở rộng)',
    rangeLabel: 'Unit 11–15 (#112 送 → #165 曜)',
    minnaMilestone: 'Hoàn thành sau Minna Bài 20',
    badgeTitle: 'Thượng Nhẫn Thực Chiến (165 chữ)',
    bannerImage: '/images/kanji/four-seasons-town.jpg',
    focusSkills: [
      'Tránh bẫy ngữ nghĩa: 貸す⇄借りる, 教える⇄習う, 入る⇄出る, 買う⇄売る.',
      'Thuộc nhóm từ ghép 2 chữ N5–N4: 便利, 元気, 親切, 有名, 地下鉄, 仕事, 料理.',
      'Định hướng thành thạo 4 phương 東・西・南・北 và bộ phận cơ thể 口・目・足.',
    ],
    readingPassage: {
      title: 'Bài đọc tổng hợp Ninja 3: 「僕の週末」 (Cuối tuần của mình)',
      jp: '土曜日は朝から雨でした。地下鉄で東京の東口へ行って、友達と有名な店で料理を食べました。その店は広くて明るいです。店員もとても親切でした。日曜日はいい天気でしたから、公園をたくさん歩きました。',
      reading: 'どようびは あさから あめでした。ちかてつで とうきょうの ひがしぐちへ いって、ともだちと ゆうめいな みせで りょうりを たべました。そのみせは ひろくて あかるいです。てんいんも とても しんせつでした。にちようびは いい てんきでしたから、こうえんを たくさん あるきました。',
      vi: 'Thứ Bảy trời mưa từ sáng. Tôi đi tàu điện ngầm tới cửa Đông Tokyo rồi ăn cùng bạn ở một quán nổi tiếng. Quán đó vừa rộng vừa sáng sủa. Nhân viên cũng rất tử tế. Chủ nhật trời đẹp nên tôi đã đi bộ rất nhiều trong công viên.',
    },
    quiz: [
      { prompt: 'Trong câu 「図書館で本を＿＿＿」, động từ nào nghĩa là "mượn"?', options: ['借りました', '貸しました', '売りました', '送りました'], correctIndex: 0, explanation: '借ります (かります) = mượn; 貸します (かします) = cho mượn.' },
      { prompt: 'Từ nào có nghĩa là "Tàu điện ngầm"?', options: ['自転車', '地下鉄', '自動車', '映画館'], correctIndex: 1, explanation: '地 (đất) + 下 (dưới) + 鉄 (đường sắt) = 地下鉄 (ちかてつ).' },
      { prompt: 'Chữ 「明」 ghép từ 日 (Mặt trời) + 月 (Mặt trăng) có nghĩa là gì?', options: ['Tối tăm', 'Sáng sủa', 'Nặng nề', 'Ngắn ngủi'], correctIndex: 1, explanation: 'Cả mặt trời và mặt trăng cùng tỏa sáng → 明るい (sáng sủa).' },
    ],
  },
  {
    ninjaNumber: 4,
    title: '漢字忍者 4 — Chốt Hạ 220 Chữ & Bản Đồ 7 Vị Trí Bộ Thủ',
    rangeLabel: 'Unit 16–20 (#166 降 → #220 考) & Toàn tập 220 chữ',
    minnaMilestone: 'Hoàn thành trọn bộ Minna no Nihongo I (Bài 25)',
    badgeTitle: 'Hokage Kanji N5 (220/220 chữ)',
    bannerImage: '/images/kanji/ninja-7-radicals.jpg',
    focusSkills: [
      'Tổng hợp trọn vẹn 7 vị trí Bộ thủ (偏・旁・冠・脚・垂・繞・構) để tự suy nghĩa chữ Hán N4–N2 sau này!',
      'Đọc viết trôi chảy 4 mùa 春夏秋冬, gia phả gia đình 家族 và công trình khu phố 図書館・病院・銀行.',
      'Sẵn sàng bước lên trình độ N4 / Minna Kanji II với nền tảng vững vàng 220 chữ + 351 từ Hán.',
    ],
    readingPassage: {
      title: 'Bài đọc tổng hợp Ninja 4: Cuộc sống 4 mùa bên gia đình',
      jp: '私は今、静かな町に住んでいます。家の近くに大きい図書館と病院があります。春は花が咲いて、夏は家族と海へ行きます。秋は音楽を聞いたり、料理を作ったりします。冬は寒いので、部屋の窓を閉めて温かいお茶を飲みます。',
      reading: 'わたしは いま、しずかな まちに すんでいます。いえの ちかくに おおきい としょかんと びょういんが あります。はるは はなが さいて、なつは かぞくと うみへ いきます。あきは おんがくを きいたり、りょうりを つくったり します。ふゆは さむいので、へやの まどを しめて あたたかい おちゃを のみます。',
      vi: 'Hiện tôi đang sống ở một thị trấn yên tĩnh. Gần nhà có thư viện lớn và bệnh viện. Mùa xuân hoa nở, mùa hè tôi đi biển cùng gia đình. Mùa thu thì nghe nhạc, nấu ăn. Mùa đông trời lạnh nên tôi đóng cửa sổ phòng lại và uống trà nóng.',
    },
    quiz: [
      { prompt: 'Trong bộ 3 chữ có thành phần 寺, chữ nào mang nghĩa "Cầm / Mang theo"?', options: ['時', '待', '持', '寺'], correctIndex: 2, explanation: '持 có bộ Thủ 扌 (bàn tay) ở bên trái → 持ちます (cầm, mang theo).' },
      { prompt: 'Các chữ 「週・近・道・運・送」 đều chứa bộ thủ 辶 ở vị trí nào?', options: ['Bên trái (偏)', 'Phía trên (冠)', 'Góc dưới trái (繞)', 'Đóng kín 4 phía (構)'], correctIndex: 2, explanation: 'Bộ Sước 辶 (con đường) nằm ở vị trí Góc dưới trái (繞).' },
      { prompt: 'Từ 「家内」 và 「奥さん」 đều có nghĩa là gì?', options: ['Chồng', 'Vợ', 'Chị gái', 'Em gái'], correctIndex: 1, explanation: '家内 (かない - vợ của mình), 奥さん (おくさん - vợ của người khác).' },
    ],
  },
];

export function getN5KanjiRoadmapPayload() {
  return {
    methodology: N5_KANJI_METHODOLOGY,
    part1: N5_KANJI_PART1,
    part2: N5_KANJI_PART2,
    units: N5_KANJI_BOOK_UNITS,
    ninjaReviews: N5_KANJI_NINJA_REVIEWS,
    sevenRadicalPositions: SEVEN_RADICAL_POSITIONS,
    kanji: N5_BOOK_KANJI_ALL,
  };
}
