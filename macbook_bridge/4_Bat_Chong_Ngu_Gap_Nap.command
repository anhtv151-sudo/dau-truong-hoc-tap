#!/bin/bash
echo "=========================================================="
echo "   BẬT CHỐNG NGỦ KỂ CẢ KHI GẬP NẮP — MACBOOK 2017"
echo "=========================================================="
echo ""
echo "⚠️ LƯU Ý AN TOÀN:"
echo "  • Chỉ bật chế độ này khi MacBook ĐỂ Ở NHÀ, CẮM SẠC, NƠI THOÁNG MÁT."
echo "  • TUYỆT ĐỐI KHÔNG cho máy vào balo khi đang bật chế độ này (dễ nóng máy!)."
echo "  • Khi muốn mang máy đi làm, bấm đúp file 5_Tat_Chong_Ngu_Gap_Nap.command."
echo ""
echo "👉 Nhập mật khẩu mở khóa MacBook (khi gõ sẽ không hiện dấu * là bình thường):"
sudo pmset -a disablesleep 1
sudo pmset -c sleep 0 tcpkeepalive 1 womp 1
echo ""
echo "📋 Trạng thái hiện tại:"
pmset -g | grep -E "SleepDisabled|sleep|tcpkeepalive"
echo ""
echo "✅ Đã xong! Nếu thấy dòng 'SleepDisabled   1' nghĩa là gập nắp máy vẫn thức!"
read -r -p "Nhấn Enter để đóng..."
