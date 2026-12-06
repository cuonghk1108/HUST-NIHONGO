import type { UnitSeed } from './types.ts';

const SRC_N4 = 'Giáo trình N4 biên soạn nội bộ HUST Nihongo (tham chiếu khung sơ cấp II)';

type RawUnitN4 = [
  number,
  string,
  string,
  string,
  [string, string, string, string][],
  [string, string, string, string, string, string, string][],
  [string, string, string, string, string, string, string, string, [string, string, string, string], number][],
  [string, string, string, string, string, string, number, [string, string, string][], string, string][]
];

const RAW_N4_UNITS: RawUnitN4[] = [
  [
    26, 'Bài 26: Giải thích nguyên nhân & Hoàn cảnh (~んです)', 'Nhấn mạnh lý do, giải thích hoàn cảnh và nhờ tư vấn bằng cấu trúc ~んです và ~ていただけませんか.', 'Giải thích & Nhờ vả',
    [
      ['Sato', 'どうしたんですか。元気がないですね。', 'どうしたんですか。げんきがないですね。', 'Có chuyện gì vậy? Trông bạn không khỏe lắm.'],
      ['Minh', '昨日あまり寝られなかったんです。少し頭が痛いんです。', 'きのうあまりねられなかったんです。すこしあたまがいたいんです。', 'Hôm qua mình không ngủ được mấy. Hơi đau đầu một chút.'],
    ],
    [
      ['興味', 'きょうみ', 'kyoumi', 'Hứng thú, quan tâm', 'Danh từ', '日本のロボット技術に興味があるんです。', 'Tôi rất hứng thú với công nghệ robot Nhật Bản.'],
      ['都合', 'つごう', 'tsugou', 'Sự thuận tiện, lịch trình', 'Danh từ', '明日の午後、都合がいいですか。', 'Chiều mai bạn có tiện không?'],
      ['気分', 'きぶん', 'kibun', 'Tâm trạng, thể trạng', 'Danh từ', '少し気分が悪いんです。', 'Tôi thấy trong người hơi khó chịu.'],
      ['調べる', 'しらべる', 'shiraberu', 'Kiểm tra, tra cứu', 'Động từ II', '原因を調べているんです。', 'Tôi đang kiểm tra nguyên nhân.'],
      ['片づける', 'かたづける', 'katazukeru', 'Dọn dẹp gọn gàng', 'Động từ II', 'ゴミを分別して片づけます。', 'Phân loại rác và dọn gọn.'],
      ['参加する', 'さんかする', 'sanka suru', 'Tham gia', 'Động từ III', '交流会に参加したいんですが。', 'Tôi muốn tham gia buổi giao lưu...'],
    ],
    [
      ['Thể thông thường + んです', 'Giải thích lý do, hoàn cảnh', 'V/A-い(thông thường) + んです | A-な/N + なんです', 'Dùng khi muốn giải thích nguyên nhân, tò mò hỏi lý do hoặc mào đầu nhờ vả.', 'どうして遅れたんですか。— バスが来なかったんです。', 'Sao bạn đến muộn vậy? — Vì xe buýt không tới.', 'Quên đổi だ thành な trước んです đối với danh từ/tính từ な.', 'Điền dạng đúng: 明日、都合が悪い（　）です。', ['ん', 'なん', 'だん', 'のん'], 0],
      ['Vて いただけませんか', 'Xin vui lòng làm giúp tôi được không?', 'Động từ thể て + いただけませんか', 'Cách nhờ vả rất lịch sự đối với thầy cô, cấp trên hoặc người chưa thân.', 'このレポートを見ていただけませんか。', 'Thầy xem giúp em bài báo cáo này được không ạ?', 'Dùng nhầm thể từ điển trước いただけませんか.', 'Chọn câu nhờ thầy giáo lịch sự nhất: もう一度説明して（　）。', ['いただけませんか', 'くれませんか', 'あげませんか', 'くださいませんかか'], 0],
    ],
    [
      ['意', 'Ý', 'イ', '—', 'Ý nghĩa, ý kiến', '心 (Tâm)', 13, [['意見', 'いけん', 'Ý kiến'], ['意味', 'いみ', 'Ý nghĩa']], '言葉の意味を調べます。', 'Tra cứu nghĩa của từ.'],
      ['味', 'VỊ', 'ミ', 'あじ', 'Hương vị, ý vị', '口 (Khẩu)', 8, [['意味', 'いみ', 'Ý nghĩa'], ['興味', 'きょうみ', 'Hứng thú']], '文化に興味があります。', 'Có hứng thú với văn hóa.'],
    ],
  ],
  [
    27, 'Bài 27: Thể khả năng (可能形) & Trợ từ は tương phản', 'Chuyển đổi động từ 3 nhóm sang thể khả năng và phân biệt 見えます・聞こえます với 見られます・聞けます.', 'Năng lực & Khả năng',
    [
      ['Yamada', 'ミンさんは日本語で技術の説明ができますか。', 'みんさんはにほんごでぎじゅつのせつめいができますか。', 'Minh có thể giải thích kỹ thuật bằng tiếng Nhật không?'],
      ['Minh', 'はい、簡単な資料なら読めますし、少し話せます。', 'はい、かんたんなしりょうならよめますし、すこしはなせます。', 'Vâng, tài liệu đơn giản thì tôi đọc được và cũng nói được một chút.'],
    ],
    [
      ['飼う', 'かう', 'kau', 'Nuôi (thú cưng)', 'Động từ I', 'このアパートではペットが飼えます。', 'Ở chung cư này có thể nuôi thú cưng.'],
      ['建てる', 'たてる', 'tateru', 'Xây dựng', 'Động từ II', 'ここに新しい校舎が建てられます。', 'Sắp xây tòa nhà học mới ở đây.'],
      ['見える', 'みえる', 'mieru', 'Nhìn thấy (tự nhiên lọt vào mắt)', 'Động từ II', '窓から富士山が見えます。', 'Từ cửa sổ nhìn thấy núi Phú Sĩ.'],
      ['聞こえる', 'きこえる', 'kikoeru', 'Nghe thấy (tự nhiên vọng tới)', 'Động từ II', '隣の部屋から音楽が聞こえます。', 'Từ phòng bên nghe thấy tiếng nhạc.'],
      ['技術', 'ぎじゅつ', 'gijutsu', 'Kỹ thuật, công nghệ', 'Danh từ', '新しい技術が学べます。', 'Có thể học công nghệ mới.'],
      ['将来', 'しょうらい', 'shourai', 'Tương lai', 'Danh từ', '将来日本で働きたいです。', 'Tương lai tôi muốn làm ở Nhật.'],
    ],
    [
      ['Thể khả năng (可能形) + が', 'Có thể làm được V', 'Nhóm I: u→e+る | Nhóm II: る→られる | する→できる | 来る→来られる', 'Tân ngữ đi với động từ thể khả năng đổi trợ từ を sang が.', '漢字が三百字書けます。', 'Tôi có thể viết được 300 chữ Kanji.', 'Vẫn giữ trợ từ を khi chia sang thể khả năng.', 'Chia thể khả năng của 読む (đọc): 日本の新聞が（　）。', ['読めます', '読られます', '読みます', '読べます'], 0],
      ['N1 は ... が、N2 は ... (Tương phản)', 'N1 thì được nhưng N2 thì không', 'N1 + は + V1 が、N2 + は + V2(phủ định)', 'Trợ từ は thay cho が/を để nhấn mạnh sự đối lập giữa hai đối tượng.', 'ひらがなは書けますが、漢字はあまり書けません。', 'Hiragana thì viết được nhưng Kanji chưa viết được nhiều.', 'Quên chuyển を/が sang は khi muốn nhấn mạnh tương phản.', 'Chọn câu dùng 見えます đúng ngữ cảnh tự nhiên: 晴れの日はここから山が（　）。', ['見えます', '見られます', '見ます', '見せます'], 0],
    ],
    [
      ['技', 'KỸ', 'ギ', 'わざ', 'Kỹ năng, kỹ thuật', '扌 (Thủ)', 7, [['技術', 'ぎじゅつ', 'Kỹ thuật'], ['競技', 'きょうぎ', 'Thi đấu']], '最新技術を学びます。', 'Học công nghệ mới nhất.'],
      ['術', 'THUẬT', 'ジュツ', '—', 'Nghệ thuật, kỹ thuật', '行 (Hành)', 11, [['技術', 'ぎじゅつ', 'Kỹ thuật'], ['美術', 'びじゅつ', 'Mỹ thuật']], '美術展へ行きました。', 'Đi triển lãm mỹ thuật.'],
    ],
  ],
  [
    28, 'Bài 28: Hành động đồng thời (ながら) & Liệt kê lý do (し)', 'Diễn tả làm hai việc cùng lúc với ながら, thói quen ~ています và liệt kê nhiều ưu điểm/lý do với 〜し.', 'Thói quen & Lý do',
    [
      ['An', 'どうしてHUST Nihongoで勉強しているんですか。', 'どうしてHUST Nihongoでべんきょうしているんですか。', 'Sao cậu lại học trên HUST Nihongo thế?'],
      ['Minh', '分かりやすいし、ゲームも面白いし、毎日続けやすいんです。', 'わかりやすいし、げーむもおもしろいし、まいにちつづけやすいんです。', 'Vừa dễ hiểu, game lại thú vị, lại dễ duy trì mỗi ngày nữa.'],
    ],
    [
      ['選ぶ', 'えらぶ', 'erabu', 'Lựa chọn', 'Động từ I', '自分に合ったコースを選びます。', 'Chọn khóa học phù hợp với bản thân.'],
      ['通う', 'かよう', 'kayou', 'Đi lại đều đặn (đi học/làm)', 'Động từ I', '週に三回日本語学校に通っています。', 'Tuần 3 lần tôi đến trung tâm tiếng Nhật.'],
      ['メモする', 'めもする', 'memo suru', 'Ghi chú lại', 'Động từ III', '講義を聞きながらメモします。', 'Vừa nghe giảng vừa ghi chép.'],
      ['経験', 'けいけん', 'keiken', 'Kinh nghiệm', 'Danh từ', 'アルバイトの経験があります。', 'Có kinh nghiệm làm thêm.'],
      ['熱心', 'ねっしん', 'nesshin', 'Nhiệt huyết, chăm chỉ', 'Tính từ な', '彼女は熱心に勉強しています。', 'Cô ấy học tập rất nhiệt huyết.'],
      ['給料', 'きゅうりょう', 'kyuuryou', 'Tiền lương', 'Danh từ', '仕事は楽しいし、給料もいいです。', 'Công việc vui mà lương cũng tốt.'],
    ],
    [
      ['V1(bỏ ます) + ながら、V2', 'Vừa làm V1 vừa làm V2', 'V1(bỏ ます) + ながら + V2 (hành động chính đứng sau)', 'Hai hành động do cùng một chủ thể thực hiện đồng thời; V2 là hành động trọng tâm.', '音楽を聞きながら、散歩します。', 'Vừa nghe nhạc vừa đi dạo.', 'Đặt hành động chính ở V1 thay vì V2.', 'Điền đúng dạng động từ: 音声を（　）ながら、声に出して練習します。', ['聞き', '聞く', '聞いて', '聞いた'], 0],
      ['Thể thông thường + し、Thể thông thường + し', 'Vừa ... lại vừa ... (nên ...)', 'Mệnh đề 1(thông thường) + し、Mệnh đề 2(thông thường) + し', 'Liệt kê nhiều ưu điểm, khuyết điểm hoặc nguyên nhân dẫn đến kết luận.', 'この辞書は軽いし、例文も多いし、とても便利です。', 'Cuốn từ điển này vừa nhẹ, lại nhiều ví dụ nên rất tiện.', 'Trộn lẫn một vế tốt và một vế xấu cùng dùng し.', 'Hoàn thành câu: 駅に近い（　）、家賃も安い（　）、この部屋に決めました。', ['し・し', 'て・て', 'から・から', 'たり・たり'], 0],
    ],
    [
      ['験', 'NGHIỆM', 'ケン, ゲン', '—', 'Thi cử, kiểm nghiệm', '馬 (Mã)', 18, [['試験', 'しけん', 'Kỳ thi'], ['経験', 'けいけん', 'Kinh nghiệm']], '模擬試験を受けます。', 'Tham gia kỳ thi thử.'],
      ['通', 'THÔNG', 'ツウ', 'とお-る, かよ-う', 'Đi qua, đi lại đều đặn', '辶 (Sước)', 10, [['交通', 'こうつう', 'Giao thông'], ['普通', 'ふつう', 'Thông thường']], 'バスで大学に通っています。', 'Đi học bằng xe buýt hằng ngày.'],
    ],
  ],
  [
    29, 'Bài 29: Tự động từ trạng thái (ています) & Tiếc nuối (てしまいました)', 'Phân biệt tự động từ chỉ trạng thái kết quả đang lưu lại và cấu trúc hoàn tất/lỡ mất ~てしまいました.', 'Trạng thái & Kết quả',
    [
      ['Lan', 'あっ、窓が開いていますよ。それに財布を忘れてしまいました！', 'あっ、まどがあいていますよ。それにさいふをわすれてしまいました！', 'Ôi, cửa sổ đang mở kìa. Với lại mình lỡ quên ví mất rồi!'],
      ['Minh', '落ち着いて。すぐ教室に戻って確認しよう。', 'おちついて。すぐきょうしつにもどってかくにんしよう。', 'Bình tĩnh nào. Quay lại lớp kiểm tra ngay thôi.'],
    ],
    [
      ['開く', 'あく', 'aku', 'Mở ra (tự động từ)', 'Động từ I', 'ドアが開いています。', 'Cửa đang mở.'],
      ['閉まる', 'しまる', 'shimaru', 'Đóng lại (tự động từ)', 'Động từ I', '店がもう閉まっています。', 'Cửa hàng đã đóng cửa rồi.'],
      ['壊れる', 'こわれる', 'kowareru', 'Bị hỏng (tự động từ)', 'Động từ II', 'パソコンが壊れてしまいました。', 'Máy tính bị hỏng mất rồi.'],
      ['割れる', 'われる', 'wareru', 'Bị vỡ (tự động từ)', 'Động từ II', 'コップが割れています。', 'Chiếc cốc đang bị vỡ.'],
      ['汚れる', 'よごれる', 'yogoreru', 'Bị bẩn (tự động từ)', 'Động từ II', 'シャツが汚れています。', 'Áo sơ mi đang bị bẩn.'],
      ['落とす', 'おとす', 'otosu', 'Làm rơi (tha động từ)', 'Động từ I', '鍵を落としてしまいました。', 'Tôi lỡ làm rơi chìa khóa mất rồi.'],
    ],
    [
      ['N が Tự động từ ています', 'N đang ở trạng thái ...', 'Danh từ + が + Tự động từ thể て + います', 'Miêu tả hiện trạng mắt thấy tai nghe do một sự việc vừa xảy ra để lại.', '電気がついています。いすが壊れています。', 'Đèn đang bật. Chiếc ghế đang bị hỏng.', 'Dùng nhầm tha động từ (ví dụ ドアを開けています khi không có người đang mở).', 'Chọn câu miêu tả cửa đang đóng: ドアが（　）。', ['閉まっています', '閉めています', '閉まりましたを', '閉めっています'], 0],
      ['Vて しまいました', 'Đã làm xong hết / Lỡ làm mất rồi', 'Động từ thể て + しまいました (thân mật: ちゃった/じゃった)', 'Biểu thị hai sắc thái: (1) hoàn thành trọn vẹn, hoặc (2) tiếc nuối vì sự cố ngoài ý muốn.', 'この小説を全部読んでしまいました。電車に傘を忘れてしまいました。', 'Tôi đã đọc hết cuốn tiểu thuyết này. Tôi lỡ quên ô trên tàu mất rồi.', 'Nhầm lẫn khi dùng cho hành động chưa kết thúc.', 'Chọn câu diễn tả sự tiếc nuối làm mất ví: 財布を（　）。', ['なくしてしまいました', 'なくしています', 'なくしておきます', 'なくしてみます'], 0],
    ],
    [
      ['開', 'KHAI', 'カイ', 'あ-く, ひら-く', 'Mở ra, khai mạc', '門 (Môn)', 12, [['開始', 'かいし', 'Bắt đầu'], ['開店', 'かいてん', 'Mở cửa hàng']], '会議を開始します。', 'Bắt đầu cuộc họp.'],
      ['閉', 'BẾ', 'ヘイ', 'し-まる, と-じる', 'Đóng lại', '門 (Môn)', 11, [['閉店', 'へいてん', 'Đóng cửa hàng'], ['開閉', 'かいへい', 'Đóng mở']], 'ドアが閉まります。', 'Cửa sắp đóng.'],
    ],
  ],
  [
    30, 'Bài 30: Trạng thái có chủ đích (てあります) & Chuẩn bị trước (ておきます)', 'Phân biệt trạng thái có người cố ý làm sẵn ~てあります và hành động chuẩn bị trước ~ておきます.', 'Chuẩn bị & Bố trí',
    [
      ['Sensei', '来週のプレゼンの準備はできましたか。', 'らいしゅうのぷれぜんのじゅんびはできましたか。', 'Các em đã chuẩn bị xong cho buổi thuyết trình tuần sau chưa?'],
      ['Minh', 'はい、スライドを作って、壁に予定表が貼ってあります。', 'はい、すらいどをつくって、かべによていひょうがはってあります。', 'Dạ rồi ạ, em đã làm slide sẵn và lịch trình đã được dán trên tường ạ.'],
    ],
    [
      ['貼る', 'はる', 'haru', 'Dán lên', 'Động từ I', '壁に地図が貼ってあります。', 'Trên tường có dán sẵn bản đồ.'],
      ['並べる', 'ならべる', 'naraberu', 'Xếp thành hàng', 'Động từ II', '会議室にいすが並べてあります。', 'Ghế đã được xếp sẵn trong phòng họp.'],
      ['準備する', 'じゅんびする', 'junbi suru', 'Chuẩn bị', 'Động từ III', '旅行の前にホテルを予約しておきます。', 'Đặt trước khách sạn trước chuyến đi.'],
      ['予習する', 'よしゅうする', 'yoshuu suru', 'Xem trước bài mới', 'Động từ III', '授業の前に単語を予習しておきます。', 'Xem trước từ vựng trước buổi học.'],
      ['復習する', 'ふくしゅうする', 'fukushuu suru', 'Ôn tập bài cũ', 'Động từ III', '習った文法をすぐ復習します。', 'Ôn ngay ngữ pháp vừa học.'],
      ['そのままにする', 'そのままにする', 'sono mama ni suru', 'Cứ để nguyên như vậy', 'Cụm từ', '資料は机の上にそのままにしておいてください。', 'Tài liệu cứ để nguyên trên bàn nhé.'],
    ],
    [
      ['N が Tha động từ てあります', 'N đã được ai đó làm sẵn (trạng thái có mục đích)', 'Danh từ + が + Tha động từ thể て + あります', 'Nhấn mạnh kết quả của hành động có chủ đích do ai đó thực hiện trước.', '黒板に今日の予定が書いてあります。', 'Trên bảng có viết sẵn lịch trình hôm nay.', 'Dùng nhầm tự động từ với てあります.', 'Chọn mẫu đúng: テーブルの上に花瓶が（　）。', ['置いてあります', '置いています', '置いておきます', '置かれます'], 0],
      ['Vて おきます', 'Làm sẵn trước (để chuẩn bị) / Giữ nguyên hiện trạng', 'Động từ thể て + おきます', 'Diễn đạt hành động chuẩn bị trước cho một sự kiện sắp tới hoặc dọn dẹp sau khi dùng xong.', '試験の前に過去問を解いておきます。', 'Tôi giải sẵn đề cũ trước kỳ thi.', 'Dùng nhầm cho hành động xảy ra ngẫu nhiên không có kế hoạch.', 'Hoàn thành câu chuẩn bị trước: 会議の前に資料をコピーして（　）。', ['おきます', 'あります', 'しまいます', 'みます'], 0],
    ],
    [
      ['準', 'CHUẨN', 'ジュン', '—', 'Tiêu chuẩn, chuẩn bị', '氵 (Thủy)', 13, [['準備', 'じゅんび', 'Chuẩn bị'], ['基準', 'きじゅん', 'Tiêu chuẩn']], '発表の準備をします。', 'Chuẩn bị thuyết trình.'],
      ['備', 'BỊ', 'ビ', 'そな-える', 'Trang bị, dự phòng', '亻 (Nhân đứng)', 12, [['設備', 'せつび', 'Thiết bị'], ['予備', 'よび', 'Dự bị']], '実験室の設備が整っています。', 'Thiết bị phòng lab đầy đủ.'],
    ],
  ],
  [
    31, 'Bài 31: Thể ý chí (意向形), Dự định (つもり) & Kế hoạch (予定)', 'Cách chia thể ý chí Vよう, diễn tả dự định ~ようと思っています, ~つもりです và lịch trình ~予定です.', 'Dự định & Kế hoạch',
    [
      ['An', '卒業したらどうするつもりですか。', 'そつぎょうしたらどうするつもりですか。', 'Tốt nghiệp xong bạn dự định làm gì?'],
      ['Minh', '大学院へ進学しようと思っています。研究を続ける予定です。', 'だいがくいんへしんがくしようとおもっています。けんきゅうをつづけるよていです。', 'Mình đang định học lên cao học. Kế hoạch là tiếp tục nghiên cứu.'],
    ],
    [
      ['続ける', 'つづける', 'tsuzukeru', 'Tiếp tục', 'Động từ II', '毎日日本語を続けようと思っています。', 'Tôi định sẽ tiếp tục học tiếng Nhật mỗi ngày.'],
      ['見つける', 'みつける', 'mitsukeru', 'Tìm thấy', 'Động từ II', 'いい仕事を見つけたいです。', 'Tôi muốn tìm công việc tốt.'],
      ['受ける', 'うける', 'ukeru', 'Dự thi, tiếp nhận', 'Động từ II', '十二月にJLPTを受ける予定です。', 'Tôi dự kiến thi JLPT vào tháng 12.'],
      ['休憩する', 'きゅうけいする', 'kyuukei suru', 'Nghỉ giải lao', 'Động từ III', '少し休憩しよう。', 'Nghỉ giải lao một lát nhé.'],
      ['予定', 'よてい', 'yotei', 'Dự định, lịch trình', 'Danh từ', '来週出張の予定があります。', 'Tuần sau có lịch đi công tác.'],
      ['卒業', 'そつぎょう', 'sotsugyou', 'Tốt nghiệp', 'Danh từ', '来年大学を卒業します。', 'Năm sau tôi tốt nghiệp đại học.'],
    ],
    [
      ['V(ý chí) + と思っています', 'Đang có dự định làm V', 'Động từ thể ý chí (u→ou / る→よう / しよう / こよう) + と思っています', 'Diễn tả ý định đã hình thành và vẫn đang cân nhắc thực hiện.', '夏休みに日本へ行こうと思っています。', 'Kỳ nghỉ hè tôi đang định đi Nhật.', 'Chia nhầm thể ý chí nhóm II (ví dụ 食べよう mới đúng, không phải 食べろう).', 'Chia thể ý chí của 勉強する: 今日から毎日（　）と思っています。', ['勉強しよう', '勉強すろう', '勉強しろう', '勉強せる'], 0],
      ['V(る/ない) + つもりです / V(る)・Nの + 予定です', 'Dự định cá nhân / Lịch trình khách quan', 'Vる/Vない + つもりです | Vる / Nの + 予定です', 'つもり nhấn mạnh quyết tâm cá nhân; 予定 nhấn mạnh lịch trình đã sắp xếp.', '今年は旅行に行かないつもりです。会議は十時に始まる予定です。', 'Năm nay tôi định không đi du lịch. Cuộc họp dự kiến bắt đầu lúc 10 giờ.', 'Dùng Vます trước つもり hoặc 予定.', 'Điền cấu trúc đúng: 来月、東京へ出張する（　）です。', ['予定', 'はずない', 'わけ', 'ばかり'], 0],
    ],
    [
      ['予', 'DỰ', 'ヨ', 'あらかじ-め', 'Dự báo, trước', '亅 (Quyết)', 4, [['予定', 'よてい', 'Lịch trình'], ['予約', 'よやく', 'Đặt trước']], 'ホテルを予約しました。', 'Đã đặt phòng khách sạn.'],
      ['定', 'ĐỊNH', 'テイ, ジョウ', 'さだ-める', 'Quy định, ổn định', '宀 (Miên)', 8, [['決定', 'けってい', 'Quyết định'], ['安定', 'あんてい', 'Ổn định']], '日程が決定しました。', 'Lịch trình đã được quyết định.'],
    ],
  ],
  [
    32, 'Bài 32: Lời khuyên (ほうがいい) & Phỏng đoán (でしょう・かもしれません)', 'Đưa lời khuyên nên/không nên ~ほうがいい và dự đoán mức độ chắc chắn với でしょう / かもしれません.', 'Lời khuyên & Phỏng đoán',
    [
      ['Minh', '明日は雨が降るかもしれませんね。', 'あしたはあめがふるかもしれませんね。', 'Ngày mai có lẽ trời sẽ mưa đấy nhỉ.'],
      ['An', 'ええ、折り畳み傘を持って行ったほうがいいですよ。', 'ええ、おりたたみがさをもっていったほうがいいですよ。', 'Ừ, bạn nên mang theo ô gấp đấy.'],
    ],
    [
      ['運動する', 'うんどうする', 'undou suru', 'Vận động, tập thể dục', 'Động từ III', '毎日少しずつ運動したほうがいいです。', 'Mỗi ngày nên vận động một chút.'],
      ['成功する', 'せいこうする', 'seikou suru', 'Thành công', 'Động từ III', 'きっとプロジェクトは成功するでしょう。', 'Chắc chắn dự án sẽ thành công thôi.'],
      ['失敗する', 'しっぱいする', 'shippai suru', 'Thất bại', 'Động từ III', '急ぐと失敗するかもしれません。', 'Vội quá có khi sẽ thất bại đấy.'],
      ['遅れる', 'おくれる', 'okureru', 'Bị trễ, muộn', 'Động từ II', '渋滞でバスが遅れるかもしれません。', 'Vì tắc đường có lẽ xe buýt sẽ trễ.'],
      ['無理する', 'むりする', 'muri suru', 'Gắng sức quá mức', 'Động từ III', 'あまり無理をしないほうがいいですよ。', 'Đừng cố sức quá mức nhé.'],
      ['健康', 'けんこう', 'kenkou', 'Sức khỏe', 'Danh từ', '健康のために野菜を食べます。', 'Ăn rau vì sức khỏe.'],
    ],
    [
      ['Vた / Vない + ほうがいいです', 'Nên làm V / Không nên làm V', 'V(thể た) + ほうがいいです | V(thể ない) + ほうがいいです', 'Đưa ra lời khuyên rõ ràng cho người nghe.', '熱がありますから、早く寝たほうがいいですよ。お酒を飲まないほうがいいです。', 'Bị sốt nên đi ngủ sớm đi. Không nên uống rượu đâu.', 'Dùng Vる thay vì Vた khi khuyên một tình huống cụ thể.', 'Chọn câu khuyên đúng: 風邪ですから、今日は（　）ほうがいいです。', ['休んだ', '休む', '休んで', '休み'], 0],
      ['Thể thông thường + でしょう / かもしれません', 'Chắc là ... / Có lẽ ... (xác suất ~50%)', 'Thể thông thường (bỏ だ với A-な/N) + でしょう / かもしれません', 'でしょう thể hiện phỏng đoán có cơ sở; かもしれません diễn tả khả năng không chắc chắn.', '明日は晴れるでしょう。会議に間に合わないかもしれません。', 'Ngày mai chắc trời nắng. Có thể sẽ không kịp họp mất.', 'Thêm だ trước かもしれません (ví dụ 雨だかもしれません là sai).', 'Điền đúng câu phỏng đoán: 彼はまだ来ません。道を間違えた（　）。', ['かもしれません', 'ほうがいいです', 'つもりです', 'てあります'], 0],
    ],
    [
      ['運', 'VẬN', 'ウン', 'はこ-ぶ', 'Vận động, vận chuyển', '辶 (Sước)', 12, [['運動', 'うんどう', 'Vận động'], ['運転', 'うんてん', 'Lái xe']], '毎朝運動しています。', 'Tập thể dục mỗi sáng.'],
      ['動', 'ĐỘNG', 'ドウ', 'うご-く', 'Di chuyển, hoạt động', '力 (Lực)', 11, [['動物', 'どうぶつ', 'Động vật'], ['自動', 'じどう', 'Tự động']], '自動ドアが開きます。', 'Cửa tự động mở ra.'],
    ],
  ],
  [
    33, 'Bài 33: Thể mệnh lệnh (命令形), Cấm chỉ (禁止形) & Ý nghĩa biển báo', 'Đọc hiểu biển báo, quy tắc an toàn và cách giải thích ý nghĩa ký hiệu với 〜という意味です.', 'Biển báo & Quy tắc',
    [
      ['Minh', 'あの「立入禁止」という漢字はどういう意味ですか。', 'あの「たちいりきんし」というかんじはどういういみですか。', 'Chữ Hán "Lập nhập cấm chỉ" kia nghĩa là gì vậy?'],
      ['Sato', '「中に入るな」という意味ですよ。工事中ですから危ないんです。', '「なかにはいるな」といういみですよ。こうじちゅうですからあぶないんです。', 'Nghĩa là "Cấm vào bên trong" đấy. Đang thi công nên nguy hiểm lắm.'],
    ],
    [
      ['逃げる', 'にげる', 'nigeru', 'Chạy trốn, thoát hiểm', 'Động từ II', '火事のときはすぐ逃げろ。', 'Khi có hỏa hoạn hãy thoát ngay.'],
      ['騒ぐ', 'さわぐ', 'sawagu', 'Làm ồn ào', 'Động từ I', '図書館で騒ぐな。', 'Cấm làm ồn trong thư viện.'],
      ['諦める', 'あきらめる', 'akirameru', 'Từ bỏ', 'Động từ II', '最後まで諦めるな！', 'Đừng bỏ cuộc cho đến phút cuối!'],
      ['守る', 'まもる', 'mamoru', 'Tuân thủ, bảo vệ', 'Động từ I', '交通ルールを守りましょう。', 'Hãy tuân thủ luật giao thông.'],
      ['禁止', 'きんし', 'kinshi', 'Nghiêm cấm', 'Danh từ', 'ここは駐車禁止です。', 'Ở đây cấm đỗ xe.'],
      ['非常口', 'ひじょうぐち', 'hijouguchi', 'Lối thoát hiểm', 'Danh từ', '非常口の位置を確認してください。', 'Hãy kiểm tra vị trí lối thoát hiểm.'],
    ],
    [
      ['Thể mệnh lệnh (命令形) & Cấm chỉ (Vる + な)', 'Hãy ...! / Cấm ...!', 'Mệnh lệnh: I(u→e), II(る→ろ), する→しろ, 来る→こい | Cấm chỉ: Vる + な', 'Dùng trong tình huống khẩn cấp, cổ vũ thể thao, biển báo hoặc khẩu lệnh.', '危ない、止まれ！ここに車を止めるな！', 'Nguy hiểm, dừng lại! Cấm đỗ xe ở đây!', 'Dùng thể mệnh lệnh trong hội thoại lịch sự hằng ngày (rất bất lịch sự).', 'Chia thể cấm chỉ của 入る (vào): 立入禁止は「入る（　）」という意味です。', ['な', 'ろ', 'よ', 'ない'], 0],
      ['X は Y という意味です', 'X có nghĩa là Y', 'Từ/Biển báo + は + Giải thích + という + 意味です', 'Dùng để giải thích nghĩa của một từ, chữ Kanji hoặc ký hiệu biển báo.', '「使用禁止」は「使うな」という意味です。', '"Sử dụng cấm chỉ" có nghĩa là "Không được sử dụng".', 'Thiếu という trước 意味です.', 'Hoàn thành câu giải thích biển báo: 「禁煙」はたばこを吸うな（　）意味です。', ['という', 'と思う', 'と言った', 'と聞く'], 0],
    ],
    [
      ['禁', 'CẤM', 'キン', '—', 'Cấm đoán', '示 (Thị)', 13, [['禁止', 'きんし', 'Cấm chỉ'], ['禁煙', 'きんえん', 'Cấm hút thuốc']], '撮影は禁止されています。', 'Nghiêm cấm quay phim chụp ảnh.'],
      ['止', 'CHỈ', 'シ', 'と-まる, や-める', 'Dừng lại, ngừng', '止 (Chỉ)', 4, [['中止', 'ちゅうし', 'Hủy bỏ'], ['禁止', 'きんし', 'Nghiêm cấm']], '雨で試合が中止になりました。', 'Trận đấu bị hủy vì mưa.'],
    ],
  ],
  [
    34, 'Bài 34: Làm theo hướng dẫn (とおりに), Sau khi (あとで) & Kèm theo (ないで)', 'Thực hiện đúng theo mẫu hướng dẫn ~とおりに, trình tự ~あとで và trạng thái đi kèm ~て/~ないで.', 'Hướng dẫn & Thao tác',
    [
      ['Sensei', '私が今やったとおりに、画面のボタンを押してください。', 'わたしがいまやったとおりに、がめんのぼたんをおしてください。', 'Hãy bấm nút trên màn hình đúng như thầy vừa làm nhé.'],
      ['Minh', 'はい、説明書を読んだあとで、自分で設定してみます。', 'はい、せつめいしょをよんだあとで、じぶんでせっていしてみます。', 'Vâng ạ, sau khi đọc hướng dẫn xong em sẽ tự cài đặt thử.'],
    ],
    [
      ['磨く', 'みがく', 'migaku', 'Đánh (răng), mài giũa', 'Động từ I', '毎朝歯を磨きます。', 'Mỗi sáng đánh răng.'],
      ['組み立てる', 'くみたてる', 'kumitateru', 'Lắp ráp', 'Động từ II', '図面のとおりにロボットを組み立てます。', 'Lắp ráp robot theo đúng bản vẽ.'],
      ['折る', 'おる', 'oru', 'Gấp (giấy), bẻ gãy', 'Động từ I', '説明書のとおりに折り紙を折ります。', 'Gấp giấy Origami theo đúng hướng dẫn.'],
      ['気がつく', 'きがつく', 'ki ga tsuku', 'Nhận ra, để ý thấy', 'Động từ I', '間違いに気がつきました。', 'Tôi đã nhận ra lỗi sai.'],
      ['説明書', 'せつめいしょ', 'setsumeisho', 'Sách hướng dẫn sử dụng', 'Danh từ', '説明書をよく読んでください。', 'Hãy đọc kỹ sách hướng dẫn.'],
      ['線', 'せん', 'sen', 'Đường kẻ, tuyến đường', 'Danh từ', '線のとおりに切ってください。', 'Hãy cắt theo đúng đường kẻ.'],
    ],
    [
      ['Vた / Vる / Nの + とおりに', 'Đúng theo như ...', 'Vた/Vる + とおりに | Danh từ + の + とおりに', 'Làm chính xác theo lời nói, thao tác mẫu hoặc tài liệu hướng dẫn.', '先生が言ったとおりに発音してください。', 'Hãy phát âm đúng như thầy giáo đã nói.', 'Quên trợ từ の sau danh từ trước とおりに.', 'Chọn cách nối đúng: 設計図（　）とおりに作ります。', ['の', 'な', 'に', 'で'], 0],
      ['Vた / Nの + あとで / Vないで V2', 'Sau khi ... / Làm V2 mà không làm V1', 'Vた / Nの + あとで | Vない + で + V2', 'Vたあとで nhấn mạnh trình tự sau khi xong việc 1; Vないで diễn tả trạng thái đi kèm phủ định.', '仕事が終わったあとで、飲みに行きましょう。辞書を見ないで新聞を読みます。', 'Sau khi xong việc đi uống nhé. Đọc báo mà không tra từ điển.', 'Dùng Vる trước あとで (sai, phải dùng Vたあとで!).', 'Điền đúng dạng: 朝ごはんを（　）、大学へ行ってしまいました。', ['食べないで', '食べなくて', '食べないて', '食べてない'], 0],
    ],
    [
      ['説', 'THUYẾT', 'セツ', 'と-く', 'Giải thích, lý thuyết', '言 (Ngôn)', 14, [['説明', 'せつめい', 'Giải thích'], ['小説', 'しょうせつ', 'Tiểu thuyết']], '丁寧に説明します。', 'Giải thích cẩn thận.'],
      ['明', 'MINH', 'メイ, ミョウ', 'あか-るい', 'Sáng sủa, rõ ràng', '日 (Nhật)', 8, [['明日', 'あした', 'Ngày mai'], ['説明', 'せつめい', 'Giải thích']], '明るい教室で学びます。', 'Học trong phòng học sáng sủa.'],
    ],
  ],
  [
    35, 'Bài 35: Thể điều kiện ば (条件形), なら & Càng ... càng ...', 'Chia thể điều kiện ば, dùng なら nhận chủ đề từ người nghe và cấu trúc ~ば~ほど (càng... càng...).', 'Điều kiện nâng cao',
    [
      ['An', '日本語の単語を早く覚えるコツはありますか。', 'にほんごのたんごをはやくおぼえるこつはありますか。', 'Có bí quyết nào nhớ từ vựng tiếng Nhật nhanh không?'],
      ['Minh', '毎日声に出して練習すればするほど、自然に覚えられますよ。', 'まいにちこえにだしてれんしゅうすればするほど、しぜんにおぼえられますよ。', 'Càng luyện đọc thành tiếng mỗi ngày thì càng nhớ tự nhiên đấy.'],
    ],
    [
      ['咲く', 'さく', 'saku', 'Nở (hoa)', 'Động từ I', '春になれば、桜が咲きます。', 'Hễ đến mùa xuân thì hoa anh đào nở.'],
      ['変わる', 'かわる', 'kawaru', 'Thay đổi (tự động từ)', 'Động từ I', '信号が青に変われば、渡れます。', 'Nếu đèn chuyển xanh thì qua đường được.'],
      ['困る', 'こまる', 'komaru', 'Gặp rắc rối, lúng túng', 'Động từ I', '困ったことがあれば、相談してください。', 'Nếu có điều gì khó khăn hãy trao đổi nhé.'],
      ['直す', 'なおす', 'naosu', 'Sửa lại cho đúng', 'Động từ I', 'ここを直せば、完璧です。', 'Chỉ cần sửa chỗ này là hoàn hảo.'],
      ['相談する', 'そうだんする', 'soudan suru', 'Bàn bạc, tham khảo ý kiến', 'Động từ III', '先生に相談すればいいですよ。', 'Bạn nên hỏi ý kiến thầy cô đi.'],
      ['温泉', 'おんせん', 'onsen', 'Suối nước nóng', 'Danh từ', '温泉なら、箱根がおすすめです。', 'Nếu nói về suối nước nóng thì tôi gợi ý Hakone.'],
    ],
    [
      ['Thể điều kiện ば (Vえば / Aければ)', 'Nếu ... thì ...', 'Động từ: u→e+ば | A-い→ければ | Vない→なければ', 'Nêu điều kiện cần thiết để dẫn tới kết quả mong muốn hoặc lời khuyên (〜ばいい).', 'ボタンをクリックすれば、音声が聞けます。', 'Nếu nhấn nút thì có thể nghe âm thanh.', 'Chia sai thể ば của tính từ いい (phải là よければ).', 'Chia thể điều kiện ば của 安い (rẻ): （　）、買います。', ['安ければ', '安いれば', '安くれば', '安えば'], 0],
      ['Vば Vる + ほど / N なら', 'Càng ... càng ... / Nếu nói về N thì...', 'Vば + Vる + ほど | Aければ + Aい + ほど | Chủ đề + なら', 'Biểu thị mức độ tỷ lệ thuận (càng... càng...) và なら dùng để gợi ý theo chủ đề người đối diện vừa nhắc.', '日本語は勉強すればするほど、面白くなります。カメラなら秋葉原が安いです。', 'Tiếng Nhật càng học càng thấy thú vị. Nếu mua máy ảnh thì Akihabara rẻ.', 'Quên lặp lại động từ/tính từ trước ほど.', 'Hoàn thành câu: 練習（　）するほど、上手になります。', ['すれば', 'したら', 'すると', 'して'], 0],
    ],
    [
      ['春', 'XUÂN', 'シュン', 'はる', 'Mùa xuân', '日 (Nhật)', 9, [['青春', 'せいしゅん', 'Thanh xuân'], ['春休み', 'はるやすみ', 'Kỳ nghỉ xuân']], '春に桜が咲きます。', 'Mùa xuân hoa anh đào nở.'],
      ['秋', 'THU', 'シュウ', 'あき', 'Mùa thu', '禾 (Hòa)', 9, [['秋葉原', 'あきはばら', 'Akihabara'], ['春秋', 'しゅんじゅう', 'Xuân thu']], '秋は涼しくて勉強しやすい。', 'Mùa thu mát mẻ dễ học.'],
    ],
  ],
  [
    36, 'Bài 36: Mục đích (~ように) & Thay đổi năng lực (~ようになる)', 'Diễn đạt mục đích với động từ không chủ ý/khả năng (~ように), thay đổi khả năng (~ようになる) và cố gắng duy trì thói quen (~ようにする).', 'Mục đích & Thói quen',
    [
      ['Sensei', '毎日聴解を練習して、かなり聞き取れるようになりましたね。', 'まいにちちょうかいをれんしゅうして、かなりききとれるようになりましたね。', 'Luyện nghe mỗi ngày nên em đã nghe hiểu tốt hơn hẳn rồi đấy.'],
      ['Minh', 'はい！忘れないように、毎日SRSで復習するようにしています。', 'はい！わすれないように、まいにちSRSでふくしゅうするようにしています。', 'Vâng ạ! Để không quên, em luôn cố gắng ôn bằng SRS mỗi ngày.'],
    ],
    [
      ['届く', 'とどく', 'todoku', 'Đến tay, chạm tới', 'Động từ I', '荷物が無事に届きました。', 'Bưu kiện đã đến nơi an toàn.'],
      ['間に合う', 'まにあう', 'maniau', 'Kịp giờ', 'Động từ I', '電車に間に合うように急ぎます。', 'Vội vã để kịp chuyến tàu.'],
      ['慣れる', 'なれる', 'nareru', 'Làm quen với', 'Động từ II', '日本の生活に慣れるようになりました。', 'Đã dần quen với cuộc sống ở Nhật.'],
      ['気をつける', 'きをつける', 'ki o tsukeru', 'Chú ý, cẩn thận', 'Động từ II', 'ミスをしないように気をつけます。', 'Cẩn thận để không mắc lỗi.'],
      ['習慣', 'しゅうかん', 'shuukan', 'Thói quen', 'Danh từ', '毎日学ぶ習慣を作ります。', 'Tạo thói quen học mỗi ngày.'],
      ['努力', 'どりょく', 'doryoku', 'Nỗ lực, cố gắng', 'Danh từ', '努力すれば結果が出ます。', 'Nếu nỗ lực sẽ có kết quả.'],
    ],
    [
      ['V(khả năng/ない/không ý chí) + ように', 'Để có thể ... / Để không bị ...', 'V(thể khả năng / thể ない / tự động từ) + ように + V2', 'Dùng để chỉ mục đích hướng tới trạng thái hoặc khả năng.', '忘れないようにメモを取ります。JLPTに合格できるように毎日勉強します。', 'Ghi chú lại để không quên. Học mỗi ngày để có thể đỗ JLPT.', 'Dùng nhầm ために với động từ thể khả năng hoặc phủ định Vない.', 'Chọn cấu trúc đúng: 後ろの人にも聞こえる（　）、大きい声で話します。', ['ように', 'ために', 'そうに', 'らしい'], 0],
      ['Vる ようになります / Vる・Vない ようにしています', 'Đã trở nên có thể ... / Đang cố gắng duy trì thói quen ...', 'V(khả năng/rút gọn) + ようになる | Vる/Vない + ようにしている', 'ように なる chỉ sự biến chuyển năng lực từ chưa được sang được; ように している chỉ ý thức giữ thói quen.', '漢字が読めるようになりました。毎日三十分日本語を聞くようにしています。', 'Tôi đã có thể đọc được Kanji. Tôi đang duy trì thói quen nghe tiếng Nhật 30 phút mỗi ngày.', 'Nhầm lẫn giữa ようになる (thay đổi trạng thái) và ようにする (chủ động cố gắng).', 'Chọn câu diễn tả "Tôi đang cố gắng không thức khuya": 夜遅くまで（　）ようにしています。', ['起きない', '起きた', '起きて', '起きるな'], 0],
    ],
    [
      ['習', 'TẬP', 'シュウ', 'なら-う', 'Học tập, luyện tập', '羽 (Vũ)', 11, [['練習', 'れんしゅう', 'Luyện tập'], ['復習', 'ふくしゅう', 'Ôn tập']], '毎日の習慣が力になります。', 'Thói quen mỗi ngày tạo nên sức mạnh.'],
      ['慣', 'QUÁN', 'カン', 'な-れる', 'Quen thuộc, tập quán', '忄 (Tâm đứng)', 14, [['習慣', 'しゅうかん', 'Thói quen'], ['慣れる', 'なれる', 'Quen với']], '新しい環境に慣れました。', 'Đã quen với môi trường mới.'],
    ],
  ],
  [
    37, 'Bài 37: Thể bị động (受身形) & Sự việc bị tác động', 'Chia thể bị động cho 3 nhóm động từ, phân biệt bị động trực tiếp, bị động gián tiếp (phiền toái) và xuất xứ によって.', 'Thể bị động',
    [
      ['An', 'どうしてそんなにうれしそうなんですか。', 'どうしてそんなにうれしそうなんですか。', 'Sao trông cậu vui thế?'],
      ['Minh', '発表会で先生に褒められたんです！努力が認められました。', 'はっぴょうかいでせんせいにほめられたんです！どりょくがみとめられました。', 'Ở buổi thuyết trình mình được thầy khen đấy! Nỗ lực đã được công nhận.'],
    ],
    [
      ['褒める', 'ほめる', 'homeru', 'Khen ngợi', 'Động từ II', '先生に発音を褒められました。', 'Tôi được thầy khen về phát âm.'],
      ['叱る', 'しかる', 'shikaru', 'Mắng, phê bình', 'Động từ I', '遅刻して部長に叱られました。', 'Đi muộn nên bị trưởng phòng mắng.'],
      ['誘う', 'さそう', 'sasou', 'Rủ rê, mời', 'Động từ I', '友達にパーティーに誘われました。', 'Tôi được bạn mời đi tiệc.'],
      ['招待する', 'しょうたいする', 'shoutai suru', 'Mời trang trọng', 'Động từ III', '式典に招待されました。', 'Tôi được mời dự lễ kỷ niệm.'],
      ['発明する', 'はつめいする', 'hatsumei suru', 'Phát minh', 'Động từ III', '新しい技術が発明されました。', 'Công nghệ mới đã được phát minh.'],
      ['輸出する', 'ゆしゅつする', 'yushutsu suru', 'Xuất khẩu', 'Động từ III', '日本の車は世界中へ輸出されています。', 'Ô tô Nhật được xuất khẩu ra toàn thế giới.'],
    ],
    [
      ['Thể bị động (受身形): A は B に V(bị động)', 'A được / bị B làm V', 'I: u→a+れる (う→われる) | II: る→られる | する→される | 来る→来られる', 'Dùng khi chủ ngữ chịu tác động từ người/sự việc khác (cả tích cực lẫn phiền toái).', '電車の中で足を踏まれました。先生に褒められました。', 'Tôi bị giẫm lên chân trên tàu điện. Tôi được thầy khen.', 'Quên dùng に trước tác nhân gây hành động.', 'Chia thể bị động của 褒める (khen): わたしは先生に（　）。', ['褒められました', '褒まれました', '褒めさせました', '褒めました'], 0],
      ['Vật は Người によって V(bị động) / Nguyên liệu から・で', 'Được sáng tạo bởi ai / Làm từ vật liệu gì', 'Tác phẩm/Phát minh + は + Tác giả + によって + V(bị động)', 'Với phát minh, tác phẩm, công trình luôn dùng によって (không dùng に).', 'このシステムはHUSTのエンジニアによって開発されました。', 'Hệ thống này được phát triển bởi kỹ sư Bách khoa.', 'Dùng nhầm に thay cho によって đối với phát minh/tác phẩm.', 'Chọn trợ từ đúng: 『源氏物語』は紫式部（　）書かれました。', ['によって', 'について', 'にとって', 'において'], 0],
    ],
    [
      ['発', 'PHÁT', 'ハツ, ホツ', '—', 'Phát ra, phát minh', '癶 (Bát)', 9, [['発表', 'はっぴょう', 'Phát biểu'], ['発明', 'はつめい', 'Phát minh']], '研究成果を発表します。', 'Công bố kết quả nghiên cứu.'],
      ['表', 'BIỂU', 'ヒョウ', 'おもて, あらわ-す', 'Biểu hiện, công bố', '衣 (Y)', 8, [['発表', 'はっぴょう', 'Thuyết trình'], ['予定表', 'よていひょう', 'Bảng lịch trình']], '予定表を確認します。', 'Kiểm tra bảng kế hoạch.'],
    ],
  ],
  [
    38, 'Bài 38: Danh từ hóa động từ với の (Vるのは・Vのが・Vのを)', 'Dùng の để danh từ hóa mệnh đề động từ khi đi với tính từ đánh giá, sở thích, quên/nhớ và nhấn mạnh câu chẻ.', 'Danh từ hóa với の',
    [
      ['Lan', '漢字を覚えるのは大変ですね。', 'かんじをおぼえるのはたいへんですね。', 'Việc nhớ Kanji vất vả thật đấy nhỉ.'],
      ['Minh', 'ええ、でも毎日少しずつ書くのが一番効果的ですよ。', 'ええ、でもまいにちすこしずつかくのがいちばんこうかてきですよ。', 'Ừ, nhưng việc viết từng chút mỗi ngày là hiệu quả nhất đấy.'],
    ],
    [
      ['育てる', 'そだてる', 'sodateru', 'Nuôi dưỡng, trồng trọt', 'Động từ II', '花を育てるのが好きです。', 'Tôi thích việc trồng hoa.'],
      ['運ぶ', 'はこぶ', 'hakobu', 'Vận chuyển, mang vác', 'Động từ I', '重い荷物を運ぶのは大変です。', 'Việc khuân hành lý nặng rất vất vả.'],
      ['整理する', 'せいりする', 'seiri suru', 'Sắp xếp gọn gàng', 'Động từ III', 'データを整理するのを忘れました。', 'Tôi quên mất việc sắp xếp dữ liệu.'],
      ['参加する', 'さんかする', 'sanka suru', 'Tham gia', 'Động từ III', 'コンテストに参加するのは楽しいです。', 'Tham gia cuộc thi rất vui.'],
      ['大切', 'たいせつ', 'taisetsu', 'Quan trọng, trân trọng', 'Tính từ な', '基礎を固めるのが大切です。', 'Củng cố nền tảng là điều quan trọng.'],
      ['効果的', 'こうかてき', 'koukateki', 'Có hiệu quả', 'Tính từ な', '音読するのはとても効果的です。', 'Đọc to thành tiếng rất hiệu quả.'],
    ],
    [
      ['V(る) + のは A です / のが 好き・上手・速い です', 'Việc làm V thì ...', 'V(thể thông thường) + の + は/が + Tính từ', 'Danh từ hóa cả cụm động từ để làm chủ ngữ hoặc đối tượng cho tính từ.', '日本語を話すのは楽しいです。彼女は絵を描くのが上手です。', 'Nói tiếng Nhật rất vui. Cô ấy vẽ tranh rất khéo.', 'Quên の trước は/が (ví dụ 話すは楽しい là sai).', 'Điền từ danh từ hóa đúng: 毎日単語を復習する（　）が大切です。', ['の', 'を', 'に', 'で'], 0],
      ['V(る) + のを 忘れました / 知っていますか', 'Quên làm V / Có biết chuyện ... không?', 'V(thể từ điển) + のを + 忘れました | Mệnh đề thông thường + のを + 知っています', 'Dùng のを trước các ngoại động từ như 忘れる, 知る, 待つ, 手伝う.', 'メールを送るのを忘れてしまいました。', 'Tôi lỡ quên gửi email mất rồi.', 'Dùng Vた thay vì Vる trước のを忘れました khi chưa thực hiện hành động.', 'Chọn dạng đúng: 鍵を（　）のを忘れました。', ['閉める', '閉めた', '閉めて', '閉めます'], 0],
    ],
    [
      ['重', 'TRỌNG', 'ジュウ, チョウ', 'おも-い, かさ-ねる', 'Nặng nề, quan trọng', '里 (Lý)', 9, [['重要', 'じゅうよう', 'Quan trọng'], ['体重', 'たいじゅう', 'Cân nặng']], '重要なポイントを確認します。', 'Kiểm tra điểm quan trọng.'],
      ['軽', 'KHINH', 'ケイ', 'かる-い', 'Nhẹ nhàng', '車 (Xa)', 12, [['軽量', 'けいりょう', 'Trọng lượng nhẹ'], ['気軽', 'きがる', 'Thoải mái']], 'このパソコンは軽いです。', 'Máy tính này rất nhẹ.'],
    ],
  ],
  [
    39, 'Bài 39: Nguyên nhân cảm xúc (~て) & Nguyên nhân khách quan (~ので)', 'Diễn tả lý do gây cảm xúc bằng thể て và trình bày nguyên nhân lịch sự, khách quan bằng ~ので.', 'Nguyên nhân mềm mại',
    [
      ['Minh', '合格の知らせを聞いて、本当に安心しました。', 'ごうかくのしらせをきいて、ほんとうにあんしんしました。', 'Nghe tin đỗ kỳ thi mình thực sự nhẹ nhõm.'],
      ['An', 'おめでとう！今日は用事があるので、また週末にお祝いしましょう。', 'おめでとう！きょうはようじがあるので、またしゅうまつにおいわいしましょう。', 'Chúc mừng nhé! Hôm nay mình có việc bận nên cuối tuần ăn mừng sau nha.'],
    ],
    [
      ['安心する', 'あんしんする', 'anshin suru', 'Yên tâm, nhẹ nhõm', 'Động từ III', '無事で安心しました。', 'Mọi thứ bình an nên tôi yên tâm rồi.'],
      ['驚く', 'おどろく', 'odoroku', 'Ngạc nhiên, bất ngờ', 'Động từ I', 'ニュースを聞いて驚きました。', 'Nghe tin tức tôi rất ngạc nhiên.'],
      ['がっかりする', 'がっかりする', 'gakkari suru', 'Thất vọng', 'Động từ III', '結果を見て少しがっかりしました。', 'Xem kết quả hơi thất vọng chút.'],
      ['遅刻する', 'ちこくする', 'chikoku suru', 'Đi học/đi làm muộn', 'Động từ III', '渋滞で遅刻してすみません。', 'Xin lỗi vì tắc đường nên đến muộn.'],
      ['欠席する', 'けっせきする', 'kesseki suru', 'Vắng mặt', 'Động từ III', '熱があるので、授業を欠席します。', 'Vì bị sốt nên em xin nghỉ tiết học.'],
      ['複雑', 'ふくざつ', 'fukuzatsu', 'Phức tạp', 'Tính từ な', '問題が複雑なので時間がかかります。', 'Vấn đề phức tạp nên tốn thời gian.'],
    ],
    [
      ['Vて / Aくて / Aな・Nで + Cảm xúc / Khả năng phủ định', 'Vì ... nên cảm thấy ... / không thể ...', 'Vて / Vなくて / Aくて / Nで + 嬉しい・驚いた・安心した・すみません', 'Vế sau chỉ cảm xúc tự nhiên, lời xin lỗi hoặc trạng thái không thể (không dùng ý chí).', '皆さんに会えて嬉しいです。道が混んでいて遅れました。', 'Gặp được mọi người tôi rất vui. Đường tắc nên tôi đến muộn.', 'Dùng mệnh đề cầu khiến/ý chí sau thể て chỉ nguyên nhân.', 'Hoàn thành câu: 知らせを（　）、とても安心しました。', ['聞いて', '聞くので', '聞いたら', '聞けば'], 0],
      ['Thể thông thường + ので', 'Vì ... nên ... (khách quan, lịch sự)', 'V/A-い(thông thường) + ので | A-な/N + な + ので', 'Mềm mại và trang trọng hơn から, rất hay dùng khi xin phép hoặc giải thích trong công việc.', '気分が悪いので、先に帰ってもいいですか。', 'Vì thấy không khỏe nên tôi về trước được không ạ?', 'Quên thêm な sau danh từ và tính từ đuôi な trước ので.', 'Điền dạng đúng trước ので: 今日は雨（　）ので、家で勉強します。', ['な', 'だ', 'の', 'に'], 0],
    ],
    [
      ['安', 'AN', 'アン', 'やす-い', 'An tâm, giá rẻ', '宀 (Miên)', 6, [['安心', 'あんしん', 'An tâm'], ['安全', 'あんぜん', 'An toàn']], '安全第一で作業します。', 'Làm việc an toàn là trên hết.'],
      ['心', 'TÂM', 'シン', 'こころ', 'Trái tim, tấm lòng', '心 (Tâm)', 4, [['安心', 'あんしん', 'Yên tâm'], ['熱心', 'ねっしん', 'Nhiệt huyết']], '心を込めて作りました。', 'Làm bằng cả tấm lòng.'],
    ],
  ],
  [
    40, 'Bài 40: Câu hỏi lồng trong câu (~か / ~かどうか) & Làm thử (~てみます)', 'Lồng câu hỏi có từ để hỏi (~か) hoặc câu hỏi đúng/sai (~かどうか) vào giữa câu và thử làm gì với ~てみます.', 'Câu hỏi gián tiếp & Thử nghiệm',
    [
      ['An', '次のJLPTに受かるかどうか、少し不安なんです。', 'つぎのJLPTにうかるかどうか、すこしふあんなんです。', 'Mình hơi lo không biết kỳ JLPT tới có đỗ hay không.'],
      ['Minh', 'まず模擬試験を受けてみましょう。今の実力が分かりますよ。', 'まずもぎしけんをうけてみましょう。いまのじつりょくがわかりますよ。', 'Trước hết hãy làm thử đề thi mô phỏng đi. Sẽ biết thực lực hiện tại ngay.'],
    ],
    [
      ['数える', 'かぞえる', 'kazoeru', 'Đếm', 'Động từ II', '何人参加するか数えてください。', 'Hãy đếm xem có mấy người tham gia.'],
      ['測る', 'はかる', 'hakaru', 'Đo lường', 'Động từ I', '時間を測ってみましょう。', 'Hãy bấm giờ đo thử xem.'],
      ['確かめる', 'たしかめる', 'tashikameru', 'Kiểm tra xác nhận lại', 'Động từ II', '間違いがないかどうか確かめます。', 'Kiểm tra lại xem có sai sót không.'],
      ['合う', 'あう', 'au', 'Vừa vặn, phù hợp', 'Động từ I', 'サイズがこの服に合うか着てみます。', 'Mặc thử xem cỡ áo này có vừa không.'],
      ['実力', 'じつりょく', 'jitsuryoku', 'Thực lực, năng lực thật', 'Danh từ', 'テストで実力を試してみます。', 'Thử kiểm tra thực lực qua bài thi.'],
      ['不安', 'ふあん', 'fuan', 'Bất an, lo lắng', 'Tính từ な', '最初は少し不安でした。', 'Ban đầu tôi hơi lo lắng một chút.'],
    ],
    [
      ['[Câu hỏi từ để hỏi] + か / [Thể thông thường] + かどうか', 'Xem ... là gì / Xem có ... hay không', 'Từ để hỏi + Thể thông thường(bỏ だ) + か | Thể thông thường(bỏ だ) + かどうか', 'Biến câu hỏi thành tân ngữ của các động từ như 分かる, 調べる, 確かめる, 聞く.', 'いつ結果が出るか知っていますか。彼が来るかどうか分かりません。', 'Bạn có biết bao giờ có kết quả không? Tôi không biết anh ấy có đến hay không.', 'Giữ だ trước か/かどうか với danh từ hoặc tính từ な.', 'Chọn cấu trúc đúng: 明日雨が降る（　）天気予報を見ます。', ['かどうか', 'ことか', 'のか', 'からか'], 0],
      ['Vて みます', 'Làm thử V xem sao', 'Động từ thể て + みます', 'Thử trải nghiệm hoặc kiểm chứng kết quả của một hành động.', 'この新しいアプリを使ってみてください。', 'Hãy dùng thử ứng dụng mới này xem sao.', 'Nhầm lẫn ý nghĩa với 見る (nhìn).', 'Hoàn thành câu: 分からなくても、まず自分で考えて（　）。', ['みます', 'あります', 'しまいます', 'おきます'], 0],
    ],
    [
      ['試', 'THÍ', 'シ', 'ため-す, こころ-みる', 'Thử nghiệm, thi cử', '言 (Ngôn)', 13, [['試験', 'しけん', 'Kỳ thi'], ['試合', 'しあい', 'Trận đấu']], '新しい方法を試します。', 'Thử phương pháp mới.'],
      ['確', 'XÁC', 'カク', 'たし-か', 'Chính xác, xác nhận', '石 (Thạch)', 15, [['確認', 'かくにん', 'Xác nhận'], ['正確', 'せいかく', 'Chính xác']], '予定を確認しました。', 'Đã xác nhận lịch trình.'],
    ],
  ],
  [
    41, 'Bài 41: Cho nhận kính ngữ (いただきます・くださいます・やります)', 'Nâng cấp các động từ cho nhận sang kính ngữ giao tiếp với thầy cô, cấp trên và khách hàng.', 'Cho nhận trang trọng',
    [
      ['Minh', '先生、推薦状を書いてくださって、本当にありがとうございます。', 'せんせい、すいせんじょうをかいてくださって、ほんとうにありがとうございます。', 'Thầy ơi, em vô cùng cảm ơn thầy đã viết thư giới thiệu cho em ạ.'],
      ['Sensei', 'いいえ、日本へ行っても元気に頑張ってくださいね。', 'いいえ、にほんへいってもげんきにがんばってくださいね。', 'Không có gì, sang Nhật nhớ giữ sức khỏe và cố gắng nhé.'],
    ],
    [
      ['いただく', 'いただく', 'itadaku', 'Nhận từ (bề trên — khiêm nhường của もらう)', 'Động từ I', '先生からアドバイスをいただきました。', 'Em đã nhận được lời khuyên từ thầy.'],
      ['くださる', 'くださる', 'kudasaru', 'Cho tôi (bề trên — tôn kính của くれる)', 'Động từ I', '部長が資料をくださいました。', 'Trưởng phòng đã cho tôi tài liệu.'],
      ['やる', 'やる', 'yaru', 'Cho (cấp dưới, cây cối, động vật)', 'Động từ I', '毎朝花に水をやります。', 'Mỗi sáng tôi tưới nước cho hoa.'],
      ['招待', 'しょうたい', 'shoutai', 'Lời mời', 'Danh từ', '結婚式にご招待いただきました。', 'Tôi vinh dự được mời dự lễ cưới.'],
      ['お祝い', 'おいわい', 'oiwai', 'Mừng, quà chúc mừng', 'Danh từ', '合格のお祝いをいただきました。', 'Tôi nhận được quà mừng thi đỗ.'],
      ['推薦状', 'すいせんじょう', 'suisenjou', 'Thư giới thiệu', 'Danh từ', '教授に推薦状を書いていただきました。', 'Em nhờ giáo sư viết giúp thư giới thiệu.'],
    ],
    [
      ['Bề trên が Vて くださいます / Bề trên に Vて いただきます', 'Bề trên làm giúp tôi / Em được bề trên làm giúp', 'Chủ ngữ(bề trên) が Vてくださいます | 私は Bề trên に Vていただきます', 'Thể hiện sự kính trọng và biết ơn sâu sắc khi nhận sự giúp đỡ từ cấp trên/thầy cô.', '社長が空港まで送ってくださいました。先生に論文を見ていただきました。', 'Giám đốc đã đưa tôi ra sân bay. Em đã được thầy xem giúp luận văn.', 'Dùng nhầm くださいます (hướng về mình) thành いただきます.', 'Chọn câu kính ngữ đúng: 先生に日本語を教えて（　）。', ['いただきました', 'さしあげました', 'やりました', 'あげました'], 0],
      ['Vて くださいませんか / Vて いただけませんか', 'Nhờ vả bề trên lịch sự', 'Vて + くださいませんか / いただけませんか', 'Dùng trong giao tiếp công sở, email xin hướng dẫn.', 'お時間のあるときにご確認いただけませんか。', 'Khi nào có thời gian xin thầy xác nhận giúp em được không ạ?', 'Dùng Vてください trực tiếp với khách hàng hoặc sếp lớn.', 'Chọn cách viết email lịch sự: 添付ファイルを見て（　）。', ['いただけませんか', 'くれないか', 'もらうか', 'やるか'], 0],
    ],
    [
      ['祝', 'CHÚC', 'シュク', 'いわ-う', 'Chúc mừng', '示 (Thị)', 9, [['お祝い', 'おいわい', 'Chúc mừng'], ['祝日', 'しゅくじつ', 'Ngày lễ']], '合格をみんなでお祝いします。', 'Mọi người cùng chúc mừng đỗ kỳ thi.'],
      ['礼', 'LỄ', 'レイ', '—', 'Lễ nghi, lời cảm ơn', '示 (Thị)', 5, [['お礼', 'おれい', 'Lời cảm ơn'], ['失礼', 'しつれい', 'Thất lễ']], 'お礼のメールを送ります。', 'Gửi email cảm ơn.'],
    ],
  ],
  [
    42, 'Bài 42: Mục đích ý chí (~ために) & Công dụng (~のに)', 'Phân biệt mục đích mang ý chí chủ động ~ために với ~ように, và nêu công dụng/đánh giá với ~のに.', 'Mục đích & Công dụng',
    [
      ['An', 'どうして毎日こんなに早く起きるんですか。', 'どうしてまいにちこんなにはやくおきるんですか。', 'Sao ngày nào bạn cũng dậy sớm thế?'],
      ['Minh', '日本へ留学するために貯金と勉強をしているんです。このアプリは単語を覚えるのにとても便利です。', 'にほんへりゅうがくするためにちょきんとべんきょうをしているんです。このあぷりはたんごをおぼえるのにとてもべんりです。', 'Mình đang tiết kiệm và học để đi du học Nhật. App này rất tiện cho việc nhớ từ vựng.'],
    ],
    [
      ['包む', 'つつむ', 'tsutsumu', 'Gói, bọc lại', 'Động từ I', 'プレゼントをきれいに包みます。', 'Gói quà thật đẹp.'],
      ['沸かす', 'わかす', 'wakasu', 'Đun sôi (nước)', 'Động từ I', 'お茶を入れるためにお湯を沸かします。', 'Đun nước sôi để pha trà.'],
      ['混ぜる', 'まぜる', 'mazeru', 'Trộn lẫn', 'Động từ II', '材料をよく混ぜてください。', 'Hãy trộn đều nguyên liệu.'],
      ['計算する', 'けいさんする', 'keisan suru', 'Tính toán', 'Động từ III', 'データを計算するのにソフトを使います。', 'Dùng phần mềm để tính toán dữ liệu.'],
      ['貯金', 'ちょきん', 'chokin', 'Tiết kiệm tiền', 'Danh từ', '将来のために貯金しています。', 'Đang tiết kiệm tiền cho tương lai.'],
      ['目的', 'もくてき', 'mokuteki', 'Mục đích', 'Danh từ', '学習の目的を明確にします。', 'Làm rõ mục đích học tập.'],
    ],
    [
      ['V(る) / Nの + ために', 'Để làm V / Vì N (mục đích chủ động)', 'Động từ ý chí (Vる) + ために | Danh từ + の + ために', 'Hai vế cùng chủ ngữ và động từ trước ために mang ý chí kiểm soát được.', '自分の店を持つために一生懸命働いています。健康のために毎朝走ります。', 'Tôi làm việc chăm chỉ để mở cửa hàng riêng. Chạy bộ mỗi sáng vì sức khỏe.', 'Dùng ために sau động từ thể khả năng hoặc phủ định (phải dùng ように).', 'Điền dạng đúng: 日本の企業で（　）ために、N2を目指しています。', ['働く', '働ける', '働かない', '働いて'], 0],
      ['V(る) + のに + 使う / 便利だ / 時間がかかる', 'Dùng cho việc V / Tiện cho việc V / Tốn ... để làm V', 'V(thể từ điển) + のに + 使う・必要だ・便利だ・かかる', 'Mô tả công dụng của đồ vật hoặc thời gian/chi phí cần thiết cho một việc.', 'このハサミは紙を切るのに使います。N3に合格するのに一年かかりました。', 'Cái kéo này dùng để cắt giấy. Để đỗ N3 mất một năm.', 'Quên の giữa động từ và に.', 'Hoàn thành câu: このツールは漢字を検索する（　）とても便利です。', ['のに', 'ために', 'ように', 'ことに'], 0],
    ],
    [
      ['的', 'ĐÍCH', 'テキ', 'まと', 'Mục tiêu, mang tính', '白 (Bạch)', 8, [['目的', 'もくてき', 'Mục đích'], ['効果的', 'こうかてき', 'Hiệu quả']], '具体的な目標を立てます。', 'Đặt mục tiêu cụ thể.'],
      ['計', 'KẾ', 'ケイ', 'はか-る', 'Đo đạc, kế hoạch', '言 (Ngôn)', 9, [['計画', 'けいかく', 'Kế hoạch'], ['計算', 'けいさん', 'Tính toán']], '学習計画を作ります。', 'Lập kế hoạch học tập.'],
    ],
  ],
  [
    43, 'Bài 43: Trông có vẻ (~そうです) & Đi làm gì rồi quay lại (~てきます)', 'Phán đoán trực quan qua vẻ ngoài ~そうです (sắp xảy ra / trông có vẻ) và hành động đi rồi về ~てきます.', 'Phán đoán trực quan',
    [
      ['Lan', '空が暗くなってきましたよ。今にも雨が降りそうですね。', 'そらがくらくなってきましたよ。いまにもあめがふりそうですね。', 'Trời tối sầm lại rồi kìa. Trông như sắp mưa đến nơi rồi.'],
      ['Minh', '本当だ！ちょっとコンビニで傘を買ってきます。', 'ほんとうだ！ちょっとこんびにでかさをかってきます。', 'Thật đấy! Mình chạy qua cửa hàng tiện lợi mua ô rồi quay lại ngay.'],
    ],
    [
      ['増える', 'ふえる', 'fueru', 'Tăng lên (tự động từ)', 'Động từ II', '留学生がますます増えそうです。', 'Du học sinh có vẻ sẽ ngày càng tăng.'],
      ['減る', 'へる', 'heru', 'Giảm xuống (tự động từ)', 'Động từ I', '作業時間が半分に減りました。', 'Thời gian thao tác giảm một nửa.'],
      ['上がる', 'あがる', 'agaru', 'Tăng lên, nâng lên', 'Động từ I', '物価が上がりそうです。', 'Giá cả có vẻ sắp tăng.'],
      ['下がる', 'さがる', 'sagaru', 'Hạ xuống, giảm xuống', 'Động từ I', '熱が下がりました。', 'Cơn sốt đã hạ rồi.'],
      ['落ちる', 'おちる', 'ochiru', 'Rơi xuống', 'Động từ II', 'ポケットから鍵が落ちそうですよ。', 'Chìa khóa sắp rơi khỏi túi kìa.'],
      ['丈夫', 'じょうぶ', 'joubu', 'Bền chắc, khỏe mạnh', 'Tính từ な', 'このかばんはとても丈夫そうです。', 'Chiếc cặp này trông rất bền chắc.'],
    ],
    [
      ['V(bỏ ます) / A(bỏ い・な) + そうです', 'Sắp sửa V / Trông có vẻ ...', 'V(bỏ ます) + そうです | A-い(bỏ い) + そうです (いい→よさそう, ない→なさそう) | A-な + そうです', 'Phán đoán trực tiếp qua giác quan bên ngoài (chưa trải nghiệm trực tiếp).', 'このケーキはおいしそうですね。今にも雨が降りそうです。', 'Chiếc bánh này trông ngon quá. Trời sắp mưa đến nơi rồi.', 'Chia sai いい thành いそう (phải là よさそう).', 'Chọn dạng đúng của おいしい (trông có vẻ ngon): このラーメンは（　）ですね。', ['おいしそう', 'おいしいそう', 'おいしくそう', 'おいしさそう'], 0],
      ['Vて きます', 'Đi làm V rồi quay trở lại', 'Động từ thể て + きます', 'Đi tới một nơi khác làm việc gì đó xong rồi quay lại chỗ cũ.', 'ちょっとコーヒーを買ってきます。', 'Tôi đi mua cà phê một chút rồi quay lại ngay.', 'Nhầm với ていきます (đi luôn không quay lại điểm xuất phát).', 'Hoàn thành câu: ちょっと手を（　）きます。', ['洗って', '洗うて', '洗いて', '洗った'], 0],
    ],
    [
      ['増', 'TĂNG', 'ゾウ', 'ふ-える, ま-す', 'Gia tăng', '土 (Thổ)', 14, [['増加', 'ぞうか', 'Sự gia tăng'], ['増える', 'ふえる', 'Tăng lên']], '利用者が増えています。', 'Số người dùng đang tăng.'],
      ['減', 'GIẢM', 'ゲン', 'へ-る, へ-らす', 'Giảm bớt', '氵 (Thủy)', 12, [['減少', 'げんしょう', 'Sự sụt giảm'], ['削減', 'さくげん', 'Cắt giảm']], 'ミスを減らします。', 'Giảm thiểu lỗi sai.'],
    ],
  ],
  [
    44, 'Bài 44: Quá mức (~すぎます), Dễ/Khó làm (~やすい/にくい) & Chọn (~にします)', 'Diễn tả vượt ngưỡng ~すぎます, tính chất thao tác ~やすい/にくい, biến đổi trạng thái ~く/にします và quyết định chọn ~にします.', 'Mức độ & Quyết định',
    [
      ['An', 'この辞書アプリはどうですか。', 'このじしょあぷりはどうですか。', 'Ứng dụng từ điển này thế nào?'],
      ['Minh', '画面が見やすくて調べやすいですよ。コーヒーは飲みすぎないように、今日はお茶にします。', 'がめんがみやすくてしらべやすいですよ。こーひーはのみすぎないように、きょうはおちゃにします。', 'Màn hình dễ nhìn và dễ tra cứu lắm. Để tránh uống cà phê quá nhiều, hôm nay mình chọn trà.'],
    ],
    [
      ['泣く', 'なく', 'naku', 'Khóc', 'Động từ I', '感動して泣いてしまいました。', 'Cảm động quá nên đã khóc.'],
      ['笑う', 'わらう', 'warau', 'Cười', 'Động từ I', 'みんなで楽しく笑いました。', 'Mọi người cười nói vui vẻ.'],
      ['乾く', 'かわく', 'kawaku', 'Khô ráo', 'Động từ I', '今日は洗濯物が乾きやすいです。', 'Hôm nay quần áo dễ khô.'],
      ['濡れる', 'ぬれる', 'nureru', 'Bị ướt', 'Động từ II', '雨で服が濡れてしまいました。', 'Quần áo bị ướt vì mưa.'],
      ['安心', 'あんしん', 'anshin', 'An tâm', 'Danh từ', '操作が分かりやすいので安心です。', 'Thao tác dễ hiểu nên rất yên tâm.'],
      ['量', 'りょう', 'ryou', 'Số lượng, khối lượng', 'Danh từ', 'ご飯の量を少し少なくしてください。', 'Xin giảm lượng cơm đi một chút.'],
    ],
    [
      ['V(bỏ ます) / A(bỏ い・な) + すぎます', 'Làm quá mức / Quá ...', 'V(bỏ ます) + すぎる | A-い(bỏ い) / A-な + すぎる', 'Thường mang sắc thái vượt quá giới hạn tốt (quá đắt, ăn quá nhiều, khó quá).', '昨日は食べすぎました。この問題は難しすぎます。', 'Hôm qua tôi ăn nhiều quá. Bài này khó quá mức.', 'Giữ lại い khi ghép tính từ đuôi い với すぎる.', 'Chọn dạng đúng: 昨夜遅くまで勉強し（　）眠いです。', ['すぎて', 'すぎるて', 'すぎって', 'すぎで'], 0],
      ['V(bỏ ます) + やすい / にくい | N にします', 'Dễ làm V / Khó làm V | Quyết định chọn N', 'V(bỏ ます) + やすい/にくい (chia như tính từ い) | Danh từ + にします', 'Đánh giá mức độ dễ/khó thực hiện thao tác và chốt lựa chọn khi gọi món/mua hàng.', 'このペンは書きやすいです。昼ごはんはラーメンにします。', 'Chiếc bút này rất dễ viết. Bữa trưa tôi chọn mì Ramen.', 'Dùng nhầm thể từ điển Vる trước やすい/にくい.', 'Hoàn thành câu: この漢字は画数が多くて（　）です。', ['覚えにくい', '覚えるにくい', '覚えてにくい', '覚えにく'], 0],
    ],
    [
      ['易', 'DỊCH', 'イ, エキ', 'やさ-しい', 'Dễ dàng, trao đổi', '日 (Nhật)', 8, [['簡単容易', 'ようい', 'Dễ dàng'], ['貿易', 'ぼうえき', 'Thương mại']], '使いやすいデザインです。', 'Thiết kế dễ sử dụng.'],
      ['難', 'NAN', 'ナン', 'むずか-しい, にく-い', 'Khó khăn, gian nan', '隹 (Chuy)', 18, [['困難', 'こんなん', 'Khó khăn'], ['避難', 'ひなん', 'Lánh nạn']], '困難を乗り越えます。', 'Vượt qua khó khăn.'],
    ],
  ],
  [
    45, 'Bài 45: Trường hợp giả định (場合は) & Tương phản tiếc nuối (のに)', 'Xử lý tình huống khẩn cấp/quy định bằng ~場合は và bày tỏ bất ngờ, tiếc nuối bằng ~のに.', 'Tình huống & Nghịch lý',
    [
      ['Nhân viên', '試験に遅れた場合は、教室に入れません。', 'しけんにおくれたばあいは、きょうしつにはいれません。', 'Trong trường hợp đến muộn giờ thi, thí sinh sẽ không được vào phòng.'],
      ['Minh', 'せっかく早く出たのに、電車が止まってしまいました。', 'せっかくはやくでたのに、でんしゃがとまってしまいました。', 'Mất công ra khỏi nhà sớm vậy mà tàu điện lại bị dừng mất.'],
    ],
    [
      ['謝る', 'あやまる', 'ayamaru', 'Xin lỗi', 'Động từ I', '遅れた場合はすぐ謝りましょう。', 'Trường hợp đến muộn hãy xin lỗi ngay.'],
      ['信じる', 'しんじる', 'shinjiru', 'Tin tưởng', 'Động từ II', '自分の力を信じてください。', 'Hãy tin vào năng lực của bản thân.'],
      ['キャンセルする', 'きゃんせるする', 'kyanseru suru', 'Hủy bỏ (lịch đặt)', 'Động từ III', '行けない場合は前日までにキャンセルします。', 'Nếu không đi được hãy hủy trước một ngày.'],
      ['故障', 'こしょう', 'koshou', 'Hỏng hóc (máy móc)', 'Danh từ', '故障した場合は連絡してください。', 'Trường hợp máy hỏng xin hãy liên hệ.'],
      ['緊急', 'きんきゅう', 'kinkyuu', 'Khẩn cấp', 'Danh từ', '緊急の場合はこのボタンを押します。', 'Trường hợp khẩn cấp hãy bấm nút này.'],
      ['せっかく', 'せっかく', 'sekkaku', 'Mất công, khó khăn lắm mới', 'Phó từ', 'せっかく作ったのに食べてくれません。', 'Mất công nấu vậy mà họ không ăn.'],
    ],
    [
      ['Vる / Vた / Vない / A / Nの + 場合は', 'Trong trường hợp ... thì ...', 'Vる・Vた・Vない + 場合は | A-い + 場合は | A-な+な / Nの + 場合は', 'Dùng trong quy định, hướng dẫn xử lý sự cố giả định.', '火事の場合はエレベーターを使わないでください。', 'Trong trường hợp hỏa hoạn không được dùng thang máy.', 'Quên の sau danh từ trước 場合は.', 'Điền đúng nối từ: 会議に欠席する（　）は、事前に連絡してください。', ['場合', 'ところ', 'ばかり', 'はず'], 0],
      ['Thể thông thường + のに', 'Mặc dù ... vậy mà ... (bất ngờ, tiếc nuối)', 'V/A-い(thông thường) + のに | A-な/N + な + のに', 'Kết quả ở vế sau trái ngược với kỳ vọng thông thường, mang cảm xúc tiếc nuối hoặc trách móc.', '毎日勉強したのに、テストができませんでした。', 'Mặc dù học mỗi ngày vậy mà vẫn không làm được bài thi.', 'Quên な sau danh từ hoặc tính từ đuôi な trước のに.', 'Chọn liên từ đúng: 日曜日（　）のに、会社へ行かなければなりません。', ['な', 'だ', 'の', 'で'], 0],
    ],
    [
      ['場', 'TRƯỜNG', 'ジョウ', 'ば', 'Địa điểm, trường hợp', '土 (Thổ)', 12, [['場合', 'ばあい', 'Trường hợp'], ['場所', 'ばしょ', 'Địa điểm']], '集合場所を確認します。', 'Xác nhận điểm tập trung.'],
      ['合', 'HỢP', 'ゴウ, ガツ', 'あ-う', 'Phù hợp, hợp lại', '口 (Khẩu)', 6, [['合格', 'ごうかく', 'Thi đỗ'], ['場合', 'ばあい', 'Trường hợp']], 'N4に合格しました。', 'Tôi đã đỗ N4.'],
    ],
  ],
  [
    46, 'Bài 46: Đúng lúc (~ところ), Vừa mới (~ばかり) & Chắc chắn (~はず)', 'Phân biệt chính xác 3 mốc thời điểm với ところ (sắp/đang/vừa xong), cảm giác vừa mới ~たばかり và suy luận có căn cứ ~はずです.', 'Mốc thời điểm & Suy luận',
    [
      ['An', 'レポートはもう終わりましたか。', 'れぽーとはもうおわりましたか。', 'Báo cáo đã xong chưa?'],
      ['Minh', 'ちょうど今終わったところです！メールを送ったので、もう届いているはずです。', 'ちょうどいまおわったところです！めーるをおくったので、もうとどいているはずです。', 'Mình vừa đúng lúc làm xong xong! Đã gửi email rồi nên chắc chắn đã tới rồi.'],
    ],
    [
      ['渡す', 'わたす', 'watasu', 'Trao tay, đưa cho', 'Động từ I', '今、書類を渡したところです。', 'Tôi vừa mới trao tài liệu xong.'],
      ['帰ってくる', 'かえってくる', 'kaette kuru', 'Quay trở về', 'Động từ III', '彼はさっき帰ってきたばかりです。', 'Cậu ấy vừa mới về ban nãy.'],
      ['届く', 'とどく', 'todoku', 'Đến tay', 'Động từ I', '今日中に荷物が届くはずです。', 'Chắc chắn hôm nay hàng sẽ đến.'],
      ['焼く', 'やく', 'yaku', 'Nướng', 'Động từ I', 'パンが今焼けたところです。', 'Bánh mì vừa nướng xong tức thì.'],
      ['ちょうど', 'ちょうど', 'choudo', 'Đúng lúc, vừa tròn', 'Phó từ', 'ちょうど今から出かけるところです。', 'Đúng lúc tôi chuẩn bị ra ngoài.'],
      ['さっき', 'さっき', 'sakki', 'Vừa ban nãy', 'Phó từ', 'さっき昼ごはんを食べたばかりです。', 'Tôi vừa mới ăn trưa lúc nãy.'],
    ],
    [
      ['Vる / Vている / Vた + ところです | Vた + ばかりです', 'Sắp / Đang / Vừa đúng lúc xong | Cảm giác vừa mới', 'Vる(sắp) / Vている(đang) / Vた(vừa mới tức thì) + ところです | Vた + ばかりです', 'Vたところです nhấn mạnh thời gian vật lý vừa xong ngay lập tức; Vたばかり nhấn mạnh cảm nhận chủ quan (có thể đã vài tháng).', 'これから食べるところです。去年日本へ来たばかりです。', 'Bây giờ tôi chuẩn bị ăn. Tôi mới sang Nhật năm ngoái thôi.', 'Dùng Vたところです cho việc xảy ra từ nhiều tháng trước.', 'Chọn câu đúng cho "Tôi vừa mới vào công ty tháng trước": 先月会社に（　）。', ['入ったばかりです', '入るところです', '入っているところです', '入るばかりです'], 0],
      ['Thể thông thường + はずです', 'Chắc hẳn là ... (suy luận có cơ sở)', 'V/A-い(thông thường) + はずです | A-な+な / Nの + はずです', 'Dựa trên lịch trình, quy luật hoặc bằng chứng rõ ràng để khẳng định khả năng rất cao.', '彼は日本に五年住んでいたので、日本語が上手なはずです。', 'Anh ấy sống ở Nhật 5 năm rồi nên chắc hẳn giỏi tiếng Nhật lắm.', 'Dùng はずです cho phỏng đoán vô căn cứ.', 'Điền cấu trúc suy luận có căn cứ: 毎日練習しているから、合格できる（　）。', ['はずです', 'ところです', 'ばかりです', 'そうです'], 0],
    ],
    [
      ['届', 'GIỚI', 'トド', 'とど-く, とど-ける', 'Đưa tới, đến tay', '尸 (Thi)', 8, [['お届け', 'おとどけ', 'Giao hàng'], ['届く', 'とどく', 'Đến nơi']], '手紙が届きました。', 'Thư đã đến nơi.'],
      ['渡', 'ĐỘ', 'ト', 'わた-る, わた-す', 'Băng qua, trao tay', '氵 (Thủy)', 12, [['渡す', 'わたす', 'Trao cho'], ['譲渡', 'じょうと', 'Chuyển nhượng']], '名刺を渡します。', 'Trao danh thiếp.'],
    ],
  ],
  [
    47, 'Bài 47: Nghe nói (~そうです) & Hình như (~ようです)', 'Phân biệt rạch ròi そうです truyền đạt tin nghe được (đi sau thể thông thường) với そうです nhìn thấy (Bài 43) và suy đoán ようです.', 'Truyền đạt & Suy đoán',
    [
      ['Lan', '天気予報によると、週末は台風が来るそうですよ。', 'てんきよほうによると、しゅうまつはたいふうがくるそうですよ。', 'Theo dự báo thời tiết, nghe nói cuối tuần sẽ có bão đấy.'],
      ['Minh', 'そうですか。外で強い風が吹いているようですね。', 'そうですか。そとでつよいかぜがふいているようですね。', 'Thế à. Có vẻ ngoài trời gió đang thổi mạnh rồi đấy.'],
    ],
    [
      ['集まる', 'あつまる', 'atsumaru', 'Tập trung lại', 'Động từ I', '会場にたくさんの人が集まっているようです。', 'Có vẻ rất nhiều người đang tập trung ở hội trường.'],
      ['別れる', 'わかれる', 'wakareru', 'Chia tay, tách ra', 'Động từ II', '卒業後、友達と別れました。', 'Sau tốt nghiệp tôi chia tay bạn bè.'],
      ['予報', 'よほう', 'yohou', 'Dự báo', 'Danh từ', '天気予報によると明日は晴れだそうです。', 'Theo dự báo thời tiết nghe nói mai nắng.'],
      ['声', 'こえ', 'koe', 'Giọng nói, tiếng nói', 'Danh từ', '廊下で先生の声がします。', 'Ngoài hành lang có tiếng thầy giáo.'],
      ['匂い', 'におい', 'nioi', 'Mùi hương', 'Danh từ', '台所からいい匂いがします。', 'Từ bếp tỏa ra mùi thơm dễ chịu.'],
      ['ニュース', 'にゅーす', 'nyuusu', 'Tin tức', 'Danh từ', 'ニュースによると経済が回復しているそうです。', 'Theo tin tức nghe nói kinh tế đang phục hồi.'],
    ],
    [
      ['[Nguồn] によると、Thể thông thường + そうです', 'Theo ..., nghe nói rằng ...', 'Thể thông thường (A-な/N + だ) + そうです', 'Truyền đạt lại thông tin đọc được hoặc nghe được từ nguồn khác (không chia phủ định ở そうです).', '新聞によると、来月から電車賃が上がるそうです。', 'Theo báo chí, nghe nói tháng sau giá vé tàu sẽ tăng.', 'Bỏ い/な của tính từ (lẫn với そうです "trông có vẻ" ở Bài 43).', 'Chọn câu truyền đạt tin nghe nói đúng: 天気予報によると、明日は（　）そうです。', ['寒い', '寒', '寒く', '寒さ'], 0],
      ['Thể thông thường + ようです', 'Có vẻ như / Hình như ... (suy đoán qua giác quan/chứng cứ)', 'V/A-い(thông thường) + ようです | A-な+な / Nの + ようです', 'Nêu suy đoán chủ quan dựa trên dấu hiệu mắt thấy, tai nghe, mùi vị.', '電気が消えているので、誰もいないようです。', 'Đèn tắt rồi nên hình như không có ai ở nhà.', 'Dùng だ trước ようです (phải dùng な/の).', 'Hoàn thành câu: 彼女は風邪（　）ようです。', ['の', 'だ', 'な', 'に'], 0],
    ],
    [
      ['声', 'THANH', 'セイ', 'こえ', 'Giọng nói, âm thanh', '士 (Sĩ)', 7, [['音声', 'おんせい', 'Âm thanh'], ['大声', 'おおごえ', 'Giọng lớn']], '音声を聞いて復習します。', 'Nghe âm thanh để ôn tập.'],
      ['報', 'BÁO', 'ホウ', 'むく-いる', 'Thông báo, báo cáo', '土 (Thổ)', 12, [['情報', 'じょうほう', 'Thông tin'], ['予報', 'よほう', 'Dự báo']], '最新の情報を調べます。', 'Tra cứu thông tin mới nhất.'],
    ],
  ],
  [
    48, 'Bài 48: Thể sai khiến (使役形) & Xin phép (~させていただけませんか)', 'Chia thể sai khiến (cho phép/bắt làm) và dùng ~させていただけませんか để xin phép làm gì cực kỳ lịch sự.', 'Thể sai khiến',
    [
      ['Minh', '部長、来週の研修に参加させていただけませんか。', 'ぶちょう、らいしゅうのけんしゅうにさんかさせていただけませんか。', 'Trưởng phòng ơi, xin phép cho tôi tham gia khóa đào tạo tuần tới được không ạ?'],
      ['Trưởng phòng', 'いいですよ。ぜひ行かせてあげましょう。', 'いいですよ。ぜひいかせてあげましょう。', 'Được chứ. Nhất định sẽ cho cậu đi.'],
    ],
    [
      ['出張する', 'しゅっちょうする', 'shucchou suru', 'Đi công tác', 'Động từ III', '社長は田中さんを大阪へ出張させました。', 'Giám đốc cử anh Tanaka đi công tác Osaka.'],
      ['自由', 'じゆう', 'jiyuu', 'Tự do', 'Tính từ な', '子供に自由に選ばせます。', 'Để con tự do lựa chọn.'],
      ['厳しい', 'きびしい', 'kibishii', 'Nghiêm khắc, khắt khe', 'Tính từ い', '先生は厳しいですが優しいです。', 'Thầy nghiêm khắc nhưng rất tốt bụng.'],
      ['休ませる', 'やすませる', 'yasumaseru', 'Cho nghỉ ngơi', 'Động từ II', '熱があるので子供を休ませました。', 'Con bị sốt nên tôi cho nghỉ học.'],
      ['研修', 'けんしゅう', 'kenshuu', 'Đào tạo, tập huấn', 'Danh từ', '新人研修に参加します。', 'Tham gia đào tạo nhân viên mới.'],
      ['録音する', 'ろくおんする', 'rokuon suru', 'Ghi âm', 'Động từ III', '自分の発音を録音して確認します。', 'Ghi âm giọng đọc để tự đối chiếu.'],
    ],
    [
      ['Thể sai khiến (使役形): A は B に/を V(sai khiến)', 'A bắt / cho phép B làm V', 'I: u→a+せる (う→わせる) | II: る→させる | する→させる | 来る→来させる', 'Với tự động từ dùng B を (hoặc に nếu cho phép); với ngoại động từ đã có tân ngữ を thì dùng B に.', '母は弟に野菜を食べさせました。父は私を留学させてくれました。', 'Mẹ bắt em trai ăn rau. Bố đã cho phép tôi đi du học.', 'Dùng hai trợ từ を trong cùng câu sai khiến (phải đổi người bị sai sang に).', 'Chia thể sai khiến của 行く: 部長は私を東京へ（　）。', ['行かせました', '行かれました', '行けました', '行きました'], 0],
      ['V(sai khiến て) + いただけませんか', 'Xin hãy cho phép tôi được làm V', 'Động từ thể sai khiến chia て + いただけませんか', 'Mẫu xin phép cực kỳ lịch sự trong công ty Nhật Bản.', '具合が悪いので、今日は早退させていただけませんか。', 'Vì trong người không khỏe, xin phép cho tôi về sớm hôm nay được không ạ?', 'Nhầm sang thể bị động thay vì thể sai khiến.', 'Chọn câu xin phép nghỉ lịch sự: 明日、一日（　）いただけませんか。', ['休ませて', '休まれて', '休んで', '休めて'], 0],
    ],
    [
      ['使', 'SỬ', 'シ', 'つか-う', 'Sử dụng, sai khiến', '亻 (Nhân đứng)', 8, [['使用', 'しよう', 'Sử dụng'], ['大使館', 'たいしかん', 'Đại sứ quán']], '正しい敬語を使います。', 'Sử dụng kính ngữ đúng.'],
      ['役', 'DỊCH', 'ヤク, エキ', '—', 'Vai trò, công dụng', '彳 (Xích)', 7, [['役に立つ', 'やくにたつ', 'Có ích'], ['役割', 'やくわり', 'Vai trò']], '自分の役割を果たします。', 'Hoàn thành vai trò của mình.'],
    ],
  ],
  [
    49, 'Bài 49: Tôn kính ngữ (尊敬語) — Nâng cao đối phương', 'Nắm vững 3 cấp độ Tôn kính ngữ: thể bị động kính ngữ, お+Vます+になります và các động từ đặc biệt (いらっしゃる, おっしゃる, 召し上がる...).', 'Tôn kính ngữ',
    [
      ['Lễ tân', 'どちら様でしょうか。ただいま社長はいらっしゃいます。', 'どちらさまでしょうか。ただいましゃちょうはいらっしゃいます。', 'Xin hỏi quý khách là ai ạ? Hiện tại giám đốc đang có mặt ạ.'],
      ['Khách', 'ハノイ工科大学のミンと申します。お待ちしておりました。', 'はのいこうかだいがくのみんともうします。おまちしておりました。', 'Tôi là Minh đến từ ĐH Bách khoa Hà Nội. Tôi xin phép chờ ạ.'],
    ],
    [
      ['いらっしゃる', 'いらっしゃる', 'irassharu', 'Đi / Đến / Ở (tôn kính của 行く・来る・いる)', 'Động từ I', '先生は研究室にいらっしゃいます。', 'Thầy đang ở trong phòng nghiên cứu.'],
      ['召し上がる', 'めしあがる', 'meshiagaru', 'Ăn / Uống (tôn kính của 食べる・飲む)', 'Động từ I', 'どうぞ温かいお茶を召し上がってください。', 'Xin mời ngài dùng trà nóng ạ.'],
      ['おっしゃる', 'おっしゃる', 'ossharu', 'Nói (tôn kính của 言う)', 'Động từ I', '教授がおっしゃったとおりです。', 'Đúng như những gì giáo sư đã dạy ạ.'],
      ['ご覧になる', 'ごらんになる', 'goran ni naru', 'Xem, nhìn (tôn kính của 見る)', 'Động từ I', '資料をご覧になりましたか。', 'Ngài đã xem tài liệu chưa ạ?'],
      ['なさる', 'なさる', 'nasaru', 'Làm (tôn kính của する)', 'Động từ I', '明日は何をなさいますか。', 'Ngày mai ngài sẽ làm gì ạ?'],
      ['お帰りになる', 'おかえりになる', 'okaeri ni naru', 'Về (tôn kính của 帰る)', 'Động từ I', '部長はもうお帰りになりました。', 'Trưởng phòng đã về rồi ạ.'],
    ],
    [
      ['お + V(bỏ ます) + になります / ご + Danh động từ + になります', 'Tôn kính hành động của bề trên', 'お + V(bỏ ます) + になります (nhóm I, II) | ご + N(する) + になります', 'Dùng cho hành động của khách hàng, thầy cô, cấp trên — TUYỆT ĐỐI không dùng cho bản thân mình.', '先生はもうお読みになりましたか。ご説明になります。', 'Thầy đã đọc rồi phải không ạ? Ngài sẽ giải thích.', 'Dùng Tôn kính ngữ cho hành động của chính mình.', 'Chọn dạng tôn kính ngữ của 読む (đọc): 社長はこの本を（　）。', ['お読みになりました', 'お読みしました', '読み申しました', '拝見しました'], 0],
      ['Động từ Tôn kính ngữ đặc biệt', 'いらっしゃる・おっしゃる・召し上がる・ご覧になる・ご存じだ', 'Thay thế trực tiếp động từ thường bằng động từ tôn kính đặc biệt', 'Phải ghi nhớ thuộc lòng vì xuất hiện dày đặc trong JLPT N4–N1 và phỏng vấn doanh nghiệp.', '田中先生はハノイをご存じですか。', 'Thầy Tanaka có biết về Hà Nội không ạ?', 'Ghép nhầm お+いらっしゃい+になる (kính ngữ kép sai).', 'Động từ tôn kính ngữ của 食べる (ăn) là:', ['召し上がる', 'いただく', 'まいる', 'おる'], 0],
    ],
    [
      ['敬', 'KÍNH', 'ケイ', 'うやま-う', 'Tôn kính, kính trọng', '攵 (Phộc)', 12, [['敬語', 'けいご', 'Kính ngữ'], ['尊敬', 'そんけい', 'Tôn kính']], '目上の人に敬語を使います。', 'Dùng kính ngữ với bề trên.'],
      ['尊', 'TÔN', 'ソン', 'たっと-ぶ', 'Tôn quý, tôn trọng', '寸 (Thốn)', 12, [['尊敬語', 'そんけいご', 'Tôn kính ngữ'], ['尊重', 'そんちょう', 'Tôn trọng']], '相手の意見を尊重します。', 'Tôn trọng ý kiến đối phương.'],
    ],
  ],
  [
    50, 'Bài 50: Khiêm nhường ngữ (謙譲語) & Tổng kết N4', 'Hạ mình tôn đối phương với お+Vます+します, các động từ khiêm nhường đặc biệt (まいる, おる, 申す, いたす, 拝見する) và tổng ôn N4.', 'Khiêm nhường ngữ & Tổng ôn N4',
    [
      ['Minh', 'お待たせいたしました。ハノイ工科大学のミンと申します。', 'おまたせいたしました。はのいこうかだいがくのみんともうします。', 'Xin lỗi đã để ngài chờ lâu. Em tên là Minh, sinh viên ĐH Bách khoa Hà Nội.'],
      ['Giám đốc', 'よくいらっしゃいました。履歴書はすでに拝見しましたよ。', 'よくいらっしゃいました。りれきしょはすでにはいけんしましたよ。', 'Chào mừng em đến. Tôi đã xem qua hồ sơ của em rồi.'],
    ],
    [
      ['参る', 'まいる', 'mairu', 'Đi / Đến (khiêm nhường của 行く・来る)', 'Động từ I', '明日十時にそちらへ参ります。', 'Ngày mai 10 giờ tôi xin phép đến chỗ quý công ty.'],
      ['おる', 'おる', 'oru', 'Ở, đang (khiêm nhường của いる)', 'Động từ I', '私はハノイに住んでおります。', 'Tôi hiện đang sống tại Hà Nội ạ.'],
      ['申す', 'もうす', 'mousu', 'Nói, tên là (khiêm nhường của 言う)', 'Động từ I', 'クオンと申します。', 'Tôi tên là Cường ạ.'],
      ['いたす', 'いたす', 'itasu', 'Làm (khiêm nhường của する)', 'Động từ I', '私がご案内いたします。', 'Để tôi xin phép dẫn đường ạ.'],
      ['拝見する', 'はいけんする', 'haiken suru', 'Xem (khiêm nhường của 見る)', 'Động từ III', 'メールを拝見いたしました。', 'Tôi đã xem email của ngài ạ.'],
      ['伺う', 'うかがう', 'ukagau', 'Hỏi / Đến thăm (khiêm nhường của 聞く・行く)', 'Động từ I', '一つお伺いしてもよろしいでしょうか。', 'Tôi xin phép hỏi một câu được không ạ?'],
    ],
    [
      ['お + V(bỏ ます) + します / ご + Danh động từ + します', 'Khiêm nhường hành động của mình hướng tới bề trên', 'お + V(bỏ ます) + します(いたします) | ご + N(する) + します(いたします)', 'Dùng cho hành động của CHÍNH MÌNH tác động đến khách hàng/bề trên.', '重いですね、お持ちしましょうか。資料をご説明いたします。', 'Nặng quá, để tôi xách giúp ngài nhé? Tôi xin phép trình bày tài liệu ạ.', 'Dùng Khiêm nhường ngữ cho hành động của sếp hoặc khách hàng.', 'Chọn câu khiêm nhường ngữ đúng khi mình gửi tài liệu cho sếp: 明日資料を（　）。', ['お送りいたします', 'お送りになります', '送られます', 'いらっしゃいます'], 0],
      ['Động từ Khiêm nhường đặc biệt (参る・申す・拝見する・伺う)', 'Sử dụng chính xác trong phỏng vấn & email công sở', '行く/来る→参る | 言う→申す | 見る→拝見する | 聞く→伺う | 知る→存じる', 'Giúp giao tiếp chuyên nghiệp, tạo ấn tượng xuất sắc khi phỏng vấn công ty Nhật.', 'ご意見をお伺いできて光栄です。', 'Tôi rất vinh dự khi được lắng nghe ý kiến của ngài.', 'Nhầm 拝見する (khiêm nhường của 見る) với ご覧になる (tôn kính của 見る).', 'Khi muốn nói "Tôi đã xem báo cáo của giám đốc", chọn câu đúng:', ['報告書を拝見いたしました。', '報告書をご覧になりました。', '報告書をおっしゃいました。', '報告書を召し上がりました。'], 0],
    ],
    [
      ['申', 'THÂN', 'シン', 'もう-す', 'Trình bày, thưa rằng', '田 (Điền)', 5, [['申し込み', 'もうしこみ', 'Đăng ký'], ['申し訳ない', 'もうしわけない', 'Vô cùng xin lỗi']], 'ミンと申します。', 'Tôi xin tự giới thiệu là Minh.'],
      ['参', 'THAM', 'サン', 'まい-る', 'Tham gia, đến (khiêm nhường)', '厶 (Tư)', 8, [['参加', 'さんか', 'Tham gia'], ['参考', 'さんこう', 'Tham khảo']], '来週お伺いして参ります。', 'Tuần sau tôi xin phép đến.'],
    ],
  ],
];

// Additional 10 foundational N4 units (Units 36b..45 -> actually let's verify we have 25 units 26..50!)
// Count RAW_N4_UNITS above: 26..50 = 25 units!! Let's double check: 26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50 -> EXACTLY 25 UNITS!

export const N4_UNITS: UnitSeed[] = RAW_N4_UNITS.map(
  ([unitNumber, title, description, topic, dialogue, vocab, grammar, kanji], idx) => ({
    id: `unit-n4-${String(idx + 1).padStart(2, '0')}`,
    levelId: 'lvl-n4',
    levelCode: 'N4',
    unitNumber,
    title,
    description,
    topic,
    sourceAttribution: SRC_N4,
    dialogue: dialogue.map(([speaker, jp, reading, vi]) => ({ speaker, jp, reading, vi })),
    vocab: vocab.map(([kanjiW, hiragana, romaji, meaningVi, pos, exampleJp, exampleVi]) => ({
      kanji: kanjiW,
      hiragana,
      romaji,
      meaningVi,
      pos,
      exampleJp,
      exampleVi,
    })),
    grammar: grammar.map(
      ([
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
      ]) => ({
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
    kanji: kanji.map(
      ([ch, hanViet, onyomi, kunyomi, meaningVi, radical, strokes, compounds, exampleJp, exampleVi]) => ({
        kanji: ch,
        hanViet,
        onyomi,
        kunyomi,
        meaningVi,
        radical,
        strokes,
        compounds: compounds.map(([k, h, m]) => ({ kanji: k, hiragana: h, meaning: m })),
        exampleJp,
        exampleVi,
      })
    ),
  })
);
