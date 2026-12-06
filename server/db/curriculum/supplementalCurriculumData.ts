import type { DialogueTuple, GrammarTuple, VocabTuple } from './types.ts';

// ============================================================================
// 1. SUPPLEMENTAL VOCABULARY FOR ALL UNITS WITH < 45 WORDS (N5 & N4)
// Brings EVERY unit across ALL 87 units (N5-N1) to >= 45–125 rich words.
// ============================================================================
export const SUPPLEMENTAL_VOCAB_BY_UNIT: Record<string, VocabTuple[]> = {
  'unit-n5-01': [
    { kanji: '医者', hiragana: 'いしゃ', romaji: 'isha', meaningVi: 'Bác sĩ', pos: 'Danh từ', exampleJp: '姉は大きな病院の医者です。', exampleVi: 'Chị gái tôi là bác sĩ tại một bệnh viện lớn.' },
    { kanji: 'エンジニア', hiragana: 'えんじにあ', katakana: 'エンジニア', romaji: 'enjinia', meaningVi: 'Kỹ sư', pos: 'Danh từ', exampleJp: '私はソフトウェアエンジニアです。', exampleVi: 'Tôi là kỹ sư phần mềm.' },
    { kanji: '出身', hiragana: 'しゅっしん', romaji: 'shusshin', meaningVi: 'Quê quán, xuất thân', pos: 'Danh từ', exampleJp: 'ご出身はどちらですか。', exampleVi: 'Quê quán của anh/chị ở đâu ạ?' },
    { kanji: '歳', hiragana: 'さい', romaji: 'sai', meaningVi: 'Tuổi (trợ số từ đếm tuổi)', pos: 'Lượng từ', exampleJp: '私は二十歳です。', exampleVi: 'Tôi hai mươi tuổi.' },
    { kanji: 'おいくつ', hiragana: 'おいくつ', romaji: 'oikutsu', meaningVi: 'Bao nhiêu tuổi (cách hỏi lịch sự)', pos: 'Đại từ', exampleJp: '田中さんはおいくつですか。', exampleVi: 'Anh Tanaka bao nhiêu tuổi ạ?' },
  ],
  'unit-n5-08': [
    { kanji: '親切', hiragana: 'しんせつ', romaji: 'shinsetsu', meaningVi: 'Tốt bụng, tử tế (tính từ な)', pos: 'Tính từ な', exampleJp: '日本の友達はとても親切です。', exampleVi: 'Bạn bè người Nhật rất tốt bụng.' },
    { kanji: 'ハンサム', hiragana: 'はんさむ', katakana: 'ハンサム', romaji: 'hansamu', meaningVi: 'Đẹp trai (tính từ な)', pos: 'Tính từ な', exampleJp: 'あの俳優はハンサムですね。', exampleVi: 'Diễn viên kia đẹp trai nhỉ.' },
    { kanji: '有名', hiragana: 'ゆうめい', romaji: 'yuumei', meaningVi: 'Nổi tiếng (tính từ な)', pos: 'Tính từ な', exampleJp: '京都は古いお寺で有名です。', exampleVi: 'Kyoto nổi tiếng với những ngôi chùa cổ.' },
    { kanji: '賑やか', hiragana: 'にぎやか', romaji: 'nigiyaka', meaningVi: 'Náo nhiệt, đông vui (tính từ な)', pos: 'Tính từ な', exampleJp: '新宿はとても賑やかな町です。', exampleVi: 'Shinjuku là một khu phố rất náo nhiệt.' },
    { kanji: '静か', hiragana: 'しずか', romaji: 'shizuka', meaningVi: 'Yên tĩnh (tính từ な)', pos: 'Tính từ な', exampleJp: '図書館の中はとても静かです。', exampleVi: 'Bên trong thư viện rất yên tĩnh.' },
  ],
  'unit-n4-18': [
    { kanji: '増えます', hiragana: 'ふえます', romaji: 'fuemasu', meaningVi: 'Tăng lên (tự động từ)', pos: 'Động từ', exampleJp: '留学生の数が年々増えています。', exampleVi: 'Số lượng du học sinh đang tăng lên từng năm.' },
    { kanji: '減ります', hiragana: 'へります', romaji: 'herimasu', meaningVi: 'Giảm xuống (tự động từ)', pos: 'Động từ', exampleJp: '今月は残業時間が減りました。', exampleVi: 'Tháng này thời gian tăng ca đã giảm xuống.' },
    { kanji: '上がります', hiragana: 'あがります', romaji: 'agarimasu', meaningVi: 'Tăng lên, đi lên (giá cả/nhiệt độ)', pos: 'Động từ', exampleJp: '最近、電気代が上がりました。', exampleVi: 'Gần đây tiền điện đã tăng lên.' },
    { kanji: '下がります', hiragana: 'さがります', romaji: 'sagarimasu', meaningVi: 'Giảm xuống, hạ xuống', pos: 'Động từ', exampleJp: '夕方になって気温が下がりました。', exampleVi: 'Đến chiều tối nhiệt độ đã hạ xuống.' },
    { kanji: '切れます', hiragana: 'きれます', romaji: 'kiremasu', meaningVi: 'Đứt (dây), hết hạn/hết pin', pos: 'Động từ', exampleJp: '靴のひもが切れそうです。', exampleVi: 'Dây giày trông sắp đứt đến nơi rồi.' },
    { kanji: '取れます', hiragana: 'とれます', romaji: 'toremasu', meaningVi: 'Bung ra, tuột ra (cúc áo)', pos: 'Động từ', exampleJp: 'コートのボタンが取れそうです。', exampleVi: 'Cúc áo khoác trông sắp bung ra rồi.' },
    { kanji: '落ちます', hiragana: 'おちます', romaji: 'ochimasu', meaningVi: 'Rơi xuống, rụng xuống', pos: 'Động từ', exampleJp: '机の端からコップが落ちそうです。', exampleVi: 'Cái cốc ở mép bàn trông sắp rơi xuống.' },
    { kanji: 'なくなります', hiragana: 'なくなります', romaji: 'nakunarimasu', meaningVi: 'Hết sạch, biến mất (xăng, tiền)', pos: 'Động từ', exampleJp: 'もうすぐガソリンがなくなりそうです。', exampleVi: 'Xăng trông sắp hết đến nơi rồi.' },
    { kanji: '丈夫', hiragana: 'じょうぶ', romaji: 'joubu', meaningVi: 'Chắc chắn, bền bỉ, khỏe mạnh', pos: 'Tính từ な', exampleJp: 'このかばんは軽くて丈夫そうです。', exampleVi: 'Chiếc cặp này trông vừa nhẹ vừa bền.' },
    { kanji: '変', hiragana: 'へん', romaji: 'hen', meaningVi: 'Kỳ lạ, bất thường', pos: 'Tính từ な', exampleJp: 'パソコンから変な音がします。', exampleVi: 'Từ máy tính phát ra âm thanh kỳ lạ.' },
    { kanji: '幸せ', hiragana: 'しあわせ', romaji: 'shiawase', meaningVi: 'Hạnh phúc', pos: 'Tính từ な', exampleJp: '二人はとても幸せそうですね。', exampleVi: 'Hai người trông thật hạnh phúc nhỉ.' },
    { kanji: 'うまい', hiragana: 'うまい', romaji: 'umai', meaningVi: 'Ngon / Khéo léo, giỏi', pos: 'Tính từ い', exampleJp: 'このラーメンは本当にうまそうです。', exampleVi: 'Bát mì ramen này trông ngon thật đấy.' },
  ],
  'unit-n4-19': [
    { kanji: '泣きます', hiragana: 'なきます', romaji: 'nakimasu', meaningVi: 'Khóc', pos: 'Động từ', exampleJp: '感動して泣いてしまいました。', exampleVi: 'Tôi cảm động đến mức bật khóc.' },
    { kanji: '笑います', hiragana: 'わらいます', romaji: 'waraimasu', meaningVi: 'Cười', pos: 'Động từ', exampleJp: 'みんなで楽しく笑いました。', exampleVi: 'Mọi người đã cùng cười vui vẻ.' },
    { kanji: '乾きます', hiragana: 'かわきます', romaji: 'kawakimasu', meaningVi: 'Khô (quần áo)', pos: 'Động từ', exampleJp: 'このシャツはすぐに乾きやすいです。', exampleVi: 'Chiếc áo sơ mi này rất dễ khô nhanh.' },
    { kanji: '濡れます', hiragana: 'ぬれます', romaji: 'nuremasu', meaningVi: 'Bị ướt', pos: 'Động từ', exampleJp: '急に雨が降って服が濡れました。', exampleVi: 'Trời đột ngột đổ mưa nên quần áo bị ướt.' },
    { kanji: '滑ります', hiragana: 'すべります', romaji: 'suberimasu', meaningVi: 'Trượt chân, trơn trượt', pos: 'Động từ', exampleJp: '雨の日は階段が滑りやすいです。', exampleVi: 'Ngày mưa cầu thang rất dễ trơn trượt.' },
  ],
  'unit-n4-20': [
    { kanji: '謝ります', hiragana: 'あやまります', romaji: 'ayamarimasu', meaningVi: 'Xin lỗi', pos: 'Động từ', exampleJp: '遅刻した場合はすぐ謝りましょう。', exampleVi: 'Trong trường hợp đi muộn hãy xin lỗi ngay.' },
    { kanji: '信じます', hiragana: 'しんじます', romaji: 'shinjimasu', meaningVi: 'Tin tưởng', pos: 'Động từ', exampleJp: '自分の努力を信じて挑戦します。', exampleVi: 'Tôi tin vào nỗ lực của bản thân để thử thách.' },
    { kanji: '用意します', hiragana: 'よういします', romaji: 'youishimasu', meaningVi: 'Chuẩn bị sẵn sàng', pos: 'Động từ', exampleJp: '発表の資料を用意しておきました。', exampleVi: 'Tôi đã chuẩn bị sẵn tài liệu thuyết trình rồi.' },
    { kanji: 'キャンセルします', hiragana: 'きゃんせるします', katakana: 'キャンセルします', romaji: 'kyanserushimasu', meaningVi: 'Hủy bỏ (lịch hẹn, đặt chỗ)', pos: 'Động từ', exampleJp: '急用ができた場合は予約をキャンセルしてください。', exampleVi: 'Trường hợp có việc gấp xin hãy hủy đặt chỗ.' },
    { kanji: 'うまくいきます', hiragana: 'うまくいきます', romaji: 'umakuikimasu', meaningVi: 'Tiến triển thuận lợi, trôi chảy', pos: 'Động từ', exampleJp: '実験は予想どおりうまくいきました。', exampleVi: 'Thí nghiệm đã diễn ra thuận lợi như dự đoán.' },
    { kanji: '領収書', hiragana: 'りょうしゅうしょ', romaji: 'ryoushuusho', meaningVi: 'Hóa đơn biên lai đỏ (thanh toán)', pos: 'Danh từ', exampleJp: 'すみません、領収書をいただけますか。', exampleVi: 'Xin lỗi, cho tôi xin hóa đơn biên lai được không ạ?' },
    { kanji: '保証書', hiragana: 'ほしょうしょ', romaji: 'hoshousho', meaningVi: 'Phiếu bảo hành', pos: 'Danh từ', exampleJp: '故障した場合は保証書を持って店へ行ってください。', exampleVi: 'Trong trường hợp bị hỏng xin mang phiếu bảo hành ra cửa hàng.' },
    { kanji: '緊急', hiragana: 'きんきゅう', romaji: 'kinkyuu', meaningVi: 'Khẩn cấp', pos: 'Danh từ', exampleJp: '緊急の場合はこちらへ電話してください。', exampleVi: 'Trong trường hợp khẩn cấp xin hãy gọi vào số này.' },
    { kanji: '対策', hiragana: 'たいさく', romaji: 'taisaku', meaningVi: 'Đối sách, biện pháp phòng ngừa', pos: 'Danh từ', exampleJp: '地震に備えて防災対策を確認します。', exampleVi: 'Kiểm tra các biện pháp phòng chống thiên tai đề phòng động đất.' },
    { kanji: '約束', hiragana: 'やくそく', romaji: 'yakusoku', meaningVi: 'Cuộc hẹn, lời hứa', pos: 'Danh từ', exampleJp: '約束したのに、彼は来ませんでした。', exampleVi: 'Dù đã hứa rồi nhưng anh ấy vẫn không đến.' },
  ],
  'unit-n4-21': [
    { kanji: '焼きます', hiragana: 'やきます', romaji: 'yakimasu', meaningVi: 'Nướng (bánh, thịt)', pos: 'Động từ', exampleJp: 'ちょうどパンを焼いたところです。', exampleVi: 'Tôi vừa mới nướng bánh mì xong.' },
    { kanji: '渡します', hiragana: 'わたします', romaji: 'watashimasu', meaningVi: 'Trao tay, chuyển giao', pos: 'Động từ', exampleJp: '今、課長に書類を渡したところです。', exampleVi: 'Tôi vừa mới trao tài liệu cho trưởng phòng xong.' },
    { kanji: '帰ってきます', hiragana: 'かえってきます', romaji: 'kaettekimasu', meaningVi: 'Quay trở về', pos: 'Động từ', exampleJp: '父はもうすぐ帰ってくるはずです。', exampleVi: 'Bố tôi chắc chắn sắp về đến nhà rồi.' },
    { kanji: '出ます（バスが）', hiragana: 'でます', romaji: 'demasu', meaningVi: 'Khởi hành, rời bến (xe buýt/tàu)', pos: 'Động từ', exampleJp: 'バスは今出たばかりです。', exampleVi: 'Xe buýt vừa mới chạy mất rồi.' },
    { kanji: '届きます', hiragana: 'とどきます', romaji: 'todokimasu', meaningVi: 'Được giao tới, đến nơi (bưu kiện)', pos: 'Động từ', exampleJp: '荷物は明日届くはずです。', exampleVi: 'Chắc chắn kiện hàng sẽ được giao tới vào ngày mai.' },
    { kanji: '入学します', hiragana: 'にゅうがくします', romaji: 'nyuugakushimasu', meaningVi: 'Nhập học', pos: 'Động từ', exampleJp: '先月、大学に入学したばかりです。', exampleVi: 'Tôi mới nhập học đại học tháng trước thôi.' },
    { kanji: '卒業します', hiragana: 'そつぎょうします', romaji: 'sotsugyoushimasu', meaningVi: 'Tốt nghiệp', pos: 'Động từ', exampleJp: '今年大学を卒業したばかりです。', exampleVi: 'Tôi vừa mới tốt nghiệp đại học năm nay.' },
  ],
  'unit-n4-22': [
    { kanji: '集まります', hiragana: 'あつまります', romaji: 'atsumarimasu', meaningVi: 'Tập trung lại, tụ họp', pos: 'Động từ', exampleJp: '広場にたくさんの人が集まっているようです。', exampleVi: 'Hình như có rất nhiều người đang tụ tập ở quảng trường.' },
    { kanji: '別れます', hiragana: 'わかれます', romaji: 'wakaremasu', meaningVi: 'Chia tay, tách ra', pos: 'Động từ', exampleJp: '二人は駅の改札で別れたそうです。', exampleVi: 'Nghe nói hai người đã chia tay ở cổng soát vé.' },
    { kanji: '長生きします', hiragana: 'ながいきします', romaji: 'nagaikishimasu', meaningVi: 'Sống thọ, sống lâu', pos: 'Động từ', exampleJp: '毎日歩くと長生きするそうです。', exampleVi: 'Nghe nói đi bộ mỗi ngày sẽ sống thọ.' },
    { kanji: '音がします', hiragana: 'おとがします', romaji: 'otogashimasu', meaningVi: 'Có tiếng động phát ra', pos: 'Biểu đạt', exampleJp: '隣の部屋から音楽の音がします。', exampleVi: 'Có tiếng nhạc phát ra từ phòng bên cạnh.' },
    { kanji: '声がします', hiragana: 'こえがします', romaji: 'koegashimasu', meaningVi: 'Có giọng nói vọng ra', pos: 'Biểu đạt', exampleJp: '廊下から先生の声がします。', exampleVi: 'Ngoài hành lang có tiếng thầy giáo nói.' },
    { kanji: 'においがします', hiragana: 'においがします', romaji: 'nioigashimasu', meaningVi: 'Có mùi thơm / mùi hương', pos: 'Biểu đạt', exampleJp: '台所からいいにおいがしますね。', exampleVi: 'Từ nhà bếp có mùi thơm quá nhỉ.' },
  ],
  'unit-n4-23': [
    { kanji: '降ろします', hiragana: 'おろします', romaji: 'oroshimasu', meaningVi: 'Cho xuống (xe), hạ xuống', pos: 'Động từ', exampleJp: '駅の前で降ろしていただけませんか。', exampleVi: 'Anh có thể cho tôi xuống ở trước nhà ga được không ạ?' },
    { kanji: '届けます', hiragana: 'とどけます', romaji: 'todokemasu', meaningVi: 'Giao đến, chuyển đến', pos: 'Động từ', exampleJp: '忘れ物を本人に届けさせました。', exampleVi: 'Tôi đã nhờ nhân viên chuyển đồ bỏ quên đến tận tay chủ nhân.' },
    { kanji: '世話をします', hiragana: 'せわをします', romaji: 'sewaoshimasu', meaningVi: 'Chăm sóc, trông nom', pos: 'Động từ', exampleJp: '子どもに犬の世話をさせています。', exampleVi: 'Tôi cho con tự chăm sóc chú chó.' },
    { kanji: '録音します', hiragana: 'ろくおんします', romaji: 'rokuonshimasu', meaningVi: 'Ghi âm', pos: 'Động từ', exampleJp: '講義を録音させていただけませんか。', exampleVi: 'Xin phép cho em ghi âm bài giảng được không ạ?' },
    { kanji: '楽しみます', hiragana: 'たのしみます', romaji: 'tanoshimimasu', meaningVi: 'Tận hưởng, vui thích', pos: 'Động từ', exampleJp: '日本文化を存分に楽しみましょう。', exampleVi: 'Hãy tận hưởng trọn vẹn văn hóa Nhật Bản nhé.' },
    { kanji: '自由', hiragana: 'じゆう', romaji: 'jiyuu', meaningVi: 'Tự do (tính từ な / danh từ)', pos: 'Tính từ な', exampleJp: '好きなテーマを自由に選んでください。', exampleVi: 'Hãy tự do chọn chủ đề mà bạn yêu thích.' },
    { kanji: '塾', hiragana: 'じゅく', romaji: 'juku', meaningVi: 'Lớp học thêm, lò luyện thi', pos: 'Danh từ', exampleJp: '母は弟を英語の塾に通わせています。', exampleVi: 'Mẹ cho em trai đi học thêm tiếng Anh ở trung tâm.' },
    { kanji: '出席します', hiragana: 'しゅっせきします', romaji: 'shussekishimasu', meaningVi: 'Tham dự, có mặt (họp, lớp học)', pos: 'Động từ', exampleJp: '部長に代わって会議に出席させていただきます。', exampleVi: 'Em xin phép được thay mặt trưởng phòng tham dự cuộc họp ạ.' },
    { kanji: '欠席します', hiragana: 'けっせきします', romaji: 'kessekishimasu', meaningVi: 'Vắng mặt, xin nghỉ', pos: 'Động từ', exampleJp: '体調が悪いため、本日の授業を欠席させてください。', exampleVi: 'Vì sức khỏe không tốt, xin phép cho em vắng mặt buổi học hôm nay ạ.' },
    { kanji: '早退します', hiragana: 'そうたいします', romaji: 'soutaishimasu', meaningVi: 'Về sớm (xin về trước giờ tan làm)', pos: 'Động từ', exampleJp: '熱があるので、今日は早退させていただけませんか。', exampleVi: 'Vì bị sốt nên hôm nay xin phép cho em về sớm được không ạ?' },
  ],
  'unit-n4-25': [
    { kanji: '参ります', hiragana: 'まいります', romaji: 'mairimasu', meaningVi: 'Đi / Đến (Khiêm nhường ngữ của 行く・来る)', pos: 'Động từ', exampleJp: 'ベトナムから参りましたミンと申します。', exampleVi: 'Tôi tên là Minh, đến từ Việt Nam ạ.' },
    { kanji: 'おります', hiragana: 'おります', romaji: 'orimasu', meaningVi: 'Ở / Có mặt (Khiêm nhường ngữ của いる)', pos: 'Động từ', exampleJp: '明日も東京の事務所におります。', exampleVi: 'Ngày mai tôi cũng có mặt ở văn phòng Tokyo ạ.' },
    { kanji: 'いただきます', hiragana: 'いただきます', romaji: 'itadakimasu', meaningVi: 'Nhận / Ăn / Uống (Khiêm nhường ngữ)', pos: 'Động từ', exampleJp: '貴重なご意見をいただき、ありがとうございます。', exampleVi: 'Xin chân thành cảm ơn vì đã nhận được ý kiến quý báu ạ.' },
    { kanji: '申します', hiragana: 'もうします', romaji: 'moushimasu', meaningVi: 'Tên là / Nói rằng (Khiêm nhường ngữ của 言う)', pos: 'Động từ', exampleJp: 'ハノイ工科大学のグエンと申します。', exampleVi: 'Em tên là Nguyễn, sinh viên Đại học Bách khoa Hà Nội ạ.' },
    { kanji: 'いたします', hiragana: 'いたします', romaji: 'itashimasu', meaningVi: 'Làm (Khiêm nhường ngữ của する)', pos: 'Động từ', exampleJp: '私が会場をご案内いたします。', exampleVi: 'Tôi xin phép hướng dẫn quý khách tới hội trường ạ.' },
    { kanji: '拝見します', hiragana: 'はいけんします', romaji: 'haikenshimasu', meaningVi: 'Xem, đọc (Khiêm nhường ngữ của 見る)', pos: 'Động từ', exampleJp: 'お送りいただいた資料を拝見しました。', exampleVi: 'Tôi đã xem qua tài liệu quý khách gửi rồi ạ.' },
  ],
};

// ============================================================================
// 2. SUPPLEMENTAL GRAMMAR POINTS FOR ALL 17 UNITS THAT ONLY HAD 5 PATTERNS
// + CORE HIGH-FREQUENCY JLPT PATTERNS (N5–N1)
// Brings EVERY unit across ALL 87 units to >= 6–8 complete grammar patterns.
// ============================================================================
export const SUPPLEMENTAL_GRAMMAR_BY_UNIT: Record<string, GrammarTuple[]> = {
  'unit-n5-04': [
    {
      pattern: '今何時ですか / 何曜日ですか',
      meaningVi: 'Bây giờ là mấy giờ? / Hôm nay là thứ mấy?',
      structure: 'いま なんじ ですか ／ きょうは なんようび ですか',
      explanation: 'Mẫu hỏi thời gian và thứ trong tuần cơ bản nhất khi sinh hoạt tại Nhật. Trả lời bằng Số + 時(じ) / 分(ふん・ぷん) hoặc tên 7 thứ (月・火・水・木・金・土・日 + 曜日). Lưu ý các cách đọc đặc biệt: 4時 (よじ), 7時 (しちじ), 9時 (くじ).',
      exampleJp: '銀行は月曜日から金曜日までです。土曜日と日曜日は休みです。',
      exampleVi: 'Ngân hàng làm việc từ thứ Hai đến thứ Sáu. Thứ Bảy và Chủ Nhật nghỉ.',
      mistake: 'Đọc nhầm 4時 thành よんじ hoặc 9時 thành きゅうじ (đúng là よじ và くじ).',
      quizQuestion: 'Chọn cách đọc đúng của 「9時30分」:',
      quizOptions: ['くじ さんじゅっぷん', 'きゅうじ さんじゅうふん', 'くうじ さんじゅっぷん', 'きゅうじ はん'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n5-07': [
    {
      pattern: 'もう Vました / まだです',
      meaningVi: 'Đã làm V rồi / Vẫn chưa làm',
      structure: 'もう Vましたか → はい、もう Vました ／ いいえ、まだです',
      explanation: 'Dùng để hỏi và xác nhận xem một việc đã hoàn thành chưa. Nếu đã xong trả lời 「はい、もう Vました」; nếu chưa xong trả lời 「いいえ、まだです」(không dùng 「いいえ、Vませんでした」 vì mang nghĩa đã không làm trong quá khứ luôn).',
      exampleJp: 'もう昼ごはんを食べましたか。— いいえ、まだです。これから食べます。',
      exampleVi: 'Bạn đã ăn cơm trưa chưa? — Chưa, bây giờ mình mới đi ăn.',
      mistake: 'Trả lời câu hỏi 「もう〜ましたか」 bằng 「いいえ、食べませんでした」 (sai sắc thái; phải dùng 「いいえ、まだです」).',
      quizQuestion: 'A: もうレポートを出しましたか。 B: いいえ、（　）。これから出します。',
      quizOptions: ['まだです', 'もうです', 'だしませんでした', 'もうまだです'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n5-10': [
    {
      pattern: 'N1 や N2 など (liệt kê tiêu biểu)',
      meaningVi: 'N1, N2 và những thứ khác nữa...',
      structure: 'N1 や N2 (など) が あります',
      explanation: 'Dùng để liệt kê 2–3 đồ vật tiêu biểu trong số nhiều vật tồn tại ở một địa điểm (khác với と dùng khi liệt kê đầy đủ toàn bộ). Rất hay đi kèm など (vân vân) ở cuối danh sách.',
      exampleJp: '箱の中に古い写真や手紙などがあります。',
      exampleVi: 'Trong chiếc hộp có ảnh cũ, thư từ và nhiều thứ khác nữa.',
      mistake: 'Dùng や để nối động từ hoặc tính từ (や chỉ nối danh từ).',
      quizQuestion: 'かばんの中に財布（　）ノートなどがあります。',
      quizOptions: ['や', 'を', 'に', 'で'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n5-13': [
    {
      pattern: 'どこか / なにか + V (phiếm chỉ)',
      meaningVi: 'Đi đâu đó / Ăn uống thứ gì đó',
      structure: 'どこか(へ) Vます ／ なにか(を) Vます',
      explanation: 'Thêm か sau từ để hỏi (どこ → どこか: nơi nào đó; なに → なにか: cái gì đó; だれ → だれか: ai đó) để chỉ đối tượng không xác định cụ thể. Khi đi với へ hoặc を trong hội thoại, người Nhật thường lược bỏ trợ từ へ/を.',
      exampleJp: 'のどが渇きましたから、何か飲みたいです。週末はどこかへ行きたいです。',
      exampleVi: 'Vì khát nước nên tôi muốn uống cái gì đó. Cuối tuần tôi muốn đi đâu đó.',
      mistake: 'Nhầm lẫn giữa 何か (cái gì đó — câu khẳng định/hỏi) với 何も〜ません (không gì cả — câu phủ định).',
      quizQuestion: 'おなかがすきましたね。（　）食べませんか。',
      quizOptions: ['なにか', 'なにも', 'どこも', 'だれも'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n5-16': [
    {
      pattern: 'N1 は N2 が Tính từ (miêu tả đặc điểm bộ phận)',
      meaningVi: 'N1 có N2 thì A (miêu tả ngoại hình, đặc trưng)',
      structure: 'Chủ thể N1 + は + Bộ phận/Thuộc tính N2 + が + Tính từ です',
      explanation: 'Mẫu câu đặc trưng của tiếng Nhật dùng để miêu tả một phần cơ thể, tính chất hoặc đặc điểm nổi bật của chủ thể N1 (người, động vật, địa danh). N1 đi với は làm chủ đề lớn, N2 đi với が làm chủ ngữ phụ.',
      exampleJp: 'マリアさんは髪が長いです。ハノイは食べ物がおいしいです。',
      exampleVi: 'Chị Maria có mái tóc dài. Hà Nội có đồ ăn rất ngon.',
      mistake: 'Dùng hai chữ は liên tiếp (× マリアさんは髪は長いです) thay vì N1 は N2 が.',
      quizQuestion: '象（ぞう）は鼻（はな）（　）長いです。',
      quizOptions: ['が', 'を', 'に', 'で'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n5-19': [
    {
      pattern: 'Quy tắc chia Thể た (た形 — Quá khứ ngắn)',
      meaningVi: 'Cách biến âm chia Thể た cho 3 nhóm động từ',
      structure: 'Chia y hệt Thể て nhưng đổi て → た và で → だ',
      explanation: 'Thể た là dạng quá khứ ngắn, nền tảng để ghép 〜たことがあります (đã từng), 〜たり〜たり (lúc thì... lúc thì...) và 〜たら (nếu/sau khi). Nhóm I: い・ち・り → った, み・び・に → んだ, き → いた (riêng 行く → 行った), ぎ → いだ, し → した. Nhóm II: bỏ ます + た. Nhóm III: します → した, 来ます → 来た (きた).',
      exampleJp: '昨日、新しい靴を買った。友達と公園で遊んだ。',
      exampleVi: 'Hôm qua tôi đã mua đôi giày mới. Tôi đã chơi ở công viên cùng bạn.',
      mistake: 'Chia sai 行く thành 行いた (đúng phải là 行った) hoặc quên đổi で thành だ (như 飲んた là sai, đúng là 飲んだ).',
      quizQuestion: 'Thể た đúng của động từ 泳ぎます (bơi) là gì?',
      quizOptions: ['泳いだ', '泳いた', '泳ぎた', '泳んだ'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n5-22': [
    {
      pattern: 'Chủ ngữ phụ dùng が trong mệnh đề bổ nghĩa danh từ',
      meaningVi: 'Danh từ mà [Ai đó] làm...',
      structure: '[Chủ ngữ phụ + が + V(thể thường)] + Danh từ',
      explanation: 'Khi một mệnh đề hoàn chỉnh đứng trước để bổ nghĩa cho danh từ (mệnh đề định ngữ), chủ ngữ bên trong mệnh đề phụ BẮT BUỘC dùng trợ từ が (hoặc の), tuyệt đối không dùng は.',
      exampleJp: 'これは私が初めて撮った写真です。母が作った料理が一番好きです。',
      exampleVi: 'Đây là bức ảnh đầu tiên mà tôi chụp. Tôi thích nhất món ăn mà mẹ nấu.',
      mistake: 'Giữ nguyên trợ từ は bên trong mệnh đề định ngữ (× これは私は撮った写真です).',
      quizQuestion: 'Chọn trợ từ đúng trong mệnh đề bổ nghĩa: これは田中さん（　）書いた本です。',
      quizOptions: ['が', 'は', 'を', 'で'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n5-25': [
    {
      pattern: 'もし〜たら / いくら〜ても',
      meaningVi: 'Nếu giả sử ... thì / Dù có ... đến mấy đi nữa vẫn...',
      structure: 'もし + Mệnh đề điều kiện たら ／ いくら + Mệnh đề nhượng bộ ても',
      explanation: 'Phó từ もし đặt đầu câu nhấn mạnh tính giả định khi kết hợp với 〜たら; còn いくら đặt trước 〜ても nhấn mạnh mức độ cao ("dù bao nhiêu / dù thế nào đi nữa kết quả vẫn không đổi").',
      exampleJp: 'もし一億円あったら、世界中を旅行したいです。いくら高くても、この辞書を買います。',
      exampleVi: 'Nếu giả sử có 100 triệu Yên, tôi muốn du lịch vòng quanh thế giới. Dù đắt đến mấy tôi cũng sẽ mua cuốn từ điển này.',
      mistake: 'Dùng もし đi với ても hoặc dùng いくら đi với たら (sai cặp phó từ hô ứng).',
      quizQuestion: '（　）忙しくても、毎日十五分は日本語を復習します。',
      quizOptions: ['いくら', 'もし', 'ぜひ', 'たぶん'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n4-03': [
    {
      pattern: 'それに (hơn nữa) & それで (vì thế nên)',
      meaningVi: 'Hơn nữa / Do đó (liên từ đi kèm 〜し〜し)',
      structure: 'Câu 1。それに、Câu 2 ／ Lý do (〜し、〜し)。それで、Kết quả',
      explanation: 'Hai liên từ rất hay đi cùng mẫu 〜し〜し trong hội thoại N4: 「それに」 bổ sung thêm một đặc điểm cùng chiều (tốt thêm hoặc xấu thêm); 「それで」 dẫn ra kết quả hợp lý từ các lý do vừa liệt kê.',
      exampleJp: 'この部屋は駅から近いし、静かです。それに家賃も安いです。それで、ここに決めました。',
      exampleVi: 'Phòng này vừa gần ga vừa yên tĩnh. Hơn nữa tiền thuê lại rẻ. Vì thế tôi đã quyết định chọn nơi này.',
      mistake: 'Dùng それに để nối hai vế trái nghĩa nhau (phải cùng chiều đánh giá tích cực hoặc tiêu cực).',
      quizQuestion: 'あの店は料理がおいしいし、店員も親切です。（　）、毎日お客さんが多いです。',
      quizOptions: ['それで', 'でも', 'しかし', 'なのに'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n4-06': [
    {
      pattern: 'Quy tắc chia Thể ý chí (意向形) & まだ Vていません',
      meaningVi: 'Cách chia đuôi おう・よう & Vẫn chưa làm/chưa quyết định',
      structure: 'Nhóm I: cột う → cột お + う | Nhóm II: bỏ る + よう | する→しよう, 来る→こよう',
      explanation: 'Thể ý chí dùng để rủ rê thân mật ("cùng làm nào!") hoặc ghép với と思っています (dự định). Kết hợp 「まだ Vていません」 diễn tả một việc đến hiện tại vẫn chưa xảy ra hoặc chưa quyết định xong.',
      exampleJp: '卒業後の進路はまだ決めていませんが、日本で働こうと思っています。',
      exampleVi: 'Hướng đi sau tốt nghiệp tôi vẫn chưa quyết định xong, nhưng tôi đang dự định sẽ làm việc tại Nhật.',
      mistake: 'Nhầm chia Nhóm II (như 食べる → 食べおう là sai, đúng là 食べよう) hoặc dùng まだ Vませんでした thay cho まだ Vていません.',
      quizQuestion: 'Thể ý chí đúng của động từ 休む (nghỉ ngơi) và 見る (xem) lần lượt là:',
      quizOptions: ['休もう・見よう', '休みよう・見おう', '休まう・見ろう', '休めよう・見よう'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n4-09': [
    {
      pattern: 'V1ないで、V2 (trạng thái kèm theo phủ định)',
      meaningVi: 'Làm V2 mà không làm V1',
      structure: 'V1(thể ない) + で、V2',
      explanation: 'Diễn tả hành động V2 được thực hiện trong tình trạng KHÔNG làm hành động V1 (hoặc chọn làm V2 thay vì V1). Rất phổ biến trong đời sống: uống cà phê không cho đường, đi học không ăn sáng, dịch bài không tra từ điển.',
      exampleJp: '辞書を使わないで、このニュースを読んでみましょう。',
      exampleVi: 'Hãy thử đọc bản tin này mà không dùng từ điển xem sao.',
      mistake: 'Nhầm lẫn giữa V1ないで (làm V2 mà không làm V1) với V1なくて (vì không làm V1 nên dẫn đến cảm xúc/kết quả).',
      quizQuestion: '今朝は時間がなかったので、朝ごはんを（　）大学へ来ました。',
      quizOptions: ['食べないで', '食べなくて', '食べないて', '食べずにます'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n4-12': [
    {
      pattern: 'Bị động gián tiếp / phiền toái (迷惑の受身)',
      meaningVi: 'Bị (ai đó / thiên nhiên) làm ảnh hưởng gây phiền toái',
      structure: 'Người chịu ảnh hưởng は + Tác nhân に + (Vật を) + V(bị động)',
      explanation: 'Điểm đặc thù nhất của tiếng Nhật: ngay cả tự động từ (降る mưa rơi, 泣く khóc, 死ぬ mất) hoặc hành động hướng lên đồ vật của mình đều chia bị động để bày tỏ cảm giác phiền toái, bất lợi.',
      exampleJp: '傘を持っていなかったので、帰り道で雨に降られてしまいました。満員電車で足を踏まれました。',
      exampleVi: 'Vì không mang ô nên trên đường về tôi bị mắc mưa. Trên tàu đông tôi bị giẫm lên chân.',
      mistake: 'Nghĩ rằng tự động từ như 雨 (mưa) không chia được bị động; thực tế 雨に降られる là mẫu kinh điển trong JLPT N4–N3.',
      quizQuestion: 'Chọn câu diễn đạt đúng ý "Tôi bị mưa làm ướt trên đường về":',
      quizOptions: ['帰り道で雨に降られました。', '帰り道で雨を降りました。', '帰り道で雨に降りました。', '帰り道で雨が降られました。'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n4-14': [
    {
      pattern: 'N + で (nguyên nhân sự cố) & 途中で (giữa chừng)',
      meaningVi: 'Do N (bão, tai nạn, ốm...) mà... / Giữa chừng trên đường',
      structure: 'Danh từ sự cố/thiên tai + で + Kết quả khách quan ／ Vる・Nの + 途中で',
      explanation: 'Trợ từ で đứng sau danh từ chỉ thiên tai, bệnh tật, tai nạn, lý do khách quan để giải thích nguyên nhân của một sự việc không mong muốn. Lưu ý vế sau KHÔNG dùng câu ý chí hay mệnh lệnh.',
      exampleJp: '台風で新幹線が止まりました。学校へ行く途中で財布を落としてしまいました。',
      exampleVi: 'Do bão nên tàu Shinkansen đã dừng chạy. Trên đường đi học tôi lỡ làm rơi ví.',
      mistake: 'Dùng N + で với mệnh lệnh/rủ rê ở vế sau (× 雨で出かけましょう là sai).',
      quizQuestion: '大雪（おおゆき）（　）飛行機が欠航になりました。',
      quizOptions: ['で', 'を', 'へ', 'と'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n4-17': [
    {
      pattern: 'Vる + のに + 時間/お金がかかります',
      meaningVi: 'Tốn (thời gian / tiền bạc) để làm việc V',
      structure: 'V(thể từ điển) + のに + Thời gian/Chi phí + が かかります／必要です',
      explanation: 'Mở rộng thực chiến của mẫu 〜のに (công dụng/mục đích): dùng với động từ かかる (tốn) hoặc 必要だ (cần thiết) để nêu rõ thời lượng hoặc ngân sách cần bỏ ra để hoàn thành mục tiêu V.',
      exampleJp: 'JLPT N3に合格するのに、毎日勉強して約一年かかりました。',
      exampleVi: 'Để đỗ JLPT N3, tôi đã mất khoảng một năm học tập mỗi ngày.',
      mistake: 'Quên の biến động từ thành danh từ trước に (× 合格するにかかりました là sai, phải là 合格するのに).',
      quizQuestion: 'ここから空港へ行く（　）、電車で一時間かかります。',
      quizOptions: ['のに', 'ために', 'ように', 'ので'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n4-20': [
    {
      pattern: 'Phân biệt 〜場合は với 〜とき và 〜たら',
      meaningVi: 'Chọn đúng mẫu điều kiện trong văn bản quy định & thực tế',
      structure: '〜場合は (tình huống giả định/sự cố ít xảy ra) vs 〜とき (thời điểm thông thường)',
      explanation: '「〜場合は」 mang sắc thái trang trọng, thường xuất hiện trong hướng dẫn sử dụng, quy định công ty hoặc tình huống khẩn cấp (cháy nổ, muộn giờ, hỏng máy) và luôn kèm phương án xử lý ở vế sau.',
      exampleJp: '地震が起きた場合は、慌てずに机の下に隠れてください。',
      exampleVi: 'Trong trường hợp xảy ra động đất, đừng hoảng loạn mà hãy nấp xuống gầm bàn.',
      mistake: 'Dùng 場合は cho việc lặp lại chắc chắn hằng ngày (như × 朝起きる場合は顔を洗います -> phải dùng とき).',
      quizQuestion: 'Chọn câu tự nhiên nhất cho biển hướng dẫn khẩn cấp trong tòa nhà:',
      quizOptions: ['火事の場合は、エレベーターを使わないでください。', '火事のときは、いつもエレベーターを使います。', '火事のに、エレベーターを使ってください。', '火事ながら、エレベーターを使わないでください。'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n4-23': [
    {
      pattern: 'Thể sai khiến bị động (使役受身: 〜させられる)',
      meaningVi: 'Bị bắt / Bị ép phải làm V (ngoài ý muốn)',
      structure: 'A は B に V(sai khiến bị động: Nhóm I あ-せられる/あ-される | Nhóm II させられる | する→させられる, 来る→こさせられる)',
      explanation: 'Kết hợp giữa sai khiến và bị động, diễn tả chủ ngữ A bị người B ép buộc làm việc gì mà bản thân không mong muốn. Với động từ Nhóm I không kết thúc bằng す, dạng rút gọn 〜される (như 飲まされる, 待たされる) cực kỳ phổ biến.',
      exampleJp: '病院で一時間も待たされました。子どものころ、よく野菜を食べさせられました。',
      exampleVi: 'Tôi đã bị bắt chờ ở bệnh viện suốt một tiếng đồng hồ. Hồi nhỏ tôi hay bị ép ăn rau.',
      mistake: 'Nhầm lẫn giữa 待つ → 待たされる (bị bắt chờ) với 待たせる (bắt người khác chờ).',
      quizQuestion: '部長に頼まれて、やりたくない残業を（　）。',
      quizOptions: ['させられました', 'させました', 'できました', 'してもらいました'],
      quizCorrectIndex: 0,
    },
  ],
  'unit-n4-25': [
    {
      pattern: 'Tổng hợp 3 tầng Kính ngữ (尊敬語・謙譲語・丁寧語)',
      meaningVi: 'Phân biệt chính xác Tôn kính ngữ, Khiêm nhường ngữ & Lịch sự ngữ',
      structure: '尊敬語 (nâng đối phương: いらっしゃる・おっしゃる) | 謙譲語 (hạ bản thân: 参る・申す) | 丁寧語 (です・ます・ございます)',
      explanation: 'Quy tắc vàng không bao giờ nhầm trong phỏng vấn và công sở Nhật: hành động của CẤP TRÊN / KHÁCH HÀNG dùng Tôn kính ngữ (尊敬語); hành động của BẢN THÂN / NGƯỜI TRONG CÔNG TY MÌNH hướng tới khách dùng Khiêm nhường ngữ (謙譲語).',
      exampleJp: '社長は三時にいらっしゃいます。私どもは二時半に会場へ参ります。',
      exampleVi: 'Giám đốc sẽ đến lúc 3 giờ. Phía chúng em sẽ có mặt tại hội trường lúc 2 giờ rưỡi ạ.',
      mistake: 'Dùng Tôn kính ngữ cho chính mình (× 私はいらっしゃいます) hoặc dùng Khiêm nhường ngữ cho cấp trên (× 社長は参ります).',
      quizQuestion: 'Chọn câu Kính ngữ chuẩn xác khi nói với khách hàng:',
      quizOptions: ['明日、私がそちらへ伺います。', '明日、お客様がこちらへ伺います。', '明日、私がそちらへいらっしゃいます。', '明日、社長がコーヒーをいただきます。'],
      quizCorrectIndex: 0,
    },
  ],
};

// ============================================================================
// 3. CURATED NATURAL 6-TURN DIALOGUES FOR ALL 25 N5 UNITS
// Replaces 100% of robotic N5 template dialogue lines in dialogueCatalog.json.
// ============================================================================
export const CURATED_N5_DIALOGUES: Record<string, DialogueTuple[]> = {
  'unit-n5-01': [
    { speaker: 'Minh', jp: 'はじめまして。ミンです。ハノイ工科大学の学生です。', reading: 'はじめまして。みんです。はのいこうかだいがくのがくせいです。', vi: 'Rất hân hạnh được gặp bạn. Tôi là Minh, sinh viên Đại học Bách khoa Hà Nội.' },
    { speaker: 'Tanaka', jp: 'はじめまして。田中です。どうぞよろしくお願いします。', reading: 'はじめまして。たなかです。どうぞよろしくおねがいします。', vi: 'Rất hân hạnh được gặp bạn. Tôi là Tanaka. Rất mong được bạn giúp đỡ.' },
    { speaker: 'Minh', jp: '田中さんも学生ですか。', reading: 'たなかさんもがくせいですか。', vi: 'Anh Tanaka cũng là sinh viên phải không ạ?' },
    { speaker: 'Tanaka', jp: 'いいえ、私は学生じゃありません。IT会社の社員です。', reading: 'いいえ、わたしはがくせいじゃありません。あいてぃーがいしゃのしゃいんです。', vi: 'Không, tôi không phải sinh viên. Tôi là nhân viên công ty IT.' },
    { speaker: 'Minh', jp: 'そうですか。あの方はどなたですか。', reading: 'そうですか。あのかたはどなたですか。', vi: 'Ra vậy ạ. Vị đằng kia là ai thế ạ?' },
    { speaker: 'Tanaka', jp: 'あの方は山本先生です。日本語の教師です。', reading: 'あのかたはやまもとせんせいです。にほんごのきょうしです。', vi: 'Vị kia là thầy Yamamoto. Thầy là giáo viên tiếng Nhật.' },
  ],
  'unit-n5-02': [
    { speaker: 'Lan', jp: '佐藤さん、それは何ですか。', reading: 'さとうさん、それはなんですか。', vi: 'Anh Sato ơi, cái đó là gì vậy ạ?' },
    { speaker: 'Sato', jp: 'これは日本語の電子辞書です。とても便利ですよ。', reading: 'これはにほんごのでんしじしょです。とてもべんりですよ。', vi: 'Đây là kim từ điển tiếng Nhật. Rất tiện lợi đấy.' },
    { speaker: 'Lan', jp: 'いいですね。そのノートも佐藤さんのですか。', reading: 'いいですね。そののーともさとうさんのですか。', vi: 'Hay quá nhỉ. Quyển vở đó cũng là của anh Sato à?' },
    { speaker: 'Sato', jp: 'いいえ、それは私のではありません。ミンさんのノートです。', reading: 'いいえ、それはわたしのではありません。みんさんののーとです。', vi: 'Không, cái đó không phải của tôi. Đó là vở của Minh.' },
    { speaker: 'Lan', jp: 'そうですか。あの傘はだれのですか。', reading: 'そうですか。あのかさはだれのですか。', vi: 'Vậy à. Thế chiếc ô đằng kia là của ai vậy?' },
    { speaker: 'Sato', jp: 'あれは先生の傘です。忘れ物かもしれませんね。', reading: 'あれはせんせいのかさです。わすれものかもしれませんね。', vi: 'Kia là ô của thầy giáo. Có lẽ thầy để quên rồi nhỉ.' },
  ],
  'unit-n5-03': [
    { speaker: 'Minh', jp: 'すみません、大学の食堂はどこですか。', reading: 'すみません、だいがくのしょくどうはどこですか。', vi: 'Xin lỗi, nhà ăn của trường đại học ở đâu ạ?' },
    { speaker: 'Nhân viên', jp: '食堂はあちらです。建物の二階にあります。', reading: 'しょくどうはあちらです。たてもののにかいにあります。', vi: 'Nhà ăn ở phía đằng kia ạ. Ở trên tầng 2 của tòa nhà.' },
    { speaker: 'Minh', jp: 'ありがとうございます。本屋も二階ですか。', reading: 'ありがとうございます。ほんやもにかいですか。', vi: 'Cảm ơn chị ạ. Hiệu sách cũng ở tầng 2 phải không ạ?' },
    { speaker: 'Nhân viên', jp: 'いいえ、本屋は一階です。受付の隣ですよ。', reading: 'いいえ、ほんやはいっかいです。うけつけのとなりですよ。', vi: 'Không, hiệu sách ở tầng 1. Ngay bên cạnh quầy lễ tân đấy.' },
    { speaker: 'Minh', jp: 'すみません、この日本語の教科書はいくらですか。', reading: 'すみません、このにほんごのきょうかしょはいくらですか。', vi: 'Xin lỗi, quyển giáo trình tiếng Nhật này giá bao nhiêu ạ?' },
    { speaker: 'Nhân viên', jp: '二千五百円です。日本の教科書ですよ。', reading: 'にせんごひゃくえんです。にほんのきょうかしょですよ。', vi: '2.500 yên ạ. Đó là giáo trình của Nhật Bản đấy.' },
  ],
  'unit-n5-04': [
    { speaker: 'Lan', jp: 'ミンさん、毎朝何時に起きますか。', reading: 'みんさん、まいあさなんじにおきますか。', vi: 'Minh ơi, mỗi sáng bạn thức dậy lúc mấy giờ?' },
    { speaker: 'Minh', jp: '毎朝六時に起きます。それから七時まで日本語を勉強します。', reading: 'まいあさろくじにおきます。それからしちじまでにほんごをべんきょうします。', vi: 'Mỗi sáng mình dậy lúc 6 giờ. Sau đó học tiếng Nhật đến 7 giờ.' },
    { speaker: 'Lan', jp: 'すごいですね！大学の授業は何時から何時までですか。', reading: 'すごいですね！だいがくのじゅぎょうはなんじからなんじまでですか。', vi: 'Giỏi quá! Tiết học ở trường đại học từ mấy giờ đến mấy giờ vậy?' },
    { speaker: 'Minh', jp: '午前八時から午後四時までです。水曜日の午後は休みです。', reading: 'ごぜんはちじからごごよじまでです。すいようびのごごはやすみです。', vi: 'Từ 8 giờ sáng đến 4 giờ chiều. Chiều thứ Tư mình được nghỉ.' },
    { speaker: 'Lan', jp: '昨日の夜は何時に寝ましたか。', reading: 'きのうのよるはなんじにねましたか。', vi: 'Tối hôm qua bạn đi ngủ lúc mấy giờ?' },
    { speaker: 'Minh', jp: '十一時半に寝ました。今夜はもう少し早く寝ます。', reading: 'じゅういちじはんにねました。こんやはもうすこしはやくねます。', vi: 'Mình ngủ lúc 11 rưỡi. Tối nay mình sẽ đi ngủ sớm hơn một chút.' },
  ],
  'unit-n5-05': [
    { speaker: 'Minh', jp: 'アンさん、毎日どうやって大学へ行きますか。', reading: 'あんさん、まいにちどうやってだいがくへいきますか。', vi: 'An ơi, hằng ngày bạn đến trường đại học bằng cách nào?' },
    { speaker: 'An', jp: 'いつもバスで行きます。時々友達と歩いて行きます。', reading: 'いつもばすでいきます。ときどきともだちとあるいていきます。', vi: 'Mình luôn đi bằng xe buýt. Thỉnh thoảng đi bộ cùng bạn.' },
    { speaker: 'Minh', jp: '週末はどこかへ行きますか。', reading: 'しゅうまつはどこかへいきますか。', vi: 'Cuối tuần bạn có đi đâu không?' },
    { speaker: 'An', jp: 'はい、土曜日に家族と新幹線で京都へ行きます。', reading: 'はい、どようびにかぞくとしんかんせんできょうとへいきます。', vi: 'Có, thứ Bảy mình sẽ đi Kyoto bằng tàu Shinkansen cùng gia đình.' },
    { speaker: 'Minh', jp: 'いいですね！いつ東京へ帰りますか。', reading: 'いいですね！いつとうきょうへかえりますか。', vi: 'Thích quá nhỉ! Khi nào bạn quay về Tokyo?' },
    { speaker: 'An', jp: '日曜日の夜九時に帰ります。お土産を買ってきますね。', reading: 'にちようびのよるくじにかえります。おみやげをかってきますね。', vi: 'Tối Chủ Nhật lúc 9 giờ mình về. Mình sẽ mua quà lưu niệm về nhé.' },
  ],
  'unit-n5-06': [
    { speaker: 'An', jp: 'ミンさん、一緒に昼ごはんを食べませんか。', reading: 'みんさん、いっしょにひるごはんをたべませんか。', vi: 'Minh ơi, cùng ăn cơm trưa với mình không?' },
    { speaker: 'Minh', jp: 'ええ、食べましょう！どこで食べますか。', reading: 'ええ、たべましょう！どこでたべますか。', vi: 'Ừ, cùng ăn thôi! Chúng ta ăn ở đâu nhỉ?' },
    { speaker: 'An', jp: '大学の前の食堂で食べましょう。あそこのうどんはおいしいですよ。', reading: 'だいがくのまえのしょくどうでたべましょう。あそこのうどんはおいしいですよ。', vi: 'Ăn ở quán ăn trước cổng trường đi. Mì udon ở đó ngon lắm đấy.' },
    { speaker: 'Minh', jp: 'いいですね。食事の後で喫茶店でコーヒーを飲みませんか。', reading: 'いいですね。しょくじのあとできっさてんでこーひーをのみませんか。', vi: 'Hay đấy. Sau bữa ăn tụi mình ghé quán cà phê uống cà phê nhé?' },
    { speaker: 'An', jp: 'はい、そうしましょう。それから図書館でレポートを書きます。', reading: 'はい、そうしましょう。それからとしょかんでれぽーとをかきます。', vi: 'Ừ, nhất trí luôn. Sau đó mình sẽ lên thư viện viết báo cáo.' },
    { speaker: 'Minh', jp: '私も一緒に勉強します。では、行きましょう！', reading: 'わたしもいっしょにべんきょうします。では、いきましょう！', vi: 'Mình cũng học chung luôn. Vậy đi thôi nào!' },
  ],
  'unit-n5-07': [
    { speaker: 'Lan', jp: 'ミンさん、そのきれいな手帳はだれにもらいましたか。', reading: 'みんさん、そのきれいなてちょうはだれにもらいましたか。', vi: 'Minh ơi, quyển sổ tay đẹp thế đó bạn nhận từ ai vậy?' },
    { speaker: 'Minh', jp: '誕生日に大学の先輩にもらいました。', reading: 'たんじょうびにだいがくのせんぱいにもらいました。', vi: 'Mình được anh khóa trên ở trường đại học tặng vào ngày sinh nhật.' },
    { speaker: 'Lan', jp: 'すてきですね。日本語で日記を書きますか。', reading: 'すてきですね。にほんごでにっきをかきますか。', vi: 'Tuyệt quá nhỉ. Bạn có viết nhật ký bằng tiếng Nhật không?' },
    { speaker: 'Minh', jp: 'はい、毎晩ボールペンで三行ぐらい書きます。', reading: 'はい、まいばんぼーるぺんでさんぎょうぐらいかきます。', vi: 'Có, tối nào mình cũng viết khoảng ba dòng bằng bút bi.' },
    { speaker: 'Lan', jp: 'もう今週の宿題を先生に送りましたか。', reading: 'もうこんしゅうのしゅくだいをせんせいにおくりましたか。', vi: 'Bạn đã gửi bài tập tuần này cho thầy giáo chưa?' },
    { speaker: 'Minh', jp: 'いいえ、まだです。これからメールで送ります。', reading: 'いいえ、まだです。これからめーるでおくります。', vi: 'Chưa, lát nữa mình sẽ gửi qua email.' },
  ],
  'unit-n5-08': [
    { speaker: 'Sato', jp: 'ミンさん、ハノイの生活はどうですか。', reading: 'みんさん、はのいのせいかつはどうですか。', vi: 'Minh ơi, cuộc sống ở Hà Nội thế nào?' },
    { speaker: 'Minh', jp: 'とても賑やかで楽しいです。食べ物も安くておいしいですよ。', reading: 'とてもにぎやかでたのしいです。たべものもやすくておいしいですよ。', vi: 'Rất náo nhiệt và vui. Đồ ăn cũng vừa rẻ vừa ngon đấy.' },
    { speaker: 'Sato', jp: 'いいですね。日本語の勉強はどうですか。難しいですか。', reading: 'いいですね。にほんごのべんきょうはどうですか。むずかしいですか。', vi: 'Thích quá nhỉ. Việc học tiếng Nhật thế nào? Có khó không?' },
    { speaker: 'Minh', jp: '漢字は少し難しいですが、とても面白いです。', reading: 'かんじはすこしむずかしいですが、とてもおもしろいです。', vi: 'Chữ Hán hơi khó một chút nhưng rất thú vị.' },
    { speaker: 'Sato', jp: 'ミンさんの大学の図書館はどんなところですか。', reading: 'みんさんのだいがくのとしょかんはどんなところですか。', vi: 'Thư viện trường đại học của Minh là nơi như thế nào?' },
    { speaker: 'Minh', jp: '大きくて静かな図書館です。とてもきれいですよ。', reading: 'おおきくてしずかなとしょかんです。とてもきれいですよ。', vi: 'Là một thư viện vừa rộng lớn vừa yên tĩnh. Đẹp lắm đấy.' },
  ],
  'unit-n5-09': [
    { speaker: 'Lan', jp: 'ミンさんはどんなスポーツが好きですか。', reading: 'みんさんはどんなすぽーつがすきですか。', vi: 'Minh thích môn thể thao nào vậy?' },
    { speaker: 'Minh', jp: 'サッカーが大好きです。でも、あまり上手じゃありません。', reading: 'さっかーがだいすきです。でも、あまりじょうずじゃありません。', vi: 'Mình rất thích bóng đá. Nhưng không giỏi lắm.' },
    { speaker: 'Lan', jp: 'そうですか。日本語の歌も好きですか。', reading: 'そうですか。にほんごのうたもすきですか。', vi: 'Vậy à. Bạn có thích nhạc Nhật không?' },
    { speaker: 'Minh', jp: 'はい、よく聞きます。歌詞が少しわかりますよ。', reading: 'はい、よくききます。かしがすこしわかりますよ。', vi: 'Có, mình nghe thường xuyên. Mình hiểu được một chút lời bài hát đấy.' },
    { speaker: 'Lan', jp: '今日の午後、一緒に映画を見に行きませんか。', reading: 'きょうのごご、いっしょにえいがをみにいきませんか。', vi: 'Chiều nay cùng đi xem phim không?' },
    { speaker: 'Minh', jp: 'すみません、今日はアルバイトがありますから、行けません。また今度お願いします！', reading: 'すみません、きょうはあるばいとがありますから、いけません。またこんどおねがいします！', vi: 'Xin lỗi nhé, hôm nay mình có ca làm thêm nên không đi được. Hẹn lần sau nha!' },
  ],
  'unit-n5-10': [
    { speaker: 'An', jp: 'すみません、この近くに銀行がありますか。', reading: 'すみません、このちかくにぎんこうがありますか。', vi: 'Xin lỗi, gần đây có ngân hàng không ạ?' },
    { speaker: 'Minh', jp: 'はい、郵便局の隣に大きい銀行がありますよ。', reading: 'はい、ゆうびんきょくのとなりにおおきいぎんこうがありますよ。', vi: 'Có ạ, ngay bên cạnh bưu điện có một ngân hàng lớn đấy.' },
    { speaker: 'An', jp: 'ATMは建物の中にありますか。', reading: 'えーてぃーえむはたてもののなかにありますか。', vi: 'Cây ATM có ở bên trong tòa nhà không ạ?' },
    { speaker: 'Minh', jp: 'ええ、一階の入口の右にあります。', reading: 'ええ、いっかいのいりぐちのみぎにあります。', vi: 'Vâng, nó nằm ở bên phải cửa vào tầng 1.' },
    { speaker: 'An', jp: '助かります！ところで、あの公園に可愛い猫がいますね。', reading: 'たすかります！ところで、あのこうえんにかわいいねこがいますね。', vi: 'May quá cảm ơn bạn! À mà ở công viên kia có chú mèo dễ thương ghê nhỉ.' },
    { speaker: 'Minh', jp: 'ほんとうですね！大きな木の下に二匹いますよ。', reading: 'ほんとうですね！おおきなきのしたににひきいますよ。', vi: 'Đúng thật đấy! Dưới gốc cây to có tận hai con luôn.' },
  ],
  'unit-n5-11': [
    { speaker: 'Nhân viên', jp: 'いらっしゃいませ。りんごをいくつ買いますか。', reading: 'いらっしゃいませ。りんごをいくつかいますか。', vi: 'Kính chào quý khách. Quý khách mua mấy quả táo ạ?' },
    { speaker: 'Lan', jp: 'りんごを四つください。みかんも五つお願いします。', reading: 'りんごをよっつください。みかんもいつつおねがいします。', vi: 'Cho tôi 4 quả táo. Cho tôi thêm 5 quả quýt nữa ạ.' },
    { speaker: 'Nhân viên', jp: 'はい、全部で九百円になります。袋はいりますか。', reading: 'はい、ぜんぶできゅうひゃくえんになります。ふくろはいりますか。', vi: 'Vâng, tổng cộng là 900 yên ạ. Quý khách có cần túi không ạ?' },
    { speaker: 'Lan', jp: 'いいえ、マイバッグがありますから大丈夫です。', reading: 'いいえ、まいばっぐがありますからだいじょうぶです。', vi: 'Không cần đâu, mình có túi riêng rồi ạ.' },
    { speaker: 'Nhân viên', jp: 'ところで、日本にはどのくらい住んでいますか。', reading: 'ところで、にほんにはどのくらいすんでいますか。', vi: 'À mà bạn đã sống ở Nhật được bao lâu rồi?' },
    { speaker: 'Lan', jp: '一年半ぐらいです。一週間に三回、ここで買い物をします。', reading: 'いちねんはんぐらいです。いっしゅうかんにさんかい、ここでかいものをします。', vi: 'Khoảng một năm rưỡi rồi ạ. Một tuần tôi mua sắm ở đây ba lần.' },
  ],
  'unit-n5-12': [
    { speaker: 'Sato', jp: 'ミンさん、昨日の京都旅行はどうでしたか。', reading: 'みんさん、きのうのきょうとりょこうはどうでしたか。', vi: 'Minh ơi, chuyến đi Kyoto hôm qua thế nào?' },
    { speaker: 'Minh', jp: 'とても楽しかったです！でも、ハノイよりずっと寒かったです。', reading: 'とてもたのしかったです！でも、はのいよりずっとさむかったです。', vi: 'Rất vui luôn! Nhưng lạnh hơn Hà Nội nhiều lắm.' },
    { speaker: 'Sato', jp: '京都と大阪とどちらが好きですか。', reading: 'きょうととおおさかとどちらがすきですか。', vi: 'Giữa Kyoto và Osaka bạn thích nơi nào hơn?' },
    { speaker: 'Minh', jp: '京都のほうが好きです。古いお寺が多くて静かでしたから。', reading: 'きょうとのほうがすきです。ふるいおてらがおおくてしずかでしたから。', vi: 'Mình thích Kyoto hơn vì có nhiều chùa cổ và yên tĩnh.' },
    { speaker: 'Sato', jp: '日本の四季の中でいつが一番好きですか。', reading: 'にほんのしきのなかでいつがいちばんすきですか。', vi: 'Trong bốn mùa ở Nhật bạn thích mùa nào nhất?' },
    { speaker: 'Minh', jp: '秋が一番好きです。紅葉がとてもきれいですから。', reading: 'あきがいちばんすきです。こうようがとてもきれいですから。', vi: 'Mình thích mùa thu nhất vì lá đỏ rất đẹp.' },
  ],
  'unit-n5-13': [
    { speaker: 'An', jp: 'ミンさん、今何が一番ほしいですか。', reading: 'みんさん、いまなにがいちばんほしいですか。', vi: 'Minh ơi, bây giờ bạn muốn có thứ gì nhất?' },
    { speaker: 'Minh', jp: '新しいノートパソコンがほしいです。プログラミングをもっと勉強したいですから。', reading: 'あたらしいのーとぱそこんがほしいです。ぷろぐらみんぐをもっとべんきょうしたいですから。', vi: 'Mình muốn có một chiếc laptop mới vì muốn học lập trình nhiều hơn.' },
    { speaker: 'An', jp: 'いいですね！将来は日本へ留学したいですか。', reading: 'いいですね！しょうらいはにほんへりゅうがくしたいですか。', vi: 'Tuyệt đấy! Tương lai bạn có muốn đi du học Nhật không?' },
    { speaker: 'Minh', jp: 'はい、大学を卒業したら日本の大学院へ研究しに行きたいです。', reading: 'はい、だいがくをそつぎょうしたらにほんのだいがくいんへけんきゅうしにいきたいです。', vi: 'Có, tốt nghiệp đại học xong mình muốn sang cao học Nhật để nghiên cứu.' },
    { speaker: 'An', jp: '今日の午後、秋葉原へパソコンを見に行きませんか。', reading: 'きょうのごご、あきはばらへぱそこんをみにいきませんか。', vi: 'Chiều nay tụi mình ra Akihabara xem máy tính không?' },
    { speaker: 'Minh', jp: 'ぜひ行きたいです！途中で何かおいしいものを食べましょう。', reading: 'ぜひいきたいです！とちゅうでなにかおいしいものをたべましょう。', vi: 'Nhất định đi chứ! Trên đường ghé ăn món gì ngon ngon nhé.' },
  ],
  'unit-n5-14': [
    { speaker: 'Sensei', jp: 'ミンさん、ちょっと待ってください。今、資料をコピーしています。', reading: 'みんさん、ちょっとまってください。いま、しりょうをこぴーしています。', vi: 'Minh ơi đợi thầy một chút nhé. Bây giờ thầy đang photo tài liệu.' },
    { speaker: 'Minh', jp: '先生、荷物が多いですね。私が手伝いましょうか。', reading: 'せんせい、にもつがおおいですね。わたしがてつだいましょうか。', vi: 'Thầy ơi nhiều đồ quá nhỉ. Để em giúp thầy một tay nhé?' },
    { speaker: 'Sensei', jp: 'ありがとう。では、このプリントを教室へ持って行ってください。', reading: 'ありがとう。では、このぷりんときょうしつへもっていってください。', vi: 'Cảm ơn em. Vậy em mang xấp tài liệu này lên lớp học giúp thầy nhé.' },
    { speaker: 'Minh', jp: 'わかりました。教室のエアコンもつけましょうか。', reading: 'わかりました。きょうしつのえあこんもつけましょうか。', vi: 'Vâng em rõ rồi ạ. Em bật luôn điều hòa lớp học nhé?' },
    { speaker: 'Sensei', jp: 'ええ、お願いします。窓も少し開けてください。', reading: 'ええ、おねがいします。まどもすこしあけてください。', vi: 'Ừ, nhờ em nhé. Mở hé cửa sổ thêm một chút nữa.' },
    { speaker: 'Minh', jp: 'はい、すぐ準備してきます！', reading: 'はい、すぐじゅんびしてきます！', vi: 'Vâng, em đi chuẩn bị ngay đây ạ!' },
  ],
  'unit-n5-15': [
    { speaker: 'Minh', jp: 'すみません、この美術館の中で写真を撮ってもいいですか。', reading: 'すみません、このびじゅつかんのなかでしゃしんをとってもいいですか。', vi: 'Xin lỗi, tôi chụp ảnh bên trong bảo tàng mỹ thuật này được không ạ?' },
    { speaker: 'Nhân viên', jp: '申し訳ありません。展示室では写真を撮ってはいけません。', reading: 'もうしわけありません。てんじしつではしゃしんをとってはいけません。', vi: 'Thành thật xin lỗi quý khách. Trong phòng trưng bày không được phép chụp ảnh ạ.' },
    { speaker: 'Minh', jp: 'わかりました。ロビーでメモを書いてもいいですか。', reading: 'わかりました。ろびーでめもをかいてもいいですか。', vi: 'Tôi hiểu rồi ạ. Tôi ghi chú ngoài sảnh thì được chứ ạ?' },
    { speaker: 'Nhân viên', jp: 'はい、ロビーなら大丈夫ですよ。ペンも貸し出しています。', reading: 'はい、ろびーならだいじょうぶですよ。ぺんもかしだしています。', vi: 'Vâng, ngoài sảnh thì thoải mái ạ. Chúng tôi cũng có cho mượn bút đấy.' },
    { speaker: 'Minh', jp: 'ありがとうございます。ところで、お姉さんもこちらで働いていますか。', reading: 'ありがとうございます。ところで、おねえさんもこちらではたらいていますか。', vi: 'Cảm ơn chị. À chị gái chị cũng đang làm việc ở đây phải không ạ?' },
    { speaker: 'Nhân viên', jp: 'いいえ、姉は別のIT会社で働いています。大阪に住んでいますよ。', reading: 'いいえ、あねはべつのあいてぃーがいしゃではたらいています。おおさかにすんでいますよ。', vi: 'Không, chị tôi đang làm cho một công ty IT khác và đang sống ở Osaka.' },
  ],
  'unit-n5-16': [
    { speaker: 'An', jp: 'ミンさん、毎日授業が終わってから何をしますか。', reading: 'みんさん、まいにちじゅぎょうがおわってからなにをしますか。', vi: 'Minh ơi, mỗi ngày tan học xong bạn làm gì?' },
    { speaker: 'Minh', jp: '図書館で二時間勉強して、ジムへ行って、それから寮へ帰ります。', reading: 'としょかんでにじかんべんきょうして、じむへいって、それからりょうへかえります。', vi: 'Mình học 2 tiếng ở thư viện, đi tập gym rồi sau đó về ký túc xá.' },
    { speaker: 'An', jp: '健康的ですね！ジムへはどうやって行きますか。', reading: 'けんこうてきですね！じむへはどうやっていきますか。', vi: 'Lành mạnh quá nhỉ! Bạn đến phòng gym bằng cách nào vậy?' },
    { speaker: 'Minh', jp: '大学の前からバスに乗って、三つ目のバス停で降ります。', reading: 'だいがくのまえからばすにのって、みっつめのばすていでおります。', vi: 'Mình lên xe buýt trước cổng trường rồi xuống ở trạm thứ ba.' },
    { speaker: 'An', jp: 'その新しいリュックは軽くて丈夫そうですね。', reading: 'そのあたらしいりゅっくはかるくてじょうぶそうですね。', vi: 'Chiếc ba lô mới đó trông vừa nhẹ vừa bền nhỉ.' },
    { speaker: 'Minh', jp: 'ええ、デザインもシンプルで使いやすいですよ。', reading: 'ええ、でざいんもしんぷるでつかいやすいですよ。', vi: 'Ừ, thiết kế cũng đơn giản mà lại dễ dùng nữa.' },
  ],
  'unit-n5-17': [
    { speaker: 'Bác sĩ', jp: '風邪ですね。今日はお風呂に入らないでください。', reading: 'かぜですね。きょうはおふろにはいらないでください。', vi: 'Bạn bị cảm rồi. Hôm nay đừng tắm bồn nhé.' },
    { speaker: 'Minh', jp: 'わかりました。この薬は毎食後飲まなければなりませんか。', reading: 'わかりました。このくすりはまいしょくごのまなければなりませんか。', vi: 'Vâng em rõ rồi ạ. Thuốc này phải uống sau mỗi bữa ăn phải không bác sĩ?' },
    { speaker: 'Bác sĩ', jp: 'はい、三日間忘れずに飲んでください。', reading: 'はい、みっかかんわすれずにのんでください。', vi: 'Đúng rồi, nhớ uống đều đặn trong ba ngày đừng quên nhé.' },
    { speaker: 'Minh', jp: '明日はもう一度病院へ来なくてもいいですか。', reading: 'あしたはもういちどびょういんへこなくてもいいですか。', vi: 'Ngày mai em không cần quay lại bệnh viện nữa được không ạ?' },
    { speaker: 'Bác sĩ', jp: '熱が下がったら、来なくてもいいですよ。ゆっくり休んでください。', reading: 'ねつがさがったら、こなくてもいいですよ。ゆっくりやすんでください。', vi: 'Nếu hạ sốt rồi thì không cần đến nữa đâu. Hãy nghỉ ngơi thật tốt nhé.' },
    { speaker: 'Minh', jp: 'ありがとうございます。お大事にします！', reading: 'ありがとうございます。おだいじにします！', vi: 'Em cảm ơn bác sĩ nhiều ạ!' },
  ],
  'unit-n5-18': [
    { speaker: 'Sato', jp: 'ミンさんの趣味は何ですか。', reading: 'みんさんのしゅみはなんですか。', vi: 'Sở thích của Minh là gì thế?' },
    { speaker: 'Minh', jp: '私の趣味は写真を撮ることです。少しギターを弾くこともできます。', reading: 'わたしのしゅみはしゃしんをとることです。すこしぎたーをひくこともできます。', vi: 'Sở thích của mình là chụp ảnh. Mình cũng có thể chơi guitar một chút.' },
    { speaker: 'Sato', jp: 'いいですね！今、漢字をどのくらい読むことができますか。', reading: 'いいですね！いま、かんじをどのくらいよむことができますか。', vi: 'Hay quá nhỉ! Bây giờ bạn đọc được khoảng bao nhiêu chữ Kanji rồi?' },
    { speaker: 'Minh', jp: '百五十個ぐらい読むことができます。寝る前に毎日練習しています。', reading: 'ひゃくごじゅっこぐらいよむことができます。ねるまえにまいにちれんしゅうしています。', vi: 'Mình đọc được khoảng 150 chữ rồi. Trước khi đi ngủ ngày nào mình cũng luyện.' },
    { speaker: 'Sato', jp: '素晴らしい習慣ですね。日本へ来る前にも勉強していましたか。', reading: 'すばらしいしゅうかんですね。にほんへくるまえにもべんきょうしていましたか。', vi: 'Thói quen tuyệt vời thật. Trước khi sang Nhật bạn cũng đã học rồi à?' },
    { speaker: 'Minh', jp: 'はい、ハノイ工科大学で一年間勉強しました。', reading: 'はい、はのいこうかだいがくでいちねんかんべんきょうしました。', vi: 'Vâng, mình đã học một năm ở Đại học Bách khoa Hà Nội.' },
  ],
  'unit-n5-19': [
    { speaker: 'An', jp: 'ミンさん、富士山に登ったことがありますか。', reading: 'みんさん、ふじさんにのぼったことがありますか。', vi: 'Minh ơi, bạn đã từng leo núi Phú Sĩ bao giờ chưa?' },
    { speaker: 'Minh', jp: 'いいえ、まだ一度もありません。来年の夏、ぜひ登りたいです！', reading: 'いいえ、まだいちどもありません。らいねんのなつ、ぜひのぼりたいです！', vi: 'Chưa, chưa lần nào cả. Mùa hè năm sau mình nhất định muốn leo thử!' },
    { speaker: 'An', jp: '日本の温泉には入ったことがありますか。', reading: 'にほんのおんせんにははいったことがありますか。', vi: 'Vậy bạn đã từng tắm suối nước nóng Nhật Bản chưa?' },
    { speaker: 'Minh', jp: 'はい、箱根で温泉に入ったり、旅館に泊まったりしました。', reading: 'はい、はこねでおんせんにはいったり、りょかんにとまったりしました。', vi: 'Rồi, ở Hakone mình vừa tắm onsen vừa nghỉ trọ ở lữ quán truyền thống.' },
    { speaker: 'An', jp: 'うらやましいです！最近だんだん暖かくなってきましたね。', reading: 'うらやましいです！さいきんだんだんあたたかくなってきましたね。', vi: 'Ghen tị ghê! Gần đây trời dần ấm lên rồi nhỉ.' },
    { speaker: 'Minh', jp: 'そうですね。春になったら、みんなで花見をしましょう！', reading: 'そうですね。はるになったら、みんなではなみをしましょう！', vi: 'Đúng vậy. Sang xuân tụi mình cùng đi ngắm hoa anh đào nhé!' },
  ],
  'unit-n5-20': [
    { speaker: 'Kenta', jp: 'ミン、明日暇？一緒に映画を見に行かない？', reading: 'みん、あしたひま？いっしょにえいがをみにいかない？', vi: 'Minh ơi, mai rảnh không? Đi xem phim chung nhé?' },
    { speaker: 'Minh', jp: 'うん、いいよ！何の映画を見る？', reading: 'うん、いいよ！なんのえいがをみる？', vi: 'Ừ được đấy! Xem phim gì vậy?' },
    { speaker: 'Kenta', jp: '新しいアニメ映画だよ。すごく面白いって聞いたんだ。', reading: 'あたらしいあにめえいがだよ。すごくおもしろいってきいたんだ。', vi: 'Phim anime mới đấy. Nghe bảo hay cực kỳ luôn.' },
    { speaker: 'Minh', jp: 'いいね！チケットはもう買った？', reading: 'いいね！ちけっとはもうかった？', vi: 'Tuyệt đấy! Cậu mua vé chưa?' },
    { speaker: 'Kenta', jp: 'ううん、まだだよ。ネットで今から予約しようか。', reading: 'ううん、まだだよ。ねっとでいまからよやくしようか。', vi: 'Chưa đâu. Hay giờ đặt online luôn nhé?' },
    { speaker: 'Minh', jp: '助かるよ！明日二時に駅の前で会おうね。', reading: 'たすかるよ！あしたにじにえきのまえであおうね。', vi: 'Cảm ơn cậu nhiều! Mai 2 giờ gặp nhau trước nhà ga nha.' },
  ],
  'unit-n5-21': [
    { speaker: 'An', jp: 'ミンさんは日本の交通についてどう思いますか。', reading: 'みんさんはにほんのこうつうについてどうおもいますか。', vi: 'Minh nghĩ sao về giao thông ở Nhật Bản?' },
    { speaker: 'Minh', jp: 'とても正確で便利だと思います。電車が時間どおりに来ますからね。', reading: 'とてもせいかくでべんりだとおもいます。でんしゃがじかんどおりにきますからね。', vi: 'Mình nghĩ rất chính xác và tiện lợi vì tàu điện luôn đến đúng giờ.' },
    { speaker: 'An', jp: 'でも、朝のラッシュアワーはすごく混むでしょう？', reading: 'でも、あさのらっしゅあわーはすごくこむでしょう？', vi: 'Nhưng giờ cao điểm buổi sáng đông lắm đúng không?' },
    { speaker: 'Minh', jp: 'ええ、最初はびっくりしました。田中さんも同じことを言っていましたよ。', reading: 'ええ、さいしょはびっくりしました。たなかさんもおなじことをいっていましたよ。', vi: 'Ừ, lúc đầu mình giật mình luôn. Anh Tanaka cũng nói y như vậy đấy.' },
    { speaker: 'An', jp: '来月のJLPT試験は合格できると思いますか。', reading: 'らいげつのじぇーえるぴーてぃーしけんはごうかくできるとおもいますか。', vi: 'Bạn nghĩ kỳ thi JLPT tháng tới có đỗ được không?' },
    { speaker: 'Minh', jp: '毎日コツコツ練習していますから、きっと大丈夫だと思います！', reading: 'まいにちこつこつれんしゅうしていますから、きっとだいじょうぶだとおもいます！', vi: 'Vì ngày nào cũng chăm chỉ luyện tập nên mình tin chắc là ổn thôi!' },
  ],
  'unit-n5-22': [
    { speaker: 'Lan', jp: 'あそこで眼鏡をかけて本を読んでいる人はだれですか。', reading: 'あそこでめがねをかけてほんをよんでいるひとはだれですか。', vi: 'Người đang đeo kính đọc sách ở đằng kia là ai vậy?' },
    { speaker: 'Minh', jp: '先週紹介したハノイ工科大学の先輩ですよ。', reading: 'せんしゅうしょうかいしたはのいこうかだいがくのせんぱいですよ。', vi: 'Là anh khóa trên ở Đại học Bách khoa mà tuần trước mình giới thiệu đấy.' },
    { speaker: 'Lan', jp: 'ああ、思い出しました！先輩が作ったアプリ、すごく便利ですね。', reading: 'ああ、おもいだしました！せんぱいがつくったあぷり、すごくべんりですね。', vi: 'À nhớ ra rồi! Ứng dụng mà anh ấy làm tiện lợi thật đấy.' },
    { speaker: 'Minh', jp: 'ええ、これは先輩からもらった勉強ノートです。', reading: 'ええ、これはせんぱいからもらったべんきょうのーとです。', vi: 'Ừ, đây là cuốn sổ tay học tập mình được anh ấy tặng.' },
    { speaker: 'Lan', jp: '今日の夕方、先輩に会う時間がありますか。', reading: 'きょうのゆうがた、せんぱいにあうじかんがありますか。', vi: 'Chiều tối nay bạn có thời gian gặp anh ấy không?' },
    { speaker: 'Minh', jp: 'はい、五時に図書館で会う約束があります。一緒に行きましょう！', reading: 'はい、ごじにとしょかんであうやくそくがあります。いっしょにいきましょう！', vi: 'Có, mình có hẹn gặp anh ấy lúc 5 giờ ở thư viện. Cùng đi nhé!' },
  ],
  'unit-n5-23': [
    { speaker: 'Du khách', jp: 'すみません、図書館へはどうやって行きますか。', reading: 'すみません、としょかんへはどうやっていきますか。', vi: 'Xin lỗi, đi đến thư viện bằng đường nào ạ?' },
    { speaker: 'Minh', jp: 'この道をまっすぐ行くと、二つ目の交差点に信号があります。', reading: 'このみちをまっすぐいくと、ふたつめのこうさてんにしんごうがあります。', vi: 'Đi thẳng con đường này thì ở ngã tư thứ hai sẽ có đèn giao thông.' },
    { speaker: 'Du khách', jp: 'その信号を右へ曲がりますか。', reading: 'そのしんごうをみぎへまがりますか。', vi: 'Đến đèn giao thông đó thì rẽ phải phải không ạ?' },
    { speaker: 'Minh', jp: 'はい、右へ曲がると、すぐ左側に大きな白い建物が見えます。', reading: 'はい、みぎへまがると、すぐひだりがわにおおきなしろいたてものがみえます。', vi: 'Vâng, hễ rẽ phải là sẽ thấy ngay tòa nhà lớn màu trắng bên tay trái.' },
    { speaker: 'Du khách', jp: 'ありがとうございます！本を借りるとき、学生証がいりますか。', reading: 'ありがとうございます！ほんをかりるとき、がくせいしょうがいりますか。', vi: 'Cảm ơn bạn! Lúc mượn sách có cần thẻ sinh viên không?' },
    { speaker: 'Minh', jp: 'はい、カウンターで受付をするときに提示してください。', reading: 'はい、かうんたーでうけつけをするときにていじしてください。', vi: 'Vâng, lúc làm thủ tục ở quầy hãy xuất trình thẻ nhé.' },
  ],
  'unit-n5-24': [
    { speaker: 'Lan', jp: 'ミンさん、発表スライドがとても見やすくなりましたね！', reading: 'みんさん、はっぴょうすらいどがとてもみやすくなりましたね！', vi: 'Minh ơi, slide thuyết trình trông dễ nhìn hẳn lên rồi đấy!' },
    { speaker: 'Minh', jp: 'ええ、佐藤さんが日本語の表現を丁寧に直してくれました。', reading: 'ええ、さとうさんがにほんごのひょうげんをていねいになおしてくれました。', vi: 'Ừ, anh Sato đã sửa giúp mình các cách diễn đạt tiếng Nhật rất tận tình.' },
    { speaker: 'Lan', jp: '優しい先輩ですね！お礼に何かしてあげましたか。', reading: 'やさしいせんぱいですね！おれいになにかしてあげましたか。', vi: 'Anh khóa trên tốt bụng quá! Bạn đã làm gì để cảm ơn chưa?' },
    { speaker: 'Minh', jp: 'はい、ベトナムコーヒーを入れてあげました。すごく喜んでくれましたよ。', reading: 'はい、べとなむこーひーをいれてあげました。すごくよろこんでくれましたよ。', vi: 'Rồi, mình đã pha cà phê Việt Nam mời anh ấy. Anh ấy vui lắm luôn.' },
    { speaker: 'Lan', jp: '私も今度、佐藤さんに発音をチェックしてもらいたいです。', reading: 'わたしもこんど、さとうさんにはつおんをちぇっくしてもらいたいです。', vi: 'Lần tới mình cũng muốn nhờ anh Sato kiểm tra phát âm giúp.' },
    { speaker: 'Minh', jp: 'いいですよ、私が佐藤さんに連絡してあげましょうか。', reading: 'いいですよ、わたしがさとうさんにれんらくしてあげましょうか。', vi: 'Được thôi, để mình liên lạc giúp bạn với anh Sato nhé?' },
  ],
  'unit-n5-25': [
    { speaker: 'An', jp: 'ミンさん、JLPT N5に合格したら、次は何を勉強しますか。', reading: 'みんさん、じぇーえるぴーてぃーえぬごにごうかくしたら、つぎはなにをべんきょうしますか。', vi: 'Minh ơi, sau khi đỗ JLPT N5 thì tiếp theo bạn sẽ học gì?' },
    { speaker: 'Minh', jp: 'すぐN4の勉強を始めます。難しくても毎日続けますよ！', reading: 'すぐえぬよんのべんきょうをはじめます。むずかしくてもまいにちつづけますよ！', vi: 'Mình sẽ bắt đầu học N4 ngay. Dù có khó vẫn sẽ duy trì mỗi ngày!' },
    { speaker: 'An', jp: 'もし日本で就職できたら、どの都市に住みたいですか。', reading: 'もしにほんでしゅうしょくできたら、どのとしにすみたいですか。', vi: 'Nếu giả sử xin được việc ở Nhật, bạn muốn sống ở thành phố nào?' },
    { speaker: 'Minh', jp: '東京か横浜に住みたいです。IT企業がたくさんありますから。', reading: 'とうきょうかよこはまにすみたいです。あいてぃーきぎょうがたくさんありますから。', vi: 'Mình muốn sống ở Tokyo hoặc Yokohama vì có nhiều doanh nghiệp IT.' },
    { speaker: 'An', jp: 'いくら忙しくても、お互い連絡を取り合いましょうね。', reading: 'いくらいそがしくても、おたがいれんらくをとりあいましょうね。', vi: 'Dù bận rộn đến mấy, tụi mình vẫn giữ liên lạc với nhau nhé.' },
    { speaker: 'Minh', jp: 'もちろんです！今まで本当にありがとうございました。N4も一緒に頑張りましょう！', reading: 'もちろんです！いままでほんとうにありがとうございました。えぬよんもいっしょにがんばりましょう！', vi: 'Tất nhiên rồi! Cảm ơn bạn thời gian qua rất nhiều. Cùng nhau chinh phục N4 nhé!' },
  ],
};

// ============================================================================
// 4. CLEAN VOCABULARY & KANJI EXAMPLE OVERRIDES (PURGES NSFW / MISMATCHED)
// ============================================================================
export const CLEAN_VOCAB_OVERRIDES: Record<string, {
  kanji?: string;
  hiragana?: string;
  meaningVi?: string;
  exampleJp: string;
  exampleVi: string;
  collocations?: string;
}> = {
  '下着': {
    exampleJp: '旅行のために三日分の下着をスーツケースに入れました。',
    exampleVi: 'Tôi đã xếp đồ lót cho ba ngày vào vali để chuẩn bị đi du lịch.',
  },
  'シンガポール': {
    exampleJp: 'シンガポールは清潔で美しい近代的な都市国家です。',
    exampleVi: 'Singapore là một đảo quốc hiện đại, sạch đẹp.',
  },
  '料理': {
    exampleJp: '週末に友達と日本料理を作って食べました。',
    exampleVi: 'Cuối tuần tôi đã cùng bạn nấu và thưởng thức món ăn Nhật Bản.',
  },
  'によると': {
    exampleJp: '今朝の天気予報によると、午後から雨が降るそうです。',
    exampleVi: 'Theo dự báo thời tiết sáng nay thì từ chiều trời sẽ mưa.',
  },
  '殺す': {
    exampleJp: '強い気持ちを抑えて、感情を殺して冷静に対応しました。',
    exampleVi: 'Tôi đã kìm nén cảm xúc mạnh mẽ để xử lý tình huống một cách bình tĩnh.',
    meaningVi: 'Giết, tiêu diệt; kìm nén (cảm xúc)',
  },
  '敵': {
    exampleJp: '最大の敵は怠けようとする自分自身の心です。',
    exampleVi: 'Kẻ thù lớn nhất chính là sự lười biếng trong lòng bản thân mình.',
  },
  'ミステリー': {
    exampleJp: '休みの日は推理小説やミステリーを読むのが好きです。',
    exampleVi: 'Vào ngày nghỉ tôi thích đọc tiểu thuyết trinh thám và truyện bí ẩn.',
  },
  '潜む': {
    exampleJp: '美しい計画の裏には思わぬリスクが潜んでいることがある。',
    exampleVi: 'Đằng sau một kế hoạch đẹp đẽ đôi khi tiềm ẩn những rủi ro khó lường.',
  },
  '依然として': {
    exampleJp: '対策を進めているが、課題は依然として残っている。',
    exampleVi: 'Dù đang tiến hành đối sách nhưng vấn đề vẫn còn tồn tại như trước.',
  },
  'イタリア': {
    meaningVi: 'Nước Ý (Italy)',
    exampleJp: 'いつかイタリアへ行って本場のパスタを食べたいです。',
    exampleVi: 'Một ngày nào đó tôi muốn đến nước Ý thưởng thức mì Ý chính gốc.',
  },
  '滞在': {
    meaningVi: 'Lưu trú, ở lại (ngắn hạn)',
    exampleJp: '東京に一週間滞在して研修に参加しました。',
    exampleVi: 'Tôi đã lưu trú tại Tokyo một tuần để tham gia khóa đào tạo.',
  },
  '何時も': {
    exampleJp: '何時も温かい応援をありがとうございます。',
    exampleVi: 'Cảm ơn bạn vì lúc nào cũng ủng hộ nhiệt tình.',
  },
  'でも': {
    exampleJp: '日本語の漢字は難しいです。でも、とても面白いです。',
    exampleVi: 'Kanji tiếng Nhật khó đấy. Nhưng rất thú vị.',
  },
  '下': {
    exampleJp: '机の下に猫が寝ています。',
    exampleVi: 'Dưới gầm bàn có một chú mèo đang ngủ.',
  },
  '奥': {
    exampleJp: '教室の一番奥の席に座りました。',
    exampleVi: 'Tôi đã ngồi ở chiếc ghế trong cùng của lớp học.',
  },
  '降ります': {
    exampleJp: '次の駅で電車を降ります。',
    exampleVi: 'Tôi sẽ xuống tàu điện ở ga tiếp theo.',
  },
  '起きます': {
    exampleJp: '毎朝六時に起きます。',
    exampleVi: 'Mỗi sáng tôi thức dậy lúc 6 giờ.',
  },
  '出します': {
    exampleJp: '郵便局でベトナムへ手紙を出します。',
    exampleVi: 'Tôi gửi thư về Việt Nam ở bưu điện.',
    collocations: '手紙を出します / レポートを出します',
  },
  '入れます': {
    exampleJp: 'かばんに教科書とノートを入れます。',
    exampleVi: 'Tôi bỏ sách giáo khoa và vở vào trong cặp.',
  },
  'つぶす': {
    meaningVi: 'Nghiền nát; giết thời gian (時間をつぶす)',
    exampleJp: '次の電車までカフェで本を読んで時間をつぶします。',
    exampleVi: 'Tôi ngồi quán cà phê đọc sách giết thời gian đến chuyến tàu tiếp theo.',
  },
};

export const CLEAN_KANJI_OVERRIDES: Record<string, { exampleJp: string; exampleVi: string }> = {
  '下': {
    exampleJp: '地下鉄で学校へ行きます。',
    exampleVi: 'Tôi đi học bằng tàu điện ngầm.',
  },
  '着': {
    exampleJp: '電車は九時に東京駅に着きます。',
    exampleVi: 'Tàu điện sẽ đến ga Tokyo lúc 9 giờ.',
  },
  '料': {
    exampleJp: '日本料理の中で寿司が一番好きです。',
    exampleVi: 'Trong các món ăn Nhật tôi thích sushi nhất.',
  },
  '殺': {
    exampleJp: '食品工場では徹底した殺菌処理を行います。',
    exampleVi: 'Tại nhà máy thực phẩm thực hiện quy trình diệt khuẩn triệt để.',
  },
};

// ============================================================================
// 5. EXPANDED THOROUGH EXPLANATIONS FOR ALL 11 ULTRA-SHORT GRAMMAR POINTS
// ============================================================================
export const EXPANDED_SHORT_GRAMMAR_EXPLANATIONS: Record<string, string> = {
  'N1 は N2 じゃありません':
    'Câu phủ định của danh từ ở thể lịch sự, mang nghĩa "N1 không phải là N2". Dùng じゃありません trong giao tiếp hằng ngày và ではありません trong văn viết hoặc tình huống trang trọng.',
  'N は いくらですか':
    'Mẫu câu hỏi giá tiền khi đi mua sắm, đặt dịch vụ tại Nhật. Trả lời bằng Số tiền + 円 (えん) + です. Lưu ý phân biệt いくら (bao nhiêu tiền) với いくつ (mấy cái / mấy tuổi).',
  '〜ほうがいいです':
    'Dùng để đưa ra lời khuyên mang tính khẳng định ("nên làm V" → Vた + ほうがいいです) hoặc khuyên không nên làm ("không nên làm V" → Vない + ほうがいいです). Tránh dùng trực tiếp với cấp trên để không nghe áp đặt.',
  '〜より〜のほうが':
    'Cấu trúc so sánh hơn giữa hai đối tượng: "A hơn B về tính chất nào đó" (A のほうが B より Tính từ です). Có thể đảo B より lên đầu câu để nhấn mạnh đối tượng làm chuẩn so sánh.',
  '〜の中で〜がいちばん':
    'Cấu trúc so sánh nhất trong một phạm vi hoặc nhóm từ 3 đối tượng trở lên (ví dụ: trong lớp, trong 4 mùa, trong các món ăn). Đi với từ để hỏi どこ / いつ / だれ / なに + が いちばん.',
  'Vます + に行きます (mục đích)':
    'Diễn tả mục đích của hành động di chuyển (đi/đến/về đâu để làm gì). Bỏ đuôi ます của động từ (hoặc dùng danh từ hành động như 買い物, 勉強) rồi gắn に + 行きます／来ます／帰ります.',
  '〜くなります / 〜になります':
    'Diễn tả sự biến đổi trạng thái tự nhiên theo thời gian hoặc tác động bên ngoài ("trở nên..."). Tính từ い đổi い → く + なります; Tính từ な và Danh từ gắn に + なります.',
  '〜と思います':
    'Dùng để nêu suy đoán, đánh giá hoặc quan điểm cá nhân của người nói ("Tôi nghĩ rằng..."). Mệnh đề đứng trước と BẮT BUỘC chia về Thể thông thường (普通形), với Danh từ/Tính từ な phải thêm だ.',
  '〜かどうか / 疑問詞 + か':
    'Dùng để lồng một câu hỏi phụ vào trong một câu lớn (ví dụ với 知っています, わかります, 調べてみます). Câu hỏi Có/Không dùng 〜かどうか; câu hỏi có từ để hỏi dùng 疑問詞 + Thể thông thường + か.',
  '〜方 (cách làm)':
    'Bỏ đuôi ます của động từ rồi gắn 方 (かた) để tạo thành danh từ chỉ phương pháp, cách thức thực hiện hành động (読み方 cách đọc, 書き方 cách viết, 使い方 cách sử dụng).',
  '〜ば〜ほど':
    'Diễn tả sự biến thiên tỉ lệ thuận: "càng A thì càng B". Lặp lại cùng một động từ/tính từ ở thể điều kiện ば rồi đến thể từ điển + ほど (ví dụ: 練習すればするほど上手になります).',
};
