# HUST Nihongo — Performance & Bundle Report

> **Ngày đo đạc**: 2026-12-04  
> **Code by: Cuongdev1108**

## 1. Production Bundle Metrics (`npm run build` — Vite 8.3.8)
Thời gian build toàn bộ ứng dụng: **~369 ms** (2.100 modules transformed, 0 cảnh báo chunk lớn).

| Tệp Bundle | Kích thước Minified | Kích thước Gzip | Ghi chú tối ưu |
|---|---:|---:|---|
| `dist/index.html` | 2.38 kB | 1.07 kB | HTML sạch, khai báo `/logo.png` & PWA manifest |
| `dist/assets/index-*.css` | 52.01 kB | 10.23 kB | Tailwind CSS v4 tree-shaken, token Trắng–Đỏ |
| `dist/assets/vendor-icons-*.js` | 15.83 kB | 5.88 kB | Tách riêng Lucide Icons để cache dài hạn |
| `dist/assets/vendor-router-*.js` | 39.16 kB | 14.03 kB | Tách riêng React Router v7 |
| `dist/assets/vendor-react-*.js` | 207.12 kB | 64.96 kB | Tách riêng React 19 runtime |
| `dist/assets/index-*.js` | 297.86 kB | 62.34 kB | Toàn bộ logic trang học tập, Auth, Streak, 18 Game, Admin CMS |
| `dist/assets/vendor-charts-*.js` | 424.82 kB | 120.99 kB | Tách riêng Recharts + D3 |

## 2. Database & Backend Efficiency
- **SQLite WAL Mode + Busy Timeout 5000ms**: Cho phép đọc đồng thời không khóa luồng ghi, giao dịch ghi nguyên tử `BEGIN IMMEDIATE` có hỗ trợ `SAVEPOINT` lồng nhau.
- **13 chỉ mục (Indexes) chuyên biệt**: Tối ưu truy vấn theo `(user_id, local_date)`, `(user_id, due_date, status)`, `(level_id, unit_id)`, `(unit_id, order_index)` và `(user_id, revoked_at)`.
- **Thời gian chạy toàn bộ 36 kiểm thử tích hợp (bao gồm seeding 87 Unit / 348 bài học & mô phỏng 365 ngày Streak)**: **~2.48 giây**.

## 3. Motion & Accessibility Performance
- Hiệu ứng chuyển động (`animate-flame`, `animate-fade-in`, `animate-shake`, `animate-glow`) chỉ tác động thuộc tính GPU-composited (`transform`, `opacity`, `box-shadow`).
- Hỗ trợ đầy đủ cả `@media (prefers-reduced-motion: reduce)` của hệ điều hành và nút gạt **Giảm hiệu ứng chuyển động (`reduceMotion`)** trong cài đặt hồ sơ (tự động tắt Confetti và hạ thời lượng animation xuống `0.01ms`).
- Màn hình di động `390×844` đã kiểm chứng thực tế trên trình duyệt: **0px tràn ngang (zero horizontal overflow)**, thanh Bottom Nav 5 mục gọn gàng.
