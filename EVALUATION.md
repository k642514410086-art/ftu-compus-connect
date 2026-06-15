# EVALUATION.md — Tiêu chí đánh giá
# FTU Campus Connect

> Dùng cho: tự đánh giá nội bộ trước khi nộp + chuẩn bị buổi demo.
> Điền vào bảng checklist trước ngày demo 1-2 ngày để biết còn thiếu gì.

---

## Phần 1 — Tự đánh giá kỹ thuật

### 1.1 Cơ sở dữ liệu & Backend (Supabase)

| # | Tiêu chí | Mức độ | Ghi chú |
|---|---|---|---|
| 1 | Schema đầy đủ 6 bảng (profiles, categories, criteria, events, registrations, transactions) | ☐ Chưa / ☐ Một phần / ☐ Xong | |
| 2 | RLS được bật cho tất cả bảng | ☐ Chưa / ☐ Một phần / ☐ Xong | |
| 3 | Trigger `handle_new_user` hoạt động (tạo profile sau đăng ký) | ☐ Chưa / ☐ Đã test / ☐ Xong | |
| 4 | Trigger `handle_checkin` hoạt động (cộng điểm sau check-in) | ☐ Chưa / ☐ Đã test / ☐ Xong | |
| 5 | View `student_scores` trả về đúng dữ liệu | ☐ Chưa / ☐ Đã test / ☐ Xong | |
| 6 | Seed data đầy đủ (12 tiêu chí, 5 nhóm, 6+ hoạt động, 2 sinh viên, 1 admin) | ☐ Chưa / ☐ Một phần / ☐ Xong | |
| 7 | Password được hash (Supabase Auth tự xử lý — không hardcode) | ☐ Chưa / ☐ Đã kiểm tra / ☐ Xong | |

---

### 1.2 Authentication & Authorization

| # | Tiêu chí | Mức độ | Ghi chú |
|---|---|---|---|
| 8 | Đăng ký tài khoản → nhận được profile | ☐ / ☐ / ☐ | |
| 9 | Đăng nhập → nhận session, redirect đúng role | ☐ / ☐ / ☐ | |
| 10 | Đăng xuất → session xóa sạch | ☐ / ☐ / ☐ | |
| 11 | Route `/dashboard` redirect về `/login` nếu chưa đăng nhập | ☐ / ☐ / ☐ | |
| 12 | Route `/admin/*` redirect về `/dashboard` nếu là student | ☐ / ☐ / ☐ | |

---

### 1.3 Tính năng sinh viên

| # | Tính năng | Hoạt động? | Ghi chú lỗi (nếu có) |
|---|---|---|---|
| 13 | Dashboard hiển thị tổng điểm đúng | ☐ Có / ☐ Không | |
| 14 | Dashboard hiển thị đúng điểm 5 nhóm | ☐ Có / ☐ Không | |
| 15 | Dashboard hiển thị đề xuất hoạt động hợp lý | ☐ Có / ☐ Không | |
| 16 | Danh sách hoạt động load đầy đủ | ☐ Có / ☐ Không | |
| 17 | Tìm kiếm hoạt động theo tên hoạt động | ☐ Có / ☐ Không | |
| 18 | Lọc hoạt động theo nhóm điểm | ☐ Có / ☐ Không | |
| 19 | Đăng ký tham gia hoạt động thành công | ☐ Có / ☐ Không | |
| 20 | Không thể đăng ký trùng cùng 1 hoạt động | ☐ Có / ☐ Không | |
| 21 | Check-in thành công → điểm cộng ngay | ☐ Có / ☐ Không | |
| 22 | Điểm mới xuất hiện trong lịch sử | ☐ Có / ☐ Không | |
| 23 | Dashboard cập nhật điểm sau check-in | ☐ Có / ☐ Không | |
| 24 | Xem lịch sử điểm đầy đủ | ☐ Có / ☐ Không | |

---

### 1.4 Tính năng admin

| # | Tính năng | Hoạt động? | Ghi chú lỗi (nếu có) |
|---|---|---|---|
| 25 | Tạo hoạt động mới → xuất hiện trong danh sách | ☐ Có / ☐ Không | |
| 26 | Sửa hoạt động thành công | ☐ Có / ☐ Không | |
| 27 | Xóa hoạt động thành công | ☐ Có / ☐ Không | |
| 28 | Tìm sinh viên theo tên / mã | ☐ Có / ☐ Không | |
| 29 | Cộng điểm thủ công → xuất hiện trong lịch sử | ☐ Có / ☐ Không | |
| 30 | Trừ điểm (số âm) hoạt động đúng | ☐ Có / ☐ Không | |
| 31 | Trang thống kê hiển thị số liệu | ☐ Có / ☐ Không | |

---

### 1.5 UI/UX

| # | Tiêu chí | Mức độ | Ghi chú |
|---|---|---|---|
| 32 | Toàn bộ text hiển thị bằng tiếng Việt | ☐ / ☐ / ☐ | |
| 33 | Màu đỏ FTU (#C8102E) được dùng nhất quán | ☐ / ☐ / ☐ | |
| 34 | Loading state khi fetch data | ☐ / ☐ / ☐ | |
| 35 | Toast thông báo khi action thành công/thất bại | ☐ / ☐ / ☐ | |
| 36 | Form có validate (không submit form rỗng) | ☐ / ☐ / ☐ | |
| 37 | Giao diện ổn trên mobile (375px) | ☐ / ☐ / ☐ | |
| 38 | Không có broken layout hoặc text tràn | ☐ / ☐ / ☐ | |

---

## Phần 2 — Điểm tự chấm

Điền vào ô "Điểm nhóm tự chấm" trước khi nộp.

| Tiêu chí đánh giá | Trọng số | Điểm tối đa | Điểm nhóm tự chấm |
|---|---|---|---|
| **Nghiệp vụ đúng** — Luồng điểm, check-in, phân quyền hoạt động chính xác | 30% | 30 | /30 |
| **Tính năng hoàn chỉnh** — Đủ CRUD hoạt động, cộng/trừ điểm, dashboard, lịch sử | 25% | 25 | /25 |
| **Giao diện** — Sạch, nhất quán, tiếng Việt, dùng được trên điện thoại | 20% | 20 | /20 |
| **Kỹ thuật** — Supabase Auth đúng, RLS đúng role, không hardcode secret | 15% | 15 | /15 |
| **Demo** — Trình bày rõ ràng, chạy ổn định, không crash | 10% | 10 | /10 |
| **Tổng** | | **100** | **/100** |

---

## Phần 3 — Chuẩn bị buổi demo

### 3.1 Script demo (đề xuất — 10 phút)

Chạy đúng thứ tự này để giám khảo thấy đủ luồng:

```
[1 phút]  Giới thiệu: FTU Campus Connect là gì, giải quyết vấn đề gì
           → Mở trang chủ, giải thích 3 tính năng

[2 phút]  Đăng nhập sinh viên (sv001@ftu.edu.vn / Student@123456)
           → Dashboard: chỉ tổng điểm, 5 nhóm, đề xuất hoạt động

[2 phút]  Khám phá hoạt động
           → /events: filter nhóm 4, tìm "Sinh hoạt"
           → Xem chi tiết → Nhấn "Check-in ngay"
           → Toast: "+5 điểm vào mục 4.1"
           → Quay về Dashboard: điểm nhóm 4 đã tăng ✓

[1 phút]  Lịch sử điểm
           → /history: thấy dòng check-in vừa rồi

[2 phút]  Đăng nhập admin (admin@ftu.edu.vn / Admin@123456)
           → /admin/events: tạo hoạt động mới
           → /admin/scores: tìm sv001, cộng 2 điểm mục 1.1, ghi chú "Demo"
           → Xác nhận trong lịch sử sinh viên

[1 phút]  /admin/stats: hiển thị số liệu tổng quan
           Kết thúc: tổng kết tech stack, thành viên, những gì đã làm được
```

---

### 3.2 Checklist ngày demo

**Trước demo 30 phút:**

- [ ] Mở sẵn 2 tab: 1 sinh viên (sv001) + 1 admin — đã đăng nhập
- [ ] Kiểm tra seed data còn nguyên (hoạt động chưa hết hạn)
- [ ] Kết nối internet ổn định (Supabase cần mạng)
- [ ] Mở DevTools → Console: không có lỗi đỏ
- [ ] Test luồng check-in một lần trước demo thật
- [ ] Reset trạng thái: nếu sv001 đã check-in hết → dùng sv002 hoặc reset DB

**Ngay khi demo:**

- [ ] Tắt thông báo hệ thống (notification, Slack, Discord)
- [ ] Zoom trình duyệt về 100%
- [ ] Dùng Chrome hoặc Edge (tránh Safari nếu có thể)

---

### 3.3 Câu hỏi thường gặp — chuẩn bị trả lời

**Q: Tại sao không làm app di động?**
→ Project môn học với thời gian giới hạn. Web app responsive đã dùng được trên điện thoại. Native app sẽ là hướng phát triển tiếp theo.

**Q: Điểm có bị gian lận không? Sinh viên tự cộng điểm được không?**
→ Không. Điểm chỉ được cộng qua trigger Supabase khi check-in, hoặc admin nhập thủ công. Sinh viên không có quyền INSERT vào bảng `score_transactions` (RLS chặn).

**Q: Dữ liệu có an toàn không?**
→ Password do Supabase Auth bcrypt hash. RLS đảm bảo sinh viên chỉ đọc/ghi dữ liệu của chính mình. Không lưu secret trong frontend.

**Q: Tại sao không tích hợp hệ thống FTU thật?**
→ FTU không public API. Đây là prototype độc lập phục vụ demo concept. Tích hợp E-Portal là bước tiếp theo nếu được triển khai thật.

**Q: Cơ sở dữ liệu có sát với thực tế FTU không?**
→ Cấu trúc điểm rèn luyện bám theo Quy chế điểm rèn luyện FTU với 5 nhóm, 12 tiêu chí và phân loại Xuất sắc/Tốt/Khá/TB/Yếu.

**Q: Xử lý trường hợp 2 người check-in cùng lúc thế nào?**
→ Constraint `UNIQUE(student_id, event_id)` trong bảng `event_registrations` đảm bảo mỗi sinh viên chỉ check-in 1 lần cho mỗi hoạt động. Race condition được database xử lý.

---

### 3.4 Những gì KHÔNG làm — và lý do

Chuẩn bị giải thích nếu giám khảo hỏi:

| Tính năng không có | Lý do |
|---|---|
| SSO / đăng nhập bằng email FTU | FTU không public SSO API |
| Upload minh chứng | Scope MVP — phức tạp hóa luồng không cần thiết cho demo |
| Notification realtime | Supabase Realtime cần xử lý thêm, không phải core feature |
| QR code check-in | Camera API + UX phức tạp, không đủ thời gian |
| AI recommendation thật | Không cần thiết — rule-based đơn giản đã đủ demo concept |
| Multi-admin / phân quyền phức tạp | 2 role (student/admin) là đủ cho prototype |

---

## Phần 4 — Known Issues (điền trước demo)

> Liệt kê các lỗi biết trước để chủ động khi được hỏi, không bị bất ngờ.

| # | Vấn đề | Ảnh hưởng | Cách xử lý khi demo |
|---|---|---|---|
| 1 | _(ví dụ) Lọc theo nhóm 5 không hiển thị hoạt động_ | Nhỏ | Không filter nhóm 5 khi demo |
| 2 | | | |
| 3 | | | |

---

## Phần 5 — Phân công thành viên

> Điền vào để báo cáo khi giám khảo hỏi ai làm gì.

| Thành viên | Phần phụ trách | Trạng thái |
|---|---|---|
| [Tên 1] | Database schema, Supabase setup, RLS | ☐ Đang làm / ☐ Xong |
| [Tên 2] | React frontend — Student pages (Dashboard, Events, History) | ☐ Đang làm / ☐ Xong |
| [Tên 3] | React frontend — Admin pages + Auth flow | ☐ Đang làm / ☐ Xong |

---

*Cập nhật file này sau mỗi buổi làm việc. Ngày demo, in ra hoặc mở sẵn tab để check.*
