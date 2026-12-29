#!/bin/bash
echo "=========================================================="
echo "   TẮT CHỐNG NGỦ (VỀ MẶC ĐỊNH) — MACBOOK 2017"
echo "=========================================================="
echo ""
echo "👉 Nhập mật khẩu mở khóa MacBook (khi gõ sẽ không hiện dấu * là bình thường):"
sudo pmset -a disablesleep 0
sudo pmset -c sleep 10
echo ""
echo "📋 Trạng thái hiện tại:"
pmset -g | grep -E "SleepDisabled|sleep"
echo ""
echo "✅ Đã khôi phục chế độ ngủ bình thường! Gập nắp là máy tự ngủ an toàn."
read -r -p "Nhấn Enter để đóng..."
