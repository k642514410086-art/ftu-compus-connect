# IA.md — Kiến trúc thông tin
# FTU Campus Connect

---

## 1. Tổng quan cấu trúc

```
FTU Campus Connect
│
├── [Public] Trang chào (/)
│   ├── Hero section
│   ├── Giới thiệu hệ thống
│   └── Nút: Đăng nhập / Đăng ký
│
├── [Public] Đăng nhập (/login)
├── [Public] Đăng ký (/register)
│
├── [Student] Dashboard (/dashboard)
├── [Student] Hoạt động (/events)
├── [Student] Chi tiết hoạt động (/events/:id)
├── [Student] Lịch sử điểm (/history)
├── [Student] Hồ sơ (/profile)
│
├── [Admin] Quản lý hoạt động (/admin/events)
├── [Admin] Tạo / Sửa hoạt động (/admin/events/new | /admin/events/:id/edit)
├── [Admin] Quản lý điểm sinh viên (/admin/scores)
└── [Admin] Thống kê (/admin/stats)
```

---

## 2. Phân quyền truy cập

| Route | Khách | Student | Admin |
|---|---|---|---|
| `/` | ✅ | ✅ | ✅ |
| `/login`, `/register` | ✅ | Redirect → `/dashboard` | Redirect → `/admin/events` |
| `/dashboard` | ❌ → `/login` | ✅ | ❌ → `/admin/events` |
| `/events` | ❌ → `/login` | ✅ | ✅ |
| `/events/:id` | ❌ → `/login` | ✅ | ✅ |
| `/history` | ❌ → `/login` | ✅ | ❌ |
| `/profile` | ❌ → `/login` | ✅ | ❌ |
| `/admin/*` | ❌ → `/login` | ❌ → `/dashboard` | ✅ |

---

## 3. Chi tiết từng màn hình

### 3.1 Trang chào — `/`

**Mục đích:** Landing page, giới thiệu hệ thống, dẫn người dùng vào app.

**Nội dung hiển thị:**
- Logo FTU Campus Connect
- Tagline ngắn (1 dòng)
- 2 nút: Đăng nhập / Đăng ký
- Mô tả 3 tính năng chính (icon + text)

**Không có:** Dữ liệu thật, danh sách hoạt động, điểm số.

---

### 3.2 Đăng nhập — `/login`

**Input:** Email, mật khẩu
**Action:** Supabase Auth signInWithPassword
**Redirect sau đăng nhập:**
- Student → `/dashboard`
- Admin → `/admin/events`

**Error states:**
- Sai email/mật khẩu
- Tài khoản không tồn tại
- Lỗi mạng

---

### 3.3 Đăng ký — `/register`

**Input:** Họ tên, mã sinh viên, email, mật khẩu, xác nhận mật khẩu
**Action:** Supabase Auth signUp + tự động tạo profile qua trigger
**Redirect:** `/dashboard`

**Validate phía client:**
- Email đúng định dạng
- Mật khẩu ≥ 8 ký tự
- Mã sinh viên 10 chữ số
- Hai ô mật khẩu khớp nhau

---

### 3.4 Dashboard — `/dashboard` ✦ Màn hình quan trọng nhất

**Mục đích:** Cái nhìn tổng quan về điểm rèn luyện của sinh viên.

**Các khối thông tin (theo thứ tự từ trên xuống):**

#### Khối A — Tổng quan điểm
- Tổng điểm hiện tại / 100
- Xếp loại (Xuất sắc / Tốt / Khá / Trung bình / Yếu)
- Progress bar tổng

#### Khối B — 5 nhóm điểm
Mỗi nhóm hiển thị:
- Tên nhóm
- Điểm hiện tại / Điểm tối đa
- Progress bar nhỏ

| Nhóm | Điểm tối đa |
|---|---|
| 1. Học tập | 20 |
| 2. Chấp hành nội quy | 25 |
| 3. Chính trị - xã hội | 20 |
| 4. Ý thức công dân | 25 |
| 5. Thành tích & cán bộ | 10 |

#### Khối C — Đề xuất hoạt động
Logic: Tìm nhóm còn thiếu nhiều điểm nhất → hiển thị 2-3 hoạt động sắp diễn ra thuộc nhóm đó
- Tiêu đề: "Hoạt động phù hợp với bạn"
- Mỗi thẻ: tên hoạt động, ngày, điểm nhận được
- Nút: "Xem chi tiết"

#### Khối D — Hoạt động sắp tới (đã đăng ký)
- Tối đa 3 hoạt động gần nhất đã đăng ký
- Trạng thái: Đã đăng ký / Có thể check-in / Đã check-in

---

### 3.5 Danh sách hoạt động — `/events`

**Mục đích:** Khám phá và đăng ký hoạt động.

**Tính năng:**
- Tìm kiếm theo tên (real-time, không cần nút submit)
- Lọc theo nhóm điểm (1–5)
- Lọc theo trạng thái: Tất cả / Chưa đăng ký / Đã đăng ký / Đã check-in

**Mỗi thẻ hoạt động hiển thị:**
- Tên hoạt động
- Ngày giờ
- Địa điểm
- Điểm nhận được + nhóm điểm
- Badge trạng thái (nếu đã đăng ký)
- Nút: "Xem chi tiết"

**Sắp xếp mặc định:** Ngày tổ chức tăng dần (gần nhất lên đầu)

---

### 3.6 Chi tiết hoạt động — `/events/:id`

**Thông tin hiển thị:**
- Tên hoạt động (heading lớn)
- Mô tả đầy đủ
- Thời gian, địa điểm
- Điểm nhận được
- Thuộc tiêu chí: [code] [tên tiêu chí]
- Số lượng đã đăng ký / capacity

**Vùng hành động — thay đổi theo trạng thái:**

| Trạng thái | Hiển thị |
|---|---|
| Chưa đăng ký | Nút "Đăng ký tham gia" |
| Đã đăng ký (chưa đến ngày) | Text "Đã đăng ký" + nút "Hủy đăng ký" |
| Có thể check-in (trong ngày tổ chức) | Nút "Check-in ngay" (nổi bật) |
| Đã check-in | Text "✓ Đã check-in — +X điểm" |
| Đã kết thúc, không check-in | Text "Hoạt động đã kết thúc" |

---

### 3.7 Lịch sử điểm — `/history`

**Mục đích:** Xem toàn bộ lịch sử thay đổi điểm rèn luyện.

**Hiển thị dạng bảng/danh sách, mỗi dòng:**
- Ngày
- Nguồn (tên hoạt động / ghi chú admin)
- Loại: hoạt động / thủ công / thành tích / vi phạm
- Tiêu chí (ví dụ: 3.1)
- Điểm: +2 (xanh) hoặc -1 (đỏ)

**Lọc:** Theo nhóm điểm, theo loại nguồn, theo khoảng thời gian

---

### 3.8 Hồ sơ — `/profile`

**Hiển thị:**
- Họ tên, mã sinh viên, email
- Tổng điểm hiện tại
- Ngày tham gia hệ thống

**Có thể chỉnh sửa:** Họ tên
**Không thể chỉnh sửa:** Email (do Supabase Auth), mã sinh viên

---

### 3.9 [Admin] Quản lý hoạt động — `/admin/events`

**Hiển thị:** Bảng tất cả hoạt động (có phân trang hoặc scroll)
**Mỗi dòng:** Tên, ngày, tiêu chí, điểm, số đăng ký, hành động (Sửa / Xóa)
**Nút:** "Tạo hoạt động mới"

---

### 3.10 [Admin] Tạo/Sửa hoạt động — `/admin/events/new` và `/admin/events/:id/edit`

**Form:**
- Tên hoạt động (required)
- Mô tả (textarea)
- Ngày giờ tổ chức (required)
- Địa điểm (required)
- Tiêu chí điểm (dropdown, chỉ hiển thị input_type = 'activity')
- Điểm nhận được (required, số nguyên dương)
- Sức chứa (optional, bỏ trống = không giới hạn)

---

### 3.11 [Admin] Quản lý điểm — `/admin/scores`

**Tìm kiếm:** Tên sinh viên hoặc mã sinh viên
**Khi chọn một sinh viên:**
- Xem bảng điểm tổng hợp theo tiêu chí
- Form cộng/trừ điểm thủ công:
  - Chọn tiêu chí
  - Nhập số điểm (âm = trừ)
  - Ghi chú (required)
  - Nút "Lưu"

---

### 3.12 [Admin] Thống kê — `/admin/stats`

**Số liệu hiển thị (đơn giản, đủ demo):**
- Tổng số sinh viên
- Tổng số hoạt động
- Số lượt check-in trong tháng
- Phân bố xếp loại rèn luyện (Xuất sắc / Tốt / Khá / TB / Yếu)

---

## 4. Navigation

### Sinh viên — Sidebar/Bottom nav
1. Dashboard
2. Hoạt động
3. Lịch sử
4. Hồ sơ

### Admin — Sidebar
1. Quản lý hoạt động
2. Quản lý điểm
3. Thống kê
4. [Nút] Thoát (logout)

---

## 5. Luồng người dùng chính (Happy Path)

### Luồng sinh viên — Đăng ký và check-in
```
Đăng ký tài khoản
→ Vào Dashboard (thấy điểm ban đầu)
→ Vào /events (tìm hoạt động)
→ Xem chi tiết hoạt động
→ Nhấn "Đăng ký tham gia"
→ Ngày tổ chức: nhấn "Check-in ngay"
→ Về Dashboard: điểm đã tăng ✓
→ Vào /history: thấy dòng giao dịch mới ✓
```

### Luồng admin — Tạo và quản lý điểm
```
Đăng nhập
→ /admin/events: tạo hoạt động mới
→ /admin/scores: tìm sinh viên
→ Cộng điểm thủ công với ghi chú
→ /admin/stats: xem số liệu tổng quan
```

---

## 6. Error States cần xử lý

| Tình huống | Xử lý |
|---|---|
| Chưa đăng nhập → truy cập route protected | Redirect về `/login` |
| Student truy cập `/admin/*` | Redirect về `/dashboard` |
| Hoạt động đã đủ người | Ẩn nút đăng ký, hiển thị "Đã đủ số lượng" |
| Đăng ký trùng | Supabase trả lỗi unique constraint, hiển thị "Bạn đã đăng ký rồi" |
| Mạng lỗi khi đang submit | Hiển thị toast lỗi, giữ nguyên form |
| Check-in sai ngày | Ẩn nút check-in (kiểm tra event_date phía client) |
