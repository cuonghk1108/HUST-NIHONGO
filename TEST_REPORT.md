# HUST Nihongo — Automated & Live E2E Test Report

> **Ngày kiểm thử**: 2026-12-05  
> **Môi trường**: Node.js `v24.19.0`, Windows, SQLite `:memory:` cô lập (automated) & `http://localhost:5000` (live browser E2E)  
> **Code by: Cuongdev1108**

## 1. Tổng hợp kết quả kiểm thử

| Bộ kiểm thử | Lệnh thực thi | Kết quả | Số lượng Passed / Tổng | Ghi chú |
|---|---|---|---|---|
| TypeScript Strict Check | `npm run typecheck` (`tsc --noEmit`) | **PASS** | 0 lỗi | Bật `"strict": true` trên toàn bộ `src`, `server`, `tests`, `server.ts` |
| Static Linting & Security Guards | `npm run lint` | **PASS** | 103/103 tệp, 0 lỗi | `tsc --noUnusedLocals --noUnusedParameters` + ESLint 10 + kiểm tra cấm token ở `localStorage` & cấm logo cũ |
| Account & Auth HTTP Suite (AT01–AT18) | `tests/auth.test.ts` | **PASS** | 17/17 test cases (phủ AT01–AT18) | Chạy HTTP thực đối với Express app trên `:memory:` DB |
| Daily Streak & 9 Milestones Suite (ST01–ST20) | `tests/streak.test.ts` | **PASS** | 10/10 test cases (phủ ST01–ST20 + 365 ngày) | Bao gồm ranh giới nửa đêm, đa múi giờ, năm nhuận 2028, Freeze & 9 cột mốc |
| Curriculum, SRS, 18 Games, 10 Mock Tests, AI Speaking & 25 Video N5 | `tests/learning_games.test.ts` | **PASS** | 8/8 test cases | Xác minh 87 Unit / 348 bài / 5.607 từ / 2.208 Kanji / 537 ngữ pháp / 582 lượt hội thoại / 45 Kaiwa / 25 Video Kaiwa N5 HTTP 206 / 10 đề JLPT + AI Speaking (`LG01`–`LG08`) |
| HUST Nihongo 2.0 Suite (20 tính năng) | `tests/v2_features.test.ts` | **PASS** | 4/4 test groups (`V2-01`–`V2-04`) | Xác minh Chia thể + Sổ lỗi SM-2, Pitch Accent, KanjiVG, X-Ray, Lượng từ, Cặp dễ nhầm, Graded Reader, Placement/KPI, Nhật ký AI, OCR, Podcast, Voice Call AI, Phỏng vấn/Email/Kính ngữ, Custom Decks/Anki CSV, Arena/Clans & Admin Classrooms |
| HUST Nihongo 3.0 Suite (9 tính năng mới) | `tests/v3_features.test.ts` | **PASS** | 7/7 test cases (`V3-01`–`V3-07`) | Xác minh Học viện Kana 104+104 âm, Tượng thanh, Thành ngữ, Nghe nhiễu nền, 6 chặng Sinh tồn tại Nhật (idempotent), CV `履歴書` + đổi niên hiệu `昭和/平成/令和`, Phiếu in A4 Kanji/Ngữ pháp, Vườn Sakura + Cửa hàng Coin nguyên tử & Pomodoro không cộng ảo Daily Streak |
| Admin CMS & RBAC Security Suite | `tests/admin_security.test.ts` | **PASS** | 4/4 test cases | Xác minh 401/403 RBAC, ẩn `password_hash`, khóa tài khoản thu hồi phiên, CMS CRUD & Audit Logs |
| Tổng hợp Automated Test Suite | `npm test` | **PASS** | **50 / 50 test cases** | 0 failed, chạy toàn bộ 6 tệp kiểm thử trong ~2.76s |
| Vite Production Build | `npm run build` | **PASS** | 0 lỗi | Đóng gói hoàn tất trong ~571ms, tách chunk tối ưu |
| Live Browser E2E Verification | Trình duyệt thực tại `http://localhost:5000` | **PASS (v1 + Video + v3)** | 19/19 kịch bản PASS, 0 lỗi console | Đã xác minh thực tế đăng nhập, `/dashboard`, `/kana`, `/expressions`, `/japan-life`, `/garden` (cùng toàn bộ 14 kịch bản v1+Video) với 0 lỗi console/runtime |

## 2. Các lỗi thực tế được phát hiện & khắc phục trong quá trình kiểm thử
1. **Lỗi tương thích `tsc` / `@capacitor/cli` / Vite 8 `allowedHosts`**: Đã sửa triệt để ở `capacitor.config.ts` và `vite.config.ts`.
2. **Lỗi `table jlpt_levels has no column` & `exampleVi undefined` khi seed**: Đã khớp chính xác 100% schema 32 bảng trong `seeds.ts` và bổ sung phần từ loại bị thiếu tại `unit-n5-08`.
3. **Lỗi mount `<Link>` trong `BrandLogo` bên ngoài `<BrowserRouter>` (bắt gặp ở live E2E)**: Đã cập nhật `BrandLogo.tsx` chỉ bọc `<Link>` khi truyền prop `to`, đồng thời đưa `<BrowserRouter>` ra ngoài cùng trong `App.tsx`.
4. **Lỗi trùng tiền tố `/api/v1/api/v1` khi `VITE_API_URL` đã kết thúc bằng `/api/v1` (bắt gặp ở live E2E)**: Đã chuẩn hóa `API_BASE` trong `src/api/client.ts`.
5. **Lỗi React 19 StrictMode gọi kép `/auth/refresh` khi tải lại trang F5 gây trigger Reuse Detection (bắt gặp ở live E2E)**: Đã bổ sung cơ chế single-flight `bootstrapRefreshPromise` trong `src/context/AuthContext.tsx` và xác minh F5 reload trả về đúng 1 request `200 OK`, giữ vững phiên đăng nhập.

## 3. Hạng mục chưa thực thi tự động (NOT RUN)
- Kiểm thử tích hợp **Gemini Live API** thực tế cho `/api/v1/ai/tutor`: **NOT RUN** (chưa cấu hình `GEMINI_API_KEY` trong môi trường cục bộ; máy chủ trả về trạng thái `503` có thông báo minh bạch như thiết kế).
- Kiểm thử đóng gói native **Android APK / iOS IPA** trên Android Studio / Xcode: **NOT RUN** (môi trường hiện tại là web/PWA Node.js).
