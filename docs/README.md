# HUST Nihongo — Mục Lục Tài Liệu Kỹ Thuật

Thư mục này chứa bộ tài liệu kỹ thuật chuyên sâu cho **HUST Nihongo**, được đối chiếu và đồng bộ trực tiếp với mã nguồn thực tế trong kho dự án.

| Tài liệu | Nội dung chính |
| --- | --- |
| [architecture.md](./architecture.md) | Kiến trúc Modular Monolith, ranh giới thành phần, sơ đồ tuần tự xác thực & xoay vòng token, luồng bài học/Daily Streak, Đấu trường WebSocket và các quyết định kiến trúc (ADR). |
| [api.md](./api.md) | Đặc tả đầy đủ **146 HTTP endpoints** (11 Express Routers + 6 endpoint trực tiếp), giao thức WebSocket `/ws/arena`, giới hạn tốc độ, mã lỗi chuẩn và ví dụ payload. |
| [database.md](./database.md) | Danh mục đủ **47 bảng SQLite** & **17 chỉ mục**, sơ đồ ERD, cơ chế giao dịch WAL, migration cột tự động, seeding và hướng dẫn sao lưu/khôi phục. |
| [security.md](./security.md) | Ma trận 17 lớp phòng thủ bảo mật, toàn vẹn JWT/phiên, RBAC/BOLA, CORS/CSRF/CSP, kiểm tra upload MP4 & WebSocket, riêng tư PWA Cache và điều kiện triển khai Production. |
| [deployment.md](./deployment.md) | Hướng dẫn chạy Local (`npm run dev` & `star.bat`), triển khai Production 1 máy chủ, cấu hình Nginx HTTPS + WebSocket, kiểm tra sức khỏe, sao lưu WAL và đóng gói Capacitor Android. |
| [user-guide.md](./user-guide.md) | Hướng dẫn sử dụng tách riêng theo vai trò **Khách (Guest)**, **Học viên (`user`)** và **Quản trị viên (`admin`)** trên đầy đủ 37 tuyến đường giao diện. |

Quay lại trang tổng quan chính tại [README.md](../README.md).
