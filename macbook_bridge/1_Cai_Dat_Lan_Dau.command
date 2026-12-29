#!/bin/bash
cd "$(dirname "$0")" || exit 1
echo "=========================================================="
echo "   CÀI ĐẶT TRẠM ĐIỀU KHIỂN NHIỆM VỤ NHÍ (MACBOOK 2017)"
echo "=========================================================="
echo ""

if ! command -v python3 >/dev/null 2>&1; then
  echo "❌ Máy chưa có Python 3."
  echo "Hãy mở trình duyệt tải Python 3 từ https://www.python.org/downloads/macos/ (chọn bản 3.10 hoặc 3.11 tương thích macOS 12), cài xong rồi bấm đúp lại file này nhé!"
  read -r -p "Nhấn Enter để đóng..."
  exit 1
fi

echo "✅ Tìm thấy: $(python3 --version)"
echo "⏳ Đang tạo môi trường & cài thư viện điều khiển TV Samsung..."
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip -q
pip install -r requirements.txt

echo ""
echo "📡 Đang tự dò TV Samsung trong Wi-Fi nhà bạn (hãy chắc chắn TV đang BẬT)..."
python3 bridge.py --scan
echo ""

read -r -p "1) Dán SUPABASE_URL (vd https://abc.supabase.co): " SUPA_URL
read -r -p "2) Dán SUPABASE_ANON_KEY: " SUPA_KEY
RAND_CODE="giadinh_$(openssl rand -hex 3 2>/dev/null || echo 2026)"
read -r -p "3) Nhập mã gia đình riêng (Enter để dùng ${RAND_CODE}): " FAM_CODE
FAM_CODE="${FAM_CODE:-$RAND_CODE}"
read -r -p "4) Nhập IP TV Samsung vừa thấy ở trên (vd 192.168.1.50): " TV_IP
DEFAULT_APP_URL="https://anhtv151-sudo.github.io/dau-truong-hoc-tap/"
read -r -p "5) Link Web App (Enter để dùng sẵn ${DEFAULT_APP_URL}): " APP_URL
APP_URL="${APP_URL:-$DEFAULT_APP_URL}"

cat > .env <<EOF
SUPABASE_URL=${SUPA_URL}
SUPABASE_ANON_KEY=${SUPA_KEY}
FAMILY_CODE=${FAM_CODE}
SAMSUNG_TV_IP=${TV_IP}
APP_URL=${APP_URL}
WATCHDOG_ENABLED=1
FALLBACK_POWER_OFF=0
EOF

echo ""
echo "✅ Đã lưu cấu hình vào file .env!"
echo "👉 Bước tiếp theo: nhìn lên TV Samsung và bấm 'CHO PHÉP / ALLOW' trên remote..."
python3 bridge.py --pair

echo ""
read -r -p "Bạn có muốn bắn thử màn hình Cảnh Báo Đỏ lên TV ngay bây giờ? (y/n): " DO_TEST
if [[ "$DO_TEST" == "y" || "$DO_TEST" == "Y" ]]; then
  python3 bridge.py --test-alert
fi

echo ""
echo "🎉 XONG! Từ giờ bạn chỉ cần bấm đúp file 2_Chay_Tram_Dieu_Khien.command là trạm chạy."
read -r -p "Nhấn Enter để đóng..."
