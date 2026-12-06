# Hướng Dẫn Triển Khai & Vận Hành — HUST Nihongo

Tài liệu này hướng dẫn chi tiết cách chạy cục bộ, đóng gói Production trên máy chủ VPS, cấu hình Reverse Proxy HTTPS/WebSocket, sao lưu/khôi phục SQLite WAL và đóng gói Android Capacitor dựa trên đúng các tệp có trong kho mã nguồn (`server.ts`, `server/index.ts`, `package.json`, `star.bat`, `DEPLOYMENT.md`, `capacitor.config.ts`).

---

## 1. Bảng Trạng thái Nền tảng Hỗ trợ (Đã Xác minh)

| Môi trường / Nền tảng | Trạng thái | Bằng chứng mã nguồn |
| --- | --- | --- |
| **Phát triển cục bộ (Node.js + Vite HMR)** | `IMPLEMENTED` | `npm run dev` (`server.ts`), `npm run server` (`server/index.ts`) |
| **Khởi chạy 1 chạm trên Windows** | `IMPLEMENTED` | `star.bat` (tự đọc `PORT` từ `.env`, cài `node_modules` & seed DB nếu thiếu, tự mở trình duyệt) |
| **Production đơn máy chủ (VPS / Bare Metal)** | `IMPLEMENTED` | `npm run build` + `npm start` (`server.ts` phục vụ `dist/` + `/api/v1/*` + `/ws/arena`) |
| **PWA cài đặt lên màn hình** | `IMPLEMENTED` | `public/manifest.json`, `public/sw.js`, đăng ký trong `src/main.tsx` khi build Production |
| **Ứng dụng Android Capacitor** | `CONFIGURED` | `capacitor.config.ts` (`appId: vn.edu.hust.nihongo`, `webDir: dist`) + thư mục `android/` |
| **Docker / docker-compose** | `NOT IMPLEMENTED` | Hiện chưa có `Dockerfile` hay `docker-compose.yml` trong repository |
| **CI/CD Pipelines (GitHub Actions / GitLab CI)** | `NOT IMPLEMENTED` | Hiện chưa có `.github/workflows/` hay cấu hình CI trong repository |

---

## 2. Chạy Môi trường Phát triển Cục bộ

### 2.1. Dòng lệnh đa nền tảng (Windows / Linux / macOS)

```bash
# 1. Cài đặt phụ thuộc
npm install --legacy-peer-deps

# 2. Tạo tệp .env từ tệp mẫu
cp .env.example .env

# 3. Khởi tạo & nạp dữ liệu giáo trình chuẩn N5–N1 (an toàn chạy nhiều lần)
npm run seed

# 4. Chạy máy chủ Full-Stack (Express API + WebSocket + Vite HMR trên 1 cổng)
npm run dev
```

Truy cập `http://localhost:5000` (nếu `PORT=5000` trong `.env`) hoặc `http://localhost:3000` (mặc định nếu bỏ trống `PORT`).

### 2.2. Chế độ Tách riêng Backend / Frontend (Tùy chọn)

```bash
# Cửa sổ 1 — Chỉ chạy API (mặc định dùng API_PORT || PORT || 3001)
npm run server

# Cửa sổ 2 — Chạy Vite độc lập (khai báo VITE_API_URL trong .env)
npx vite
```

### 2.3. Khởi chạy nhanh bằng `star.bat` (Windows)

Nhấn đúp `star.bat` (hoặc chạy `.\star.bat`). Tệp sẽ tự kiểm tra `node`/`npm`, đọc cổng `PORT` từ `.env` (mặc định `5000`), tự cài `node_modules` và chạy `npm run seed` nếu chưa có `hust_nihongo.db`, kiểm tra xem cổng đã chạy sẵn chưa, mở trình duyệt và khởi chạy `npm run dev`.

---

## 3. Đóng gói & Triển khai Production (VPS / Linux)

### 3.1. Yêu cầu Hạ tầng

- **Node.js:** `v22.14+` hoặc `v24.x` LTS (đã kiểm chứng trên `v24.19.0`; bắt buộc `>= v22.5` để có `node:sqlite`).
- **Ổ cứng trống:** Tối thiểu 500 MB cho mã nguồn, bản build `dist/`, tệp SQLite WAL và thư mục video Kaiwa (`media/kaiwa-n5/` + `media/kaiwa-uploads/`).
- **Reverse Proxy có HTTPS (TLS 1.2/1.3):** Bắt buộc để cookie `HttpOnly; Secure` và WebSocket `wss://` hoạt động chuẩn.

### 3.2. Cấu hình `.env` Production mẫu

```env
NODE_ENV=production
PORT=5000
TRUST_PROXY=true
JWT_SECRET=<chuoi-hex-ngau-nhien-toi-thieu-32-ky-tu>
CORS_ALLOWED_ORIGINS=https://your-domain.example
DB_PATH=/var/lib/hust-nihongo/hust_nihongo.db
VITE_API_URL=
REQUIRE_EMAIL_VERIFICATION=false
SEED_ADMIN_PASSWORD=<mat-khau-manh-toi-thieu-12-ky-tu>
# Tùy chọn nếu bật AI Sensei
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
```

> **Lưu ý khởi động Production:** Khi `NODE_ENV=production`, máy chủ sẽ từ chối khởi động nếu `JWT_SECRET` bị bỏ trống hoặc dưới 16 ký tự; đồng thời `seeds.ts` sẽ không tạo tài khoản mẫu nếu `SEED_ADMIN_PASSWORD` / `SEED_DEMO_PASSWORD` ngắn hơn 12 ký tự.

### 3.3. Quy trình Build, Kiểm định & Khởi chạy

```bash
npm install --legacy-peer-deps
npm run seed
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

> **Lưu ý trên Windows PowerShell:** Lệnh `"start": "NODE_ENV=production tsx server.ts"` trong `package.json` dùng cú pháp POSIX. Trên Windows PowerShell hãy chạy:
> ```powershell
> $env:NODE_ENV="production"; npx tsx server.ts
> ```

### 3.4. Cấu hình Reverse Proxy mẫu (Nginx — Hỗ trợ TLS, Upload 55 MB & WebSocket)

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.example;

    # Khai báo chứng chỉ TLS hợp lệ (vd: Let's Encrypt)
    # ssl_certificate /etc/letsencrypt/live/your-domain.example/fullchain.pem;
    # ssl_certificate_key /etc/letsencrypt/live/your-domain.example/privkey.pem;

    client_max_body_size 60m;

    location /ws/arena {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 4. Kiểm tra Sức khỏe, Nhật ký & Giám sát

- **Endpoint kiểm tra sống (Health Check):** `GET /api/health` và `GET /api/v1/health` trả về `200 OK` cùng `"status": "healthy"`, `"ok": true`, `"version": "1.0.0"`.
- **Quản lý tiến trình:** Nên chạy qua `systemd` hoặc `pm2` trên Production để tự khởi động lại và xoay vòng log `stdout`/`stderr`.
- **Nhật ký kiểm toán quản trị:** Theo dõi trực tiếp tại `/admin` (`GET /api/v1/admin/audit-logs`).

---

## 5. Sao lưu, Khôi phục & Rollback SQLite (Chế độ WAL)

### Sao lưu an toàn

Vì SQLite hoạt động ở chế độ `WAL`, **không** sao chép lẻ tệp `hust_nihongo.db` khi tiến trình đang ghi dữ liệu mà chưa đồng bộ WAL.

**Cách 1 — Sao lưu nóng không gián đoạn (khuyến nghị):**
```bash
node -e "const { DatabaseSync } = require('node:sqlite'); const db = new DatabaseSync(process.env.DB_PATH || './hust_nihongo.db'); db.exec(\"VACUUM INTO './backup_hust_nihongo.db'\");"
```

**Cách 2 — Sao lưu nguội:**
1. Dừng tiến trình Node.js.
2. Sao chép đầy đủ `hust_nihongo.db`, `hust_nihongo.db-wal` (nếu có), `hust_nihongo.db-shm` (nếu có) và thư mục `media/kaiwa-uploads/`.
3. Khởi động lại máy chủ.

### Khôi phục & Rollback

1. Dừng máy chủ Node.js.
2. Thay tệp `hust_nihongo.db` bằng bản sao lưu đã kiểm chứng (xóa các tệp `-wal`/`-shm` cũ nếu khôi phục từ bản `VACUUM INTO`).
3. Khởi động lại máy chủ và kiểm tra `GET /api/v1/health` trả về `200 OK`.

---

## 6. Đóng gói Ứng dụng Di động (Capacitor Android)

Kho mã nguồn có sẵn `capacitor.config.ts` (`appId: vn.edu.hust.nihongo`, `appName: HUST Nihongo`, `webDir: dist`) và dự án Gradle `android/`.

1. Khai báo `VITE_API_URL=https://api.your-domain.example` trong `.env` để ứng dụng trỏ về máy chủ HTTPS.
2. Biên dịch giao diện: `npm run build`.
3. Cài đặt `@capacitor/cli` và `@capacitor/android` (chưa đóng gói sẵn trong `package.json`), sau đó chạy `npx cap sync android`.
4. Mở thư mục `android/` trong Android Studio hoặc biên dịch bằng `./android/gradlew` *(lưu ý: quá trình ký số và xuất tệp APK thực tế chưa được thực thi trên máy cục bộ này — `Not verified`)*.
