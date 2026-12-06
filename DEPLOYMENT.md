# HUST Nihongo — Production Deployment Guide

> **Code by: Cuongdev1108**

## 1. Yêu cầu hệ thống
- **Node.js**: v22.14+ hoặc v24.x (sử dụng module native `node:sqlite`, không cần biên dịch C++ native addon).
- **Dung lượng đĩa**: Tối thiểu 500 MB (cho mã nguồn, `dist/` và tệp SQLite WAL `hust_nihongo.db`).
- **Reverse Proxy khuyến nghị**: Nginx / Caddy / Cloudflare Tunnel có HTTPS (TLS) để cookie `hust_refresh_token` chạy ở chế độ `Secure` + `HttpOnly`.

## 2. Biến môi trường Production (`.env`)
```env
NODE_ENV=production
PORT=5000
JWT_SECRET=<chuỗi-ngẫu-nhiên-tối-thiểu-32-ký-tự>
DB_PATH=/var/lib/hust-nihongo/hust_nihongo.db
VITE_API_URL=
REQUIRE_EMAIL_VERIFICATION=false
GEMINI_API_KEY=<tùy-chọn-nếu-bật-AI-Sensei>
GEMINI_MODEL=gemini-2.5-flash
```
> **Lưu ý bảo mật**: Trong `NODE_ENV=production`, máy chủ sẽ từ chối khởi động nếu `JWT_SECRET` bị bỏ trống hoặc ngắn hơn 16 ký tự.

## 3. Quy trình Build & Triển khai
```bash
# Cài đặt dependencies
npm install --legacy-peer-deps

# Khởi tạo dữ liệu giáo trình chuẩn N5–N1 (idempotent)
npm run seed

# Kiểm tra chất lượng trước khi phát hành
npm run typecheck
npm run lint
npm test

# Đóng gói giao diện Production (dist/)
npm run build

# Khởi chạy máy chủ Production phục vụ cả API (/api/v1/*) và SPA (dist/)
npm start
```

## 4. Sao lưu & Phục hồi SQLite (WAL Mode)
Cơ sở dữ liệu chạy ở chế độ `PRAGMA journal_mode = WAL`. Khi sao lưu nóng, sử dụng lệnh backup chuẩn hoặc dừng tiến trình trước khi sao chép cả 3 tệp `hust_nihongo.db`, `hust_nihongo.db-wal`, `hust_nihongo.db-shm`.

## 5. Đóng gói Mobile (Android / iOS via Capacitor)
Tệp `capacitor.config.ts` đã cấu hình sẵn `webDir: 'dist'` với `appId: 'vn.edu.hust.nihongo'`. Để build ứng dụng di động native:
1. Đặt `VITE_API_URL=https://api.your-domain.com` trước khi chạy `npm run build`.
2. Cài `@capacitor/cli`, `@capacitor/android`, `@capacitor/ios` và chạy `npx cap sync`.
