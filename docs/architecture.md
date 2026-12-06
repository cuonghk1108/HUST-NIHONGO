# Kiến Trúc Hệ Thống — HUST Nihongo

Tài liệu này mô tả chi tiết kiến trúc kỹ thuật của **HUST Nihongo**, được đối chiếu trực tiếp từ mã nguồn thực tế (`server.ts`, `server/app.ts`, `server/db/`, `server/routes/`, `server/services/`, `src/`, `public/sw.js` và `capacitor.config.ts`).

---

## 1. Phong cách Kiến trúc

**HUST Nihongo** được xây dựng theo mô hình **Client–Server Modular Monolith** gồm 4 thành phần chính:

1. **Ứng dụng Trang đơn (SPA) + Progressive Web App (PWA)** (`src/`, `public/manifest.json`, `public/sw.js`): Xây dựng trên React 19, TypeScript (Strict Mode), React Router v7 và Tailwind CSS v4.
2. **Máy chủ REST API Phân lớp + WebSocket Thời gian thực** (`server.ts`, `server/app.ts`, `server/routes/`, `server/services/`, `server/middleware/`): Chạy trên Node.js HTTP gốc, Express 4 và `ws`.
3. **Tầng Lưu trữ Quan hệ Nhúng** (`server/db/database.ts`, `server/db/schema.sql`): Sử dụng `node:sqlite` (`DatabaseSync`) tích hợp sẵn trong Node.js, chế độ WAL, bật khóa ngoại (`PRAGMA foreign_keys = ON`) và giao dịch nguyên tử `BEGIN IMMEDIATE` / `SAVEPOINT`.
4. **Đóng gói Di động Hybrid** (`capacitor.config.ts`, `android/`): Cấu hình sẵn Capacitor Android đóng gói thư mục `dist/` với `appId: vn.edu.hust.nihongo`.

Ở chế độ **Phát triển** (`npm run dev`), `server.ts` nhúng Vite với `middlewareMode: true` trực tiếp trong Express nên giao diện SPA, REST API (`/api/v1/*`), bộ phát video (`/api/v1/media/*`) và WebSocket (`/ws/arena`) dùng chung một cổng và một nguồn gốc (same-origin). Ở chế độ **Production** (`npm start`), `server.ts` phục vụ tệp tĩnh đã biên dịch trong `dist/` song song với API và WebSocket.

---

## 2. Sơ đồ Kiến trúc Tổng thể

```mermaid
flowchart TB
  subgraph Client["Tầng Client (Trình duyệt / PWA / Capacitor WebView)"]
    SPA["React 19 SPA\n37 Tuyến đường • Access Token chỉ lưu RAM"]
    SW["PWA Service Worker (public/sw.js)\nChỉ cache danh mục học công khai"]
    WSClient["Arena WebSocket Client\n/ws/arena"]
  end

  subgraph Edge["Tầng Middleware Phòng Thủ Biên (server/app.ts & server/middleware/)"]
    CORS["CORS Allowlist\nisAllowedOrigin()"]
    Headers["Security Headers + CSP\nHSTS (Prod) • Cache-Control no-store"]
    BodyGuard["Giới hạn Payload theo Route\n512KB / 8MB OCR / 55MB Admin đã xác thực"]
    RateLimit["Rate Limit giới hạn bộ nhớ\n300 req/phút toàn cục + từng nhóm API"]
    AuthMW["JWT HS256 (iss/aud) + Kiểm tra Phiên\n+ RBAC (adminOnly) + CSRF Origin Guard"]
  end

  subgraph Core["Lõi Ứng Dụng (server/routes/ & server/services/)"]
    Routers["11 Express v1 Routers\n+ 6 Endpoint Health/AI trực tiếp"]
    Services["10 Domain Services\nAuth • Learning • Streak • Reward • Game\nAdmin • Advanced V2 • Linguistics • Speaking"]
    Media["Bộ phát Video HTTP 206 Range\nmediaRoutes.ts"]
    ArenaWS["Máy chủ WebSocket\narenaWsServer.ts (tối đa 16KB/khung)"]
  end

  subgraph Data["Lưu Trữ & Tích Hợp Bên Thứ Ba"]
    SQLite[("SQLite 3 (node:sqlite)\nhust_nihongo.db\n47 Bảng • 17 Chỉ mục • WAL")]
    LocalMedia["Lưu trữ Media cục bộ\nmedia/kaiwa-n5/ (25 MP4)\nmedia/kaiwa-uploads/"]
    Gemini["Google Gemini API\n@google/genai (Tùy chọn)"]
    KanjiVG["KanjiVG SVG Upstream\nTimeout 3.5s + Cache cục bộ"]
  end

  SPA -->|HTTPS/JSON + HttpOnly Cookie| CORS
  SW -->|Chỉ GET danh mục công khai| CORS
  WSClient -->|Nâng cấp WS/WSS + Kiểm tra Origin| ArenaWS

  CORS --> Headers --> BodyGuard --> RateLimit --> AuthMW
  AuthMW --> Routers
  AuthMW --> Media
  Routers --> Services
  ArenaWS --> Services

  Services -->|Parameterized SQL| SQLite
  Media -->|Regex tên tệp chặt + createReadStream| LocalMedia
  Services -->|Lưu MP4 đã xác thực ftyp| LocalMedia
  Services -.->|Nếu có GEMINI_API_KEY| Gemini
  Services -.->|Chỉ ký tự Unicode Nhật| KanjiVG
```

---

## 3. Phân tách Trách nhiệm Các Thành phần

### 3.1. Kiến trúc Phân lớp Backend (`server/`)

| Tầng | Tệp nguồn | Trách nhiệm chính |
| --- | --- | --- |
| **Khởi tạo (Bootstrap)** | `server.ts`, `server/index.ts`, `server/app.ts` | Nạp `.env`, tự động seed dữ liệu (`ensureDatabaseSeeded`), gắn các lớp middleware bảo mật, đăng ký 11 Router + 6 endpoint trực tiếp, gắn Vite (dev) hoặc `dist/` (prod) và `/ws/arena`. |
| **Middleware** | `server/middleware/auth.ts`, `server/middleware/errorHandler.ts` | Ký & xác thực JWT HS256 (ghim `iss`/`aud`), tra cứu trạng thái phiên `user_sessions`, bảo vệ RBAC `adminOnly`, chống CSRF `verifySameOriginMiddleware`, giới hạn tốc độ có trần bộ nhớ, chuẩn hóa lỗi tập trung (`AppError`, `ZodError`, `INVALID_JSON`, `PAYLOAD_TOO_LARGE`, `CONFLICT`). |
| **Định tuyến (Routes)** | `server/routes/*.ts` (11 tệp) | Gắn phương thức HTTP, xác thực đầu vào Zod, áp dụng rate limit/RBAC riêng từng route, quản lý HttpOnly Cookie. |
| **Nghiệp vụ (Services)** | `server/services/*.ts` (10 tệp) | Toàn bộ logic cốt lõi: chấm điểm phía server, tính lặp lại SM-2, máy trạng thái Daily Streak theo múi giờ, sổ cái thưởng/Coin nguyên tử, chống gian lận, Audit Log, phân tích ngôn ngữ Nhật & điều phối AI. |
| **Dữ liệu & Giáo trình** | `server/db/database.ts`, `schema.sql`, `seeds.ts`, `curriculum/*` | Quản lý kết nối SQLite WAL, 57 migration `ALTER TABLE` tự động, giao dịch lồng `BEGIN IMMEDIATE` / `SAVEPOINT`, kho giáo trình N5–N1 và bộ nạp dữ liệu chuẩn. |

### 3.2. Kiến trúc Frontend (`src/`)

| Tầng | Tệp nguồn | Trách nhiệm chính |
| --- | --- | --- |
| **Khởi chạy & Khung ứng dụng** | `src/main.tsx`, `src/App.tsx`, `AppShell.tsx`, `ErrorBoundary.tsx`, `SplashGate.tsx` | Đăng ký `/sw.js` khi chạy Production, khai báo 37 tuyến đường kèm các lớp bảo vệ `ShellRoute`, `AuthOnlyRoute`, `AdminRoute`, `GuestOrPublicRoute`. |
| **Quản lý Trạng thái (Context)** | `src/context/AuthContext.tsx`, `src/context/StreakContext.tsx` | Phục hồi phiên tự động qua cookie refresh, quản lý Chế độ Khách & gộp tiến độ, đồng bộ Daily Streak xuyên suốt ứng dụng. |
| **API Clients có kiểu** | `src/api/client.ts` + 8 module API (`authApi`, `learningApi`, `streakApi`, `rewardApi`, `gameApi`, `adminApi`, `v2Api`, `v3Api`) | Lưu Access Token hoàn toàn trên RAM trình duyệt (cấm `localStorage`), tự gửi `credentials: 'include'`, chống gọi trùng refresh khi nhiều yêu cầu cùng nhận `401`. |
| **Trang & Thành phần UI** | `src/pages/*.tsx` (30 tệp) & `src/components/` | Toàn bộ giao diện giáo trình N5–N1, Học viện 220 Kanji N5, SRS, 18 Game, Đề thi thử, AI Sensei/Luyện nói, Studio/Công sở/Đấu trường V2, Kana/Tượng thanh/Sinh tồn/Sakura V3, Hồ sơ và Admin CMS. |

---

## 4. Luồng Xác thực & Xoay vòng Refresh Token

Access Token chỉ lưu trên RAM (`src/api/client.ts`). Phiên dài hạn dùng cookie `HttpOnly; SameSite=Lax` (`hust_refresh_token`, bật `Secure` ở Production, phạm vi `/api/v1/auth`) đối chiếu với mã băm SHA-256 trong `user_sessions`.

```mermaid
sequenceDiagram
  actor HocVien as Người dùng
  participant SPA as React SPA (src/api/client.ts)
  participant Auth as Auth Router (/api/v1/auth)
  participant DB as SQLite (users & user_sessions)

  HocVien->>SPA: Nhập email & mật khẩu
  SPA->>Auth: POST /api/v1/auth/login (giới hạn 25 lần/15p)
  Auth->>DB: Xác minh bcryptjs & status='active'
  Auth->>DB: INSERT user_sessions (băm SHA-256 refresh token)
  Auth-->>SPA: 200 OK { accessToken (2h) } + Set-Cookie hust_refresh_token (HttpOnly, 30d)
  SPA->>SPA: Lưu accessToken trên RAM (không ghi localStorage)

  Note over SPA,Auth: Khi accessToken hết hạn
  SPA->>Auth: GET /api/v1/users/me (Bearer hết hạn)
  Auth-->>SPA: 401 TOKEN_EXPIRED
  SPA->>Auth: POST /api/v1/auth/refresh (kiểm tra Origin + HttpOnly Cookie)
  Auth->>DB: Đối chiếu băm SHA-256 trong user_sessions
  alt Refresh token hợp lệ và mới nhất
    Auth->>DB: Xoay vòng mã băm refresh_token mới
    Auth-->>SPA: 200 OK { accessToken mới } + Cookie xoay vòng
    SPA->>Auth: Tự động gửi lại yêu cầu ban đầu
  else Phát hiện dùng lại token cũ (Token Reuse)
    Auth->>DB: Thu hồi TOÀN BỘ phiên user_sessions của tài khoản
    Auth-->>SPA: 401 + Clear-Cookie (ngăn chiếm đoạt phiên)
  end
```

---

## 5. Luồng Nghiệp vụ Chính: Bài học Xác thực & Daily Streak

Daily Streak **chỉ** tăng khi học viên hoàn thành một bài học thật do máy chủ theo dõi (`lesson_attempts`) và chấm đạt ngưỡng tối thiểu (`>= 60%`), kèm `idempotencyKey`. Mini-game, luyện Kana, ôn SRS và Pomodoro không được phép cộng ảo Daily Streak.

```mermaid
flowchart TD
  Start(["Học viên mở bài học (/lessons/:lessonId)"]) --> Init["POST /api/v1/learning/lessons/:id/start\nTạo phiên lesson_attempts (in_progress)"]
  Init --> Study["Học từ vựng / ngữ pháp / Kanji\nvà làm bài kiểm tra cuối bài"]
  Study --> Submit["POST /api/v1/learning/lessons/:id/complete\nGửi đáp án + idempotencyKey"]
  Submit --> CheckIdem{"idempotency_key\nđã tồn tại?"}
  CheckIdem -->|Có| ReturnIdem["Trả lại kết quả đã lưu\n(Không cộng đúp XP / Streak)"]
  CheckIdem -->|Không| Grade["Máy chủ chấm điểm theo lessons.quiz_json\n(Bỏ qua điểm do client tự gửi)"]
  Grade --> PassCheck{"Điểm >= min_pass_score\n(mặc định 60%)?"}
  PassCheck -->|Không| FailOut["Ghi nhận chưa đạt\n0 XP • Giữ nguyên Streak"]
  PassCheck -->|Có| Tx["Mở giao dịch BEGIN IMMEDIATE"]
  Tx --> LocalDate["Tính local_date theo user_profiles.timezone\n(Chống lùi ngày hệ thống)"]
  LocalDate --> UpdateStreak["Cập nhật streak_days & user_streaks\n(Bài đạt đầu tiên trong ngày tăng Streak;\nbài thứ 2+ cùng ngày giữ nguyên)"]
  UpdateStreak --> Rewards["Cộng XP/Coin + ghi reward_transactions\nMở khóa Mốc (1..365 ngày) & Huy hiệu"]
  Rewards --> Commit["COMMIT + Trả về Streak & phần thưởng mới"]
```

---

## 6. Luồng Đấu trường 1v1 Thời gian thực (`/ws/arena`)

```mermaid
sequenceDiagram
  participant P1 as Người chơi 1
  participant WS as arenaWsServer.ts (/ws/arena)
  participant P2 as Người chơi 2
  participant API as POST /api/v1/v2/arena/complete

  P1->>WS: WS Upgrade (verifyClient kiểm tra isAllowedOrigin)
  P1->>WS: { type: "create", level: "N5", mode: "vocab", name }
  WS-->>P1: { type: "room_created", roomCode (6 ký tự hex) }

  P2->>WS: WS Upgrade (đã xác thực Origin)
  P2->>WS: { type: "join", roomCode, name }
  WS-->>P1: { type: "match_start", players, questions }
  WS-->>P2: { type: "match_start", players, questions }

  loop Mỗi câu hỏi (tối đa = questions.length lượt)
    P1->>WS: { type: "score_update", deltaScore }
    Note over WS: Máy chủ kẹp deltaScore chỉ nhận 0 hoặc 100\nGiới hạn 16 KB/khung • Tối đa 200 phòng • TTL 30 phút
    WS-->>P1: { type: "scores", players }
    WS-->>P2: { type: "scores", players }
  end

  P1->>API: POST /api/v1/v2/arena/complete (Bearer JWT + roomCode)
  Note over API: Zod giới hạn điểm 0..600 + Idempotency theo roomCode\n+ Rate limit 15 lần / 15 phút
  API-->>P1: 200 OK { xpEarned, coinsEarned, match }
```

---

## 7. Tóm tắt Các Quyết định Kiến trúc (ADR)

| Mã ADR | Quyết định | Lý do thực tế (từ mã nguồn) | Đánh đổi / Hướng mở rộng |
| --- | --- | --- | --- |
| **ADR-01** | Dùng `node:sqlite` (`DatabaseSync`) chế độ WAL | Không cần biên dịch native addon C++ trên Windows/Linux/macOS; triển khai gọn 1 tệp; hỗ trợ `:memory:` chạy 57 bài test chỉ ~2.9 giây. | SQLite phù hợp triển khai đơn máy chủ; chuyển sang PostgreSQL nếu cần nhiều máy chủ ghi song song (>500 CCU). |
| **ADR-02** | Access Token lưu RAM + Refresh Cookie `HttpOnly` | Ngăn XSS đánh cắp token từ `localStorage` (có kiểm tra tĩnh trong `scripts/lint.mjs`); hỗ trợ thu hồi từng thiết bị và phát hiện dùng lại token. | Cần chạy sau HTTPS Reverse Proxy ở Production để cookie `Secure` hoạt động. |
| **ADR-03** | Gộp Express + Vite/dist + `/ws/arena` chung một tiến trình | Tránh phức tạp CORS ở triển khai cùng miền, đơn giản hóa khởi chạy cục bộ (`npm run dev` / `star.bat`). | Vẫn giữ điểm vào API độc lập (`npm run server` / `server/index.ts`) và `VITE_API_URL` cho bản di động Capacitor. |
| **ADR-04** | Tích hợp Gemini AI tùy chọn, tự hạ cấp mượt | Đảm bảo toàn bộ bài học N5–N1, SRS, 18 game, thi thử, chia thể và đánh giá phát âm cơ bản chạy ổn định ngay cả khi chưa cấu hình `GEMINI_API_KEY`. | Riêng `/api/v1/ai/tutor` trả mã `503` kèm thông báo thân thiện nếu chưa đặt khóa Gemini. |
| **ADR-05** | Service Worker PWA chỉ cache danh mục công khai | Ngăn rò rỉ dữ liệu cá nhân (SRS, sổ lỗi, nhật ký, hồ sơ) trên máy tính dùng chung, vẫn cho phép đọc lại học liệu công khai khi mất mạng. | Chưa hỗ trợ hàng đợi đồng bộ ghi dữ liệu cá nhân khi ngoại tuyến. |
