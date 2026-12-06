// =========================================================================
// HUST NIHONGO 3.0 CURATED DATASETS
// 1. Full Hiragana & Katakana (46 Gojuon + 25 Dakuten + 33 Yoon)
// 2. Onomatopoeia Lab (擬音語・擬態語)
// 3. Idioms & Body-Part Expressions (慣用句・ことわざ)
// 4. Real-Life Ambient Noise Listening Scenarios
// 5. Japan Survival Simulator (6 real-life stages + Japanese forms)
// 6. Sakura Garden Items Catalog
// =========================================================================

export interface KanaEntry {
  char: string;
  romaji: string;
  row: string;
  group: 'basic' | 'dakuten' | 'yoon';
  strokes: number;
  mnemonicVi: string;
  exampleWord: string;
  exampleMeaningVi: string;
}

const HIRAGANA_BASIC_RAW: Array<[string, string, string, number, string, string, string]> = [
  // a-row
  ['あ', 'a', 'a', 3, 'Giống chữ A lồng trong vòng tròn như quả táo (Apple).', 'あさ (asa)', 'Buổi sáng'],
  ['い', 'i', 'a', 2, 'Hai nét cong song song như chữ "ii" hoặc hai con cá lươn (eel).', 'いぬ (inu)', 'Con chó'],
  ['う', 'u', 'a', 2, 'Giống chữ U nằm nghiêng có mũ trên đầu.', 'うみ (umi)', 'Biển cả'],
  ['え', 'e', 'a', 2, 'Giống số 2 cách điệu hoặc người đang chạy thể dục (Exercise).', 'えき (eki)', 'Nhà ga'],
  ['お', 'o', 'a', 3, 'Có chữ O tròn ở bụng dưới kèm dấu chấm bên phải.', 'おちゃ (ocha)', 'Trà'],
  // ka-row
  ['か', 'ka', 'ka', 3, 'Giống chữ K bị gió thổi bay thêm nét phẩy.', 'かさ (kasa)', 'Cái ô'],
  ['き', 'ki', 'ka', 4, 'Giống chiếc chìa khóa cổ (Key).', 'きって (kitte)', 'Tem thư'],
  ['く', 'ku', 'ka', 1, 'Mỏ chim Cúc-cu (<) há ra kêu "ku-ku".', 'くつ (kutsu)', 'Đôi giày'],
  ['け', 'ke', 'ka', 3, 'Giống thùng gỗ đựng rượu (Keg) hai bên thành.', 'けさ (kesa)', 'Sáng nay'],
  ['こ', 'ko', 'ka', 2, 'Hai nét cong đối xứng như hai con cá Koi bơi.', 'こども (kodomo)', 'Trẻ em'],
  // sa-row
  ['さ', 'sa', 'sa', 3, 'Giống chữ き bỏ bớt 1 gạch ngang (Sa-mạc chỉ có 1 gạch).', 'さかな (sakana)', 'Con cá'],
  ['し', 'shi', 'sa', 1, 'Giống lưỡi câu cá hoặc mái tóc dài của cô gái (She).', 'しごと (shigoto)', 'Công việc'],
  ['す', 'su', 'sa', 2, 'Có vòng xoắn tròn ở giữa như cái xích đu (Swing).', 'すし (sushi)', 'Món Sushi'],
  ['せ', 'se', 'sa', 3, 'Nhìn như cái miệng há ra nói "Say!".', 'せんせい (sensei)', 'Giáo viên'],
  ['そ', 'so', 'sa', 1, 'Đường chỉ khâu zíc-zắc (Sew) nối liền 1 nét.', 'そら (sora)', 'Bầu trời'],
  // ta-row
  ['た', 'ta', 'ta', 4, 'Nhìn y hệt chữ "ta" viết nối nét!', 'たべる (taberu)', 'Ăn'],
  ['ち', 'chi', 'ta', 2, 'Giống số 5 đang cười "Chi-i-i-s" (Cheese).', 'ちず (chizu)', 'Bản đồ'],
  ['つ', 'tsu', 'ta', 1, 'Giống ngọn sóng thần (Tsunami) cuộn tròn.', 'つくえ (tsukue)', 'Cái bàn'],
  ['て', 'te', 'ta', 1, 'Giống bàn tay (Te) đưa ra hứng đồ.', 'てがみ (tegami)', 'Bức thư'],
  ['と', 'to', 'ta', 2, 'Cái gai cắm vào ngón chân (Toe).', 'とけい (tokei)', 'Đồng hồ'],
  // na-row
  ['な', 'na', 'na', 4, 'Dấu cộng (+) cùng nút thắt (Knot) phía dưới.', 'なつ (natsu)', 'Mùa hè'],
  ['に', 'ni', 'na', 3, 'Cột đứng bên trái và hai gạch ngang (số 2 = Ni).', 'にほん (nihon)', 'Nhật Bản'],
  ['ぬ', 'nu', 'na', 2, 'Như sợi mì uốn xoắn (Noodles) có nút thắt đuôi.', 'ぬの (nuno)', 'Vải vóc'],
  ['ね', 'ne', 'na', 2, 'Con mèo (Neko) cuộn đuôi tròn bên cạnh cái cột.', 'ねこ (neko)', 'Con mèo'],
  ['の', 'no', 'na', 1, 'Vòng tròn gạch chéo giống biển báo cấm "NO".', 'のむ (nomu)', 'Uống'],
  // ha-row
  ['は', 'ha', 'ha', 3, 'Giống chữ H và chữ a đứng cạnh nhau: Ha!', 'はな (hana)', 'Bông hoa'],
  ['ひ', 'hi', 'ha', 1, 'Miệng cười rộng "Hi hi".', 'ひと (hito)', 'Con người'],
  ['ふ', 'fu', 'ha', 4, 'Giống đỉnh núi Phú Sĩ (Fuji) có mây vờn hai bên.', 'ふゆ (fuyu)', 'Mùa đông'],
  ['へ', 'he', 'ha', 1, 'Mũi tên chỉ lên thiên đường (Heaven) — Hiragana & Katakana giống hệt nhau!', 'へや (heya)', 'Căn phòng'],
  ['ほ', 'ho', 'ha', 4, 'Giống chữ は nhưng đội thêm mũ ngang thành Ông già Noel "Ho ho".', 'ほん (hon)', 'Quyển sách'],
  // ma-row
  ['ま', 'ma', 'ma', 3, 'Cột buồm hai thanh ngang (Mast) có nút thắt bên dưới.', 'まど (mado)', 'Cửa sổ'],
  ['み', 'mi', 'ma', 2, 'Giống số 21 viết liền — "Ai vừa tròn 21? Chính là Mi (Me)!".', 'みず (mizu)', 'Nước'],
  ['む', 'mu', 'ma', 3, 'Mặt con bò kêu "Mu-u-u" (Moo) có cái sừng nhỏ.', 'むし (mushi)', 'Côn trùng'],
  ['め', 'me', 'ma', 2, 'Hình đôi mắt (Me) giống chữ ぬ nhưng KHÔNG có nút thắt đuôi.', 'めがね (megane)', 'Kính mắt'],
  ['も', 'mo', 'ma', 3, 'Lưỡi câu cắm thêm hai mồi giun để câu thêm nữa (More).', 'もり (mori)', 'Khu rừng'],
  // ya-row
  ['や', 'ya', 'ya', 3, 'Hình con bò Tây Tạng (Yak) có sừng.', 'やま (yama)', 'Ngọn núi'],
  ['ゆ', 'yu', 'ya', 2, 'Hình con cá bơi ngược dòng hoặc biển suối nước nóng (Yu).', 'ゆき (yuki)', 'Tuyết'],
  ['よ', 'yo', 'ya', 2, 'Giống con quay Yo-yo treo trên sợi dây.', 'よる (yoru)', 'Ban đêm'],
  // ra-row
  ['ら', 'ra', 'ra', 2, 'Giống số 5 có nét phẩy trên đầu như tai thỏ (Rabbit).', 'らいねん (rainen)', 'Năm sau'],
  ['り', 'ri', 'ra', 2, 'Hai nét đứng song song như cây sậy ven sông (Reed).', 'りんご (ringo)', 'Quả táo'],
  ['る', 'ru', 'ra', 1, 'Số 3 có nút thắt tròn ở đuôi như viên hồng ngọc (Ruby).', 'るす (rusu)', 'Vắng nhà'],
  ['れ', 're', 'ra', 2, 'Giống chữ ね nhưng đá chân phải ra ngoài (khác đuôi cuộn của ね).', 'れきし (rekishi)', 'Lịch sử'],
  ['ろ', 'ro', 'ra', 1, 'Số 3 trơn mượt không có vòng tròn (khác る).', 'ろく (roku)', 'Số 6'],
  // wa-row
  ['わ', 'wa', 'wa', 2, 'Giống chữ れ nhưng lưng cong tròn như con thiên nga trắng (Swan).', 'わたし (watashi)', 'Tôi'],
  ['を', 'wo', 'wa', 3, 'Trợ từ tân ngữ (đọc là "o"), người nhảy cầu xuống chữ c.', '本をよむ', 'Đọc sách (trợ từ を)'],
  ['ん', 'n', 'n', 1, 'Nhìn y hệt chữ "n" viết tay nghiêng!', 'にほん (nihon)', 'Nhật Bản (âm mũi n)'],
];

const KATAKANA_BASIC_RAW: Array<[string, string, string, number, string, string, string]> = [
  ['ア', 'a', 'a', 2, 'Giống chữ A nghiêng hoặc lưỡi rìu (Axe).', 'アイス (aisu)', 'Kem'],
  ['イ', 'i', 'a', 2, 'Giống giá vẽ (Easel) đứng nghiêng.', 'インド (indo)', 'Ấn Độ'],
  ['ウ', 'u', 'a', 3, 'Giống Hiragana う nhưng góc cạnh vuông vắn.', 'ウイルス (uirusu)', 'Vi-rút'],
  ['エ', 'e', 'a', 3, 'Giống cửa thang máy (Elevator) hoặc chữ I in hoa.', 'エレベーター', 'Thang máy'],
  ['オ', 'o', 'a', 3, 'Ca sĩ Opera dang tay biểu diễn.', 'オレンジ (orenji)', 'Quả cam'],
  ['カ', 'ka', 'ka', 2, 'Giống Hiragana か bỏ nét phẩy nhỏ.', 'カメラ (kamera)', 'Máy ảnh'],
  ['キ', 'ki', 'ka', 3, 'Cán chìa khóa (Key) cứng cáp của chữ き.', 'キーボード', 'Bàn phím'],
  ['ク', 'ku', 'ka', 2, 'Góc nhọn như chiếc vương miện/cánh chim.', 'クラス (kurasu)', 'Lớp học'],
  ['ケ', 'ke', 'ka', 3, 'Giống chữ K in hoa bị nghiêng.', 'ケーキ (keeki)', 'Bánh kem'],
  ['コ', 'ko', 'ka', 2, 'Hai góc vuông (Corner) tạo thành chữ C ngược.', 'コーヒー (koohii)', 'Cà phê'],
  ['サ', 'sa', 'sa', 3, 'Ba thanh hàng rào gỗ ở vùng quê.', 'サッカー (sakkaa)', 'Bóng đá'],
  ['シ', 'shi', 'sa', 3, 'Mặt cười nghiêng hướng LÊN trên (chú ý phân biệt với ツ hướng xuống!).', 'シャツ (shatsu)', 'Áo sơ mi'],
  ['ス', 'su', 'sa', 2, 'Người trượt tuyết vung gậy "Su-u-u".', 'スーパー (suupaa)', 'Siêu thị'],
  ['セ', 'se', 'sa', 2, 'Phiên bản góc cạnh tối giản của Hiragana せ.', 'セーター (seetaa)', 'Áo len'],
  ['ソ', 'so', 'sa', 2, '1 chấm trên phẩy XUỐNG dưới (phân biệt với ン hất từ dưới lên!).', 'ソフト (sofuto)', 'Phần mềm'],
  ['タ', 'ta', 'ta', 3, 'Giống chữ ク thêm 1 gạch nhỏ ở bụng như cái thẻ (Tag).', 'タクシー (takushii)', 'Xe taxi'],
  ['チ', 'chi', 'ta', 3, 'Đội cổ vũ (Cheerleader) vươn tay.', 'チーズ (chiizu)', 'Phô mai'],
  ['ツ', 'tsu', 'ta', 3, 'Hai nét trên phẩy XUỐNG dưới như cơn mưa sóng thần (khác シ hất lên!).', 'ツアー (tsuaa)', 'Tour du lịch'],
  ['テ', 'te', 'ta', 3, 'Cột điện thoại (Telephone pole) 2 thanh ngang.', 'テスト (tesuto)', 'Bài kiểm tra'],
  ['ト', 'to', 'ta', 2, 'Cột gỗ Totem đứng thẳng có cành chỉ sang phải.', 'トイレ (toire)', 'Nhà vệ sinh'],
  ['ナ', 'na', 'na', 2, 'Dấu cộng (+) hơi uốn cong đuôi như con dao (Knife).', 'ナイフ (naifu)', 'Con dao'],
  ['ニ', 'ni', 'na', 2, 'Hai gạch ngang = số 2 (Ni).', 'ニュース (nyuusu)', 'Tin tức'],
  ['ヌ', 'nu', 'na', 2, 'Đôi đũa gắp mì (Noodles) bắt chéo.', 'カヌー (kanuu)', 'Xuồng Ca-nô'],
  ['ネ', 'ne', 'na', 4, 'Tổ chim (Nest) đặt trên cành cây.', 'ネクタイ (nekutai)', 'Cà vạt'],
  ['ノ', 'no', 'na', 1, 'Một nét gạch chéo "NO" đơn giản nhất bảng!', 'ノート (nooto)', 'Quyển vở'],
  ['ハ', 'ha', 'ha', 2, 'Hình chữ bát 八 hoặc mái nhà.', 'ハノイ (hanoi)', 'Hà Nội'],
  ['ヒ', 'hi', 'ha', 2, 'Chiếc giày cao gót (Heel) nhìn ngang.', 'ヒント (hinto)', 'Gợi ý'],
  ['フ', 'fu', 'ha', 1, 'Cái móc đơn gọn gàng.', 'フランス (furansu)', 'Nước Pháp'],
  ['ヘ', 'he', 'ha', 1, 'Giống hệt Hiragana へ!', 'ヘルメット', 'Mũ bảo hiểm'],
  ['ホ', 'ho', 'ha', 4, 'Cây thánh giá có 2 giọt tuyết hai bên (Holy).', 'ホテル (hoteru)', 'Khách sạn'],
  ['マ', 'ma', 'ma', 2, 'Hình góc nhọn như miệng cá mập.', 'マスク (masuku)', 'Khẩu trang'],
  ['ミ', 'mi', 'ma', 3, 'Ba gạch song song (số 3 = Mi).', 'ミルク (miruku)', 'Sữa'],
  ['ム', 'mu', 'ma', 2, 'Hình tam giác mũi con bò kêu "Moo".', 'チーム (chiimu)', 'Đội nhóm'],
  ['メ', 'me', 'ma', 2, 'Chữ X sắc nhọn (vết sẹo trên mắt = Me).', 'メール (meeru)', 'Thư điện tử'],
  ['モ', 'mo', 'ma', 3, 'Phiên bản góc cạnh của Hiragana も.', 'モデル (moderu)', 'Mô hình'],
  ['ヤ', 'ya', 'ya', 2, 'Phiên bản gọn nét của Hiragana や.', 'ダイヤ (daiya)', 'Lịch tàu / Kim cương'],
  ['ユ', 'yu', 'ya', 2, 'Số 1 nằm ngang như chữ U ngược (You).', 'ユーザー (yuuzaa)', 'Người dùng'],
  ['ヨ', 'yo', 'ya', 3, 'Giống chữ E quay ngược.', 'ヨーロッパ', 'Châu Âu'],
  ['ラ', 'ra', 'ra', 2, 'Giống chữ フ có thêm nắp trên đầu.', 'ラーメン (raamen)', 'Mì Ramen'],
  ['リ', 'ri', 'ra', 2, 'Giống Hiragana り nét thẳng sắc.', 'リスト (risuto)', 'Danh sách'],
  ['ル', 'ru', 'ra', 2, 'Hai rễ cây (Roots) tách ra hai bên.', 'ルール (ruuru)', 'Quy tắc'],
  ['レ', 're', 'ra', 1, 'Nét vẩy lên như tia la-de (Laser).', 'レポート (repooto)', 'Bài báo cáo'],
  ['ロ', 'ro', 'ra', 3, 'Hình vuông như cái miệng / con đường (Road).', 'ロボット (robotto)', 'Rô-bốt'],
  ['ワ', 'wa', 'wa', 2, 'Giống chữ ウ bỏ nét chấm đỉnh đầu.', 'ワイン (wain)', 'Rượu vang'],
  ['ヲ', 'wo', 'wa', 3, 'Kết hợp フ + một nét ngang ở giữa.', 'ヲ (hiếm dùng)', 'Trợ từ cổ / tên riêng'],
  ['ン', 'n', 'n', 2, 'Chấm trên + nét hất LÊN trên từ dưới (phân biệt kỹ với ソ!).', 'パソコン (pasokon)', 'Máy tính cá nhân'],
];

const DAKUTEN_PAIRS: Array<[string, string, string, string]> = [
  ['が', 'ガ', 'ga', 'か + ゛ (âm đục)'], ['ぎ', 'ギ', 'gi', 'き + ゛'], ['ぐ', 'グ', 'gu', 'く + ゛'], ['げ', 'ゲ', 'ge', 'け + ゛'], ['ご', 'ゴ', 'go', 'こ + ゛'],
  ['ざ', 'ザ', 'za', 'さ + ゛'], ['じ', 'ジ', 'ji', 'し + ゛'], ['ず', 'ズ', 'zu', 'す + ゛'], ['ぜ', 'ゼ', 'ze', 'せ + ゛'], ['ぞ', 'ゾ', 'zo', 'そ + ゛'],
  ['だ', 'ダ', 'da', 'た + ゛'], ['ぢ', 'ヂ', 'ji', 'ち + ゛ (ít dùng)'], ['づ', 'ヅ', 'zu', 'つ + ゛'], ['で', 'デ', 'de', 'て + ゛'], ['ど', 'ド', 'do', 'と + ゛'],
  ['ば', 'バ', 'ba', 'は + ゛'], ['び', 'ビ', 'bi', 'ひ + ゛'], ['ぶ', 'ブ', 'bu', 'ふ + ゛'], ['べ', 'ベ', 'be', 'へ + ゛'], ['ぼ', 'ボ', 'bo', 'ほ + ゛'],
  ['ぱ', 'パ', 'pa', 'は + ゜ (âm bán đục)'], ['ぴ', 'ピ', 'pi', 'ひ + ゜'], ['ぷ', 'プ', 'pu', 'ふ + ゜'], ['ぺ', 'ペ', 'pe', 'へ + ゜'], ['ぽ', 'ポ', 'po', 'ほ + ゜'],
];

const YOON_PAIRS: Array<[string, string, string]> = [
  ['きゃ', 'キャ', 'kya'], ['きゅ', 'キュ', 'kyu'], ['きょ', 'キョ', 'kyo'],
  ['しゃ', 'シャ', 'sha'], ['しゅ', 'シュ', 'shu'], ['しょ', 'ショ', 'sho'],
  ['ちゃ', 'チャ', 'cha'], ['ちゅ', 'チュ', 'chu'], ['ちょ', 'チョ', 'cho'],
  ['にゃ', 'ニャ', 'nya'], ['にゅ', 'ニュ', 'nyu'], ['にょ', 'ニョ', 'nyo'],
  ['ひゃ', 'ヒャ', 'hya'], ['ひゅ', 'ヒュ', 'hyu'], ['ひょ', 'ヒョ', 'hyo'],
  ['みゃ', 'ミャ', 'mya'], ['みゅ', 'ミュ', 'myu'], ['みょ', 'ミョ', 'myo'],
  ['りゃ', 'リャ', 'rya'], ['りゅ', 'リュ', 'ryu'], ['りょ', 'リョ', 'ryo'],
  ['ぎゃ', 'ギャ', 'gya'], ['ぎゅ', 'ギュ', 'gyu'], ['ぎょ', 'ギョ', 'gyo'],
  ['じゃ', 'ジャ', 'ja'], ['じゅ', 'ジュ', 'ju'], ['じょ', 'ジョ', 'jo'],
  ['びゃ', 'ビャ', 'bya'], ['びゅ', 'ビュ', 'byu'], ['びょ', 'ビョ', 'byo'],
  ['ぴゃ', 'ピャ', 'pya'], ['ぴゅ', 'ピュ', 'pyu'], ['ぴょ', 'ピョ', 'pyo'],
];

export const HIRAGANA_CATALOG: KanaEntry[] = [
  ...HIRAGANA_BASIC_RAW.map((r) => ({
    char: r[0], romaji: r[1], row: r[2], group: 'basic' as const, strokes: r[3],
    mnemonicVi: r[4], exampleWord: r[5], exampleMeaningVi: r[6],
  })),
  ...DAKUTEN_PAIRS.map((d) => ({
    char: d[0], romaji: d[2], row: 'dakuten', group: 'dakuten' as const, strokes: 4,
    mnemonicVi: `Âm đục/bán đục: ${d[3]} → đọc thành "${d[2]}".`, exampleWord: `${d[0]}...`, exampleMeaningVi: `Âm đục "${d[2]}"`,
  })),
  ...YOON_PAIRS.map((y) => ({
    char: y[0], romaji: y[2], row: 'yoon', group: 'yoon' as const, strokes: 5,
    mnemonicVi: `Âm ghép (Yoon): ghép phụ âm cột い + chữ nhỏ ゃ/ゅ/ょ đọc liền 1 nhịp "${y[2]}".`, exampleWord: `${y[0]}`, exampleMeaningVi: `Âm ghép "${y[2]}"`,
  })),
];

export const KATAKANA_CATALOG: KanaEntry[] = [
  ...KATAKANA_BASIC_RAW.map((r) => ({
    char: r[0], romaji: r[1], row: r[2], group: 'basic' as const, strokes: r[3],
    mnemonicVi: r[4], exampleWord: r[5], exampleMeaningVi: r[6],
  })),
  ...DAKUTEN_PAIRS.map((d) => ({
    char: d[1], romaji: d[2], row: 'dakuten', group: 'dakuten' as const, strokes: 4,
    mnemonicVi: `Katakana âm đục/bán đục (${d[3]}) → đọc thành "${d[2]}".`, exampleWord: `${d[1]}...`, exampleMeaningVi: `Âm đục "${d[2]}"`,
  })),
  ...YOON_PAIRS.map((y) => ({
    char: y[1], romaji: y[2], row: 'yoon', group: 'yoon' as const, strokes: 5,
    mnemonicVi: `Katakana âm ghép: đọc liền 1 nhịp "${y[2]}" (hay gặp trong từ ngoại lai).`, exampleWord: `${y[1]}`, exampleMeaningVi: `Âm ghép "${y[2]}"`,
  })),
];

// =========================================================================
// 2. ONOMATOPOEIA LAB (擬音語・擬態語)
// =========================================================================
export const ONOMATOPOEIA_LIST = [
  { id: 'ono-1', word: 'わくわく', category: 'Cảm xúc', level: 'N4', icon: '🤩', meaningVi: 'Háo hức, phấn khích mong chờ', nuanceVi: 'Dùng cho niềm vui tích cực trước sự kiện sắp diễn ra (du lịch, nhận quà).', exampleJp: '明日の日本旅行が楽しみでわくわくしています。', exampleVi: 'Tôi đang vô cùng háo hức mong chờ chuyến du lịch Nhật ngày mai.' },
  { id: 'ono-2', word: 'どきどき', category: 'Cảm xúc', level: 'N4', icon: '💓', meaningVi: 'Tim đập thình thịch (hồi hộp / lo lắng / rung động)', nuanceVi: 'Dùng cả khi căng thẳng trước phỏng vấn lẫn khi rung động tình cảm.', exampleJp: '面接の前はいつも胸がどきどきします。', exampleVi: 'Trước buổi phỏng vấn tim tôi lúc nào cũng đập thình thịch.' },
  { id: 'ono-3', word: 'いらいら', category: 'Cảm xúc', level: 'N3', icon: '😤', meaningVi: 'Sốt ruột, bực bội, cáu kỉnh', nuanceVi: 'Tâm trạng bực bội kéo dài khi mọi việc không như ý (tắc đường, mạng chậm).', exampleJp: '電車が遅れて、少しいらいらしてきました。', exampleVi: 'Tàu điện đến trễ làm tôi bắt đầu thấy hơi sốt ruột.' },
  { id: 'ono-4', word: 'ほっと', category: 'Cảm xúc', level: 'N3', icon: '😌', meaningVi: 'Thở phào nhẹ nhõm', nuanceVi: 'Thường đi với 「ほっとする」 sau khi vượt qua lo lắng hoặc hoàn thành kỳ thi.', exampleJp: '合格の通知を見て、思わずほっとしました。', exampleVi: 'Nhìn thấy giấy báo đỗ, tôi bất giác thở phào nhẹ nhõm.' },
  { id: 'ono-5', word: 'ぎりぎり', category: 'Công việc & Thời gian', level: 'N3', icon: '⏰', meaningVi: 'Sát nút, vừa kịp phút chót', nuanceVi: 'Hay dùng cho giờ tàu, deadline nộp bài hoặc điểm vừa đủ đỗ JLPT.', exampleJp: '締め切りにぎりぎり間に合いました。', exampleVi: 'Tôi đã kịp sát nút hạn chót nộp bài.' },
  { id: 'ono-6', word: 'ぺらぺら', category: 'Công việc & Thời gian', level: 'N4', icon: '🗣️', meaningVi: 'Nói ngoại ngữ trôi chảy lưu loát', nuanceVi: 'Hoặc mô tả tờ giấy quá mỏng; trong học ngôn ngữ chỉ sự lưu loát tự nhiên.', exampleJp: '彼女は日本語も英語もぺらぺらです。', exampleVi: 'Cô ấy nói cả tiếng Nhật lẫn tiếng Anh trôi chảy như gió.' },
  { id: 'ono-7', word: 'うっかり', category: 'Công việc & Thời gian', level: 'N3', icon: '🤦', meaningVi: 'Lơ đễnh, vô tình lỡ quên', nuanceVi: 'Rất hay xuất hiện trong bài nghe & ngữ pháp N3 đi với 〜てしまった.', exampleJp: 'うっかり約束の時間を忘れてしまいました。', exampleVi: 'Tôi vô tình lỡ quên mất giờ hẹn mất rồi.' },
  { id: 'ono-8', word: 'しっかり', category: 'Công việc & Thời gian', level: 'N4', icon: '💪', meaningVi: 'Chắc chắn, kỹ lưỡng, vững vàng', nuanceVi: 'Khen thái độ làm việc cẩn thận hoặc động viên cố gắng vững tâm.', exampleJp: '本番に向けてしっかり準備しましょう。', exampleVi: 'Hãy chuẩn bị thật kỹ lưỡng cho kỳ thi thật nhé.' },
  { id: 'ono-9', word: 'ぐっすり', category: 'Trạng thái', level: 'N3', icon: '😴', meaningVi: 'Ngủ say giấc, ngủ ngon lành', nuanceVi: 'Chuyên đi với động từ 「眠る / 寝る」.', exampleJp: '昨日は疲れていたので、朝までぐっすり眠れました。', exampleVi: 'Hôm qua mệt nên tôi đã ngủ say một mạch đến sáng.' },
  { id: 'ono-10', word: 'へろへろ / くたくた', category: 'Trạng thái', level: 'N2', icon: '🥵', meaningVi: 'Mệt rã rời, kiệt sức hoàn toàn', nuanceVi: 'Mức độ mệt cực cao sau khi tăng ca hoặc vận động nặng.', exampleJp: '一日中歩き回って、もうくたくたです。', exampleVi: 'Đi bộ suốt cả ngày, giờ tôi mệt rã rời rồi.' },
  { id: 'ono-11', word: 'ぴかぴか', category: 'Trạng thái', level: 'N4', icon: '✨', meaningVi: 'Sáng bóng, mới tinh tươm', nuanceVi: 'Đồ mới mua, giày mới đánh bóng hoặc phòng vừa lau sạch bong.', exampleJp: '掃除をしたら、床がぴかぴかになりました。', exampleVi: 'Lau dọn xong sàn nhà sáng bóng lên hẳn.' },
  { id: 'ono-12', word: 'じめじめ', category: 'Thời tiết & Âm thanh', level: 'N2', icon: '🌧️', meaningVi: 'Ẩm ướt, nồm ẩm khó chịu', nuanceVi: 'Đặc trưng mô tả mùa mưa 梅雨 (tsuyu) ở Nhật và mùa nồm Hà Nội.', exampleJp: '梅雨の時期は毎日じめじめして洗濯物が乾きにくい。', exampleVi: 'Mùa mưa ngày nào trời cũng ẩm ướt nên quần áo khó khô.' },
  { id: 'ono-13', word: 'ざあざあ', category: 'Thời tiết & Âm thanh', level: 'N3', icon: '⛈️', meaningVi: 'Mưa rơi rào rào xối xả', nuanceVi: 'Khác với 「しとしと」 (mưa phùn rơi lất phất nhẹ nhàng).', exampleJp: '外では強い雨がざあざあ降っています。', exampleVi: 'Bên ngoài mưa lớn đang đổ xuống rào rào.' },
  { id: 'ono-14', word: 'シーン', category: 'Thời tiết & Âm thanh', level: 'N3', icon: '🤫', meaningVi: 'Im phăng phắc, tĩnh lặng tuyệt đối', nuanceVi: 'Hay đi với 「シーンとしている」 trong phòng thi hoặc thư viện.', exampleJp: '試験が始まると、教室がシーンと静まり返った。', exampleVi: 'Vừa bắt đầu giờ thi, cả phòng học im phăng phắc.' },
];

// =========================================================================
// 3. IDIOMS & BODY-PART EXPRESSIONS (慣用句・ことわざ)
// =========================================================================
export const IDIOMS_CATALOG = [
  { id: 'id-1', jp: '手を抜く', reading: 'てをぬく', level: 'N3', bodyPart: 'Tay (手)', literalVi: 'Rút tay ra', figurativeVi: 'Làm qua loa, cắt xén công đoạn, thiếu chỉn chu', exampleJp: 'どんな小さな作業でも決して手を抜かない。', exampleVi: 'Dù là công việc nhỏ đến mấy anh ấy cũng không bao giờ làm qua loa.' },
  { id: 'id-2', jp: '耳が痛い', reading: 'みみがいたい', level: 'N3', bodyPart: 'Tai (耳)', literalVi: 'Đau tai', figurativeVi: 'Nghe chạm đúng nỗi đau/khuyết điểm nên thấy chột dạ', exampleJp: '運動不足の話を聞くと、私も耳が痛いです。', exampleVi: 'Nghe chuyện thiếu vận động, chính tôi cũng thấy chột dạ.' },
  { id: 'id-3', jp: '顔が広い', reading: 'かおがひろい', level: 'N3', bodyPart: 'Mặt (顔)', literalVi: 'Mặt rộng', figurativeVi: 'Quan hệ rộng rãi, quen biết nhiều người', exampleJp: '田中部長は業界で顔が広いので、すぐ協力者が見つかった。', exampleVi: 'Trưởng phòng Tanaka quan hệ rất rộng trong ngành nên tìm được đối tác ngay.' },
  { id: 'id-4', jp: '腹が立つ', reading: 'はらがたつ', level: 'N4', bodyPart: 'Bụng (腹)', literalVi: 'Bụng đứng dậy', figurativeVi: 'Nổi giận, tức tối', exampleJp: '約束を何度も破られて、さすがに腹が立った。', exampleVi: 'Bị thất hứa nhiều lần quá nên tôi thực sự nổi giận.' },
  { id: 'id-5', jp: '頭が下がる', reading: 'あたまがさがる', level: 'N2', bodyPart: 'Đầu (頭)', literalVi: 'Đầu cúi xuống', figurativeVi: 'Vô cùng khâm phục, kính nể trước nỗ lực của ai đó', exampleJp: '働きながら毎日勉強を続ける彼女の努力には頭が下がる。', exampleVi: 'Tôi thực sự khâm phục nỗ lực vừa đi làm vừa học mỗi ngày của cô ấy.' },
  { id: 'id-6', jp: '猫の手も借りたい', reading: 'ねこのてもかりたい', level: 'N2', bodyPart: 'Tục ngữ', literalVi: 'Muốn mượn cả tay mèo', figurativeVi: 'Bận tối mắt tối mũi, cần thêm người giúp gấp', exampleJp: 'リリース前日で猫の手も借りたいほど忙しい。', exampleVi: 'Trước ngày phát hành bận túi bụi đến mức muốn mượn cả tay mèo.' },
  { id: 'id-7', jp: '石の上にも三年', reading: 'いしのうえにもさんねん', level: 'N2', bodyPart: 'Tục ngữ', literalVi: 'Ngồi trên tảng đá cũng 3 năm', figurativeVi: 'Có công mài sắt có ngày nên kim — kiên trì ắt thành công', exampleJp: '語学は石の上にも三年、毎日続ければ必ず成果が出る。', exampleVi: 'Học ngoại ngữ phải bền bỉ, kiên trì mỗi ngày nhất định sẽ gặt quả ngọt.' },
  { id: 'id-8', jp: '七転び八起き', reading: 'ななころびやおき', level: 'N2', bodyPart: 'Tục ngữ', literalVi: '7 lần ngã 8 lần đứng dậy', figurativeVi: 'Thất bại không nản chí, luôn kiên cường vươn lên', exampleJp: '七転び八起きの精神で、次のJLPTに挑戦します。', exampleVi: 'Với tinh thần ngã 7 lần đứng dậy 8 lần, tôi sẽ chinh phục kỳ thi JLPT tới.' },
  { id: 'id-9', jp: '猿も木から落ちる', reading: 'さるもきからおちる', level: 'N3', bodyPart: 'Tục ngữ', literalVi: 'Khỉ cũng có lúc rơi khỏi cây', figurativeVi: 'Nhân vô thập toàn — cao thủ cũng có lúc sơ suất', exampleJp: '猿も木から落ちるというから、プロのコードも必ずレビューしよう。', exampleVi: 'Cao thủ cũng có lúc sơ suất, nên code của chuyên gia cũng nhất định phải review.' },
  { id: 'id-10', jp: '目が回る', reading: 'めがまわる', level: 'N3', bodyPart: 'Mắt (目)', literalVi: 'Mắt xoay vòng', figurativeVi: 'Chóng mặt vì quá bận rộn', exampleJp: '試験とアルバイトが重なって、目が回るほど忙しい。', exampleVi: 'Kỳ thi và việc làm thêm dồn lại khiến tôi bận đến hoa cả mắt.' },
];

// =========================================================================
// 4. REAL-LIFE AMBIENT NOISE LISTENING SCENARIOS
// =========================================================================
export const NOISE_LISTENING_SCENARIOS = [
  {
    id: 'noise-train',
    level: 'N5',
    env: 'train' as const,
    envLabelVi: 'Loa ga tàu JR / Metro Tokyo',
    title: 'Thông báo đổi sân ga tàu điện tốc hành',
    audioJp: 'まもなく、二番線に、新宿行きの快速電車がまいります。危ないですから、黄色い点字ブロックまでお下がりください。',
    reading: 'まもなく、にばんせんに、しんじゅくゆきのかいそくでんしゃがまいります。あぶないですから、きいろいてんじぶろっくまでおさがりください。',
    translationVi: 'Sắp có chuyến tàu nhanh đi Shinjuku vào sân ga số 2. Vì nguy hiểm, xin quý khách vui lòng lùi lại phía sau vạch khối nổi màu vàng.',
    question: 'Chuyến tàu đi Shinjuku sắp vào sân ga số mấy?',
    options: ['Sân ga số 2 (二番線)', 'Sân ga số 1', 'Sân ga số 3', 'Tàu bị hủy chuyến'],
    correctIndex: 0,
  },
  {
    id: 'noise-konbini',
    level: 'N5',
    env: 'cafe' as const,
    envLabelVi: 'Quầy thu ngân Cửa hàng tiện lợi (Konbini)',
    title: 'Nhân viên hỏi hâm nóng cơm hộp & túi nilon',
    audioJp: 'いらっしゃいませ。お弁当は温めますか。それから、レジ袋はご利用になりますか。お会計は六百五十円になります。',
    reading: 'いらっしゃいませ。おべんとうはあたためますか。それから、れじぶくろはごりようになりますか。おかいけいはろっぴゃくごじゅうえんになります。',
    translationVi: 'Kính chào quý khách. Quý khách có muốn hâm nóng cơm hộp không ạ? Và quý khách có dùng túi nilon không ạ? Tổng thanh toán là 650 Yên ạ.',
    question: 'Tổng số tiền thanh toán là bao nhiêu?',
    options: ['650 Yên (六百五十円)', '560 Yên', '750 Yên', '605 Yên'],
    correctIndex: 0,
  },
  {
    id: 'noise-airport',
    level: 'N4',
    env: 'airport' as const,
    envLabelVi: 'Sảnh chờ Sân bay Narita / Haneda',
    title: 'Thông báo thay đổi cửa lên máy bay về Hà Nội',
    audioJp: 'ハノイ行き、日本航空七五一便にご搭乗のお客様にお知らせいたします。搭乗口が四十二番から四十五番に変更になりました。',
    reading: 'はのいゆき、にほんこうくうななごいちびんにごとうじょうのおきゃくさまにおしらせいたします。とうじょうぐちがよんじゅうにばんからよんじゅうごばんにへんこうになりました。',
    translationVi: 'Xin thông báo tới quý hành khách chuyến bay JAL 751 đi Hà Nội. Cửa lên máy bay đã thay đổi từ cửa số 42 sang cửa số 45.',
    question: 'Hành khách đi Hà Nội cần di chuyển sang cửa lên máy bay số mấy?',
    options: ['Cửa số 45 (四十五番)', 'Cửa số 42', 'Cửa số 54', 'Cửa số 75'],
    correctIndex: 0,
  },
  {
    id: 'noise-office',
    level: 'N3',
    env: 'office' as const,
    envLabelVi: 'Văn phòng doanh nghiệp Nhật',
    title: 'Thông báo dời giờ họp nhóm dự án',
    audioJp: '開発チームの皆さん、お疲れ様です。本日十四時からの定例会議ですが、会議室の都合により、十五時三十分から第三会議室に変更となりました。',
    reading: 'かいはつちーむのみなさん、おつかれさまです。ほんじつじゅうよじからのていれいかいぎですが、かいぎしつのつごうにより、じゅうごじさんじっぷんからだいさんかいぎしつにへんこうとなりました。',
    translationVi: 'Chào cả nhóm phát triển. Cuộc họp định kỳ lúc 14h hôm nay do điều kiện phòng họp đã được dời sang 15h30 tại phòng họp số 3.',
    question: 'Cuộc họp mới sẽ diễn ra vào lúc mấy giờ và ở phòng nào?',
    options: ['15h30 tại Phòng họp số 3', '14h00 tại Phòng họp số 3', '15h00 tại Phòng họp số 2', '15h30 bị hủy bỏ'],
    correctIndex: 0,
  },
];

// =========================================================================
// 5. JAPAN SURVIVAL SIMULATOR (6 REAL-LIFE STAGES + ANNOTATED FORMS)
// =========================================================================
export const JAPAN_SURVIVAL_STAGES = [
  {
    id: 'surv-01-airport',
    step: 1,
    title: 'Nhập cảnh Sân bay & Nhận Thẻ cư trú (在留カード)',
    icon: '✈️',
    summaryVi: 'Trả lời hải quan, xuất trình giấy tư cách lưu trú (COE) và nhận thẻ Zairyu Card ngay tại sân bay.',
    essentialPhrases: [
      { jp: '留学のために来ました。ハノイ工科大学の学生です。', vi: 'Tôi đến để du học. Tôi là sinh viên Đại học Bách khoa Hà Nội.' },
      { jp: '在留資格認定証明書はこちらです。', vi: 'Giấy chứng nhận tư cách lưu trú (COE) ở đây ạ.' },
    ],
    formGuide: [
      { fieldJp: '氏名 (しめい)', meaningVi: 'Họ và tên (ghi IN HOA không dấu giống Hộ chiếu)' },
      { fieldJp: '国籍 (こくせき)', meaningVi: 'Quốc tịch → ベトナム (VIETNAM)' },
      { fieldJp: '渡航目的 (とこうもくてき)', meaningVi: 'Mục đích nhập cảnh → 留学 (Du học) hoặc 就労 (Làm việc)' },
      { fieldJp: '日本の連絡先', meaningVi: 'Địa chỉ ký túc xá / nơi ở tại Nhật' },
    ],
    quiz: {
      prompt: 'Giấy tờ bắt buộc luôn phải mang theo bên người khi sống tại Nhật là gì?',
      options: ['在留カード (Thẻ cư trú)', 'Thẻ thư viện', 'Vé tàu Suica', 'Biên lai mua hàng'],
      correctIndex: 0,
    },
  },
  {
    id: 'surv-02-cityhall',
    step: 2,
    title: 'Đăng ký Địa chỉ tại Tòa thị chính (市役所・区役所)',
    icon: '🏛️',
    summaryVi: 'Trong vòng 14 ngày từ khi có địa chỉ nhà, bắt buộc đến Ủy ban quận/thành phố khai báo chuyển đến (転入届) và đăng ký Bảo hiểm Y tế Quốc dân.',
    essentialPhrases: [
      { jp: '住民登録と国民健康保険の手続きをお願いします。', vi: 'Xin làm thủ tục đăng ký cư trú và bảo hiểm y tế quốc dân ạ.' },
      { jp: 'マイナンバーカードも申請したいです。', vi: 'Tôi cũng muốn đăng ký thẻ My Number ạ.' },
    ],
    formGuide: [
      { fieldJp: '転入届 (てんにゅうとどけ)', meaningVi: 'Tờ khai báo chuyển đến địa chỉ mới' },
      { fieldJp: '生年月日 (せいねんがっぴ)', meaningVi: 'Ngày tháng năm sinh (Năm/Tháng/Ngày)' },
      { fieldJp: '世帯主 (せたいぬし)', meaningVi: 'Chủ hộ (nếu sống một mình ghi chính tên bạn)' },
      { fieldJp: 'フリガナ', meaningVi: 'Phiên âm tên bằng chữ KATAKANA' },
    ],
    quiz: {
      prompt: 'Trong vòng bao nhiêu ngày sau khi ổn định chỗ ở tại Nhật cần ra Tòa thị chính đăng ký địa chỉ?',
      options: ['Trong vòng 14 ngày', 'Trong vòng 6 tháng', 'Không cần đăng ký', 'Chỉ cần báo trước khi về nước'],
      correctIndex: 0,
    },
  },
  {
    id: 'surv-03-transit',
    step: 3,
    title: 'Đi tàu điện, Thẻ IC (Suica/PASMO) & Chuyển tuyến (乗り換え)',
    icon: '🚆',
    summaryVi: 'Phân biệt tàu Thường (各駅停車), tàu Nhanh (快速), tàu Đặc tốc (特急) và cách nạp tiền (チャージ) tại máy bán vé.',
    essentialPhrases: [
      { jp: 'すみません、渋谷へ行くにはどこで乗り換えますか。', vi: 'Xin lỗi, muốn đi Shibuya thì chuyển tuyến ở ga nào ạ?' },
      { jp: 'ICカードに千円チャージしたいです。', vi: 'Tôi muốn nạp 1.000 Yên vào thẻ IC ạ.' },
    ],
    formGuide: [
      { fieldJp: '各駅停車 (かくえきていしゃ)', meaningVi: 'Tàu dừng MỌI ga (chậm nhưng không sợ lố ga)' },
      { fieldJp: '快速 / 急行', meaningVi: 'Tàu nhanh (bỏ qua các ga nhỏ — nhớ kiểm tra trước khi lên!)' },
      { fieldJp: '精算機 (せいさんき)', meaningVi: 'Máy bù tiền vé nếu thẻ IC không đủ số dư khi ra cổng' },
    ],
    quiz: {
      prompt: 'Khi đi nhầm ga nhỏ và cần chắc chắn tàu dừng ở mọi ga trên tuyến, bạn nên chọn loại tàu nào?',
      options: ['各駅停車 (Tàu dừng mọi ga)', '特急 (Tàu đặc tốc)', '新幹線 (Shinkansen)', '回送 (Tàu rỗng không chở khách)'],
      correctIndex: 0,
    },
  },
  {
    id: 'surv-04-hospital',
    step: 4,
    title: 'Khám bệnh, Mô tả Triệu chứng & Mua thuốc tại Hiệu thuốc',
    icon: '🏥',
    summaryVi: 'Mang theo Bảo hiểm Y tế Quốc dân (chỉ phải trả 30% chi phí), mô tả đúng triệu chứng đau đầu/sốt/ho và nhận đơn thuốc (処方箋).',
    essentialPhrases: [
      { jp: '昨日から熱があって、のどが痛いです。', vi: 'Từ hôm qua tôi bị sốt và đau họng ạ.' },
      { jp: '薬のアレルギーはありません。', vi: 'Tôi không bị dị ứng thuốc nào ạ.' },
    ],
    formGuide: [
      { fieldJp: '問診票 (もんしんひょう)', meaningVi: 'Phiếu khai triệu chứng bệnh ban đầu' },
      { fieldJp: '症状 (しょうじょう)', meaningVi: 'Triệu chứng: 熱(sốt), 咳(ho), 頭痛(đau đầu), 腹痛(đau bụng)' },
      { fieldJp: '処方箋 (しょほうせん)', meaningVi: 'Đơn thuốc bác sĩ kê để mang ra nhà thuốc (調剤薬局) lấy thuốc' },
    ],
    quiz: {
      prompt: 'Khi có Bảo hiểm Y tế Quốc dân (国民健康保険) tại Nhật, người bệnh thường chỉ phải tự chi trả bao nhiêu % viện phí?',
      options: ['30% (Bảo hiểm chi trả 70%)', '100% toàn bộ', '90%', '0% cho mọi loại mỹ phẩm'],
      correctIndex: 0,
    },
  },
  {
    id: 'surv-05-trash',
    step: 5,
    title: 'Phân loại Rác chuẩn Nhật (ゴミの分別)',
    icon: '♻️',
    summaryVi: 'Mỗi khu phố ở Nhật có lịch thu gom riêng: Rác cháy được (燃えるゴミ), Rác không cháy (燃えないゴミ), Chai nhựa PET và Rác cồng kềnh (粗大ゴミ).',
    essentialPhrases: [
      { jp: 'ペットボトルはラベルとキャップを外して洗います。', vi: 'Chai nhựa PET cần bóc nhãn, tháo nắp và tráng sạch trước khi bỏ.' },
    ],
    formGuide: [
      { fieldJp: '燃えるゴミ (可燃ゴミ)', meaningVi: 'Rác cháy được: đồ ăn thừa, giấy vụn, cành cây nhỏ' },
      { fieldJp: '資源ゴミ (しげんごみ)', meaningVi: 'Rác tái chế: lon nhôm, chai thủy tinh, chai PET, bìa các-tông' },
      { fieldJp: '粗大ゴミ (そだいごみ)', meaningVi: 'Rác cồng kềnh (>30cm như bàn ghế, đệm) — phải đăng ký & mua tem dán phí!' },
    ],
    quiz: {
      prompt: 'Trước khi vứt chai nhựa nước suối (ペットボトル) tại Nhật, cần làm gì?',
      options: ['Tháo nắp, bóc nhãn nhựa, tráng sạch và bóp dẹp', 'Vứt nguyên chai còn nước vào rác cháy được', 'Đốt trực tiếp ngoài sân', 'Để chung với pin cũ'],
      correctIndex: 0,
    },
  },
  {
    id: 'surv-06-disaster',
    step: 6,
    title: 'Ứng phó Động đất & Phòng chống Thiên tai (防災)',
    icon: '🛡️',
    summaryVi: 'Kỹ năng sinh tồn tối quan trọng tại Nhật: bảo vệ đầu ngay dưới gầm bàn, mở cửa thoát hiểm, biết vị trí Điểm lánh nạn (避難場所) và số gọi khẩn cấp.',
    essentialPhrases: [
      { jp: '地震です！机の下に入って頭を守ってください！', vi: 'Động đất! Hãy chui xuống gầm bàn bảo vệ đầu ngay!' },
      { jp: '救急車を呼んでください！(119)', vi: 'Làm ơn gọi xe cứu thương! (Số 119)' },
    ],
    formGuide: [
      { fieldJp: '110 (Police)', meaningVi: 'Số điện thoại Cảnh sát Nhật Bản' },
      { fieldJp: '119 (Fire / Ambulance)', meaningVi: 'Số điện thoại Cứu hỏa & Cấp cứu y tế (miễn phí)' },
      { fieldJp: '避難場所 (ひなんばしょ)', meaningVi: 'Điểm lánh nạn an toàn gần nhà (thường là trường học / công viên lớn)' },
    ],
    quiz: {
      prompt: 'Số điện thoại gọi xe Cứu thương hoặc Cứu hỏa khẩn cấp tại Nhật Bản là số nào?',
      options: ['119', '110', '113', '911'],
      correctIndex: 0,
    },
  },
];

// =========================================================================
// 6. SAKURA GARDEN COLLECTIBLE ITEMS (COIN SHOP)
// =========================================================================
export const SAKURA_GARDEN_CATALOG = [
  { code: 'lantern_red', name: 'Đèn lồng Chochin Đỏ', emoji: '🏮', costCoins: 30, descVi: 'Ánh đèn lễ hội ấm áp treo trên cành hoa anh đào.' },
  { code: 'torii_gate', name: 'Cổng Torii Truyền thống', emoji: '⛩️', costCoins: 50, descVi: 'Biểu tượng linh thiêng dẫn lối vào khu vườn Nhật ngữ.' },
  { code: 'maneki_neko', name: 'Mèo Thần Tài Maneki-neko', emoji: '🐱', costCoins: 60, descVi: 'Mang lại may mắn đỗ JLPT N5–N1 ngay lần thi đầu tiên!' },
  { code: 'koi_pond', name: 'Hồ Cá Koi Nhật Bản', emoji: '🎏', costCoins: 80, descVi: 'Đàn cá Koi tượng trưng cho ý chí vượt vũ môn kiên trì.' },
  { code: 'stone_lantern', name: 'Đèn Đá Toro Thiền Định', emoji: '🪨', costCoins: 45, descVi: 'Giữ tâm tĩnh lặng khi luyện viết Kanji & đọc hiểu.' },
  { code: 'tea_set', name: 'Bộ Trà Đạo Matcha', emoji: '🍵', costCoins: 40, descVi: 'Thưởng trà xanh Uji trong lúc nghỉ Pomodoro.' },
  { code: 'daruma_doll', name: 'Búp bê Daruma Đỏ', emoji: '🪆', costCoins: 70, descVi: 'Vẽ một mắt khi đặt mục tiêu JLPT, vẽ mắt thứ hai khi thi đỗ!' },
  { code: 'fuji_backdrop', name: 'Đỉnh Núi Phú Sĩ Tuyết Trắng', emoji: '🗻', costCoins: 100, descVi: 'Khung cảnh Phú Sĩ hùng vĩ phía sau vườn Anh đào Bách Khoa.' },
];
