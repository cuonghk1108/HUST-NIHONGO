# Kiến Trúc Bảo Mật & Kiểm Soát An Toàn — HUST Nihongo

Tài liệu này tổng hợp 17 lớp kiểm soát bảo mật thực tế đã triển khai trong mã nguồn **HUST Nihongo**, được xác minh qua các bộ kiểm thử hồi quy bảo mật (`tests/admin_security.test.ts` và `tests/security_audit_regression.test.ts`). Không có hệ thống nào an toàn tuyệt đối; mọi nhận định dưới đây phản ánh đúng cơ chế có bằng chứng mã nguồn và nêu rõ các điều kiện hạ tầng cần cấu hình khi đưa lên Production.

---

## 1. Ma trận 17 Lớp Kiểm soát Bảo mật

| Kiểm soát bảo mật | Chi tiết triển khai thực tế | Vị trí mã nguồn | Trạng thái |
| --- | --- | --- | --- |
| **Xác thực & Toàn vẹn JWT** | Ghim thuật toán HS256 (`algorithms: ['HS256']`, `issuer: 'hust-nihongo'`, `audience: 'hust-nihongo-web'`). Access Token sống `2h` và chỉ lưu trên RAM Frontend (`src/api/client.ts`); tuyệt đối không ghi vào `localStorage` (có quy tắc kiểm tra tĩnh tại `scripts/lint.mjs`). | `server/middleware/auth.ts`, `src/api/client.ts`, `scripts/lint.mjs` | `IMPLEMENTED` |
| **Quản lý Phiên & Phát hiện Dùng lại Token** | Refresh Token (`30d`) lưu trong cookie `HttpOnly; SameSite=Lax; Path=/api/v1/auth` (bật `Secure` khi `NODE_ENV=production`) và lưu mã băm SHA-256 trong `user_sessions`. Mọi yêu cầu có xác thực đều kiểm tra phiên còn tồn tại, chưa thu hồi và chưa hết hạn. Nếu dùng lại refresh token đã xoay vòng, toàn bộ phiên của tài khoản bị thu hồi ngay lập tức. | `server/middleware/auth.ts`, `server/routes/authRoutes.ts`, `server/services/authService.ts` | `IMPLEMENTED` |
| **Chính sách Mật khẩu & Băm** | Độ dài 8–128 ký tự, bắt buộc gồm cả chữ cái và chữ số; băm bằng `bcryptjs` (cost `10`). Mã xác minh email và đặt lại mật khẩu đều lưu dạng băm SHA-256. Đổi hoặc đặt lại mật khẩu tự thu hồi phiên cũ. | `server/services/authService.ts` | `IMPLEMENTED` |
| **Chống Dò Email & Vét cạn** | `/auth/login` trả mã `401` đồng nhất cho email không tồn tại lẫn sai mật khẩu; `/auth/forgot-password` và `/auth/resend-verification` trả `200` đồng nhất; kết hợp khóa tạm thời và `authRateLimit` (`25 req / 15 phút`). | `server/routes/authRoutes.ts`, `server/services/authService.ts` | `IMPLEMENTED` |
| **RBAC & Chống BOLA / IDOR** | 2 vai trò trong DB (`user`, `admin`) kiểm soát bởi `authMiddleware` + `adminOnly`. Các API người dùng luôn khóa truy vấn theo `req.user.id`. Bộ thẻ chuyên ngành chặn user thường sửa bộ mẫu hệ thống (`user_id IS NULL`) hoặc xuất bộ riêng tư (`is_public=0`) của người khác. Admin bị cấm tự xóa tài khoản chính mình. | `server/middleware/auth.ts`, `server/routes/adminRoutes.ts`, `server/services/advancedLearningService.ts` | `IMPLEMENTED` |
| **CORS Danh sách trắng chặt** | Không phản chiếu Origin tùy ý kèm credentials. Chỉ chấp nhận các miền trong `CORS_ALLOWED_ORIGINS` (tự động cho phép `localhost`/`127.0.0.1` khi `NODE_ENV !== 'production'`). | `server/middleware/auth.ts` (`isAllowedOrigin`), `server/app.ts` | `IMPLEMENTED` |
| **Chống CSRF trên Cookie Refresh** | `verifySameOriginMiddleware` xác thực `Origin` và `Referer` theo `isAllowedOrigin()` cho `POST /api/v1/auth/refresh`, kết hợp thuộc tính cookie `SameSite=Lax`. | `server/middleware/auth.ts`, `server/routes/authRoutes.ts` | `IMPLEMENTED` |
| **HTTP Security Headers & CSP** | Tắt `X-Powered-By`; bật `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `COOP`, `CORP`, `Permissions-Policy`, `Content-Security-Policy`, `HSTS` (Prod) và `Cache-Control: no-store` cho `/auth`, `/users`, `/admin`, `/v2/admin`. | `server/app.ts` | `IMPLEMENTED` |
| **Chống SQL Injection** | 100% truy vấn dùng tham số hóa (`?`) qua `DatabaseSync.prepare()`. Bật khóa ngoại `PRAGMA foreign_keys = ON`. | `server/db/database.ts`, `server/services/*.ts` | `IMPLEMENTED` |
| **Chống XSS & CSV Formula Injection** | 0 vị trí dùng `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, `eval()` hay `new Function()` trong `src/`. `avatarUrl` chỉ cho phép `http:`, `https:` hoặc đường dẫn nội bộ `/...`. Xuất CSV Anki tự động bọc tiền tố `'` cho ô bắt đầu bằng `=`, `+`, `-`, `@`. | `server/services/authService.ts`, `server/services/advancedLearningService.ts`, `src/` | `IMPLEMENTED` |
| **Bảo vệ Upload Video & Media** | Chặn phân tích payload `55 MB` nếu thiếu header Bearer; `/v2/admin/videos/upload` chạy `authMiddleware` + `adminOnly` trước parser, kiểm tra MIME `video/mp4`, Base64, chữ ký nhị phân `ftyp` ở byte `4..7` và `path.resolve` containment. Bộ phát video kiểm tra regex tên tệp chặt và bắt lỗi `stream.on('error')`. | `server/app.ts`, `server/routes/v2Routes.ts`, `server/routes/mediaRoutes.ts`, `server/services/advancedLearningService.ts` | `IMPLEMENTED` |
| **Bảo mật WebSocket & Chống gian lận** | `/ws/arena` xác thực `Origin` (`verifyClient`), `maxPayload: 16 KB`, trần 200 phòng/TTL 30p, kẹp `deltaScore` (`0\|100`), giới hạn số lượt cập nhật. Bài học, 18 Game, Đề thi thử, Arena và Pomodoro đều chấm điểm server-side kèm Zod & idempotency. | `server/services/arenaWsServer.ts`, `server/services/gameService.ts`, `server/services/streakService.ts`, `server/routes/v2Routes.ts`, `server/routes/v3Routes.ts` | `IMPLEMENTED` |
| **Rate Limiting Giới hạn Bộ nhớ** | Bảng đếm trong RAM giới hạn tối đa `5.000` khóa tự động dọn dẹp; trả `X-RateLimit-*` và `Retry-After`. Toàn cục `300/phút` + bucket riêng cho Auth, Refresh, AI, Speaking, OCR, Drills, Arena, Kana, Pomodoro. Chỉ được tắt khi đồng thời `NODE_ENV=test` và `DISABLE_RATE_LIMIT=true`. | `server/middleware/auth.ts`, `server/app.ts`, `server/routes/*.ts` | `IMPLEMENTED` |
| **Riêng tư PWA Service Worker** | `public/sw.js` chỉ cache danh sách trắng các API danh mục công khai và tài nguyên tĩnh; bỏ qua mọi request có `Authorization` hoặc đường dẫn riêng tư (`/auth`, `/users`, `/admin`, `/srs`, `/mistakes`, `/journal`, `/resume`, `/progress`, `/streak`, `/rewards`, `/media`). | `public/sw.js` | `IMPLEMENTED` |
| **Làm sạch Thông báo Lỗi** | Chuẩn hóa lỗi JSON parser `SyntaxError` → `400 INVALID_JSON`, quá dung lượng → `413 PAYLOAD_TOO_LARGE`, trùng khóa → `409 CONFLICT`, lỗi 5xx → thông điệp chung `SERVER_ERROR` không lộ stack trace. | `server/middleware/errorHandler.ts` | `IMPLEMENTED` |
| **Quản lý Bí mật & An toàn Seed Prod** | `.env*` (trừ `.env.example`), `hust_nihongo.db*`, `firebase-applet-config.json`, `media/kaiwa-uploads/`, `cache/` bị chặn trong `.gitignore`. Production từ chối khởi động nếu `JWT_SECRET` < 16 ký tự và không seed mật khẩu mặc định nếu thiếu `SEED_ADMIN_PASSWORD` >= 12 ký tự. | `.gitignore`, `server/middleware/auth.ts`, `server/db/seeds.ts` | `IMPLEMENTED` |
| **Nhật ký Kiểm toán Quản trị** | Mọi hành động thay đổi trạng thái người dùng, sửa mốc thưởng, CRUD học liệu, tạo lớp học/bài tập và tải video đều ghi bất biến vào `admin_audit_logs`. | `server/services/adminService.ts`, `server/services/advancedLearningService.ts` | `IMPLEMENTED` |

---

## 2. Kết quả Kiểm toán & An toàn Chuỗi Cung Ứng

- **Kiểm thử hồi quy bảo mật:** 10 kịch bản bảo mật chuyên sâu (`SEC01`–`SEC04` trong `tests/admin_security.test.ts` và `SA01`–`SA06` trong `tests/security_audit_regression.test.ts`) cùng 47 bài test nghiệp vụ đều đạt **57/57 PASS**.
- **An toàn phụ thuộc (`npm audit`):** Đã gỡ gói thừa `firebase` và vá các gói bắc cầu → **`0` lỗ hổng CVE** trên toàn bộ 350 gói.
- **Báo cáo kiểm toán hộp trắng đầy đủ:** Xem [HUST_Nihongo_Cybersecurity_Audit_Report.pdf](../HUST_Nihongo_Cybersecurity_Audit_Report.pdf) tại thư mục gốc để xem chi tiết từng phát hiện `SEC-001`–`SEC-018` trước và sau khắc phục.

---

## 3. Điều kiện Bắt buộc khi Đưa lên Production Công khai

1. **Reverse Proxy có HTTPS/TLS 1.2–1.3** (Nginx, Caddy hoặc Cloudflare) để cookie `HttpOnly; Secure` và kết nối `wss://` (`/ws/arena`) được mã hóa.
2. **Biến môi trường Production chuẩn:** `NODE_ENV=production`, `TRUST_PROXY=true`, `JWT_SECRET` ngẫu nhiên >= 32 ký tự, `CORS_ALLOWED_ORIGINS` khớp chính xác miền thật và `SEED_ADMIN_PASSWORD` >= 12 ký tự.
3. **Tích hợp dịch vụ gửi email thực tế** (SMTP / Resend / SES) và bật `REQUIRE_EMAIL_VERIFICATION=true`.
4. **Sao lưu & Giám sát:** Thiết lập sao lưu mã hóa hằng ngày cho `hust_nihongo.db` và cảnh báo giám sát khi tăng đột biến mã lỗi `429` / `403` / `5xx`.
5. **Redis cho Rate Limit & WebSocket (khi chạy đa instance):** Thay cấu trúc lưu trong RAM bằng Redis nếu mở rộng nhiều tiến trình Node.js song song.
