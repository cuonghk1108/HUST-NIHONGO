# Hướng Dẫn Sử Dụng Chi Tiết — HUST Nihongo

Tài liệu này hướng dẫn từng bước cho **Khách (Guest)**, **Học viên (`user`)** và **Quản trị viên (`admin`)** sử dụng toàn bộ 37 tuyến đường chức năng đã triển khai trong `src/App.tsx`.

---

## 1. Tổng quan 3 Mức Truy cập

| Vai trò | Cách truy cập | Quyền hạn chính | Giới hạn |
| --- | --- | --- | --- |
| **Khách (Guest)** | Nhấn **Chế độ Khách** tại `/` hoặc `/login` | Xem giáo trình N5–N1, bảng Kana, lộ trình 220 Kanji N5, Graded Reader, luyện chia thể, trọng âm, từ đếm, từ tượng thanh/thành ngữ/nghe nhiễu, xuất bộ thẻ công khai. | Không lưu Daily Streak, SRS, lịch sử game/thi thử, nhật ký, CV `履歴書`, vật phẩm Sakura trên máy chủ và không vào được `/admin` (`401`). Có thể gộp tiến độ Khách khi đăng ký tài khoản (`POST /api/v1/auth/guest-merge`). |
| **Học viên (`user`)** | Đăng ký tại `/register` hoặc đăng nhập `/login` | Toàn quyền học tập trên tất cả tuyến đường: bài học xác thực, Daily Streak & Mốc thưởng, SRS SM-2 & Sổ lỗi, 18 Game, 10 Đề thi thử, AI Sensei/Luyện nói/Voice Call, Studio/Công sở/Bộ thẻ/Arena V2, Kana/Sinh tồn/CV/Vườn Sakura/Pomodoro V3, Hồ sơ & Xuất JSON. | Không được sửa bộ thẻ mẫu hệ thống (`user_id IS NULL`) hoặc bộ riêng tư người khác (`403`); không truy cập được `/admin` hay `/api/v1/admin/*` (`403`). |
| **Quản trị viên (`admin`)** | Đăng nhập bằng tài khoản có `users.role = 'admin'` | Toàn bộ quyền Học viên + trang quản trị `/admin`: Thống kê DAU/MAU, quản lý tài khoản, chỉnh 9 mốc thưởng, CRUD học liệu CMS, Lớp học & Giao bài tập, Upload Video Kaiwa MP4 và xem Audit Log. | Cấm tự xóa tài khoản Admin của chính mình; các thao tác quản trị quan trọng bắt buộc nhập lý do (`reason`) để lưu `admin_audit_logs`. |

---

## 2. Hướng dẫn Dành cho Học viên (`user`)

### 2.1. Đăng ký, Onboarding & Bảo mật Tài khoản (`/register`, `/login`, `/onboarding`, `/profile`)

1. Truy cập `/register`, nhập Họ tên (`2–80` ký tự), Tên hiển thị (`2–50` ký tự), Email, Mật khẩu (tối thiểu `8` ký tự gồm cả chữ cái và chữ số), xác nhận mật khẩu và đồng ý Điều khoản.
2. Hoàn thành `/onboarding` để thiết lập trình độ hiện tại (`N5`–`N1`), mục tiêu, thời lượng học mỗi ngày (`5–240` phút) và múi giờ chuẩn IANA (mặc định `Asia/Ho_Chi_Minh`).
3. Tại `/profile`, bạn có thể xem danh sách thiết bị đang đăng nhập, đăng xuất từ xa, đổi mật khẩu/email, đổi múi giờ (giới hạn 1 lần mỗi 24 giờ), xuất toàn bộ dữ liệu cá nhân dạng JSON, cài đặt giờ nhắc học/giờ yên lặng hoặc bật chế độ giảm chuyển động.

### 2.2. Học Giáo trình JLPT N5–N1 & Giữ Daily Streak (`/courses`, `/lessons/:lessonId`, `/streak`)

1. Mở `/courses` (hoặc `/courses/N5` .. `/courses/N1`) để chọn một trong **87 Unit / 348 bài học**.
2. Vào chi tiết bài học (`/lessons/:lessonId`), học từ vựng, ngữ pháp, Kanji, hội thoại/video Kaiwa rồi làm bài kiểm tra cuối bài.
3. Khi nộp bài, máy chủ tự chấm điểm và yêu cầu đạt **tối thiểu 60%** (`min_pass_score`) để ghi nhận hoàn thành, cộng XP/Coin và tính **Daily Streak** cho ngày hôm nay.
4. Vào `/streak`, `/rewards` và `/achievements` để xem Lịch Heatmap tháng, nhận thưởng **9 cột mốc Streak** (`1` → `365` ngày), theo dõi **12 huy hiệu thành tựu** hoặc kích hoạt/đổi Coin lấy **Streak Freeze** để bảo vệ ngày bỏ lỡ hôm qua.

### 2.3. Bảng chữ cái Kana, 220 Kanji N5, Từ vựng & Ngữ pháp (`/kana`, `/kanji`, `/vocabulary`, `/grammar`, `/review`)

- **Học viện Kana (`/kana`):** Học đủ 104 Hiragana + 104 Katakana với mẹo nhớ tiếng Việt, cảnh báo cặp dễ nhầm (`シ/ツ`, `ソ/ン`, `ぬ/め`, `る/ろ`), bảng viết tay, âm thanh chuẩn/chậm và Quiz 2 chiều.
- **Học viện Kanji (`/kanji`):** Chuyển đổi linh hoạt giữa **Lộ trình 220 Kanji N5 theo giáo trình** (20 Unit, 35 nét cơ bản, 4 ôn Ninja, 7 vị trí bộ thủ, 6 tranh minh họa) và kho đầy đủ **2.330 Kanji N5–N1** tích hợp hoạt ảnh thứ tự nét KanjiVG.
- **Từ vựng & Ôn tập SRS (`/vocabulary`, `/review`):** Tra cứu 5.637 từ vựng, đánh dấu yêu thích, thêm ghi chú cá nhân và ôn thẻ đến hạn bằng thuật toán **SM-2**.
- **Ngữ pháp (`/grammar`):** Lọc 554 mẫu ngữ pháp theo cấp độ `N5`–`N1`, xem cấu trúc, sắc thái sử dụng, lỗi thường gặp và bài tập ứng dụng.

### 2.4. Video Kaiwa, Luyện nói AI, AI Sensei & Thi thử JLPT (`/skills`, `/ai-tutor`, `/jlpt/mock-tests`)

- **4 Kỹ năng & Video Kaiwa (`/skills`, `/courses/N5`):** Xem 25 video Kaiwa N5 MP4 có phụ đề Nhật – Furigana – Việt đồng bộ từng câu, bật vòng lặp A–B để luyện nhại Shadowing và bấm chấm phát âm ngay trên câu đang phát; luyện thêm 45 kịch bản Roleplay và 40 bài 4 kỹ năng.
- **AI Sensei (`/ai-tutor`):** Chọn trình độ (`N5`–`N1`) và 1 trong 6 chế độ giải thích (`short`, `detailed`, `breakdown`, `compare`, `examples`, `practice`). *(Yêu cầu máy chủ có `GEMINI_API_KEY`; nếu chưa cấu hình hệ thống sẽ hiển thị hướng dẫn rõ ràng.)*
- **Phòng thi thử JLPT (`/jlpt/mock-tests`):** Làm 1 trong **10 bộ đề thi thử** (2 bộ/cấp độ N5–N1) có chấm điểm từng phần phía máy chủ, cảnh báo điểm liệt (`< 19/60`) và biểu đồ Radar kỹ năng.

### 2.5. 18 Trò chơi & Đấu trường 1v1 Thời gian thực (`/games`, `/arena`)

- **Trung tâm 18 Trò chơi (`/games`):** Chơi 18 chế độ đa dạng (từ vựng, tốc độ, trí nhớ, nghe, Kanji, ngữ pháp, thử thách). Từ làm sai tự động chuyển vào hàng đợi SRS; trò chơi cộng XP/Coin nhưng không tăng ảo Daily Streak.
- **Đấu trường 1v1 & Study Clans (`/arena`):** Tạo hoặc tham gia phòng thi đấu thời gian thực qua WebSocket (`/ws/arena`) bằng mã phòng 6 ký tự, leo Bảng xếp hạng Tuần và tham gia Hội nhóm giữ Streak bằng mã mời.

### 2.6. Bộ công cụ Chuyên sâu 2.0 & Thực chiến 3.0 (`/drills`, `/reader`, `/placement`, `/studio`, `/career`, `/decks`, `/expressions`, `/japan-life`, `/garden`)

- **Luyện chia thể & Sổ lỗi (`/drills`):** Luyện chia động từ/tính từ nhóm I/II/III, tra từ đếm/từ dễ nhầm và ôn tập Sổ lỗi SM-2 hợp nhất.
- **Đọc hiểu Phân cấp (`/reader`):** Đọc 6 truyện ngắn N5–N1 bật/tắt Furigana, bấm tra từ 1 chạm và lưu thẳng vào SRS.
- **Đánh giá Đầu vào & Đếm ngược JLPT (`/placement`):** Làm bài xếp trình độ thích ứng và đặt ngày thi mục tiêu để tính KPI bài học + thẻ SRS mỗi ngày.
- **Language Studio (`/studio`):** Dùng X-Ray phân tích câu, OCR đọc ảnh chữ Nhật, Nhật ký AI 3 câu mỗi ngày, Podcast thụ động và Gọi thoại rảnh tay Voice Call AI.
- **Tiếng Nhật Công sở (`/career`):** Luyện phỏng vấn xin việc, kiểm tra email doanh nghiệp và chuyển đổi kính ngữ 3 cấp độ.
- **Bộ thẻ Chuyên ngành (`/decks`):** Học 3 bộ thẻ mẫu (IT/BrSE, Cơ khí, Nhà hàng – Y tế), tạo/chia sẻ bộ thẻ cá nhân và nhập/xuất Anki CSV.
- **Tượng thanh, Thành ngữ & Nghe nhiễu (`/expressions`):** Luyện 14 từ tượng thanh, 10 thành ngữ và 4 bối cảnh nghe nhiễu tổng hợp bằng Web Audio API.
- **Sống tại Nhật, CV `履歴書` & Phiếu A4 (`/japan-life`):** Hoàn thành 6 chặng sinh tồn, tạo & in CV `履歴書` A4 tự đổi niên hiệu `昭和/平成/令和`, tạo phiếu tập viết Kanji `原稿用紙` & bảng tóm tắt ngữ pháp A4.
- **Vườn Hoa Anh Đào & Pomodoro (`/garden`):** Trồng cây Sakura gắn với Daily Streak thực, đổi Coin mua 8 vật phẩm trang trí, tập trung với Pomodoro 25/5 hoặc 50/10 kèm âm thanh nền và xuất ảnh thành tích PNG 1200×630.

---

## 3. Hướng dẫn Dành cho Quản trị viên (`admin`) tại `/admin`

1. Đăng nhập bằng tài khoản có `role = 'admin'` và truy cập `/admin`.
2. **Thống kê (Analytics):** Xem DAU/MAU, số lượng học viên hoạt động, phân bố Streak và tổng số học liệu thực tế.
3. **Quản lý Người dùng:** Tìm kiếm, lọc trạng thái và khóa/mở khóa tài khoản (bắt buộc nhập `reason`; khi khóa sẽ lập tức thu hồi mọi phiên đăng nhập của người đó).
4. **Mốc thưởng & Học liệu CMS:** Tùy chỉnh XP/Coin của 9 mốc Streak hoặc thêm/xóa từ vựng, ngữ pháp, Kanji, Unit (mọi thao tác đều ghi vào `admin_audit_logs`).
5. **Lớp học & Tải lên Video Kaiwa:** Tạo lớp học, giao bài tập theo Unit và tải lên video Kaiwa MP4 cho các cấp độ N5–N1 (tối đa `55 MB`, tự kiểm tra MIME `video/mp4` và chữ ký nhị phân `ftyp`).
6. **Nhật ký Streak & Kiểm toán:** Kiểm tra `lesson_completion_events` và `admin_audit_logs` bất biến.
