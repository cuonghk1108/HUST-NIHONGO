# HUST Nihongo — Security Verification Checklist

> **Product**: HUST Nihongo (`v1.0.0`)  
> **Code by: Cuongdev1108**

| # | Hạng mục bảo mật | Cơ chế triển khai thực tế | Trạng thái kiểm chứng |
|---|---|---|---|
| 1 | Băm mật khẩu an toàn | `bcryptjs` cost factor 10 (`server/services/authService.ts`) | **PASS** (`tests/auth.test.ts`) |
| 2 | Không lưu Access/Refresh Token ở `localStorage` | Access Token giữ trong biến RAM (`src/api/client.ts`); Refresh Token đặt trong `HttpOnly`, `SameSite=Lax` cookie | **PASS** (`scripts/lint.mjs` + `tests/auth.test.ts`) |
| 3 | Refresh Token Rotation & Reuse Detection | Mỗi lần `/auth/refresh` tạo token mới và cập nhật hash SHA-256 trong `user_sessions`; phát hiện dùng lại token cũ lập tức thu hồi phiên | **PASS** (`AT10`) |
| 4 | Không tiết lộ `password_hash` qua mọi API | Mọi truy vấn `/users/me`, `/users/me/export`, `/admin/users` lọc rõ cột | **PASS** (`AT11`, `AT17`, `SEC02`) |
| 5 | Không tiết lộ email tồn tại (Non-Enumeration) | `/auth/login` (sai mật khẩu vs không tồn tại) và `/auth/forgot-password` trả về thông điệp giống hệt nhau | **PASS** (`AT08/09`, `AT14`) |
| 6 | Chống Brute-Force & Rate Limiting | Rate limiter cho nhóm `/auth/*`, `/ai/tutor` + khóa tạm 5 phút sau 6 lần đăng nhập sai liên tiếp | **PASS** (implemented in `server/middleware/auth.ts` & `authService.ts`) |
| 7 | Kiểm soát truy cập theo vai trò (RBAC) | Middleware `adminOnly` bảo vệ toàn bộ `/api/v1/admin/*` (401 cho ẩn danh, 403 cho user thường) | **PASS** (`SEC01`) |
| 8 | Thu hồi phiên tức thời khi khóa / đổi mật khẩu / xóa | Khóa tài khoản, đặt lại mật khẩu và xóa tài khoản thu hồi ngay `user_sessions.revoked_at` | **PASS** (`AT14`, `AT16`, `AT18`, `SEC03`) |
| 9 | Chống gian lận Điểm, XP, Streak & Phần thưởng | Bài học chấm đáp án trên server (`min_pass_score >= 60%`); 18 Game & 5 Đề JLPT ẩn đáp án phía client và chấm hoàn toàn trên server; `idempotency_key` UNIQUE chống gửi trùng | **PASS** (`ST03`, `ST06`, `ST18`, `LG04`, `LG05`) |
| 10 | Chống gian lận múi giờ & Streak Freeze | Giới hạn đổi múi giờ 24h/lần, chặn lùi ngày địa phương để cộng chuỗi, chặn đóng băng ngày hôm nay/tương lai/đã học | **PASS** (`AT12`, `ST13`, `ST14`, `ST15`) |
| 11 | Nhật ký Kiểm toán Admin bất biến | Mọi thao tác khóa/mở user, sửa mốc thưởng, thêm/xóa nội dung CMS đều bắt buộc lý do ≥3 ký tự và ghi `admin_audit_logs` | **PASS** (`SEC03`, `SEC04`) |
| 12 | Security HTTP Headers | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN` | **PASS** (`SEC01`) |
| 13 | Kiểm tra đầu vào chặt chẽ | `zod` schema validate trên toàn bộ luồng Auth/Profile/Settings/AI Tutor và truy vấn SQLite parameterized chống SQL Injection | **PASS** (`AT03`–`AT06`) |
