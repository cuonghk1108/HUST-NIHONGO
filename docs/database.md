# Thiết Kế Cơ Sở Dữ Liệu — HUST Nihongo

Tài liệu này mô tả đầy đủ kiến trúc cơ sở dữ liệu quan hệ của **HUST Nihongo**, đối chiếu 100% với `server/db/schema.sql`, `server/db/database.ts` và `server/db/seeds.ts`.

---

## 1. Hệ quản trị & Cấu hình Vận hành

- **Hệ quản trị:** SQLite 3 qua module tích hợp `node:sqlite` (`DatabaseSync` — không cần biên dịch native addon C++).
- **Tệp dữ liệu mặc định:** `./hust_nihongo.db` (tùy biến qua biến `DB_PATH`; bộ kiểm thử tự động chạy trên `:memory:`).
- **Các PRAGMA bắt buộc (`server/db/database.ts`):**
  - `PRAGMA foreign_keys = ON;`
  - `PRAGMA journal_mode = WAL;` (bật với cơ sở dữ liệu dạng tệp)
  - `PRAGMA busy_timeout = 5000;`
- **Cơ chế giao dịch:** `db.transaction(cb)` mở `BEGIN IMMEDIATE TRANSACTION;` ở tầng ngoài cùng và tự dùng `SAVEPOINT sp_<depth>` cho giao dịch lồng nhau, đảm bảo tính nguyên tử khi tính Streak, trừ Coin mua vật phẩm hoặc nhận mốc thưởng.
- **Quy mô lược đồ:** **47 bảng** và **17 chỉ mục phụ** trong `server/db/schema.sql`, kèm **57 migration cột tự động** và 2 migration nâng cấp ràng buộc `CHECK` cho cơ sở dữ liệu cũ trong `server/db/database.ts`.

---

## 2. Sơ đồ Thực thể – Quan hệ (ERD)

```mermaid
erDiagram
  users ||--|| user_profiles : "ho_so"
  users ||--o{ user_sessions : "phien_dang_nhap"
  users ||--o{ email_verifications : "xac_minh_email"
  users ||--o{ password_reset_tokens : "dat_lai_mat_khau"
  users ||--|| user_streaks : "trang_thai_streak"
  users ||--o{ streak_days : "nhat_ky_ngay_hoc"
  users ||--o{ user_streak_milestones : "moc_da_dat"
  streak_milestones ||--o{ user_streak_milestones : "dinh_nghia_9_moc"
  users ||--o{ reward_transactions : "so_cai_thuong"
  users ||--o{ vocabulary_progress : "srs_tu_vung"
  users ||--o{ user_mistakes : "so_loi_sm2"
  users ||--o{ lesson_attempts : "luot_hoc"
  users ||--o{ lesson_completion_events : "su_kien_hoan_thanh"
  users ||--o{ game_sessions : "van_choi"
  game_definitions ||--o{ game_sessions : "18_tro_choi"
  game_sessions ||--o{ game_answers : "cau_tra_loi"
  users ||--o{ mock_test_attempts : "luot_thi_thu"
  mock_tests ||--o{ mock_test_attempts : "10_de_thi_thu"

  jlpt_levels ||--o{ curriculum_units : "87_unit"
  curriculum_units ||--o{ lessons : "348_bai_hoc"
  jlpt_levels ||--o{ vocabulary_items : "5637_tu_vung"
  jlpt_levels ||--o{ grammar_points : "554_ngu_phap"
  jlpt_levels ||--o{ kanji_items : "2330_kanji"
  vocabulary_items ||--o{ vocabulary_progress : "theo_doi_srs"

  users ||--o{ custom_decks : "bo_the_tu_tao"
  custom_decks ||--o{ custom_deck_cards : "chua_the"
  study_clans ||--o{ study_clan_members : "thanh_vien"
  users ||--o{ study_clan_members : "tham_gia"
  classrooms ||--o{ classroom_assignments : "giao_bai_tap"
```

---

## 3. Danh mục Đầy đủ 47 Bảng Dữ liệu

### 3.1. Định danh, Xác thực & Cài đặt (7 Bảng)

| Tên bảng | Khóa chính | Cột & Ràng buộc trọng yếu | Mục đích |
| --- | --- | --- | --- |
| `users` | `id TEXT` | `email UNIQUE`, `password_hash`, `role IN ('user','admin')`, `is_verified`, `profile_completed`, `status IN ('pending','active','suspended','deleted')` | Thông tin tài khoản cốt lõi (mật khẩu băm `bcryptjs` cost 10). |
| `user_profiles` | `id TEXT` | `user_id UNIQUE FK->users`, `current_level`, `target_level`, `timezone`, `timezone_updated_at`, `xp`, `coins`, `learning_level`, `total_study_minutes`, `words_learned`, `words_mastered`, `lessons_completed` | Chỉ số học tập, mục tiêu JLPT, ảnh đại diện và giới hạn đổi múi giờ 24h. |
| `user_sessions` | `id TEXT` | `user_id FK->users`, `refresh_token` (SHA-256), `device_info`, `ip_address`, `expires_at`, `revoked_at` | Quản lý thiết bị đăng nhập, xoay vòng token & phát hiện dùng lại token. |
| `email_verifications` | `id TEXT` | `user_id FK->users`, `email`, `code_hash` (SHA-256), `expires_at`, `attempts`, `verified_at` | Mã xác minh email (tối đa 5 lần nhập sai). |
| `password_reset_tokens` | `id TEXT` | `user_id FK->users`, `token` (SHA-256), `expires_at`, `is_used` | Mã đặt lại mật khẩu dùng một lần. |
| `user_settings` | `id TEXT` | `user_id UNIQUE FK->users`, `streak_reminder_enabled`, `reminder_time`, `quiet_hours_start/end`, `reduce_motion`, `haptic_enabled`, `show_romaji` | Cài đặt nhắc học, giờ yên lặng và trợ năng giao diện. |
| `notifications` | `id TEXT` | `user_id FK->users`, `type IN ('streak','milestone','reward','lesson','review','security','system')`, `is_read` | Hộp thông báo trong ứng dụng. |

### 3.2. Giáo trình JLPT N5–N1 & Đánh giá (12 Bảng)

| Tên bảng | Khóa chính | Dữ liệu Seed đã xác minh | Mục đích |
| --- | --- | --- | --- |
| `jlpt_levels` | `id TEXT` | `5` (`N5`–`N1`) | Thông tin 5 cấp độ, mục tiêu từ/Kanji/ngữ pháp và chuẩn đầu ra JSON. |
| `curriculum_units` | `id TEXT` | `87` (`25/25/15/12/10`) | 87 Unit học tập kèm hội thoại JSON (552 lượt) và nguồn biên soạn. |
| `lessons` | `id TEXT` | `348` | 4 bài/Unit (`vocabulary`, `grammar`, `kanji`, `listening`, `reading`, `unit_test`), `min_pass_score`, `quiz_json`. |
| `lesson_attempts` | `id TEXT` | dữ liệu học viên | Theo dõi vòng đời phiên làm bài (`in_progress`, `completed`, `abandoned`) chống gian lận. |
| `lesson_completion_events` | `id TEXT` | dữ liệu học viên | Bản ghi hoàn thành hợp lệ bất biến có `idempotency_key UNIQUE`, `local_date`, `timezone`. |
| `vocabulary_items` | `id TEXT` | `5.637` | Kanji, Hiragana, Katakana, Furigana, Romaji, nghĩa tiếng Việt, từ loại, ví dụ, cụm từ đi kèm. |
| `vocabulary_progress` | `id TEXT` | dữ liệu học viên | Tiến độ SM-2 theo người dùng (`interval_days`, `repetition`, `ease_factor`, `due_date`, `status`, `is_favorite`, `personal_note`), `UNIQUE(user_id, vocabulary_id)`. |
| `grammar_points` | `id TEXT` | `554` | Mẫu câu, cấu trúc, giải thích tiếng Việt, mẫu dễ nhầm, lỗi thường gặp và bài tập. |
| `kanji_items` | `id TEXT` | `2.330` (`220` N5) | Hán Việt, On/Kun, bộ thủ, số nét, từ ghép, kèm các trường sách N5 (`mnemonic_vi`, `structure_type`, `components_json`, `book_unit`, `book_number`, `pictogram_key`). |
| `skill_exercises` | `id TEXT` | `40` | Bài luyện 4 kỹ năng (`listening`, `reading`, `writing`, `speaking`) trải đều N5–N1. |
| `mock_tests` | `id TEXT` | `10` | 2 bộ đề thi thử chuẩn cấu trúc cho mỗi cấp độ N5–N1. |
| `mock_test_attempts` | `id TEXT` | dữ liệu học viên | Lịch sử thi thử chấm điểm phía server (`sections_json`, `score_estimated`, `idempotency_key UNIQUE`). |

### 3.3. Daily Streak, Gamification, Phần thưởng & Lịch sử (12 Bảng)

| Tên bảng | Khóa chính | Ràng buộc / Số lượng Seed | Mục đích |
| --- | --- | --- | --- |
| `user_streaks` | `id TEXT` | `user_id UNIQUE FK->users`, `current_streak`, `longest_streak`, `total_study_days`, `last_active_date`, `streak_freezes_left` | Trạng thái chuỗi ngày học chính thức của học viên. |
| `streak_days` | `id TEXT` | `UNIQUE(user_id, local_date)`, `completed_lessons_count`, `study_minutes`, `xp_earned`, `is_valid_study_day`, `is_frozen` | Dữ liệu từng ngày hiển thị trên Lịch Heatmap. |
| `streak_milestones` | `id TEXT` | `9` dòng (`1, 3, 7, 14, 30, 60, 100, 180, 365` ngày) | Cấu hình phần thưởng XP, Coin và Freeze thưởng theo mốc. |
| `user_streak_milestones` | `id TEXT` | `UNIQUE(user_id, milestone_id)`, `reward_status IN ('pending','claimed')` | Đảm bảo mỗi mốc chỉ nhận thưởng 1 lần duy nhất. |
| `reward_transactions` | `id TEXT` | `reward_type IN ('xp','coins','badge','freeze')`, `reward_source` | Sổ cái lịch sử cộng/trừ XP, Coin và Streak Freeze. |
| `game_definitions` | `id TEXT` | `18` dòng (`counts_for_streak = 0`) | Khai báo 18 chế độ trò chơi chính thức. |
| `game_sessions` | `id TEXT` | `idempotency_key UNIQUE`, `questions_json`, `mistakes_json` | Phiên chơi được quản lý và chấm điểm phía máy chủ. |
| `game_answers` | `id TEXT` | `UNIQUE(session_id, question_id)` | Xác thực từng câu trả lời trong ván chơi. |
| `achievements` | `id TEXT` | `12` dòng | Danh mục 12 huy hiệu thành tựu. |
| `user_achievements` | `id TEXT` | `UNIQUE(user_id, achievement_id)` | Tiến độ và thời điểm mở khóa huy hiệu từng học viên. |
| `learning_plans` | `id TEXT` | `user_id UNIQUE FK->users` | Kế hoạch học tập cá nhân (mục tiêu ngày thi, phút học/ngày). |
| `study_sessions` | `id TEXT` | `activity_type IN ('lesson','vocab','grammar','kanji','game','mock_test','review','skill')` | Nhật ký hoạt động học tập hợp nhất. |

### 3.4. Quản trị & Kiểm toán (1 Bảng)

| Tên bảng | Khóa chính | Ràng buộc chính | Mục đích |
| --- | --- | --- | --- |
| `admin_audit_logs` | `id TEXT` | `admin_user_id FK->users ON DELETE SET NULL`, `action`, `target_type`, `target_id`, `reason`, `details_json` | Nhật ký kiểm toán bất biến cho mọi thao tác quản trị (khóa user, sửa mốc, CRUD học liệu, lớp học, giao bài tập, upload video). |

### 3.5. Phân hệ Nâng cao HUST Nihongo 2.0 (11 Bảng)

| Tên bảng | Khóa chính | Ràng buộc chính | Mục đích |
| --- | --- | --- | --- |
| `user_mistakes` | `id TEXT` | `UNIQUE(user_id, item_type, item_key)`, các cột SM-2 | Sổ tay Lỗi sai hợp nhất (`vocab`, `kanji`, `grammar`, `speaking`, `conjugation`, `exam`). |
| `placement_plans` | `user_id TEXT` | `FK->users` | Kết quả kiểm tra đầu vào & KPI đếm ngược kỳ thi JLPT. |
| `journal_entries` | `id TEXT` | `user_id FK->users`, `ai_score`, `errors_json` | Nhật ký 3 câu tiếng Nhật hằng ngày kèm nhận xét sửa lỗi AI. |
| `custom_decks` | `id TEXT` | `share_code UNIQUE`, `user_id` (`NULL` với 3 bộ mẫu hệ thống), `is_public` | Bộ thẻ chuyên ngành tự tạo và chia sẻ qua mã/Anki CSV. |
| `custom_deck_cards` | `id TEXT` | `deck_id FK->custom_decks CASCADE` | Thẻ từ trong từng bộ thẻ (giới hạn 500 thẻ/bộ). |
| `study_clans` | `id TEXT` | `code UNIQUE`, `owner_id FK->users` | Nhóm học tập cùng giữ Streak. |
| `study_clan_members` | `(clan_id, user_id)` | Khóa chính tổ hợp, `role IN ('owner','member')` | Thành viên từng Study Clan. |
| `arena_matches` | `id TEXT` | `room_code UNIQUE`, `status IN ('waiting','active','completed')` | Lịch sử trận đấu 1v1 và tính điểm Bảng xếp hạng Tuần. |
| `classrooms` | `id TEXT` | `code UNIQUE`, `teacher_id FK->users` | Lớp học quản lý trong Admin CMS. |
| `classroom_assignments` | `id TEXT` | `classroom_id FK->classrooms CASCADE` | Bài tập giao theo Unit cho từng lớp học. |
| `uploaded_kaiwa_videos` | `id TEXT` | `UNIQUE(level_code, unit_number)` | Metadata các video Kaiwa MP4 do Admin tải lên. |

### 3.6. Phân hệ Thực chiến HUST Nihongo 3.0 (4 Bảng)

| Tên bảng | Khóa chính | Ràng buộc chính | Mục đích |
| --- | --- | --- | --- |
| `kana_progress` | `(user_id, kana_char)` | `script_type IN ('hiragana','katakana')` | Mức độ thành thạo 104 Hiragana + 104 Katakana. |
| `sakura_garden_items` | `(user_id, item_code)` | Khóa chính tổ hợp | Vật phẩm Vườn Anh Đào đã mở khóa bằng Coin. |
| `japanese_resumes` | `user_id TEXT` | `FK->users`, `education_json`, `licenses_json` | Lưu trữ dữ liệu CV chuẩn Nhật `履歴書`. |
| `survival_progress` | `(user_id, stage_id)` | Khóa chính tổ hợp | Tiến độ hoàn thành 6 chặng Sinh tồn tại Nhật. |

---

## 4. Danh sách 17 Chỉ mục Phụ (`server/db/schema.sql`)

- `idx_user_sessions_user` (`user_sessions(user_id, revoked_at)`)
- `idx_streak_days_user_date` (`streak_days(user_id, local_date)`)
- `idx_lesson_events_user_lesson` (`lesson_completion_events(user_id, lesson_id)`)
- `idx_lesson_attempts_user` (`lesson_attempts(user_id, lesson_id, status)`)
- `idx_vocab_level_unit` (`vocabulary_items(level_id, unit_id)`)
- `idx_vocab_progress_due` (`vocabulary_progress(user_id, due_date, status)`)
- `idx_grammar_level_unit` (`grammar_points(level_id, unit_id)`)
- `idx_kanji_level_unit` (`kanji_items(level_id, unit_id)`)
- `idx_reward_tx_user` (`reward_transactions(user_id, created_at)`)
- `idx_lessons_unit` (`lessons(unit_id, order_index)`)
- `idx_game_sessions_user` (`game_sessions(user_id, played_at)`)
- `idx_study_sessions_user_date` (`study_sessions(user_id, local_date, created_at)`)
- `idx_notifications_user` (`notifications(user_id, is_read, created_at)`)
- `idx_mistakes_user_due` (`user_mistakes(user_id, due_date, status)`)
- `idx_journal_user_date` (`journal_entries(user_id, local_date)`)
- `idx_deck_cards_deck` (`custom_deck_cards(deck_id, order_index)`)
- `idx_arena_matches_status` (`arena_matches(status, created_at)`)

---

## 5. Migration Tự động, Seeding & Sao lưu / Khôi phục

- **Migration tự động:** Khi khởi chạy, `DatabaseManager.init()` chạy `migrateExistingTables()` bổ sung cột còn thiếu từ `COLUMN_MIGRATIONS`, thực thi `schema.sql` và tự động nâng cấp ràng buộc `CHECK` cũ nếu cần.
- **Khởi tạo dữ liệu (`npm run seed`):** Chạy `server/db/seeds.ts` trong giao dịch nguyên tử (an toàn chạy lại nhiều lần). Ở `NODE_ENV=production`, script tuyệt đối không tạo tài khoản mẫu mặc định trừ khi khai báo `SEED_ADMIN_PASSWORD` / `SEED_DEMO_PASSWORD` (>= 12 ký tự) qua biến môi trường.
- **Sao lưu & Khôi phục ở chế độ WAL:**
  - Để sao lưu nóng an toàn khi máy chủ đang chạy, dùng lệnh SQLite `VACUUM INTO './backup_hust_nihongo.db'`; hoặc dừng tiến trình Node.js rồi sao chép trọn bộ `hust_nihongo.db`, `hust_nihongo.db-wal`, `hust_nihongo.db-shm`.
  - Khi khôi phục, dừng server, thay tệp `hust_nihongo.db` (xóa `-wal`/`-shm` cũ nếu khôi phục từ bản `VACUUM INTO`) và khởi động lại máy chủ.
