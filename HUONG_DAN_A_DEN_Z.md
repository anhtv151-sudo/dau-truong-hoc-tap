# Hướng dẫn cài đặt từ A đến Z — Nhiệm Vụ Nhí (dành cho người không rành kỹ thuật)

Bộ ứng dụng này được thiết kế riêng cho nhà bạn:
- **Bố (Samsung S21+)** & **Mẹ (iPhone 15 Pro)**: dùng **1 app duy nhất** để nhắc con, khóa/tắt TV từ công ty, đặt thời khóa biểu, duyệt Xu và chụp/scan báo bài, sách SGK 2026.
- **2 bé (Lớp 1 & Lớp 3)**: học 3 môn **Toán, Tiếng Việt, Tiếng Anh** bám **SGK Thống Nhất 2026 (cả HK1 & HK2)**, xem **Bánh Tư Duy**, trả lời câu hỏi tích Xu đổi giờ xem.
- **MacBook 2017** (để ở nhà, cắm sạc): làm **Trạm điều khiển tổng** nối với **TV Samsung 50 inch (~2019–2020)**.
- **iPad**: cài Web App ra màn hình chính + đặt *Screen Time* 1 lần duy nhất từ **iPhone 15 Pro của Mẹ** để khóa cứng YouTube.

> **Mã PIN mặc định vào mục Bố Mẹ là `1234`** (đã ẩn khỏi màn hình khóa — bạn nên đổi sang 4 số riêng ngay ở Bước 5!).

---

## Cấu trúc thư mục
```text
nhiem-vu-nhi/
├── web/                ← Bộ giao diện Web App (đưa lên mạng ở Bước 2)
├── macbook_bridge/     ← Trạm điều khiển chạy trên MacBook 2017 (Bước 6)
├── supabase/           ← File SQL tạo dữ liệu & 2 hàm AI Scan + Telegram (Bước 1 & 4)
└── HUONG_DAN_A_DEN_Z.md
```

---

## Bước 1 — Tạo "bộ nhớ online" miễn phí trên Supabase (5 phút)
Đây là nơi giúp S21+, iPhone 15 Pro, iPad, TV Samsung và MacBook 2017 nói chuyện với nhau ngay cả khi bạn đang ở công ty.

1. Mở [supabase.com](https://supabase.com) → bấm **Start your project** → đăng nhập bằng Google/GitHub.
2. Bấm **New Project**:
   - **Name:** `nhiem-vu-nhi`
   - **Database Password:** tự đặt 1 mật khẩu (ghi lại để nhớ).
   - **Region:** chọn **Singapore** (gần Việt Nam nhất, chạy siêu nhanh).
   - Bấm **Create new project** → chờ ~1 phút.
3. Nhìn cột trái bấm **SQL Editor** → bấm **New query**.
4. Mở file `supabase/schema.sql` → **copy toàn bộ** → dán vào ô SQL Editor → bấm nút **Run**. Thấy báo `Success` là xong!
5. Lấy 2 thông tin quan trọng (vào **Project Settings** hình bánh răng → **API**):
   - **Project URL** (dạng `https://xxxx.supabase.co`)
   - **anon public key** (dòng chữ rất dài bắt đầu bằng `eyJ...`)
   - Lưu lại 2 dòng này ra ghi chú để dán ở Bước 5 & Bước 6.

---

## Bước 2 — Web App đã lên mạng sẵn rồi! ✅
Bạn **KHÔNG cần tự kéo thả** nữa — link Web App chính thức của nhà bạn là:
- **`https://anhtv151-sudo.github.io/dau-truong-hoc-tap/`**

*(Nếu sau này muốn link ngắn hơn không có `anhtv151-sudo`, bạn chỉ cần import repo GitHub `anhtv151-sudo/dau-truong-hoc-tap` vào Vercel miễn phí.)*

---

## Bước 3 — Cài thành icon app lên 4 thiết bị nhà bạn (5 phút)

1. **Samsung S21+ (Bố):** mở `https://anhtv151-sudo.github.io/dau-truong-hoc-tap/` bằng Chrome → bấm nút `⋮` góc trên → **Thêm vào màn hình chính** → **Cài đặt**.
2. **iPhone 15 Pro (Mẹ):** mở link bằng Safari → bấm nút **Chia sẻ** (ô vuông có mũi tên lên) → **Thêm vào màn hình chính**.
3. **iPad (2 bé):** làm y hệt iPhone 15 Pro!
   - *Chốt khóa YouTube cho iPad (làm 1 lần duy nhất):* Trên **iPhone 15 Pro của Mẹ** vào *Cài đặt → Gia đình → Thời gian sử dụng (Screen Time)* → đặt giới hạn **YouTube = 1 phút/ngày** và thêm **Safari / Nhiệm Vụ Nhí** vào mục *Luôn cho phép*.
4. **TV Samsung 50 inch (2019–2020):** mở ứng dụng **Internet (Trình duyệt)** trên TV → nhập link `https://anhtv151-sudo.github.io/dau-truong-hoc-tap/?mode=tv` → bấm **Thêm vào Dấu trang / Ghim ra Trang chủ**.

---

## Bước 4 — Bật kết nối trong App & đổi mã PIN riêng (2 phút)
1. Mở app **Nhiệm Vụ Nhí** trên điện thoại Bố (hoặc Mẹ).
2. Bấm nút **Bố Mẹ** góc trên → nhập mã PIN mặc định **`1234`**.
3. Vào tab **⚙️ Cài đặt**:
   - Dán **Supabase Project URL** và **Supabase Anon Public Key** (ở Bước 1).
   - Đặt **Mã gia đình** khó đoán hơn một chút (ví dụ `giadinhminh2026` — nhớ dùng chung mã này cho cả máy Bố, Mẹ, iPad, TV và MacBook!).
   - Bấm **Lưu & Đồng bộ ngay**.
4. Ngay bên dưới, đổi **tên 2 bé** và **đổi mã PIN 4 số riêng** của bố mẹ → bấm **Lưu hồ sơ & PIN**.

*(Làm tương tự Bước 4.3 trên máy Mẹ, iPad và TV Samsung 1 lần duy nhất để cả 4 máy kết nối chung.)*

---

## Bước 5 — (Tùy chọn) Bật Scan ảnh AI tạo Bánh Tư Duy & Telegram Bot

### A. Bật Scan ảnh báo bài / sách SGK 2026 bằng Gemini (miễn phí)
*(Nếu chưa làm bước này, nút **Scan AI** vẫn hoạt động ở chế độ **Demo** và nút **Giao thẳng báo bài Zalo (không cần AI)** dùng được ngay lập tức!)*
1. Vào [aistudio.google.com/apikey](https://aistudio.google.com/apikey) → bấm **Create API Key** → copy key.
2. Trên Supabase Dashboard → **Edge Functions** → **Secrets** → thêm secret tên `GEMINI_API_KEY` dán key vừa copy.
3. Tạo 1 Edge Function tên `scan-lesson`, dán nội dung file `supabase/functions/scan-lesson/index.ts` vào → bấm **Deploy**.

### B. Bật báo tin qua Telegram (để khi con xin đổi Xu là máy Bố & Mẹ rung ngay)
1. Mở Telegram tìm **`@BotFather`** → gửi `/newbot` → đặt tên bot → copy **Bot Token**.
2. Tìm **`@userinfobot`** (cả máy Bố & Mẹ bấm Start) để lấy số **Chat ID** của 2 người.
3. Trên Supabase → **Edge Functions → Secrets** thêm:
   - `TELEGRAM_BOT_TOKEN` = token từ BotFather
   - `TELEGRAM_CHAT_IDS` = `ID_CUA_BO,ID_CUA_ME`
4. Deploy hàm `send-telegram` từ file `supabase/functions/send-telegram/index.ts`.
5. Trong app **Bố Mẹ → Cài đặt** đổi mục *Báo về Telegram Bot?* sang **Đang bật**.

---

## Bước 6 — Bật Trạm điều khiển trên MacBook 2017 (làm 1 lần, 5 phút)

1. Mở trình duyệt trên **MacBook 2017**, tải gói **`macbook_bridge_cho_mac_2017.zip`** tại:
   - **`https://github.com/anhtv151-sudo/dau-truong-hoc-tap/raw/main/macbook_bridge_cho_mac_2017.zip`**
   - Nháy đúp file zip để giải nén ra thư mục **`macbook_bridge`** ở **Desktop (Màn hình nền)**.
2. **Bật TV Samsung 50 inch lên** và đảm bảo **MacBook 2017 đang chung 1 Wi-Fi với TV**.
3. Mở thư mục `macbook_bridge`, **bấm đúp** file **`1_Cai_Dat_Lan_Dau.command`**.
   - *Nếu macOS chặn ("không mở được vì nhà phát triển không xác định"):* bấm **Chuột phải** vào file → chọn **Mở (Open)** → bấm **Mở (Open)** lần nữa!
   - *Nếu báo thiếu Python 3:* tải Python bản 3.10/3.11 từ [python.org/downloads/macos](https://www.python.org/downloads/macos/) cài xong rồi bấm lại file.
   - *Nếu Mac không tự cho chạy quyền thực thi:* mở app **Terminal**, gõ `chmod +x ` rồi kéo cả 3 file `.command` thả vào cửa sổ Terminal, nhấn **Enter**.
4. Làm theo 5 câu hỏi tiếng Việt trên màn hình:
   - Script sẽ **tự dò IP TV Samsung** cho bạn nhìn thấy luôn!
   - Khi TV hiện bảng hỏi *"Cho phép thiết bị Tram MacBook NhiemVuNhi điều khiển?"* → cầm remote TV bấm **Cho phép (Allow)**.
   - Chọn `y` để bắn thử màn hình **Cảnh báo đỏ** lên TV xem tận mắt!
5. Từ giờ, để trạm hoạt động 24/7:
   - **Cắm sạc MacBook 2017**, để nơi thoáng mát.
   - Bấm đúp file **`2_Chay_Tram_Dieu_Khien.command`** (màn hình có thể tự tắt đen cho bền máy & đỡ nóng, nhưng CPU và Wi-Fi vẫn thức nhờ `caffeinate -ims`).
   - *(Hoặc bấm đúp **`3_Tu_Chay_Khi_Mo_May.command`** để cứ bật máy lên là tự chạy ngầm).*
   - **Nếu bạn muốn GẬP NẮP MacBook 2017 mà vẫn không bị ngủ:**
     - **Cách 1 (khuyến nghị, có sẵn):** bấm đúp **`4_Bat_Chong_Ngu_Gap_Nap.command`** (nhập mật khẩu Mac 1 lần — khi thấy `SleepDisabled 1` là gập nắp vẫn chạy!). *Lưu ý: lúc nào muốn bỏ máy vào balo mang đi làm, PHẢI bấm đúp **`5_Tat_Chong_Ngu_Gap_Nap.command`** để máy ngủ lại bình thường kẻo nóng máy!*
     - **Cách 2 (giao diện chuột dễ nhìn):** tải app miễn phí **Amphetamine** trên Mac App Store (hỗ trợ macOS 10.11 trở lên), mở phiên chạy không giới hạn và bỏ tick *"Allow system sleep when display is closed"*.
   - Trên điện thoại Bố (S21+) & Mẹ (iPhone 15 Pro), nhìn góc trên app sẽ thấy chấm xanh **`● Trạm MacBook Online`**.

---

## Cách xử lý lỗi thường gặp (dành cho người mới)

| Tình huống | Cách xử lý nhanh |
|---|---|
| **Chỉnh System Preferences mà MacBook 2017 vẫn ngủ** | Cài đặt giao diện của macOS 12 chỉ chặn ngủ tự động khi **mở nắp**. Muốn **gập nắp vẫn thức**, chạy **`4_Bat_Chong_Ngu_Gap_Nap.command`** (hoặc dùng app **Amphetamine**). Còn nếu mở nắp, `2_Chay_Tram_Dieu_Khien.command` đã tự chạy `caffeinate -ims` sẵn! |
| **Modem FPT khởi động lại làm TV đổi IP** | Trạm `bridge.py` mới đã có **tự dò lại IP TV Samsung** sau vài lần mất kết nối và tự lưu IP mới vào `.env`! |
| **App báo "Chưa thấy MacBook"** | Kiểm tra MacBook 2017 có đang cắm sạc, kết nối Wi-Fi và đang chạy file `2_Chay_Tram_Dieu_Khien.command` không. Kiểm tra `FAMILY_CODE` trong `.env` và trên điện thoại có giống nhau không. |
| **TV Samsung không hiện nút "Cho phép"** | Trên TV vào *Cài đặt → Tổng quát → Trình quản lý thiết bị ngoài → Trình quản lý kết nối thiết bị → Danh sách thiết bị*, xóa mục bị chặn rồi chạy lại bước `--pair`. |
| **TV mở trình duyệt nhưng vào trang chủ thay vì đúng lời nhắc** | Do một số firmware TV 2019–2020 bỏ qua tham số link phụ — chỉ cần ghim link app của bạn làm **Trang chủ của trình duyệt TV**, app sẽ tự đọc lời nhắc mới nhất từ Supabase và bật màn đỏ ngay! |
| **Lỡ gửi 10 lệnh lúc MacBook mất mạng** | Trạm `bridge.py` tự bỏ qua mọi lệnh cũ quá **3 phút (`expired`)**, tránh tình trạng mở máy lên bị dội liên tiếp 10 màn hình khóa cũ! |
| **Muốn nạp thêm đề thi từ `taphuan.nxbgd.vn`** | Tải PDF SGK/VBT từ `taphuan.nxbgd.vn` → gửi lên Gemini/ChatGPT với câu lệnh *"Chuyển bài này thành JSON gồm title, grade (g1/g3), questions (q, opts, ans, hint)"* → dán vào mục **Bố Mẹ → Lịch & Đề → Nạp bộ đề JSON**. |
| **Bảo mật mã gia đình** | Nên dùng **mã gia đình dài/riêng** (script cài đặt sẽ tự gợi ý ngẫu nhiên `giadinh_xxxxxx`) và không đăng công khai cặp link web + mã gia đình. Đổi mã PIN mặc định `1234` ngay lần đầu. |
| **Quên mã PIN 4 số** | Vào Supabase → **Table Editor → family_states** → sửa giá trị `"pin"` bên trong `state_json` về `"1234"`. |
| **Bé cố tình mở lại YouTube khi đang khóa** | Chế độ canh chừng (`WATCHDOG_ENABLED=1`) trên MacBook 2017 sẽ tự phát hiện (nếu đời TV hỗ trợ) và đá lại vào màn hình cảnh báo đỏ sau vài giây. Nếu muốn chặn tuyệt đối giờ ngủ, bấm thêm nút **Tắt TV Samsung ngay** (hoặc bật lịch **Hi FPT** ngắt Wi-Fi TV ban đêm!). |
