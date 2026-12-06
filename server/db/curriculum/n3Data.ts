import type { UnitSeed } from './types.ts';

const SRC_N3 = 'Giáo trình trung cấp N3 biên soạn & kiểm duyệt nội bộ HUST Nihongo';

type RawUnit = [
  number,
  string,
  string,
  string,
  [string, string, string, string][],
  [string, string, string, string, string, string, string][],
  [string, string, string, string, string, string, string, string, [string, string, string, string], number][],
  [string, string, string, string, string, string, number, [string, string, string][], string, string][]
];

const RAW_N3_UNITS: RawUnit[] = [
  [
    1, 'Unit 1: Chuyển giao Sơ → Trung cấp: Phán đoán & Dẫn nguồn (~らしい・~わけだ)', 'Phân biệt thông tin nghe nói (~らしい), suy luận hiển nhiên (~わけだ) và sắc thái tiêu biểu trong đời sống.', 'Phán đoán & Dẫn nguồn',
    [
      ['Sato', '今年の冬は例年より寒いらしいですよ。', 'ことしのふゆはれいねんよりさむいらしいですよ。', 'Nghe nói mùa đông năm nay lạnh hơn mọi năm đấy.'],
      ['Minh', 'なるほど、だから暖房器具がよく売れているわけですね。', 'なるほど、だからだんぼうきぐがよくうれているわけですね。', 'Ra vậy, thảo nào các thiết bị sưởi ấm bán chạy thế.'],
    ],
    [
      ['例年', 'れいねん', 'reinen', 'Mọi năm, thông lệ hằng năm', 'Danh từ', '今年は例年より桜の開花が早いです。', 'Năm nay hoa anh đào nở sớm hơn mọi năm.'],
      ['評判', 'ひょうばん', 'hyouban', 'Danh tiếng, đánh giá dư luận', 'Danh từ', 'あの店はおいしいと評判らしいです。', 'Nghe nói quán kia nổi tiếng là ngon.'],
      ['納得する', 'なっとくする', 'nattoku suru', 'Tâm phục, hiểu thấu', 'Động từ III', '説明を聞いてようやく納得しました。', 'Nghe giải thích xong tôi mới hiểu ra.'],
      ['様子', 'ようす', 'yousu', 'Tình hình, dáng vẻ', 'Danh từ', '相手の様子を見ながら話します。', 'Vừa quan sát sắc thái đối phương vừa nói.'],
      ['話題', 'わだい', 'wadai', 'Đề tài, chủ đề nóng', 'Danh từ', '新しいAI技術が大きな話題になっています。', 'Công nghệ AI mới đang trở thành chủ đề lớn.'],
      ['確認', 'かくにん', 'kakunin', 'Xác nhận', 'Danh từ', '事実かどうか事前に確認しましょう。', 'Hãy xác nhận trước xem có phải sự thật không.'],
    ],
    [
      ['Thể thông thường + わけだ', 'Thảo nào / Hèn gì / Có nghĩa là', 'V/A-い(thông thường) + わけだ | A-な + な + わけだ | N + の + わけだ', 'Diễn tả kết luận hợp logic sau khi đã hiểu rõ nguyên nhân hoặc tình hình.', '彼は十年も日本に住んでいたんだ。日本語が上手なわけだ。', 'Anh ấy sống ở Nhật tận 10 năm cơ mà. Thảo nào tiếng Nhật giỏi thế.', 'Nhầm với わけではない (không hẳn là).', 'Chọn mẫu phù hợp: 毎日三時間練習しているのだから、上達する（　）。', ['わけだ', 'わけがない', 'はずがない', 'くらいだ'], 0],
      ['N + らしい / Mệnh đề + らしい', 'Đúng chất N / Nghe nói là...', 'N + らしい (đậm chất N) | Thể thông thường (bỏ だ) + らしい (nghe nói)', 'Có 2 cách dùng quan trọng ở N3: (1) tiêu biểu đúng chất danh từ, (2) truyền đạt thông tin có nguồn đáng tin.', '今日は春らしい暖かい天気ですね。駅前に新しい店ができるらしい。', 'Hôm nay thời tiết ấm áp đúng chất mùa xuân. Nghe nói trước ga sắp mở quán mới.', 'Thêm だ trước らしい sau danh từ/tính từ な.', 'Hoàn thành câu: 今日はやっと秋（　）涼しい風が吹いています。', ['らしい', 'そうだ', 'みたいだ', 'ようだ'], 0],
    ],
    [
      ['判', 'PHÁN', 'ハン, バン', '—', 'Phán đoán, đánh giá', '刂 (Đao)', 7, [['評判', 'ひょうばん', 'Đánh giá'], ['判断', 'はんだん', 'Phán đoán']], '冷静に判断することが大切です。', 'Điều quan trọng là phán đoán bình tĩnh.'],
      ['納', 'NẠP', 'ノウ, ナツ', 'おさ-める', 'Nộp vào, thấu hiểu', '糸 (Mịch)', 10, [['納得', 'なっとく', 'Thấu hiểu'], ['納期', 'のうき', 'Hạn giao hàng']], '納期までに製品を納めます。', 'Giao sản phẩm trước hạn.'],
    ],
  ],
  [
    2, 'Unit 2: Khẳng định & Phủ định bộ phận (~わけではない・~わけがない)', 'Cách bác bỏ suy luận tuyệt đối (~わけがない) và phủ định một phần (~わけではない) tự nhiên như người bản xứ.', 'Phủ định tinh tế',
    [
      ['An', '理系の学生だからって、みんなプログラミングが得意なわけではないよ。', 'りけいのがくせいだからって、みんなぷろぐらみんぐがとくいなわけではないよ。', 'Đâu phải cứ là sinh viên khối kỹ thuật thì ai cũng giỏi lập trình đâu.'],
      ['Minh', 'そうだね。でも基礎から学べばできないわけがないと思うよ。', 'そうだね。でもきそからまなべばできないわけがないとおもうよ。', 'Đúng vậy. Nhưng nếu học từ nền tảng thì làm sao có chuyện không làm được.'],
    ],
    [
      ['得意', 'とくい', 'tokui', 'Sở trường, giỏi về', 'Tính từ な', '暗記より分析のほうが得意です。', 'Tôi giỏi phân tích hơn học thuộc lòng.'],
      ['苦手', 'にがて', 'nigate', 'Kém, không thích nghi được', 'Tính từ な', '漢字が苦手なわけではありません。', 'Không hẳn là tôi kém Kanji đâu.'],
      ['誤解', 'ごかい', 'gokai', 'Hiểu lầm', 'Danh từ', '誤解のないように丁寧に説明します。', 'Giải thích kỹ để không gây hiểu lầm.'],
      ['必ずしも', 'かならずしも', 'kanarazushimo', 'Không nhất thiết (đi với phủ định)', 'Phó từ', '高いものが必ずしも良いわけではない。', 'Đồ đắt không nhất thiết lúc nào cũng tốt.'],
      ['当然', 'とうぜん', 'touzen', 'Đương nhiên', 'Tính từ な', '準備不足なら失敗するのは当然だ。', 'Chuẩn bị thiếu thì thất bại là đương nhiên.'],
      ['可能性', 'かのうせい', 'kanousei', 'Khả năng, xác suất', 'Danh từ', '合格する可能性は十分あります。', 'Khả năng đỗ là hoàn toàn có.'],
    ],
    [
      ['(必ずしも) ~わけではない', 'Không hẳn là ... / Không có nghĩa là ...', 'V/A-い(thông thường) / A-な+な / N+の + わけではない', 'Làm dịu câu phủ định, tránh nói quá tuyệt đối; thường đi cùng phó từ 必ずしも.', '日本語が嫌いなわけではないが、敬語は少し難しい。', 'Không hẳn là ghét tiếng Nhật, nhưng kính ngữ hơi khó.', 'Nhầm lẫn ý nghĩa giữa わけではない (không hẳn) và わけがない (chắc chắn không thể).', 'Điền cụm đúng: 高いレストランだからといって、必ずしもおいしい（　）。', ['わけではない', 'わけがない', 'わけだ', 'はずだ'], 0],
      ['~わけがない / ~はずがない', 'Làm gì có chuyện ... / Chắc chắn không thể', 'V/A-い(thông thường) / A-な+な / N+の + わけがない', 'Phủ định mạnh mẽ dựa trên lẽ thường hoặc bằng chứng rõ ràng.', '一日勉強しただけでN1に合格できるわけがない。', 'Làm gì có chuyện chỉ học một ngày mà đỗ được N1.', 'Dùng khi chỉ đoán mơ hồ không có căn cứ.', 'Chọn câu phủ định mạnh mẽ đúng: こんな簡単な問題を彼が間違える（　）。', ['わけがない', 'わけではない', 'わけにはいかない', 'わけだ'], 0],
    ],
    [
      ['誤', 'NGỘ', 'ゴ', 'あやま-る', 'Sai sót, nhầm lẫn', '言 (Ngôn)', 14, [['誤解', 'ごかい', 'Hiểu lầm'], ['誤字', 'ごじ', 'Lỗi chính tả']], '小さな誤りを見逃さない。', 'Không bỏ sót lỗi nhỏ.'],
      ['解', 'GIẢI', 'カイ, ゲ', 'と-く, わか-る', 'Giải thích, tháo gỡ', '角 (Giác)', 13, [['理解', 'りかい', 'Lý giải'], ['解決', 'かいけつ', 'Giải quyết']], '問題の原因を解決します。', 'Giải quyết nguyên nhân vấn đề.'],
    ],
  ],
  [
    3, 'Unit 3: Nguyên nhân, Kết quả & Quy lỗi (~おかげで・~せいで・~ため)', 'Phân biệt sắc thái tích cực (~おかげで), tiêu cực (~せいで) và nguyên nhân khách quan (~ため).', 'Quan hệ Nhân - Quả',
    [
      ['Minh', '毎日SRSで復習したおかげで、N3の語彙がすっかり定着しました。', 'まいにちSRSでふくしゅうしたおかげで、N3のごいがすっかりていちゃくしました。', 'Nhờ ôn bằng SRS mỗi ngày mà từ vựng N3 đã ngấm chắc hẳn rồi.'],
      ['Lan', '私は夜更かししたせいで、今朝少し眠いです。', 'わたしはよふかししたせいで、けさすこしねむいです。', 'Còn mình tại thức khuya nên sáng nay hơi buồn ngủ.'],
    ],
    [
      ['定着する', 'ていちゃくする', 'teichaku suru', 'Ổn định, khắc sâu vững chắc', 'Động từ III', '反復学習で知識が定着します。', 'Kiến thức bám chắc nhờ học lặp lại.'],
      ['原因', 'げんいん', 'genin', 'Nguyên nhân', 'Danh từ', 'トラブルの原因を特定しました。', 'Đã xác định được nguyên nhân sự cố.'],
      ['影響', 'えいきょう', 'eikyou', 'Ảnh hưởng', 'Danh từ', '台風の影響で新幹線が止まりました。', 'Vì ảnh hưởng bão nên tàu Shinkansen dừng chạy.'],
      ['夜更かし', 'よふかし', 'yofukashi', 'Thức khuya', 'Danh từ', '夜更かしは集中力を下げます。', 'Thức khuya làm giảm khả năng tập trung.'],
      ['集中力', 'しゅうちゅうりょく', 'shuuchuuryoku', 'Khả năng tập trung', 'Danh từ', '休憩を取ると集中力が戻ります。', 'Nghỉ giải lao thì sự tập trung quay trở lại.'],
      ['成績', 'せいせき', 'seiseki', 'Thành tích, điểm số', 'Danh từ', '先生の指導のおかげで成績が上がりました。', 'Nhờ thầy hướng dẫn nên điểm số tăng lên.'],
    ],
    [
      ['~おかげで / ~おかげだ', 'Nhờ vào ... mà (kết quả tốt)', 'V/A-い(thông thường) / A-な+な / N+の + おかげで', 'Bày tỏ lòng biết ơn hoặc nêu nguyên nhân dẫn đến kết quả tích cực.', '奨学金をもらえたおかげで、安心して研究できます。', 'Nhờ nhận được học bổng nên tôi có thể yên tâm nghiên cứu.', 'Dùng おかげで cho kết quả tiêu cực (trừ trường hợp nói mỉa mai).', 'Chọn mẫu đúng cho kết quả tích cực: みんなの協力の（　）、イベントは大成功でした。', ['おかげで', 'せいで', 'わりに', 'くせに'], 0],
      ['~せいで / ~せいだ', 'Tại vì ... nên (kết quả xấu)', 'V/A-い(thông thường) / A-な+な / N+の + せいで', 'Quy trách nhiệm hoặc nêu nguyên nhân gây ra hậu quả không mong muốn.', '渋滞のせいで、会議に十分遅れてしまった。', 'Tại kẹt xe nên tôi bị trễ họp mất 10 phút.', 'Dùng せいで cho kết quả tốt.', 'Điền mẫu đúng: 睡眠不足の（　）、テストでケアレスミスをしてしまった。', ['せいで', 'おかげで', 'うえで', 'ついでに'], 0],
    ],
    [
      ['因', 'NHÂN', 'イン', 'よ-る', 'Nguyên nhân', '囗 (Vi)', 6, [['原因', 'げんいん', 'Nguyên nhân'], ['要因', 'よういん', 'Yếu tố chính']], '成功の要因を分析する。', 'Phân tích yếu tố thành công.'],
      ['響', 'HƯỞNG', 'キョウ', 'ひび-く', 'Vang dội, ảnh hưởng', '音 (Âm)', 20, [['影響', 'えいきょう', 'Ảnh hưởng'], ['交響曲', 'こうきょうきょく', 'Bản giao hưởng']], '環境に良い影響を与えます。', 'Tạo ảnh hưởng tốt lên môi trường.'],
    ],
  ],
  [
    4, 'Unit 4: Thời điểm & Diễn biến (~うちに・~最中に・~ばかり)', 'Miêu tả hành động tranh thủ lúc còn điều kiện (~うちに), đúng lúc cao trào (~最中に) và vừa mới (~ばかり).', 'Thời gian & Trạng thái',
    [
      ['Sensei', '忘れないうちに、今日習った文法で例文を作っておきましょう。', 'わすれないうちに、きょうならったぶんぽうでれいぶんをつくっておきましょう。', 'Tranh thủ lúc chưa quên, hãy đặt câu ví dụ với ngữ pháp hôm nay nhé.'],
      ['Minh', 'はい！さっき授業中に考えていた最中に、いい表現が浮かびました。', 'はい！さっきじゅぎょうちゅうにかんがえていたさいちゅうに、いいひょうげんがうかびました。', 'Vâng ạ! Vừa nãy ngay lúc đang suy nghĩ trong giờ học em chợt nghĩ ra cách diễn đạt hay.'],
    ],
    [
      ['浮かぶ', 'うかぶ', 'ukabu', 'Nảy ra (ý tưởng), nổi lên', 'Động từ I', '散歩しているうちにいい案が浮かびました。', 'Đang đi dạo thì nảy ra ý tưởng hay.'],
      ['最中', 'さいちゅう', 'saichuu', 'Đúng lúc đang diễn ra cao trào', 'Danh từ', '発表の最中に停電が起きました。', 'Đúng lúc đang thuyết trình thì mất điện.'],
      ['温める', 'あたためる', 'atatameru', 'Hâm nóng', 'Động từ II', '料理が冷めないうちに食べましょう。', 'Ăn ngay lúc đồ ăn còn nóng đi.'],
      ['冷める', 'さめる', 'sameru', 'Nguội đi', 'Động từ II', 'コーヒーがすぐ冷めてしまいます。', 'Cà phê rất nhanh nguội.'],
      ['工夫する', 'くふうする', 'kufuu suru', 'Sáng tạo, tìm cách cải tiến', 'Động từ III', '覚えやすいように自分なりに工夫します。', 'Tự tìm cách cải tiến để dễ nhớ hơn.'],
      ['新鮮', 'しんせん', 'shinsen', 'Tươi mới', 'Tính từ な', '新鮮なうちに召し上がってください。', 'Xin hãy thưởng thức lúc còn tươi.'],
    ],
    [
      ['~うちに', 'Tranh thủ lúc ... / Trong khi ... thì (biến đổi tự nhiên)', 'Vる/Vている/Vない / A-い / A-な+な / N+の + うちに', 'Diễn đạt hai nghĩa: (1) tranh thủ làm trước khi trạng thái đổi, (2) trong lúc làm A thì B tự nhiên xảy ra.', '若いうちにいろいろな国へ旅をしたい。聞いているうちに慣れてきた。', 'Muốn du lịch nhiều nước khi còn trẻ. Nghe dần rồi cũng thành quen.', 'Dùng với hành động tức thời (như 帰るうちに là sai).', 'Hoàn thành câu: 記憶が新しい（　）、ノートにまとめておこう。', ['うちに', '最中に', 'ばかりに', 'あげくに'], 0],
      ['Vている / Nの + 最中に', 'Đúng ngay lúc đang làm ... thì (sự cố chen ngang)', 'Vている + 最中に | Danh từ hành động + の + 最中に', 'Nhấn mạnh sự việc bất ngờ xảy ra ngay giữa lúc hành động chính đang diễn ra cao điểm.', '大事な会議の最中に携帯電話が鳴ってしまった。', 'Ngay giữa cuộc họp quan trọng thì điện thoại lại reo.', 'Dùng với hành động ngắn không có độ kéo dài.', 'Chọn cấu trúc phù hợp: オンライン面接を受けている（　）、回線が切れてしまった。', ['最中に', 'うちに', 'おかげで', 'たびに'], 0],
    ],
    [
      ['最', 'TỐI', 'サイ', 'もっと-も', 'Nhất, cực độ', '曰 (Viết)', 12, [['最中', 'さいちゅう', 'Đúng giữa lúc'], ['最新', 'さいしん', 'Mới nhất']], '最新のデータを共有します。', 'Chia sẻ dữ liệu mới nhất.'],
      ['鮮', 'TIÊN', 'セン', 'あざ-やか', 'Tươi mới, rực rỡ', '魚 (Ngư)', 17, [['新鮮', 'しんせん', 'Tươi mới'], ['鮮やか', 'あざやか', 'Sắc nét']], '新鮮な魚を買いました。', 'Đã mua cá tươi.'],
    ],
  ],
  [
    5, 'Unit 5: Quan hệ Đối lập & Nhượng bộ (~わりに・~くせに・~にもかかわらず)', 'So sánh sự chênh lệch so với kỳ vọng (~わりに), phê phán (~くせに) và tương phản mạnh (~にもかかわらず).', 'Đối lập & Nhượng bộ',
    [
      ['An', 'この参考書は値段が安いわりに、解説がとても詳しいね。', 'このさんこうしょはねだんがやすいわりに、かいせつがとてもくわしいね。', 'Cuốn sách tham khảo này giá rẻ nhưng giải thích chi tiết thật đấy.'],
      ['Minh', '本当だ！雨にもかかわらず、本屋は学生でいっぱいだったよ。', 'ほんとうだ！あめにもかかわらず、ほんやはがくせいでいっぱいだったよ。', 'Thật đấy! Mặc dù trời mưa mà hiệu sách vẫn đông nghẹt sinh viên.'],
    ],
    [
      ['解説', 'かいせつ', 'kaisetsu', 'Lời giải thích chi tiết', 'Danh từ', '問題の解説を読んで理解を深めます。', 'Đọc lời giải thích để hiểu sâu hơn.'],
      ['詳しい', 'くわしい', 'kuwashii', 'Chi tiết, am hiểu tường tận', 'Tính từ い', '彼は日本の歴史にとても詳しいです。', 'Anh ấy rất am hiểu lịch sử Nhật Bản.'],
      ['にもかかわらず', 'にもかかわらず', 'nimo kakawarazu', 'Mặc dù, bất chấp', 'Liên từ', '忙しいにもかかわらず、駆けつけてくれた。', 'Mặc dù bận nhưng anh ấy vẫn chạy tới.'],
      ['期待', 'きたい', 'kitai', 'Kỳ vọng', 'Danh từ', '期待以上の成果が出ました。', 'Kết quả vượt trên cả kỳ vọng.'],
      ['成果', 'せいか', 'seika', 'Thành quả', 'Danh từ', '半年の努力が成果に結びつきました。', 'Nỗ lực nửa năm đã kết trái thành quả.'],
      ['基準', 'きじゅん', 'kijun', 'Tiêu chuẩn, chuẩn mực', 'Danh từ', '合格基準を満たしています。', 'Đã đạt tiêu chuẩn đỗ.'],
    ],
    [
      ['~わりに(は)', 'Tuy là ... nhưng lại (trái với mức kỳ vọng)', 'V/A-い(thông thường) / A-な+な / N+の + わりに(は)', 'So sánh thực tế vượt trội hoặc thấp hơn hẳn so với tiêu chuẩn thường thấy của chủ thể.', '彼は日本に来たばかりのわりに、日本語がとても流暢だ。', 'So với việc mới sang Nhật thì tiếng Nhật của anh ấy rất trôi chảy.', 'Nhầm lẫn giữa わりに (so sánh kỳ vọng) và くせに (chỉ trích).', 'Chọn mẫu đúng: このパソコンは軽い（　）、バッテリーが長く持ちます。', ['わりに', 'くせに', 'せいで', 'ばかりか'], 0],
      ['~にもかかわらず', 'Bất chấp ... / Mặc dù ... (vẫn xảy ra kết quả ngược)', 'V/A-い(thông thường) / A-な・N(bỏ だ) + にもかかわらず', 'Cách diễn đạt trang trọng nhấn mạnh sự tương phản mạnh giữa điều kiện và kết quả.', '激しい雨にもかかわらず、マラソン大会は予定通り行われた。', 'Bất chấp mưa lớn, giải marathon vẫn diễn ra đúng kế hoạch.', 'Thêm だ sau danh từ trước にもかかわらず.', 'Điền mẫu trang trọng đúng: 何度も注意した（　）、同じミスを繰り返した。', ['にもかかわらず', 'おかげで', 'ついでに', 'とおりに'], 0],
    ],
    [
      ['詳', 'TƯỜNG', 'ショウ', 'くわ-しい', 'Tường tận, chi tiết', '言 (Ngôn)', 13, [['詳細', 'しょうさい', 'Chi tiết'], ['詳しい', 'くわしい', 'Am hiểu']], '詳細はメールでお知らせします。', 'Chi tiết sẽ thông báo qua email.'],
      ['果', 'QUẢ', 'カ', 'は-たす', 'Kết quả, trái cây', '木 (Mộc)', 8, [['結果', 'けっか', 'Kết quả'], ['成果', 'せいか', 'Thành quả']], '研究の成果をまとめます。', 'Tổng hợp thành quả nghiên cứu.'],
    ],
  ],
  [
    6, 'Unit 6: Phạm vi, Chủ đề & Góc nhìn (~について・~に関して・~にとって)', 'Phân biệt chủ đề bàn luận (~について・~に関して) với quan điểm đánh giá từ một lập trường (~にとって).', 'Góc nhìn & Lập trường',
    [
      ['Sensei', '皆さんにとって、日本語を学ぶ一番の目的は何ですか。', 'みなさんにとって、にほんごをまなぶいちばんのもくてきはなんですか。', 'Đối với các em, mục đích lớn nhất của việc học tiếng Nhật là gì?'],
      ['Minh', '私にとっては、日本の最新技術に関する論文を原文で読むことです。', 'わたしにとっては、にほんのさいしんぎじゅつにかんするろんぶんをげんぶんでよむことです。', 'Đối với em, đó là đọc nguyên bản các bài báo khoa học về công nghệ mới nhất của Nhật.'],
    ],
    [
      ['論文', 'ろんぶん', 'ronbun', 'Luận văn, bài báo khoa học', 'Danh từ', '卒業論文のテーマを決めました。', 'Đã chọn xong đề tài luận văn tốt nghiệp.'],
      ['原文', 'げんぶん', 'genbun', 'Nguyên bản văn bản', 'Danh từ', '翻訳ではなく原文で読んでみます。', 'Thử đọc bằng nguyên bản thay vì bản dịch.'],
      ['立場', 'たちば', 'tachiba', 'Lập trường, vị trí', 'Danh từ', '相手の立場に立って考えます。', 'Suy nghĩ trên lập trường của đối phương.'],
      ['視点', 'してん', 'shiten', 'Góc nhìn, quan điểm', 'Danh từ', '新しい視点から問題を分析します。', 'Phân tích vấn đề từ góc nhìn mới.'],
      ['環境', 'かんきょう', 'kankyou', 'Môi trường', 'Danh từ', '集中できる学習環境を整えます。', 'Thiết lập môi trường học tập trung.'],
      ['調査', 'ちょうさ', 'chousa', 'Điều tra, khảo sát', 'Danh từ', 'アンケート調査を実施します。', 'Tiến hành khảo sát bằng bảng hỏi.'],
    ],
    [
      ['N + にとって(は)', 'Đối với N (đứng từ góc độ/lập trường của N)', 'Danh từ (người / tổ chức) + にとって(は) / にとっての + N', 'Dùng để nêu nhận định, đánh giá mang tính chủ quan từ lập trường của đối tượng đó.', '留学生にとって、アルバイトと学業の両立は簡単ではない。', 'Đối với du học sinh, việc cân bằng làm thêm và học tập không hề dễ.', 'Dùng にとって để chỉ hướng hành động thay cho に対して.', 'Chọn trợ từ đúng: エンジニア（　）、英語と日本語の両方が強みになります。', ['にとって', 'について', 'によって', 'にわたって'], 0],
      ['N + に関して(は) / に関する + N', 'Liên quan đến N (trang trọng hơn について)', 'Danh từ + に関して / に関しても / に関する + Danh từ', 'Dùng trong báo cáo, thông báo, hội thảo để chỉ phạm vi chủ đề rộng liên quan tới N.', '奨学金に関する質問は学生課までお問い合わせください。', 'Mọi thắc mắc liên quan tới học bổng xin liên hệ Phòng Sinh viên.', 'Quên chuyển thành に関する khi bổ nghĩa cho danh từ phía sau.', 'Hoàn thành cụm danh từ đúng: AI倫理（　）国際会議が開催された。', ['に関する', 'に関して', 'にとって', 'において'], 0],
    ],
    [
      ['論', 'LUẬN', 'ロン', '—', 'Thảo luận, lý luận', '言 (Ngôn)', 15, [['論文', 'ろんぶん', 'Luận văn'], ['議論', 'ぎろん', 'Tranh luận']], 'グループで活発に議論します。', 'Thảo luận sôi nổi theo nhóm.'],
      ['査', 'TRA', 'サ', '—', 'Kiểm tra, điều tra', '木 (Mộc)', 9, [['調査', 'ちょうさ', 'Khảo sát'], ['検査', 'けんさ', 'Kiểm định']], '品質検査に合格しました。', 'Đã vượt qua kiểm định chất lượng.'],
    ],
  ],
  [
    7, 'Unit 7: Xu hướng, Quá trình & Biến đổi (~つつある・~ていく・~てくる)', 'Diễn tả biến đổi đang tiếp diễn (~つつある), hướng phát triển tương lai (~ていく) và quá trình tích lũy (~てくる).', 'Xu hướng & Quá trình',
    [
      ['Yamada', '近年、リモートワークが急速に普及しつつありますね。', 'きんねん、りもーとわーくがきゅうそくにふきゅうしつつありますね。', 'Những năm gần đây làm việc từ xa đang nhanh chóng phổ biến rộng rãi nhỉ.'],
      ['Minh', 'ええ、働き方はこれからも大きく変わっていくと思います。', 'ええ、はたらきかたはこれからもおおきくかわっていくとおもいます。', 'Vâng, tôi nghĩ cách thức làm việc từ nay về sau sẽ còn thay đổi lớn nữa.'],
    ],
    [
      ['普及する', 'ふきゅうする', 'fukyuu suru', 'Phổ biến, lan rộng', 'Động từ III', 'スマートフォンが世界中に普及しました。', 'Điện thoại thông minh đã phổ biến khắp thế giới.'],
      ['急速', 'きゅうそく', 'kyuusoku', 'Nhanh chóng, đột biến', 'Tính từ な', '技術が急速に進歩しています。', 'Công nghệ đang tiến bộ vượt bậc.'],
      ['減少する', 'げんしょうする', 'genshou suru', 'Giảm sút', 'Động từ III', '紙の新聞を読む人が減少しつつある。', 'Số người đọc báo giấy đang dần giảm.'],
      ['増加する', 'ぞうかする', 'zouka suru', 'Gia tăng', 'Động từ III', 'オンライン受講者が毎年増加している。', 'Người học trực tuyến tăng lên mỗi năm.'],
      ['傾向', 'けいこう', 'keikou', 'Xu hướng', 'Danh từ', '出題傾向を分析して対策します。', 'Phân tích xu hướng ra đề để ôn luyện.'],
      ['回復する', 'かいふくする', 'kaifuku suru', 'Hồi phục', 'Động từ III', '景気が少しずつ回復しつつあります。', 'Kinh tế đang dần hồi phục.'],
    ],
    [
      ['V(bỏ ます) + つつある', 'Đang dần dần (thay đổi theo một xu hướng)', 'Động từ thể ます(bỏ ます) + つつある', 'Văn phong trang trọng (báo chí, báo cáo), diễn tả sự chuyển biến đang diễn tiến.', '地球温暖化は確実に進行しつつある。', 'Sự nóng lên toàn cầu chắc chắn đang tiếp diễn.', 'Dùng với động từ không mang tính biến đổi dần dần (như 食べるつつある).', 'Điền dạng đúng: 少子高齢化が年々（　）つつある。', ['進み', '進む', '進んで', '進んだ'], 0],
      ['Vて いく / Vて くる (Biến đổi theo trục thời gian)', 'Sẽ tiếp tục ... về sau / Đã ... từ trước đến giờ', 'Động từ thể て + いく (tương lai) | Vて + くる (quá khứ → hiện tại)', 'Biểu thị dòng chảy thời gian của một xu hướng hoặc quá trình rèn luyện.', 'これまでずっと努力してきた。これからも挑戦し続けていく。', 'Từ trước tới nay đã luôn nỗ lực. Từ giờ về sau sẽ tiếp tục thử thách.', 'Dùng ngược いく và くる so với mốc thời điểm hiện tại.', 'Chọn dạng đúng cho quá trình từ quá khứ tới nay: 日本語の難しさがだんだん分かって（　）。', ['きました', 'いきました', 'おきました', 'ありました'], 0],
    ],
    [
      ['増', 'TĂNG', 'ゾウ', 'ふ-える, ま-す', 'Tăng thêm', '土 (Thổ)', 14, [['増加', 'ぞうか', 'Gia tăng'], ['増える', 'ふえる', 'Tăng lên']], '語彙数が着実に増えています。', 'Số lượng từ vựng tăng vững chắc.'],
      ['減', 'GIẢM', 'ゲン', 'へ-る', 'Giảm bớt', '氵 (Thủy)', 12, [['減少', 'げんしょう', 'Giảm sút'], ['節約・削減', 'さくげん', 'Cắt giảm']], 'ミスを大幅に減らしました。', 'Đã giảm đáng kể sai sót.'],
    ],
  ],
  [
    8, 'Unit 8: Nơi chốn, Thời điểm & Bối cảnh Trang trọng (~において・~にわたって)', 'Sử dụng mẫu văn viết/hội thảo chuyên nghiệp: địa điểm/lĩnh vực (~において) và phạm vi rộng (~にわたって).', 'Ngôn ngữ Báo cáo & Hội thảo',
    [
      ['MC', '本日の国際フォーラムは、ハノイ工科大学講堂において開催されます。', 'ほんじつのこくさいふぉーらむは、はのいこうかだいがくこうどうにおいてかいさいされます。', 'Diễn đàn quốc tế hôm nay được tổ chức tại Hội trường Đại học Bách khoa Hà Nội.'],
      ['Minh', '三日間にわたって最先端の研究発表が行われるんですよね。', 'みっかかんにわたってさいせんたんのけんきゅうはっぴょうがおこなわれるんですよね。', 'Các bài thuyết trình nghiên cứu tiên tiến sẽ diễn ra xuyên suốt 3 ngày đúng không ạ.'],
    ],
    [
      ['開催する', 'かいさいする', 'kaisai suru', 'Tổ chức (sự kiện, hội nghị)', 'Động từ III', '来月オープンキャンパスが開催されます。', 'Tháng sau tổ chức ngày hội tham quan trường.'],
      ['分野', 'ぶんや', 'bunya', 'Lĩnh vực, chuyên ngành', 'Danh từ', '医療分野においてAIが活躍しています。', 'AI đang phát huy vai trò trong lĩnh vực y tế.'],
      ['先端', 'せんたん', 'sentan', 'Tiên tiến hàng đầu, mũi nhọn', 'Danh từ', '最先端のロボット技術を学びます。', 'Học công nghệ robot tiên tiến nhất.'],
      ['期間', 'きかん', 'kikan', 'Khoảng thời gian, kỳ hạn', 'Danh từ', '長期間にわたるプロジェクトです。', 'Đây là dự án kéo dài trong thời gian dài.'],
      ['地域', 'ちいき', 'chiiki', 'Khu vực, địa phương', 'Danh từ', '広い地域にわたって雨が降りました。', 'Mưa rơi trên một khu vực rộng lớn.'],
      ['重視する', 'じゅうしする', 'juushi suru', 'Coi trọng', 'Động từ III', '実務経験を重視しています。', 'Coi trọng kinh nghiệm thực tiễn.'],
    ],
    [
      ['N + において(は) / における + N', 'Tại ... / Trong lĩnh vực ... / Ở thời điểm ...', 'Danh từ + において(は/も) | Danh từ + における + Danh từ', 'Cách nói trang trọng tương đương で/に, thường dùng trong tin tức, bài luận và thông báo chính thức.', '現代社会において、情報リテラシーは不可欠だ。', 'Trong xã hội hiện đại, năng lực xử lý thông tin là không thể thiếu.', 'Quên đổi thành における khi nối trực tiếp với danh từ phía sau.', 'Chọn cụm đúng: 教育現場（　）デジタル化が急速に進んでいる。', ['における', 'において', 'にとって', 'にわたる'], 0],
      ['N + にわたって / にわたる + N', 'Trải dài suốt ... / Trên phạm vi rộng ...', 'Danh từ (thời gian / không gian / số lượng) + にわたって / にわたる + N', 'Nhấn mạnh quy mô rộng lớn hoặc thời gian kéo dài liên tục.', '十年にわたる研究がついに実を結んだ。', 'Nghiên cứu kéo dài suốt 10 năm cuối cùng đã đơm hoa kết trái.', 'Dùng với khoảng thời gian/phạm vi quá nhỏ (như 5 giây).', 'Hoàn thành câu: 会議は五時間（　）行われた。', ['にわたって', 'について', 'にとって', 'によって'], 0],
    ],
    [
      ['催', 'THÔI', 'サイ', 'もよお-す', 'Tổ chức, thúc giục', '亻 (Nhân đứng)', 13, [['開催', 'かいさい', 'Tổ chức'], ['主催', 'しゅさい', 'Chủ trì']], '大学主催のコンテストです。', 'Cuộc thi do trường đại học chủ trì.'],
      ['域', 'VỰC', 'イキ', '—', 'Khu vực, ranh giới', '土 (Thổ)', 11, [['地域', 'ちいき', 'Khu vực'], ['領域', 'りょういき', 'Lĩnh vực']], '新しい研究領域に挑戦します。', 'Thử thách lĩnh vực nghiên cứu mới.'],
    ],
  ],
  [
    9, 'Unit 9: Điều kiện & Căn cứ (~によって・~に応じて・~をもとに)', 'Diễn tả sự phụ thuộc đa dạng (~によって), đáp ứng linh hoạt (~に応じて) và xây dựng trên nền tảng (~をもとに).', 'Điều kiện & Nền tảng',
    [
      ['Sensei', '学習者のレベルに応じて、最適な問題が自動で出題されます。', 'がくしゅうしゃのれべるにおうじて、さいてきなもんだいがじどうでしゅつだいされます。', 'Tùy theo trình độ của người học mà câu hỏi tối ưu sẽ được ra đề tự động.'],
      ['Minh', '実際の試験データをもとに作られているので実践的ですね！', 'じっさいのしけんでーたをもとににつくられているのでじっせんてきですね！', 'Được xây dựng dựa trên dữ liệu thi thật nên rất thực tế ạ!'],
    ],
    [
      ['最適', 'さいてき', 'saiteki', 'Tối ưu, phù hợp nhất', 'Tính từ な', '目的に応じて最適な教材を選びます。', 'Chọn giáo trình tối ưu theo mục đích.'],
      ['実践的', 'じっせんてき', 'jissenteki', 'Mang tính thực tiễn cao', 'Tính từ な', '実践的な会話表現を身につけます。', 'Trang bị mẫu hội thoại thực tiễn.'],
      ['対応する', 'たいおうする', 'taiou suru', 'Ứng phó, hỗ trợ tương thích', 'Động từ III', 'スマホとPCの両方に対応しています。', 'Hỗ trợ cả điện thoại và máy tính.'],
      ['個人差', 'こじんさ', 'kojinsa', 'Sự khác biệt cá nhân', 'Danh từ', '習得のスピードは人によって異なります。', 'Tốc độ tiếp thu khác nhau tùy từng người.'],
      ['工夫', 'くふう', 'kufuu', 'Sự khéo léo sáng tạo', 'Danh từ', '予算に応じて計画を調整します。', 'Điều chỉnh kế hoạch tùy theo ngân sách.'],
      ['実話', 'じつわ', 'jitsuwa', 'Câu chuyện có thật', 'Danh từ', 'この映画は実話をもとに作られました。', 'Bộ phim này được làm dựa trên chuyện có thật.'],
    ],
    [
      ['N + に応じて / に応じた + N', 'Tùy theo ... / Tương ứng với ...', 'Danh từ + に応じて / に応じた + Danh từ', 'Thay đổi cách xử lý, mức độ hoặc lựa chọn tương thích với điều kiện biến thiên.', '体力に応じてトレーニングメニューを変えます。', 'Thay đổi thực đơn tập luyện tương ứng với thể lực.', 'Dùng với danh từ cố định không có mức độ/biến thiên.', 'Chọn mẫu đúng: 能力と実績（　）報酬が決まります。', ['に応じて', 'をもとに', 'について', 'にかわって'], 0],
      ['N + をもとに(して)', 'Dựa trên cơ sở / Lấy N làm nền tảng', 'Danh từ (dữ liệu, kinh nghiệm, nguyên tác) + をもとに(して)', 'Nêu chất liệu hoặc dữ kiện gốc để sáng tạo, phát triển nên một sản phẩm hay quyết định mới.', 'アンケート結果をもとにアプリを改善しました。', 'Chúng tôi đã cải thiện ứng dụng dựa trên kết quả khảo sát.', 'Dùng nhầm で thay vì を trước もとに.', 'Điền mẫu phù hợp: 歴史的な資料（　）、小説を執筆した。', ['をもとに', 'に応じて', 'にわたって', 'にとって'], 0],
    ],
    [
      ['応', 'ỨNG', 'オウ', 'こた-える', 'Đáp ứng, ứng phó', '广 (Nghiễm)', 7, [['対応', 'たいおう', 'Xử lý, hỗ trợ'], ['応用', 'おうよう', 'Ứng dụng']], '基礎から応用まで学びます。', 'Học từ cơ bản đến ứng dụng.'],
      ['適', 'THÍCH', 'テキ', '—', 'Thích hợp, vừa vặn', '辶 (Sước)', 14, [['最適', 'さいてき', 'Tối ưu'], ['快適', 'かいてき', 'Thoải mái']], '快適な学習環境です。', 'Môi trường học tập thoải mái.'],
    ],
  ],
  [
    10, 'Unit 10: Bổ sung & Liệt kê tăng tiến (~だけでなく・~ばかりか・~うえに)', 'Mở rộng lập luận theo chiều tăng tiến: không chỉ A mà còn B (~ばかりか) và thêm vào đó (~うえに).', 'Lập luận tăng tiến',
    [
      ['An', 'HUST Nihongoは単語が学べるだけでなく、18種類のゲームまであるんだね。', 'HUST Nihongoはたんごがまなべるだけでなく、18しゅるいのげーむまであるんだね。', 'HUST Nihongo không chỉ học được từ vựng mà còn có tới 18 trò chơi nữa cơ à.'],
      ['Minh', 'しかも無料なうえに、ストリーク機能で毎日続けられるんだよ。', 'しかもむりょうなうえに、すとりーくきのうでまいにちつづけられるんだよ。', 'Hơn nữa lại còn miễn phí, cộng thêm tính năng Streak giúp duy trì mỗi ngày nữa.'],
    ],
    [
      ['しかも', 'しかも', 'shikamo', 'Hơn thế nữa, vả lại', 'Liên từ', '安くて、しかも品質が高いです。', 'Vừa rẻ mà hơn nữa chất lượng lại cao.'],
      ['機能', 'きのう', 'kinou', 'Tính năng, chức năng', 'Danh từ', '便利な機能が次々と追加されています。', 'Các tính năng tiện ích liên tiếp được bổ sung.'],
      ['魅力', 'みりょく', 'miryoku', 'Sức hấp dẫn, lôi cuốn', 'Danh từ', '日本文化の魅力に惹かれました。', 'Bị cuốn hút bởi sức hấp dẫn của văn hóa Nhật.'],
      ['充実する', 'じゅうじつする', 'juujitsu suru', 'Phong phú, trọn vẹn, đầy đủ', 'Động từ III', '大学生活がとても充実しています。', 'Cuộc sống đại học rất trọn vẹn.'],
      ['設備', 'せつび', 'setsubi', 'Trang thiết bị', 'Danh từ', '図書館は静かなうえに設備も最新だ。', 'Thư viện vừa yên tĩnh cộng thêm trang thiết bị tối tân.'],
      ['負担', 'ふたん', 'futan', 'Gánh nặng', 'Danh từ', '学習者の負担を減らす設計にします。', 'Thiết kế giảm tải gánh nặng cho người học.'],
    ],
    [
      ['~うえに', 'Không những ... mà còn thêm vào đó ...', 'V/A-い(thông thường) / A-な+な / N+の + うえに', 'Nối hai đặc điểm cùng chiều (cả hai cùng tốt hoặc cả hai cùng xấu) để nhấn mạnh.', '今日は道が混んでいたうえに、雨まで降ってきた。', 'Hôm nay đường đã đông sẵn, thêm vào đó trời lại đổ mưa.', 'Ghép hai vế trái chiều tốt-xấu với うえに (phải dùng のに/が).', 'Điền mẫu nối cùng chiều đúng: 彼は頭がいい（　）、とても親切だ。', ['うえに', 'わりに', 'くせに', 'せいで'], 0],
      ['~ばかりか ~も / まで', 'Không chỉ ... mà thậm chí còn ...', 'V/A-い(thông thường) / A-な+な / N + ばかりか ... も/まで', 'Mức độ nhấn mạnh mạnh hơn だけでなく, thường đi với trợ từ も hoặc まで ở vế sau.', '彼は英語ばかりか、日本語やフランス語まで話せる。', 'Anh ấy không chỉ tiếng Anh mà thậm chí nói được cả tiếng Nhật lẫn tiếng Pháp.', 'Quên nối vế sau ở mức độ cao hơn/ngạc nhiên hơn.', 'Chọn cặp từ tăng tiến đúng: 漢字が読める（　）、きれいな字で書くことまでできる。', ['ばかりか', 'わりに', 'せいで', 'ついでに'], 0],
    ],
    [
      ['充', 'SUNG', 'ジュウ', 'あ-てる', 'Đầy đủ, nạp đầy', '儿 (Nhân đi)', 6, [['充実', 'じゅうじつ', 'Phong phú'], ['充電', 'じゅうでん', 'Sạc pin']], 'スマホを充電しておきます。', 'Sạc sẵn điện thoại.'],
      ['魅', 'MỊ', 'ミ', '—', 'Quyến rũ, hấp dẫn', '鬼 (Quỷ)', 15, [['魅力', 'みりょく', 'Sức hút'], ['魅了', 'みりょう', 'Mê hoặc']], '魅力的なデザインです。', 'Thiết kế đầy sức hút.'],
    ],
  ],
  [
    11, 'Unit 11: Cảm xúc, Phản ứng & Bất khả kháng (~てたまらない・~ざるを得ない)', 'Diễn đạt cảm xúc mãnh liệt (~てたまらない) và hành động buộc phải làm vì hoàn cảnh (~ないわけにはいかない).', 'Cảm xúc & Tình thế',
    [
      ['Lan', '来週のJLPTの結果発表が気になってたまりません。', 'らいしゅうのJLPTのけっかはっぴょうがきになってたまりません。', 'Mình hồi hộp chờ công bố kết quả JLPT tuần sau không chịu nổi.'],
      ['Minh', '頑張ったんだから大丈夫だよ。今は信じて待つしかないね。', 'がんばったんだからだいじょうぶだよ。いまはしんじてまつしかないね。', 'Cậu đã cố hết sức rồi nên ổn thôi. Giờ chỉ còn cách tin tưởng và chờ đợi.'],
    ],
    [
      ['気になる', 'きになる', 'ki ni naru', 'Bận tâm, hồi hộp để ý', 'Cụm động từ', '試験の結果が気になって眠れません。', 'Hồi hộp kết quả thi không ngủ được.'],
      ['懐かしい', 'なつかしい', 'natsukashii', 'Hoài niệm, nhớ nhung', 'Tính từ い', '故郷の料理が懐かしくてたまらない。', 'Nhớ món ăn quê hương da diết.'],
      ['やむを得ない', 'やむをえない', 'yamu o enai', 'Bất đắc dĩ, đành chịu', 'Cụm từ', '台風なので中止はやむを得ない。', 'Vì bão nên hủy là chuyện bất đắc dĩ.'],
      ['責任', 'せきにん', 'sekinin', 'Trách nhiệm', 'Danh từ', 'リーダーとして責任を果たします。', 'Hoàn thành trách nhiệm với tư cách trưởng nhóm.'],
      ['約束', 'やくそく', 'yakusoku', 'Lời hứa, cuộc hẹn', 'Danh từ', '大切な約束なので行かないわけにはいかない。', 'Là lời hứa quan trọng nên không thể không đi.'],
      ['感動する', 'かんどうする', 'kandou suru', 'Cảm động sâu sắc', 'Động từ III', '映画のラストシーンに感動しました。', 'Rất cảm động trước cảnh cuối bộ phim.'],
    ],
    [
      ['Vて / A-くて / A-なで + たまらない', 'Vô cùng ... / ... đến không chịu nổi', 'Vて / A-い(bỏ い)+くて / A-な+で + たまらない', 'Diễn đạt cảm xúc hoặc cảm giác thể chất (đau, nhớ, vui, muốn) dâng trào mạnh mẽ.', '合格の知らせを聞いて、うれしくてたまらなかった。', 'Nghe tin đỗ mà vui sướng vô cùng.', 'Dùng với tính từ khách quan không liên quan cảm giác (như 広くてたまらない).', 'Chọn dạng nối đúng của 寂しい (cô đơn): 一人暮らしを始めたころは（　）たまらなかった。', ['寂しくて', '寂しいで', '寂しかった', '寂しんで'], 0],
      ['V(ない) + わけにはいかない', 'Không thể không ... (vì trách nhiệm / lẽ thường)', 'Động từ thể ない + わけにはいかない', 'Diễn tả tình thế bắt buộc phải thực hiện dù bản thân mệt hay không muốn; dạng khẳng định Vるわけにはいかない nghĩa là "không thể làm".', '明日は重要な発表があるので、休むわけにはいかない。', 'Ngày mai có buổi thuyết trình quan trọng nên không thể nghỉ được.', 'Nhầm giữa Vるわけにはいかない (không thể làm) và Vないわけにはいかない (không thể không làm).', 'Chọn câu đúng nghĩa "Vì đã hứa nên không thể không đi": 約束したから、（　）わけにはいかない。', ['行かない', '行く', '行った', '行って'], 0],
    ],
    [
      ['責', 'TRÁCH', 'セキ', 'せ-める', 'Trách nhiệm, khiển trách', '貝 (Bối)', 11, [['責任', 'せきにん', 'Trách nhiệm'], ['責任感', 'せきにんかん', 'Tinh thần trách nhiệm']], '最後まで責任を持ちます。', 'Chịu trách nhiệm đến cùng.'],
      ['感', 'CẢM', 'カン', '—', 'Cảm giác, cảm động', '心 (Tâm)', 13, [['感動', 'かんどう', 'Cảm động'], ['感謝', 'かんしゃ', 'Cảm tạ']], '応援に心から感謝します。', 'Chân thành cảm ơn sự cổ vũ.'],
    ],
  ],
  [
    12, 'Unit 12: Tần suất, So sánh cực hạn & Tiêu biểu (~たびに・~ほど・~をはじめ)', 'Diễn đạt quy luật lặp lại (~たびに), mức độ cực đại (~ほど) và nêu ví dụ tiêu biểu (~をはじめ).', 'Quy luật & Ví dụ tiêu biểu',
    [
      ['Minh', 'この曲を聞くたびに、大学一年生の頃を思い出します。', 'このきょくをきくたびに、だいがくいちねんせいのころをおもいだします。', 'Cứ mỗi lần nghe bài hát này là mình lại nhớ về hồi năm nhất đại học.'],
      ['Sato', '東京をはじめ、日本各地でいろいろな文化を体験してほしいです。', 'とうきょうをはじめ、にほんかくちでいろいろなぶんかをたいけんしてほしいです。', 'Tôi mong bạn trải nghiệm nhiều nền văn hóa khắp Nhật Bản, tiêu biểu như Tokyo.'],
    ],
    [
      ['各地', 'かくち', 'kakuchi', 'Các địa phương, khắp nơi', 'Danh từ', '全国各地から学生が集まりました。', 'Sinh viên quy tụ từ khắp mọi miền đất nước.'],
      ['体験する', 'たいけんする', 'taiken suru', 'Trải nghiệm thực tế', 'Động từ III', '茶道を体験してみたいです。', 'Tôi muốn trải nghiệm thử trà đạo.'],
      ['記憶', 'きおく', 'kioku', 'Ký ức, trí nhớ', 'Danh từ', '写真を見るたびに楽しい記憶がよみがえる。', 'Mỗi lần xem ảnh ký ức vui lại ùa về.'],
      ['驚く', 'おどろく', 'odoroku', 'Kinh ngạc', 'Động từ I', '言葉が出ないほど驚きました。', 'Ngạc nhiên đến mức không thốt nên lời.'],
      ['代表', 'だいひょう', 'daihyou', 'Đại diện, tiêu biểu', 'Danh từ', '日本を代表する伝統工芸です。', 'Nghề thủ công truyền thống đại diện cho Nhật Bản.'],
      ['多様', 'たよう', 'tayou', 'Đa dạng', 'Tính từ な', '多様な価値観を尊重します。', 'Tôn trọng các hệ giá trị đa dạng.'],
    ],
    [
      ['Vる / Nの + たびに', 'Cứ mỗi lần ... là lại ...', 'V(thể từ điển) + たびに | Danh từ + の + たびに', 'Nhấn mạnh sự việc B luôn xảy ra lặp đi lặp lại mỗi khi A diễn ra.', '日本へ出張するたびに、新しい発見がある。', 'Mỗi lần đi công tác Nhật lại có một khám phá mới.', 'Dùng Vた thay vì Vる trước たびに.', 'Hoàn thành câu: 単語を声に出して（　）たびに、発音が自然になる。', ['読む', '読んだ', '読んで', '読み'], 0],
      ['N + をはじめ(として)', 'Tiêu biểu là N (và nhiều đối tượng khác nữa)', 'Danh từ tiêu biểu + をはじめ(として)', 'Nêu một ví dụ nổi bật nhất đại diện cho cả một nhóm danh từ cùng loại.', '桜をはじめ、日本には四季折々の美しい花がある。', 'Tiêu biểu là hoa anh đào, Nhật Bản có nhiều loài hoa đẹp theo bốn mùa.', 'Chỉ liệt kê 1 đối tượng duy nhất mà không hàm ý có nhiều ví dụ khác.', 'Chọn mẫu nêu ví dụ tiêu biểu: 寿司（　）、天ぷらやラーメンも世界で人気だ。', ['をはじめ', 'にかわって', 'をもとに', 'のわりに'], 0],
    ],
    [
      ['憶', 'ỨC', 'オク', '—', 'Ký ức, ghi nhớ', '忄 (Tâm đứng)', 16, [['記憶', 'きおく', 'Trí nhớ'], ['記憶力', 'きおくりょく', 'Khả năng ghi nhớ']], '記憶力を高めるゲームです。', 'Trò chơi rèn luyện trí nhớ.'],
      ['驚', 'KINH', 'キョウ', 'おどろ-く', 'Kinh ngạc', '馬 (Mã)', 22, [['驚く', 'おどろく', 'Ngạc nhiên'], ['驚異', 'きょうい', 'Kỳ diệu']], '進歩の速さに驚きました。', 'Ngạc nhiên trước tốc độ tiến bộ.'],
    ],
  ],
  [
    13, 'Unit 13: Kính ngữ Thực tiễn Công sở & Email Nhật Bản', 'Nắm trọn quy tắc 尊敬語 (Tôn kính), 謙譲語 (Khiêm nhường), クッション言葉 (lời đệm lịch sự) và cấu trúc email công việc.', 'Giao tiếp Công sở',
    [
      ['Minh', 'お世話になっております。先ほどお送りいただいた資料を拝見いたしました。', 'おせわになっております。さきほどおおくいただいたしりょうをはいけんいたしました。', 'Cảm ơn quý anh/chị đã luôn hỗ trợ. Tôi vừa xem qua tài liệu anh/chị gửi lúc nãy ạ.'],
      ['Tanaka', 'ご確認ありがとうございます。恐れ入りますが、明日までにご返信いただけますでしょうか。', 'ごかくにんありがとうございます。おそれいりますが、あしたまでにごへんしんいただけますでしょうか。', 'Cảm ơn bạn đã kiểm tra. Rất ngại phiền nhưng bạn có thể phản hồi trước ngày mai được không?'],
    ],
    [
      ['拝見する', 'はいけんする', 'haiken suru', 'Xem (khiêm nhường ngữ của 見る)', 'Động từ III', 'メールを拝見いたしました。', 'Tôi đã đọc email của quý vị rồi ạ.'],
      ['承知する', 'しょうちする', 'shouchi suru', 'Rõ rồi, tiếp thu (khiêm nhường)', 'Động từ III', '承知いたしました。すぐ対応します。', 'Tôi đã rõ ạ. Tôi sẽ xử lý ngay.'],
      ['恐れ入りますが', 'おそれいりますが', 'osoreirimasu ga', 'Rất xin lỗi làm phiền nhưng...', 'Lời đệm', '恐れ入りますが、お名前を伺えますか。', 'Xin phép làm phiền, tôi có thể hỏi tên quý khách không ạ?'],
      ['差し支えなければ', 'さしつかえなければ', 'sashitsukae nakereba', 'Nếu không phiền / không bất tiện', 'Lời đệm', '差し支えなければ、ご意見をお聞かせください。', 'Nếu không phiền, xin cho nghe ý kiến của quý vị.'],
      ['添付する', 'てんぷする', 'tenpu suru', 'Đính kèm (tệp tin)', 'Động từ III', '資料を添付いたしましたのでご確認ください。', 'Tôi đã đính kèm tài liệu, xin vui lòng kiểm tra.'],
      ['返信', 'へんしん', 'henshin', 'Trả lời thư / email', 'Danh từ', 'お忙しいところご返信ありがとうございます。', 'Cảm ơn quý vị đã phản hồi giữa lúc bận rộn.'],
    ],
    [
      ['お/ご + V(bỏ ます)/N + いただく / いたします', 'Cặp Tôn kính – Khiêm nhường chuẩn công sở', 'お+V(bỏ ます)+いたします (mình làm) | お+V(bỏ ます)+いただく (đối phương làm cho mình)', 'Tuyệt đối không dùng nhầm khiêm nhường ngữ cho hành động của khách hàng/cấp trên.', '詳細は担当者よりご連絡いたします。ご確認いただき感謝いたします。', 'Người phụ trách sẽ liên hệ chi tiết. Xin cảm ơn quý vị đã xác nhận.', 'Dùng nhầm 拝見されます cho hành động xem của khách hàng (phải dùng ご覧になります).', 'Chọn câu khiêm nhường đúng khi mình đã xem tài liệu khách gửi: 先ほどの資料を（　）。', ['拝見いたしました', 'ご覧になりました', 'おっしゃいました', 'いらっしゃいました'], 0],
      ['Vて + いただけますでしょうか / お〜願えますか', 'Nhờ vả siêu lịch sự trong email doanh nghiệp', 'Vて + いただけますでしょうか | ご+Danh từ Hán+いただけますでしょうか', 'Thể hiện sự tôn trọng cao độ, luôn đi kèm lời đệm như 恐れ入りますが hoặc お手数ですが.', 'お手数ですが、ご確認いただけますでしょうか。', 'Phiền quý vị kiểm tra giúp có được không ạ?', 'Dùng してくれますか trong email gửi khách hàng.', 'Điền câu nhờ vả lịch sự trong email: お手数ですが、明日までにご提出（　）。', ['いただけますでしょうか', 'くれますか', 'あげますか', 'もらいますか'], 0],
    ],
    [
      ['拝', 'BÁI', 'ハイ', 'おが-む', 'Kính cẩn (khiêm nhường)', '扌 (Thủ)', 8, [['拝見', 'はいけん', 'Kính xem'], ['拝啓', 'はいけい', 'Kính thưa']], 'ご提案書を拝見しました。', 'Tôi đã đọc bản đề xuất.'],
      ['承', 'THỪA', 'ショウ', 'うけたまわ-る', 'Tiếp nhận, vâng lệnh', '手 (Thủ)', 8, [['承知', 'しょうち', 'Đã rõ'], ['承認', 'しょうにん', 'Phê duyệt']], '上司の承認を得ました。', 'Đã nhận được phê duyệt của cấp trên.'],
    ],
  ],
  [
    14, 'Unit 14: Trình tự, Khuyến nghị & Tóm lược (~うえで・~ことになっている)', 'Diễn đạt hành động sau bước chuẩn bị kỹ lưỡng (~たうえで) và quy định tổ chức (~ことになっている).', 'Quy trình & Quy định',
    [
      ['Tanaka', '規約をよく確認したうえで、同意ボタンをクリックしてください。', 'きやくをよくかくにんしたうえで、どういぼたんをくりっくしてください。', 'Sau khi kiểm tra kỹ điều khoản, xin hãy nhấn nút đồng ý.'],
      ['Minh', 'はい、このシステムでは毎日一レッスン完了するとストリークが更新されることになっています。', 'はい、このしすてむではまいにちいちれっすんかんりょうするとすとりーくがこうしんされることになっています。', 'Vâng, theo cơ chế hệ thống này thì mỗi ngày hoàn thành 1 bài học sẽ được cập nhật Streak.'],
    ],
    [
      ['規約', 'きやく', 'kiyaku', 'Điều khoản, quy ước', 'Danh từ', '利用規約に同意して登録します。', 'Đồng ý điều khoản sử dụng để đăng ký.'],
      ['検討する', 'けんとうする', 'kentou suru', 'Xem xét, cân nhắc kỹ', 'Động từ III', '慎重に検討したうえで回答します。', 'Sẽ phản hồi sau khi cân nhắc kỹ lưỡng.'],
      ['手続き', 'てつづき', 'tetsuzuki', 'Thủ tục', 'Danh từ', 'オンラインで手続きが完了します。', 'Hoàn tất thủ tục trực tuyến.'],
      ['方針', 'ほうしん', 'houshin', 'Phương châm, đường lối', 'Danh từ', 'チームで開発方針を話し合いました。', 'Nhóm đã thảo luận phương châm phát triển.'],
      ['維持する', 'いじする', 'iji suru', 'Duy trì', 'Động từ III', '連続学習記録を維持したいです。', 'Tôi muốn duy trì chuỗi ngày học liên tiếp.'],
      ['判断', 'はんだん', 'handan', 'Quyết định, đánh giá', 'Danh từ', 'データを見たうえで判断します。', 'Quyết định sau khi đã xem xét dữ liệu.'],
    ],
    [
      ['Vた / Nの + うえで', 'Sau khi đã làm kỹ bước 1 rồi mới làm bước 2', 'V(thể た) + うえで | Danh từ hành động + の + うえで', 'Nhấn mạnh bước 1 là tiền đề cần thiết và có chủ đích trước khi thực hiện bước 2.', '両親とよく相談したうえで、留学を決断しました。', 'Sau khi bàn bạc kỹ với bố mẹ tôi mới quyết định du học.', 'Nhầm với うえに (thêm vào đó).', 'Chọn cấu trúc đúng: 十分にテストを行った（　）、本番環境に公開します。', ['うえで', 'うえに', 'うちに', 'わりに'], 0],
      ['Vる / Vない + ことになっている', 'Được quy định là / Theo lịch trình là...', 'V(thể từ điển / thể ない) + ことになっている', 'Diễn đạt nội quy, luật lệ hoặc lịch trình do tổ chức đặt ra (không phải quyết định cá nhân tức thời).', '実験室では安全メガネを着用することになっている。', 'Trong phòng thí nghiệm quy định phải đeo kính bảo hộ.', 'Nhầm với ことにしている (thói quen tự cá nhân đặt ra).', 'Điền mẫu chỉ quy định đúng: 試験会場ではスマホの電源を切る（　）。', ['ことになっている', 'ことにしている', 'わけになっている', 'はずになっている'], 0],
    ],
    [
      ['討', 'THẢO', 'トウ', 'う-つ', 'Thảo luận, xem xét', '言 (Ngôn)', 10, [['検討', 'けんとう', 'Xem xét'], ['討論', 'とうろん', 'Tranh luận']], '改善案を検討しています。', 'Đang xem xét phương án cải thiện.'],
      ['維', 'DUY', 'イ', '—', 'Duy trì, liên kết', '糸 (Mịch)', 14, [['維持', 'いじ', 'Duy trì'], ['繊維', 'せんい', 'Sợi vải']], '高い品質を維持します。', 'Duy trì chất lượng cao.'],
    ],
  ],
  [
    15, 'Unit 15: Tổng ôn N3 — Chiến thuật Đọc hiểu & Luyện đề Cầu nối', 'Tổng hợp cấu trúc trọng tâm N3 (~向け・~向き・~っぱなし・~きる) và chiến lược quản lý thời gian bài thi JLPT N3.', 'Tổng ôn & Thi JLPT N3',
    [
      ['Sensei', 'いよいよN3の総まとめですね。分からない問題を飛ばして、最後まで解ききることが大切です。', 'いよいよN3のそうまとめですね。わからないもんだいをとばして、さいごまでとききることがたいせつです。', 'Cuối cùng cũng tới bài tổng ôn N3 rồi. Điều quan trọng là bỏ qua câu bí và giải trọn vẹn tới cuối.'],
      ['Minh', 'はい！学習者向けの模擬試験を毎週解いて、時間配分を完璧にします。', 'はい！がくしゅうしゃむけのもぎしけんをまいしゅうといて、じかんはいぶんをかんぺきにします。', 'Vâng ạ! Em sẽ làm đề thi thử dành cho người học mỗi tuần để hoàn thiện phân bổ thời gian.'],
    ],
    [
      ['時間配分', 'じかんはいぶん', 'jikan haibun', 'Phân bổ thời gian', 'Danh từ', '読解では時間配分が合否を分けます。', 'Trong đọc hiểu phân bổ thời gian quyết định đỗ trượt.'],
      ['総まとめ', 'そうまとめ', 'soumatome', 'Tổng hợp toàn bộ', 'Danh từ', '試験前にN3の総まとめを行います。', 'Làm tổng ôn N3 trước kỳ thi.'],
      ['克服する', 'こくふくする', 'kokufuku suru', 'Khắc phục, vượt qua', 'Động từ III', '苦手な聴解を克服できました。', 'Đã khắc phục được điểm yếu nghe hiểu.'],
      ['達成感', 'たっせいかん', 'tasseikan', 'Cảm giác hoàn thành', 'Danh từ', '最後までやりきると達成感があります。', 'Làm trọn vẹn tới cuối sẽ có cảm giác thành tựu.'],
      ['見直す', 'みなおす', 'minaosu', 'Xem lại, rà soát lại', 'Động từ I', '余った時間で解答を見直します。', 'Dùng thời gian dư rà soát lại đáp án.'],
      ['合否', 'ごうひ', 'gouhi', 'Đỗ hay trượt', 'Danh từ', '合否の発表はオンラインで確認できます。', 'Có thể kiểm tra kết quả đỗ trượt trực tuyến.'],
    ],
    [
      ['N + 向け (dành riêng cho) vs N + 向き (phù hợp tự nhiên với)', 'Phân biệt 向け và 向き', 'Danh từ + 向け(のN) (có chủ đích thiết kế cho N) | Danh từ + 向き (hợp với tính chất của N)', '向け nhấn mạnh mục tiêu nhà sản xuất hướng tới; 向き nhấn mạnh đặc tính vốn có hợp với ai.', 'これはベトナム人学習者向けのアプリだ。この仕事は細かい作業が好きな人向きだ。', 'Đây là app thiết kế cho người Việt học. Công việc này hợp với người thích tỉ mỉ.', 'Đảo lộn hai hậu tố 向け và 向き.', 'Chọn từ đúng nghĩa "Khóa học thiết kế riêng cho người mới bắt đầu": 初心者（　）の日本語コース。', ['向け', '向き', 'だらけ', 'っぽい'], 0],
      ['V(bỏ ます) + きる / っぱなし', 'Làm xong trọn vẹn hoàn toàn / Để mặc nguyên trạng thái', 'V(bỏ ます) + きる (hết sạch, trọn vẹn) | V(bỏ ます) + っぱなし (bỏ mặc, làm liên tục)', 'きる diễn tả sự hoàn thành 100% hoặc mức độ cực đại; っぱなし mang sắc thái phê phán khi để nguyên không dọn.', '厚い参考書を一冊読みきった！エアコンをつけっぱなしで出かけた。', 'Đã đọc trọn vẹn cả cuốn sách dày! Ra ngoài mà để điều hòa bật suốt.', 'Dùng っぱなし cho trạng thái tích cực cần giữ lại.', 'Điền hậu tố đúng: 長いマラソンを最後まで走り（　）！', ['きった', 'っぱなし', 'かけた', 'ぬけた'], 0],
    ],
    [
      ['克', 'KHẮC', 'コク', '—', 'Khắc phục, vượt qua', '儿 (Nhân đi)', 7, [['克服', 'こくふく', 'Khắc phục'], ['克明', 'こくめい', 'Tỉ mỉ']], '弱点を克服して合格します。', 'Khắc phục điểm yếu để đỗ.'],
      ['達', 'ĐẠT', 'タツ', '—', 'Đạt tới, thành đạt', '辶 (Sước)', 12, [['達成', 'たっせい', 'Hoàn thành'], ['上達', 'じょうたつ', 'Tiến bộ']], '目標を達成しました。', 'Đã đạt được mục tiêu.'],
    ],
  ],
];

export const N3_UNITS: UnitSeed[] = RAW_N3_UNITS.map((u) => ({
  id: `unit-n3-${String(u[0]).padStart(2, '0')}`,
  levelId: 'lvl-n3',
  levelCode: 'N3',
  unitNumber: u[0],
  title: u[1],
  description: u[2],
  topic: u[3],
  sourceAttribution: SRC_N3,
  dialogue: u[4].map(([speaker, jp, reading, vi]) => ({ speaker, jp, reading, vi })),
  vocab: u[5].map(([kanji, hiragana, romaji, meaningVi, pos, exampleJp, exampleVi]) => ({
    kanji,
    hiragana,
    romaji,
    meaningVi,
    pos,
    exampleJp,
    exampleVi,
  })),
  grammar: u[6].map(
    ([pattern, meaningVi, structure, explanation, exampleJp, exampleVi, mistake, quizQuestion, quizOptions, quizCorrectIndex]) => ({
      pattern,
      meaningVi,
      structure,
      explanation,
      exampleJp,
      exampleVi,
      mistake,
      quizQuestion,
      quizOptions,
      quizCorrectIndex,
    })
  ),
  kanji: u[7].map(([kanji, hanViet, onyomi, kunyomi, meaningVi, radical, strokes, compounds, exampleJp, exampleVi]) => ({
    kanji,
    hanViet,
    onyomi,
    kunyomi,
    meaningVi,
    radical,
    strokes,
    compounds: compounds.map(([k, h, m]) => ({ kanji: k, hiragana: h, meaning: m })),
    exampleJp,
    exampleVi,
  })),
}));
