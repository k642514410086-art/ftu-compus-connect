# FTU Campus Connect — Hướng dẫn Setup Database

## Thứ tự chạy

Vào **Supabase Dashboard → SQL Editor → New Query**, chạy theo đúng thứ tự:

```
01_schema.sql  →  02_rls.sql  →  Tạo tài khoản demo  →  03_seed.sql
```

---

## Bước 1: Chạy 01_schema.sql

Tạo toàn bộ bảng, views, triggers.

Kết quả mong đợi: 9 lệnh thành công, không có lỗi đỏ.

---

## Bước 2: Chạy 02_rls.sql

Bật Row Level Security cho tất cả bảng.

Kết quả mong đợi: 11 policies được tạo.

---

## Bước 3: Tạo tài khoản demo (QUAN TRỌNG)

Vào **Authentication → Users → Add User**:

| Field    | Admin                | Sinh viên 1         | Sinh viên 2         |
|----------|----------------------|----------------------|----------------------|
| Email    | admin@ftu.edu.vn     | sv001@ftu.edu.vn    | sv002@ftu.edu.vn    |
| Password | Admin@123456         | Student@123456       | Student@123456       |
| Metadata | `{"full_name": "Admin FTU", "role": "admin"}` | `{"full_name": "Nguyễn Văn An", "role": "student"}` | `{"full_name": "Trần Thị Bình", "role": "student"}` |

> Trigger `handle_new_user()` sẽ tự tạo profile trong bảng `profiles`.

---

## Bước 4: Chạy 03_seed.sql

Chạy phần categories + criteria + events (mặc định đã bật).

Phần điểm mẫu: bỏ comment block `/* ... */` cuối file, thay UUID thật, rồi chạy.

Lấy UUID: `SELECT id, full_name FROM profiles;`

---

## Kiểm tra nhanh sau khi setup

```sql
-- Kiểm tra bảng
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' ORDER BY table_name;

-- Kiểm tra categories + criteria
SELECT cat.code, cat.name, crit.code, crit.name, crit.input_type
FROM conduct_categories cat
JOIN conduct_criteria crit ON crit.category_id = cat.id
ORDER BY crit.code;

-- Kiểm tra hoạt động
SELECT title, event_date, score_awarded FROM events ORDER BY event_date;

-- Kiểm tra profiles
SELECT full_name, role, student_id FROM profiles;
```

---

## Lưu ý khi phát triển

### Lấy điểm của sinh viên đang đăng nhập
```sql
SELECT * FROM student_scores WHERE student_id = auth.uid();
```

### Cộng điểm thủ công (Admin)
```sql
INSERT INTO score_transactions (student_id, criterion_id, points, source_type, note)
VALUES ('<uuid>', <criterion_id>, 5, 'manual', 'Ghi chú của admin');
```

### Check-in hoạt động (Student)
```sql
UPDATE event_registrations
SET status = 'checked_in'
WHERE student_id = auth.uid() AND event_id = '<event_uuid>';
-- Trigger tự động cộng điểm
```

### Xem lịch sử điểm của một sinh viên
```sql
SELECT st.created_at, cc.code, cc.name, st.points, st.source_type, st.note
FROM score_transactions st
JOIN conduct_criteria cc ON cc.id = st.criterion_id
WHERE st.student_id = '<uuid>'
ORDER BY st.created_at DESC;
```


---

# Data Integration & Synchronization Requirements

## Objective
Ensure that all modules (Student Dashboard, Admin Dashboard, Activities, Training Points, Calendar, and Forum) use a centralized database as the single source of truth. No module may rely on separate mock data.

## FR-31: Single Source of Truth
- The existing database structure must NOT be deleted or destructively modified.
- New features may only introduce additive changes (new tables, views, APIs, or relationships).
- All data must be retrieved and persisted through backend APIs.
- Frontend applications must never maintain independent datasets.

Architecture:
Student Frontend → Backend APIs → Central Database ← Backend APIs ← Admin Frontend

## FR-32: User Registration Synchronization
When a student registers an account, the Admin Dashboard must automatically reflect:
- Full Name
- Student ID
- Email

Source: users table.

## FR-33: Event Publication Synchronization
When Admin creates, edits, or deletes an event:
Admin Dashboard → events → Student Activity Feed.

Event information:
- Event Name
- Time
- Location
- Description
- Training Points Awarded
- Evaluation Criteria

## FR-34: Event Registration Synchronization
Student registers for an event:
Activity Feed → registrations → Admin Dashboard → Training History → Calendar.

System actions:
1. Create registration record.
2. Update Admin Dashboard.
3. Update Student Calendar.
4. Update Training Point records after completion.

## FR-35: Training Point Synchronization
Training scores displayed on Student and Admin interfaces must always be identical.

Acceptable inconsistency: 0%.

## FR-36: Criteria-Based Aggregation
Admin must be able to view student participation grouped by criteria (1.1, 1.2, 2.1, 3.2, etc.) and display:
- Full Name
- Student ID
- Email
- Event Name
- Awarded Points

Data source:
users + events + registrations + training_points

## FR-37: Forum Synchronization
Forum data must be persisted in:
- forum_posts
- forum_comments
- forum_likes

No hardcoded forum data.

## FR-38: Prohibition of Mock Data
Operational data must not use:
const students = [...]
const users = [...]
const events = [...]
const posts = [...]

Exceptions:
- Initial seed data
- Default admin account

## NFR-11: Data Consistency
Authentication, Activities, Training Points, Calendar, Forum, and Admin Dashboard must share one centralized database.

Data inconsistency tolerance: 0%.

## Critical Requirement
The system must use a centralized database as the single source of truth. Admin and User interfaces must never use separate mock data. All modules must communicate through backend APIs and share the same database. Existing database structures must not be deleted or altered destructively. Only additive changes (new tables, views, or APIs) are allowed.
