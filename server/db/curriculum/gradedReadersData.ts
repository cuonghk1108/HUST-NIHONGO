export interface ReaderToken {
  surface: string;
  reading?: string;
  meaningVi?: string;
  hanViet?: string;
}

export interface GradedReaderArticle {
  id: string;
  level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  category: string;
  titleJp: string;
  titleVi: string;
  estimatedMinutes: number;
  paragraphs: Array<{
    tokens: ReaderToken[];
    translationVi: string;
  }>;
  comprehensionQuiz: {
    question: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanationVi: string;
  };
}

export const GRADED_READERS: GradedReaderArticle[] = [
  // ---- N5 ----
  {
    id: 'reader-n5-01',
    level: 'N5',
    category: 'Đời sống sinh viên',
    titleJp: 'ハノイ工科大学の一日',
    titleVi: 'Một ngày tại Đại học Bách khoa Hà Nội',
    estimatedMinutes: 3,
    paragraphs: [
      {
        tokens: [
          { surface: '私', reading: 'わたし', meaningVi: 'Tôi', hanViet: 'TƯ' },
          { surface: 'は' },
          { surface: '毎朝', reading: 'まいあさ', meaningVi: 'Mỗi sáng', hanViet: 'MỖI TRIỀU' },
          { surface: '六時', reading: 'ろくじ', meaningVi: '6 giờ', hanViet: 'LỤC THỜI' },
          { surface: 'に' },
          { surface: '起きます', reading: 'おきます', meaningVi: 'Thức dậy', hanViet: 'KHỞI' },
          { surface: '。' },
          { surface: 'パン', reading: 'ぱん', meaningVi: 'Bánh mì' },
          { surface: 'と' },
          { surface: 'コーヒー', reading: 'こーひー', meaningVi: 'Cà phê' },
          { surface: 'を' },
          { surface: '食べて', reading: 'たべて', meaningVi: 'Ăn rồi...', hanViet: 'THỰC' },
          { surface: '、' },
          { surface: '大学', reading: 'だいがく', meaningVi: 'Trường đại học', hanViet: 'ĐẠI HỌC' },
          { surface: 'へ' },
          { surface: '行きます', reading: 'いきます', meaningVi: 'Đi đến', hanViet: 'HÀNH' },
          { surface: '。' },
        ],
        translationVi: 'Mỗi sáng tôi thức dậy lúc 6 giờ. Sau khi ăn bánh mì và uống cà phê, tôi đi đến trường đại học.',
      },
      {
        tokens: [
          { surface: '午後', reading: 'ごご', meaningVi: 'Buổi chiều', hanViet: 'NGỌ HẬU' },
          { surface: 'は' },
          { surface: '図書館', reading: 'としょかん', meaningVi: 'Thư viện', hanViet: 'ĐỒ THƯ QUÁN' },
          { surface: 'で' },
          { surface: '友達', reading: 'ともだち', meaningVi: 'Bạn bè', hanViet: 'HỮU ĐẠT' },
          { surface: 'と' },
          { surface: '日本語', reading: 'にほんご', meaningVi: 'Tiếng Nhật', hanViet: 'NHẬT BẢN NGỮ' },
          { surface: 'を' },
          { surface: '勉強します', reading: 'べんきょうします', meaningVi: 'Học tập', hanViet: 'MIỄN CƯỜNG' },
          { surface: '。' },
          { surface: '毎日', reading: 'まいにち', meaningVi: 'Mỗi ngày', hanViet: 'MỖI NHẬT' },
          { surface: 'とても' },
          { surface: '楽しい', reading: 'たのしい', meaningVi: 'Vui vẻ', hanViet: 'LẠC' },
          { surface: 'です。' },
        ],
        translationVi: 'Buổi chiều tôi học tiếng Nhật cùng bạn bè ở thư viện. Ngày nào cũng rất vui.',
      },
    ],
    comprehensionQuiz: {
      question: 'Buổi chiều nhân vật "Tôi" làm gì ở đâu?',
      options: [
        'Học tiếng Nhật cùng bạn bè tại thư viện',
        'Đi uống cà phê ở nhà bạn',
        'Ngủ trưa ở ký túc xá',
        'Đi làm thêm ở siêu thị',
      ],
      correctIndex: 0,
      explanationVi: 'Bài văn viết: 「午後は図書館で友達と日本語を勉強します」.',
    },
  },
  {
    id: 'reader-n5-02',
    level: 'N5',
    category: 'Mua sắm & Ẩm thực',
    titleJp: 'コンビニのおいしいおにぎり',
    titleVi: 'Cơm nắm ngon ở cửa hàng tiện lợi',
    estimatedMinutes: 3,
    paragraphs: [
      {
        tokens: [
          { surface: '日本', reading: 'にほん', meaningVi: 'Nhật Bản', hanViet: 'NHẬT BẢN' },
          { surface: 'の' },
          { surface: 'コンビニ', reading: 'こんびに', meaningVi: 'Cửa hàng tiện lợi' },
          { surface: 'は' },
          { surface: '二十四時間', reading: 'にじゅうよじかん', meaningVi: '24 giờ', hanViet: 'NHỊ THẬP TỨ THỜI GIAN' },
          { surface: '開いています', reading: 'あいています', meaningVi: 'Đang mở cửa', hanViet: 'KHAI' },
          { surface: '。' },
        ],
        translationVi: 'Cửa hàng tiện lợi ở Nhật mở cửa 24 giờ mỗi ngày.',
      },
      {
        tokens: [
          { surface: '安くて', reading: 'やすくて', meaningVi: 'Rẻ và...', hanViet: 'AN' },
          { surface: 'おいしい' },
          { surface: 'おにぎり', reading: 'おにぎり', meaningVi: 'Cơm nắm' },
          { surface: 'が' },
          { surface: 'たくさん' },
          { surface: 'あります。' },
          { surface: '私', reading: 'わたし', meaningVi: 'Tôi', hanViet: 'TƯ' },
          { surface: 'は' },
          { surface: '鮭', reading: 'さけ', meaningVi: 'Cá hồi', hanViet: 'KHUÊ' },
          { surface: 'の' },
          { surface: 'おにぎり', reading: 'おにぎり', meaningVi: 'Cơm nắm' },
          { surface: 'が' },
          { surface: '一番', reading: 'いちばん', meaningVi: 'Nhất', hanViet: 'NHẤT PHIÊN' },
          { surface: '好き', reading: 'すき', meaningVi: 'Thích', hanViet: 'HẢO' },
          { surface: 'です。' },
        ],
        translationVi: 'Ở đó có rất nhiều loại cơm nắm vừa rẻ vừa ngon. Tôi thích nhất cơm nắm nhân cá hồi.',
      },
    ],
    comprehensionQuiz: {
      question: 'Tác giả thích loại cơm nắm nào nhất?',
      options: ['Cơm nắm cá hồi (鮭)', 'Cơm nắm mơ muối', 'Cơm nắm cá ngừ', 'Cơm nắm trứng'],
      correctIndex: 0,
      explanationVi: 'Bài văn nêu rõ: 「私は鮭のおにぎりが一番好きです」.',
    },
  },
  // ---- N4 ----
  {
    id: 'reader-n4-01',
    level: 'N4',
    category: 'Văn hóa Nhật Bản',
    titleJp: '日本の電車のマナー',
    titleVi: 'Phép lịch sự khi đi tàu điện ở Nhật',
    estimatedMinutes: 4,
    paragraphs: [
      {
        tokens: [
          { surface: '日本', reading: 'にほん', meaningVi: 'Nhật Bản', hanViet: 'NHẬT BẢN' },
          { surface: 'の' },
          { surface: '電車', reading: 'でんしゃ', meaningVi: 'Tàu điện', hanViet: 'ĐIỆN XA' },
          { surface: 'は' },
          { surface: '時間', reading: 'じかん', meaningVi: 'Thời gian', hanViet: 'THỜI GIAN' },
          { surface: 'に' },
          { surface: 'とても' },
          { surface: '正確', reading: 'せいかく', meaningVi: 'Chính xác', hanViet: 'CHÍNH XÁC' },
          { surface: 'ですが、' },
          { surface: '乗る', reading: 'のる', meaningVi: 'Lên xe/tàu', hanViet: 'THỪA' },
          { surface: 'とき' },
          { surface: 'いくつか' },
          { surface: 'マナー', reading: 'まなー', meaningVi: 'Phép lịch sự' },
          { surface: 'を' },
          { surface: '守らなければなりません', reading: 'まもらなければなりません', meaningVi: 'Phải tuân thủ', hanViet: 'THỦ' },
          { surface: '。' },
        ],
        translationVi: 'Tàu điện Nhật Bản rất chuẩn giờ, tuy nhiên khi lên tàu cần phải tuân thủ một số quy tắc lịch sự.',
      },
      {
        tokens: [
          { surface: '車内', reading: 'しゃない', meaningVi: 'Trong khoang tàu', hanViet: 'XA NỘI' },
          { surface: 'では' },
          { surface: '携帯電話', reading: 'けいたいでんわ', meaningVi: 'Điện thoại di động', hanViet: 'HUỀ ĐỚI ĐIỆN THOẠI' },
          { surface: 'を' },
          { surface: 'マナーモード', reading: 'まなーもーど', meaningVi: 'Chế độ im lặng' },
          { surface: 'にして、' },
          { surface: '通話', reading: 'つうわ', meaningVi: 'Gọi điện thoại', hanViet: 'THÔNG THOẠI' },
          { surface: 'しないように' },
          { surface: '気をつけます', reading: 'きをつけます', meaningVi: 'Chú ý cẩn thận', hanViet: 'KHÍ' },
          { surface: '。' },
        ],
        translationVi: 'Trong tàu, hãy chuyển điện thoại sang chế độ im lặng và chú ý không nghe gọi điện thoại.',
      },
    ],
    comprehensionQuiz: {
      question: 'Khi đi tàu điện ở Nhật, cần làm gì với điện thoại di động?',
      options: [
        'Bật chế độ im lặng và tránh gọi điện trong khoang tàu',
        'Bật loa ngoài để nghe nhạc',
        'Tắt nguồn hoàn toàn trước khi vào ga',
        'Chỉ gọi điện ở ghế ưu tiên',
      ],
      correctIndex: 0,
      explanationVi: '「携帯電話をマナーモードにして、通話しないように気をつけます」.',
    },
  },
  // ---- N3 ----
  {
    id: 'reader-n3-01',
    level: 'N3',
    category: 'Công nghệ & Học tập',
    titleJp: '間隔反復学習（SRS）の効果',
    titleVi: 'Hiệu quả của phương pháp Ôn tập Cách quãng (SRS)',
    estimatedMinutes: 5,
    paragraphs: [
      {
        tokens: [
          { surface: '新しい' },
          { surface: '単語', reading: 'たんご', meaningVi: 'Từ vựng', hanViet: 'ĐƠN NGỮ' },
          { surface: 'を' },
          { surface: '覚えても', reading: 'おぼえても', meaningVi: 'Dù có nhớ', hanViet: 'GIÁC' },
          { surface: '、' },
          { surface: '復習', reading: 'ふくしゅう', meaningVi: 'Ôn tập', hanViet: 'PHỤC TẬP' },
          { surface: 'しなければ' },
          { surface: '数日', reading: 'すうじつ', meaningVi: 'Vài ngày', hanViet: 'SỐ NHẬT' },
          { surface: 'で' },
          { surface: '忘れてしまいがち', reading: 'わすれてしまいがち', meaningVi: 'Rất hay quên mất', hanViet: 'VONG' },
          { surface: 'です。' },
        ],
        translationVi: 'Dù có thuộc từ mới đi nữa, nếu không ôn tập thì chỉ sau vài ngày chúng ta rất dễ quên mất.',
      },
      {
        tokens: [
          { surface: '忘れる', reading: 'わすれる', meaningVi: 'Quên', hanViet: 'VONG' },
          { surface: '直前', reading: 'ちょくぜん', meaningVi: 'Ngay trước lúc', hanViet: 'TRỰC TIỀN' },
          { surface: 'の' },
          { surface: 'タイミング', reading: 'たいみんぐ', meaningVi: 'Thời điểm' },
          { surface: 'で' },
          { surface: '復習', reading: 'ふくしゅう', meaningVi: 'Ôn tập', hanViet: 'PHỤC TẬP' },
          { surface: 'する' },
          { surface: 'おかげで', reading: 'おかげで', meaningVi: 'Nhờ có' },
          { surface: '、' },
          { surface: '長期記憶', reading: 'ちょうききおく', meaningVi: 'Trí nhớ dài hạn', hanViet: 'TRƯỜNG KỲ KÝ ỨC' },
          { surface: 'に' },
          { surface: '定着', reading: 'ていちゃく', meaningVi: 'Định hình bền vững', hanViet: 'ĐỊNH TRƯỚC' },
          { surface: 'しやすくなります。' },
        ],
        translationVi: 'Nhờ ôn tập đúng thời điểm ngay trước khi quên, kiến thức sẽ dễ dàng đi vào trí nhớ dài hạn hơn.',
      },
    ],
    comprehensionQuiz: {
      question: 'Theo đoạn văn, bí quyết giúp từ vựng đi vào trí nhớ dài hạn là gì?',
      options: [
        'Ôn tập đúng thời điểm ngay trước khi sắp quên',
        'Chép mỗi từ 100 lần trong một tối duy nhất',
        'Không cần ôn lại sau khi đã học xong bài',
        'Chỉ đọc lướt trước ngày thi',
      ],
      correctIndex: 0,
      explanationVi: 'Bài nêu rõ: 「忘れる直前のタイミングで復習するおかげで、長期記憶に定着しやすくなります」.',
    },
  },
  // ---- N2 ----
  {
    id: 'reader-n2-01',
    level: 'N2',
    category: 'Môi trường Công sở',
    titleJp: '日本の職場における「報連相」',
    titleVi: 'Nguyên tắc Ho-Ren-So tại công sở Nhật Bản',
    estimatedMinutes: 5,
    paragraphs: [
      {
        tokens: [
          { surface: '日本企業', reading: 'にほんきぎょう', meaningVi: 'Doanh nghiệp Nhật', hanViet: 'NHẬT BẢN XÍ NGHIỆP' },
          { surface: 'で' },
          { surface: '働く', reading: 'はたらく', meaningVi: 'Làm việc', hanViet: 'ĐỘNG' },
          { surface: 'にあたって', reading: 'にあたって', meaningVi: 'Nhân dịp / Khi bước vào' },
          { surface: '、' },
          { surface: '報告', reading: 'ほうこく', meaningVi: 'Báo cáo', hanViet: 'BÁO CÁO' },
          { surface: '・' },
          { surface: '連絡', reading: 'れんらく', meaningVi: 'Liên lạc', hanViet: 'LIÊN LẠC' },
          { surface: '・' },
          { surface: '相談', reading: 'そうだん', meaningVi: 'Trao đổi/Thảo luận', hanViet: 'TƯƠNG ĐÀM' },
          { surface: '（報連相）は' },
          { surface: '欠かせない', reading: 'かかせない', meaningVi: 'Không thể thiếu', hanViet: 'KHIẾM' },
          { surface: '基本', reading: 'きほん', meaningVi: 'Nền tảng cơ bản', hanViet: 'CƠ BẢN' },
          { surface: 'とされています。' },
        ],
        translationVi: 'Khi bước vào làm việc tại doanh nghiệp Nhật, Báo cáo – Liên lạc – Trao đổi (Ho-Ren-So) được xem là nền tảng không thể thiếu.',
      },
      {
        tokens: [
          { surface: '特に', reading: 'とくに', meaningVi: 'Đặc biệt', hanViet: 'ĐẶC' },
          { surface: '問題', reading: 'もんだい', meaningVi: 'Vấn đề', hanViet: 'VẤN ĐỀ' },
          { surface: 'が' },
          { surface: '発生', reading: 'はっせい', meaningVi: 'Phát sinh', hanViet: 'PHÁT SINH' },
          { surface: 'した' },
          { surface: '場合', reading: 'ばあい', meaningVi: 'Trường hợp', hanViet: 'TRƯỜNG HỢP' },
          { surface: '、' },
          { surface: '一人で' },
          { surface: '抱え込む', reading: 'かかえこむ', meaningVi: 'Ôm đồm một mình', hanViet: 'BÃO' },
          { surface: 'のではなく、' },
          { surface: '早期', reading: 'そうき', meaningVi: 'Giai đoạn sớm', hanViet: 'TẢO KỲ' },
          { surface: 'に' },
          { surface: '上司', reading: 'じょうし', meaningVi: 'Cấp trên', hanViet: 'THƯỢNG TƯ' },
          { surface: 'へ' },
          { surface: '共有', reading: 'きょうゆう', meaningVi: 'Chia sẻ chung', hanViet: 'CỘNG HỮU' },
          { surface: 'することが' },
          { surface: '信頼', reading: 'しんらい', meaningVi: 'Sự tin cậy', hanViet: 'TÍN LẠI' },
          { surface: 'につながります。' },
        ],
        translationVi: 'Đặc biệt khi phát sinh sự cố, thay vì ôm đồm một mình, việc chia sẻ sớm với cấp trên sẽ xây dựng được sự tin cậy.',
      },
    ],
    comprehensionQuiz: {
      question: 'Theo bài viết, khi gặp sự cố trong công việc tại công ty Nhật nên xử lý thế nào?',
      options: [
        'Chia sẻ và báo cáo sớm với cấp trên thay vì tự giữ một mình',
        'Giấu kín đến khi tự sửa xong hoàn toàn mới nói',
        'Chờ đến buổi họp cuối tháng mới nhắc tới',
        'Chỉ báo nếu khách hàng phàn nàn',
      ],
      correctIndex: 0,
      explanationVi: '「一人で抱え込むのではなく、早期に上司へ共有することが信頼につながります」.',
    },
  },
  // ---- N1 ----
  {
    id: 'reader-n1-01',
    level: 'N1',
    category: 'Xã luận & AI Giáo dục',
    titleJp: '生成AI時代における語学学習の本質',
    titleVi: 'Bản chất việc học ngoại ngữ trong kỷ nguyên AI tạo sinh',
    estimatedMinutes: 6,
    paragraphs: [
      {
        tokens: [
          { surface: '高精度', reading: 'こうせいど', meaningVi: 'Độ chính xác cao', hanViet: 'CAO TINH ĐỘ' },
          { surface: 'な' },
          { surface: '翻訳', reading: 'ほんやく', meaningVi: 'Biên dịch', hanViet: 'PHIÊN DỊCH' },
          { surface: '技術', reading: 'ぎじゅつ', meaningVi: 'Công nghệ', hanViet: 'KỸ THUẬT' },
          { surface: 'が' },
          { surface: '普及', reading: 'ふきゅう', meaningVi: 'Phổ cập rộng rãi', hanViet: 'PHỔ CẬP' },
          { surface: 'した' },
          { surface: '現代', reading: 'げんだい', meaningVi: 'Thời đại hiện nay', hanViet: 'HIỆN ĐẠI' },
          { surface: 'にあって', reading: 'にあって', meaningVi: 'Đứng trong bối cảnh (N1)' },
          { surface: '、' },
          { surface: '外国語', reading: 'がいこくご', meaningVi: 'Ngoại ngữ', hanViet: 'NGOẠI QUỐC NGỮ' },
          { surface: 'を' },
          { surface: '自ら' },
          { surface: '習得', reading: 'しゅうとく', meaningVi: 'Tiếp thu thành thạo', hanViet: 'TẬP ĐẮC' },
          { surface: 'する' },
          { surface: '意義', reading: 'いぎ', meaningVi: 'Ý nghĩa sâu xa', hanViet: 'Ý NGHĨA' },
          { surface: 'が' },
          { surface: '改めて' },
          { surface: '問われている', reading: 'とわれている', meaningVi: 'Đang được đặt vấn đề lại', hanViet: 'VẤN' },
          { surface: '。' },
        ],
        translationVi: 'Trong bối cảnh công nghệ dịch thuật độ chính xác cao đã phổ cập ngày nay, ý nghĩa của việc tự mình thành thạo ngoại ngữ đang được đặt vấn đề trở lại.',
      },
      {
        tokens: [
          { surface: '言葉', reading: 'ことば', meaningVi: 'Ngôn từ', hanViet: 'NGÔN DIỆP' },
          { surface: 'の' },
          { surface: '背後', reading: 'はいご', meaningVi: 'Phía sau / Bối cảnh ẩn', hanViet: 'BỐI HẬU' },
          { surface: 'にある' },
          { surface: '文化的', reading: 'ぶんかてき', meaningVi: 'Mang tính văn hóa', hanViet: 'VĂN HÓA ĐÍCH' },
          { surface: '文脈', reading: 'ぶんみゃく', meaningVi: 'Ngữ cảnh / Mạch văn', hanViet: 'VĂN MẠCH' },
          { surface: 'や' },
          { surface: '微妙な' },
          { surface: '配慮', reading: 'はいりょ', meaningVi: 'Sự tinh tế, quan tâm', hanViet: 'PHỐI LỰ' },
          { surface: 'を' },
          { surface: '汲み取る', reading: 'くみとる', meaningVi: 'Thấu cảm, nắm bắt ý sâu', hanViet: 'CẤP THỦ' },
          { surface: '力', reading: 'ちから', meaningVi: 'Năng lực', hanViet: 'LỰC' },
          { surface: 'こそ、' },
          { surface: '人間', reading: 'にんげん', meaningVi: 'Con người', hanViet: 'NHÂN GIAN' },
          { surface: '同士', reading: 'どうし', meaningVi: 'Giữa với nhau', hanViet: 'ĐỒNG CHÍ' },
          { surface: 'の' },
          { surface: '深い' },
          { surface: '信頼関係', reading: 'しんらいかんけい', meaningVi: 'Mối quan hệ tin cậy', hanViet: 'TÍN LẠI QUAN HỆ' },
          { surface: 'を' },
          { surface: '築く', reading: 'きずく', meaningVi: 'Xây dựng', hanViet: 'TRÚC' },
          { surface: '礎', reading: 'いしずえ', meaningVi: 'Đá tảng nền móng', hanViet: 'SỞ' },
          { surface: 'にほかならない。' },
        ],
        translationVi: 'Chính năng lực thấu hiểu mạch văn hóa và sự tinh tế ẩn sau ngôn từ mới không gì khác chính là nền tảng xây dựng lòng tin sâu sắc giữa con người với nhau.',
      },
    ],
    comprehensionQuiz: {
      question: 'Theo tác giả, điều gì là nền tảng xây dựng lòng tin sâu sắc mà máy dịch khó thay thế?',
      options: [
        'Khả năng thấu hiểu ngữ cảnh văn hóa và sự tinh tế ẩn sau lời nói',
        'Tốc độ dịch từng từ sang ngôn ngữ khác',
        'Ghi nhớ toàn bộ từ điển không cần giao tiếp',
        'Chỉ sử dụng công cụ dịch tự động trong mọi cuộc họp',
      ],
      correctIndex: 0,
      explanationVi: 'Đoạn kết khẳng định bằng mẫu N2–N1 「〜こそ〜にほかならない」 về sự thấu hiểu bối cảnh văn hóa và sự tinh tế (配慮).',
    },
  },
];
