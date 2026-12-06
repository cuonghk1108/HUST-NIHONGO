# HUST Nihongo — REST API Documentation (`/api/v1`)

> **Base URL**: `/api/v1`  
> **Authentication**: `Authorization: Bearer <accessToken>` (in-memory) + `HttpOnly` cookie `hust_refresh_token` (`path: /api/v1/auth`, `SameSite=Lax`).  
> **Developer**: `Code by: Cuongdev1108`

---

## 1. Health & System
- `GET /api/v1/health` — Kiểm tra trạng thái máy chủ, phiên bản (`1.0.0`), slogan và dòng credit.

## 2. Authentication & Session Management (`/api/v1/auth`)
- `POST /auth/register` — Đăng ký tài khoản mới (validate họ tên, email, mật khẩu mạnh, đồng ý điều khoản), tạo hồ sơ + streak mặc định, đặt `HttpOnly` refresh cookie.
- `POST /auth/login` — Đăng nhập (anti-brute-force lockout sau 6 lần sai), trả về `tokens.accessToken`, `user` và đặt refresh cookie.
- `POST /auth/refresh` — Xoay vòng Refresh Token từ HttpOnly cookie; phát hiện tái sử dụng token cũ sẽ lập tức thu hồi phiên (401).
- `POST /auth/logout` *(Auth)* — Thu hồi phiên hiện tại và xóa refresh cookie.
- `POST /auth/logout-all` *(Auth)* — Thu hồi tất cả phiên đăng nhập trên mọi thiết bị.
- `GET /auth/sessions` *(Auth)* — Liệt kê các thiết bị/phiên đang hoạt động.
- `DELETE /auth/sessions/:id` *(Auth)* — Thu hồi một phiên thiết bị cụ thể.
- `POST /auth/forgot-password` — Gửi yêu cầu đặt lại mật khẩu (không tiết lộ email tồn tại hay không).
- `POST /auth/reset-password` — Xác thực token đặt lại mật khẩu, cập nhật mật khẩu mới và thu hồi toàn bộ phiên cũ.
- `POST /auth/resend-verification` — Gửi lại mã xác minh email 6 chữ số (có cooldown).
- `POST /auth/verify-email` — Kiểm chứng mã xác minh email phía máy chủ (giới hạn tối đa 5 lần nhập sai).
- `POST /auth/guest-merge` *(Auth)* — Gộp từ vựng đã xem/yêu thích ở Guest Mode vào tài khoản mới an toàn (không gộp Streak/XP giả).

## 3. User Account, Profile & Settings (`/api/v1/users`) *(Auth)*
- `GET /users/me` — Lấy thông tin tài khoản, hồ sơ học, thống kê Streak và cài đặt cá nhân (không bao giờ trả `password_hash`).
- `PUT /users/me` — Cập nhật hồ sơ, mục tiêu học, trình độ hiện tại/mục tiêu, thời lượng mục tiêu ngày, múi giờ (áp dụng cooldown 24 giờ khi đổi múi giờ để chống gian lận Streak).
- `PUT /users/me/password` — Đổi mật khẩu (yêu cầu mật khẩu cũ chính xác, thu hồi các phiên khác).
- `PUT /users/me/email` — Đổi email (yêu cầu xác nhận mật khẩu hiện tại).
- `DELETE /users/me` — Xóa tài khoản an toàn (ẩn danh email, thu hồi mọi phiên, yêu cầu xác nhận mật khẩu).
- `GET /users/me/export` — Xuất toàn bộ dữ liệu học tập cá nhân định dạng JSON.
- `GET /users/me/settings` & `PUT /users/me/settings` — Cài đặt nhắc nhở, khung giờ yên tĩnh, `reduceMotion`, `hapticEnabled`, `showRomaji`.
- `GET /users/me/notifications`, `PUT /users/me/notifications/:id/read`, `DELETE /users/me/notifications/:id` — Quản lý thông báo thực từ DB.

## 4. Curriculum, SRS, 4 Skills & Mock Tests (`/api/v1/learning`)
- `GET /learning/levels` *(Optional Auth)* — Danh sách 5 cấp JLPT N5–N1 kèm số Unit/Bài học thực và tiến độ hoàn thành.
- `GET /learning/levels/:levelCode/units` *(Optional Auth)* — Danh sách toàn bộ Unit của cấp độ (N5: 25, N4: 25, N3: 15, N2: 12, N1: 10).
- `GET /learning/units/:unitId/lessons` *(Optional Auth)* — 4 bài học trong Unit (Từ vựng, Ngữ pháp, Kanji, Hội thoại & Nghe).
- `GET /learning/lessons?level=N5` *(Optional Auth)* — Danh sách bài học toàn hệ thống (348 bài).
- `GET /learning/lessons/:lessonId` *(Optional Auth)* — Chi tiết bài học gồm từ vựng, ngữ pháp, Kanji, hội thoại và bộ câu hỏi kiểm tra riêng.
- `POST /learning/lessons/:lessonId/start` *(Auth)* — Khởi tạo `lesson_attempts` phía server.
- `POST /learning/lessons/:lessonId/complete` *(Auth)* — Chấm điểm đáp án trên server, kiểm tra ngưỡng đạt (`min_pass_score >= 60%`), kiểm tra `idempotencyKey`, cập nhật Streak nguyên tử, đưa từ vựng của Unit vào SRS và đồng bộ thành tựu.
- `GET /learning/vocabulary?level=&search=&status=&page=&limit=` *(Optional Auth)* — Tra cứu 5.607 từ vựng có phân trang.
- `GET /learning/srs/queue?level=` *(Auth)* — Hàng đợi ôn tập SM-2 (ưu tiên `relearning` và từ đến hạn).
- `POST /learning/srs/review` *(Auth)* — Cập nhật SM-2 (`rating: 0..5`), cộng XP nhỏ, **không** cộng ảo Daily Streak.
- `POST /learning/vocab/:vocabId/favorite` & `PUT /learning/vocab/:vocabId/note` *(Auth)* — Yêu thích & ghi chú cá nhân.
- `GET /learning/grammar?level=&search=&page=&limit=` & `GET /learning/kanji?level=&search=&page=&limit=` — Kho 537 ngữ pháp & 2.208 Kanji N5–N1 có phân trang + đếm từng cấp độ.
- `GET /learning/kaiwa?level=` — Danh sách 45 kịch bản đối đáp Kaiwa tương tác N5–N1 (kèm các nhánh lựa chọn và giải thích lỗi giao tiếp tiếng Việt).
- `GET /learning/skills?type=&level=` & `POST /learning/skills/:id/complete` — 40 bài luyện 4 kỹ năng N5–N1.
- `GET /learning/mock-tests`, `GET /learning/mock-tests/:testId` *(ẩn `correctIndex`)*, `POST /learning/mock-tests/:testId/submit` *(Auth, chấm điểm server, idempotent)*.
- `GET /learning/search?q=` — Tìm kiếm toàn cục (Unit, Từ vựng, Ngữ pháp, Kanji, Trò chơi).

## 5. Progress & Analytics (`/api/v1/progress`) *(Auth)*
- `GET /progress/overview` — Tổng thời gian học, thời gian hôm nay, bài học hoàn thành, phân bố SRS, tiến độ 5 cấp JLPT.
- `GET /progress/weekly` & `GET /progress/monthly` — Chuỗi số liệu XP, phút học, bài hoàn thành 7 ngày / 30 ngày gần nhất.
- `GET /progress/history?type=&level=&range=` — Lịch sử phiên học đa bộ lọc.

## 6. Daily Streak & Rewards (`/api/v1/streak` & `/api/v1/rewards`)
- `GET /streak` *(Auth)* — Trạng thái Streak hiện tại, kỷ lục, `todayStatus`, `canUseFreezeYesterday`, `nextMilestone`.
- `GET /streak/calendar?year=&month=` *(Auth)* — Dữ liệu Heatmap theo tháng (không lộ ngày tương lai, kèm mốc thưởng & chi tiết từng ngày).
- `GET /streak/milestones`, `GET /streak/rewards`, `POST /streak/rewards/:id/claim` *(Auth)* — 9 cột mốc & nhận thưởng chống nhận trùng.
- `GET /streak/history` *(Auth)* — Lịch sử ngày học & nhật ký hoàn thành bài học hợp lệ.
- `POST /streak/freeze` *(Auth)* — Kích hoạt Streak Freeze bảo vệ ngày bỏ lỡ hôm qua.
- `GET /rewards/milestones`, `POST /rewards/milestones/:id/claim`, `GET /rewards/achievements`, `GET /rewards/history`, `GET /rewards/leaderboard`, `POST /rewards/exchange-freeze` (50 Coin → +1 Streak Freeze).

## 7. 18 Interactive Games (`/api/v1/games`)
- `GET /games` & `GET /games/:id` — Danh sách 18 chế độ trò chơi (tất cả `counts_for_streak = 0`).
- `POST /games/:id/start` *(Auth)* — Sinh câu hỏi theo đúng chế độ & cấp độ N5–N1, lưu đáp án phía server (không trả `expectedAnswer` về client).
- `POST /games/:id/answer` *(Auth)* — Chấm từng câu trên server, chống gửi trùng `(session_id, question_id)`.
- `POST /games/:id/complete` *(Auth)* — Tổng kết điểm/chính xác/XP/Coin hoàn toàn từ `game_answers`, idempotent, tự động đẩy từ sai vào SRS `relearning`.
- `GET /games/user/history` *(Auth)* — Lịch sử phiên trò chơi.

## 8. Admin CMS (`/api/v1/admin`) *(Auth + `role === 'admin'`)*
- `GET /admin/analytics` — Thống kê thực DAU, MAU, Streak retention, kho nội dung, lịch sử nhận mốc.
- `GET /admin/users` & `POST /admin/users/:userId/status` — Danh sách người dùng (ẩn `password_hash`) và khóa/mở khóa kèm lý do bắt buộc → `admin_audit_logs`.
- `GET /admin/milestones` & `PUT /admin/milestones/:id` — Cấu hình XP/Coin/bật-tắt cho 9 cột mốc kèm lý do bắt buộc.
- `POST /admin/content/:type` & `DELETE /admin/content/:type/:id` — Thêm/xóa `vocabulary | grammar | kanji | unit` kèm lý do bắt buộc.
- `GET /admin/streak-logs` & `GET /admin/audit-logs` — Nhật ký sự kiện Streak & Nhật ký Kiểm toán bất biến.

## 9. AI Sensei & AI Luyện Nói Tiếng Nhật
- `POST /api/v1/ai/tutor` — Trợ lý AI học tiếng Nhật (yêu cầu `GEMINI_API_KEY` phía server; trả về 503 rõ ràng nếu chưa cấu hình).
- `POST /api/v1/ai/speaking-evaluate` *(Optional Auth)* — Chấm khớp phát âm tiếng Nhật thực tế (chuẩn hóa Kanji→Hiragana qua từ điển 5.607 từ, so khớp quy hoạch động Levenshtein, phát hiện chính xác lỗi **trợ từ は/が/を/に/で/へ/と**, **âm ngắt っ**, **trường âm 長音**, **đuôi lịch sự です・ます**, từ thiếu/sai; tự động kết hợp nhận xét nâng cao từ Gemini nếu có `GEMINI_API_KEY`).
- `POST /api/v1/ai/speaking-roleplay` *(Optional Auth)* — Đánh giá câu nói phản hồi trong 45 kịch bản Kaiwa N5–N1, phát hiện lỗi ngữ cảnh/sắc thái giao tiếp, gợi ý câu chuẩn bản xứ và trả về lượt đối thoại tiếp theo của AI partner.
