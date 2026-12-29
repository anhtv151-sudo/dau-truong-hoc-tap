#!/bin/bash
cd "$(dirname "$0")" || exit 1
if [ ! -d ".venv" ]; then
  echo "❌ Chưa cài đặt lần đầu. Hãy bấm đúp file 1_Cai_Dat_Lan_Dau.command trước nhé!"
  read -r -p "Nhấn Enter để đóng..."
  exit 1
fi
source .venv/bin/activate
echo "🚀 Đang khởi động Trạm điều khiển MacBook..."
echo "💡 Mẹo: Cắm sạc MacBook. Màn hình có thể TỰ TẮT ĐEN cho bền máy, nhưng CPU & Wi-Fi vẫn thức!"
echo "💡 Nếu muốn GẬP NẮP vẫn chạy: chạy file 4_Bat_Chong_Ngu_Gap_Nap.command trước."
while true; do
  caffeinate -ims python3 bridge.py
  echo "⚠️ Trạm vừa dừng, tự khởi động lại sau 5 giây... (Ctrl+C để thoát hẳn)"
  sleep 5
done
