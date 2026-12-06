# Tài Liệu API Đầy Đủ — HUST Nihongo

Tài liệu này liệt kê đầy đủ toàn bộ **146 HTTP endpoints** trên **11 Express Routers** + **6 endpoint trực tiếp** trong `server/app.ts`, cùng giao thức **WebSocket (`/ws/arena`)**, đã được đối chiếu tự động 100% với mã nguồn `server/routes/*.ts`, `server/app.ts` và `server/services/arenaWsServer.ts`.

---

## 1. Quy ước Chung, Xác thực & Định dạng Lỗi

- **Đường dẫn gốc (cùng miền mặc định):** `/api/v1` (có thể cấu hình riêng trên Frontend qua `VITE_API_URL`).
- **Mức xác thực:**
  - `Công khai`: Không yêu cầu đăng nhập.
  - `Tùy chọn`: Dùng `optionalAuthMiddleware`; trả thêm dữ liệu tiến độ cá nhân nếu gửi kèm header `Authorization: Bearer <accessToken>` hợp lệ.
  - `Học viên`: Bắt buộc `authMiddleware` (JWT HS256 có `iss: hust-nihongo`, `aud: hust-nihongo-web`, phiên chưa thu hồi/chưa hết hạn trong `user_sessions` và `users.status = 'active'`).
  - `Admin`: Bắt buộc `authMiddleware` + `adminOnly` (`users.role === 'admin'`).
- **Giới hạn tốc độ toàn cục:** `300 yêu cầu / 60 giây` theo `userId` hoặc IP trên `/api/v1/*` (trả header `X-RateLimit-Limit`, `X-RateLimit-Remaining`, và `Retry-After` khi trả `429`).
- **Giới hạn dung lượng JSON:** Mặc định `512 KB`; `8 MB` cho `/api/v1/v2/tools/ocr-extract`; `55 MB` cho `/api/v1/v2/admin/videos/upload` (chỉ phân tích thân 55 MB nếu có `Authorization: Bearer`, đồng thời kiểm tra `authMiddleware` + `adminOnly` trước khi xử lý).

### Định dạng Phản hồi Lỗi Chuẩn (`server/middleware/errorHandler.ts`)

```json
{
  "success": false,
  "message": "Dữ liệu đầu vào không hợp lệ.",
  "code": "VALIDATION_ERROR",
  "details": {
    "email": ["Định dạng email không hợp lệ."]
  }
}
```

| Mã HTTP | Mã lỗi (`code`) | Khi nào xảy ra |
| --- | --- | --- |
| `400` | `VALIDATION_ERROR`, `INVALID_JSON`, `INVALID_MP4_SIGNATURE`, `CLIENT_ERROR` | Dữ liệu không đạt schema Zod, chuỗi JSON sai cú pháp, chữ ký tệp MP4 không hợp lệ hoặc tham số nghiệp vụ sai. |
| `401` | `UNAUTHORIZED`, `SESSION_INVALID`, `TOKEN_EXPIRED` | Thiếu/hết hạn Bearer token, phiên đã bị thu hồi/xóa hoặc sai thông tin đăng nhập. |
| `403` | `FORBIDDEN`, `CSRF_ORIGIN_REJECTED` | Không đủ quyền RBAC (`adminOnly`), vi phạm quyền sở hữu BOLA, tài khoản bị khóa hoặc `Origin`/`Referer` không nằm trong danh sách trắng. |
| `404` | `NOT_FOUND` | Endpoint `/api/*` không tồn tại hoặc tài nguyên/tệp video không tìm thấy. |
| `409` | `CONFLICT` | Email trùng lặp, vi phạm ràng buộc `UNIQUE` hoặc mốc thưởng/vật phẩm đã nhận trước đó. |
| `413` | `PAYLOAD_TOO_LARGE` | Dung lượng thân yêu cầu vượt giới hạn cho phép của endpoint. |
| `416` | *(thân rỗng + `Content-Range`)* | Dải byte yêu cầu khi phát video không hợp lệ. |
| `429` | `RATE_LIMITED` | Vượt ngưỡng tốc độ cho phép (kèm header `Retry-After`). |
| `500` | `SERVER_ERROR` | Lỗi máy chủ nội bộ đã làm sạch (không làm lộ stack trace hay câu SQL thô). |
| `502` / `503` | *(JSON chứa `error`)* | Lỗi kết nối Gemini API hoặc chưa cấu hình `GEMINI_API_KEY`. |

---

## 2. Kiểm tra Sức khỏe & AI Trực tiếp (`server/app.ts` — 6 Endpoints)

| Phương thức | Đường dẫn | Xác thực | Giới hạn tốc độ | Mô tả |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Công khai | Không | Kiểm tra trạng thái sống của máy chủ, phiên bản và thời gian ISO. |
| `GET` | `/api/v1/health` | Công khai | Toàn cục | Đường dẫn kiểm tra sức khỏe có đánh phiên bản. |
| `POST` | `/api/v1/ai/tutor` | Công khai | `20 / 1p` | Gia sư AI Sensei (`question`, `level: N5..N1`, `mode: short\|detailed\|breakdown\|compare\|examples\|practice`, `lessonContext?`). Cần `GEMINI_API_KEY` (trả `503` nếu chưa đặt). |
| `POST` | `/api/ai/tutor` | Công khai | `20 / 1p` | Đường dẫn tương thích của `/api/v1/ai/tutor`. |
| `POST` | `/api/v1/ai/speaking-evaluate` | Tùy chọn | `60 / 1p` | Đánh giá câu nói tiếng Nhật (`targetJp`, `targetReading?`, `spokenText`, `level`, `context?`) phát hiện lỗi trợ từ, trường âm, âm ngắt `っ`, thể lịch sự. |
| `POST` | `/api/v1/ai/speaking-roleplay` | Tùy chọn | `60 / 1p` | Đánh giá lượt đối đáp Kaiwa Roleplay (`scenarioId`, `turnIndex`, `spokenText`) và trả về câu sửa tự nhiên + lời đáp tiếp theo. |

---

## 3. Xác thực & Quản lý Phiên (`/api/v1/auth` — 15 Endpoints)

Nguồn: `server/routes/authRoutes.ts` (`authRateLimit = 25 / 15p`, `refreshRateLimit = 60 / 15p`).

| Phương thức | Đường dẫn | Xác thực | Bảo vệ / Ghi chú | Mô tả |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Công khai | `authRateLimit`, Zod | Đăng ký tài khoản (mật khẩu >= 8 ký tự gồm chữ & số, `agreeTerms: true`); luôn gán `role='user'`; thiết lập cookie refresh `HttpOnly`. |
| `POST` | `/api/v1/auth/login` | Công khai | `authRateLimit`, chống vét cạn | Đăng nhập; trả `401` đồng nhất cho cả email không tồn tại lẫn sai mật khẩu. |
| `POST` | `/api/v1/auth/refresh` | Cookie/Body | `verifySameOriginMiddleware`, `refreshRateLimit` | Xoay vòng refresh token; thu hồi toàn bộ phiên nếu phát hiện dùng lại token cũ. |
| `POST` | `/api/v1/auth/logout` | Học viên | Thu hồi phiên hiện tại | Đăng xuất phiên hiện tại và xóa cookie `hust_refresh_token`. |
| `POST` | `/api/v1/auth/logout-all` | Học viên | Thu hồi toàn bộ phiên | Đăng xuất tất cả thiết bị đang hoạt động. |
| `POST` | `/api/v1/auth/forgot-password` | Công khai | `authRateLimit`, không lộ email | Sinh mã đặt lại mật khẩu băm SHA-256 (trả `200` đồng nhất). |
| `POST` | `/api/v1/auth/reset-password` | Công khai | `authRateLimit` | Xác thực token đặt lại, cập nhật mật khẩu mới và thu hồi toàn bộ phiên cũ. |
| `POST` | `/api/v1/auth/verify-email` | Công khai | `authRateLimit`, tối đa 5 lần sai | Xác minh mã kích hoạt email (`email`, `code`). |
| `POST` | `/api/v1/auth/resend-verification` | Công khai | `authRateLimit`, không lộ email | Gửi lại mã xác minh với phản hồi `200` đồng nhất. |
| `GET` | `/api/v1/auth/sessions` | Học viên | Chính chủ | Liệt kê danh sách thiết bị đang đăng nhập (`device_info`, `ip_address`, `last_active_at`, `isCurrent`). |
| `DELETE` | `/api/v1/auth/sessions/:id` | Học viên | Chính chủ | Thu hồi từ xa một phiên thiết bị cụ thể. |
| `POST` | `/api/v1/auth/guest-merge` | Học viên | Chính chủ | Gộp tiến độ học từ Chế độ Khách vào tài khoản chính. |
| `GET` | `/api/v1/auth/me` | Học viên | Đường dẫn tương thích | Lấy thông tin tóm tắt tài khoản hiện tại. |
| `PUT` | `/api/v1/auth/me` | Học viên | Đường dẫn tương thích | Cập nhật hồ sơ (kiểm tra scheme `avatarUrl`, giới hạn đổi múi giờ 24h). |
| `PUT` | `/api/v1/auth/me/password` | Học viên | Đường dẫn tương thích | Đổi mật khẩu và thu hồi các phiên thiết bị khác. |

### Ví dụ Request / Response Đăng ký

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "fullName": "Nguyễn Văn A",
  "displayName": "MinhN5",
  "email": "learner@example.com",
  "password": "ExamplePass123",
  "confirmPassword": "ExamplePass123",
  "agreeTerms": true,
  "targetLevel": "N3",
  "timezone": "Asia/Ho_Chi_Minh"
}
```

```json
{
  "success": true,
  "user": {
    "id": "usr-...",
    "email": "learner@example.com",
    "display_name": "MinhN5",
    "role": "user",
    "current_level": "N5",
    "target_level": "N3"
  },
  "tokens": {
    "accessToken": "<JWT HS256 (2h)>",
    "refreshToken": "<JWT HS256 (30d)>"
  }
}
```

---

## 4. Hồ sơ Cá nhân, Cài đặt & Thông báo (`/api/v1/users` — 11 Endpoints)

Nguồn: `server/routes/userRoutes.ts` (toàn bộ yêu cầu `authMiddleware` và giới hạn theo `req.user.id`).

| Phương thức | Đường dẫn | Xác thực | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/users/me` | Học viên | Lấy hồ sơ cá nhân kèm cấu hình cài đặt. |
| `PUT` | `/api/v1/users/me` | Học viên | Cập nhật hồ sơ; kiểm tra `avatarUrl` (`http:`, `https:`, `/...`); giới hạn đổi múi giờ 24h/lần. |
| `PUT` | `/api/v1/users/me/password` | Học viên | Đổi mật khẩu sau khi xác nhận `oldPassword` và thu hồi các phiên khác. |
| `PUT` | `/api/v1/users/me/email` | Học viên | Đổi địa chỉ email sau khi xác nhận mật khẩu hiện tại. |
| `DELETE` | `/api/v1/users/me` | Học viên | Xóa tài khoản có xác nhận mật khẩu (cấm tự xóa tài khoản `admin`) và xóa cookie. |
| `GET` | `/api/v1/users/me/export` | Học viên | Xuất toàn bộ dữ liệu học tập cá nhân sang JSON. |
| `GET` | `/api/v1/users/me/settings` | Học viên | Lấy cài đặt nhắc học, giờ yên lặng, giảm chuyển động, rung và hiển thị Romaji. |
| `PUT` | `/api/v1/users/me/settings` | Học viên | Cập nhật cài đặt cá nhân (xác thực định dạng giờ `HH:MM`). |
| `GET` | `/api/v1/users/me/notifications` | Học viên | Danh sách thông báo cá nhân. |
| `PUT` | `/api/v1/users/me/notifications/:id/read` | Học viên | Đánh dấu thông báo đã đọc. |
| `DELETE` | `/api/v1/users/me/notifications/:id` | Học viên | Xóa thông báo. |

---

## 5. Giáo trình N5–N1, SRS, Kanji, Kỹ năng & Thi thử (`/api/v1/learning` — 23 Endpoints)

Nguồn: `server/routes/learningRoutes.ts`.

| Phương thức | Đường dẫn | Xác thực | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/learning/levels` | Tùy chọn | Danh sách 5 cấp độ JLPT (`N5`–`N1`) kèm tiến độ hoàn thành nếu đã đăng nhập. |
| `GET` | `/api/v1/learning/levels/:levelCode/units` | Tùy chọn | Danh sách Unit theo cấp độ (`N5: 25`, `N4: 25`, `N3: 15`, `N2: 12`, `N1: 10`). |
| `GET` | `/api/v1/learning/units/:unitId/lessons` | Tùy chọn | Lấy 4 bài học, hội thoại và học liệu của một Unit. |
| `GET` | `/api/v1/learning/lessons` | Tùy chọn | Danh sách bài học lọc theo `level` / `unitId`. |
| `GET` | `/api/v1/learning/lessons/:lessonId` | Tùy chọn | Chi tiết bài học và bộ câu hỏi trắc nghiệm (đã loại bỏ đáp án đúng). |
| `POST` | `/api/v1/learning/lessons/:lessonId/start` | Học viên | Khởi tạo phiên học `lesson_attempts` phía máy chủ (`attemptId`). |
| `POST` | `/api/v1/learning/lessons/:lessonId/complete` | Học viên | Chấm điểm câu trả lời phía máy chủ theo `idempotencyKey`; đạt `>= min_pass_score` mới tăng Daily Streak, XP, Coin và mở khóa Mốc thưởng. |
| `GET` | `/api/v1/learning/vocabulary` | Tùy chọn | Tra cứu & phân trang 5.637 từ vựng (`level`, `unitId`, `search`, `favoriteOnly`, `limit`, `offset`). |
| `GET` | `/api/v1/learning/srs/queue` | Học viên | Hàng đợi ôn tập từ vựng đến hạn theo thuật toán SM-2. |
| `POST` | `/api/v1/learning/srs/review` | Học viên | Chấm mức độ nhớ SM-2 (`vocabularyId`, `quality: 0..5`) và cập nhật ngày ôn tiếp theo. |
| `POST` | `/api/v1/learning/vocab/:vocabId/favorite` | Học viên | Bật/tắt đánh dấu sao yêu thích cho từ vựng. |
| `PUT` | `/api/v1/learning/vocab/:vocabId/note` | Học viên | Lưu ghi chú cá nhân cho một từ vựng. |
| `GET` | `/api/v1/learning/grammar` | Tùy chọn | Danh sách & tìm kiếm 554 mẫu ngữ pháp N5–N1. |
| `GET` | `/api/v1/learning/kanji` | Tùy chọn | Danh sách & tìm kiếm 2.330 chữ Kanji N5–N1. |
| `GET` | `/api/v1/learning/kanji/n5-roadmap` | Tùy chọn | Trả dữ liệu Học viện 220 Kanji N5 (20 Unit, 35 nét cơ bản, 4 bài Ninja, 7 vị trí bộ thủ, tranh minh họa). |
| `GET` | `/api/v1/learning/kaiwa` | Tùy chọn | Danh sách 45 kịch bản hội thoại Roleplay N5–N1. |
| `GET` | `/api/v1/learning/kaiwa-videos` | Tùy chọn | Danh sách 25 video Kaiwa N5 + video Admin tải lên kèm dữ liệu phụ đề gắn mốc thời gian. |
| `GET` | `/api/v1/learning/skills` | Tùy chọn | Danh sách 40 bài luyện 4 kỹ năng (`listening`, `reading`, `writing`, `speaking`). |
| `POST` | `/api/v1/learning/skills/:exerciseId/complete` | Học viên | Ghi nhận hoàn thành bài luyện kỹ năng (chống gửi trùng). |
| `GET` | `/api/v1/learning/mock-tests` | Tùy chọn | Danh sách 10 đề thi thử JLPT (2 bộ/cấp độ) kèm lịch sử thi. |
| `GET` | `/api/v1/learning/mock-tests/:testId` | Tùy chọn | Tải câu hỏi đề thi thử (ẩn hoàn toàn `correctIndex`). |
| `POST` | `/api/v1/learning/mock-tests/:testId/submit` | Học viên | Chấm điểm từng phần phía server, cảnh báo điểm liệt (`< 19/60`) và khóa idempotency. |
| `GET` | `/api/v1/learning/search` | Tùy chọn | Tìm kiếm hợp nhất trên toàn bộ từ vựng, Kanji và ngữ pháp (`?q=...`). |

---

## 6. Tiến độ, Daily Streak, Phần thưởng & 18 Trò chơi (23 Endpoints)

### 6.1. Thống kê Tiến độ (`/api/v1/progress` — 4 Endpoints, bắt buộc `authMiddleware`)

| Phương thức | Đường dẫn | Xác thực | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/progress/overview` | Học viên | Tổng quan XP, Coin, bài đã học, từ thành thạo, tiến độ cấp độ và Streak. |
| `GET` | `/api/v1/progress/weekly` | Học viên | Chuỗi dữ liệu học tập 7 ngày gần nhất. |
| `GET` | `/api/v1/progress/monthly` | Học viên | Chuỗi dữ liệu học tập 30 ngày gần nhất. |
| `GET` | `/api/v1/progress/history` | Học viên | Lịch sử phiên học (`study_sessions`) lọc theo `type`, `level`, `range`. |

### 6.2. Daily Streak (`/api/v1/streak` — 7 Endpoints, bắt buộc `authMiddleware`)

| Phương thức | Đường dẫn | Xác thực | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/streak` | Học viên | Streak hiện tại, dài nhất, tổng ngày học, số Freeze còn lại và ngày địa phương. |
| `GET` | `/api/v1/streak/calendar` | Học viên | Lịch Heatmap theo tháng (`?year=&month=`) hiển thị số bài, phút học, XP, từ, game và ngày Freeze (không lộ ngày tương lai). |
| `GET` | `/api/v1/streak/milestones` | Học viên | Trạng thái 9 cột mốc Streak (1..365 ngày). |
| `GET` | `/api/v1/streak/rewards` | Học viên | Danh sách mốc thưởng kèm lịch sử giao dịch XP/Coin. |
| `POST` | `/api/v1/streak/rewards/:id/claim` | Học viên | Nhận thưởng cột mốc đã mở khóa (nguyên tử 1 lần duy nhất). |
| `GET` | `/api/v1/streak/history` | Học viên | Nhật ký chi tiết các ngày học Streak. |
| `POST` | `/api/v1/streak/freeze` | Học viên | Kích hoạt Streak Freeze bảo vệ ngày bỏ lỡ hôm qua (chặn mọi hành vi lạm dụng). |

### 6.3. Phần thưởng & Bảng xếp hạng (`/api/v1/rewards` — 6 Endpoints)

| Phương thức | Đường dẫn | Xác thực | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/rewards/leaderboard` | Tùy chọn | Bảng xếp hạng học viên theo XP và Streak. |
| `GET` | `/api/v1/rewards/milestones` | Học viên | Danh sách 9 mốc thưởng Streak. |
| `POST` | `/api/v1/rewards/milestones/:id/claim` | Học viên | Nhận thưởng mốc Streak nguyên tử. |
| `GET` | `/api/v1/rewards/achievements` | Học viên | Danh sách 12 huy hiệu thành tựu và tiến độ mở khóa. |
| `GET` | `/api/v1/rewards/history` | Học viên | Sổ cái `reward_transactions`. |
| `POST` | `/api/v1/rewards/exchange-freeze` | Học viên | Đổi Coin lấy thêm Streak Freeze trong giao dịch nguyên tử. |

### 6.4. 18 Trò chơi Tương tác (`/api/v1/games` — 6 Endpoints)

| Phương thức | Đường dẫn | Xác thực | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/games` | Tùy chọn | Danh sách 18 chế độ trò chơi chính thức. |
| `GET` | `/api/v1/games/user/history` | Học viên | Lịch sử các ván chơi đã hoàn thành. |
| `GET` | `/api/v1/games/:id` | Tùy chọn | Thông tin chi tiết và luật chơi của 1 trò chơi. |
| `POST` | `/api/v1/games/:id/start` | Học viên | Khởi tạo ván chơi trên server (`sessionId`) và trả câu hỏi đã ẩn đáp án. |
| `POST` | `/api/v1/games/:id/answer` | Học viên | Chấm từng câu trả lời ngay trên máy chủ (`sessionId`, `questionId`, `answer`). |
| `POST` | `/api/v1/games/:id/complete` | Học viên | Chốt ván chơi, tính điểm/XP/Coin trên server, đẩy từ sai vào SRS, khóa idempotency; không tăng Daily Streak. |

---

## 7. Hệ sinh thái HUST Nihongo 2.0 (`/api/v1/v2` — 44 Endpoints)

Nguồn: `server/routes/v2Routes.ts`. Rate limit riêng: `drillRateLimit` (`120/1p`), `aiV2RateLimit` (`25/1p`), `ocrRateLimit` (`15/5p`), `arenaCompleteRateLimit` (`15/15p`).

| Nhóm | Phương thức | Đường dẫn | Xác thực | Ghi chú & Chức năng |
| --- | --- | --- | --- | --- |
| **Ngôn ngữ & Chia thể** | `GET` | `/api/v1/v2/tools/pitch` | Công khai | Tra đường trọng âm Cao–Thấp (`?word=`). |
| | `GET` | `/api/v1/v2/tools/kanji-strokes/:char` | Công khai | Nét vector KanjiVG (chỉ chấp nhận ký tự Unicode Nhật, có cache). |
| | `GET` | `/api/v1/v2/tools/conjugation-drill` | Công khai | Sinh bài tập chia thể nhóm I/II/III (`?form=&level=&count=`). |
| | `POST` | `/api/v1/v2/tools/conjugation-check` | Tùy chọn | `drillRateLimit`; chấm chia thể và tự ghi lỗi vào Sổ lỗi SM-2 nếu đã đăng nhập. |
| | `GET` | `/api/v1/v2/tools/counters` | Công khai | Bảng tra cứu từ đếm tiếng Nhật. |
| | `GET` | `/api/v1/v2/tools/confusables` | Công khai | Danh mục các cặp từ/cấu trúc dễ nhầm lẫn. |
| **Sổ lỗi Thông minh SM-2** | `GET` | `/api/v1/v2/tools/mistakes` | Học viên | Danh sách lỗi sai hợp nhất (`vocab`, `kanji`, `grammar`, `speaking`, `conjugation`, `exam`). |
| | `POST` | `/api/v1/v2/tools/mistakes` | Học viên | Thêm lỗi cần ôn vào hàng đợi SM-2. |
| | `POST` | `/api/v1/v2/tools/mistakes/:id/review` | Học viên | Đánh giá kết quả ôn lỗi theo thuật toán SM-2. |
| **Đọc hiểu Phân cấp** | `GET` | `/api/v1/v2/tools/readers` | Công khai | 6 truyện ngắn Graded Reader (N5–N1) hỗ trợ tra từ 1 chạm. |
| | `POST` | `/api/v1/v2/tools/readers/save-srs` | Học viên | Lưu từ vựng trong bài đọc thẳng vào hàng đợi SRS/sổ lỗi. |
| **Đầu vào & Đếm ngược** | `GET` | `/api/v1/v2/tools/placement/questions` | Công khai | Bộ câu hỏi kiểm tra đầu vào thích ứng N5–N1. |
| | `POST` | `/api/v1/v2/tools/placement/submit` | Học viên | Chấm trình độ đề xuất và lưu kế hoạch KPI. |
| | `GET` | `/api/v1/v2/tools/exam-plan` | Học viên | Xem lộ trình đếm ngược ngày thi JLPT & KPI mỗi ngày. |
| | `PUT` | `/api/v1/v2/tools/exam-plan` | Học viên | Cập nhật cấp độ mục tiêu & ngày thi lịch hợp lệ (`YYYY-MM-DD`). |
| **Phòng Lab Ngôn ngữ & AI** | `POST` | `/api/v1/v2/tools/parse-sentence` | Công khai | `drillRateLimit`; phân tích X-Ray cấu trúc câu & trợ từ (tối đa 1.000 ký tự). |
| | `POST` | `/api/v1/v2/tools/ocr-extract` | Công khai | `ocrRateLimit`, giới hạn `8 MB`; trích xuất chữ Nhật & nghĩa từ ảnh. |
| | `GET` | `/api/v1/v2/tools/journal` | Học viên | Lịch sử Nhật ký tiếng Nhật 3 câu mỗi ngày. |
| | `POST` | `/api/v1/v2/tools/journal` | Học viên | `aiV2RateLimit`; AI chấm điểm và sửa lỗi ngữ pháp/tự nhiên cho bài nhật ký. |
| | `GET` | `/api/v1/v2/tools/podcast-playlist` | Tùy chọn | Danh sách phát nghe thụ động từ giáo trình. |
| | `POST` | `/api/v1/v2/ai/voice-call-turn` | Tùy chọn | `aiV2RateLimit`; xử lý lượt hội thoại gọi thoại rảnh tay với AI Sensei & tổng kết lỗi. |
| **Tiếng Nhật Công sở** | `GET` | `/api/v1/v2/career/interviews` | Công khai | Danh sách kịch bản phỏng vấn công ty Nhật. |
| | `POST` | `/api/v1/v2/career/interviews/evaluate` | Tùy chọn | `aiV2RateLimit`; chấm điểm câu trả lời phỏng vấn & kính ngữ. |
| | `GET` | `/api/v1/v2/career/email-templates` | Công khai | Mẫu email công việc chuẩn Nhật. |
| | `POST` | `/api/v1/v2/career/email-check` | Công khai | `drillRateLimit`; kiểm tra phép lịch sự và cấu trúc email công việc. |
| | `GET` | `/api/v1/v2/career/keigo-presets` | Công khai | Các mẫu câu luyện chuyển đổi kính ngữ. |
| | `POST` | `/api/v1/v2/career/keigo-transform` | Công khai | `drillRateLimit`; chuyển đổi câu giữa Thân mật / Lịch sự (`丁寧語`) / Kính ngữ (`尊敬語・謙譲語`). |
| **Bộ thẻ & Anki CSV** | `GET` | `/api/v1/v2/decks` | Tùy chọn | Danh sách bộ thẻ công khai, 3 bộ thẻ mẫu hệ thống (`deck-hust-it`, `deck-hust-mech`, `deck-hust-service`) và bộ thẻ riêng. |
| | `POST` | `/api/v1/v2/decks` | Học viên | Tạo bộ thẻ cá nhân mới kèm mã chia sẻ. |
| | `POST` | `/api/v1/v2/decks/:deckId/cards` | Học viên | Thêm thẻ; kiểm tra BOLA chặn sửa bộ hệ thống (`user_id IS NULL`) hoặc bộ người khác (`403`); tối đa 500 thẻ/bộ. |
| | `GET` | `/api/v1/v2/decks/share/:code` | Công khai | Xem bộ thẻ công khai theo mã chia sẻ. |
| | `GET` | `/api/v1/v2/decks/:deckId/export-csv` | Tùy chọn | Xuất CSV tương thích Anki đã khử công thức Excel (`'=`); chặn xuất bộ riêng tư người khác (`403`). |
| | `POST` | `/api/v1/v2/decks/:deckId/import-csv` | Học viên | `drillRateLimit`; nhập tối đa 100 KB / 200 dòng vào bộ thẻ chính chủ. |
| **Đấu trường, BXH & Clan** | `GET` | `/api/v1/v2/arena/leagues` | Tùy chọn | Bảng xếp hạng Tuần theo hạng (Đồng → Bách Khoa). |
| | `GET` | `/api/v1/v2/arena/clans` | Tùy chọn | Danh sách Study Clans kèm tổng Streak thành viên. |
| | `POST` | `/api/v1/v2/arena/clans` | Học viên | Tạo Study Clan mới. |
| | `POST` | `/api/v1/v2/arena/clans/join` | Học viên | Tham gia Study Clan bằng mã mời. |
| | `GET` | `/api/v1/v2/arena/questions` | Công khai | Bộ câu hỏi luyện tập Đấu trường (`?level=&mode=`). |
| | `POST` | `/api/v1/v2/arena/complete` | Học viên | `arenaCompleteRateLimit`; lưu kết quả trận đấu (Zod `0..600`, idempotency theo `roomCode`). |
| **Admin V2 (Lớp học & Video)** | `GET` | `/api/v1/v2/admin/classrooms` | Admin | Danh sách lớp học và bài tập đã giao. |
| | `POST` | `/api/v1/v2/admin/classrooms` | Admin | Tạo lớp học mới + ghi Audit Log `CLASSROOM_CREATE`. |
| | `POST` | `/api/v1/v2/admin/classrooms/:id/assignments` | Admin | Giao bài tập theo Unit + ghi Audit Log `ASSIGNMENT_CREATE`. |
| | `GET` | `/api/v1/v2/admin/videos` | Admin | Danh sách video Kaiwa đã tải lên. |
| | `POST` | `/api/v1/v2/admin/videos/upload` | Admin | Chạy `authMiddleware` + `adminOnly` trước parser `55 MB`; kiểm tra MIME `video/mp4`, Base64, magic bytes `ftyp` tại byte `4..7`, path containment và ghi Audit Log `VIDEO_UPLOAD`. |

---

## 8. Hệ sinh thái Thực chiến HUST Nihongo 3.0 (`/api/v1/v3` — 13 Endpoints)

Nguồn: `server/routes/v3Routes.ts` (`kanaPracticeRateLimit = 120/1p`, `pomodoroRateLimit = 6/1h`).

| Phương thức | Đường dẫn | Xác thực | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/v3/kana` | Tùy chọn | Danh mục đầy đủ 104 Hiragana + 104 Katakana, cặp dễ nhầm và tiến độ thành thạo cá nhân. |
| `POST` | `/api/v1/v3/kana/practice` | Học viên | `kanaPracticeRateLimit`; lưu tiến độ luyện viết/Quiz Kana (không tăng Daily Streak). |
| `GET` | `/api/v1/v3/onomatopoeia` | Công khai | 14 từ tượng thanh – tượng hình (`擬音語・擬態語`). |
| `GET` | `/api/v1/v3/idioms` | Công khai | 10 thành ngữ bộ phận cơ thể (`慣用句・ことわざ`). |
| `GET` | `/api/v1/v3/noise-listening` | Công khai | 4 kịch bản luyện nghe môi trường nhiễu (ga JR, Konbini, sân bay, văn phòng). |
| `GET` | `/api/v1/v3/survival` | Tùy chọn | 6 chặng mô phỏng sinh tồn tại Nhật kèm tiến độ hoàn thành. |
| `POST` | `/api/v1/v3/survival/:stageId/complete` | Học viên | Hoàn thành chặng sinh tồn (thưởng XP/Coin chống nhận trùng). |
| `GET` | `/api/v1/v3/resume` | Học viên | Lấy hồ sơ CV chuẩn Nhật `履歴書` kèm tự động quy đổi niên hiệu `昭和/平成/令和`. |
| `PUT` | `/api/v1/v3/resume` | Học viên | Lưu CV `履歴書` vào bảng `japanese_resumes` (xác thực giới hạn độ dài Zod). |
| `GET` | `/api/v1/v3/worksheets` | Tùy chọn | Tạo dữ liệu phiếu tập viết Kanji `原稿用紙` A4 hoặc bảng tóm tắt ngữ pháp 1 trang từ CSDL N5–N1. |
| `GET` | `/api/v1/v3/garden` | Tùy chọn | Trạng thái cây hoa anh đào (gắn với Daily Streak thực) và 8 vật phẩm Cửa hàng Coin. |
| `POST` | `/api/v1/v3/garden/buy` | Học viên | Trừ Coin nguyên tử trong giao dịch SQLite để mở khóa vật phẩm Sakura (chặn thiếu Coin hoặc mua trùng). |
| `POST` | `/api/v1/v3/pomodoro/complete` | Học viên | `pomodoroRateLimit`; ghi nhận phiên tập trung Pomodoro có `idempotencyKey` (không tăng Daily Streak). |

---

## 9. Quản trị CMS (`/api/v1/admin` — 9 Endpoints) & Phát Video (`/api/v1/media` — 2 Endpoints)

### 9.1. Admin CMS (`server/routes/adminRoutes.ts` — Bắt buộc `authMiddleware` + `adminOnly`)

| Phương thức | Đường dẫn | Mô tả |
| --- | --- | --- |
| `GET` | `/api/v1/admin/analytics` | Thống kê thực tế (người dùng, DAU/MAU, Streak, tổng học liệu). |
| `GET` | `/api/v1/admin/users` | Danh sách người dùng có tìm kiếm/phân trang (`?search=&status=&page=&limit=`), tuyệt đối loại bỏ `password_hash`. |
| `POST` | `/api/v1/admin/users/:userId/status` | Khóa/mở khóa tài khoản (bắt buộc `reason`); thu hồi tức thì toàn bộ phiên khi khóa và ghi `admin_audit_logs`. |
| `GET` | `/api/v1/admin/milestones` | Lấy cấu hình 9 cột mốc thưởng Streak. |
| `PUT` | `/api/v1/admin/milestones/:milestoneId` | Cập nhật `xpReward`, `coinReward`, `isActive` (bắt buộc `reason` + Audit Log). |
| `POST` | `/api/v1/admin/content/:type` | Thêm mới học liệu (`vocabulary`, `grammar`, `kanji`, `unit`) + ghi Audit Log. |
| `DELETE` | `/api/v1/admin/content/:type/:id` | Xóa học liệu kèm `reason` + ghi Audit Log. |
| `GET` | `/api/v1/admin/streak-logs` | Xem nhật ký `lesson_completion_events` phục vụ kiểm toán chống gian lận Streak. |
| `GET` | `/api/v1/admin/audit-logs` | Xem Nhật ký Kiểm toán quản trị bất biến (`admin_audit_logs`). |

### 9.2. Phát Video Media (`server/routes/mediaRoutes.ts`)

| Phương thức | Đường dẫn | Xác thực | Ghi chú |
| --- | --- | --- | --- |
| `GET` | `/api/v1/media/kaiwa-n5/:filename` | Công khai | Kiểm tra regex chặt `^kaiwa-(0[1-9]\|1[0-9]\|2[0-5])\.mp4$`; phát 25 video Kaiwa N5 theo chuẩn HTTP `206 Partial Content` (mảnh 2 MB) và trả `416` nếu Range sai. |
| `GET` | `/api/v1/media/uploads/:filename` | Công khai | Kiểm tra regex `^upload-n[1-5]-u\d{2}\.mp4$` + `path.resolve` containment; phát video Kaiwa Admin tải lên chuẩn HTTP `206`. |

---

## 10. Giao thức WebSocket Đấu trường (`/ws/arena`)

Nguồn: `server/services/arenaWsServer.ts`.

- **Địa chỉ:** `ws://<host>:<port>/ws/arena` (dùng `wss://` sau HTTPS ở Production).
- **Bảo vệ:** `verifyClient` đối chiếu `Origin` qua `isAllowedOrigin()`; `maxPayload = 16 KB`; tối đa `200` phòng cùng lúc; `TTL = 30 phút`; mã phòng 6 ký tự hex ngẫu nhiên.
- **Khung dữ liệu Client → Server (JSON):**
  - `{ "type": "create", "level": "N5", "mode": "vocab" | "kanji", "name": "Học viên 1" }`
  - `{ "type": "join", "roomCode": "A1B2C3", "name": "Học viên 2" }`
  - `{ "type": "score_update", "deltaScore": 100 }` *(máy chủ kẹp `deltaScore` chỉ nhận `0` hoặc `100` và giới hạn số lần cập nhật <= `questions.length`)*
- **Khung dữ liệu Server → Client (JSON):**
  - `room_created`, `match_start`, `scores`, `opponent_left`, `error`
