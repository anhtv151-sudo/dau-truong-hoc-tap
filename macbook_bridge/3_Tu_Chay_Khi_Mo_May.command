#!/bin/bash
DIR="$(cd "$(dirname "$0")" && pwd)"
PLIST="$HOME/Library/LaunchAgents/vn.nhiemvunhi.macbridge.plist"
PY="$DIR/.venv/bin/python3"

if [ ! -x "$PY" ]; then
  echo "❌ Hãy chạy 1_Cai_Dat_Lan_Dau.command trước!"
  read -r -p "Nhấn Enter để đóng..."
  exit 1
fi

mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>vn.nhiemvunhi.macbridge</string>
  <key>ProgramArguments</key>
  <array>
    <string>/usr/bin/caffeinate</string>
    <string>-is</string>
    <string>${PY}</string>
    <string>${DIR}/bridge.py</string>
  </array>
  <key>WorkingDirectory</key>
  <string>${DIR}</string>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>StandardOutPath</key>
  <string>${DIR}/bridge.log</string>
  <key>StandardErrorPath</key>
  <string>${DIR}/bridge.err.log</string>
</dict>
</plist>
EOF

launchctl unload "$PLIST" >/dev/null 2>&1 || true
launchctl load "$PLIST"
echo "✅ Đã bật tự động chạy Trạm điều khiển mỗi khi mở MacBook!"
echo "   (File log xem ở: $DIR/bridge.log)"
echo "   (Muốn tắt tự chạy: launchctl unload $PLIST)"
read -r -p "Nhấn Enter để đóng..."
