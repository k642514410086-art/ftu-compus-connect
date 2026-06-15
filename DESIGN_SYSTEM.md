# DESIGN_SYSTEM.md — Hệ thống thiết kế
# FTU Campus Connect

---

## 1. Nguyên tắc thiết kế

| Nguyên tắc | Mô tả |
|---|---|
| **Rõ ràng** | Sinh viên thấy điểm và hành động cần làm ngay, không phải đọc tìm |
| **Tin cậy** | Giao diện trông chính thức, xứng với bộ nhận diện FTU |
| **Đơn giản** | Không thêm element trang trí nếu không truyền tải thông tin |
| **Nhất quán** | Cùng loại thông tin → cùng cách hiển thị ở mọi trang |

---

## 2. Màu sắc

### Bảng màu chính

```
Primary         #C8102E   ████  Đỏ FTU — CTA, active states, badge quan trọng
Primary Dark    #A3001B   ████  Hover của primary
Primary Light   #FDECEA   ████  Background nhẹ khi cần highlight vùng liên quan đến primary

Background      #F8F9FA   ████  Nền toàn app
Surface         #FFFFFF   ████  Card, sidebar, modal
Border          #E5E7EB   ████  Đường kẻ, viền card

Text Primary    #1A1A1A   ████  Heading, nội dung chính
Text Secondary  #6B7280   ████  Label phụ, placeholder, ghi chú
Text Disabled   #9CA3AF   ████  Trạng thái disabled

Success         #16A34A   ████  +điểm, check-in thành công, đã hoàn thành
Success Light   #F0FDF4   ████  Background toast success
Warning         #D97706   ████  Cảnh báo, sắp hết chỗ
Error           #DC2626   ████  Lỗi, -điểm, vi phạm
Error Light     #FEF2F2   ████  Background toast error
Info            #2563EB   ████  Thông tin trung tính
Info Light      #EFF6FF   ████  Background toast info
```

### Màu cho 5 nhóm điểm (dùng trong progress bar và badge)

```
Nhóm 1 — Học tập            #2563EB   ████  Blue
Nhóm 2 — Chấp hành nội quy  #7C3AED   ████  Purple
Nhóm 3 — Chính trị - XH     #C8102E   ████  Red (đồng bộ brand FTU)
Nhóm 4 — Ý thức công dân    #0891B2   ████  Cyan
Nhóm 5 — Thành tích         #D97706   ████  Amber
```

### CSS Variables (đặt trong `:root`)

```css
:root {
  --color-primary:         #C8102E;
  --color-primary-dark:    #A3001B;
  --color-primary-light:   #FDECEA;

  --color-bg:              #F8F9FA;
  --color-surface:         #FFFFFF;
  --color-border:          #E5E7EB;

  --color-text-primary:    #1A1A1A;
  --color-text-secondary:  #6B7280;
  --color-text-disabled:   #9CA3AF;

  --color-success:         #16A34A;
  --color-success-light:   #F0FDF4;
  --color-warning:         #D97706;
  --color-error:           #DC2626;
  --color-error-light:     #FEF2F2;
  --color-info:            #2563EB;
  --color-info-light:      #EFF6FF;

  --color-group-1:         #2563EB;
  --color-group-2:         #7C3AED;
  --color-group-3:         #C8102E;
  --color-group-4:         #0891B2;
  --color-group-5:         #D97706;
}
```

---

## 3. Typography

### Font

```
Font family:  Inter, -apple-system, BlinkMacSystemFont, sans-serif
```
> Lý do chọn Inter: tải nhanh từ Google Fonts, hỗ trợ tiếng Việt tốt, rõ ràng ở mọi kích thước.

### Thang kích thước (type scale)

```
xs    12px / 16px line-height  →  Label badge, caption phụ
sm    14px / 20px line-height  →  Metadata, placeholder, helper text
base  16px / 24px line-height  →  Nội dung chính, body text
lg    18px / 28px line-height  →  Heading card, section header
xl    20px / 28px line-height  →  Heading trang phụ
2xl   24px / 32px line-height  →  Heading trang chính
3xl   30px / 36px line-height  →  Số lớn (tổng điểm, số thống kê)
```

### Font weight

```
400  Regular   →  Body text, metadata
500  Medium    →  Label, tab active, navbar item
600  Semibold  →  Card title, section heading
700  Bold      →  Heading trang, CTA nổi bật, điểm số lớn
```

### Tailwind classes tương đương

```
text-xs     / text-sm / text-base / text-lg / text-xl / text-2xl / text-3xl
font-normal / font-medium / font-semibold / font-bold
```

---

## 4. Spacing

Hệ thống spacing dựa trên bội số 4px.

```
4px   →  gap rất nhỏ (icon + text)
8px   →  padding nhỏ trong badge, tag
12px  →  padding nội card nhỏ
16px  →  padding card, khoảng cách giữa elements
20px  →  gap giữa sections nhỏ
24px  →  padding card thông thường
32px  →  khoảng cách section lớn
40px  →  margin top/bottom của page sections
```

---

## 5. Border Radius

```
sm    4px   →  Badge, tag, input
md    8px   →  Card nhỏ, button
lg    12px  →  Card thông thường
xl    16px  →  Card lớn, modal
full  9999px →  Pill badge, avatar
```

---

## 6. Shadow

```
sm   0 1px 2px rgba(0,0,0,0.05)                           →  Input focus ring, tag nhỏ
md   0 4px 6px -1px rgba(0,0,0,0.07)                      →  Card thông thường
lg   0 10px 15px -3px rgba(0,0,0,0.08)                    →  Dropdown, tooltip
xl   0 20px 25px -5px rgba(0,0,0,0.1)                     →  Modal, sidebar mobile
```

---

## 7. Components

### 7.1 Button

**4 variants — dùng đúng ngữ cảnh:**

```
Primary    [  Đăng ký tham gia  ]   bg: #C8102E, text: white
           Dùng cho: 1 action chính duy nhất trên mỗi màn hình

Secondary  [  Xem chi tiết  ]        bg: white, border: #E5E7EB
           Dùng cho: action phụ, không phải action chính

Danger     [  Hủy đăng ký  ]         bg: white, border: #DC2626, text: #DC2626
           Dùng cho: hành động hủy, xóa

Ghost      [  ← Quay lại  ]          bg: transparent, text: #6B7280
           Dùng cho: navigation, cancel
```

**3 sizes:**

```
sm   px-3 py-1.5  text-sm   →  Trong card, table
md   px-4 py-2    text-base →  Thông thường (mặc định)
lg   px-6 py-3    text-lg   →  CTA lớn trên màn hình chi tiết
```

**States:**

```
Default   →  Như trên
Hover     →  Primary: bg #A3001B  |  Others: bg #F9FAFB
Loading   →  Disabled + spinner icon
Disabled  →  opacity-50, cursor-not-allowed
```

**CSS mẫu cho Primary Button:**

```css
.btn-primary {
  background-color: var(--color-primary);
  color: white;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: background-color 0.15s;
}
.btn-primary:hover {
  background-color: var(--color-primary-dark);
}
.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

---

### 7.2 Card

**Card thông thường:**
```
background:    white
border-radius: 12px
border:        1px solid #E5E7EB
padding:       24px
box-shadow:    0 4px 6px -1px rgba(0,0,0,0.07)
```

**Card hoạt động (event card):**
- Có border-left 4px màu theo nhóm điểm
- Badge nhóm góc trên phải
- Hover: shadow tăng nhẹ + cursor pointer

**Card điểm (score card):**
- 5 card nhỏ ngang nhau
- Header: màu nhóm, tên nhóm, điểm hiện tại / max
- Body: progress bar

---

### 7.3 Badge / Tag

```
Nhóm điểm:    rounded-full  px-2 py-0.5  text-xs font-medium
              bg: màu nhóm (opacity 15%)  text: màu nhóm (đậm hơn)
              Ví dụ Nhóm 3: bg #FDECEA, text #C8102E

Trạng thái đăng ký:
  Đã đăng ký:  bg #EFF6FF  text #2563EB  [✓ Đã đăng ký]
  Đã check-in: bg #F0FDF4  text #16A34A  [✓ Đã check-in]
  Hôm nay:     bg #FEF3C7  text #D97706  [⚡ Hôm nay]
  Đủ chỗ:      bg #F3F4F6  text #6B7280  [Đã đủ người]
```

---

### 7.4 Progress Bar

```
Container: bg #E5E7EB, border-radius: 9999px, height: 8px
Fill:      màu theo nhóm điểm, border-radius: 9999px
           width: (currentScore / maxScore) * 100%

Ví dụ Nhóm 1 — Học tập (16/20 = 80%):
┌────────────────────────────────────────┐
│ ████████████████████████████████░░░░░ │  bg #2563EB, 80%
└────────────────────────────────────────┘
```

---

### 7.5 Input

```
border:        1px solid #E5E7EB
border-radius: 8px
padding:       8px 12px
font-size:     16px
background:    white

Focus:   border-color: #C8102E, box-shadow: 0 0 0 3px rgba(200,16,46,0.1)
Error:   border-color: #DC2626
```

---

### 7.6 Toast / Notification

**Vị trí:** Góc trên bên phải, z-index cao, tự mất sau 3 giây.

```
Success  bg #F0FDF4  border-l-4 #16A34A  text #14532D
         ✅ Check-in thành công! +5 điểm vào mục 4.1

Error    bg #FEF2F2  border-l-4 #DC2626  text #7F1D1D
         ❌ Đã xảy ra lỗi. Vui lòng thử lại.

Info     bg #EFF6FF  border-l-4 #2563EB  text #1E3A5F
         ℹ️ Đã đăng ký thành công!
```

---

### 7.7 Sidebar

```
width:         240px (desktop) | 0px (mobile, slide-in khi toggle)
background:    white
border-right:  1px solid #E5E7EB
padding:       24px 16px

Logo section:  logo + tên app, padding-bottom: 24px, border-bottom
Nav items:     icon + text, padding: 8px 12px, border-radius: 8px
  Default:     text #6B7280, hover: bg #F9FAFB
  Active:      bg #FDECEA, text #C8102E, font-weight: 500
User section:  tên, mã SV, nút logout — bottom of sidebar
```

---

### 7.8 Xếp loại điểm — Bảng quy đổi

```
90 – 100  →  Xuất sắc   badge: #FEF3C7 / #D97706  (Amber)
80 – 89   →  Tốt         badge: #F0FDF4 / #16A34A  (Green)
70 – 79   →  Khá         badge: #EFF6FF / #2563EB  (Blue)
60 – 69   →  Trung bình  badge: #F3F4F6 / #6B7280  (Gray)
0  – 59   →  Yếu         badge: #FEF2F2 / #DC2626  (Red)
```

---

## 8. Layout

### Desktop (≥ 768px)
```
┌──────────┬──────────────────────────────────────────┐
│ Sidebar  │  Content Area                            │
│ 240px    │  flex: 1                                 │
│ fixed    │  padding: 32px                           │
│          │  max-width: 1200px                       │
└──────────┴──────────────────────────────────────────┘
```

### Mobile (< 768px)
```
┌──────────────────────────────────────────┐
│  Header: logo + hamburger icon           │
├──────────────────────────────────────────┤
│  Content Area                            │
│  padding: 16px                           │
├──────────────────────────────────────────┤
│  Bottom Nav: 4 icon (Dashboard/Events/   │
│  History/Profile)                        │
└──────────────────────────────────────────┘
Sidebar xuất hiện dạng drawer overlay khi nhấn hamburger
```

### Grid cho score cards (5 nhóm)
```
Desktop:  grid-template-columns: repeat(3, 1fr)  (2+2+1 hoặc tùy)
Tablet:   repeat(2, 1fr)
Mobile:   repeat(1, 1fr)
gap:      16px
```

---

## 9. Icons

Sử dụng **Lucide React** (nhẹ, nhất quán, free).

```bash
npm install lucide-react
```

**Icon map cho app:**

```
Dashboard          LayoutDashboard
Hoạt động          Calendar
Lịch sử điểm       ClockHistory hoặc History
Hồ sơ              User
Đăng xuất          LogOut
Tìm kiếm           Search
Cộng điểm          TrendingUp
Trừ điểm           TrendingDown
Check-in           CheckCircle
Đăng ký            UserPlus
Địa điểm           MapPin
Ngày giờ           Clock
Sức chứa           Users
Cài đặt (admin)    Settings
Thống kê (admin)   BarChart2
Tạo mới            Plus
Sửa                Pencil
Xóa                Trash2
Thành công         CheckCircle2
Lỗi                AlertCircle
Cảnh báo           AlertTriangle
```

---

## 10. Animation & Transition

Giữ nhẹ nhàng, không distract người dùng.

```css
/* Dùng cho hầu hết transitions */
transition: all 0.15s ease;

/* Progress bar fill */
transition: width 0.5s ease-in-out;

/* Toast vào/ra */
@keyframes slideIn {
  from { transform: translateX(100%); opacity: 0; }
  to   { transform: translateX(0);    opacity: 1; }
}

/* Skeleton loading */
@keyframes shimmer {
  0%   { background-position: -200% 0; }
  100% { background-position:  200% 0; }
}
.skeleton {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
```

---

## 11. Loading States

Mọi async action đều phải có loading state. Không để UI đứng im.

```
Button loading:   Thay text bằng spinner icon + text "Đang xử lý..."
Page loading:     Skeleton cards (màu xám mờ, shimmer animation)
Data fetching:    Skeleton list items
Submit form:      Disable form + button loading
```

---

## 12. Responsive Checklist

Trước khi demo, kiểm tra trên Chrome DevTools:

- [ ] iPhone SE (375px): Sidebar ẩn, bottom nav hiển thị
- [ ] iPad (768px): Sidebar thu nhỏ hoặc ẩn, layout 2 cột
- [ ] Desktop (1280px): Sidebar đầy đủ, grid đẹp
- [ ] Score cards không bị tràn text trên mobile
- [ ] Buttons đủ to (min 44px) để tap trên điện thoại
- [ ] Form inputs không bị zoom trên iOS (font-size ≥ 16px)
