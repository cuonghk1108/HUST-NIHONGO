<div align="center">
  <img src="./public/logo.png" alt="Logo HUST Nihongo" width="112" height="112" />
  <h1>HUST Nihongo</h1>
  <p><strong>Mỗi ngày một bước – Chinh phục tiếng Nhật từ JLPT N5 đến N1.</strong><br /><em>Master Japanese. One Day at a Time.</em></p>

  <p>
    <img src="https://img.shields.io/badge/React-19.3.1-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19.3.1" />
    <img src="https://img.shields.io/badge/TypeScript-7.0.2_Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 7.0.2" />
    <img src="https://img.shields.io/badge/Express-4.22.3-000000?style=flat-square&logo=express&logoColor=white" alt="Express 4.22.3" />
    <img src="https://img.shields.io/badge/SQLite-node%3Asqlite_WAL-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite WAL" />
    <img src="https://img.shields.io/badge/Vite-8.3.8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8.3.8" />
    <img src="https://img.shields.io/badge/Kiểm_thử-57%2F57_PASS-16A34A?style=flat-square" alt="Kiểm thử 57/57 PASS" />
    <img src="https://img.shields.io/badge/npm_audit-0_CVE-16A34A?style=flat-square" alt="npm audit 0 CVE" />
  </p>

  <p>
    <a href="#tổng-quan-dự-án">Tổng quan</a> •
    <a href="#tính-năng-nổi-bật">Tính năng</a> •
    <a href="#kiến-trúc-hệ-thống">Kiến trúc</a> •
    <a href="#hướng-dẫn-cài-đặt">Cài đặt</a> •
    <a href="#tài-liệu-api">API</a> •
    <a href="#cơ-sở-dữ-liệu--sơ-đồ-erd">Cơ sở dữ liệu</a> •
    <a href="#kiến-trúc-bảo-mật">Bảo mật</a> •
    <a href="#-tác-giả--liên-hệ-author--contact">Tác giả</a>
  </p>
</div>

---

## Mục lục

- [Tổng quan dự án](#tổng-quan-dự-án)
- [Bài toán thực tế & Mục tiêu xây dựng](#bài-toán-thực-tế--mục-tiêu-xây-dựng)
- [Tính năng nổi bật](#tính-năng-nổi-bật)
- [Ma trận tính năng & Trạng thái triển khai](#ma-trận-tính-năng--trạng-thái-triển-khai)
- [Hình ảnh minh họa & Ảnh chụp màn hình](#hình-ảnh-minh-họa--ảnh-chụp-màn-hình)
- [Kiến trúc hệ thống](#kiến-trúc-hệ-thống)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Cấu trúc thư mục dự án](#cấu-trúc-thư-mục-dự-án)
- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Hướng dẫn cài đặt](#hướng-dẫn-cài-đặt)
- [Biến môi trường](#biến-môi-trường)
- [Cấu hình & Các lệnh khởi chạy](#cấu-hình--các-lệnh-khởi-chạy)
- [Hướng dẫn bắt đầu & Sử dụng](#hướng-dẫn-bắt-đầu--sử-dụng)
- [Vai trò người dùng & Ma trận phân quyền](#vai-trò-người-dùng--ma-trận-phân-quyền)
- [Luồng nghiệp vụ chính](#luồng-nghiệp-vụ-chính)
- [Tài liệu API](#tài-liệu-api)
- [Cơ sở dữ liệu & Sơ đồ ERD](#cơ-sở-dữ-liệu--sơ-đồ-erd)
- [Kiến trúc bảo mật](#kiến-trúc-bảo-mật)
- [Kiểm thử & Đảm bảo chất lượng](#kiểm-thử--đảm-bảo-chất-lượng)
- [CI/CD & Triển khai Production](#cicd--triển-khai-production)
- [Hiệu năng, Mở rộng & Bảo trì](#hiệu-năng-mở-rộng--bảo-trì)
- [Xử lý sự cố thường gặp](#xử-lý-sự-cố-thường-gặp)
- [Giới hạn hiện tại & Lộ trình phát triển](#giới-hạn-hiện-tại--lộ-trình-phát-triển)
- [Đóng góp & Quy chuẩn phát triển](#đóng-góp--quy-chuẩn-phát-triển)
- [Phiên bản & Nhật ký thay đổi](#phiên-bản--nhật-ký-thay-đổi)
- [Giấy phép & Ghi nhận nguồn](#giấy-phép--ghi-nhận-nguồn)
- [👨‍💻 Tác giả & Liên hệ (Author & Contact)](#-tác-giả--liên-hệ-author--contact)
- [Bản quyền](#bản-quyền)

---

## Tổng quan dự án

**HUST Nihongo** là nền tảng học tiếng Nhật Full-Stack (Web + Progressive Web App) thiết kế ưu tiên cho thiết bị di động, dành riêng cho người Việt chinh phục tiếng Nhật từ trình độ **JLPT N5 đến N1**.

Hệ thống được phát triển bằng **React 19**, **TypeScript (Strict Mode)**, **Express 4**, **WebSocket (`ws`)** và **SQLite 3 tích hợp sẵn của Node.js (`node:sqlite`, chế độ WAL)**. Nền tảng kết hợp hoàn chỉnh giữa giáo trình chuẩn hóa (**87 Unit / 348 bài học / 5.637 từ vựng / 2.330 chữ Kanji / 554 mẫu ngữ pháp**) với cơ chế **Daily Streak** xác thực phía máy chủ theo múi giờ, ôn tập cách quãng **SRS SM-2**, **18 trò chơi tương tác chống gian lận**, **10 đề thi thử JLPT N5–N1**, **25 video Kaiwa N5 đồng bộ phụ đề**, công cụ **AI luyện nói & gia sư tiếng Nhật**, **Đấu trường 1v1 thời gian thực**, bộ công cụ **Thực chiến sống & làm việc tại Nhật** (`履歴書`, sinh tồn 6 chặng, nghe nhiễu nền) và hệ thống **Admin CMS phân quyền RBAC**.

### Đối tượng sử dụng

- **Người Việt tự học tiếng Nhật (Sơ cấp → N1):** Sinh viên, người đi làm, kỹ sư CNTT/cơ khí chuẩn bị thi JLPT hoặc sang Nhật học tập, làm việc.
- **Giảng viên & Quản trị viên hệ thống:** Quản lý tài khoản học viên, lớp học, giao bài tập theo Unit, tải lên video Kaiwa MP4, cập nhật giáo trình và theo dõi nhật ký kiểm toán qua `/admin`.
- **Lập trình viên & Kỹ sư đánh giá kỹ thuật:** Nghiên cứu, cài đặt cục bộ, kiểm thử, kiểm toán bảo mật hoặc mở rộng kiến trúc ứng dụng TypeScript Full-Stack.

---

## Bài toán thực tế & Mục tiêu xây dựng

### Các vấn đề thực tế được giải quyết

1. **Học tập bị phân mảnh:** Người học thường phải dùng rời rạc nhiều ứng dụng khác nhau cho bảng chữ cái Kana, thứ tự nét Kanji, thẻ Flashcard SRS, luyện chia thể động từ, nghe Kaiwa và thi thử JLPT.
2. **Dễ gian lận điểm số và chuỗi ngày học (Streak):** Nhiều ứng dụng chấm điểm hoặc cộng Streak ngay phía trình duyệt, làm mất tính trung thực của thói quen học và bảng xếp hạng.
3. **Khoảng cách giữa giáo trình và đời sống tại Nhật:** Các nền tảng luyện thi truyền thống ít hỗ trợ nghe tiếng Nhật trong môi trường nhiễu thực tế (ga tàu JR, Konbini), chuyển đổi kính ngữ 3 cấp độ, phỏng vấn xin việc, viết CV `履歴書` tự đổi niên hiệu (`昭和/平成/令和`) hay thủ tục hành chính khi mới sang Nhật.
4. **Rào cản học Kanji và chia thể với người Việt:** Người Việt cần âm Hán Việt, tư duy tách bộ thủ theo vị trí, tranh tượng hình dễ nhớ và giải thích chi tiết quy tắc biến âm động từ nhóm I/II/III.

### Mục tiêu cốt lõi

- Cung cấp lộ trình học thống nhất **N5–N1** trên cơ sở dữ liệu quan hệ chuẩn hóa (**47 bảng**, **17 chỉ mục**).
- Mọi thao tác quan trọng (chấm bài học, 18 game, 10 đề thi thử, Daily Streak, Coin Shop, nhận mốc thưởng) đều **xác thực và chấm điểm phía máy chủ**, có khóa chống trùng lặp (`idempotency_key`) và giao dịch nguyên tử (`BEGIN IMMEDIATE`).
- Đảm bảo **bảo mật nhiều lớp** từ mã nguồn (JWT Access Token chỉ lưu RAM, `HttpOnly` Refresh Cookie xoay vòng phát hiện tái sử dụng, CORS/CSRF/CSP chặt chẽ, RBAC/BOLA, kiểm tra chữ ký nhị phân `ftyp` khi upload MP4, `0` lỗ hổng `npm audit`).
- Vận hành gọn nhẹ chỉ với một tiến trình Node.js, không bắt buộc phụ thuộc dịch vụ trả phí (Gemini AI hoàn toàn tùy chọn và tự động hạ cấp mượt mà khi chưa cấu hình khóa).

---

## Tính năng nổi bật

### 1. Giáo trình JLPT N5–N1 & Học viện 220 Kanji N5
- **Lộ trình N5–N1 chuẩn hóa (`/courses`, `/lessons/:lessonId`):** 5 cấp độ JLPT, **87 Unit** (`N5: 25`, `N4: 25`, `N3: 15`, `N2: 12`, `N1: 10`), **348 bài học có xác thực**, **5.637 từ vựng**, **554 mẫu ngữ pháp**, **552 lượt hội thoại**, **45 kịch bản đối đáp Kaiwa tương tác** và **40 bài luyện 4 kỹ năng**.
- **Học viện 220 Kanji N5 theo giáo trình & 2.330 Kanji N5–N1 (`/kanji`):** Hệ thống hóa 220 chữ Kanji N5 theo cấu trúc *Minna no Nihongo Shokyu I Kanji I* (20 Unit, 35 nét cơ bản, 4 bài ôn Ninja, 7 vị trí bộ thủ, 6 bảng tranh minh họa trực quan, hoạt ảnh nét viết KanjiVG) kết hợp kho đầy đủ N4–N1 (`N5: 220`, `N4: 178`, `N3: 356`, `N2: 370`, `N1: 1.206`).
- **25 Video Kaiwa N5 đồng bộ phụ đề (`/courses/N5`, `/skills`):** Phát trực tuyến chuẩn HTTP `206 Partial Content` với phụ đề Nhật – Furigana – Việt gắn mốc thời gian, tua trực tiếp từng câu, vòng lặp A–B để luyện nhại (Shadowing) và chấm phát âm ngay trên câu đang phát.

### 2. Ôn tập SRS SM-2, Daily Streak & Gamification Chống Gian Lận
- **Ôn tập Thông minh & Sổ tay Lỗi sai (`/review`, `/drills`):** Thuật toán lặp lại cách quãng **SM-2** cho từ vựng (`vocabulary_progress`) và gom tự động toàn bộ câu sai từ bài học, 18 trò chơi, luyện chia thể, luyện nói và đề thi thử vào một sổ lỗi duy nhất (`user_mistakes`).
- **Daily Streak theo Múi giờ (`/streak`, `/rewards`, `/achievements`):** Chỉ tính khi hoàn thành bài học hợp lệ đạt điểm tối thiểu (`>= 60%`) do máy chủ chấm, khóa chống cộng đúp (`idempotency_key`), chống lùi ngày, giới hạn đổi múi giờ 24 giờ/lần, lịch Heatmap tương tác theo tháng, **Streak Freeze**, **9 cột mốc thưởng** (`1` → `365` ngày) và **12 huy hiệu thành tựu**.
- **Trung tâm 18 Trò chơi Tương tác (`/games`):** Word Match, Flashcard Rush, Speed Vocabulary, Memory Card Flip, Listen & Pick, Word Builder, Kanji Match, Meaning Sprint, Sentence Master, Word Hunt, Image to Word, Survival Mode, Boss Battle, Daily Quest, Vocab Battle, Grammar Detective, Typo Spotter và Word Snake (Shiritori). Tất cả ẩn đáp án phía client, chấm từng câu trên server, đẩy từ sai vào SRS và không tăng ảo Daily Streak (`counts_for_streak = 0`).
- **Phòng thi thử JLPT 10 Bộ đề (`/jlpt/mock-tests`):** 2 bộ đề đầy đủ cho mỗi cấp độ (`N5`–`N1`), chấm điểm từng phần phía máy chủ, cảnh báo điểm liệt (`< 19/60`) và vẽ biểu đồ Radar phân tích kỹ năng yếu.

### 3. AI Sensei, Phòng Lab Ngôn ngữ & Tiếng Nhật Công sở (HUST Nihongo 2.0)
- **AI Sensei & Huấn luyện viên Luyện nói (`/ai-tutor`, `/studio`):** Gia sư AI kết nối Gemini 2.5 Flash (6 chế độ giải thích), chấm lỗi nói tiếng Nhật (trợ từ, trường âm, âm ngắt `っ`, thể lịch sự), đối đáp Roleplay, gọi thoại rảnh tay Voice Call AI, Nhật ký 3 câu mỗi ngày có AI sửa lỗi, máy phân tích X-Ray cấu trúc câu và OCR trích xuất chữ Nhật từ ảnh (tối đa 8 MB).
- **Công cụ Ngôn ngữ & Đọc hiểu (`/drills`, `/reader`, `/placement`):** Máy luyện chia thể động từ/tính từ nhóm I/II/III không giới hạn, hiển thị đường trọng âm Cao–Thấp (Pitch Accent), bảng từ đếm & từ dễ nhầm, **6 bài Đọc phân cấp (Graded Reader)** bật/tắt Furigana kèm tra từ & lưu SRS 1 chạm, bài kiểm tra đầu vào thích ứng và lộ trình đếm ngược ngày thi JLPT tính KPI mỗi ngày.
- **Sự nghiệp, Bộ thẻ Anki CSV & Đấu trường 1v1 (`/career`, `/decks`, `/arena`):** Luyện phỏng vấn công ty Nhật, kiểm tra email doanh nghiệp, chuyển đổi kính ngữ 3 cấp độ (`Thân mật` / `丁寧語` / `尊敬語・謙譲語`), 3 bộ thẻ chuyên ngành mẫu (IT/BrSE, Cơ khí, Nhà hàng – Y tế) + tạo/chia sẻ bộ thẻ & nhập/xuất Anki CSV an toàn, Đấu trường 1v1 thời gian thực qua WebSocket (`/ws/arena`), Bảng xếp hạng Tuần và Hội nhóm giữ Streak (Study Clans).

### 4. Bảng chữ cái Kana & Thực chiến Nhật Bản (HUST Nihongo 3.0)
- **Học viện Hiragana & Katakana (`/kana`):** Đầy đủ **104 âm Hiragana + 104 âm Katakana** (46 Gojuon, 25 âm đục, 33 âm ghép), mẹo nhớ tiếng Việt, cảnh báo cặp dễ nhầm (`シ/ツ`, `ソ/ン`, `ぬ/め`, `る/ろ`), bảng tập viết tay, phát âm chuẩn/chậm và Quiz 2 chiều.
- **Từ tượng thanh – Thành ngữ & Luyện nghe Nhiễu nền (`/expressions`):** 14 từ tượng thanh/tượng hình (`擬音語・擬態語`), 10 thành ngữ bộ phận cơ thể (`慣用句`) và 4 tình huống nghe môi trường nhiễu tổng hợp bằng Web Audio API (ga tàu JR, Konbini, sân bay, văn phòng).
- **Sinh tồn tại Nhật, Tạo CV `履歴書` & Phiếu in A4 (`/japan-life`):** Bản đồ sinh tồn 6 chặng, trình tạo CV chuẩn Nhật `履歴書` tự động quy đổi niên hiệu (`昭和/平成/令和`) hỗ trợ in PDF A4, và máy tạo phiếu tập viết Kanji `原稿用紙` / bảng ngữ pháp 1 trang từ dữ liệu N5–N1 thực tế.
- **Vườn Hoa Anh Đào & Pomodoro Nhật Bản (`/garden`):** Cây Sakura SVG nở hoa theo Daily Streak thực, cửa hàng 8 vật phẩm đổi bằng Coin nguyên tử, đồng hồ Pomodoro 25/5 & 50/10 kèm âm thanh nền Web Audio API và xuất thẻ thành tích PNG 1200×630.

### 5. Quản lý Tài khoản, PWA & Admin CMS
- **Tài khoản & Chế độ Khách (`/login`, `/register`, `/profile`, `/onboarding`):** Kiểm tra độ mạnh mật khẩu, quản lý thiết bị đăng nhập, đăng xuất từ xa, xuất toàn bộ dữ liệu cá nhân ra JSON, gộp tiến độ từ chế độ Khách sang tài khoản chính và xóa tài khoản có xác nhận mật khẩu.
- **Admin CMS (`/admin`):** Thống kê DAU/MAU & tiến độ thực, khóa/mở khóa tài khoản (thu hồi phiên tức thì, bắt buộc nhập lý do), tùy chỉnh 9 mốc thưởng, thêm/xóa nội dung học liệu, quản lý Lớp học & Giao bài tập, tải lên Video Kaiwa MP4 (tối đa 55 MB) và Nhật ký Kiểm toán bất biến (`admin_audit_logs`).

---

## Ma trận tính năng & Trạng thái triển khai

| Mã | Phân hệ | Tính năng | Mô tả ngắn gọn | Vai trò | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| `F-01` | Tài khoản & Auth | JWT + HttpOnly Cookie xoay vòng | Đăng ký, đăng nhập, xoay vòng token, phát hiện tái sử dụng, quản lý phiên, gộp Guest | Khách / Học viên / Admin | `IMPLEMENTED` |
| `F-02` | Tài khoản & Auth | Gửi email SMTP thực tế | Sinh & băm mã xác minh/đặt lại mật khẩu trong SQLite; chưa nối dịch vụ SMTP ngoài | Hệ thống | `PARTIALLY IMPLEMENTED` |
| `F-03` | Giáo trình cốt lõi | Lộ trình N5–N1 & Bài học xác thực | 5 cấp độ, 87 Unit, 348 bài học chấm điểm server, 5.637 từ, 554 ngữ pháp, 2.330 Kanji | Khách (đọc) / Học viên | `IMPLEMENTED` |
| `F-04` | Học viện Kanji | 220 Kanji N5 + Hoạt ảnh KanjiVG | 20 Unit sách, 35 nét cơ bản, 4 ôn tập Ninja, 7 vị trí bộ thủ, 6 bảng minh họa, SVG nét viết | Khách / Học viên | `IMPLEMENTED` |
| `F-05` | Video Kaiwa | 25 Video Kaiwa N5 + Phụ đề đồng bộ | Stream HTTP 206, tua theo câu, vòng lặp A–B Shadowing, chấm phát âm | Khách / Học viên | `IMPLEMENTED` |
| `F-06` | Ghi nhớ dài hạn | SRS SM-2 Từ vựng & Sổ lỗi hợp nhất | Lên lịch ôn tập SM-2 cho từ vựng, Kanji, ngữ pháp, luyện nói, chia thể, đề thi | Học viên | `IMPLEMENTED` |
| `F-07` | Thói quen học | Daily Streak, Heatmap & 9 Cột mốc | Chống gian lận, Streak Freeze, 9 mốc thưởng (1..365 ngày), 12 huy hiệu thành tựu | Học viên | `IMPLEMENTED` |
| `F-08` | Trò chơi học tập | 18 Trò chơi chấm điểm phía máy chủ | 18 chế độ chơi, ẩn đáp án, chống sửa điểm, tự đẩy từ sai vào SRS | Học viên | `IMPLEMENTED` |
| `F-09` | Thi thử JLPT | 10 Bộ đề thi thử N5–N1 | 2 đề mỗi cấp độ, chấm điểm từng phần, cảnh báo điểm liệt `<19/60`, chống gửi đúp | Khách (xem) / Học viên | `IMPLEMENTED` |
| `F-10` | AI & Ngôn ngữ | AI Sensei, Luyện nói, Voice Call, OCR, Nhật ký | Kết nối Gemini API (`GEMINI_API_KEY`) + bộ phân tích câu/chia thể/phát âm nội bộ | Khách / Học viên | `IMPLEMENTED` |
| `F-11` | Cộng đồng & Thẻ | Đấu trường 1v1 WS, BXH, Clan & Anki CSV | Phòng đấu `/ws/arena`, BXH tuần, Study Clans, 3 bộ thẻ mẫu + nhập/xuất CSV an toàn | Khách (xem) / Học viên | `IMPLEMENTED` |
| `F-12` | Thực chiến V3 | Kana 104×2, Tượng thanh, Sinh tồn, CV, Sakura | Học viện Kana, 14 tượng thanh, 10 thành ngữ, 4 nghe nhiễu, 6 sinh tồn, CV, A4, Pomodoro | Khách (xem) / Học viên | `IMPLEMENTED` |
| `F-13` | Quản trị CMS | Thống kê, Quản lý User, Lớp học, Upload MP4 | Bảo vệ RBAC `/admin`, kiểm tra `ftyp` MP4, bắt buộc lý do, Audit Log bất biến | Admin | `IMPLEMENTED` |
| `F-14` | Offline / Mobile | PWA Cache công khai & Capacitor Android | Service Worker chỉ cache catalog công khai (`public/sw.js`) + dự án `android/` | Tất cả | `CONFIGURED` |
| `F-15` | DevOps | Docker & CI/CD Pipelines | Đóng gói `Dockerfile` và luồng tự động GitHub Actions | DevOps | `NOT IMPLEMENTED` |

---

## Hình ảnh minh họa & Ảnh chụp màn hình

Kho mã nguồn đã tích hợp sẵn **6 bảng tranh minh họa học Kanji N5** tại thư mục `public/images/kanji/` (hiển thị trực tiếp trong `N5KanjiAcademyView.tsx`):

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./public/images/kanji/ninja-7-radicals.jpg" alt="7 vị trí bộ thủ Kanji Ninja" width="100%" /><br />
      <sub><strong>7 Vị trí Bộ thủ</strong> — Phân loại vị trí bộ thủ trong chữ Hán</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/kanji/kanji-slicing-structure.jpg" alt="Tư duy tách cấu trúc Kanji" width="100%" /><br />
      <sub><strong>Tách cấu trúc Kanji</strong> — Ghi nhớ chữ ghép từ các thành phần gốc</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/kanji/nature-pictograms.jpg" alt="Kanji tượng hình thiên nhiên N5" width="100%" /><br />
      <sub><strong>Tượng hình Thiên nhiên</strong> — Nguồn gốc hình ảnh các chữ Kanji N5</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="./public/images/kanji/human-pictograms.jpg" alt="Kanji tượng hình con người N5" width="100%" /><br />
      <sub><strong>Tượng hình Con người</strong> — Cơ thể và hành động cơ bản trình độ N5</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/kanji/four-seasons-town.jpg" alt="Bốn mùa và phố xá Nhật Bản N5" width="100%" /><br />
      <sub><strong>Bốn mùa & Phố xá</strong> — Học Kanji và từ vựng theo ngữ cảnh</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/kanji/daily-life-japan.jpg" alt="Đời sống hằng ngày tại Nhật N5" width="100%" /><br />
      <sub><strong>Đời sống tại Nhật</strong> — Minh họa bối cảnh giao tiếp thực tế</sub>
    </td>
  </tr>
</table>

> **Trạng thái ảnh chụp giao diện (UI Screenshots):** Kho mã nguồn hiện chưa lưu các ảnh chụp toàn màn hình giao diện ứng dụng. Bạn có thể chụp bổ sung vào thư mục `docs/screenshots/` cho các màn hình chính: Trang chủ (`/dashboard`), Lộ trình & Video Kaiwa (`/courses/N5`), Học viện 220 Kanji N5 (`/kanji`), Lịch Streak Heatmap (`/streak`), Trung tâm 18 Trò chơi (`/games`), Đấu trường 1v1 (`/arena`), Học viện Kana (`/kana`), Vườn Sakura (`/garden`) và Quản trị CMS (`/admin`).

---

## Kiến trúc hệ thống

**HUST Nihongo** được thiết kế theo mô hình **Client–Server Modular Monolith**. Một tiến trình Node.js duy nhất (`server.ts`) phục vụ đồng thời giao diện React 19 SPA (thông qua Vite middleware ở môi trường phát triển hoặc thư mục `dist/` ở Production), 11 nhóm Router REST API (`/api/v1/*`), bộ phát video HTTP `206` (`/api/v1/media/*`) và máy chủ WebSocket thời gian thực (`/ws/arena`), lưu trữ trực tiếp trên SQLite 3 (`node:sqlite`, chế độ WAL).

```mermaid
flowchart LR
  subgraph Client["Tầng Client (Trình duyệt / PWA / Capacitor)"]
    SPA["React 19 SPA\n37 Tuyến đường • Token chỉ lưu RAM"]
    SW["Service Worker\nChỉ cache danh mục công khai"]
    WS["WebSocket Client\n/ws/arena"]
  end

  subgraph Edge["Tầng Phòng Thủ Biên (Middleware)"]
    CORS["CORS Allowlist + CSP\nSecurity Headers + no-store"]
    RL["Rate Limit giới hạn bộ nhớ\n+ Chặn kích thước Payload"]
    JWT["JWT HS256 (iss/aud)\nKiểm tra Phiên + RBAC + CSRF"]
  end

  subgraph Server["Lõi Express 4 & Dịch Vụ Nghiệp Vụ"]
    API["11 Express Routers\n+ 6 Endpoint Health/AI"]
    SVC["10 Domain Services\nZod + Idempotency + SM-2"]
    WSS["Arena WS Server\nKiểm tra Origin + Giới hạn 16KB"]
    MEDIA["HTTP 206 Media Streamer"]
  end

  subgraph Storage["Lưu Trữ & Dịch Vụ Ngoài"]
    DB[("SQLite 3 (WAL)\n47 Bảng • 17 Chỉ mục")]
    FS["Lưu trữ Media cục bộ\nmedia/kaiwa-n5 & uploads"]
    EXT["Gemini API (Tùy chọn)\nKanjiVG SVG (Có cache)"]
  end

  SPA -->|JSON + HttpOnly Cookie| CORS --> RL --> JWT --> API --> SVC
  SW -->|Chỉ GET công khai| CORS
  WS -->|Nâng cấp WS| WSS --> SVC
  JWT --> MEDIA --> FS
  SVC -->|Parameterized SQL| DB
  SVC -->|MP4 đã kiểm tra ftyp| FS
  SVC -.-> EXT
```

Xem chi tiết thiết kế thành phần, sơ đồ tuần tự xác thực xoay vòng token, luồng Đấu trường WebSocket và các quyết định kiến trúc (ADR) tại [docs/architecture.md](./docs/architecture.md).

---

## Công nghệ sử dụng

Toàn bộ phiên bản dưới đây được trích xuất và xác minh trực tiếp từ `package-lock.json` và môi trường chạy thực tế.

| Lớp hệ thống | Công nghệ | Phiên bản xác minh | Vai trò | Bằng chứng mã nguồn |
| --- | --- | --- | --- | --- |
| **Runtime** | Node.js / npm | `v24.19.0` / `11.17.0` (tối thiểu `v22.5+`) | Chạy `node:sqlite` tích hợp và ESM server | `server/db/database.ts`, `package.json` |
| **Ngôn ngữ** | TypeScript | `7.0.2` (`strict`, `allowJs: false`) | Kiểm tra kiểu dữ liệu chặt chẽ toàn dự án | `tsconfig.json` |
| **Frontend UI** | React / React DOM | `19.3.1` | Xây dựng giao diện SPA đa trang | `src/main.tsx`, `package-lock.json` |
| **Định tuyến** | React Router DOM | `7.18.6` | 37 tuyến đường + lớp bảo vệ Guest/Auth/Admin | `src/App.tsx` |
| **Giao diện & Biểu đồ** | Tailwind CSS / Lucide / Recharts / Motion | `4.3.5` / `0.546.0` / `3.11.0` / `12.43.0` | Thiết kế đáp ứng Mobile-First, biểu đồ & hiệu ứng | `vite.config.ts`, `src/pages/*` |
| **Công cụ đóng gói** | Vite / esbuild | `8.3.8` / `0.25.0` | HMR khi phát triển & tách chunk khi build `dist/` | `vite.config.ts`, `server.ts` |
| **Backend API** | Express / tsx | `4.22.3` / `4.23.15` | Định tuyến REST API, middleware, thực thi TS trực tiếp | `server/app.ts`, `package.json` |
| **Thời gian thực** | `ws` | `8.23.1` | Máy chủ WebSocket Đấu trường 1v1 (`/ws/arena`) | `server/services/arenaWsServer.ts` |
| **Kiểm tra dữ liệu** | Zod | `4.6.7` | Xác thực schema đầu vào cho Auth, Quiz, AI, Upload | `server/services/*.ts`, `server/routes/*.ts` |
| **Xác thực & Mã hóa** | `jsonwebtoken` / `bcryptjs` / `cookie-parser` | `9.0.3` / `3.0.3` / `1.4.7` | JWT HS256, băm mật khẩu cost 10, HttpOnly Cookie | `server/middleware/auth.ts`, `server/routes/authRoutes.ts` |
| **Cơ sở dữ liệu** | SQLite 3 (`node:sqlite`) | Tích hợp sẵn (`DatabaseSync`) | 47 bảng, 17 chỉ mục, chế độ WAL, giao dịch `BEGIN IMMEDIATE` | `server/db/database.ts`, `server/db/schema.sql` |
| **Tích hợp AI** | `@google/genai` | `3.6.1` (tùy chọn) | AI Sensei, chấm nhật ký, OCR, Voice Call (Gemini 2.5 Flash) | `server/app.ts`, `server/services/advancedLearningService.ts` |
| **PWA & Di động** | Service Worker + Capacitor Android | Custom SW + Capacitor config | Hỗ trợ cài lên màn hình & đóng gói Android WebView | `public/sw.js`, `public/manifest.json`, `capacitor.config.ts` |
| **Kiểm thử & Lint** | `node:test` (`tsx --test`) / ESLint | Tích hợp / `10.15.0` | 57 bài kiểm thử trên `:memory:` + linter bảo mật tùy biến | `tests/*.test.ts`, `scripts/lint.mjs` |

---

## Cấu trúc thư mục dự án

```text
HUST-NIHONGO/
├── docs/                                # Bộ tài liệu kỹ thuật chuyên sâu (tiếng Việt)
│   ├── README.md                        # Mục lục tài liệu
│   ├── architecture.md                  # Kiến trúc hệ thống, sơ đồ tuần tự & ADR
│   ├── api.md                           # Đặc tả đủ 146 HTTP endpoints + /ws/arena
│   ├── database.md                      # Thiết kế đủ 47 bảng SQLite, 17 chỉ mục & ERD
│   ├── security.md                      # Ma trận 17 lớp bảo mật & điều kiện Production
│   ├── deployment.md                    # Triển khai Local, VPS/Nginx, sao lưu WAL & Android
│   └── user-guide.md                    # Hướng dẫn sử dụng theo vai trò Khách / Học viên / Admin
├── public/                              # Tài nguyên tĩnh Web & PWA
│   ├── images/kanji/                    # 6 bảng tranh minh họa cho Học viện 220 Kanji N5
│   ├── logo.png                         # Logo chính thức HUST Nihongo
│   ├── manifest.json                    # Cấu hình cài đặt PWA
│   └── sw.js                            # Service Worker chỉ cache danh mục công khai
├── media/                               # Thư mục lưu video Kaiwa cục bộ (không đẩy file nặng lên Git)
│   ├── kaiwa-n5/                        # 25 video Kaiwa N5 MP4 cục bộ (kaiwa-01..25.mp4)
│   └── kaiwa-uploads/                   # Video Kaiwa N5–N1 do Admin tải lên
├── server/                              # Mã nguồn Backend (Express 4 + SQLite + WebSocket)
│   ├── app.ts                           # Khởi tạo Express, CORS/CSP/Headers, 11 Routers & AI
│   ├── index.ts                         # Điểm vào chạy độc lập API-only
│   ├── db/
│   │   ├── database.ts                  # DatabaseManager (WAL, 57 migration cột, giao dịch)
│   │   ├── schema.sql                   # Khai báo DDL 47 bảng + 17 chỉ mục
│   │   ├── seeds.ts                     # Khởi tạo dữ liệu chuẩn N5–N1 (idempotent)
│   │   └── curriculum/                  # Kho dữ liệu từ vựng, Kanji, ngữ pháp, đọc hiểu, V3
│   ├── middleware/
│   │   ├── auth.ts                      # JWT HS256, kiểm tra phiên, RBAC, CSRF, Rate Limiter
│   │   └── errorHandler.ts              # Chuẩn hóa lỗi AppError, ZodError, JSON/413/409/500
│   ├── routes/                          # 11 tệp Router: auth, user, learning, progress, streak,
│   │                                    # reward, game, admin, media, v2, v3
│   └── services/                        # 10 dịch vụ nghiệp vụ + arenaWsServer.ts
├── src/                                 # Mã nguồn Frontend (React 19 + TypeScript)
│   ├── App.tsx                          # 37 tuyến đường + ShellRoute / AuthOnlyRoute / AdminRoute
│   ├── main.tsx                         # Khởi chạy ứng dụng & đăng ký Service Worker ở Prod
│   ├── api/                             # Client fetch (lưu token trên RAM + tự refresh) & 8 API module
│   ├── components/                      # AppShell, Kanji Academy, Kaiwa Player, AI Coach, Streak UI
│   ├── context/                         # AuthContext & StreakContext
│   ├── pages/                           # 30 tệp trang từ Landing đến Admin CMS
│   └── types/                           # Định nghĩa kiểu dữ liệu TypeScript dùng chung
├── tests/                               # 7 bộ kiểm thử tự động (57 ca test trên SQLite :memory:)
│   ├── auth.test.ts                     # 18 ca kiểm thử Auth, xoay vòng phiên & hồ sơ
│   ├── streak.test.ts                   # 20 ca kiểm thử Streak, múi giờ, Freeze & mốc 365 ngày
│   ├── learning_games.test.ts           # 9 ca kiểm thử Giáo trình, SRS, 18 Game, Thi thử & Kanji N5
│   ├── admin_security.test.ts           # 4 ca kiểm thử Admin RBAC, khóa tài khoản & Audit Log
│   ├── v2_features.test.ts              # 4 ca kiểm thử hệ sinh thái HUST Nihongo 2.0
│   ├── v3_features.test.ts              # 7 ca kiểm thử hệ sinh thái HUST Nihongo 3.0
│   └── security_audit_regression.test.ts# 6 bộ kiểm thử hồi quy bảo mật chuyên sâu (SA01–SA06)
├── scripts/lint.mjs                     # ESLint tĩnh + quy tắc cấm lưu token ở localStorage
├── android/                             # Dự án Gradle Capacitor cho Android
├── server.ts                            # Điểm khởi chạy Full-Stack (Express + Vite/dist + WS)
├── star.bat                             # Tệp khởi động nhanh 1 chạm trên Windows
├── capacitor.config.ts                  # Cấu hình Capacitor (appId & webDir: dist)
├── vite.config.ts                       # Cấu hình Vite 8, Tailwind CSS v4 & tách chunk
├── tsconfig.json                        # Cấu hình biên dịch TypeScript Strict Mode
├── package.json                         # Khai báo thư viện & các lệnh npm scripts
├── .env.example                         # Mẫu biến môi trường (không chứa bí mật thật)
├── .gitignore                           # Loại trừ .env*, DB, video nặng, uploads, cache, dist
└── HUST_Nihongo_Cybersecurity_Audit_Report.pdf  # Báo cáo kiểm toán bảo mật hộp trắng (8 trang A4)
```

---

## Yêu cầu hệ thống

- **Hệ điều hành:** Windows 10/11, Linux hoặc macOS.
- **Node.js:** Tối thiểu `v22.5+` (bắt buộc để dùng `node:sqlite`), **khuyến nghị `v22.14+` hoặc `v24.x` LTS** (đã kiểm chứng trên `v24.19.0`).
- **Trình quản lý gói:** `npm` (đã kiểm chứng trên `11.17.0`).
- **Cơ sở dữ liệu:** SQLite 3 nhúng sẵn (không cần cài đặt máy chủ cơ sở dữ liệu bên ngoài).
- **Dịch vụ ngoài (Tùy chọn):** Khóa Google Gemini API (`GEMINI_API_KEY`) để bật trợ lý tạo sinh trên `/api/v1/ai/tutor` và nâng cao chấm lỗi AI. Toàn bộ bài học N5–N1, SRS, 18 trò chơi, 10 đề thi thử, Kana, Kanji và các công cụ chia thể/phát âm hoạt động hoàn toàn bình thường mà không cần khóa này.

---

## Hướng dẫn cài đặt

```bash
# 1. Tải mã nguồn về máy
git clone https://github.com/cuonghk1108/HUST-NIHONGO.git
cd HUST-NIHONGO

# 2. Cài đặt thư viện phụ thuộc
npm install --legacy-peer-deps

# 3. Tạo tệp cấu hình môi trường cục bộ từ tệp mẫu
cp .env.example .env
# (Trên Windows PowerShell: Copy-Item .env.example .env)

# 4. Khởi tạo bảng SQLite và nạp dữ liệu giáo trình chuẩn N5–N1 (an toàn chạy lại nhiều lần)
npm run seed

# 5. Khởi chạy máy chủ Full-Stack (Express API + WebSocket + Vite HMR)
npm run dev
```

Mở trình duyệt tại `http://localhost:5000` (nếu giữ `PORT=5000` trong `.env`; mặc định là `3000` khi bỏ trống `PORT`).

**Khởi chạy nhanh trên Windows:** Bạn có thể nhấn đúp vào tệp [`star.bat`](./star.bat) để tự động kiểm tra Node/npm, tự cài đặt `node_modules` & khởi tạo `hust_nihongo.db` nếu chưa có, khởi chạy máy chủ và tự mở trình duyệt.

**Kiểm tra máy chủ hoạt động:**
```bash
curl http://localhost:5000/api/v1/health
```
Phản hồi hợp lệ (`200 OK`) trả về JSON có `"status": "healthy"`, `"ok": true` và `"version": "1.0.0"`.

---

## Biến môi trường

Toàn bộ 15 biến môi trường dưới đây được đối chiếu trực tiếp từ mã nguồn (`process.env.*` / `import.meta.env.*`). Tuyệt đối không đưa tệp `.env` thật lên Git.

| Biến môi trường | Bắt buộc | Mặc định / Hành vi | Mô tả | Giá trị ví dụ |
| --- | --- | --- | --- | --- |
| `PORT` | Không | `3000` trong `server.ts` (`5000` ở `.env.example`) | Cổng chạy máy chủ HTTP & WebSocket cho `npm run dev` / `npm start` | `5000` |
| `API_PORT` | Không | Fallback sang `PORT` hoặc `3001` | Cổng riêng khi chạy chế độ chỉ API (`server/index.ts`) | `3001` |
| `NODE_ENV` | Prod: Có | `development` | Bật phục vụ `dist/`, cookie `Secure`, HSTS và kiểm tra chặt `JWT_SECRET` ở `production` | `production` |
| `JWT_SECRET` | **Prod: Có** | Chỉ có giá trị dev khi `NODE_ENV !== 'production'` | Khóa ký JWT HS256 (tối thiểu 16 ký tự ở Prod; khuyến nghị chuỗi ngẫu nhiên >= 32 byte) | `thay-bang-chuoi-ngau-nhien-32-ky-tu` |
| `CORS_ALLOWED_ORIGINS` | Prod: Có | Tự cho phép `localhost`/`127.0.0.1` ngoài Prod | Danh sách miền hợp lệ cách nhau bởi dấu phẩy cho CORS, CSRF `/auth/refresh` & `/ws/arena` | `https://app.example.com` |
| `TRUST_PROXY` | Prod sau Proxy | Tự bật `true` khi `NODE_ENV=production` | Bật `trust proxy` của Express để đọc đúng IP thật sau Nginx/Caddy | `true` |
| `DB_PATH` | Không | `./hust_nihongo.db` | Đường dẫn tệp cơ sở dữ liệu SQLite (dùng `:memory:` khi kiểm thử) | `/var/lib/hust-nihongo/hust_nihongo.db` |
| `VITE_API_URL` | Không | Để trống (dùng cùng miền `/api/v1`) | Địa chỉ máy chủ API khi tách Frontend/Backend hoặc đóng gói Capacitor | `https://api.example.com` |
| `REQUIRE_EMAIL_VERIFICATION` | Không | `false` | Đặt `true` để yêu cầu xác minh mã email trước khi đăng nhập | `false` |
| `GEMINI_API_KEY` | Không | Tắt (trả `503` trên `/ai/tutor`) | Khóa Google Gemini API tùy chọn cho AI Sensei, Nhật ký AI, OCR & Voice Call | `your-gemini-api-key` |
| `GEMINI_MODEL` | Không | `gemini-2.5-flash` | Tên mô hình Gemini truyền vào `@google/genai` | `gemini-2.5-flash` |
| `SEED_ADMIN_PASSWORD` | Seed Prod: Có | Chỉ có fallback khi không ở Prod | Mật khẩu tài khoản Admin khi chạy `npm run seed` (bắt buộc >= 12 ký tự ở Prod) | `ReplaceWithStrongAdminPass123` |
| `SEED_DEMO_PASSWORD` | Seed Prod: Có | Chỉ có fallback khi không ở Prod | Mật khẩu tài khoản Học viên mẫu khi seed (bắt buộc >= 12 ký tự ở Prod) | `ReplaceWithStrongDemoPass123` |
| `DISABLE_HMR` | Không | `false` | Đặt `true` để tắt Vite HMR trong `vite.config.ts` | `false` |
| `DISABLE_RATE_LIMIT` | Chỉ Test | Luôn bật giới hạn tốc độ | Chỉ có tác dụng khi đồng thời `NODE_ENV === 'test'` và đặt `true`/`1` | `true` |

---

## Cấu hình & Các lệnh khởi chạy

Toàn bộ lệnh dưới đây đã được xác minh trực tiếp trong `package.json`:

| Tác vụ | Câu lệnh | Mô tả |
| --- | --- | --- |
| **Cài đặt thư viện** | `npm install --legacy-peer-deps` | Cài đặt toàn bộ gói phụ thuộc cho Frontend, Backend và Kiểm thử. |
| **Khởi tạo dữ liệu** | `npm run seed` | Chạy `tsx server/db/seeds.ts` nạp giáo trình N5–N1, 18 game, 10 đề thi thử, 9 mốc và 3 bộ thẻ mẫu. |
| **Phát triển Full-Stack** | `npm run dev` | Chạy `server.ts` gộp Express API, WebSocket `/ws/arena` và Vite HMR trên cùng một cổng. |
| **Chỉ chạy API** | `npm run server` | Chạy độc lập máy chủ REST API qua `server/index.ts`. |
| **Khởi động nhanh Windows** | `.\star.bat` | Tự kiểm tra Node/npm, cài đặt/seed nếu thiếu, chạy server và mở trình duyệt. |
| **Kiểm tra TypeScript** | `npm run typecheck` | Chạy `tsc --noEmit` chế độ Strict cho toàn bộ `src/`, `server/` và `tests/`. |
| **Kiểm tra Lint & Bảo mật** | `npm run lint` | Kiểm tra biến thừa TS + `scripts/lint.mjs` (ESLint & chặn lưu token vào `localStorage`). |
| **Chạy kiểm thử tự động** | `npm test` | Chạy toàn bộ 7 bộ kiểm thử (**57 ca test**) trên SQLite `:memory:` cách ly. |
| **Đóng gói Production** | `npm run build` | Biên dịch và tối ưu phân mảnh giao diện SPA vào thư mục `dist/`. |
| **Xem trước bản Build** | `npm run preview` | Chạy thử bản đóng gói `dist/` qua Vite preview. |
| **Chạy bản Production** | `npm start` | Chạy `NODE_ENV=production tsx server.ts`. *(Trên Windows PowerShell: `$env:NODE_ENV="production"; npx tsx server.ts`)* |
| **Dọn thư mục build** | `npm run clean` | Xóa thư mục `dist/`. |

---

## Hướng dẫn bắt đầu & Sử dụng

1. **Khám phá nhanh không cần tài khoản (Chế độ Khách):** Mở `/` và chọn chế độ Khách để xem giáo trình N5–N1, bảng chữ cái Kana, lộ trình 220 Kanji N5, truyện ngắn Graded Reader và luyện chia thể.
2. **Đăng ký & Thiết lập mục tiêu:** Đăng ký tại `/register` (mật khẩu >= 8 ký tự gồm cả chữ và số), hoàn thành `/onboarding` để chọn cấp độ mục tiêu, số phút học mỗi ngày và múi giờ. Tiến độ học ở chế độ Khách sẽ được gộp an toàn vào tài khoản.
3. **Hoàn thành bài học đầu tiên:** Vào `/courses/N5` → chọn một Unit → hoàn thành bài kiểm tra trong bài học đạt tối thiểu `60%` để kích hoạt Ngày 1 của **Daily Streak** và nhận thưởng cột mốc đầu tiên tại `/streak`.
4. **Chu trình ôn tập hằng ngày:** Ôn thẻ SRS đến hạn (`/review`), xóa lỗi sai (`/drills`), luyện nói hoặc xem video Kaiwa N5 (`/courses/N5`, `/skills`), thi đấu qua 18 trò chơi (`/games`) hoặc Đấu trường 1v1 (`/arena`), theo dõi biểu đồ tiến độ tại `/analytics`.
5. **Quản trị hệ thống:** Đăng nhập bằng tài khoản có `role = 'admin'` và truy cập `/admin` để xem thống kê DAU/MAU, quản lý người dùng, chỉnh sửa học liệu, quản lý lớp học và tải lên video Kaiwa MP4.

Xem hướng dẫn chi tiết từng bước theo từng vai trò trên đủ 37 trang tại [docs/user-guide.md](./docs/user-guide.md).

---

## Vai trò người dùng & Ma trận phân quyền

Hệ thống chỉ có đúng **3 mức truy cập thực tế** trong mã nguồn (`users.role IN ('user', 'admin')` và **Khách chưa đăng nhập**):

| Chức năng / Tài nguyên | Quản trị viên (`admin`) | Học viên (`user`) | Khách (Chưa đăng nhập) | Cơ chế kiểm soát Backend |
| --- | --- | --- | --- | --- |
| Danh mục học công khai (N5–N1, 220 Kanji, Kana, Reader, Từ đếm, Thành ngữ) | Đọc + Tiến độ | Đọc + Tiến độ | Chỉ đọc | `optionalAuthMiddleware` |
| Xác thực (Đăng ký, Đăng nhập, Quên/Đặt lại MK, Xác minh Email, Refresh) | Được phép (RL) | Được phép (RL) | Được phép (RL) | `authRateLimit`, `verifySameOriginMiddleware` |
| Hồ sơ cá nhân, Phiên thiết bị, Cài đặt, Thông báo, Xuất JSON, Đổi MK/Email | Tài khoản mình (cấm tự xóa Admin) | Tài khoản mình | `401 Unauthorized` | `authMiddleware` + `user_id = req.user.id` |
| Bài học xác thực, SRS SM-2, Daily Streak, Freeze, 9 Mốc, 18 Game, 10 Đề thi thử | Được phép (cá nhân) | Được phép (cá nhân) | `401 Unauthorized` | `authMiddleware` + Chấm điểm server + Idempotency |
| Bộ thẻ chuyên ngành & Nhập/Xuất Anki CSV | Sửa bộ của mình & bộ mẫu hệ thống | Chỉ sửa bộ mình tạo (`403` bộ hệ thống/người khác) | Chỉ xuất bộ công khai | `authMiddleware` + Kiểm tra chủ sở hữu/Admin |
| Lưu trận Arena, Study Clans, Nhật ký AI, CV `履歴書`, Cửa hàng Sakura, Pomodoro | Được phép (cá nhân) | Được phép (cá nhân) | `401 Unauthorized` | `authMiddleware` + Giao dịch SQLite nguyên tử |
| Quản trị CMS (`/admin`, Thống kê, Users, Mốc thưởng, Nội dung, Lớp học, Upload MP4, Audit Log) | Toàn quyền + Bắt buộc ghi Audit Log | `403 Forbidden` | `401 Unauthorized` | `authMiddleware` + `adminOnly` |

---

## Luồng nghiệp vụ chính

### Luồng Hoàn thành Bài học có Xác thực & Cập nhật Daily Streak

```mermaid
flowchart TD
  A["Học viên bắt đầu bài học\nPOST /api/v1/learning/lessons/:id/start"] --> B["Máy chủ tạo bản ghi lesson_attempts\nĐáp án trắc nghiệm được ẩn khỏi Client"]
  B --> C["Học viên nộp bài + idempotencyKey\nPOST /api/v1/learning/lessons/:id/complete"]
  C --> D{"Trùng khóa\nidempotencyKey?"}
  D -->|Có| E["Trả lại kết quả đã ghi nhận\n(Không cộng trùng XP / Streak)"]
  D -->|Không| F{"Điểm máy chủ chấm\n>= min_pass_score (60%)?"}
  F -->|Không| G["Lưu kết quả chưa đạt\n0 XP • Giữ nguyên Streak"]
  F -->|Có| H["Giao dịch SQLite BEGIN IMMEDIATE\nTính local_date theo múi giờ người dùng\nCập nhật streak_days & user_streaks\nCộng XP/Coin & mở khóa Mốc thưởng"]
```

Các luồng nghiệp vụ quan trọng khác (Xác thực & Xoay vòng Refresh Token phát hiện tái sử dụng, Đấu trường 1v1 WebSocket `/ws/arena`) được vẽ chi tiết bằng sơ đồ tuần tự trong [docs/architecture.md](./docs/architecture.md).

---

## Tài liệu API

Backend cung cấp tổng cộng **146 HTTP endpoints** trên **11 Express Routers** + **6 endpoint trực tiếp** + **1 kênh WebSocket (`/ws/arena`)**:

| Tiền tố / Điểm cuối | Tệp mã nguồn | Số lượng | Chức năng chính |
| --- | --- | :---: | --- |
| `/api/health`, `/api/v1/health`, `/api/v1/ai/*` | `server/app.ts` | 6 | Kiểm tra sức khỏe hệ thống, AI Sensei Tutor, Chấm phát âm & Roleplay AI |
| `/api/v1/auth/*` | `server/routes/authRoutes.ts` | 15 | Đăng ký, đăng nhập, xoay vòng refresh, đăng xuất/toàn bộ, quên MK, xác minh, phiên, gộp Guest |
| `/api/v1/users/*` | `server/routes/userRoutes.ts` | 11 | Hồ sơ, đổi mật khẩu/email, xóa tài khoản, xuất JSON, cài đặt, thông báo |
| `/api/v1/learning/*` | `server/routes/learningRoutes.ts` | 23 | N5–N1 cấp độ/Unit/bài học, SRS SM-2, từ vựng/ngữ pháp/Kanji/lộ trình N5, Kaiwa, 4 kỹ năng, 10 đề thi thử, tìm kiếm |
| `/api/v1/progress/*` | `server/routes/progressRoutes.ts` | 4 | Tổng quan tiến độ, chuỗi 7 ngày/30 ngày, lịch sử phiên học hợp nhất |
| `/api/v1/streak/*` | `server/routes/streakRoutes.ts` | 7 | Trạng thái Streak, lịch Heatmap tháng, mốc thưởng, nhận thưởng, lịch sử, Streak Freeze |
| `/api/v1/rewards/*` | `server/routes/rewardRoutes.ts` | 6 | Bảng xếp hạng, nhận mốc thưởng, 12 huy hiệu thành tựu, sổ cái thưởng, đổi Coin lấy Freeze |
| `/api/v1/games/*` | `server/routes/gameRoutes.ts` | 6 | Danh sách 18 trò chơi, lịch sử chơi, bắt đầu/trả lời từng câu/hoàn thành trên server |
| `/api/v1/v2/*` | `server/routes/v2Routes.ts` | 44 | Trọng âm, KanjiVG, chia thể, sổ lỗi SM-2, Reader, kiểm tra đầu vào, X-Ray, OCR, nhật ký, Voice Call, công sở, bộ thẻ/CSV, Arena/Clans, quản trị lớp học & upload MP4 |
| `/api/v1/v3/*` | `server/routes/v3Routes.ts` | 13 | Kana 104×2, tượng thanh, thành ngữ, nghe nhiễu, sinh tồn Nhật, CV `履歴書`, phiếu A4, Vườn Sakura, Pomodoro |
| `/api/v1/admin/*` | `server/routes/adminRoutes.ts` | 9 | Thống kê quản trị, danh sách/khóa user, cấu hình mốc thưởng, CRUD học liệu, log Streak & Audit Log |
| `/api/v1/media/*` | `server/routes/mediaRoutes.ts` | 2 | Phát video MP4 chuẩn HTTP `206 Partial Content` cho 25 video Kaiwa N5 và video Admin tải lên |
| `ws://<host>/ws/arena` | `server/services/arenaWsServer.ts` | 1 WS | Phòng đấu từ vựng/Kanji 1v1 thời gian thực (kiểm tra `Origin`, giới hạn khung 16 KB, kẹp điểm server) |

Xem bảng đặc tả đầy đủ từng endpoint, tham số, giới hạn tốc độ, mã lỗi chuẩn và ví dụ Request/Response thực tế tại [docs/api.md](./docs/api.md).

---

## Cơ sở dữ liệu & Sơ đồ ERD

Dữ liệu lưu trên SQLite 3 (`node:sqlite` `DatabaseSync`) với `PRAGMA foreign_keys = ON`, `PRAGMA journal_mode = WAL`, `PRAGMA busy_timeout = 5000`, gồm **47 bảng**, **17 chỉ mục phụ** và **57 migration cột tự động**.

```mermaid
erDiagram
  users ||--|| user_profiles : "ho_so"
  users ||--o{ user_sessions : "phien_thiet_bi"
  users ||--|| user_streaks : "chuoi_ngay_hoc"
  users ||--o{ streak_days : "lich_heatmap"
  users ||--o{ lesson_completion_events : "bai_hoc_xac_thuc"
  users ||--o{ vocabulary_progress : "srs_tu_vung"
  users ||--o{ user_mistakes : "so_loi_sm2"
  users ||--o{ game_sessions : "18_tro_choi"
  users ||--o{ mock_test_attempts : "10_de_thi_thu"
  jlpt_levels ||--o{ curriculum_units : "87_unit"
  curriculum_units ||--o{ lessons : "348_bai_hoc"
  jlpt_levels ||--o{ vocabulary_items : "5637_tu_vung"
  jlpt_levels ||--o{ grammar_points : "554_ngu_phap"
  jlpt_levels ||--o{ kanji_items : "2330_kanji"
  users ||--o{ custom_decks : "bo_the_tu_tao"
  custom_decks ||--o{ custom_deck_cards : "the_flashcard"
```

Xem danh mục chi tiết đủ **47/47 bảng**, 17 chỉ mục, cơ chế seed và hướng dẫn sao lưu nóng WAL tại [docs/database.md](./docs/database.md).

---

## Kiến trúc bảo mật

| Lớp bảo vệ | Triển khai thực tế trong mã nguồn | Vị trí tệp | Trạng thái |
| --- | --- | --- | --- |
| **Toàn vẹn JWT & Phiên** | Ghim thuật toán HS256 + `iss`/`aud`; Access Token (`2h`) chỉ lưu RAM; Refresh Cookie (`30d`) `HttpOnly; SameSite=Lax`, xoay vòng băm SHA-256 & thu hồi toàn bộ phiên khi phát hiện tái sử dụng | `server/middleware/auth.ts`, `src/api/client.ts` | `IMPLEMENTED` |
| **Mật khẩu & Chống vét cạn** | `bcryptjs` cost 10; mật khẩu >= 8 ký tự (chữ + số); phản hồi `401`/`200` đồng nhất chống dò email; giới hạn tốc độ `25 req / 15 phút` | `server/services/authService.ts`, `server/routes/authRoutes.ts` | `IMPLEMENTED` |
| **RBAC & Chống BOLA/IDOR** | Chặn chặt `authMiddleware` + `adminOnly`; khóa quyền sửa bộ thẻ hệ thống (`user_id IS NULL`) & chặn xuất CSV bộ thẻ riêng tư người khác | `server/middleware/auth.ts`, `server/services/advancedLearningService.ts` | `IMPLEMENTED` |
| **CORS, CSRF & Security Headers** | Danh sách trắng `isAllowedOrigin()`; kiểm tra `Origin`/`Referer` trên `/auth/refresh`; tắt `X-Powered-By`; đủ CSP, COOP, CORP, `Permissions-Policy`, `no-store`, HSTS ở Prod | `server/app.ts`, `server/middleware/auth.ts` | `IMPLEMENTED` |
| **Chống Injection & Bảo vệ Upload** | 100% SQL dùng tham số hóa (`?`); 0 chỗ dùng `dangerouslySetInnerHTML`/`eval` ở `src/`; lọc URL `avatarUrl`; khử công thức CSV (`'=`); chặn DoS 55 MB trước xác thực & kiểm tra magic bytes `ftyp` MP4 | `server/app.ts`, `server/routes/v2Routes.ts`, `server/routes/mediaRoutes.ts` | `IMPLEMENTED` |
| **WebSocket & Chống gian lận** | Kiểm tra `Origin` chống CSWSH, `maxPayload: 16 KB`, tối đa 200 phòng/TTL 30p, kẹp `deltaScore` (`0\|100`); chấm điểm & idempotency phía server cho bài học, game, thi thử, Arena, Pomodoro | `server/services/arenaWsServer.ts`, `server/services/gameService.ts`, `server/routes/v3Routes.ts` | `IMPLEMENTED` |
| **Riêng tư PWA Cache** | Service Worker chỉ cache danh sách trắng các API đọc công khai; bỏ qua hoàn toàn request có `Authorization` hoặc dữ liệu riêng tư | `public/sw.js` | `IMPLEMENTED` |

Xem chi tiết 17 lớp kiểm soát bảo mật tại [docs/security.md](./docs/security.md) và báo cáo kiểm toán bảo mật toàn diện 8 trang PDF tại [HUST_Nihongo_Cybersecurity_Audit_Report.pdf](./HUST_Nihongo_Cybersecurity_Audit_Report.pdf).

---

## Kiểm thử & Đảm bảo chất lượng

Toàn bộ kết quả dưới đây được thực thi và xác minh trực tiếp trên mã nguồn hiện tại (cơ sở dữ liệu SQLite `:memory:` cô lập):

| Hạng mục kiểm định | Câu lệnh | Phạm vi kiểm tra | Trạng thái thực thi |
| --- | --- | --- | --- |
| **Kiểm tra kiểu TypeScript** | `npm run typecheck` | Toàn bộ `src/`, `server/`, `tests/` | **Đã chạy thành công** (`0` lỗi) |
| **Linter tĩnh & Bảo mật** | `npm run lint` | Biến thừa TS + ESLint + chặn lưu token ở `localStorage` (`scripts/lint.mjs`) | **Đã chạy thành công** (`111` tệp, `0` lỗi) |
| **Bộ kiểm thử tự động** | `npm test` | 7 bộ test (`auth`, `streak`, `learning_games`, `admin_security`, `v2_features`, `v3_features`, `security_audit_regression`) | **Đã chạy thành công** (`57/57 PASS` trong ~2.9 giây) |
| **Kiểm toán gói phụ thuộc** | `npm audit` | 350 gói phụ thuộc đã cài đặt | **Đã xác minh** (`0` lỗ hổng CVE) |
| **Đóng gói Production** | `npm run build` | Bundle Vite 8 tách chunk (`dist/`) | **Đã xác minh** |
| **Kiểm thử tải & Hạ tầng Prod** | N/A | TLS/WAF thực tế, kiểm thử tải phân tán k6 | **Chưa thực thi / Ngoài phạm vi local** |

---

## CI/CD & Triển khai Production

- **CI/CD Pipelines:** `NOT IMPLEMENTED` — hiện chưa có tệp cấu hình `.github/workflows/` hay GitLab CI trong kho mã nguồn.
- **Docker:** `NOT IMPLEMENTED` — hiện chưa có `Dockerfile` hoặc `docker-compose.yml`.
- **Mô hình Production được hỗ trợ:** Chạy đơn nút Node.js `v22.14+` / `v24.x` (`npm run build` → `npm start`) đặt sau Reverse Proxy có HTTPS/TLS (Nginx / Caddy / Cloudflare), bật `NODE_ENV=production`, `TRUST_PROXY=true`, `CORS_ALLOWED_ORIGINS`, `JWT_SECRET` mạnh (>= 32 byte) và cấu hình nâng cấp WebSocket cho `/ws/arena`.
- **Đóng gói Di động:** `CONFIGURED` sẵn qua `capacitor.config.ts` (`appId: vn.edu.hust.nihongo`, `webDir: dist`) và thư mục `android/`.

Xem đầy đủ cấu hình mẫu Nginx TLS + WebSocket, lệnh sao lưu/khôi phục SQLite WAL và quy trình đóng gói Android tại [docs/deployment.md](./docs/deployment.md).

---

## Hiệu năng, Mở rộng & Bảo trì

- **Phân mảnh mã Frontend:** `vite.config.ts` tách riêng các chunk `vendor-react`, `vendor-router`, `vendor-icons` và `vendor-charts` giúp tối ưu thời gian tải lần đầu.
- **Tối ưu truy vấn SQLite:** Chế độ `WAL`, `busy_timeout = 5000` và 17 chỉ mục ghép đáp ứng tốt tác vụ đọc/ghi đồng thời trên một máy chủ.
- **Phát video tối ưu:** Video Kaiwa MP4 stream chuẩn HTTP `206 Partial Content` với kích thước mỗi mảnh mặc định tối đa 2 MB giúp tua video mượt mà.
- **Định hướng mở rộng:** Khi triển khai đa tiến trình vượt trên 500 người dùng ghi đồng thời, cần chuyển bộ giới hạn tốc độ (`server/middleware/auth.ts`) và trạng thái phòng WebSocket (`server/services/arenaWsServer.ts`) sang Redis, đồng thời chuyển cơ sở dữ liệu sang PostgreSQL.
- **Giám sát & Sao lưu:** Theo dõi sức khỏe dịch vụ qua `GET /api/v1/health` (`200 OK`) và lập lịch sao lưu hằng ngày bằng `VACUUM INTO` (chi tiết tại [docs/deployment.md](./docs/deployment.md)).

---

## Xử lý sự cố thường gặp

| Sự cố | Nguyên nhân có thể | Cách khắc phục |
| --- | --- | --- |
| **Cài đặt thất bại (`ERESOLVE` peer dependency)** | Phiên bản `npm` mới kiểm tra peer dependency chặt giữa các gói hệ sinh thái Vite/ESLint | Chạy `npm install --legacy-peer-deps`. |
| **Lỗi chạy: `Cannot find module 'node:sqlite'`** | Phiên bản Node.js cũ hơn `v22.5.0` | Nâng cấp lên **Node.js v22.14+ hoặc v24.x LTS** (kiểm tra bằng `node -v`). |
| **Server từ chối khởi động ở Production (`JWT_SECRET`)** | `NODE_ENV=production` yêu cầu `JWT_SECRET` tối thiểu 16 ký tự | Khai báo chuỗi ngẫu nhiên >= 32 ký tự cho `JWT_SECRET` trong `.env`. |
| **Cổng đã được sử dụng (`EADDRINUSE`)** | Tiến trình khác đang chiếm cổng `PORT` (`5000` hoặc `3000`) | Đổi `PORT` trong `.env` hoặc tắt tiến trình cũ; trên Windows `star.bat` tự phát hiện nếu server đã chạy sẵn. |
| **Lỗi khóa DB hoặc bản sao lưu thiếu dữ liệu** | Sao chép trực tiếp `hust_nihongo.db` khi tiến trình đang ghi ở chế độ WAL | Dùng lệnh SQLite `VACUUM INTO './backup.db'` hoặc dừng server trước khi sao chép cả 3 tệp `.db`, `-wal`, `-shm`. |
| **Lỗi `403 CSRF_ORIGIN_REJECTED` hoặc bị chặn CORS ở Prod** | Tên miền Frontend chưa được thêm vào `CORS_ALLOWED_ORIGINS` | Thêm chính xác giao thức + miền (vd: `https://your-domain.example`) vào `CORS_ALLOWED_ORIGINS`. |
| **AI Sensei báo lỗi `503 Service Unavailable`** | Chưa cấu hình `GEMINI_API_KEY` hợp lệ trong `.env` | Điền `GEMINI_API_KEY` hợp lệ và khởi động lại server. Các phân hệ khác vẫn hoạt động bình thường. |
| **`npm start` lỗi trên Windows (`NODE_ENV` không hợp lệ)** | Lệnh `start` trong `package.json` dùng cú pháp biến môi trường POSIX | Trên Windows PowerShell chạy: `$env:NODE_ENV="production"; npx tsx server.ts`. |
| **Upload video Admin báo `400 INVALID_MP4_SIGNATURE`** | Tệp không phải định dạng MP4 chuẩn (thiếu byte `ftyp` ở vị trí 4..7) hoặc lớn hơn `55 MB` | Xuất lại tệp định dạng `.mp4` (`video/mp4`) dung lượng <= 55 MB và tải lên bằng tài khoản Admin. |

---

## Giới hạn hiện tại & Lộ trình phát triển

### Giới hạn hiện tại (Đã xác minh)
- **Chưa tích hợp máy chủ gửi email SMTP ngoài:** Mã xác minh email và đặt lại mật khẩu đã được sinh, băm SHA-256 và lưu trong SQLite, nhưng chưa kết nối dịch vụ gửi thư thật (SMTP / Resend / SES).
- **Trạng thái bộ nhớ đơn tiến trình:** Rate Limiter và phòng Đấu trường WebSocket lưu trong bộ nhớ tiến trình, cần Redis khi mở rộng ngang nhiều instance.
- **Tệp cấu hình cũ không còn sử dụng:** `firebase-blueprint.json`, `firestore.rules` và `public/assets/aistudio/*` còn tồn tại từ giai đoạn thử nghiệm ban đầu dù gói `firebase` đã được gỡ bỏ hoàn toàn (tệp chứa key `firebase-applet-config.json` đã được loại trừ khỏi Git qua `.gitignore`).
- **Chưa có Docker, CI/CD & tệp `LICENSE`:** Chưa bao gồm `Dockerfile`, `.github/workflows/` và tệp giấy phép `LICENSE` trong kho mã nguồn.
- **25 video Kaiwa N5 MP4 (~300 MB) không đẩy lên Git:** Thư mục `media/kaiwa-n5/` được loại trừ qua `.gitignore` để giữ kho GitHub gọn nhẹ; triển khai thực tế cần đặt các tệp `kaiwa-01.mp4`..`kaiwa-25.mp4` vào đúng đường dẫn hoặc tải lên qua Admin CMS.

### Lộ trình phát triển (`PLANNED`)
- Tích hợp gửi email thực tế qua SMTP / Resend / AWS SES cho luồng xác minh và đặt lại mật khẩu.
- Bổ sung `Dockerfile`, `docker-compose.yml` và quy trình CI GitHub Actions (`typecheck` + `lint` + `test` + `build` + `npm audit`).
- Dọn sạch các tệp cấu hình thử nghiệm cũ trước khi đóng gói phát hành chính thức.
- Hỗ trợ tùy chọn Redis cho Rate Limit & WebSocket đa máy chủ và bộ chuyển đổi PostgreSQL cho quy mô lớn.

---

## Đóng góp & Quy chuẩn phát triển

1. **Kiểm tra bắt buộc trước khi gửi thay đổi:**
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```
2. **Tiêu chuẩn mã nguồn & bảo mật:**
   - Tuân thủ TypeScript Strict Mode (`strict: true`, không để biến hoặc tham số dư thừa).
   - Không bao giờ lưu Access/Refresh Token trong `localStorage` (được kiểm soát tự động bởi `scripts/lint.mjs`).
   - Sử dụng 100% truy vấn SQL tham số hóa (`?`) và xác thực đầu vào bằng `zod`.
   - Mọi logic chấm điểm, tăng Daily Streak, giao dịch Coin/Thưởng phải xử lý phía máy chủ kèm `idempotency_key`.
   - Bổ sung bài kiểm thử tự động trong `tests/` trên SQLite `:memory:` cho mọi tính năng hoặc bản vá mới.

---

## Phiên bản & Nhật ký thay đổi

- **Phiên bản hiện tại:** `1.0.0` (xác minh trong `package.json` và `/api/v1/health`).
- **Điểm nhấn bản `1.0.0`:**
  - Hoàn thiện giáo trình JLPT N5–N1 (87 Unit, 348 bài học, 5.637 từ vựng, 2.330 Kanji bao gồm Học viện 220 Kanji N5 kèm tranh minh họa, 554 ngữ pháp, 25 video Kaiwa N5).
  - Triển khai đồng bộ hệ sinh thái HUST Nihongo 2.0 & 3.0 (Kana 104×2, Chia thể, Sổ lỗi SM-2, 6 Graded Reader, Language Studio AI/OCR/Voice Call, Tiếng Nhật công sở, Bộ thẻ Anki CSV, Đấu trường 1v1 WebSocket, Tượng thanh & Nghe nhiễu, Sinh tồn tại Nhật, CV `履歴書`, Phiếu A4, Vườn Sakura & Pomodoro).
  - Hoàn tất kiểm toán & vá bảo mật hộp trắng (`SEC-001`–`SEC-018`), đạt `0` CVE trên `npm audit` và `57/57` kiểm thử tự động thành công.

---

## Giấy phép & Ghi nhận nguồn

### Giấy phép (License)

Hiện chưa có tệp `LICENSE` trong kho mã nguồn này (`Not verified`). Khi chưa có văn bản cấp phép riêng từ tác giả, toàn bộ quyền sở hữu và phân phối phần mềm được bảo lưu theo mục Bản quyền bên dưới.

### Ghi nhận nguồn tham khảo

- **Dự án Tatoeba (CC BY 2.0):** Tham khảo một số câu ví dụ song ngữ Nhật – Việt trong dữ liệu học liệu.
- **Dự án KanjiVG:** Tham khảo dữ liệu vector nét viết Kanji mở cho tính năng hoạt ảnh thứ tự nét.
- **Cấu trúc *Minna no Nihongo Shokyu I Kanji I*:** Tham khảo khung sư phạm để hệ thống hóa 220 Kanji N5 theo 20 Unit, 35 nét cơ bản và 4 chặng ôn tập.

---

## 👨‍💻 Tác giả & Liên hệ (Author & Contact)

**Võ Xuân Cường**  
*Project Developer & Maintainer (Nhà phát triển & Duy trì Dự án)*

Mọi thắc mắc về dự án, trao đổi kỹ thuật, cơ hội hợp tác, góp ý hoặc yêu cầu hỗ trợ, vui lòng liên hệ trực tiếp với tác giả qua các kênh bên dưới.

| Kênh liên hệ | Thông tin |
| --- | --- |
| **Facebook** | [facebook.com/cuonghk1108](https://facebook.com/cuonghk1108) |
| **Gmail** | [cuonghk1108@gmail.com](mailto:cuonghk1108@gmail.com) |
| **Số điện thoại** | [0987995282](tel:0987995282) |

<p>
  <a href="https://facebook.com/cuonghk1108"><img src="https://img.shields.io/badge/Facebook-cuonghk1108-1877F2?style=for-the-badge&logo=facebook&logoColor=white" alt="Facebook Võ Xuân Cường" /></a>
  <a href="mailto:cuonghk1108@gmail.com"><img src="https://img.shields.io/badge/Gmail-cuonghk1108%40gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white" alt="Email Võ Xuân Cường" /></a>
  <a href="tel:0987995282"><img src="https://img.shields.io/badge/Điện_thoại-0987995282-16A34A?style=for-the-badge" alt="Số điện thoại Võ Xuân Cường" /></a>
</p>

---

## Bản quyền

Phát triển và duy trì bởi **Võ Xuân Cường** *(Developed and maintained by Võ Xuân Cường)*.  
Mọi câu hỏi, hỗ trợ kỹ thuật, hợp tác hoặc trao đổi liên quan đến dự án, vui lòng liên hệ tác giả qua thông tin ở trên.

Copyright © 2026 Võ Xuân Cường. All rights reserved.
