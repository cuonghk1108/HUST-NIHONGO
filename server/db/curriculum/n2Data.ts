import type { UnitSeed } from './types.ts';

const SRC_N2 = 'Giáo trình trung cao cấp N2 biên soạn nội bộ HUST Nihongo';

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

const RAW_N2_UNITS: RawUnit[] = [
  [
    1, 'Unit 1: Văn phong Doanh nghiệp & Quy chuẩn (~に際して・~にあたって)', 'Biểu đạt thời điểm quan trọng, khởi đầu dự án và thông cáo chính thức bằng ~に際して và ~にあたって.', 'Thông cáo & Khởi động dự án',
    [
      ['Bucho', '新プロジェクトの開始にあたって、開発チーム全員で目標を再確認しましょう。', 'しんぷろじぇくとのかいしにあたって、かいはつちーむぜんいんでもくひょうをさいかくにんしましょう。', 'Nhân dịp khởi động dự án mới, toàn đội phát triển hãy xác nhận lại mục tiêu nhé.'],
      ['Minh', '承知いたしました。導入に際して、セキュリティ要件も徹底的に見直します。', 'しょうちいたしました。どうにゅうにさいして、せきゅりてぃようけんもてっていてきにみなおします。', 'Vâng, em rõ rồi ạ. Nhân lúc triển khai, em cũng sẽ rà soát triệt để các yêu cầu bảo mật.'],
    ],
    [
      ['導入', 'どうにゅう', 'dounyuu', 'Đưa vào sử dụng, triển khai', 'Danh từ', '新システムの導入に際して研修を行います。', 'Tổ chức đào tạo nhân dịp triển khai hệ thống mới.'],
      ['要件', 'ようけん', 'youken', 'Yêu cầu kỹ thuật, điều kiện cần', 'Danh từ', '仕様書とセキュリティ要件を整理します。', 'Hệ thống hóa đặc tả và yêu cầu bảo mật.'],
      ['徹底的', 'てっていてき', 'tetteiteki', 'Triệt để, toàn diện', 'Tính từ な', '不具合の原因を徹底的に調査します。', 'Điều tra triệt để nguyên nhân lỗi.'],
      ['再確認', 'さいかくにん', 'saikakunin', 'Xác nhận lại', 'Danh từ', '締切日時を再確認してください。', 'Hãy xác nhận lại ngày giờ hạn chót.'],
      ['仕様書', 'しようしょ', 'shiyousho', 'Tài liệu đặc tả kỹ thuật', 'Danh từ', '仕様書に基づいて実装します。', 'Triển khai dựa trên tài liệu đặc tả.'],
      ['挨拶', 'あいさつ', 'aisatsu', 'Lời phát biểu, chào hỏi', 'Danh từ', '開会にあたって学長が挨拶します。', 'Hiệu trưởng phát biểu nhân lễ khai mạc.'],
    ],
    [
      ['Vる / N + にあたって(は)', 'Nhân dịp / Trước thềm (sự kiện trọng đại tích cực)', 'V(thể từ điển) / Danh từ sự kiện + にあたって(は)', 'Dùng cho những cột mốc quan trọng, mang sắc thái tích cực, trang trọng (khai trương, khởi công, tốt nghiệp).', '新しい人生を歩み出すにあたって、感謝の言葉を伝えたい。', 'Trước thềm bước vào chặng đường mới, tôi muốn gửi lời cảm ơn.', 'Dùng cho sự kiện tiêu cực hoặc thói quen sinh hoạt nhỏ (như 寝るにあたって).', 'Chọn mẫu trang trọng đúng: 新規事業を立ち上げる（　）、市場調査を綿密に行った。', ['にあたって', 'ついでに', 'くせに', 'わりに'], 0],
      ['Vる / N + に際して(は)', 'Nhân lúc / Khi thực hiện (thủ tục, sự kiện đặc biệt)', 'V(thể từ điển) / Danh từ + に際して(は) / に際し', 'Trung tính và rất hay xuất hiện trong hướng dẫn thủ tục, đăng ký, thông báo doanh nghiệp.', 'ご応募に際しては、履歴書をPDF形式でお送りください。', 'Khi ứng tuyển, xin vui lòng gửi sơ yếu lý lịch dưới định dạng PDF.', 'Dùng cho hành động lặp đi lặp lại mỗi ngày.', 'Điền mẫu phù hợp trong hướng dẫn sử dụng: ご利用（　）、注意事項をよくお読みください。', ['に際して', 'にあたりて', 'にとって', 'にかわって'], 0],
    ],
    [
      ['際', 'TẾ', 'サイ', 'きわ', 'Dịp, ranh giới, giao tiếp', '阝 (Phụ trái)', 14, [['国際', 'こくさい', 'Quốc tế'], ['実際', 'じっさい', 'Thực tế']], '実際に手を動かして学びます。', 'Thực hành bắt tay vào làm để học.'],
      ['徹', 'TRIỆT', 'テツ', '—', 'Xuyên suốt, triệt để', '彳 (Xích)', 15, [['徹底', 'てってい', 'Triệt để'], ['徹夜', 'てつや', 'Thức trắng đêm']], '品質管理を徹底します。', 'Quản lý chất lượng triệt để.'],
    ],
  ],
  [
    2, 'Unit 2: Nguyên nhân, Động lực & Hệ quả (~を契機に・~からには・~ばかりに)', 'Phân tích bước ngoặt (~を契機に), quyết tâm từ tiền đề đã định (~からには) và nguyên nhân hối tiếc (~ばかりに).', 'Bước ngoặt & Quyết tâm',
    [
      ['Minh', '日本留学を契機に、自分のキャリア観が大きく変わりました。', 'にほんりゅうがくをけいきに、じぶんのきゃりあかんがおおきくかわりました。', 'Lấy chuyến du học Nhật làm bước ngoặt, quan điểm nghề nghiệp của tôi đã thay đổi lớn.'],
      ['Sato', 'JLPT N2に申し込んだからには、絶対に一発で合格したいですね。', 'JLPT N2にもうしこんだからには、ぜったいにいっぱつでごうかくしたいですね。', 'Một khi đã đăng ký thi JLPT N2 rồi thì nhất định phải đỗ ngay lần đầu nhỉ.'],
    ],
    [
      ['契機', 'けいき', 'keiki', 'Bước ngoặt, cơ hội mở ra thay đổi', 'Danh từ', 'コンテスト入賞を契機に起業しました。', 'Lấy giải thưởng cuộc thi làm bước ngoặt để khởi nghiệp.'],
      ['一発', 'いっぱつ', 'ippatsu', 'Một phát ăn ngay, một lần duy nhất', 'Danh từ', '一発合格を目指して毎日勉強します。', 'Học mỗi ngày hướng tới đỗ ngay lần đầu.'],
      ['決意', 'けつい', 'ketsui', 'Quyết tâm', 'Danh từ', '強い決意を持って挑戦します。', 'Thử thách với quyết tâm mạnh mẽ.'],
      ['後悔', 'こうかい', 'koukai', 'Hối hận', 'Danh từ', '一言余計なことを言ったばかりに後悔した。', 'Chỉ vì lỡ nói thừa một câu mà hối hận.'],
      ['引き受ける', 'ひきうける', 'hikiukeru', 'Đảm nhận, nhận trách nhiệm', 'Động từ II', '仕事を引き受けたからには責任を果たす。', 'Một khi đã nhận việc thì phải tròn trách nhiệm.'],
      ['視野', 'しや', 'shiya', 'Tầm nhìn, phạm vi nhận thức', 'Danh từ', '異文化交流を通じて視野が広がりました。', 'Tầm nhìn mở rộng thông qua giao lưu đa văn hóa.'],
    ],
    [
      ['V(thông thường) / Nである + からには', 'Một khi đã ... thì đương nhiên phải ...', 'Vる/Vた / A-い / A-なである / Nである + からには', 'Vế sau luôn là quyết tâm, nghĩa vụ, lời khuyên hoặc phán đoán mạnh (〜たい / 〜なければならない / 〜はずだ).', 'プロジェクトに参加したからには、最後まで全力を尽くす。', 'Một khi đã tham gia dự án thì sẽ dốc toàn lực tới phút cuối.', 'Đặt sự việc khách quan ngẫu nhiên không có ý chí ở vế sau.', 'Hoàn thành câu quyết tâm: 日本で働くと決めた（　）、敬語も完璧に習得したい。', ['からには', 'ばかりに', 'あげくに', 'うちに'], 0],
      ['N + を契機に(して) / をきっかけに', 'Lấy N làm bước ngoặt / khởi đầu', 'Danh từ sự kiện + を契機に(して)', 'Trang trọng hơn をきっかけに; nhấn mạnh một biến cố tạo ra thay đổi sâu rộng về sau.', 'コロナ禍を契機に、オンライン教育が急速に普及した。', 'Lấy đại dịch làm bước ngoặt, giáo dục trực tuyến lan rộng nhanh chóng.', 'Dùng với hành động thường nhật không có tính bước ngoặt.', 'Chọn mẫu phù hợp: 技術革新（　）、産業構造が大きく転換した。', ['を契機に', 'をもとに', 'に際して', 'をめぐって'], 0],
    ],
    [
      ['契', 'KHẾ', 'ケイ', 'ちぎ-る', 'Cam kết, bước ngoặt', '大 (Đại)', 9, [['契約', 'けいやく', 'Hợp đồng'], ['契機', 'けいき', 'Bước ngoặt']], '業務委託契約を結びます。', 'Ký hợp đồng ủy thác công việc.'],
      ['悔', 'HỐI', 'カイ', 'く-いる, くや-しい', 'Hối hận, cay cú', '忄 (Tâm đứng)', 9, [['後悔', 'こうかい', 'Hối hận'], ['悔しい', 'くやしい', 'Tiếc nuối']], '悔いのない選択をします。', 'Đưa ra lựa chọn không hối tiếc.'],
    ],
  ],
  [
    3, 'Unit 3: So sánh, Tương phản & Giới hạn (~反面・~一方で・~に限って)', 'Phân tích hai mặt lợi–hại trong bài nghị luận (~反面・~一方で) và phạm vi đặc thù (~に限って).', 'Nghị luận Hai mặt',
    [
      ['Sensei', '生成AIは業務効率を劇的に高める反面、情報の真偽を検証する力がより求められます。', 'せいせいAIはぎょうむこうりつをげきてきにたかめるはんめん、じょうほうのしんぎをけんしょうするちからがよりもとめられます。', 'AI tạo sinh giúp tăng hiệu suất công việc vượt bậc, nhưng mặt trái là năng lực kiểm chứng thật giả của thông tin càng được đòi hỏi cao hơn.'],
      ['Minh', 'はい、便利なツールである一方で、依存しすぎない姿勢も重要ですね。', 'はい、べんりなつーるであるいっぽうで、いぞんしすぎないしせいもじゅうようですね。', 'Vâng, một mặt là công cụ tiện lợi, mặt khác thái độ không lệ thuộc quá mức cũng rất quan trọng ạ.'],
    ],
    [
      ['効率', 'こうりつ', 'kouritsu', 'Hiệu suất, hiệu quả', 'Danh từ', '作業効率を改善する仕組みを作ります。', 'Tạo cơ chế cải thiện hiệu suất công việc.'],
      ['検証する', 'けんしょうする', 'kenshou suru', 'Kiểm chứng, xác minh', 'Động từ III', '仮説を実験データで検証します。', 'Kiểm chứng giả thuyết bằng dữ liệu thực nghiệm.'],
      ['依存する', 'いぞんする', 'izon suru', 'Phụ thuộc, lệ thuộc', 'Động từ III', '自動翻訳に依存しすぎてはいけません。', 'Không được quá phụ thuộc vào dịch tự động.'],
      ['真偽', 'しんぎ', 'shingi', 'Tính chân thực hay giả mạo', 'Danh từ', 'ニュースの真偽を確かめます。', 'Xác minh tính xác thực của tin tức.'],
      ['長所', 'ちょうしょ', 'chousho', 'Ưu điểm', 'Danh từ', '長所と短所の両面から比較します。', 'So sánh từ cả hai mặt ưu và nhược điểm.'],
      ['柔軟', 'じゅうなん', 'juunan', 'Linh hoạt, mềm dẻo', 'Tính từ な', '変化に柔軟に対応できる人材が求められる。', 'Nhân lực có thể thích ứng linh hoạt với thay đổi được săn đón.'],
    ],
    [
      ['~反面(で)', 'Mặt trái là / Ngược lại thì (cùng một đối tượng có 2 mặt đối lập)', 'V/A-い(thông thường) / A-な+な・である / N+である + 反面', 'Dùng để chỉ ra đồng thời cả ưu điểm và nhược điểm tồn tại song song trong một sự vật/hiện tượng.', '都市部の生活は便利な反面、家賃や物価が高い。', 'Cuộc sống đô thị tiện lợi nhưng mặt trái là tiền nhà và vật giá đắt đỏ.', 'So sánh hai đối tượng hoàn toàn tách biệt (khi đó dùng 一方で tốt hơn).', 'Điền mẫu phân tích hai mặt đúng: 在宅勤務は通勤時間が省ける（　）、同僚との雑談が減る課題がある。', ['反面', 'あげく', 'せいで', 'ばかりか'], 0],
      ['~一方で(は)', 'Một mặt thì ... mặt khác thì ... / Trái lại ...', 'V/A-い(thông thường) / A-な+な・である / N+である + 一方で', 'Có thể mô tả hai mặt song hành của một chủ thể hoặc tương phản giữa hai nhóm đối tượng.', '彼はエンジニアとして働く一方で、週末は日本語を教えている。', 'Anh ấy một mặt làm kỹ sư, mặt khác cuối tuần lại dạy tiếng Nhật.', 'Dùng để chỉ quan hệ nguyên nhân - kết quả.', 'Hoàn thành câu: デジタル化が進む（　）、個人情報漏洩のリスクも高まっている。', ['一方で', 'おかげで', 'わりに', 'とおりに'], 0],
    ],
    [
      ['効', 'HIỆU', 'コウ', 'き-く', 'Hiệu quả, công hiệu', '力 (Lực)', 8, [['効果', 'こうか', 'Hiệu quả'], ['効率', 'こうりつ', 'Hiệu suất']], '効率よく勉強を続けます。', 'Tiếp tục học tập một cách hiệu quả.'],
      ['証', 'CHỨNG', 'ショウ', 'あかし', 'Chứng minh, bằng chứng', '言 (Ngôn)', 12, [['検証', 'けんしょう', 'Kiểm chứng'], ['証明', 'しょうめい', 'Chứng minh']], 'テストで品質を証明します。', 'Chứng minh chất lượng bằng kiểm thử.'],
    ],
  ],
  [
    4, 'Unit 4: Trình độ, Mức độ & Kết cục (~ほど・~あげく・~末に)', 'Phân biệt kết cục tiêu cực sau thời gian dài (~あげく) và kết quả sau quá trình bền bỉ (~末に).', 'Quá trình & Kết cục',
    [
      ['Lan', '何時間も悩んだ末に、ようやく納得のいく設計案が完成しました！', 'なんじかんもなやんだすえに、ようやく納得のいくせっけいあんがかんせいしました！', 'Sau bao giờ đồng hồ trăn trở, cuối cùng bản thiết kế ưng ý cũng hoàn thành rồi!'],
      ['Minh', 'おめでとう！急いで手抜きをしたあげく失敗するよりずっと価値があるよ。', 'おめでとう！いそいでてぬきをしたあげくしっぱいするよりずっとかちがあるよ。', 'Chúc mừng nhé! Đáng giá hơn nhiều so với việc làm vội qua loa để rồi cuối cùng thất bại.'],
    ],
    [
      ['設計', 'せっけい', 'sekkei', 'Thiết kế (hệ thống, kiến trúc)', 'Danh từ', 'データベースの設計を見直します。', 'Rà soát lại thiết kế cơ sở dữ liệu.'],
      ['手抜き', 'てぬき', 'tenuki', 'Làm ẩu, cắt xén công đoạn', 'Danh từ', 'テストの手抜きは大きな事故を招く。', 'Làm ẩu phần kiểm thử sẽ dẫn đến sự cố lớn.'],
      ['試行錯誤', 'しこうさくご', 'shikousakugo', 'Thử và sai nhiều lần', 'Danh từ', '試行錯誤の末に解決策を見つけた。', 'Tìm ra giải pháp sau bao lần thử và sai.'],
      ['結論', 'けつろん', 'ketsuron', 'Kết luận', 'Danh từ', '長い議論の末、一つの結論に達した。', 'Đạt được một kết luận sau cuộc tranh luận dài.'],
      ['価値', 'かち', 'kachi', 'Giá trị', 'Danh từ', '挑戦する価値は十分にあります。', 'Hoàn toàn xứng đáng để thử thách.'],
      ['招く', 'まねく', 'maneku', 'Gây ra (hậu quả), mời gọi', 'Động từ I', '油断が思わぬ失敗を招きます。', 'Chủ quan sẽ dẫn đến thất bại không ngờ.'],
    ],
    [
      ['Vた / Nの + 末(に)', 'Sau bao nỗ lực/quá trình dài thì cuối cùng...', 'V(thể た) + 末(に) | Danh từ + の + 末(に)', 'Nhấn mạnh kết quả đạt được (có thể tích cực hoặc tiêu cực) sau một quá trình lâu dài, gian nan.', '五年の研究の末、画期的なバッテリーが開発された。', 'Sau 5 năm nghiên cứu, loại pin đột phá đã được phát triển.', 'Dùng với quá trình diễn ra quá ngắn ngủi.', 'Chọn mẫu đúng cho kết quả tốt sau nỗ lực lâu dài: 徹底的な議論の（　）、全員が納得する方針が決まった。', ['末に', 'あげくに', 'せいで', 'ついでに'], 0],
      ['Vた / Nの + あげく(に)', 'Rốt cuộc sau bao chuyện thì lại (kết cục xấu/bẽ bàng)', 'V(thể た) + あげく(に) | Danh từ + の + あげく(に)', 'Vế sau hầu như luôn mang sắc thái tiêu cực, thất vọng hoặc bất ngờ theo hướng xấu.', 'さんざん迷ったあげく、結局何も買わずに帰った。', 'Đắn đo mãi rốt cuộc chẳng mua gì mà đi về.', 'Dùng あげく cho thành công rực rỡ (phải dùng 末に).', 'Điền mẫu đúng sắc thái tiêu cực: 口論した（　）、プロジェクトは中止になってしまった。', ['あげく', 'おかげで', 'うえで', 'たびに'], 0],
    ],
    [
      ['設', 'THIẾT', 'セツ', 'もう-ける', 'Thiết lập, thiết kế', '言 (Ngôn)', 11, [['設計', 'せっけい', 'Thiết kế'], ['設立', 'せつりつ', 'Thành lập']], '新しい研究所を設立します。', 'Thành lập viện nghiên cứu mới.'],
      ['錯', 'THÁC', 'サク', '—', 'Lẫn lộn, sai lệch', '金 (Kim)', 16, [['試行錯誤', 'しこうさくご', 'Thử và sai'], ['錯覚', 'さっかく', 'Ảo giác']], '試行錯誤を繰り返して成長する。', 'Trưởng thành qua nhiều lần thử và sai.'],
    ],
  ],
  [
    5, 'Unit 5: Quan điểm, Chuẩn mực & Ngoại lệ (~をめぐって・~に基づいて・~を問わず)', 'Thảo luận vấn đề tranh cãi (~をめぐって), dựa trên chuẩn cứ (~に基づいて) và bao quát không phân biệt (~を問わず).', 'Tranh luận & Tiêu chuẩn',
    [
      ['Yamada', 'AIの著作権をめぐって、世界中で活発な議論が続いています。', 'AIのちょさくけんをめぐって、せかいじゅうでかっぱつなぎろんがつづいています。', 'Xoay quanh bản quyền AI, các cuộc thảo luận sôi nổi vẫn đang tiếp diễn trên toàn thế giới.'],
      ['Minh', '国籍や年齢を問わず、誰もが安心して学べる環境づくりが大切ですね。', 'こくせきやねんれいをとわず、だれもがあんしんしてまなべるかんきょうづくりがたいせつですね。', 'Xây dựng môi trường mà ai cũng có thể yên tâm học không phân biệt quốc tịch hay tuổi tác rất quan trọng ạ.'],
    ],
    [
      ['著作権', 'ちょさくけん', 'chosakuken', 'Bản quyền tác giả', 'Danh từ', '著作権を尊重した教材を作成します。', 'Biên soạn giáo trình tôn trọng bản quyền.'],
      ['活発', 'かっぱつ', 'kappatsu', 'Sôi nổi, năng động', 'Tính từ な', '意見交換が活発に行われました。', 'Trao đổi ý kiến diễn ra rất sôi nổi.'],
      ['根拠', 'こんきょ', 'konkyo', 'Căn cứ, cơ sở', 'Danh từ', '客観的な根拠に基づいて主張します。', 'Lập luận dựa trên căn cứ khách quan.'],
      ['客観的', 'きゃっかんてき', 'kyakkanteki', 'Khách quan', 'Tính từ な', 'データを客観的に分析します。', 'Phân tích dữ liệu một cách khách quan.'],
      ['応募', 'おうぼ', 'oubo', 'Ứng tuyển, đăng ký tham gia', 'Danh từ', '経験の有無を問わず応募できます。', 'Có thể ứng tuyển bất kể có kinh nghiệm hay không.'],
      ['有無', 'うむ', 'umu', 'Có hay không', 'Danh từ', '資格の有無を確認します。', 'Kiểm tra có chứng chỉ hay không.'],
    ],
    [
      ['N + をめぐって / をめぐる + N', 'Xoay quanh (một vấn đề còn nhiều ý kiến/tranh chấp)', 'Danh từ + をめぐって / をめぐる + Danh từ', 'Vế sau thường là các động từ tranh luận, đối lập, nghiên cứu (議論する, 対立する, 争う).', '新しい都市開発計画をめぐって、住民と行政が話し合っている。', 'Xoay quanh kế hoạch phát triển đô thị mới, cư dân và chính quyền đang thảo luận.', 'Dùng với chủ đề không có nhiều góc nhìn hay tranh luận.', 'Chọn cụm đúng: 環境保護と経済成長（　）議論が深まっている。', ['をめぐる', 'をめぐって', 'を問わず', 'に基づいて'], 0],
      ['N + を問わず / N + に基づいて', 'Bất kể N / Dựa trên nền tảng chuẩn mực N', 'N + を問わず (không phân biệt) | N + に基づいて (dựa theo luật/dữ liệu/sự thật)', 'を問わず thường đi với cặp từ đối lập hoặc danh từ bao quát (昼夜, 男女, 年齢, 経験の有無).', '年齢を問わず参加可能です。法律に基づいて公正に審査します。', 'Có thể tham gia không phân biệt tuổi tác. Thẩm định công bằng dựa theo pháp luật.', 'Dùng を問わず với một đối tượng cụ thể đơn lẻ (như 田中さんを問わず).', 'Điền mẫu đúng: このプログラムは文系・理系（　）誰でも受講できます。', ['を問わず', 'をめぐって', 'にあたって', 'に応じて'], 0],
    ],
    [
      ['拠', 'CỨ', 'キョ, コ', '—', 'Căn cứ, nền tảng', '扌 (Thủ)', 8, [['根拠', 'こんきょ', 'Căn cứ'], ['証拠', 'しょうこ', 'Bằng chứng']], '確かな根拠を示します。', 'Đưa ra căn cứ xác thực.'],
      ['著', 'TRƯỚC', 'チョ', 'あらわ-す, いちじる-しい', 'Biên soạn, rõ rệt', '艹 (Thảo)', 11, [['著作権', 'ちょさくけん', 'Bản quyền'], ['著者', 'ちょしゃ', 'Tác giả']], '著者の主張を要約します。', 'Tóm tắt luận điểm của tác giả.'],
    ],
  ],
  [
    6, 'Unit 6: Phỏng đoán Logic & Khẳng định Chắc chắn (~に違いない・~おそれがある・~かねない)', 'Phân biệt rủi ro trang trọng (~おそれがある), nguy cơ có thể xảy ra (~かねない) và suy đoán chắc chắn (~に違いない).', 'Đánh giá Rủi ro & Dự báo',
    [
      ['Bucho', 'パスワードを使い回していると、不正アクセスを招きかねません。', 'ぱすわーどをつかいまわしていると、ふせいあくせすをまねきかねません。', 'Nếu dùng lại cùng một mật khẩu thì rất có nguy cơ dẫn đến truy cập trái phép.'],
      ['Minh', 'おっしゃる通りです。個人情報漏洩のおそれがあるため、二段階認証を導入しましょう。', 'おっしゃるとおりです。こじんじょうほうろうえいのおそれがあるため、にだんかいにんしょうをどうにゅうしましょう。', 'Anh nói rất đúng ạ. Vì có nguy cơ rò rỉ thông tin cá nhân nên hãy triển khai xác thực hai lớp.'],
    ],
    [
      ['不正', 'ふせい', 'fusei', 'Gian lận, trái phép', 'Danh từ', '不正ログインを自動で検知します。', 'Tự động phát hiện đăng nhập trái phép.'],
      ['漏洩', 'ろうえい', 'rouei', 'Rò rỉ (thông tin, dữ liệu)', 'Danh từ', 'データ漏洩を防ぐ対策が必要です。', 'Cần biện pháp phòng ngừa rò rỉ dữ liệu.'],
      ['認証', 'にんしょう', 'ninshou', 'Xác thực, chứng thực', 'Danh từ', 'トークン認証で安全性を高めます。', 'Nâng cao bảo mật bằng xác thực token.'],
      ['検知する', 'けんちする', 'kenchi suru', 'Phát hiện, dò tìm', 'Động từ III', '異常なアクセスを即座に検知します。', 'Phát hiện ngay lập tức truy cập bất thường.'],
      ['脆弱性', 'ぜいじゃくせい', 'zeijakusei', 'Lỗ hổng bảo mật, tính dễ tổn thương', 'Danh từ', 'システムの脆弱性を修正しました。', 'Đã vá lỗ hổng của hệ thống.'],
      ['対策', 'たいさく', 'taisaku', 'Biện pháp đối phó', 'Danh từ', '事前にリスク対策を立てておきます。', 'Lập sẵn biện pháp ứng phó rủi ro.'],
    ],
    [
      ['V(bỏ ます) + かねない', 'Rất có nguy cơ ... / Có thể dẫn đến hậu quả xấu...', 'Động từ thể ます(bỏ ます) + かねない', 'Cảnh báo khả năng tiêu cực có thể xảy ra nếu tình trạng hiện tại tiếp diễn.', 'このまま睡眠不足が続けば、体調を崩しかねない。', 'Nếu cứ tiếp tục thiếu ngủ thế này, rất có nguy cơ đổ bệnh.', 'Dùng かねない cho kết quả tích cực may mắn.', 'Chọn mẫu cảnh báo nguy cơ đúng: 確認を怠ると、重大なミスを引き起こし（　）。', ['かねない', 'かねる', 'きる', 'ぬく'], 0],
      ['Vる / Nの + おそれがある', 'Có nguy cơ / Có e ngại sẽ xảy ra (báo chí, kỹ thuật)', 'V(thể từ điển) / Danh từ + の + おそれがある', 'Văn phong chính thức, trang trọng thường gặp trong dự báo thời tiết, y tế, pháp luật và kỹ thuật.', 'この操作を行うと、保存されていないデータが消えるおそれがあります。', 'Nếu thực hiện thao tác này, có nguy cơ mất dữ liệu chưa lưu.', 'Dùng với sự việc mong muốn tích cực.', 'Điền mẫu trang trọng: 大雨により、河川が氾濫する（　）。', ['おそれがある', '甲斐がある', 'わけがない', 'どころではない'], 0],
    ],
    [
      ['漏', 'LẬU', 'ロウ', 'も-れる, も-らす', 'Rò rỉ, bỏ sót', '氵 (Thủy)', 14, [['漏洩', 'ろうえい', 'Rò rỉ'], ['記入漏れ', 'きにゅうもれ', 'Điền sót']], '記入漏れがないか見直します。', 'Rà soát xem có điền sót chỗ nào không.'],
      ['認', 'NHẬN', 'ニン', 'みと-める', 'Công nhận, xác nhận', '言 (Ngôn)', 14, [['認証', 'にんしょう', 'Xác thực'], ['確認', 'かくにん', 'Xác nhận']], '本人確認を完了しました。', 'Đã hoàn tất xác minh danh tính.'],
    ],
  ],
  [
    7, 'Unit 7: Biểu thị Trình độ, Từ chối Lịch sự & Không thể (~かねる・~得る・~がたい)', 'Phân biệt từ chối khéo léo trong kinh doanh (~かねる), khó lòng làm được (~がたい) và khả năng khách quan (~得る).', 'Khả năng & Từ chối Lịch sự',
    [
      ['Nhân viên', '申し訳ございませんが、規則により返金には応じかねます。', 'もうしわけございませんが、きそくによりへんきんにはおうじかねます。', 'Thành thật xin lỗi quý khách, nhưng theo quy định chúng tôi không thể đáp ứng yêu cầu hoàn tiền ạ.'],
      ['Minh', 'なるほど、それは理解しがたい点もありますが、規約なら仕方ないですね。', 'なるほど、それはりかいしがたいてんもありますが、きやくならしかたないですね。', 'Ra vậy, dù có điểm hơi khó chấp nhận nhưng đã là quy định thì đành chịu thôi.'],
    ],
    [
      ['応じる', 'おうじる', 'oujiru', 'Đáp ứng, chấp nhận yêu cầu', 'Động từ II', 'ご要望にお応えしかねます。', 'Chúng tôi rất tiếc không thể đáp ứng yêu cầu này.'],
      ['想像', 'そうぞう', 'souzou', 'Tưởng tượng', 'Danh từ', '当時の苦労は想像しがたいものです。', 'Nỗi vất vả thời đó thật khó tưởng tượng nổi.'],
      ['発生', 'はっせい', 'hassei', 'Phát sinh', 'Danh từ', '予期せぬエラーが発生し得る。', 'Có thể phát sinh lỗi không lường trước.'],
      ['信頼', 'しんらい', 'shinrai', 'Sự tin cậy, tín nhiệm', 'Danh từ', '顧客の信頼を得ることが最優先だ。', 'Giành được sự tin cậy của khách hàng là ưu tiên hàng đầu.'],
      ['誠実', 'せいじつ', 'seijitsu', 'Chân thành, trung thực', 'Tính từ な', '誠実な対応を心がけています。', 'Luôn giữ thái độ phục vụ chân thành.'],
      ['許容', 'きょよう', 'kyoyou', 'Chấp nhận, dung sai cho phép', 'Danh từ', '許容範囲を超える遅延が発生した。', 'Đã xảy ra độ trễ vượt mức cho phép.'],
    ],
    [
      ['V(bỏ ます) + かねる', 'Khó mà có thể / Xin phép từ chối (rất lịch sự)', 'Động từ thể ます(bỏ ます) + かねる (thường dùng dạng かねます)', 'Cách nói lịch sự trong giao tiếp công việc khi muốn từ chối hoặc báo mình không đủ thẩm quyền/năng lực giải quyết.', '私の一存では判断しかねますので、上司に確認いたします。', 'Một mình tôi khó lòng quyết định được, xin phép hỏi lại cấp trên.', 'Nhầm với かねない (có nguy cơ xảy ra chuyện xấu).', 'Chọn câu từ chối lịch sự đúng: 個人情報についてはお答えし（　）。', ['かねます', 'かねません', 'きります', '得ます'], 0],
      ['V(bỏ ます) + 得る (うる/える) / 得ない (えない)', 'Hoàn toàn có thể xảy ra / Tuyệt đối không thể xảy ra', 'Động từ thể ます(bỏ ます) + 得る / 得ない', 'Chỉ khả năng tồn tại mang tính lý thuyết hoặc thực tiễn (hay dùng dạng あり得る / あり得ない).', 'システム障害はどのサービスでも起こり得る。', 'Sự cố hệ thống có thể xảy ra ở bất kỳ dịch vụ nào.', 'Đọc sai dạng phủ định (phải đọc え-ない, không đọc う-ない).', 'Điền mẫu đúng: 理論上は十分に起こり（　）現象だ。', ['得る', 'がたい', 'かねる', '抜く'], 0],
    ],
    [
      ['頼', 'LẠI', 'ライ', 'たの-む, たよ-る', 'Tin cậy, nhờ cậy', '頁 (Hiệt)', 16, [['信頼', 'しんらい', 'Tin cậy'], ['依頼', 'いらい', 'Yêu cầu, ủy thác']], '信頼できるデータを採用します。', 'Sử dụng dữ liệu đáng tin cậy.'],
      ['誠', 'THÀNH', 'セイ', 'まこと', 'Chân thành', '言 (Ngôn)', 13, [['誠実', 'せいじつ', 'Chân thành'], ['誠意', 'せいい', 'Thành ý']], '誠意を持って対応いたします。', 'Xử lý với tất cả thành ý.'],
    ],
  ],
  [
    8, 'Unit 8: Nhấn mạnh Mức độ & So sánh Tương quan (~につれて・~に伴って・~次第)', 'Diễn tả biến đổi kéo theo (~につれて・~に伴って) và phụ thuộc điều kiện/ngay khi (~次第).', 'Biến đổi Tương quan',
    [
      ['Sensei', '学習がN2レベルに進むにつれて、語彙のニュアンスの違いが重要になってきます。', 'がくしゅうがN2れべるにすすむにつれて、ごいのにゅあんすのちがいがじゅうようになってきます。', 'Càng tiến lên trình độ N2 thì sự khác biệt về sắc thái từ vựng càng trở nên quan trọng.'],
      ['Minh', 'はい！結果が分かり次第、次の学習計画を先生に共有します。', 'はい！けっかがわかりしだい、つぎのがくしゅうけいかくをせんせいにきょうゆうします。', 'Vâng ạ! Ngay khi biết kết quả em sẽ chia sẻ kế hoạch học tiếp theo cho thầy ạ.'],
    ],
    [
      ['経済', 'けいざい', 'keizai', 'Kinh tế', 'Danh từ', '経済の発展に伴って都市が拡大した。', 'Cùng với sự phát triển kinh tế, đô thị mở rộng.'],
      ['拡大', 'かくだい', 'kakudai', 'Mở rộng, phóng đại', 'Danh từ', '事業規模が年々拡大しています。', 'Quy mô kinh doanh mở rộng hằng năm.'],
      ['段階', 'だんかい', 'dankai', 'Giai đoạn, bậc thang', 'Danh từ', '段階を踏んで着実に成長します。', 'Trưởng thành vững chắc theo từng giai đoạn.'],
      ['着実', 'ちゃくじつ', 'chakujitsu', 'Chắc chắn, từng bước vững vàng', 'Tính từ な', '毎日着実にストリークを伸ばします。', 'Mỗi ngày kéo dài Streak một cách vững chắc.'],
      ['規模', 'きぼ', 'kibo', 'Quy mô', 'Danh từ', '大規模なシステムを構築します。', 'Xây dựng hệ thống quy mô lớn.'],
      ['努力次第', 'どりょくしだい', 'doryoku shidai', 'Tùy thuộc vào sự nỗ lực', 'Danh từ', '合格できるかどうかは努力次第だ。', 'Đỗ hay không tùy thuộc vào nỗ lực.'],
    ],
    [
      ['Vる / N + に伴って / につれて', 'Cùng với sự thay đổi của A thì B cũng thay đổi theo', 'Vる / Danh từ biến đổi + に伴って (trang trọng, đồng hành) | Vる / N + につれて (tỉ lệ thuận tự nhiên)', 'にともなって dùng nhiều trong tin tức/báo cáo (có thể bổ nghĩa danh từ: に伴うN); につれて chỉ sự biến thiên một chiều theo thời gian/mức độ.', '人口の増加に伴って、交通渋滞が深刻化している。', 'Cùng với sự gia tăng dân số, tình trạng tắc đường ngày càng nghiêm trọng.', 'Dùng với hành động mang ý chí cá nhân ở vế sau (như 行くにつれて買おう là sai).', 'Chọn mẫu đúng cho tin tức: 法改正（　）新しい手続きが必要になった。', ['に伴う', 'につれる', '次第で', 'をもとに'], 0],
      ['V(bỏ ます) + 次第 / N + 次第だ', 'Ngay sau khi V thì sẽ... / Tùy thuộc vào N', 'V(bỏ ます) + 次第 (ngay khi xong A sẽ làm B) | N + 次第だ・次第で (tùy thuộc vào N)', 'Hai nghĩa cực hay thi N2: Vます+次第 dùng cho tương lai mang ý chí (như thông báo công việc); N+次第だ chỉ yếu tố quyết định.', '準備が整い次第、ご連絡いたします。成功するかどうかは君の行動次第だ。', 'Ngay khi chuẩn bị xong tôi sẽ liên lạc. Thành công hay không tùy thuộc hành động của bạn.', 'Dùng Vます+次第 để kể chuyện quá khứ đã xảy ra (sai!).', 'Hoàn thành câu email đúng: 会場に到着（　）、すぐお電話いたします。', ['し次第', 'した次第', 'する次第', 'して次第'], 0],
    ],
    [
      ['伴', 'BẠN', 'ハン, バン', 'ともな-う', 'Đi kèm, đồng hành', '亻 (Nhân đứng)', 7, [['伴う', 'ともなう', 'Đi kèm theo'], ['同伴', 'どうはん', 'Đi cùng']], '変化に伴うリスクを管理する。', 'Quản lý rủi ro đi kèm sự thay đổi.'],
      ['拡', 'KHUẾCH', 'カク', 'ひろ-げる', 'Mở rộng, khuếch đại', '扌 (Thủ)', 8, [['拡大', 'かくだい', 'Mở rộng'], ['拡散', 'かくさん', 'Lan truyền']], '知識の輪を拡大します。', 'Mở rộng vòng tròn tri thức.'],
    ],
  ],
  [
    9, 'Unit 9: Phủ định Nâng cao & Khẳng định Gián tiếp (~どころではない・~ないことはない・~にすぎない)', 'Nhấn mạnh hoàn cảnh bất khả thi (~どころではない), khẳng định khiêm tốn (~ないことはない) và đánh giá mức độ thấp (~にすぎない).', 'Sắc thái Đánh giá',
    [
      ['An', '期末試験とレポートが重なって、今は遊ぶどころではないよ！', 'きまつしけんとれぽーとがかさなって、いまはあそぶどころではないよ！', 'Thi cuối kỳ với báo cáo dồn vào nhau, bây giờ chẳng còn tâm trí đâu mà chơi nữa!'],
      ['Minh', '大変だね。でもこのテストは通過点にすぎないから、落ち着いて乗り切ろう。', 'たいへんだね。でもこのてすとはつうかてんにすぎないから、おちついてのりきろう。', 'Vất vả nhỉ. Nhưng kỳ thi này chỉ là một chặng đi qua thôi, bình tĩnh vượt qua nhé.'],
    ],
    [
      ['通過点', 'つうかてん', 'tsuukaten', 'Điểm đi qua, chặng trung gian', 'Danh từ', 'N2合格はまだ通過点にすぎません。', 'Đỗ N2 mới chỉ là một điểm dừng chân thôi.'],
      ['乗り切る', 'のりきる', 'norikiru', 'Vượt qua (giai đoạn khó khăn)', 'Động từ I', 'チームで協力して繁忙期を乗り切る。', 'Cả nhóm hợp lực vượt qua mùa cao điểm.'],
      ['繁忙期', 'はんぼうき', 'hanbouki', 'Mùa cao điểm bận rộn', 'Danh từ', '繁忙期は休むどころではない。', 'Mùa cao điểm thì làm gì có lúc mà nghỉ.'],
      ['妥協', 'だきょう', 'dakyou', 'Thỏa hiệp', 'Danh từ', '品質に関しては一切妥協しません。', 'Về chất lượng tuyệt đối không thỏa hiệp.'],
      ['一部', 'いちぶ', 'ichibu', 'Một phần', 'Danh từ', '判明したのは全体の一部にすぎない。', 'Điều làm rõ được mới chỉ là một phần của tổng thể.'],
      ['余裕', 'よゆう', 'yoyuu', 'Sự dư dả (thời gian, tâm lý)', 'Danh từ', '今は旅行に行く余裕などない。', 'Hiện tại chẳng có chút dư dả nào để đi du lịch.'],
    ],
    [
      ['Vる / N + どころではない', 'Chẳng phải lúc để ... / Nào có rảnh mà ...', 'V(thể từ điển) / Danh từ + どころではない', 'Nhấn mạnh tình trạng quá bận rộn, khó khăn hoặc cấp bách khiến việc A hoàn toàn bất khả thi.', 'インフルエンザで高熱が出て、仕事どころではなかった。', 'Bị cúm sốt cao nên làm gì có sức mà làm việc.', 'Nhầm với どころか (huống hồ là, không những không mà còn ngược lại).', 'Chọn mẫu đúng: 締切直前で忙しすぎて、昼ごはんを食べる（　）。', ['どころではない', 'にすぎない', 'ないことはない', 'わけだ'], 0],
      ['N / Vる + にすぎない', 'Chẳng qua chỉ là ... (mức độ nhỏ, không đáng kể)', 'Danh từ / Thể thông thường(bỏ だ) + にすぎない', 'Đánh giá mức độ khiêm tốn hoặc coi nhẹ tầm vóc của sự việc so với hình dung.', '私にできることは、ほんの少しのお手伝いにすぎません。', 'Việc tôi làm được chẳng qua chỉ là một chút giúp đỡ nhỏ thôi.', 'Dùng để ca ngợi điều gì đó to lớn vượt bậc.', 'Điền mẫu phù hợp: それはまだ仮説（　）、証明されたわけではない。', ['にすぎず', 'どころか', 'ばかりか', 'に限って'], 0],
    ],
    [
      ['妥', 'THỎA', 'ダ', '—', 'Ổn thỏa, thỏa hiệp', '女 (Nữ)', 7, [['妥協', 'だきょう', 'Thỏa hiệp'], ['妥当', 'だとう', 'Thỏa đáng']], '妥当な結論を導き出します。', 'Đưa ra kết luận thỏa đáng.'],
      ['裕', 'DỤ', 'ユウ', '—', 'Dư dả, phong phú', '衤 (Y)', 12, [['余裕', 'よゆう', 'Dư dả'], ['富裕', 'ふゆう', 'Giàu có']], '心に余裕を持って学びます。', 'Học với tâm thế thư thái.'],
    ],
  ],
  [
    10, 'Unit 10: Nhấn mạnh Cảm xúc & Giá trị Nỗ lực (~甲斐がある・~てならない・~からこそ)', 'Thể hiện sự xứng đáng của công sức (~甲斐がある), lý do cốt lõi (~からこそ) và cảm xúc tự nhiên dâng trào (~てならない).', 'Ý nghĩa & Động lực',
    [
      ['Minh', '毎日コツコツ積み重ねたからこそ、30日ストリークを達成できたんだと思います。', 'まいにちこつこつつみかさねたからこそ、30にちすとりーくをたっせいできたんだとおもいます。', 'Chính vì mỗi ngày tích lũy từng chút một nên tôi mới đạt được chuỗi 30 ngày học.'],
      ['Sensei', 'その努力が実って、教えた甲斐がありましたよ！', 'そのどりょくがみのって、おしえたかいがありましたよ！', 'Nỗ lực ấy đơm hoa kết trái khiến công sức thầy dạy thật xứng đáng!'],
    ],
    [
      ['積み重ねる', 'つみかさねる', 'tsumikasaneru', 'Tích lũy chồng lên từng bước', 'Động từ II', '小さな努力を毎日積み重ねます。', 'Tích lũy những nỗ lực nhỏ mỗi ngày.'],
      ['やりがい', 'やりがい', 'yarigai', 'Ý nghĩa, sự hứng khởi đáng làm', 'Danh từ', '社会に貢献できる仕事はやりがいがある。', 'Công việc đóng góp cho xã hội rất đáng làm.'],
      ['実る', 'みのる', 'minoru', 'Đơm hoa kết trái, thành công', 'Động từ I', '長年の努力がついに実りました。', 'Nỗ lực nhiều năm cuối cùng đã kết trái.'],
      ['励み', 'はげみ', 'hagemi', 'Nguồn động viên, khích lệ', 'Danh từ', '温かい言葉が何よりの励みになります。', 'Lời nói ấm áp là nguồn động viên lớn nhất.'],
      ['貢献する', 'こうけんする', 'kouken suru', 'Cống hiến, đóng góp', 'Động từ III', '技術で社会の発展に貢献したい。', 'Muốn dùng công nghệ đóng góp cho sự phát triển xã hội.'],
      ['感謝', 'かんしゃ', 'kansha', 'Lòng biết ơn', 'Danh từ', '支えてくれた家族に感謝してやまない。', 'Vô cùng biết ơn gia đình đã luôn ủng hộ.'],
    ],
    [
      ['V(bỏ ます) / Vた / Nの + 甲斐がある (かいがある)', 'Đáng công ... / Không uổng công ...', 'Vた + 甲斐がある | V(bỏ ます) + がいがある (như やりがい・生きがい)', 'Bày tỏ niềm vui khi nỗ lực bỏ ra đã mang lại thành quả tương xứng (phủ định: 甲斐がない).', '早起きして並んだ甲斐があって、限定版を手に入れた。', 'Thật không uổng công dậy sớm xếp hàng, tôi đã mua được bản giới hạn.', 'Quên chuyển âm かい thành がい khi ghép trực tiếp sau V(bỏ ます).', 'Hoàn thành câu: 毎日練習した（　）、スピーチ大会で優勝できた。', ['甲斐があって', 'あげくに', 'せいで', 'ばかりに'], 0],
      ['Mệnh đề + からこそ', 'Chính bởi vì ... (nên mới ...)', 'Thể thông thường (A-な/N + だ) + からこそ', 'Nhấn mạnh mạnh mẽ nguyên nhân thực sự cốt lõi, thường đi với kết quả tích cực hoặc sâu sắc.', '失敗を経験したからこそ、次の成功につながる学びが得られる。', 'Chính vì từng trải qua thất bại mới rút ra được bài học dẫn tới thành công tiếp theo.', 'Bỏ だ sau danh từ hoặc tính từ な trước からこそ.', 'Chọn dạng nối đúng: 難しい課題だ（　）、解決したときの喜びが大きい。', ['からこそ', 'からには', 'どころか', 'わりに'], 0],
    ],
    [
      ['貢', 'CỐNG', 'コウ, ク', 'みつ-ぐ', 'Cống hiến, đóng góp', '貝 (Bối)', 10, [['貢献', 'こうけん', 'Cống hiến'], ['社会貢献', 'しゃかいこうけん', 'Đóng góp xã hội']], '国際社会に貢献します。', 'Đóng góp cho cộng đồng quốc tế.'],
      ['励', 'LỆ', 'レイ', 'はげ-む, はげ-ます', 'Khích lệ, nỗ lực', '力 (Lực)', 7, [['奨励', 'しょうれい', 'Khuyến khích'], ['励ます', 'はげます', 'Động viên']], '仲間と互いに励まし合います。', 'Đồng đội động viên lẫn nhau.'],
    ],
  ],
  [
    11, 'Unit 11: Phỏng vấn Tuyển dụng & Thuyết trình Kỹ thuật bằng tiếng Nhật', 'Chuẩn bị trả lời phỏng vấn công ty Nhật (志望動機・自己PR), cấu trúc trình bày mạch lạc (~に先立って・~を踏まえて).', 'Phỏng vấn & Thuyết trình',
    [
      ['Người phỏng vấn', 'これまでの研究実績を踏まえて、弊社でどのように活躍したいですか。', 'これまでのけんきゅうじっせきをふまえて、へいしゃでどのようにかつやくしたいですか。', 'Trên cơ sở thành tích nghiên cứu từ trước tới nay, bạn muốn đóng góp thế nào tại công ty chúng tôi?'],
      ['Minh', '大学で培ったシステム設計力を活かし、貴社のグローバル展開に貢献したいと考えております。', 'だいがくでつちかったしすてむせっけいりょくをいかし、きしゃのぐろーばるてんかいにこうけんしたいとかんがえております。', 'Tôi mong muốn vận dụng năng lực thiết kế hệ thống trau dồi ở đại học để đóng góp cho sự mở rộng toàn cầu của quý công ty.'],
    ],
    [
      ['志望動機', 'しぼうどうき', 'shibou douki', 'Động lực ứng tuyển', 'Danh từ', '志望動機を簡潔にまとめて話します。', 'Tóm gọn súc tích động lực ứng tuyển để trình bày.'],
      ['貴社 / 弊社', 'きしゃ / へいしゃ', 'kisha / heisha', 'Quý công ty (văn viết) / Công ty chúng tôi', 'Danh từ', '面接では口語で「御社（おんしゃ）」を使います。', 'Trong phỏng vấn nói dùng "Onsha" thay cho "Kisha".'],
      ['培う', 'つちかう', 'tsuchikau', 'Trau dồi, vun đắp', 'Động từ I', 'チーム開発で培った協調性が強みです。', 'Điểm mạnh là tinh thần hợp tác trau dồi qua làm việc nhóm.'],
      ['活かす', 'いかす', 'ikasu', 'Vận dụng, phát huy', 'Động từ I', '日本語力と専門知識を活かします。', 'Phát huy năng lực tiếng Nhật và kiến thức chuyên môn.'],
      ['強み', 'つよみ', 'tsuyomi', 'Điểm mạnh, thế mạnh', 'Danh từ', '自分の強みを具体的なエピソードで伝えます。', 'Truyền đạt điểm mạnh qua ví dụ cụ thể.'],
      ['展開', 'てんかい', 'tenkai', 'Triển khai, mở rộng', 'Danh từ', 'アジア市場での事業展開に関心があります。', 'Quan tâm tới việc mở rộng kinh doanh tại thị trường châu Á.'],
    ],
    [
      ['N + を踏まえて', 'Dựa trên / Tiếp thu nền tảng N để đưa ra hành động mới', 'Danh từ (kết quả, góp ý, thực trạng) + を踏まえて / を踏まえた + N', 'Rất phổ biến trong họp doanh nghiệp và thuyết trình: thể hiện đã cân nhắc kỹ dữ liệu/ý kiến trước đó rồi mới quyết định.', '前回のフィードバックを踏まえて、UIを大幅に改善いたしました。', 'Dựa trên phản hồi lần trước, chúng tôi đã cải thiện đáng kể giao diện.', 'Nhầm lẫn ý nghĩa với を無視して (phớt lờ).', 'Chọn mẫu đúng trong buổi báo cáo: 市場の変化（　）、新しい戦略を立案しました。', ['を踏まえて', 'にかかわらず', 'どころか', 'を契機に'], 0],
      ['N + に先立って / に先立ち', 'Trước khi diễn ra (sự kiện quan trọng)', 'Danh từ sự kiện + に先立って / に先立ち', 'Trang trọng hơn 前に; diễn tả công tác chuẩn bị hoặc thông báo đi trước một sự kiện chính thức.', '正式リリースに先立って、ベータテストを実施します。', 'Trước khi phát hành chính thức, chúng tôi tiến hành thử nghiệm beta.', 'Dùng trong sinh hoạt cá nhân thân mật hàng ngày.', 'Hoàn thành thông báo: 講演の開始（　）、いくつかお願いがございます。', ['に先立ち', 'を踏まえて', 'をめぐって', 'に伴って'], 0],
    ],
    [
      ['培', 'BỒI', 'バイ', 'つちか-う', 'Vun đắp, trau dồi', '土 (Thổ)', 11, [['培養', 'ばいよう', 'Nuôi cấy'], ['培う', 'つちかう', 'Trau dồi']], '基礎力をしっかり培います。', 'Trau dồi vững chắc năng lực nền tảng.'],
      ['踏', 'ĐẠP', 'トウ', 'ふ-む', 'Giẫm lên, dựa trên cơ sở', '足 (Túc)', 15, [['踏まえる', 'ふまえる', 'Dựa trên nền tảng'], ['足踏み', 'あしぶみ', 'Giậm chân tại chỗ']], '実績を踏まえて提案します。', 'Đề xuất dựa trên thành tích thực tế.'],
    ],
  ],
  [
    12, 'Unit 12: Tổng ôn N2 — Đọc nhanh Nghị luận & Hoàn thiện Chiến lược JLPT N2', 'Rèn kỹ năng đọc lướt cấu trúc đoạn văn (Đầu–Cuối–Từ nối), phân biệt bẫy từ đồng nghĩa và ôn tập mẫu then chốt (~ざるを得ない・~抜きにして).', 'Tổng ôn & Thi JLPT N2',
    [
      ['Sensei', 'N2の読解では、接続詞と筆者の主張が書かれた段落を素早く見抜く力が鍵になります。', 'N2のどっかいでは、せつぞくしとひっしゃのしゅちょうがかかれただんらくをすばやくみぬくちからがかぎになります。', 'Trong đọc hiểu N2, khả năng nhanh chóng nhận diện từ nối và đoạn chứa luận điểm tác giả là chìa khóa.'],
      ['Minh', 'はい！毎日長文に触れる習慣を抜きにして、N2の高得点は狙えませんね。', 'はい！まいにちちょうぶんにふれるしゅうかんをぬきにして、N2のこうとくてんはねらえませんね。', 'Vâng ạ! Không thể nhắm tới điểm cao N2 nếu thiếu thói quen tiếp xúc bài đọc dài mỗi ngày.'],
    ],
    [
      ['筆者', 'ひっしゃ', 'hissha', 'Tác giả bài viết', 'Danh từ', '筆者が最も伝えたい主張を捉えます。', 'Nắm bắt luận điểm tác giả muốn truyền đạt nhất.'],
      ['主張', 'しゅちょう', 'shuchou', 'Luận điểm, chủ trương', 'Danh từ', '各段落の主張を短くメモします。', 'Ghi chú ngắn luận điểm từng đoạn văn.'],
      ['見抜く', 'みぬく', 'minuku', 'Nhìn thấu, nhận diện chính xác', 'Động từ I', '選択肢のひっかけを見抜く練習をします。', 'Luyện tập nhận diện bẫy trong các đáp án.'],
      ['不可欠', 'ふかけつ', 'fukaketsu', 'Không thể thiếu', 'Tính từ な', '語彙力は読解速度に不可欠な要素だ。', 'Vốn từ vựng là yếu tố không thể thiếu cho tốc độ đọc.'],
      ['的確', 'てきかく', 'tekikaku', 'Chính xác, trúng đích', 'Tính từ な', '文章の要旨を的確に把握します。', 'Nắm bắt chuẩn xác đại ý bài văn.'],
      ['把握する', 'はあくする', 'haaku suru', 'Nắm vững, nắm bắt trọn vẹn', 'Động từ III', '全体の流れを素早く把握します。', 'Nhanh chóng nắm bắt mạch chung toàn bài.'],
    ],
    [
      ['V(ない) + ざるを得ない (する → せざるを得ない)', 'Đành phải / Không còn cách nào khác ngoài việc phải...', 'V(bỏ ない) + ざるを得ない | する → せざるを得ない', 'Trang trọng hơn なければならない; thể hiện tâm lý không muốn nhưng hoàn cảnh ép buộc.', '予算が大幅に削減されたため、計画を変更せざるを得ない。', 'Vì ngân sách bị cắt giảm mạnh nên đành phải thay đổi kế hoạch.', 'Chia sai động từ する thành しざるを得ない (phải là せざるを得ない!).', 'Chia đúng với động từ 中止する: 悪天候のため、イベントを（　）。', ['中止せざるを得ない', '中止しざるを得ない', '中止するざるを得ない', '中止してざるを得ない'], 0],
      ['N + を抜きにして(は)', 'Nếu gạt bỏ N / Nếu thiếu đi N thì không thể...', 'Danh từ + を抜きにして(は)', 'Nhấn mạnh N là điều kiện cốt lõi không thể tách rời (hoặc nói chuyện bỏ qua yếu tố rườm rà).', 'お世辞抜きにして、あなたの日本語は本当に素晴らしい。', 'Bỏ qua lời xã giao đi, tiếng Nhật của bạn thực sự tuyệt vời.', 'Dùng sai trợ từ に thay vì を trước 抜きにして.', 'Điền mẫu đúng: 現場の意見を（　）、良いサービスは作れない。', ['抜きにしては', '踏まえては', 'めぐっては', 'にかけては'], 0],
    ],
    [
      ['握', 'ÁC', 'アク', 'にぎ-る', 'Nắm chặt, nắm bắt', '扌 (Thủ)', 12, [['把握', 'はあく', 'Nắm bắt'], ['握手', 'あくしゅ', 'Bắt tay']], '現状を正確に把握します。', 'Nắm bắt chính xác hiện trạng.'],
      ['抜', 'BẠT', 'バツ', 'ぬ-く, ぬ-ける', 'Rút ra, vượt trội', '扌 (Thủ)', 7, [['見抜く', 'みぬく', 'Nhìn thấu'], ['抜群', 'ばつぐん', 'Xuất chúng']], '実力は抜群です。', 'Thực lực xuất chúng.'],
    ],
  ],
];

export const N2_UNITS: UnitSeed[] = RAW_N2_UNITS.map((u) => ({
  id: `unit-n2-${String(u[0]).padStart(2, '0')}`,
  levelId: 'lvl-n2',
  levelCode: 'N2',
  unitNumber: u[0],
  title: u[1],
  description: u[2],
  topic: u[3],
  sourceAttribution: SRC_N2,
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
