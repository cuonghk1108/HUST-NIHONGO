import type { UnitSeed } from './types.ts';

const SRC_N5 = 'Giáo trình N5 biên soạn nội bộ HUST Nihongo (tham chiếu khung sơ cấp I)';

type RawUnitN5 = [
  number,
  string,
  string,
  string,
  [string, string, string, string][],
  [string, string, string, string, string, string, string][],
  [string, string, string, string, string, string, string, string, [string, string, string, string], number][],
  [string, string, string, string, string, string, number, [string, string, string][], string, string][]
];

const RAW_N5_UNITS: RawUnitN5[] = [
  [
    1, 'Bài 1: Giới thiệu bản thân & Chào hỏi', 'Học cách xưng hô, quốc tịch, nghề nghiệp và mẫu câu khẳng định/phủ định với danh từ.', 'Giới thiệu bản thân',
    [
      ['Minh', 'はじめまして。ミンです。ハノイ工科大学の学生です。', 'はじめまして。みんです。はのいこうかだいがくのがくせいです。', 'Rất hân hạnh được gặp bạn. Tôi là Minh, sinh viên Đại học Bách khoa Hà Nội.'],
      ['Tanaka', '田中です。どうぞよろしくお願いします。', 'たなかです。どうぞよろしくおねがいします。', 'Tôi là Tanaka. Rất mong nhận được sự giúp đỡ của bạn.'],
    ],
    [
      ['私', 'わたし', 'watashi', 'Tôi', 'Đại từ', '私は学生です。', 'Tôi là sinh viên.'],
      ['学生', 'がくせい', 'gakusei', 'Học sinh, sinh viên', 'Danh từ', '彼は熱心な学生です。', 'Cậu ấy là một sinh viên chăm chỉ.'],
      ['先生', 'せんせい', 'sensei', 'Thầy giáo, cô giáo', 'Danh từ', '山本先生は日本語の先生です。', 'Thầy Yamamoto là giáo viên tiếng Nhật.'],
      ['大学', 'だいがく', 'daigaku', 'Trường đại học', 'Danh từ', 'ここはハノイ工科大学です。', 'Đây là Đại học Bách khoa Hà Nội.'],
      ['会社員', 'かいしゃいん', 'kaishain', 'Nhân viên công ty', 'Danh từ', '兄は日本の会社員です。', 'Anh trai tôi là nhân viên công ty Nhật.'],
      ['日本語', 'にほんご', 'nihongo', 'Tiếng Nhật', 'Danh từ', '日本語の勉強は楽しいです。', 'Học tiếng Nhật rất thú vị.'],
    ],
    [
      ['N1 は N2 です', 'N1 là N2', 'Danh từ 1 + は + Danh từ 2 + です', 'Khẳng định thông tin về chủ đề N1 ở thể lịch sự. Trợ từ は đọc là "wa".', '私はベトナム人です。', 'Tôi là người Việt Nam.', 'Đọc nhầm trợ từ は thành "ha".', 'Chọn trợ từ đúng: わたし（　）学生です。', ['は', 'を', 'に', 'へ'], 0],
      ['N1 は N2 じゃありません', 'N1 không phải là N2', 'N1 + は + N2 + じゃありません (ではありません)', 'Câu phủ định với danh từ ở thể lịch sự.', '私は医者じゃありません。', 'Tôi không phải là bác sĩ.', 'Quên bỏ です trước じゃありません.', 'Chọn dạng phủ định đúng: 田中さんは先生（　）。', ['じゃありません', 'ですありません', 'じゃないですません', 'ではありませんです'], 0],
    ],
    [
      ['日', 'NHẬT', 'ニチ, ジツ', 'ひ, か', 'Mặt trời, ngày, nước Nhật', '日 (Nhật)', 4, [['日本', 'にほん', 'Nhật Bản'], ['毎日', 'まいにち', 'Mỗi ngày']], '今日はいい天気です。', 'Hôm nay trời đẹp.'],
      ['本', 'BẢN', 'ホン', 'もと', 'Sách, cội nguồn', '木 (Mộc)', 5, [['本', 'ほん', 'Quyển sách'], ['日本語', 'にほんご', 'Tiếng Nhật']], '日本語の本を読みます。', 'Tôi đọc sách tiếng Nhật.'],
    ],
  ],
  [
    2, 'Bài 2: Đồ vật xung quanh & Đại từ chỉ thị', 'Phân biệt これ・それ・あれ, この・その・あの và trợ từ sở hữu の.', 'Đồ vật hằng ngày',
    [
      ['Lan', 'それは何ですか。', 'それはなんですか。', 'Cái đó là cái gì vậy?'],
      ['Sato', 'これは日本語の辞書です。', 'これはにほんごのじしょです。', 'Đây là cuốn từ điển tiếng Nhật.'],
    ],
    [
      ['本', 'ほん', 'hon', 'Quyển sách', 'Danh từ', 'これは私の本です。', 'Đây là quyển sách của tôi.'],
      ['辞書', 'じしょ', 'jisho', 'Từ điển', 'Danh từ', 'その辞書を貸してください。', 'Hãy cho tôi mượn cuốn từ điển đó.'],
      ['時計', 'とけい', 'tokei', 'Đồng hồ', 'Danh từ', 'この時計は正確です。', 'Chiếc đồng hồ này rất chính xác.'],
      ['傘', 'かさ', 'kasa', 'Cái ô, cái dù', 'Danh từ', 'あれは先生のかさです。', 'Kia là cái ô của thầy giáo.'],
      ['鞄', 'かばん', 'kaban', 'Cặp sách, túi xách', 'Danh từ', '黒いかばんを買いました。', 'Tôi đã mua một chiếc cặp màu đen.'],
      ['鍵', 'かぎ', 'kagi', 'Chìa khóa', 'Danh từ', '部屋の鍵はどこですか。', 'Chìa khóa phòng ở đâu vậy?'],
    ],
    [
      ['これ / それ / あれ は N です', 'Cái này / Cái đó / Cái kia là N', 'これ・それ・あれ + は + N + です', 'Chỉ định đồ vật theo khoảng cách: これ (gần người nói), それ (gần người nghe), あれ (xa cả hai).', 'これは私のノートです。', 'Đây là quyển vở của tôi.', 'Nhầm これ (đứng độc lập) với この (đi kèm danh từ).', 'Chọn từ chỉ vật ở xa cả hai người: （　）は図書館のパソコンです。', ['あれ', 'これ', 'この', 'ここ'], 0],
      ['N1 の N2', 'N2 của N1 / N2 về N1', 'Danh từ 1 + の + Danh từ 2', 'Biểu thị quyền sở hữu hoặc nội dung bổ nghĩa; N1 đứng trước N2.', 'これは日本語の教科書です。', 'Đây là sách giáo khoa tiếng Nhật.', 'Đảo ngược trật tự danh từ như tiếng Việt.', 'Điền trợ từ đúng: これはわたし（　）時計です。', ['の', 'は', 'を', 'と'], 0],
    ],
    [
      ['人', 'NHÂN', 'ジン, ニン', 'ひと', 'Con người', '人 (Nhân)', 2, [['日本人', 'にほんじん', 'Người Nhật'], ['三人', 'さんにん', 'Ba người']], 'あの人は親切な人です。', 'Người kia là người tốt bụng.'],
      ['学', 'HỌC', 'ガク', 'まな-ぶ', 'Học tập, khoa học', '子 (Tử)', 8, [['学生', 'がくせい', 'Sinh viên'], ['大学', 'だいがく', 'Đại học']], '大学で工学を学びます。', 'Tôi học kỹ thuật ở đại học.'],
    ],
  ],
  [
    3, 'Bài 3: Địa điểm & Hỏi giá mua sắm', 'Chỉ định nơi chốn ここ・そこ・あそこ, hỏi đường và hỏi giá tiền いくら.', 'Địa điểm & Mua sắm',
    [
      ['Minh', 'すみません、食堂はどこですか。', 'すみません、しょくどうはどこですか。', 'Xin lỗi, nhà ăn ở đâu ạ?'],
      ['Nhân viên', 'あそこです。二階にあります。', 'あそこです。にかいにあります。', 'Ở đằng kia ạ. Ở trên tầng 2.'],
    ],
    [
      ['教室', 'きょうしつ', 'kyoushitsu', 'Phòng học, lớp học', 'Danh từ', 'ここは日本語の教室です。', 'Đây là phòng học tiếng Nhật.'],
      ['食堂', 'しょくどう', 'shokudou', 'Nhà ăn, căng tin', 'Danh từ', '昼ごはんは食堂で食べます。', 'Bữa trưa tôi ăn ở nhà ăn.'],
      ['事務所', 'じむしょ', 'jimusho', 'Văn phòng', 'Danh từ', '事務所は一階です。', 'Văn phòng ở tầng 1.'],
      ['会議室', 'かいぎしつ', 'kaigishitsu', 'Phòng họp', 'Danh từ', '会議室は三階です。', 'Phòng họp ở tầng 3.'],
      ['靴', 'くつ', 'kutsu', 'Đôi giày', 'Danh từ', 'この靴はいくらですか。', 'Đôi giày này bao nhiêu tiền?'],
      ['国', 'くに', 'kuni', 'Đất nước, quê hương', 'Danh từ', 'お国はどちらですか。', 'Quê hương của bạn ở nước nào?'],
    ],
    [
      ['ここ / そこ / あそこ は Địa điểm です', 'Ở đây / Ở đó / Ở kia là...', 'ここ・そこ・あそこ + は + N(địa điểm) + です', 'Chỉ vị trí nơi chốn; dạng lịch sự tương ứng là こちら・そちら・あちら.', 'ここはハノイ工科大学の図書館です。', 'Đây là thư viện Đại học Bách khoa Hà Nội.', 'Dùng nhầm これ thay cho ここ khi chỉ địa điểm.', 'Chọn từ hỏi lịch sự cho nơi chốn: 受付は（　）ですか。', ['どちら', 'だれ', 'いつ', 'いくつ'], 0],
      ['N は いくらですか', 'N giá bao nhiêu tiền?', 'Danh từ + は + いくらですか', 'Dùng để hỏi giá cả khi mua sắm.', 'この辞書は三千円です。', 'Cuốn từ điển này giá 3.000 yên.', 'Nhầm いくら (bao nhiêu tiền) với いくつ (mấy cái/mấy tuổi).', 'Hỏi giá một chiếc túi: このかばんは（　）ですか。', ['いくら', 'どこ', 'なんじ', 'どなた'], 0],
    ],
    [
      ['生', 'SINH', 'セイ, ショウ', 'い-きる, う-まれる', 'Sống, sinh ra, học sinh', '生 (Sinh)', 5, [['先生', 'せんせい', 'Giáo viên'], ['生活', 'せいかつ', 'Cuộc sống']], '新しい生活が始まりました。', 'Cuộc sống mới đã bắt đầu.'],
      ['先', 'TIÊN', 'セン', 'さき', 'Trước, tiên sinh', '儿 (Nhân đi)', 6, [['先生', 'せんせい', 'Thầy cô'], ['先週', 'せんしゅう', 'Tuần trước']], '先に失礼します。', 'Tôi xin phép về trước.'],
    ],
  ],
  [
    4, 'Bài 4: Thời gian & Động từ sinh hoạt', 'Nói giờ phút, thứ trong tuần và chia động từ thể ます (hiện tại/quá khứ).', 'Thời gian & Lịch trình',
    [
      ['Lan', '毎朝何時に起きますか。', 'まいあさなんじにおきますか。', 'Mỗi sáng bạn thức dậy lúc mấy giờ?'],
      ['Minh', '六時に起きます。それから勉強します。', 'ろくじにおきます。それからべんきょうします。', 'Tôi dậy lúc 6 giờ. Sau đó tôi học bài.'],
    ],
    [
      ['起きる', 'おきる', 'okiru', 'Thức dậy', 'Động từ II', '毎朝六時に起きます。', 'Mỗi sáng tôi thức dậy lúc 6 giờ.'],
      ['寝る', 'ねる', 'neru', 'Đi ngủ', 'Động từ II', '昨夜十一時に寝ました。', 'Tối qua tôi đã đi ngủ lúc 11 giờ.'],
      ['働く', 'はたらく', 'hataraku', 'Làm việc', 'Động từ I', '月曜日から金曜日まで働きます。', 'Tôi làm việc từ thứ Hai đến thứ Sáu.'],
      ['休む', 'やすむ', 'yasumu', 'Nghỉ ngơi', 'Động từ I', '日曜日は家で休みます。', 'Chủ nhật tôi nghỉ ở nhà.'],
      ['勉強する', 'べんきょうする', 'benkyou suru', 'Học tập', 'Động từ III', '毎日日本語を勉強します。', 'Mỗi ngày tôi học tiếng Nhật.'],
      ['時間', 'じかん', 'jikan', 'Thời gian', 'Danh từ', '今何時ですか。', 'Bây giờ là mấy giờ?'],
    ],
    [
      ['Thời gian に Vます', 'Làm V vào lúc...', 'Mốc thời gian cụ thể + に + Động từ thể ます', 'Trợ từ に đi sau mốc thời gian có con số cụ thể (giờ, ngày, tháng). Không dùng に sau 毎日, 今日, 明日.', '七時に朝ごはんを食べます。', 'Tôi ăn sáng lúc 7 giờ.', 'Thêm に sau 毎日 hoặc 明日 (sai ngữ pháp).', 'Chọn câu đúng: 毎朝六時半（　）起きます。', ['に', 'を', 'で', 'へ'], 0],
      ['N1 から N2 まで', 'Từ N1 đến N2', 'Mốc bắt đầu + から + Mốc kết thúc + まで', 'Chỉ khoảng thời gian hoặc khoảng cách từ điểm đầu đến điểm cuối.', '授業は八時から十時までです。', 'Tiết học từ 8 giờ đến 10 giờ.', 'Đặt ngược thứ tự まで trước から.', 'Hoàn thành câu: 図書館は九時（　）五時（　）です。', ['から・まで', 'まで・から', 'に・で', 'は・が'], 0],
    ],
    [
      ['時', 'THỜI', 'ジ', 'とき', 'Thời gian, giờ', '日 (Nhật)', 10, [['時間', 'じかん', 'Thời gian'], ['時計', 'とけい', 'Đồng hồ']], '毎日二時間勉強します。', 'Mỗi ngày tôi học 2 tiếng.'],
      ['分', 'PHÂN', 'ブン, フン', 'わ-かる', 'Phút, phần, hiểu', '刀 (Đao)', 4, [['十分', 'じゅっぷん', '10 phút'], ['自分', 'じぶん', 'Bản thân']], 'あと五分で始まります。', '5 phút nữa sẽ bắt đầu.'],
    ],
  ],
  [
    5, 'Bài 5: Di chuyển & Phương tiện giao thông', 'Động từ đi/đến/về (行きます・来ます・帰ります), phương tiện で và đi cùng ai と.', 'Đi lại & Giao thông',
    [
      ['Minh', '毎日どうやって大学へ行きますか。', 'まいにちどうやってだいがくへいきますか。', 'Mỗi ngày bạn đến trường bằng cách nào?'],
      ['An', 'バスで行きます。時々友達と歩いて行きます。', 'ばすでいきます。ときどきともだちとあるいていきます。', 'Tôi đi bằng xe buýt. Thỉnh thoảng tôi đi bộ cùng bạn.'],
    ],
    [
      ['行く', 'いく', 'iku', 'Đi', 'Động từ I', '来月日本へ行きます。', 'Tháng sau tôi sẽ đi Nhật Bản.'],
      ['来る', 'くる', 'kuru', 'Đến', 'Động từ III', '友達が家へ来ました。', 'Bạn tôi đã đến nhà.'],
      ['帰る', 'かえる', 'kaeru', 'Trở về', 'Động từ I', '六時にうちへ帰ります。', '6 giờ tôi về nhà.'],
      ['電車', 'でんしゃ', 'densha', 'Tàu điện', 'Danh từ', '電車で会社へ行きます。', 'Tôi đến công ty bằng tàu điện.'],
      ['自転車', 'じてんしゃ', 'jitensha', 'Xe đạp', 'Danh từ', '自転車で学校へ通います。', 'Tôi đi học hằng ngày bằng xe đạp.'],
      ['駅', 'えき', 'eki', 'Nhà ga', 'Danh từ', '駅まで歩いて十分です。', 'Đi bộ đến nhà ga mất 10 phút.'],
    ],
    [
      ['Địa điểm へ 行きます / 来ます / 帰ります', 'Đi / Đến / Về địa điểm', 'Danh từ địa điểm + へ + Động từ di chuyển', 'Trợ từ へ đọc là "e", biểu thị phương hướng di chuyển.', '明日東京へ行きます。', 'Ngày mai tôi sẽ đi Tokyo.', 'Đọc nhầm trợ từ へ thành "he".', 'Chọn trợ từ phương hướng: 日曜日、京都（　）行きます。', ['へ', 'を', 'の', 'と'], 0],
      ['Phương tiện で / Người と', 'Bằng phương tiện / Cùng với ai', 'Phương tiện + で / Người + と + Động từ', 'で chỉ phương tiện giao thông (đi bộ dùng 歩いて không có で); と chỉ người đồng hành.', '友達と新幹線で行きました。', 'Tôi đã đi bằng tàu Shinkansen cùng bạn.', 'Dùng nhầm 歩いてで (thừa で).', 'Chọn trợ từ phương tiện: 毎日バス（　）大学へ行きます。', ['で', 'に', 'を', 'は'], 0],
    ],
    [
      ['行', 'HÀNH', 'コウ, ギョウ', 'い-く, おこな-う', 'Đi, tiến hành', '行 (Hành)', 6, [['銀行', 'ぎんこう', 'Ngân hàng'], ['旅行', 'りょこう', 'Du lịch']], '夏休みに旅行へ行きます。', 'Kỳ nghỉ hè tôi đi du lịch.'],
      ['来', 'LAI', 'ライ', 'く-る', 'Đến, tương lai', '木 (Mộc)', 7, [['来年', 'らいねん', 'Năm sau'], ['来週', 'らいしゅう', 'Tuần sau']], '来週テストがあります。', 'Tuần sau có bài kiểm tra.'],
    ],
  ],
  [
    6, 'Bài 6: Ăn uống & Hoạt động hằng ngày', 'Ngoại động từ với tân ngữ を, địa điểm hành động で và lời mời ~ませんか/~ましょう.', 'Ẩm thực & Sinh hoạt',
    [
      ['An', 'いっしょに昼ごはんを食べませんか。', 'いっしょにひるごはんをたべませんか。', 'Cùng ăn cơm trưa với mình không?'],
      ['Minh', 'ええ、食べましょう！食堂へ行きましょう。', 'ええ、たべましょう！しょくどうへいきましょう。', 'Ừ, ăn thôi! Cùng xuống căng tin nào.'],
    ],
    [
      ['食べる', 'たべる', 'taberu', 'Ăn', 'Động từ II', '朝ごはんを食べました。', 'Tôi đã ăn sáng rồi.'],
      ['飲む', 'のむ', 'nomu', 'Uống', 'Động từ I', '毎朝コーヒーを飲みます。', 'Mỗi sáng tôi uống cà phê.'],
      ['読む', 'よむ', 'yomu', 'Đọc', 'Động từ I', '図書館で新聞を読みます。', 'Tôi đọc báo ở thư viện.'],
      ['書く', 'かく', 'kaku', 'Viết', 'Động từ I', 'ノートに漢字を書きます。', 'Tôi viết chữ Hán vào vở.'],
      ['買う', 'かう', 'kau', 'Mua', 'Động từ I', 'スーパーで果物を買います。', 'Tôi mua hoa quả ở siêu thị.'],
      ['写真', 'しゃしん', 'shashin', 'Bức ảnh', 'Danh từ', '公園で写真を撮りました。', 'Tôi đã chụp ảnh ở công viên.'],
    ],
    [
      ['Tân ngữ を Ngoại động từ / Địa điểm で V', 'Làm gì ở đâu', 'Địa điểm + で + Danh từ + を + Ngoại động từ', 'を (đọc là "o") đánh dấu tân ngữ trực tiếp; で đánh dấu địa điểm diễn ra hành động.', 'カフェで日本語のレポートを書きます。', 'Tôi viết báo cáo tiếng Nhật ở quán cà phê.', 'Nhầm で với に khi mô tả địa điểm hành động.', 'Điền trợ từ đúng: 図書館（　）本を読みます。', ['で', 'へ', 'が', 'と'], 0],
      ['Vませんか / Vましょう', 'Cùng làm V nhé? / Hãy cùng làm V!', 'Động từ bỏ ます + ませんか (rủ rê lịch sự) / ましょう (đề nghị)', 'Vませんか hỏi ý kiến lịch sự; Vましょう dùng để đồng ý hoặc kêu gọi hành động chung.', '一緒に映画を見ませんか。— ええ、見ましょう。', 'Cùng xem phim nhé? — Vâng, cùng xem thôi.', 'Dùng Vましょう khi muốn hỏi ý kiến thăm dò lịch sự.', 'Chọn câu mời bạn uống trà lịch sự: 一緒にお茶を（　）。', ['飲みませんか', '飲みますか', '飲みましたか', '飲みません'], 0],
    ],
    [
      ['食', 'THỰC', 'ショク', 'た-べる', 'Ăn, thực phẩm', '食 (Thực)', 9, [['食堂', 'しょくどう', 'Nhà ăn'], ['食事', 'しょくじ', 'Bữa ăn']], '日本料理を食べます。', 'Tôi ăn món ăn Nhật Bản.'],
      ['飲', 'ẨM', 'イン', 'の-む', 'Uống, đồ uống', '食 (Thực)', 12, [['飲み物', 'のみもの', 'Đồ uống'], ['飲食店', 'いんしょくてん', 'Quán ăn']], '冷たい水を飲みます。', 'Tôi uống nước lạnh.'],
    ],
  ],
  [
    7, 'Bài 7: Công cụ, Ngôn ngữ & Cho nhận quà', 'Dùng trợ từ で cho công cụ/ngôn ngữ và cặp động từ cho nhận あげます・もらいます.', 'Giao tiếp & Quà tặng',
    [
      ['Lan', 'その本はだれにもらいましたか。', 'そのほんはだれにもらいましたか。', 'Quyển sách đó bạn nhận từ ai vậy?'],
      ['Minh', '誕生日に先輩にもらいました。', 'たんじょうびにせんぱいにもらいました。', 'Tôi được anh khóa trên tặng vào ngày sinh nhật.'],
    ],
    [
      ['教える', 'おしえる', 'oshieru', 'Dạy, chỉ bảo', 'Động từ II', '友達にベトナム語を教えます。', 'Tôi dạy tiếng Việt cho bạn.'],
      ['習う', 'ならう', 'narau', 'Học (từ ai)', 'Động từ I', '先生に日本語を習います。', 'Tôi học tiếng Nhật từ thầy cô.'],
      ['貸す', 'かす', 'kasu', 'Cho mượn', 'Động từ I', 'ノートを友達に貸しました。', 'Tôi đã cho bạn mượn vở.'],
      ['借りる', 'かりる', 'kariru', 'Mượn', 'Động từ II', '図書館で本を借りました。', 'Tôi đã mượn sách ở thư viện.'],
      ['送る', 'おくる', 'okuru', 'Gửi đi', 'Động từ I', 'メールで資料を送ります。', 'Tôi gửi tài liệu qua email.'],
      ['パソコン', 'ぱそこん', 'pasokon', 'Máy tính cá nhân', 'Danh từ', 'パソコンで日本語を書きます。', 'Tôi gõ tiếng Nhật trên máy tính.'],
    ],
    [
      ['Công cụ / Ngôn ngữ で V', 'Làm V bằng công cụ / ngôn ngữ', 'Danh từ (công cụ, phương tiện, ngôn ngữ) + で + V', 'Biểu thị dụng cụ hoặc ngôn ngữ được dùng để thực hiện hành động.', 'はしでご飯を食べます。日本語でレポートを書きます。', 'Tôi ăn cơm bằng đũa. Tôi viết báo cáo bằng tiếng Nhật.', 'Dùng nhầm と thay cho で khi chỉ công cụ.', 'Chọn trợ từ đúng: 「ありがとう」はベトナム語（　）何ですか。', ['で', 'に', 'を', 'から'], 0],
      ['Người に あげます / もらいます', 'Tặng cho ai / Nhận từ ai', 'Chủ ngữ は + Người nhận に + Vật を + あげます / Người cho に(から) + もらいます', 'あげます là trao đi; もらいます là tiếp nhận từ người khác.', '母に花をあげました。父に時計をもらいました。', 'Tôi tặng hoa cho mẹ. Tôi nhận đồng hồ từ bố.', 'Dùng sai chiều người nhận và người cho với に.', 'Chọn động từ đúng: 誕生日に友達にプレゼントを（　）。', ['もらいました', 'あげましたか', 'かしました', 'おしえました'], 0],
    ],
    [
      ['語', 'NGỮ', 'ゴ', 'かた-る', 'Ngôn ngữ, từ ngữ', '言 (Ngôn)', 14, [['日本語', 'にほんご', 'Tiếng Nhật'], ['単語', 'たんご', 'Từ vựng']], '英語と日本語を勉強します。', 'Tôi học tiếng Anh và tiếng Nhật.'],
      ['書', 'THƯ', 'ショ', 'か-く', 'Viết, sách', '曰 (Viết)', 10, [['辞書', 'じしょ', 'Từ điển'], ['図書館', 'としょかん', 'Thư viện']], 'きれいに漢字を書きます。', 'Tôi viết Kanji thật nắn nót.'],
    ],
  ],
  [
    8, 'Bài 8: Tính từ đuôi い & Tính từ đuôi な', 'Miêu tả đặc điểm, cảm nhận sự vật với hai nhóm tính từ cốt lõi của tiếng Nhật.', 'Miêu tả & Cảm nhận',
    [
      ['Sato', 'ハノイの生活はどうですか。', 'はのいのせいかつはどうですか。', 'Cuộc sống ở Hà Nội thế nào?'],
      ['Minh', 'とてもにぎやかで楽しいです。食べ物もおいしいですよ。', 'とてもにぎやかでたのしいです。たべものもおいしいですよ。', 'Rất náo nhiệt và vui. Đồ ăn cũng ngon lắm đấy.'],
    ],
    [
      ['新しい', 'あたらしい', 'atarashii', 'Mới', 'Tính từ い', '新しいパソコンを買いました。', 'Tôi đã mua máy tính mới.'],
      ['難しい', 'むずかしい', 'muzukashii', 'Khó', 'Tính từ い', '漢字は少し難しいですが、面白いです。', 'Kanji hơi khó nhưng thú vị.'],
      ['楽しい', 'たのしい', 'tanoshii', 'Vui vẻ, thú vị', 'Tính từ い', '日本語の授業はとても楽しいです。', 'Giờ học tiếng Nhật rất vui.'],
      ['親切', 'しんせつ', 'shinsetsu', 'Tốt bụng, nhiệt tình', 'Tính từ な', '田中さんは親切な人です。', 'Anh Tanaka là người tốt bụng.'],
      ['静か', 'しずか', 'shizuka', 'Yên tĩnh', 'Tính từ な', '図書館はとても静かです。', 'Thư viện rất yên tĩnh.'],
      ['有名', 'ゆうめい', 'yuumei', 'Nổi tiếng', 'Tính từ な', 'ハノイ工科大学は有名な大学です。', 'Đại học Bách khoa Hà Nội là trường nổi tiếng.'],
    ],
    [
      ['Tính từ い (くないです) & Tính từ な (じゃありません)', 'Chia phủ định hai nhóm tính từ', 'A-い → bỏ い + くないです (riêng いい → よくないです) | A-な + じゃありません', 'Phân biệt chính xác cách phủ định tính từ đuôi い và tính từ đuôi な (lưu ý きれい, ゆうめい là tính từ な!).', 'この問題は難しくないです。ここは静かじゃありません。', 'Bài này không khó. Ở đây không yên tĩnh.', 'Chia sai きれい thành きれくない (đúng phải là きれいじゃありません).', 'Chọn dạng phủ định đúng của きれい (đẹp): この部屋は（　）。', ['きれいじゃありません', 'きれくないです', 'きれいじゃないですません', 'きれじゃありません'], 0],
      ['A-い + N / A-な + な + N', 'Tính từ bổ nghĩa cho danh từ', 'A-い giữ nguyên + N | A-な + な + N', 'Khi đứng trước danh từ, tính từ đuôi な bắt buộc phải thêm な.', '面白い本を読みました。有名な先生に会いました。', 'Tôi đã đọc cuốn sách hay. Tôi đã gặp thầy giáo nổi tiếng.', 'Quên thêm な sau tính từ đuôi な trước danh từ.', 'Điền dạng đúng: ハノイは（　）町です。', ['にぎやかな', 'にぎやか', 'にぎやかい', 'にぎやかの'], 0],
    ],
    [
      ['新', 'TÂN', 'シン', 'あたら-しい', 'Mới mẻ', '斤 (Cân)', 13, [['新聞', 'しんぶん', 'Báo chí'], ['新年', 'しんねん', 'Năm mới']], '新しい単語を覚えました。', 'Tôi đã thuộc từ vựng mới.'],
      ['高', 'CAO', 'コウ', 'たか-い', 'Cao, đắt', '高 (Cao)', 10, [['高校', 'こうこう', 'Trường THPT'], ['高速', 'こうそく', 'Cao tốc']], '富士山はとても高いです。', 'Núi Phú Sĩ rất cao.'],
    ],
  ],
  [
    9, 'Bài 9: Sở thích, Năng lực & Nguyên nhân から', 'Diễn đạt thích/ghét (好き・嫌い), giỏi/kém (上手・下手), hiểu (分かります) và lý do から.', 'Sở thích & Năng lực',
    [
      ['Lan', 'どんなスポーツが好きですか。', 'どんなすぽーつがすきですか。', 'Bạn thích môn thể thao nào?'],
      ['Minh', 'サッカーが好きです。でも、あまり上手じゃありません。', 'さっかーがすきです。でも、あまりじょうずじゃありません。', 'Mình thích bóng đá. Nhưng không giỏi lắm.'],
    ],
    [
      ['好き', 'すき', 'suki', 'Thích', 'Tính từ な', '私は日本のアニメが好きです。', 'Tôi thích phim hoạt hình Nhật Bản.'],
      ['上手', 'じょうず', 'jouzu', 'Giỏi, khéo léo', 'Tính từ な', 'ランさんは日本語が上手です。', 'Lan giỏi tiếng Nhật.'],
      ['分かる', 'わかる', 'wakaru', 'Hiểu, biết rõ', 'Động từ I', 'この文法がよく分かります。', 'Tôi hiểu rõ ngữ pháp này.'],
      ['音楽', 'おんがく', 'ongaku', 'Âm nhạc', 'Danh từ', 'クラシック音楽を聞きます。', 'Tôi nghe nhạc cổ điển.'],
      ['料理', 'りょうり', 'ryouri', 'Món ăn, nấu ăn', 'Danh từ', 'ベトナム料理を作るのが好きです。', 'Tôi thích nấu món ăn Việt Nam.'],
      ['約束', 'やくそく', 'yakusoku', 'Cuộc hẹn, lời hứa', 'Danh từ', '友達と約束があります。', 'Tôi có hẹn với bạn.'],
    ],
    [
      ['N が 好きです / 上手です / 分かります', 'Thích / Giỏi / Hiểu N', 'Chủ ngữ は + Đối tượng が + 好きです / 嫌いです / 上手です / 分かります', 'Đối tượng của sở thích, năng lực và sự hiểu biết luôn dùng trợ từ が (không dùng を).', '私は日本語が少し分かります。', 'Tôi hiểu một chút tiếng Nhật.', 'Dùng nhầm trợ từ を thay cho が trước 好き hoặc 分かります.', 'Chọn trợ từ đúng: わたしは日本の音楽（　）好きです。', ['が', 'を', 'に', 'で'], 0],
      ['Mệnh đề 1 から、Mệnh đề 2', 'Vì Mệnh đề 1 nên Mệnh đề 2', 'Nguyên nhân + から、Kết quả', 'Từ nối から đặt ngay sau nguyên nhân để giải thích lý do.', '時間がありませんから、タクシーで行きます。', 'Vì không có thời gian nên tôi đi bằng taxi.', 'Đặt から ở đầu câu như chữ "Vì" trong tiếng Việt.', 'Chọn liên từ nguyên nhân đúng: 明日試験があります（　）、今晩勉強します。', ['から', 'まで', 'より', 'ほど'], 0],
    ],
    [
      ['好', 'HẢO', 'コウ', 'す-き, この-む', 'Thích, tốt đẹp', '女 (Nữ)', 6, [['大好き', 'だいすき', 'Rất thích'], ['好調', 'こうちょう', 'Thuận lợi']], '甘いお菓子が好きです。', 'Tôi thích bánh kẹo ngọt.'],
      ['音', 'ÂM', 'オン', 'おと, ね', 'Âm thanh', '音 (Âm)', 9, [['音楽', 'おんがく', 'Âm nhạc'], ['発音', 'はつおん', 'Phát âm']], '発音を毎日練習します。', 'Tôi luyện phát âm mỗi ngày.'],
    ],
  ],
  [
    10, 'Bài 10: Sự tồn tại (います・あります) & Vị trí', 'Phân biệt tồn tại vật sống (います) và đồ vật (あります) cùng các danh từ vị trí.', 'Không gian & Vị trí',
    [
      ['An', 'すみません、図書館の近くに銀行がありますか。', 'すみません、としょかんのちかくにぎんこうがありますか。', 'Xin lỗi, gần thư viện có ngân hàng không ạ?'],
      ['Minh', 'はい、建物の隣にATMがありますよ。', 'はい、たてもののとなりにATMがありますよ。', 'Có ạ, ngay cạnh tòa nhà có cây ATM đấy.'],
    ],
    [
      ['いる', 'いる', 'iru', 'Có, tồn tại (người, động vật)', 'Động từ II', '教室に学生がいます。', 'Trong phòng học có sinh viên.'],
      ['ある', 'ある', 'aru', 'Có, tồn tại (đồ vật, thực vật)', 'Động từ I', '机の上にパソコンがあります。', 'Trên bàn có máy tính.'],
      ['上', 'うえ', 'ue', 'Phía trên', 'Danh từ', '棚の上に辞書があります。', 'Trên giá có cuốn từ điển.'],
      ['下', 'した', 'shita', 'Phía dưới', 'Danh từ', '椅子の下に猫がいます。', 'Dưới ghế có một con mèo.'],
      ['近く', 'ちかく', 'chikaku', 'Gần, lân cận', 'Danh từ', '駅の近くに本屋があります。', 'Gần ga có hiệu sách.'],
      ['隣', 'となり', 'tonari', 'Bên cạnh', 'Danh từ', '銀行の隣に郵便局があります。', 'Bên cạnh ngân hàng có bưu điện.'],
    ],
    [
      ['Địa điểm に N が あります / います', 'Ở địa điểm có N', 'Địa điểm + に + Danh từ + が + あります (vật) / います (người, động vật)', 'Dùng あります cho đồ vật/cây cối/sự kiện; dùng います cho người và động vật.', '庭に大きな木があります。公園に子供がいます。', 'Trong vườn có cây to. Ở công viên có trẻ em.', 'Dùng あります cho người hoặc thú cưng.', 'Chọn động từ đúng: 教室に先生が三人（　）。', ['います', 'あります', 'します', 'いきます'], 0],
      ['N1 の Vị trí に N2 が あります', 'Ở vị trí [trên/dưới/trong...] của N1 có N2', 'N1 + の + 上/下/中/前/後ろ/隣 + に + N2 + が + あります/います', 'Xác định tọa độ không gian chính xác của vật hoặc người.', 'かばんの中に財布があります。', 'Trong cặp có chiếc ví.', 'Thiếu trợ từ の giữa danh từ mốc và danh từ vị trí.', 'Điền trợ từ đúng: 机（　）上（　）本があります。', ['の・に', 'に・の', 'で・を', 'は・が'], 0],
    ],
    [
      ['上', 'THƯỢNG', 'ジョウ', 'うえ, あ-がる', 'Trên, nâng lên', '一 (Nhất)', 3, [['上手', 'じょうず', 'Giỏi'], ['以上', 'いじょう', 'Trở lên']], '階段を上がります。', 'Tôi đi lên cầu thang.'],
      ['下', 'HẠ', 'カ, ゲ', 'した, さ-がる', 'Dưới, đi xuống', '一 (Nhất)', 3, [['地下鉄', 'ちかてつ', 'Tàu điện ngầm'], ['下手', 'へた', 'Kém']], '地下鉄で移動します。', 'Tôi di chuyển bằng tàu điện ngầm.'],
    ],
  ],
  [
    11, 'Bài 11: Lượng từ, Số đếm & Thời lượng', 'Cách đếm đồ vật (ひとつ・ふたつ), đếm người (ひとり・ふたり) và khoảng thời gian.', 'Số đếm & Lượng từ',
    [
      ['Nhân viên', 'りんごをいくつ買いますか。', 'りんごをいくつかいますか。', 'Quý khách mua mấy quả táo ạ?'],
      ['Lan', '四つください。みかんも五つお願いします。', 'よっつください。みかんもいつつおねがいします。', 'Cho tôi 4 quả. Cho tôi thêm 5 quả quýt nữa ạ.'],
    ],
    [
      ['一つ', 'ひとつ', 'hitotsu', 'Một cái', 'Lượng từ', 'みかんを一つ食べました。', 'Tôi đã ăn một quả quýt.'],
      ['一人', 'ひとり', 'hitori', 'Một người', 'Lượng từ', '一人で日本へ旅行しました。', 'Tôi đã du lịch Nhật một mình.'],
      ['全部', 'ぜんぶ', 'zenbu', 'Tất cả, toàn bộ', 'Danh từ', '全部で千円です。', 'Tổng cộng là 1.000 yên.'],
      ['かかる', 'かかる', 'kakaru', 'Mất (thời gian/tiền bạc)', 'Động từ I', '学校まで三十分かかります。', 'Đến trường mất 30 phút.'],
      ['家族', 'かぞく', 'kazoku', 'Gia đình', 'Danh từ', '家族は四人です。', 'Gia đình tôi có 4 người.'],
      ['週間', 'しゅうかん', 'shuukan', 'Tuần lễ (khoảng)', 'Hậu tố', '二週間休みました。', 'Tôi đã nghỉ 2 tuần.'],
    ],
    [
      ['Khoảng thời gian + に + Số lần + V', 'Tần suất làm việc trong khoảng thời gian', 'Khoảng thời gian + に + Số lần (回) + Động từ', 'Biểu thị tần suất lặp lại đều đặn (ví dụ: mỗi tuần 3 lần).', '一週間に三回ジムへ行きます。', 'Tôi đi phòng tập 3 lần một tuần.', 'Quên trợ từ に sau khoảng thời gian.', 'Chọn trợ từ tần suất đúng: 一か月（　）二回映画を見ます。', ['に', 'で', 'を', 'へ'], 0],
      ['Lượng từ đứng ngay trước Động từ', 'Vị trí lượng từ trong câu', 'Danh từ + を/が + Lượng từ + Động từ', 'Trong tiếng Nhật, lượng từ thường đặt sau trợ từ を/が và không cần の (khi đứng trạng ngữ).', '切手を五枚買いました。', 'Tôi đã mua 5 con tem.', 'Thêm trợ từ を sau lượng từ.', 'Chọn cách đếm 2 người đúng: 部屋に学生が（　）います。', ['ふたり', 'ににん', 'ふたつ', 'にめい'], 0],
    ],
    [
      ['一', 'NHẤT', 'イチ', 'ひと-つ', 'Số một', '一 (Nhất)', 1, [['一人', 'ひとり', 'Một người'], ['一番', 'いちばん', 'Số một, nhất']], '一番好きな科目です。', 'Môn học thích nhất.'],
      ['人', 'NHÂN', 'ニン, ジン', 'ひと', 'Đếm người', '人 (Nhân)', 2, [['二人', 'ふたり', 'Hai người'], ['外国人', 'がいこくじん', 'Người nước ngoài']], '四人で議論します。', 'Bốn người cùng thảo luận.'],
    ],
  ],
  [
    12, 'Bài 12: Quá khứ tính từ & So sánh hơn/nhất', 'Chia quá khứ tính từ (かった・でした), so sánh hai đối tượng (より・どちらが) và so sánh nhất (一番).', 'So sánh & Đánh giá',
    [
      ['Sato', '京都と大阪とどちらが好きですか。', 'きょうととおおさかとどちらがすきですか。', 'Giữa Kyoto và Osaka bạn thích nơi nào hơn?'],
      ['Minh', '京都のほうが好きです。静かでしたから。', 'きょうとのほうがすきです。しずかでしたから。', 'Tôi thích Kyoto hơn vì ở đó rất yên tĩnh.'],
    ],
    [
      ['天気', 'てんき', 'tenki', 'Thời tiết', 'Danh từ', '昨日はいい天気でした。', 'Hôm qua thời tiết đẹp.'],
      ['季節', 'きせつ', 'kisetsu', 'Mùa trong năm', 'Danh từ', '一年で秋が一番好きです。', 'Trong năm tôi thích mùa thu nhất.'],
      ['近い', 'ちかい', 'chikai', 'Gần', 'Tính từ い', '家から駅まで近いです。', 'Từ nhà đến ga rất gần.'],
      ['遠い', 'とおい', 'tooi', 'Xa', 'Tính từ い', '空港は少し遠かったです。', 'Sân bay hơi xa một chút.'],
      ['早い', 'はやい', 'hayai', 'Sớm, nhanh', 'Tính từ い', '新幹線はバスより速いです。', 'Tàu Shinkansen nhanh hơn xe buýt.'],
      ['一番', 'いちばん', 'ichiban', 'Nhất, số một', 'Phó từ', 'スポーツの中でサッカーが一番好きです。', 'Trong thể thao tôi thích bóng đá nhất.'],
    ],
    [
      ['A は B より Tính từ です', 'A ... hơn B', 'A + は + B + より + A-い/A-な + です', 'So sánh trực tiếp hai đối tượng; hỏi chọn giữa 2 vật dùng AとBとどちらが...ですか.', '東京はハノイより寒いです。', 'Tokyo lạnh hơn Hà Nội.', 'Dùng nhầm のほうが đi liền sau より.', 'Điền từ so sánh đúng: 飛行機は電車（　）速いです。', ['より', 'から', 'まで', 'ほど'], 0],
      ['Phạm vi で N が 一番 Tính từ です', 'Trong phạm vi ..., N là ... nhất', 'Phạm vi + で + N + が + 一番 + Tính từ + です', 'So sánh bậc nhất trong một nhóm từ 3 đối tượng trở lên.', 'クラスでミンさんが一番背が高いです。', 'Trong lớp Minh là người cao nhất.', 'Dùng nhầm どちら thay cho どれ/どこ/いつ khi hỏi so sánh nhất.', 'Chọn câu so sánh nhất đúng: 季節の中で春（　）一番好きです。', ['が', 'を', 'に', 'より'], 0],
    ],
    [
      ['大', 'ĐẠI', 'ダイ, タイ', 'おお-きい', 'To lớn', '大 (Đại)', 3, [['大学', 'だいがく', 'Đại học'], ['大切', 'たいせつ', 'Quan trọng']], '大きな夢があります。', 'Tôi có ước mơ lớn.'],
      ['小', 'TIỂU', 'ショウ', 'ちい-さい', 'Nhỏ bé', '小 (Tiểu)', 3, [['小学校', 'しょうがっこう', 'Trường tiểu học'], ['小説', 'しょうせつ', 'Tiểu thuyết']], '小さい頃よく遊びました。', 'Hồi nhỏ tôi hay chơi.'],
    ],
  ],
  [
    13, 'Bài 13: Mong muốn (ほしい・Vたい) & Mục đích đi', 'Diễn đạt muốn có đồ vật (がほしい), muốn làm gì (Vたい) và đi đâu để làm gì (Vます+に行く).', 'Ước muốn & Mục đích',
    [
      ['An', '今何が一番ほしいですか。', 'いまなにがいちばんほしいですか。', 'Bây giờ bạn muốn có gì nhất?'],
      ['Minh', '新しいノートパソコンがほしいです。日本へ留学したいです。', 'あたらしいのーとぱそこんがほしいです。にほんへりゅうがくしたいです。', 'Mình muốn có laptop mới. Và muốn đi du học Nhật Bản.'],
    ],
    [
      ['ほしい', 'ほしい', 'hoshii', 'Muốn có (đồ vật)', 'Tính từ い', '時間がもっとほしいです。', 'Tôi muốn có thêm thời gian.'],
      ['遊ぶ', 'あそぶ', 'asobu', 'Vui chơi', 'Động từ I', '週末友達と遊びたいです。', 'Cuối tuần tôi muốn đi chơi với bạn.'],
      ['泳ぐ', 'およぐ', 'oyogu', 'Bơi lội', 'Động từ I', 'プールで泳ぎに行きます。', 'Tôi đi bơi ở bể bơi.'],
      ['迎える', 'むかえる', 'mukaeru', 'Đón tiếp', 'Động từ II', '空港へ友達を迎えに行きます。', 'Tôi ra sân bay đón bạn.'],
      ['疲れる', 'つかれる', 'tsukareru', 'Mệt mỏi', 'Động từ II', '少し疲れましたから休みます。', 'Hơi mệt nên tôi nghỉ một chút.'],
      ['留学', 'りゅうがく', 'ryuugaku', 'Du học', 'Danh từ', '日本の大学院へ留学したいです。', 'Tôi muốn du học cao học ở Nhật.'],
    ],
    [
      ['N が ほしいです / V(ます) + たいです', 'Muốn có N / Muốn làm V', 'N + が + ほしいです | V(bỏ ます) + たいです', 'Chia tương tự tính từ đuôi い (phủ định: ほしくないです / Vたくないです). Chỉ dùng cho ngôi thứ nhất hoặc câu hỏi trực tiếp.', '日本でエンジニアとして働きたいです。', 'Tôi muốn làm việc với tư cách kỹ sư tại Nhật.', 'Dùng Vたい trực tiếp để kể mong muốn của người thứ ba (cần dùng たがっています).', 'Chia đúng thể muốn làm của 食べる: すしを（　）。', ['食べたいです', '食べほしいです', '食べるたいです', '食べますたいです'], 0],
      ['Địa điểm へ V(bỏ ます)/N に 行きます', 'Đi đến đâu để làm mục đích gì', 'Địa điểm + へ + [V bỏ ます / Danh từ hành động] + に + 行きます・来ます・帰ります', 'Trợ từ に đánh dấu mục đích của hành động di chuyển.', 'デパートへ靴を買いに行きます。', 'Tôi đến trung tâm thương mại để mua giày.', 'Dùng nhầm Vる thay cho V(bỏ ます) trước に 行きます.', 'Hoàn thành câu: 図書館へ本を（　）に行きます。', ['借り', '借りる', '借りて', '借りた'], 0],
    ],
    [
      ['買', 'MÃI', 'バイ', 'か-う', 'Mua sắm', '貝 (Bối)', 12, [['買い物', 'かいもの', 'Mua sắm'], ['売買', 'ばいばい', 'Mua bán']], '週末買い物に行きます。', 'Cuối tuần tôi đi mua sắm.'],
      ['休', 'HƯU', 'キュウ', 'やす-む', 'Nghỉ ngơi', '亻 (Nhân đứng)', 6, [['休日', 'きゅうじつ', 'Ngày nghỉ'], ['夏休み', 'なつやすみ', 'Nghỉ hè']], '少し休みましょう。', 'Hãy nghỉ một lát nhé.'],
    ],
  ],
  [
    14, 'Bài 14: Thể て (て形), Yêu cầu & Đang diễn ra', 'Nắm vững quy tắc chia thể て của 3 nhóm động từ, nhờ vả ~てください và tiếp diễn ~ています.', 'Thể て cốt lõi',
    [
      ['Sensei', 'ちょっと待ってください。今、資料をコピーしています。', 'ちょっとまってください。いま、しりょうをこぴーしています。', 'Đợi một chút nhé. Bây giờ thầy đang photo tài liệu.'],
      ['Minh', '先生、手伝いましょうか。', 'せんせい、てつだいましょうか。', 'Thầy ơi, em giúp thầy một tay nhé?'],
    ],
    [
      ['待つ', 'まつ', 'matsu', 'Chờ đợi', 'Động từ I', 'ここで少し待ってください。', 'Xin hãy đợi ở đây một lát.'],
      ['手伝う', 'てつだう', 'tetsudau', 'Giúp đỡ', 'Động từ I', '荷物を持ちましょうか。', 'Tôi xách hành lý giúp bạn nhé?'],
      ['呼ぶ', 'よぶ', 'yobu', 'Gọi', 'Động từ I', 'タクシーを呼びましょう。', 'Hãy gọi taxi nào.'],
      ['話す', 'はなす', 'hanasu', 'Nói chuyện', 'Động từ I', 'ゆっくり話してください。', 'Xin hãy nói chậm một chút.'],
      ['見せる', 'みせる', 'miseru', 'Cho xem', 'Động từ II', '学生証を見せてください。', 'Xin hãy xuất trình thẻ sinh viên.'],
      ['雨が降る', 'あめがふる', 'ame ga furu', 'Trời mưa', 'Cụm động từ', '今、外は雨が降っています。', 'Bây giờ bên ngoài trời đang mưa.'],
    ],
    [
      ['Vて ください / Vましょうか', 'Xin hãy làm V / Để tôi làm giúp nhé?', 'Động từ thể て + ください | Động từ bỏ ます + ましょうか', 'Vてください dùng để nhờ vả, hướng dẫn; Vましょうか đề nghị giúp đỡ người khác.', 'ここに名前を書いてください。傘を貸しましょうか。', 'Xin hãy viết tên vào đây. Để tôi cho bạn mượn ô nhé?', 'Chia sai thể て động từ nhóm I (như 行く → 行って, không phải 行いて).', 'Chia thể て đúng của 書く (viết): ここに住所を（　）ください。', ['書いて', '書って', '書いで', '書して'], 0],
      ['Vて います', 'Đang làm V', 'Động từ thể て + います', 'Diễn tả hành động đang diễn ra ngay tại thời điểm nói.', 'ミラーさんは今電話をかけています。', 'Anh Miller bây giờ đang gọi điện thoại.', 'Quên います khi diễn đạt hành động đang diễn ra.', 'Chọn câu đúng: 今、図書館で日本語を（　）。', ['勉強しています', '勉強しますて', '勉強しましたい', '勉強ている'], 0],
    ],
    [
      ['話', 'THOẠI', 'ワ', 'はな-す, はなし', 'Nói chuyện, câu chuyện', '言 (Ngôn)', 13, [['電話', 'でんわ', 'Điện thoại'], ['会話', 'かいわ', 'Hội thoại']], '日本語で会話します。', 'Tôi hội thoại bằng tiếng Nhật.'],
      ['聞', 'VĂN', 'ブン, モン', 'き-く', 'Nghe, hỏi', '門 (Môn)', 14, [['新聞', 'しんぶん', 'Tờ báo'], ['聞き取り', 'ききとり', 'Nghe hiểu']], '毎日ニュースを聞きます。', 'Mỗi ngày tôi nghe tin tức.'],
    ],
  ],
  [
    15, 'Bài 15: Xin phép, Cấm đoán & Trạng thái', 'Cách xin phép ~てもいいですか, quy định cấm ~てはいけません và trạng thái nghề nghiệp/cư trú ~ています.', 'Quy định & Trạng thái',
    [
      ['Minh', 'すみません、ここで写真を撮ってもいいですか。', 'すみません、ここでしゃしんをとってもいいですか。', 'Xin lỗi, tôi chụp ảnh ở đây có được không?'],
      ['Nhân viên', 'すみません、美術館の中は写真を撮ってはいけません。', 'すみません、びじゅつかんのなかはしゃしんをとってはいけません。', 'Xin lỗi, trong bảo tàng không được phép chụp ảnh ạ.'],
    ],
    [
      ['置く', 'おく', 'oku', 'Đặt, để', 'Động từ I', '荷物をここに置いてもいいですか。', 'Tôi đặt hành lý ở đây có được không?'],
      ['作る', 'つくる', 'tsukuru', 'Làm, chế tạo', 'Động từ I', 'この工場は自動車を作っています。', 'Nhà máy này sản xuất ô tô.'],
      ['売る', 'うる', 'uru', 'Bán', 'Động từ I', 'あの店で日本の本を売っています。', 'Cửa hàng kia có bán sách Nhật.'],
      ['知る', 'しる', 'shiru', 'Biết', 'Động từ I', '田中さんの電話番号を知っていますか。', 'Bạn có biết số điện thoại anh Tanaka không?'],
      ['住む', 'すむ', 'sumu', 'Sinh sống', 'Động từ I', '私はハノイに住んでいます。', 'Tôi đang sống ở Hà Nội.'],
      ['研究する', 'けんきゅうする', 'kenkyuu suru', 'Nghiên cứu', 'Động từ III', '大学でAIを研究しています。', 'Tôi đang nghiên cứu AI ở trường đại học.'],
    ],
    [
      ['Vても いいですか / Vては いけません', 'Làm V có được không? / Không được làm V', 'Vて + もいいですか | Vて + はいけません', 'Xin phép lịch sự và nêu quy định nghiêm cấm.', '辞書を使ってもいいですか。— いいえ、試験中は使ってはいけません。', 'Tôi dùng từ điển có được không? — Không, trong giờ thi không được dùng.', 'Trả lời phủ định 知っています bằng 知りません (đúng!), không phải 知っていません (sai!).', 'Chọn câu xin phép đúng: 窓を開け（　）いいですか。', ['ても', 'ては', 'から', 'ので'], 0],
      ['Vて います (Trạng thái, Nghề nghiệp, Thói quen)', 'Đang ở trạng thái / Làm nghề / Sống tại', 'Vて + います (住んでいます, 結婚しています, 知っています, 働いています)', 'Diễn tả trạng thái kéo dài, nơi ở, nghề nghiệp hoặc việc đã biết.', '私はIT企業で働いています。', 'Tôi đang làm việc tại một công ty IT.', 'Nhầm phủ định của 知っています thành 知っていません.', 'Chọn câu phủ định đúng cho 「あの人を知っていますか」:', ['いいえ、知りません。', 'いいえ、知っていません。', 'いいえ、知らいました。', 'いいえ、知ります。'], 0],
    ],
    [
      ['知', 'TRI', 'チ', 'し-る', 'Biết, tri thức', '矢 (Thỉ)', 8, [['知識', 'ちしき', 'Kiến thức'], ['知り合い', 'しりあい', 'Người quen']], '日本の文化を知っています。', 'Tôi biết về văn hóa Nhật Bản.'],
      ['住', 'TRÚ', 'ジュウ', 'す-む', 'Cư trú, sinh sống', '亻 (Nhân đứng)', 7, [['住所', 'じゅうしょ', 'Địa chỉ'], ['住民', 'じゅうみん', 'Cư dân']], '学校の近くに住んでいます。', 'Tôi sống gần trường.'],
    ],
  ],
  [
    16, 'Bài 16: Nối hành động liên tiếp & Nối tính từ', 'Kể chuỗi hành động theo trình tự V1て、V2て、V3, sau khi làm gì (Vてから) và nối tính từ.', 'Chuỗi hành động',
    [
      ['An', '毎日学校が終わってから何をしますか。', 'まいにちがっこうがおわってからなにをしますか。', 'Mỗi ngày tan học xong bạn làm gì?'],
      ['Minh', '図書館で勉強して、ジムへ行って、それから家へ帰ります。', 'としょかんでべんきょうして、じむへいって、それからいえへかえります。', 'Tôi học ở thư viện, đi tập gym rồi sau đó về nhà.'],
    ],
    [
      ['乗る', 'のる', 'noru', 'Lên (xe, tàu)', 'Động từ I', 'バスに乗って大学へ行きます。', 'Tôi lên xe buýt đi đến trường.'],
      ['降りる', 'おりる', 'oriru', 'Xuống (xe, tàu)', 'Động từ II', '次の駅で電車を降ります。', 'Tôi xuống tàu ở ga tiếp theo.'],
      ['乗り換える', 'のりかえる', 'norikaeru', 'Đổi chuyến (tàu/xe)', 'Động từ II', '新宿で山手線に乗り換えます。', 'Tôi đổi sang tuyến Yamanote ở Shinjuku.'],
      ['入る', 'はいる', 'hairu', 'Vào (phòng, trường)', 'Động từ I', 'お風呂に入ってから寝ます。', 'Tôi tắm bồn xong rồi đi ngủ.'],
      ['出る', 'でる', 'deru', 'Ra khỏi, tốt nghiệp', 'Động từ II', '八時に家を出ます。', 'Tôi ra khỏi nhà lúc 8 giờ.'],
      ['押す', 'おす', 'osu', 'Ấn, bấm (nút)', 'Động từ I', 'このボタンを押してください。', 'Xin hãy bấm nút này.'],
    ],
    [
      ['V1て、V2て、V3 / V1てから、V2', 'Làm V1 rồi V2 / Sau khi làm xong V1 thì làm V2', 'V1て、V2... | V1て + から、V2', 'Nối nhiều hành động theo trình tự thời gian; V1てから nhấn mạnh hoàn tất V1 trước rồi mới làm V2.', '手を洗ってからご飯を食べます。', 'Rửa tay xong rồi mới ăn cơm.', 'Dùng nhầm trợ từ 電車に降ります (đúng phải là 電車を降ります).', 'Hoàn thành câu: 宿題をして（　）、ゲームをします。', ['から', 'まで', 'より', 'ので'], 0],
      ['Nối tính từ (A-い → くて / A-な → で)', 'Vừa ... vừa ...', 'A-い bỏ い + くて | A-な/N + で', 'Liên kết hai đặc điểm cùng chiều của một sự vật.', 'このスマホは軽くて便利です。', 'Chiếc điện thoại này vừa nhẹ vừa tiện lợi.', 'Giữ nguyên đuôi い trước くて (ví dụ 軽いくて là sai).', 'Chọn dạng nối đúng của 静か (yên tĩnh): この町は（　）きれいです。', ['静かで', '静かくて', '静かなで', '静かいて'], 0],
    ],
    [
      ['入', 'NHẬP', 'ニュウ', 'はい-る, い-れる', 'Vào, cho vào', '入 (Nhập)', 2, [['入学', 'にゅうがく', 'Nhập học'], ['入口', 'いりぐち', 'Lối vào']], '大学に入学しました。', 'Tôi đã nhập học đại học.'],
      ['出', 'XUẤT', 'シュツ', 'で-る, だ-す', 'Ra ngoài, nộp ra', '凵 (Khảm)', 5, [['出口', 'でぐち', 'Lối ra'], ['出席', 'しゅっせき', 'Có mặt']], 'レポートを出しました。', 'Tôi đã nộp báo cáo.'],
    ],
  ],
  [
    17, 'Bài 17: Thể ない (ない形) & Nghĩa vụ cần thiết', 'Chia thể phủ định ngắn ない, xin đừng làm (~ないでください), phải làm (~なければなりません) và không cần làm.', 'Thể ない & Nghĩa vụ',
    [
      ['Bác sĩ', '今日はお風呂に入らないでください。この薬を飲まなければなりません。', 'きょうはおふろにはいらないでください。このくすりをのまなければなりません。', 'Hôm nay anh đừng tắm bồn nhé. Anh phải uống thuốc này.'],
      ['Minh', '明日は病院へ来なくてもいいですか。', 'あしたはびょういんへこなくてもいいですか。', 'Ngày mai tôi không cần đến bệnh viện có được không ạ?'],
    ],
    [
      ['覚える', 'おぼえる', 'oboeru', 'Ghi nhớ, học thuộc', 'Động từ II', '今日中に二十語覚えなければなりません。', 'Trong hôm nay tôi phải thuộc 20 từ.'],
      ['忘れる', 'わすれる', 'wasureru', 'Quên', 'Động từ II', 'パスポートを忘れないでください。', 'Đừng quên hộ chiếu nhé.'],
      ['なくす', 'なくす', 'nakusu', 'Làm mất', 'Động từ I', '学生証をなくさないように気をつけます。', 'Tôi cẩn thận để không làm mất thẻ sinh viên.'],
      ['払う', 'はらう', 'harau', 'Trả tiền, thanh toán', 'Động từ I', 'ここで料金を払います。', 'Thanh toán phí ở đây.'],
      ['返す', 'かえす', 'kaesu', 'Trả lại', 'Động từ I', '金曜日までに本を返さなければなりません。', 'Tôi phải trả sách trước thứ Sáu.'],
      ['心配する', 'しんぱいする', 'shinpai suru', 'Lo lắng', 'Động từ III', 'どうぞ心配しないでください。', 'Xin đừng lo lắng nhé.'],
    ],
    [
      ['Vないで ください', 'Xin đừng làm V', 'Động từ thể ない + でください', 'Yêu cầu hoặc khuyên nhủ người nghe không làm một việc gì đó.', 'ここで写真を撮らないでください。', 'Xin đừng chụp ảnh ở đây.', 'Chia sai động từ nhóm I kết thúc bằng う thành あ (phải đổi sang わ: 払う → 払わない).', 'Chia đúng thể ない của 買う (mua): 高いですから、（　）でください。', ['買わない', '買あない', '買いない', '買えない'], 0],
      ['Vなければなりません / Vなくてもいいです', 'Phải làm V / Không cần làm V cũng được', 'Vない bỏ い + ければなりません | Vない bỏ い + くてもいいです', 'Diễn tả nghĩa vụ bắt buộc hoặc sự miễn trừ không cần thiết.', '毎日復習しなければなりません。日曜日は学校へ行かなくてもいいです。', 'Mỗi ngày phải ôn tập. Chủ nhật không cần đến trường.', 'Nhầm Vなくてもいいです (không cần làm) với Vてはいけません (cấm làm).', 'Chọn nghĩa đúng cho 「明日は来なくてもいいです」:', ['Ngày mai không cần đến cũng được', 'Ngày mai cấm đến', 'Ngày mai nhất định phải đến', 'Ngày mai muốn đến'], 0],
    ],
    [
      ['薬', 'DƯỢC', 'ヤク', 'くすり', 'Thuốc men', '艹 (Thảo)', 16, [['薬局', 'やっきょく', 'Hiệu thuốc'], ['飲み薬', 'のみぐすり', 'Thuốc uống']], '食後に薬を飲みます。', 'Uống thuốc sau bữa ăn.'],
      ['病', 'BỆNH', 'ビョウ', 'や-む', 'Ốm đau, bệnh tật', '疒 (Nạch)', 10, [['病院', 'びょういん', 'Bệnh viện'], ['病気', 'びょうき', 'Căn bệnh']], '病院で診てもらいます。', 'Đi khám ở bệnh viện.'],
    ],
  ],
  [
    18, 'Bài 18: Thể từ điển (辞書形), Khả năng & Sở thích', 'Chia thể nguyên mẫu Vる, diễn tả khả năng (Vることができます), sở thích (Vことです) và trước khi (Vる前に).', 'Thể từ điển & Sở thích',
    [
      ['Sato', 'ミンさんの趣味は何ですか。', 'みんさんのしゅみはなんですか。', 'Sở thích của Minh là gì vậy?'],
      ['Minh', '私の趣味は写真を撮ることです。少しギターを弾くこともできます。', 'わたしのしゅみはしゃしんをとることです。すこしぎたーをひくこともできます。', 'Sở thích của tôi là chụp ảnh. Tôi cũng có thể chơi guitar một chút.'],
    ],
    [
      ['できる', 'できる', 'dekiru', 'Có thể làm được', 'Động từ II', '日本語でメールを書くことができます。', 'Tôi có thể viết email bằng tiếng Nhật.'],
      ['洗う', 'あらう', 'arau', 'Rửa, giặt', 'Động từ I', '食べる前に手を洗います。', 'Rửa tay trước khi ăn.'],
      ['弾く', 'ひく', 'hiku', 'Chơi (nhạc cụ dây/phím)', 'Động từ I', 'ピアノを弾くことができます。', 'Tôi có thể chơi piano.'],
      ['歌う', 'うたう', 'utau', 'Hát', 'Động từ I', '日本の歌を歌うことが好きです。', 'Tôi thích hát nhạc Nhật.'],
      ['集める', 'あつめる', 'atsumeru', 'Sưu tầm, thu thập', 'Động từ II', '趣味は切手を集めることです。', 'Sở thích là sưu tầm tem.'],
      ['趣味', 'しゅみ', 'shumi', 'Sở thích', 'Danh từ', 'あなたの趣味は何ですか。', 'Sở thích của bạn là gì?'],
    ],
    [
      ['V(る) + ことができます / 趣味は V(る) ことです', 'Có thể làm V / Sở thích là việc làm V', 'Động từ thể từ điển + ことができます | 趣味は + Vる + ことです', 'Danh từ hóa động từ bằng こと để biểu thị năng lực hoặc sở thích.', '漢字を百個読むことができます。', 'Tôi có thể đọc được 100 chữ Kanji.', 'Dùng Vます trước ことができます (phải dùng thể từ điển Vる).', 'Chọn dạng đúng: 日本語で（　）ことができます。', ['話す', '話します', '話して', '話した'], 0],
      ['V(る) / Nの + 前に', 'Trước khi làm V / Trước N', 'V(thể từ điển) + 前に | Danh từ + の + 前に', 'Luôn dùng thể từ điển Vる trước 前に bất kể mệnh đề chính ở thì hiện tại hay quá khứ.', '寝る前に、必ず単語を復習します。', 'Trước khi ngủ tôi nhất định ôn lại từ vựng.', 'Dùng nhầm thể quá khứ Vた trước 前に.', 'Chọn dạng động từ đúng: 日本へ（　）前に、日本語を勉強しました。', ['行く', '行った', '行って', '行きます'], 0],
    ],
    [
      ['前', 'TIỀN', 'ゼン', 'まえ', 'Phía trước, trước khi', '刂 (Đao)', 9, [['午前', 'ごぜん', 'Buổi sáng'], ['名前', 'なまえ', 'Họ tên']], '駅の前で待ちます。', 'Tôi đợi trước nhà ga.'],
      ['後', 'HẬU', 'ゴ, コウ', 'あと, うし-ろ', 'Phía sau, sau khi', '彳 (Xích)', 9, [['午後', 'ごご', 'Buổi chiều'], ['最後', 'さいご', 'Cuối cùng']], '授業の後で復習します。', 'Sau giờ học tôi ôn bài.'],
    ],
  ],
  [
    19, 'Bài 19: Thể た (た形), Kinh nghiệm & Liệt kê たり', 'Chia thể quá khứ ngắn た, kể trải nghiệm (Vたことがあります), liệt kê hành động (たり〜たり) và biến đổi (なります).', 'Kinh nghiệm & Biến đổi',
    [
      ['An', '日本へ行ったことがありますか。', 'にほんへいったことがありますか。', 'Bạn đã từng đi Nhật Bản bao giờ chưa?'],
      ['Minh', 'はい、一度あります。京都でお寺を見たり、抹茶を飲んだりしました。', 'はい、いちどあります。きょうとでおてらをみたり、まっちゃをのんだりしました。', 'Rồi, một lần rồi. Ở Kyoto mình đã đi thăm chùa, uống trà matcha...'],
    ],
    [
      ['登る', 'のぼる', 'noboru', 'Leo (núi)', 'Động từ I', '富士山に登ったことがあります。', 'Tôi đã từng leo núi Phú Sĩ.'],
      ['泊まる', 'とまる', 'tomaru', 'Trọ lại, ở qua đêm', 'Động từ I', '日本の旅館に泊まりたいです。', 'Tôi muốn ở trọ tại lữ quán Nhật.'],
      ['掃除する', 'そうじする', 'souji suru', 'Dọn dẹp vệ sinh', 'Động từ III', '日曜日は部屋を掃除したりします。', 'Chủ nhật tôi dọn dẹp phòng và làm vài việc khác.'],
      ['洗濯する', 'せんたくする', 'sentaku suru', 'Giặt giũ', 'Động từ III', '朝、洗濯をしました。', 'Buổi sáng tôi đã giặt đồ.'],
      ['練習する', 'れんしゅうする', 'renshuu suru', 'Luyện tập', 'Động từ III', '毎日聴解を練習しています。', 'Mỗi ngày tôi luyện nghe hiểu.'],
      ['なる', 'なる', 'naru', 'Trở nên, trở thành', 'Động từ I', 'だんだん暖かくなりました。', 'Trời dần dần trở nên ấm áp hơn.'],
    ],
    [
      ['V(た) + ことがあります', 'Đã từng làm V (trải nghiệm)', 'Động từ thể た + ことがあります (phủ định: ことがありません)', 'Kể về kinh nghiệm từng trải qua trong đời.', '馬に乗ったことがありますか。— いいえ、一度もありません。', 'Bạn đã từng cưỡi ngựa chưa? — Chưa, chưa lần nào cả.', 'Nhầm Vたことがあります (từng làm) với quá khứ đơn Vました (đã làm hôm qua).', 'Hoàn thành câu: すしを（　）ことがありますか。', ['食べた', '食べる', '食べて', '食べます'], 0],
      ['V1たり、V2たり します / Aくなります・になります', 'Lúc thì làm V1, lúc thì làm V2 / Trở nên...', 'V1た+り、V2た+り + します | A-い→く + なります | A-な/N + に + なります', 'Liệt kê đại diện các hành động tiêu biểu và diễn tả sự biến đổi trạng thái.', '休みの日は本を読んだり、音楽を聞いたりします。日本語が上手になりました。', 'Ngày nghỉ tôi đọc sách, nghe nhạc... Tiếng Nhật đã trở nên giỏi hơn.', 'Quên します ở cuối cấu trúc VたりVたり.', 'Chọn dạng biến đổi đúng của 強い (mạnh): 毎日練習して、（　）なりました。', ['強く', '強いに', '強いで', '強くて'], 0],
    ],
    [
      ['山', 'SƠN', 'サン', 'やま', 'Ngọn núi', '山 (Sơn)', 3, [['富士山', 'ふじさん', 'Núi Phú Sĩ'], ['登山', 'とざん', 'Leo núi']], '山の上は涼しいです。', 'Trên đỉnh núi rất mát.'],
      ['川', 'XUYÊN', 'セン', 'かわ', 'Con sông', '川 (Xuyên)', 3, [['河川', 'かせん', 'Sông ngòi'], ['山川', 'やまかわ', 'Sông núi']], 'きれいな川が流れています。', 'Dòng sông trong xanh đang chảy.'],
    ],
  ],
  [
    20, 'Bài 20: Thể thông thường (普通形) trong giao tiếp thân mật', 'Chuyển đổi giữa thể lịch sự (丁寧形) và thể thông thường (普通形) cho động từ, tính từ và danh từ.', 'Giao tiếp thân mật',
    [
      ['Kenta', '明日、暇？一緒に映画を見に行かない？', 'あした、ひま？いっしょにえいがをみにいかない？', 'Ngày mai rảnh không? Đi xem phim chung nhé?'],
      ['Minh', 'うん、いいよ！何時に会う？', 'うん、いいよ！なんじにあう？', 'Ừ, được đấy! Mấy giờ gặp nhau?'],
    ],
    [
      ['要る', 'いる', 'iru', 'Cần thiết (động từ nhóm I)', 'Động từ I', 'ビザが要る。', 'Cần thị thực (visa).'],
      ['調べる', 'しらべる', 'shiraberu', 'Tra cứu, điều tra', 'Động từ II', 'ネットで意味を調べる。', 'Tra nghĩa trên mạng.'],
      ['修理する', 'しゅうりする', 'shuuri suru', 'Sửa chữa', 'Động từ III', '自転車を修理した。', 'Đã sửa xe đạp rồi.'],
      ['僕', 'ぼく', 'boku', 'Tớ, mình (nam thân mật)', 'Đại từ', '僕も一緒に行くよ。', 'Tớ cũng đi cùng nhé.'],
      ['君', 'きみ', 'kimi', 'Cậu (thân mật)', 'Đại từ', '君の夢は何？', 'Ước mơ của cậu là gì?'],
      ['言葉', 'ことば', 'kotoba', 'Từ ngữ, ngôn từ', 'Danh từ', '新しい言葉を覚えた。', 'Mình đã nhớ từ mới rồi.'],
    ],
    [
      ['Thể thông thường của Động từ (Vる / Vない / Vた / Vなかった)', 'Cách nói thân mật với bạn bè, gia đình', 'Vます→Vる | Vません→Vない | Vました→Vた | Vませんでした→Vなかった', 'Dùng trong giao tiếp thân mật và là nền tảng bắt buộc cho mọi mệnh đề phụ N4–N1.', '昨日友達に会った。今日は行かない。', 'Hôm qua gặp bạn. Hôm nay không đi.', 'Giữ です sau động từ thể thông thường (như 行くです là sai hoàn toàn).', 'Chuyển 「食べませんでした」 sang thể thông thường:', ['食べなかった', '食べない', '食べた', '食べません'], 0],
      ['Thể thông thường của Tính từ & Danh từ', 'A-い / A-なだ / Nだ', 'A-い (bỏ です) | A-な・N (です→だ, じゃありません→じゃない, でした→だった)', 'Trong câu hỏi thân mật thường bỏ だ và lên giọng ở cuối câu.', 'この本、面白い？— うん、すごく面白いよ。', 'Quyển sách này hay không? — Ừ, hay lắm đấy.', 'Thêm だ sau tính từ đuôi い (面白いだ là sai!).', 'Chuyển 「静かでした」 sang thể thông thường:', ['静かだった', '静かだ', '静かかった', '静かじゃない'], 0],
    ],
    [
      ['友', 'HỮU', 'ユウ', 'とも', 'Bạn bè', '又 (Hựu)', 4, [['友達', 'ともだち', 'Bạn bè'], ['友人', 'ゆうじん', 'Bạn hữu']], '親友と旅行します。', 'Tôi đi du lịch với bạn thân.'],
      ['言', 'NGÔN', 'ゲン, ゴン', 'い-う, こと', 'Lời nói, phát ngôn', '言 (Ngôn)', 7, [['言葉', 'ことば', 'Từ ngữ'], ['方言', 'ほうげん', 'Tiếng địa phương']], '感謝の言葉を伝えます。', 'Gửi lời cảm ơn.'],
    ],
  ],
  [
    21, 'Bài 21: Nêu ý kiến (~と思います) & Trích dẫn (~と言いました)', 'Bày tỏ suy nghĩ, phỏng đoán bằng ~と思います và thuật lại lời nói bằng ~と言いました.', 'Quan điểm & Trích dẫn',
    [
      ['An', '日本の生活についてどう思いますか。', 'にほんのせいかつについてどうおもいますか。', 'Bạn nghĩ sao về cuộc sống ở Nhật?'],
      ['Minh', 'とても便利だと思います。でも、物価が少し高いでしょう？', 'とてもべんりだとおもいます。でも、ぶっかがすこしたかいでしょう？', 'Mình nghĩ rất tiện lợi. Nhưng vật giá hơi đắt đúng không?'],
    ],
    [
      ['思う', 'おもう', 'omou', 'Nghĩ, cho rằng', 'Động từ I', '明日は雨が降ると思います。', 'Tôi nghĩ ngày mai trời sẽ mưa.'],
      ['言う', 'いう', 'iu', 'Nói', 'Động từ I', '先生は来週試験があると言いました。', 'Thầy nói tuần sau có bài thi.'],
      ['勝つ', 'かつ', 'katsu', 'Chiến thắng', 'Động từ I', '私たちのチームが勝つと思います。', 'Tôi nghĩ đội mình sẽ thắng.'],
      ['負ける', 'まける', 'makeru', 'Thua cuộc', 'Động từ II', '絶対に負けたくありません。', 'Tôi tuyệt đối không muốn thua.'],
      ['役に立つ', 'やくにたつ', 'yaku ni tatsu', 'Có ích, hữu dụng', 'Cụm động từ', 'このアプリは勉強に役に立ちます。', 'Ứng dụng này rất có ích cho việc học.'],
      ['意見', 'いけん', 'iken', 'Ý kiến, quan điểm', 'Danh từ', 'あなたの意見を聞かせてください。', 'Hãy cho tôi nghe ý kiến của bạn.'],
    ],
    [
      ['[Thể thông thường] + と思います', 'Tôi nghĩ rằng / Tôi đoán rằng...', 'Thể thông thường (A-な/N + だ) + と + 思います', 'Diễn đạt nhận định, phỏng đoán hoặc ý kiến cá nhân. Trước と phải dùng thể thông thường.', 'HUST Nihongoはとても便利だと思います。', 'Tôi nghĩ HUST Nihongo rất tiện lợi.', 'Quên だ sau danh từ/tính từ な trước と思います (便利と思います là thiếu だ).', 'Chọn câu đúng: 明日、晴れ（　）と思います。', ['だ', 'です', 'な', 'の'], 0],
      ['[Thể thông thường] + と言いました / 〜でしょう？', 'Ai đó đã nói rằng... / ... đúng không?', 'Thể thông thường + と + 言いました | Thể thông thường (bỏ だ) + でしょう？', 'Thuật lại gián tiếp lời nói của người khác và xác nhận sự đồng tình của người nghe.', '田中さんは明日休むと言いました。', 'Anh Tanaka nói ngày mai anh ấy sẽ nghỉ.', 'Giữ だ trước でしょう (便利だでしょう là sai, phải là 便利でしょう).', 'Chọn dạng đúng trước と言いました: 先生は「明日テストがある」（　）言いました。', ['と', 'を', 'に', 'が'], 0],
    ],
    [
      ['思', 'TƯ', 'シ', 'おも-う', 'Suy nghĩ, cảm thấy', '心 (Tâm)', 9, [['思い出', 'おもいで', 'Kỷ niệm'], ['意思', 'いし', 'Ý chí']], '素晴らしいアイデアだと思います。', 'Tôi nghĩ đó là ý tưởng tuyệt vời.'],
      ['見', 'KIẾN', 'ケン', 'み-る', 'Nhìn, thấy, ý kiến', '見 (Kiến)', 7, [['意見', 'いけん', 'Ý kiến'], ['見学', 'けんがく', 'Tham quan học tập']], '工場を見学しました。', 'Tôi đã tham quan nhà máy.'],
    ],
  ],
  [
    22, 'Bài 22: Mệnh đề bổ nghĩa danh từ (連体修飾)', 'Dùng cả một câu/mệnh đề thể thông thường đứng trước để bổ nghĩa chi tiết cho danh từ.', 'Mệnh đề định ngữ',
    [
      ['Lan', 'あそこに立っている人はだれですか。', 'あそこにたっているひとはだれですか。', 'Người đang đứng ở đằng kia là ai vậy?'],
      ['Minh', '昨日紹介したハノイ工科大学の先輩です。', 'きのうしょうかいしたはのいこうかだいがくのせんぱいです。', 'Là anh khóa trên ở Bách khoa mà hôm qua mình giới thiệu đấy.'],
    ],
    [
      ['着る', 'きる', 'kiru', 'Mặc (áo, đồ phần trên)', 'Động từ II', '白いシャツを着ている人が先生です。', 'Người đang mặc áo sơ mi trắng là thầy giáo.'],
      ['履く', 'はく', 'haku', 'Đi (giày), mặc (quần/váy)', 'Động từ I', '新しい靴を履いています。', 'Đang đi đôi giày mới.'],
      ['かぶる', 'かぶる', 'kaburu', 'Đội (mũ)', 'Động từ I', '帽子をかぶっている子供です。', 'Là đứa bé đang đội mũ.'],
      ['かける', 'かける', 'kakeru', 'Đeo (kính)', 'Động từ II', '眼鏡をかけている人は田中さんです。', 'Người đeo kính là anh Tanaka.'],
      ['生まれる', 'うまれる', 'umareru', 'Được sinh ra', 'Động từ II', 'ここは私が生まれた町です。', 'Đây là thị trấn nơi tôi sinh ra.'],
      ['約束の時間', 'やくそくのじかん', 'yakusoku no jikan', 'Giờ hẹn', 'Danh từ', '約束の時間に間に合いました。', 'Tôi đã kịp giờ hẹn.'],
    ],
    [
      ['[Mệnh đề thể thông thường] + Danh từ', 'Danh từ mà ...', '[Chủ ngữ が + V(thể thông thường)] + Danh từ', 'Mệnh đề bổ nghĩa luôn đứng TRƯỚC danh từ; chủ ngữ trong mệnh đề phụ đổi từ は sang が.', 'これは母が作ったケーキです。', 'Đây là chiếc bánh mà mẹ tôi đã làm.', 'Dùng trợ từ は thay vì が cho chủ ngữ bên trong mệnh đề định ngữ.', 'Chọn câu định ngữ đúng: これは私が昨日（　）本です。', ['買った', '買いました', '買って', '買い'], 0],
      ['V(る) + 時間 / 約束 / 用事', 'Thời gian / Cuộc hẹn / Việc bận để làm V', 'V(thể từ điển) + 時間・約束・用事 + が あります/ありません', 'Bổ nghĩa mục đích cho danh từ trừu tượng.', '朝ごはんを食べる時間がありません。', 'Tôi không có thời gian để ăn sáng.', 'Dùng nhầm Vます trước 時間.', 'Hoàn thành câu: 友達に（　）約束があります。', ['会う', '会います', '会って', '会い'], 0],
    ],
    [
      ['着', 'TRƯỚC', 'チャク', 'き-る, つ-く', 'Mặc, đến nơi', '目 (Mục)', 12, [['到着', 'とうちゃく', 'Đến nơi'], ['着物', 'きもの', 'Kimono']], '空港に到着しました。', 'Đã đến sân bay.'],
      ['町', 'ĐINH', 'チョウ', 'まち', 'Thị trấn, khu phố', '田 (Điền)', 7, [['町中', 'まちなか', 'Trong phố'], ['下町', 'したまち', 'Khu phố cổ']], '静かな町に住みたいです。', 'Tôi muốn sống ở khu phố yên tĩnh.'],
    ],
  ],
  [
    23, 'Bài 23: Mệnh đề thời gian (~とき) & Quy luật tự nhiên (~と)', 'Phân biệt Vる とき và Vた とき; diễn tả kết quả tất yếu hoặc chỉ đường với Vる と.', 'Thời điểm & Chỉ đường',
    [
      ['Du khách', 'すみません、図書館はどうやって行きますか。', 'すみません、としょかんはどうやっていきますか。', 'Xin lỗi, đi đến thư viện bằng đường nào ạ?'],
      ['Minh', 'この道をまっすぐ行くと、右にあります。', 'このみちをまっすぐいくと、みぎにあります。', 'Đi thẳng con đường này là sẽ thấy ở bên tay phải ạ.'],
    ],
    [
      ['回す', 'まわす', 'mawasu', 'Vặn, xoay', 'Động từ I', 'このつまみを右へ回すと、音が大きくなります。', 'Vặn nút này sang phải thì âm thanh to lên.'],
      ['引く', 'ひく', 'hiku', 'Kéo', 'Động từ I', 'ドアを引いて開けます。', 'Kéo cửa để mở.'],
      ['変える', 'かえる', 'kaeru', 'Thay đổi (tha động từ)', 'Động từ II', '計画を変えました。', 'Tôi đã thay đổi kế hoạch.'],
      ['渡る', 'わたる', 'wataru', 'Băng qua (cầu, đường)', 'Động từ I', '橋を渡ると、公園があります。', 'Qua cầu là có công viên.'],
      ['曲がる', 'まがる', 'magaru', 'Rẽ, quẹo', 'Động từ I', '次の角を左へ曲がってください。', 'Xin hãy rẽ trái ở góc đường tiếp theo.'],
      ['交差点', 'こうさてん', 'kousaten', 'Ngã tư, giao lộ', 'Danh từ', '交差点をまっすぐ行きます。', 'Đi thẳng qua ngã tư.'],
    ],
    [
      ['Vる / Vた / A / Nの + とき', 'Khi ... / Lúc ...', 'Vる/Vない/Vた + とき | A-い + とき | A-な+な + とき | N+の + とき', 'Vる とき chỉ trước khi hoàn tất hành động; Vた とき chỉ sau khi hành động đã hoàn thành.', '日本へ行くとき、かばんを買いました。日本へ行ったとき、富士山を見ました。', 'Lúc chuẩn bị đi Nhật tôi mua vali. Lúc đã sang Nhật tôi ngắm núi Phú Sĩ.', 'Quên trợ từ の sau danh từ trước とき (ví dụ 子供のとき).', 'Chọn dạng đúng: 暇（　）とき、いつも本を読みます。', ['な', 'の', 'だ', 'に'], 0],
      ['V(る) / V(ない) + と、Kết quả tất yếu', 'Hễ làm V thì tất yếu xảy ra...', 'V(thể từ điển / thể ない) + と、Kết quả tự nhiên/máy móc/chỉ đường', 'Không dùng câu mệnh lệnh, ý chí hay nhờ vả ở mệnh đề sau と.', '春になると、桜が咲きます。このボタンを押すと、お釣りが出ます。', 'Hễ sang xuân thì hoa anh đào nở. Bấm nút này là tiền thừa đi ra.', 'Dùng Vてください ở vế sau của と.', 'Hoàn thành câu chỉ đường: あの橋を渡る（　）、左に駅があります。', ['と', 'を', 'で', 'へ'], 0],
    ],
    [
      ['道', 'ĐẠO', 'ドウ', 'みち', 'Con đường, đạo lý', '辶 (Sước)', 12, [['道路', 'どうろ', 'Đường sá'], ['柔道', 'じゅうどう', 'Võ Judo']], 'この道をまっすぐ行きます。', 'Đi thẳng con đường này.'],
      ['右', 'HỮU', 'ウ, ユウ', 'みぎ', 'Bên phải', '口 (Khẩu)', 5, [['右側', 'みぎがわ', 'Phía bên phải'], ['左右', 'さゆう', 'Trái phải']], '右へ曲がってください。', 'Hãy rẽ sang phải.'],
    ],
  ],
  [
    24, 'Bài 24: Hành động cho – nhận (くれます & Vてあげる/もらう/くれる)', 'Hoàn thiện hệ thống cho nhận hành động và ơn huệ trong văn hóa giao tiếp Nhật Bản.', 'Cho nhận hành động',
    [
      ['Lan', 'そのアプリ、使いやすそうですね。', 'そのあぷり、つかいやすそうですね。', 'Ứng dụng đó trông dễ dùng nhỉ.'],
      ['Minh', 'ええ、先輩が使い方を丁寧に教えてくれました。', 'ええ、せんぱいがつかいかたをていねいにおしえてくれました。', 'Ừ, anh khóa trên đã hướng dẫn cách dùng cho mình rất tận tình.'],
    ],
    [
      ['くれる', 'くれる', 'kureru', 'Cho (tôi / người nhà tôi)', 'Động từ II', '先生が日本の本をくれました。', 'Thầy giáo đã tặng tôi sách Nhật.'],
      ['直す', 'なおす', 'naosu', 'Sửa lỗi, chỉnh sửa', 'Động từ I', '先生が作文を直してくれました。', 'Thầy giáo đã sửa bài văn cho tôi.'],
      ['連れて行く', 'つれていく', 'tsurete iku', 'Dẫn ai đi cùng', 'Động từ I', '友達をハノイの旧市街へ連れて行きました。', 'Tôi đã dẫn bạn đi phố cổ Hà Nội.'],
      ['紹介する', 'しょうかいする', 'shoukai suru', 'Giới thiệu', 'Động từ III', '先輩が会社を紹介してくれました。', 'Anh khóa trên đã giới thiệu công ty cho tôi.'],
      ['案内する', 'あんないする', 'annai suru', 'Hướng dẫn tham quan', 'Động từ III', '大学の中を案内してあげました。', 'Tôi đã dẫn đi tham quan trong trường.'],
      ['説明する', 'せつめいする', 'setsumei suru', 'Giải thích', 'Động từ III', '分かりやすく説明してもらいました。', 'Tôi đã được giải thích một cách dễ hiểu.'],
    ],
    [
      ['Vて くれます (Người khác làm giúp tôi)', 'Ai đó làm V cho tôi', 'Người thực hiện は/が + (私に) + Vて + くれます', 'Dùng くれます khi người nhận hành động là "tôi" hoặc thành viên gia đình mình — thể hiện lòng biết ơn.', '山田さんが駅まで車で送ってくれました。', 'Anh Yamada đã lái xe đưa tôi ra tận ga.', 'Dùng nhầm あげます khi người khác làm cho mình.', 'Chọn động từ đúng: 友達が日本語を教えて（　）。', ['くれました', 'あげました', 'もらいました', 'やりました'], 0],
      ['Vて あげます / Vて もらいます', 'Làm giúp ai / Được ai làm giúp', '私は Người に Vてあげます | 私は Người に Vてもらいます', 'Vてあげます: mình làm cho người khác; Vてもらいます: mình nhờ hoặc nhận được sự giúp đỡ từ ai đó.', '私は先輩に漢字を教えてもらいました。', 'Tôi đã được anh khóa trên chỉ dạy Kanji.', 'Dùng Vてあげます trực tiếp với cấp trên (dễ gây thất lễ; nên dùng Vましょうか).', 'Chọn câu đúng nghĩa "Tôi được bạn sửa máy tính cho": 友達にパソコンを（　）。', ['直してもらいました', '直してあげました', '直してくれました', '直しました'], 0],
    ],
    [
      ['車', 'XA', 'シャ', 'くるま', 'Xe cộ, ô tô', '車 (Xa)', 7, [['電車', 'でんしゃ', 'Tàu điện'], ['自転車', 'じてんしゃ', 'Xe đạp']], '車で空港へ行きます。', 'Tôi đi sân bay bằng ô tô.'],
      ['駅', 'DỊCH', 'エキ', '—', 'Nhà ga', '馬 (Mã)', 14, [['駅前', 'えきまえ', 'Trước nhà ga'], ['東京駅', 'とうきょうえき', 'Ga Tokyo']], '駅で友達と会います。', 'Gặp bạn ở nhà ga.'],
    ],
  ],
  [
    25, 'Bài 25: Điều kiện たら, Nhượng bộ ても & Tổng ôn N5', 'Diễn đạt giả định "nếu..." (~たら), "dù... vẫn..." (~ても) và tổng kết năng lực JLPT N5.', 'Điều kiện & Tổng kết N5',
    [
      ['An', 'JLPT N5に合格したら、次は何を勉強しますか。', 'JLPT N5にごうかくしたら、つぎはなにをべんきょうしますか。', 'Sau khi đỗ JLPT N5 thì tiếp theo bạn sẽ học gì?'],
      ['Minh', '難しくても、毎日続けてN4とN3を目指します！', 'むずかしくても、まいにちつづけてN4とN3をめざします！', 'Dù có khó mình vẫn duy trì học mỗi ngày để chinh phục N4 và N3!'],
    ],
    [
      ['考える', 'かんがえる', 'kangaeru', 'Suy nghĩ, cân nhắc', 'Động từ II', 'よく考えてから決めます。', 'Tôi sẽ suy nghĩ kỹ rồi quyết định.'],
      ['着く', 'つく', 'tsuku', 'Đến nơi', 'Động từ I', '駅に着いたら、電話してください。', 'Khi nào đến ga hãy gọi điện cho mình nhé.'],
      ['頑張る', 'がんばる', 'ganbaru', 'Cố gắng, nỗ lực', 'Động từ I', '試験に向けて毎日頑張ります。', 'Tôi nỗ lực mỗi ngày hướng tới kỳ thi.'],
      ['もし', 'もし', 'moshi', 'Nếu giả sử', 'Phó từ', 'もし時間があったら、日本へ行きたいです。', 'Nếu có thời gian tôi muốn đi Nhật.'],
      ['いくら', 'いくら', 'ikura', 'Dù ... bao nhiêu đi nữa', 'Phó từ', 'いくら難しくても、諦めません。', 'Dù khó đến đâu tôi cũng không bỏ cuộc.'],
      ['合格', 'ごうかく', 'goukaku', 'Thi đỗ, đạt chuẩn', 'Danh từ', 'N5に合格したら、お祝いしましょう。', 'Nếu đỗ N5 thì cùng ăn mừng nhé.'],
    ],
    [
      ['Vた / Aかった / Nだった + ら', 'Nếu ... / Khi nào ... xong thì ...', 'Thể quá khứ ngắn + ら (phủ định: なかったら)', 'Diễn đạt điều kiện giả định hoặc mốc thời điểm chắc chắn xảy ra trong tương lai.', '雨が降ったら、試合は中止です。大学を出たら、日本で働きたいです。', 'Nếu trời mưa trận đấu sẽ hủy. Sau khi tốt nghiệp đại học tôi muốn làm ở Nhật.', 'Dùng nhầm thể từ điển Vる + ら (phải là Vた + ら).', 'Chia điều kiện たら của 行く: 日本へ（　）、富士山を見たいです。', ['行ったら', '行くら', '行いたら', '行きますら'], 0],
      ['Vても / Aくても / Aな・Nでも', 'Cho dù ... vẫn ...', 'Vて + も | A-い→くても | A-な・N + でも', 'Diễn đạt quan hệ nhượng bộ ngược lại với điều kiện nêu ra.', '雨が降っても、毎日学校へ行きます。安くても、買いません。', 'Dù trời mưa tôi vẫn đi học mỗi ngày. Dù rẻ tôi cũng không mua.', 'Quên đổi い thành くても với tính từ đuôi い.', 'Chọn câu đúng nghĩa "Cho dù bận tôi vẫn học tiếng Nhật": （　）、日本語を勉強します。', ['忙しくても', '忙しいても', '忙しいでも', '忙しでも'], 0],
    ],
    [
      ['年', 'NIÊN', 'ネン', 'とし', 'Năm, tuổi tác', '干 (Can)', 6, [['今年', 'ことし', 'Năm nay'], ['来年', 'らいねん', 'Năm sau']], '今年の目標はN5合格です。', 'Mục tiêu năm nay là đỗ N5.'],
      ['毎', 'MỖI', 'マイ', '—', 'Mỗi, hằng', '毋 (Vô)', 6, [['毎日', 'まいにち', 'Mỗi ngày'], ['毎朝', 'まいあさ', 'Mỗi sáng']], '毎日続けることが大切です。', 'Duy trì mỗi ngày là điều quan trọng.'],
    ],
  ],
];

export const N5_UNITS: UnitSeed[] = RAW_N5_UNITS.map(
  ([unitNumber, title, description, topic, dialogue, vocab, grammar, kanji]) => ({
    id: `unit-n5-${String(unitNumber).padStart(2, '0')}`,
    levelId: 'lvl-n5',
    levelCode: 'N5',
    unitNumber,
    title,
    description,
    topic,
    sourceAttribution: SRC_N5,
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
