import type { UnitSeed } from './types.ts';

const SRC_N1 = 'Giáo trình cao cấp N1 biên soạn & kiểm duyệt nội bộ HUST Nihongo';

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

const RAW_N1_UNITS: RawUnit[] = [
  [
    1, 'Unit 1: Văn phong Học thuật & Xã luận (~に至っては・~をもって・~を余儀なくされる)', 'Làm chủ cấu trúc lập luận báo chí, thông cáo trang trọng (~をもって) và tình thế bất khả kháng cấp cao (~を余儀なくされる).', 'Văn phong Xã luận',
    [
      ['Giáo sư', '今回の気候変動報告書は、国際社会に抜本的な政策転換を迫るものとなっている。', 'こんかいのきこうへんどうほうこくしょは、こくさいしゃかいにばっぽんてきなせいさくてんかんをせまるものとなっている。', 'Báo cáo biến đổi khí hậu lần này đặt cộng đồng quốc tế trước yêu cầu cấp bách phải chuyển đổi chính sách tận gốc.'],
      ['Minh', 'はい、一部地域ではエネルギー計画の大幅な見直しを余儀なくされていますね。', 'はい、いちぶちいきではえねるぎーけいかくのおおはばなみなおしをよぎなくされていますね。', 'Vâng, ở một số khu vực họ buộc phải rà soát lại đáng kể kế hoạch năng lượng rồi ạ.'],
    ],
    [
      ['抜本的', 'ばっぽんてき', 'bapponteki', 'Tận gốc, triệt để căn bản', 'Tính từ な', '抜本的な改革が求められています。', 'Đòi hỏi sự cải cách tận gốc.'],
      ['転換', 'てんかん', 'tenkan', 'Chuyển đổi, xoay trục', 'Danh từ', '脱炭素社会への転換が進む。', 'Quá trình chuyển đổi sang xã hội trung hòa carbon đang diễn ra.'],
      ['迫る', 'せまる', 'semaru', 'Thúc ép, áp sát', 'Động từ I', '締切が目前に迫っている。', 'Hạn chót đã cận kề trước mắt.'],
      ['余儀なくされる', 'よぎなくされる', 'yoginakusareru', 'Buộc phải (do hoàn cảnh bất khả kháng)', 'Động từ III', '財政難により事業縮小を余儀なくされた。', 'Do khó khăn tài chính buộc phải thu hẹp kinh doanh.'],
      ['厳格', 'げんかく', 'genkaku', 'Nghiêm ngặt, khắt khe', 'Tính từ な', '厳格な審査基準が適用される。', 'Áp dụng tiêu chuẩn thẩm định nghiêm ngặt.'],
      ['表明する', 'ひょうめいする', 'hyoumei suru', 'Tuyên bố, bày tỏ lập trường rõ', 'Động từ III', '公式見解を文書をもって表明した。', 'Đã bày tỏ quan điểm chính thức bằng văn bản.'],
    ],
    [
      ['N + を余儀なくされる', 'Buộc phải chịu / Đành phải tiến hành N do hoàn cảnh ép buộc', 'Danh từ hành động (thay đổi, hủy bỏ, trì hoãn) + を余儀なくされる', 'Văn phong rất trang trọng (báo chí, học thuật), mang sắc thái bị động bất khả kháng.', '悪天候のため、探査機の打ち上げ延期を余儀なくされた。', 'Do thời tiết xấu, buộc phải hoãn phóng tàu thăm dò.', 'Dùng với hành động tự nguyện tích cực.', 'Chọn mẫu văn viết N1 đúng: 原材料費の高騰により、価格改定（　）。', ['を余儀なくされた', 'をものともせず', 'を皮切りに', 'をよそに'], 0],
      ['N + をもって', 'Bằng phương tiện N / Tính đến mốc thời gian N là chấm dứt', 'Danh từ (văn bản, thời điểm, thái độ) + をもって', 'Hai nghĩa cốt lõi: (1) phương tiện trang trọng ("bằng văn bản"), (2) thời điểm kết thúc chính thức ("hôm nay xin bế mạc").', '本日をもちまして、本イベントを終了いたします。', 'Tính đến hết hôm nay, sự kiện xin chính thức khép lại.', 'Dùng trong giao tiếp thân mật hàng ngày.', 'Hoàn thành thông báo trang trọng: 選考結果は書面（　）通知いたします。', ['をもって', 'に至っては', 'に堪えない', 'を限りに'], 0],
    ],
    [
      ['抜', 'BẠT', 'バツ', 'ぬ-く', 'Nhổ tận gốc, vượt trội', '扌 (Thủ)', 7, [['抜本的', 'ばっぽんてき', 'Tận gốc'], ['抜粋', 'ばっすい', 'Trích đoạn']], '論文から要点を抜粋します。', 'Trích lọc ý chính từ luận văn.'],
      ['迫', 'BÁCH', 'ハク', 'せま-る', 'Áp sát, thúc bách', '辶 (Sước)', 8, [['迫力', 'はくりょく', 'Khí thế áp đảo'], ['緊迫', 'きんぱく', 'Căng thẳng']], '緊迫した状況が続いています。', 'Tình hình căng thẳng tiếp diễn.'],
    ],
  ],
  [
    2, 'Unit 2: Sắc thái Phủ định Tuyệt đối & Cổ điển (~べくもない・~に堪えない・~まじき)', 'Nhận diện và vận dụng các cấu trúc phủ định sắc bén chuẩn N1 (~べくもない・~に堪えない・~まじき).', 'Phủ định Sắc bén',
    [
      ['Nhà phê bình', '専門家として、このような初歩的なデータ改ざんは許すまじき行為です。', 'せんもんかとして、このようなしょほてきなでーたかいざんはゆるすまじきこういです。', 'Với tư cách chuyên gia, việc làm sai lệch dữ liệu sơ đẳng như thế này là hành vi không thể dung thứ.'],
      ['Minh', '確かに、検証を経ないまま公表するなど、信頼の回復は望むべくもありませんね。', 'たしかに、けんしょうをへないままこうひょうするなど、しんらいのかいふくはのぞむべくもありませんね。', 'Quả đúng vậy, công bố khi chưa qua kiểm chứng như thế thì chẳng thể nào mong khôi phục lại lòng tin được.'],
    ],
    [
      ['改ざん', 'かいざん', 'kaizan', 'Làm sai lệch, sửa đổi gian lận', 'Danh từ', '記録の改ざんは厳しく処罰される。', 'Việc sửa đổi gian lận hồ sơ bị xử phạt nghiêm khắc.'],
      ['初歩的', 'しょほてき', 'shohoteki', 'Sơ đẳng, cơ bản nhất', 'Tính từ な', '初歩的なミスを未然に防ぎます。', 'Ngăn ngừa từ sớm các lỗi sơ đẳng.'],
      ['行為', 'こうい', 'koui', 'Hành vi, hành động', 'Danh từ', '不正行為は一切認められません。', 'Mọi hành vi gian lận đều không được chấp nhận.'],
      ['倫理', 'りんり', 'rinri', 'Đạo đức nghề nghiệp, luân lý', 'Danh từ', '研究倫理を遵守することが不可欠だ。', 'Tuân thủ đạo đức nghiên cứu là điều không thể thiếu.'],
      ['遵守する', 'じゅんしゅする', 'junshu suru', 'Tuân thủ nghiêm ngặt', 'Động từ III', '法令を遵守したシステム設計を行う。', 'Thiết kế hệ thống tuân thủ nghiêm ngặt pháp luật.'],
      ['未然', 'みぜん', 'mizen', 'Trước khi xảy ra', 'Danh từ', '事故を未然に防ぐ仕組みを整える。', 'Thiết lập cơ chế phòng ngừa sự cố từ trước khi xảy ra.'],
    ],
    [
      ['Vる + べくもない (する → すべくもない)', 'Hoàn toàn không thể nào (ngay cả mong muốn cũng bất khả thi)', 'V(thể từ điển) + べくもない (thường gặp: 知る・望む・比べる・防ぐ)', 'Diễn tả sự bất khả kháng tuyệt đối dựa trên thực tế hiển nhiên.', '素人の私には、その高度な数式の意味など知るべくもない。', 'Người ngoại đạo như tôi làm sao có thể hiểu nổi công thức toán học cao cấp đó.', 'Dùng với hành động đơn giản có thể tự quyết định.', 'Chọn mẫu phủ định N1 đúng: これほど規模の差があっては、勝敗は比べる（　）。', ['べくもない', 'まじきだ', 'が早いか', 'そばから'], 0],
      ['Vる + まじき + N', 'Tuyệt đối không xứng đáng / Không được phép đối với tư cách đó', 'V(thể từ điển) + まじき + Danh từ (như 行為, 発言, 態度)', 'Lên án mạnh mẽ một hành động trái với đạo đức nghề nghiệp hay chuẩn mực vị thế.', '教育者にあるまじき無責任な発言が批判を浴びた。', 'Phát ngôn vô trách nhiệm không xứng với tư cách nhà giáo đã hứng chịu chỉ trích.', 'Dùng để bổ nghĩa trực tiếp cho động từ ở cuối câu (luôn bổ nghĩa danh từ!).', 'Hoàn thành câu phê phán chuẩn N1: 医師として許す（　）不祥事が発覚した。', ['まじき', 'べくも', 'がてら', 'ながらに'], 0],
    ],
    [
      ['倫', 'LUÂN', 'リン', '—', 'Luân lý, đạo đức', '亻 (Nhân đứng)', 10, [['倫理', 'りんり', 'Đạo đức'], ['人倫', 'じんりん', 'Đạo làm người']], 'AI倫理ガイドラインを策定する。', 'Xây dựng bộ nguyên tắc đạo đức AI.'],
      ['遵', 'TUÂN', 'ジュン', '—', 'Tuân theo', '辶 (Sước)', 15, [['遵守', 'じゅんしゅ', 'Tuân thủ'], ['遵法', 'じゅんぽう', 'Tuân thủ pháp luật']], '規約を厳格に遵守します。', 'Tuân thủ nghiêm ngặt quy ước.'],
    ],
  ],
  [
    3, 'Unit 3: Tức thời, Liên tiếp & Song hành (~や否や・~が早いか・~なり)', 'Phân biệt sắc thái hai hành động nối tiếp nhau trong chớp mắt (~や否や・~が早いか・~そばから).', 'Chuỗi Hành động Tức thời',
    [
      ['An', '新しい単語を覚えるそばから忘れてしまうんですが、どうすればいいでしょう。', 'あたらしいたんごをおぼえるそばからわすれてしまうんですが、どうすればいいでしょう。', 'Mình cứ học thuộc từ mới xong là quên ngay lập tức, phải làm sao bây giờ?'],
      ['Minh', '試験開始の合図が鳴るや否や手が動くくらい、間隔反復で毎日回すのが一番だよ！', 'しけんかいしのあいずがなるやいなやてがうごくくらい、かんかくはんぷくでまいにちまわすのがいちばんだよ！', 'Cách tốt nhất là xoay vòng mỗi ngày bằng lặp lại ngắt quãng tới mức vừa nghe hiệu lệnh thi là tay làm bài được ngay!'],
    ],
    [
      ['合図', 'あいず', 'aizu', 'Tín hiệu, hiệu lệnh', 'Danh từ', '開始の合図とともに一斉にスタートした。', 'Bắt đầu đồng loạt cùng hiệu lệnh khai cuộc.'],
      ['一斉に', 'いっせいに', 'issei ni', 'Đồng loạt, cùng một lúc', 'Phó từ', '発表と同時に拍手が一斉に沸き起こった。', 'Ngay khi công bố tiếng vỗ tay vang lên đồng loạt.'],
      ['反復', 'はんぷく', 'hanpuku', 'Lặp đi lặp lại', 'Danh từ', '間隔反復アルゴリズムで記憶を最適化する。', 'Tối ưu trí nhớ bằng thuật toán lặp lại ngắt quãng.'],
      ['即座に', 'そくざに', 'sokuza ni', 'Ngay lập tức, tức thì', 'Phó từ', 'バグ報告を受けるや否や即座に修正した。', 'Vừa nhận báo cáo lỗi là sửa ngay lập tức.'],
      ['瞬く間に', 'またたくまに', 'matataku ma ni', 'Trong nháy mắt', 'Phó từ', '新技術は瞬く間に世界へ広まった。', 'Công nghệ mới lan ra thế giới trong nháy mắt.'],
      ['定着', 'ていちゃく', 'teichaku', 'Sự bám rễ, ghi nhớ lâu dài', 'Danh từ', '知識の定着にはアウトプットが欠かせない。', 'Đầu ra là không thể thiếu để ghi nhớ sâu kiến thức.'],
    ],
    [
      ['Vる + や否や (やいなや) / Vる + が早いか', 'Vừa mới A xong thì lập tức B xảy ra ngay', 'V(thể từ điển) + や否や | V(thể từ điển / Vた) + が早いか', 'Diễn tả hành động B nối tiếp tức thời gần như không có độ trễ; vế sau luôn ở thì quá khứ và không dùng câu mệnh lệnh/ý chí.', 'ベルが鳴るや否や、生徒たちは教室を飛び出した。', 'Chuông vừa reo xong, học sinh lập tức chạy ùa ra khỏi lớp.', 'Dùng với lời khuyên hay dự định tương lai (ví dụ 帰るや否や寝てください là sai).', 'Chọn mẫu nối tức thời chuẩn: 結果が画面に表示される（　）、会場から歓声が上がった。', ['や否や', 'そばから', 'べくもない', 'まじき'], 0],
      ['Vる / Vた + そばから', 'Hễ cứ làm A xong là ngay sau đó lại bị B (lặp lại bất lực)', 'V(thể từ điển / Vた) + そばから', 'Mang sắc thái chán nản, ngán ngẩm vì công sức làm A vừa xong đã bị phá hỏng hoặc trôi tuột mất.', 'せっかく部屋を片づけるそばから、子どもがおもちゃを散らかす。', 'Mất công vừa dọn phòng xong xuôi là bọn trẻ lại bày đồ chơi ra ngay.', 'Dùng cho sự kiện chỉ xảy ra đúng một lần duy nhất.', 'Điền mẫu diễn tả sự lặp lại nhanh quên: 新しい漢字を習う（　）、読み方を忘れてしまう。', ['そばから', 'が早いか', 'をもって', 'に至るまで'], 0],
    ],
    [
      ['瞬', 'THUẤN', 'シュン', 'またた-く', 'Chớp mắt, khoảnh khắc', '目 (Mục)', 18, [['瞬間', 'しゅんかん', 'Khoảnh khắc'], ['一瞬', 'いっしゅん', 'Một thoáng']], '一瞬の判断が勝負を分ける。', 'Phán đoán trong khoảnh khắc quyết định thắng bại.'],
      ['即', 'TỨC', 'ソク', 'すなわ-ち', 'Ngay lập tức, tức là', '卩 (Tiết)', 7, [['即座', 'そくざ', 'Ngay lập tức'], ['即日', 'そくじつ', 'Ngay trong ngày']], '即日対応を心がけています。', 'Luôn cố gắng phản hồi ngay trong ngày.'],
    ],
  ],
  [
    4, 'Unit 4: Điều kiện Khắc nghiệt & Nhượng bộ Cao cấp (~たところで・~をものともせず・~といえども)', 'Diễn đạt sự vô ích dù có làm (~たところで), vượt qua nghịch cảnh (~をものともせず) và ngoại lệ không khoan nhượng (~といえども).', 'Nghịch cảnh & Nguyên tắc',
    [
      ['Sensei', 'いくら理論を知っていたところで、実際に使わなければ話せるようになりません。', 'いくらりろんをしっていたところで、じっさいにつかわなければはなせるようになりません。', 'Dù có biết bao nhiêu lý thuyết đi chăng nữa, nếu không dùng thực tế thì cũng không nói được đâu.'],
      ['Minh', 'はい！プロといえども基礎練習を欠かさないのと同じですね。', 'はい！ぷろといえどもきそれんしゅうをかかさないのとおなじですね。', 'Vâng! Cũng giống như dù là chuyên gia nhưng vẫn không bỏ qua bài tập nền tảng ạ.'],
    ],
    [
      ['逆境', 'ぎゃっきょう', 'gyakkyou', 'Nghịch cảnh, hoàn cảnh khó khăn', 'Danh từ', '逆境をものともせず挑戦し続けた。', 'Bất chấp nghịch cảnh vẫn tiếp tục thử thách.'],
      ['欠かす', 'かかす', 'kakasu', 'Bỏ sót, thiếu đi', 'Động từ I', '毎日の音読を欠かさず続けています。', 'Duy trì đọc thành tiếng mỗi ngày không bỏ buổi nào.'],
      ['いかに', 'いかに', 'ikani', 'Dù thế nào, biết bao nhiêu', 'Phó từ', 'いかに優れた計画でも実行が伴わねば無意味だ。', 'Kế hoạch xuất sắc tới đâu mà không thực thi thì cũng vô nghĩa.'],
      ['無意味', 'むいみ', 'muimi', 'Vô nghĩa', 'Tính từ な', '今さら後悔したところで無意味だ。', 'Giờ có hối hận đi nữa cũng vô ích.'],
      ['達人', 'たつじん', 'tatsujin', 'Bậc thầy, cao thủ', 'Danh từ', '達人といえども油断は禁物だ。', 'Dù là bậc thầy thì chủ quan vẫn là điều tối kỵ.'],
      ['粘り強い', 'ねばりづよい', 'nebari zuyoi', 'Bền bỉ, kiên trì không bỏ cuộc', 'Tính từ い', '粘り強い交渉の末に合意した。', 'Đạt thỏa thuận sau quá trình đàm phán bền bỉ.'],
    ],
    [
      ['(いくら/たとえ) Vた + ところで', 'Cho dù có làm V đi nữa thì cũng (chẳng ăn thua / chẳng ích gì)', 'V(thể た) + ところで (vế sau luôn là kết quả tiêu cực / phủ định / chẳng thay đổi gì)', 'Nhấn mạnh nỗ lực hay giả định A sẽ không mang lại kết quả như mong đợi.', '今から急いだところで、最終電車には間に合わないだろう。', 'Bây giờ có vội đi chăng nữa chắc cũng không kịp chuyến tàu cuối đâu.', 'Dùng với kết quả tích cực ở vế sau.', 'Hoàn thành câu chuẩn N1: いくら言い訳をした（　）、信頼はすぐには戻らない。', ['ところで', 'からには', '甲斐があって', 'ばかりか'], 0],
      ['N + といえども', 'Ngay cả N / Cho dù là bậc N đi nữa thì vẫn...', 'Danh từ (hoặc thể thông thường) + といえども', 'Văn phong trang trọng mang âm hưởng cổ điển; nhấn mạnh nguyên tắc chung không có ngoại lệ kể cả với đối tượng đặc biệt.', 'ベテランのエンジニアといえども、コードレビューは不可欠だ。', 'Cho dù là kỹ sư kỳ cựu đi nữa, việc review code vẫn là không thể thiếu.', 'Nhầm với といえば (nhắc đến thì...).', 'Chọn mẫu nhượng bộ trang trọng: どんなに親しい友人（　）、礼儀を忘れてはならない。', ['といえども', 'をもって', 'を皮切りに', 'が早いか'], 0],
    ],
    [
      ['逆', 'NGHỊCH', 'ギャク', 'さか-らう', 'Ngược lại, nghịch cảnh', '辶 (Sước)', 9, [['逆境', 'ぎゃっきょう', 'Nghịch cảnh'], ['逆転', 'ぎゃくてん', 'Lội ngược dòng']], '逆転合格を目指して努力します。', 'Nỗ lực hướng tới cú lội ngược dòng đỗ kỳ thi.'],
      ['粘', 'NIÊM', 'ネン', 'ねば-る', 'Bền bỉ, bám dính', '米 (Mễ)', 11, [['粘り強い', 'ねばりづよい', 'Bền bỉ'], ['粘着', 'ねんちゃく', 'Kết dính']], '最後まで粘り強く解き抜きます。', 'Kiên trì giải đến câu cuối cùng.'],
    ],
  ],
  [
    5, 'Unit 5: Nguyên nhân Sâu sắc, Mức độ Cực đại (~極まる・~の至り・~あっての)', 'Làm chủ ngôn từ trang trọng, lễ nghi (~の至り), cực điểm cảm xúc (~極まる) và điều kiện cốt lõi (~あっての).', 'Sắc thái Trang trọng & Cực hạn',
    [
      ['Đại diện', 'このたび最優秀賞をいただき、大変光栄の至りに存じます。', 'このたびさいゆうしゅうしょうをいただき、たいへんこうえいのいたりにぞんじます。', 'Lần này vinh dự nhận giải Xuất sắc nhất, tôi cảm thấy vô cùng vinh hạnh.'],
      ['Minh', '素晴らしい指導陣と仲間あっての成果ですね。感動の極みです！', 'すばらしいしどうじんとなかまあってのせいかですね。かんどうのきわみです！', 'Thành quả có được chính nhờ đội ngũ hướng dẫn và đồng đội tuyệt vời đấy ạ. Thật xúc động tột bậc!'],
    ],
    [
      ['光栄', 'こうえい', 'kouei', 'Vinh dự, vinh hạnh', 'Tính từ な', '式典に招待され光栄の至りです。', 'Được mời dự lễ thật vô cùng vinh dự.'],
      ['感激', 'かんげき', 'kangeki', 'Cảm kích sâu sắc', 'Danh từ', '温かいご支援に感激の極みです。', 'Vô cùng cảm kích trước sự ủng hộ ấm áp.'],
      ['不可欠', 'ふかけつ', 'fukaketsu', 'Thiết yếu, không thể thiếu', 'Tính từ な', '日々の継続あっての語学力です。', 'Năng lực ngoại ngữ có được là nhờ sự duy trì mỗi ngày.'],
      ['痛感する', 'つうかんする', 'tsuukan suru', 'Cảm nhận sâu sắc thấm thía', 'Động từ III', '基礎の重要性を痛感いたしました。', 'Đã thấm thía sâu sắc tầm quan trọng của nền tảng.'],
      ['栄誉', 'えいよ', 'eiyo', 'Danh dự, vinh quang', 'Danh từ', 'この栄誉をチーム全員と分かち合いたい。', 'Muốn sẻ chia vinh dự này cùng cả đội.'],
      ['精進する', 'しょうじんする', 'shoujin suru', 'Tinh tấn, không ngừng nỗ lực rèn luyện', 'Động từ III', '今後も一層精進してまいります。', 'Từ nay về sau tôi sẽ càng nỗ lực rèn luyện hơn nữa.'],
    ],
    [
      ['A-な(bỏ な) + 極まる / 極まりない / N + の極み・の至り', 'Vô cùng / Tột đỉnh / Cực độ', 'A-な + 極まる・極まりない | Danh từ cảm xúc + の極み / の至り', 'Văn phong rất trang trọng: の至り dùng cho cảm xúc lễ nghi của bản thân (光栄の至り, 恐縮の至り); 極まりない nhấn mạnh trạng thái cực đoan (危険極まりない, 失礼極まりない).', '確認なしで本番DBを書き換えるなど、危険極まりない。', 'Sửa trực tiếp DB sản phẩm mà không kiểm tra thật vô cùng nguy hiểm.', 'Dùng の至り với tính từ đuôi い trực tiếp.', 'Chọn cụm trang trọng đúng trong phát biểu nhận giải: 皆様のご厚意に対し、感謝（　）でございます。', ['の至り', 'のそばから', 'のところで', 'のあげく'], 0],
      ['N1 + あっての + N2', 'Có N1 thì mới có N2 (N1 là nền tảng tồn tại của N2)', 'Danh từ 1 + あっての + Danh từ 2', 'Nhấn mạnh N1 là điều kiện tiên quyết không thể thiếu để N2 hình thành và có ý nghĩa.', 'ユーザーの信頼あってのサービスだ。', 'Dịch vụ tồn tại được chính là nhờ niềm tin của người dùng.', 'Dùng động từ trực tiếp trước あっての mà không danh từ hóa.', 'Hoàn thành câu chuẩn N1: 健康（　）毎日だから、睡眠を大切にするべきだ。', ['あっての', 'をよそに', 'に引き換え', 'に照らして'], 0],
    ],
    [
      ['極', 'CỰC', 'キョク, ゴク', 'きわ-める, きわ-み', 'Cực điểm, tột cùng', '木 (Mộc)', 12, [['積極的', 'せっきょくてき', 'Tích cực'], ['極限', 'きょくげん', 'Giới hạn cực độ']], '積極的に発言します。', 'Tích cực phát biểu.'],
      ['栄', 'VINH', 'エイ', 'さか-える', 'Vinh quang, phồn vinh', '木 (Mộc)', 9, [['光栄', 'こうえい', 'Vinh hạnh'], ['繁栄', 'はんえい', 'Phồn vinh']], '未来の繁栄を願います。', 'Cầu chúc sự phồn vinh tương lai.'],
    ],
  ],
  [
    6, 'Unit 6: Phân tích Tương quan, Chuẩn chiếu & Bối cảnh (~に照らして・~に即して・~を踏まえ)', 'Soi chiếu thực tiễn với chuẩn mực pháp lý/khoa học (~に照らして) và bám sát thực tế (~に即して).', 'Phân tích & Thẩm định',
    [
      ['Thẩm định viên', '最新のガイドラインに照らして、全エンドポイントの権限設計を監査しました。', 'さいしんのがいどらいんにてらして、ぜんえんどぽいんとのけんげんせっけいをかんさしました。', 'Đối chiếu theo bộ hướng dẫn mới nhất, tôi đã kiểm toán thiết kế phân quyền của toàn bộ endpoint.'],
      ['Minh', '現場の実情に即した運用ルールもあわせて整備しております。', 'げんばのじつじょうにそくしたうんようるーるもあわせてせいびしております。', 'Chúng tôi cũng đồng thời xây dựng quy tắc vận hành bám sát thực tế hiện trường ạ.'],
    ],
    [
      ['監査', 'かんさ', 'kansa', 'Kiểm toán, thanh tra đánh giá', 'Danh từ', 'セキュリティ監査を定期的に実施する。', 'Định kỳ thực hiện kiểm toán bảo mật.'],
      ['実情', 'じつじょう', 'jitsujou', 'Thực trạng, tình hình thực tế', 'Danh từ', '実情に即したカリキュラムを組む。', 'Xây dựng giáo trình bám sát thực tế.'],
      ['整備する', 'せいびする', 'seibi suru', 'Thiết lập hoàn chỉnh, bảo dưỡng', 'Động từ III', 'ドキュメントとテスト環境を整備する。', 'Hoàn thiện tài liệu và môi trường kiểm thử.'],
      ['権限', 'けんげん', 'kengen', 'Quyền hạn, phân quyền', 'Danh từ', '管理者権限の悪用を厳格に防ぐ。', 'Ngăn chặn nghiêm ngặt việc lạm dụng quyền quản trị.'],
      ['整合性', 'せいごうせい', 'seigousei', 'Tính nhất quán, toàn vẹn dữ liệu', 'Danh từ', 'トランザクションでデータの整合性を保つ。', 'Giữ toàn vẹn dữ liệu bằng giao dịch DB.'],
      ['妥当性', 'だとうせい', 'datousei', 'Tính hợp lý, tính xác đáng', 'Danh từ', '評価基準の妥当性を検証します。', 'Kiểm chứng tính xác đáng của tiêu chí đánh giá.'],
    ],
    [
      ['N + に照らして / に照らし合わせて', 'Đối chiếu với N / Soi chiếu theo chuẩn mực N', 'Danh từ (luật pháp, tiêu chuẩn, kinh nghiệm, sự thật) + に照らして', 'So sánh một sự việc với hệ quy chiếu khách quan (luật lệ, dữ liệu lịch sử, đạo đức) để đưa ra phán quyết.', '過去の判例に照らして、今回の判断は妥当だと言える。', 'Đối chiếu với các án lệ trước đây, có thể nói phán quyết lần này là thỏa đáng.', 'Dùng với đối tượng không phải tiêu chuẩn hay mốc tham chiếu.', 'Chọn cấu trúc N1 đúng: 利用規約（　）厳正に対処いたします。', ['に照らして', 'を皮切りに', 'が早いか', 'そばから'], 0],
      ['N + に即して / に即した + N', 'Bám sát thực tế N / Phù hợp đúng với N', 'Danh từ (thực tế, quy định, thời đại, nhu cầu) + に即して / に即した + N', 'Nhấn mạnh hành động, chính sách hay bài học không xa rời thực tế mà gắn chặt với N.', '時代の変化に即した教育システムへの刷新が必要だ。', 'Cần đổi mới sang hệ thống giáo dục bám sát sự biến chuyển thời đại.', 'Nhầm với に反して (trái ngược với).', 'Điền mẫu chuẩn: 事実（　）客観的な報道が求められている。', ['に即した', 'をよそに', 'まじき', 'べくもない'], 0],
    ],
    [
      ['監', 'GIÁM', 'カン', '—', 'Giám sát, kiểm định', '皿 (Mãnh)', 15, [['監査', 'かんさ', 'Kiểm toán'], ['監督', 'かんとく', 'Đạo diễn, giám sát']], 'プロジェクト全体を監督します。', 'Giám sát toàn bộ dự án.'],
      ['整', 'CHỈNH', 'セイ', 'ととの-える', 'Chỉnh đốn, nhất quán', '攵 (Phộc)', 16, [['整備', 'せいび', 'Hoàn thiện'], ['整合性', 'せいごうせい', 'Tính nhất quán']], 'データ整合性を厳密に検証します。', 'Kiểm chứng nghiêm ngặt tính nhất quán dữ liệu.'],
    ],
  ],
  [
    7, 'Unit 7: Đối lập Sắc bén & Phớt lờ (~をよそに・~に引き換え・~とは裏腹に)', 'Nhấn mạnh sự trái ngược bất ngờ (~とは裏腹に), đối lập hoàn toàn (~に引き換え) và hành động bất chấp dư luận (~をよそに).', 'Đối lập Tinh tế',
    [
      ['Sato', '周囲の不安をよそに、彼女は見事にN1に一発合格しましたね。', 'しゅういのふあんをよそに、かのじょはみごとにN1にいっぱつごうかくしましたね。', 'Bỏ ngoài tai nỗi lo lắng xung quanh, cô ấy đã xuất sắc đỗ ngay N1 lần đầu nhỉ.'],
      ['Minh', 'ええ、穏やかな見た目とは裏腹に、内に強い闘志を秘めていますからね。', 'ええ、おだやかなみためとはうらはらに、うちにつよいとうしをひめていますからね。', 'Vâng, trái ngược hẳn với vẻ ngoài điềm đạm, bên trong cô ấy ẩn giấu ý chí chiến đấu mạnh mẽ lắm.'],
    ],
    [
      ['裏腹', 'うらはら', 'urahara', 'Trái ngược hoàn toàn (trong-ngoài)', 'Danh từ', '期待とは裏腹に厳しい結果となった。', 'Trái ngược với kỳ vọng, kết quả lại khá khắc nghiệt.'],
      ['穏やか', 'おだやか', 'odayaka', 'Điềm đạm, êm ả', 'Tính từ な', '穏やかな口調で的確に指摘する。', 'Góp ý trúng đích với giọng điệu điềm đạm.'],
      ['闘志', 'とうし', 'toushi', 'Ý chí chiến đấu, quyết tâm', 'Danh từ', '静かな闘志を燃やして挑みます。', 'Nuôi dưỡng ý chí âm thầm để đương đầu thử thách.'],
      ['見事', 'みごと', 'migoto', 'Xuất sắc, ngoạn mục', 'Tính từ な', '難関試験を見事に突破しました。', 'Vượt qua kỳ thi khó một cách ngoạn mục.'],
      ['世間', 'せけん', 'seken', 'Xã hội, dư luận xung quanh', 'Danh từ', '世間の批判をよそに信念を貫いた。', 'Bỏ ngoài tai chỉ trích dư luận để giữ vững niềm tin.'],
      ['貫く', 'つらぬく', 'tsuranuku', 'Xuyên suốt, giữ vững tới cùng', 'Động từ I', '初志を最後まで貫きます。', 'Giữ vững tâm nguyện ban đầu tới phút cuối.'],
    ],
    [
      ['N + とは裏腹に', 'Trái ngược hoàn toàn với N (dự đoán / vẻ ngoài / lời nói)', 'Danh từ + とは裏腹に (うらはらに)', 'Diễn tả thực tế đối lập hẳn với kỳ vọng, ấn tượng bề ngoài hay mong muốn trước đó.', '強気な発言とは裏腹に、内心ではかなり緊張していた。', 'Trái ngược với phát ngôn mạnh miệng, trong lòng anh ấy khá căng thẳng.', 'So sánh hai vật độc lập (nên dùng に引き換え).', 'Chọn mẫu đối lập trong-ngoài chuẩn N1: 華やかなイメージ（　）、開発の現場は地道な作業の連続だ。', ['とは裏腹に', 'に即して', 'をもって', 'あっての'], 0],
      ['N + をよそに', 'Bỏ ngoài tai / Không màng đến (sự lo lắng, phản đối của người khác)', 'Danh từ (cảm xúc/dư luận người khác) + をよそに', 'Nhấn mạnh chủ ngữ cứ tự nhiên hành động mà chẳng bận tâm đến thái độ hay kỳ vọng từ xung quanh.', '親の心配をよそに、彼は単身で海外起業に踏み切った。', 'Bỏ ngoài tai nỗi lo của cha mẹ, anh ấy một mình quyết tâm ra nước ngoài khởi nghiệp.', 'Dùng với cảm xúc của chính bản thân chủ ngữ.', 'Điền mẫu đúng: 周囲の反対（　）、新しい挑戦を開始した。', ['をよそに', 'に照らして', 'を余儀なくされ', 'の至りに'], 0],
    ],
    [
      ['貫', 'QUÁN', 'カン', 'つらぬ-く', 'Xuyên suốt, nhất quán', '貝 (Bối)', 11, [['一貫性', 'いっかんせい', 'Tính nhất quán'], ['貫く', 'つらぬく', 'Giữ vững tới cùng']], '一貫した方針で設計します。', 'Thiết kế theo phương châm nhất quán.'],
      ['穏', 'ỔN', 'オン', 'おだ-やか', 'Êm đềm, ôn hòa', '禾 (Hòa)', 16, [['穏やか', 'おだやか', 'Điềm đạm'], ['平穏', 'へいおん', 'Bình yên']], '穏やかな環境で集中します。', 'Tập trung trong môi trường yên bình.'],
    ],
  ],
  [
    8, 'Unit 8: Khởi điểm, Chuỗi Lan tỏa & Phạm vi Toàn diện (~を皮切りに・~に至るまで・~はおろか)', 'Diễn tả phát súng mở màn (~を皮切りに), bao phủ tới chi tiết nhỏ nhất (~に至るまで) và nhấn mạnh cấp độ (~はおろか).', 'Lan tỏa & Cấp độ',
    [
      ['MC', 'ハノイでの公開を皮切りに、HUST Nihongoは全国の大学へと広がっています。', 'はのいでのこうかいをかわきりに、HUST Nihongoはぜんこくのだいがくへとひろがっています。', 'Mở màn bằng buổi ra mắt tại Hà Nội, HUST Nihongo đang lan rộng tới các trường đại học trên toàn quốc.'],
      ['Minh', '語彙や文法から模擬試験に至るまで、すべてが一貫して設計されているのが強みですね。', 'ごいやぶんぽうからもぎしけんにいたるまで、すべてがいっかんしてせっけいされているのがつよみですね。', 'Điểm mạnh là từ từ vựng, ngữ pháp cho đến tận đề thi thử đều được thiết kế nhất quán ạ.'],
    ],
    [
      ['公開', 'こうかい', 'koukai', 'Công bố, phát hành công khai', 'Danh từ', '新バージョンを全世界へ公開します。', 'Phát hành phiên bản mới ra toàn cầu.'],
      ['展開する', 'てんかいする', 'tenkai suru', 'Triển khai mở rộng liên tiếp', 'Động từ III', '東京公演を皮切りに全国ツアーを展開する。', 'Mở màn ở Tokyo rồi triển khai lưu diễn toàn quốc.'],
      ['細部', 'さいぶ', 'saibu', 'Chi tiết nhỏ nhất', 'Danh từ', '細部に至るまで品質にこだわりました。', 'Chăm chút chất lượng đến từng chi tiết nhỏ nhất.'],
      ['妥協なき', 'だきょうなき', 'dakyou naki', 'Không thỏa hiệp', 'Cụm định ngữ', '妥協なき検証を貫きます。', 'Giữ vững quá trình kiểm chứng không thỏa hiệp.'],
      ['普及率', 'ふきゅうりつ', 'fukyuuritsu', 'Tỷ lệ phổ cập', 'Danh từ', 'スマホの普及率は9割を超えている。', 'Tỷ lệ phổ cập smartphone vượt quá 90%.'],
      ['網羅する', 'もうらする', 'moura suru', 'Bao quát trọn vẹn toàn bộ', 'Động từ III', 'N5からN1までの必須文法を網羅します。', 'Bao quát trọn vẹn ngữ pháp thiết yếu từ N5 tới N1.'],
    ],
    [
      ['N + を皮切りに(して)', 'Mở màn bằng N, rồi kéo theo hàng loạt sự kiện tiếp nối', 'Danh từ sự kiện mở đầu + を皮切りに(して) / を皮切りとして', 'Thường đi với kết quả lan rộng, nối tiếp quy mô lớn dần (tour diễn, chi nhánh, phong trào, chuỗi tính năng).', '一号店の成功を皮切りに、アジア各国へ進出を果たした。', 'Mở màn bằng thành công của cửa hàng đầu tiên, họ đã tiến ra khắp các nước châu Á.', 'Dùng khi chỉ có đúng một sự việc xảy ra mà không có chuỗi tiếp nối.', 'Chọn mẫu mở màn chuỗi sự kiện: 本学での導入（　）、他大学でも採用が相次いだ。', ['を皮切りに', 'をよそに', 'に引き換え', 'はおろか'], 0],
      ['N1 + はおろか + N2 + さえ/も + Phủ định', 'Đừng nói đến N1, ngay cả N2 (dễ hơn) cũng không...', 'Danh từ cấp cao + はおろか + Danh từ cơ bản + も/さえ + Phủ định', 'Nhấn mạnh mức độ kém cỏi hoặc thiếu thốn vượt xa mức tối thiểu.', '風邪がひどくて、外出はおろかベッドから起き上がることさえできなかった。', 'Bị cảm nặng quá, đừng nói ra ngoài, ngay cả ngồi dậy khỏi giường cũng chẳng nổi.', 'Đảo ngược thứ tự N1 (khó) và N2 (dễ).', 'Điền mẫu phù hợp: 忙しすぎて、海外旅行（　）週末に休む時間すらない。', ['はおろか', 'にいたるまで', 'を皮切りに', 'あっての'], 0],
    ],
    [
      ['網', 'VÕNG', 'モウ', 'あみ', 'Mạng lưới, bao quát', '糸 (Mịch)', 14, [['網羅', 'もうら', 'Bao quát trọn vẹn'], ['通信網', 'つうしんもう', 'Mạng viễn thông']], '出題範囲を完全に網羅しました。', 'Bao quát hoàn toàn phạm vi ra đề.'],
      ['細', 'TẾ', 'サイ', 'ほそ-い, こま-かい', 'Nhỏ bé, tỉ mỉ', '糸 (Mịch)', 11, [['細部', 'さいぶ', 'Chi tiết nhỏ'], ['詳細', 'しょうさい', 'Chi tiết']], '細部まで丁寧に仕上げます。', 'Hoàn thiện tỉ mỉ tới từng chi tiết.'],
    ],
  ],
  [
    9, 'Unit 9: Đọc hiểu Học thuật, Kinh tế & Khoa học Xã hội (~とあって・~ともなると・~が最後)', 'Phân tích nguyên nhân đặc biệt (~とあって), đòi hỏi tương xứng tầm vóc (~ともなると) và hậu quả không thể đảo ngược (~たら最後).', 'Đọc hiểu Chuyên sâu',
    [
      ['Giáo sư', 'N1レベルともなると、単なる直訳ではなく行間の意図を読み取る力が問われます。', 'N1れべるともなると、たんなるちょくやくではなくぎょうかんのいとをよみとるちからがとわれます。', 'Một khi đã lên tầm N1 thì không chỉ dịch từng chữ, mà năng lực đọc hiểu hàm ý giữa các dòng mới là điều được thử thách.'],
      ['Minh', '人気講座の特別講義とあって、オンライン視聴者も過去最多を記録したそうです。', 'にんきこうざのとくべつこうぎとあって、おんらいんしちょうしゃもかこさいたをきろくしたそうです。', 'Nghe nói vì là bài giảng đặc biệt của khóa học nổi tiếng nên lượng người xem trực tuyến lập kỷ lục cao nhất từ trước tới nay.'],
    ],
    [
      ['行間', 'ぎょうかん', 'gyoukan', 'Hàm ý ẩn giữa các dòng văn', 'Danh từ', '文章の行間を読む力がN1の鍵だ。', 'Khả năng đọc hàm ý ẩn là chìa khóa N1.'],
      ['直訳', 'ちょくやく', 'chokuyaku', 'Dịch sát từng chữ', 'Danh từ', '直訳すると不自然な表現になる。', 'Dịch từng chữ sẽ thành cách diễn đạt thiếu tự nhiên.'],
      ['意図', 'いと', 'ito', 'Ý đồ, dụng ý', 'Danh từ', '出題者の意図を正確に汲み取る。', 'Nắm bắt chính xác dụng ý của người ra đề.'],
      ['過去最多', 'かこさいた', 'kako saita', 'Nhiều nhất lịch sử từ trước tới nay', 'Danh từ', '応募者数が過去最多を更新した。', 'Số người ứng tuyển phá kỷ lục từ trước đến nay.'],
      ['問われる', 'とわれる', 'towareru', 'Được đặt ra thử thách, đòi hỏi', 'Động từ II', '論理的思考力が厳しく問われます。', 'Năng lực tư duy logic bị thử thách nghiêm ngặt.'],
      ['一変する', 'いっぺんする', 'ippen suru', 'Biến đổi hoàn toàn', 'Động từ III', 'AIの登場で学び方が一変した。', 'Cách học thay đổi hoàn toàn với sự xuất hiện của AI.'],
    ],
    [
      ['N / Mệnh đề + とあって', 'Chính vì có hoàn cảnh đặc biệt là ... nên (kết quả dễ hiểu xảy ra)', 'Thể thông thường (A-な/N bỏ だ) + とあって', 'Thường dùng trong báo chí/bản tin để giải thích sự thu hút, đông đúc hoặc hiện tượng nổi bật do một lý do đặc biệt.', '十年に一度の天体ショーとあって、展望台には大勢の人が詰めかけた。', 'Chính vì là hiện tượng thiên văn 10 năm mới có một lần nên rất đông người đổ về đài quan sát.', 'Dùng để giải thích lý do cá nhân của chính bản thân mình.', 'Chọn mẫu nguyên nhân đặc biệt chuẩn N1: 伝説のエンジニアが登壇する（　）、チケットは数分で完売した。', ['とあって', 'ともなると', 'が最後', 'はおろか'], 0],
      ['N / Vる + ともなると / ともなれば', 'Một khi đã đạt đến tầm vóc / giai đoạn N thì (đương nhiên sẽ khác)', 'Danh từ / V(thể từ điển) + ともなると', 'Nhấn mạnh sự thay đổi rõ rệt về mức độ yêu cầu, trách nhiệm hay quy mô khi chạm tới một ngưỡng cao.', '管理職ともなると、技術力だけでなく組織をまとめる力が必要だ。', 'Một khi đã lên cấp quản lý, không chỉ cần kỹ thuật mà còn cần năng lực dẫn dắt tổ chức.', 'Dùng với cấp độ bình thường tầm thường không có bước chuyển.', 'Hoàn thành câu chuẩn N1: 国際学会での発表（　）、入念なリハーサルが欠かせない。', ['ともなると', 'を皮切りに', 'そばから', 'べくもない'], 0],
    ],
    [
      ['汲', 'CẤP', 'キュウ', 'く-む', 'Múc nước, thấu hiểu ý', '氵 (Thủy)', 6, [['汲み取る', 'くみとる', 'Nắm bắt hàm ý'], ['汲む', 'くむ', 'Múc, hiểu']], '相手の意図を丁寧に汲み取る。', 'Nắm bắt cẩn thận dụng ý của đối phương.'],
      ['壇', 'ĐÀN', 'ダン, タン', '—', 'Diễn đàn, bục phát biểu', '土 (Thổ)', 16, [['登壇', 'とうだん', 'Lên bục diễn thuyết'], ['論壇', 'ろんだん', 'Diễn đàn học thuật']], '国際会議に登壇しました。', 'Đã lên diễn thuyết tại hội nghị quốc tế.'],
    ],
  ],
  [
    10, 'Unit 10: Chinh phục Đỉnh cao JLPT N1 — Tổng ôn Toàn diện & Bản lĩnh Thi thật', 'Tổng kết hệ thống ngữ pháp cao cấp (~に堪える・~てやまない・~たものではない), tối ưu chiến thuật nghe–đọc N1 và tâm thế bền bỉ.', 'Đỉnh cao JLPT N1',
    [
      ['Sensei', 'N5からN1まで全87ユニットを走り抜けた皆さんの健闘を称えてやみません！', 'N5からN1までぜん87ゆにっとをはしりぬけたみなさんのけんとうをたたえてやみません！', 'Thầy không ngừng tán dương sự bền bỉ của các em khi đã chinh phục trọn vẹn cả 87 Unit từ N5 đến N1!'],
      ['Minh', 'ありがとうございます！これからも毎日一歩ずつ、本物の日本語力を磨き続けます。', 'ありがとうございます！これからもまいにちいっぽずつ、ほんもののにほんごりょくをみがきつづけます。', 'Em cảm ơn thầy nhiều ạ! Từ giờ về sau em vẫn sẽ mỗi ngày một bước tiếp tục mài giũa năng lực tiếng Nhật thực thụ.'],
    ],
    [
      ['健闘', 'けんとう', 'kentou', 'Sự chiến đấu bền bỉ đáng khen ngợi', 'Danh từ', '最後まで諦めぬ健闘を称えます。', 'Tán dương nỗ lực kiên cường đến phút cuối.'],
      ['称える', 'たたえる', 'tataeru', 'Ca ngợi, tán dương', 'Động từ II', '互いの努力を心から称え合います。', 'Chân thành tán dương nỗ lực của nhau.'],
      ['磨き上げる', 'みがきあげる', 'migakiageru', 'Mài giũa đạt độ tinh xảo', 'Động từ II', '実践を通じて表現力を磨き上げます。', 'Mài giũa khả năng diễn đạt qua thực tiễn.'],
      ['揺るぎない', 'ゆるぎない', 'yuruginai', 'Vững chắc không gì lay chuyển', 'Tính từ い', '日々の継続が揺るぎない自信を生む。', 'Sự duy trì mỗi ngày sinh ra tự tin vững chắc.'],
      ['飛躍', 'ひやく', 'hiyaku', 'Bước nhảy vọt', 'Danh từ', '皆様のさらなる飛躍を願ってやみません。', 'Chân thành chúc quý vị tiến thêm những bước nhảy vọt.'],
      ['本領', 'ほんりょう', 'honryou', 'Sở trường thực lực vốn có', 'Danh từ', '本番の試験で本領を発揮できました。', 'Đã phát huy trọn vẹn thực lực trong kỳ thi thật.'],
    ],
    [
      ['Vて + やまない', 'Vô cùng ... không nguôi / Hằng mong mỏi sâu sắc', 'Động từ chỉ cảm xúc/nguyện vọng (願う, 祈る, 期待する, 敬愛する) thể て + やまない', 'Biểu đạt tình cảm chân thành, mãnh liệt và trang trọng nhất (rất hay dùng kết bài phát biểu, thư chúc mừng).', '皆様の今後のご活躍を心より願ってやみません。', 'Tôi từ đáy lòng không ngừng cầu chúc cho sự thành công tương lai của quý vị.', 'Dùng với động từ hành động thể chất thông thường (như 食べてやまない là sai).', 'Chọn động từ và cấu trúc kết thúc bài phát biểu chuẩn N1: 学習者の皆さんの合格を心から（　）。', ['祈ってやみません', '祈るべくもありません', '祈るまじきです', '祈ったところで'], 0],
      ['N / Vる + に堪える (にたえる) / に堪えない', 'Đáng để thưởng thức / Không chịu nổi (đau xót, chướng tai)', 'Danh từ / Vる + に堪える (đủ chất lượng xứng đáng) | Danh từ cảm xúc (感謝, 遺憾, 聞く) + に堪えない', 'Phân biệt hai sắc thái N1: 鑑賞に堪える (đáng thưởng lãm), 聞くに堪えない (khó nghe không chịu nổi), 感謝に堪えない (biết ơn vô vàn).', '長年の検証に堪える堅牢なシステムを構築した。', 'Đã xây dựng hệ thống vững chắc vượt qua kiểm chứng nhiều năm.', 'Nhầm lẫn giữa 感謝に堪えない (biết ơn vô cùng) và 見るに堪えない (không nỡ nhìn).', 'Hoàn thành câu chuẩn N1: 専門家の厳しい評価（　）高い完成度を誇る。', ['に堪える', 'をよそに', 'はおろか', 'が早いか'], 0],
    ],
    [
      ['躍', 'DƯỢC', 'ヤク', 'おど-る', 'Nhảy vọt, sôi nổi', '足 (Túc)', 21, [['活躍', 'かつやく', 'Hoạt động năng nổ'], ['飛躍', 'ひやく', 'Bước nhảy vọt']], '世界を舞台に活躍します。', 'Tỏa sáng trên sân khấu toàn cầu.'],
      ['誇', 'KHOA', 'コ', 'ほこ-る', 'Tự hào, hãnh diện', '言 (Ngôn)', 13, [['誇る', 'ほこる', 'Tự hào sở hữu'], ['誇り', 'ほこり', 'Niềm tự hào']], 'HUSTの誇りを胸に学びます。', 'Học tập với niềm tự hào Bách khoa trong tim.'],
    ],
  ],
];

export const N1_UNITS: UnitSeed[] = RAW_N1_UNITS.map((u) => ({
  id: `unit-n1-${String(u[0]).padStart(2, '0')}`,
  levelId: 'lvl-n1',
  levelCode: 'N1',
  unitNumber: u[0],
  title: u[1],
  description: u[2],
  topic: u[3],
  sourceAttribution: SRC_N1,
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
