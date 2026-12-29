#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Trạm điều khiển tổng Nhiệm Vụ Nhí — chạy trên MacBook 2017 (macOS 12+, Python 3.8+).
Kết nối điện thoại Bố (S21+) & Mẹ (iPhone 15 Pro) qua Supabase -> điều khiển
TV Samsung 50" (Tizen 2019–2020) qua Wi-Fi nội bộ (cổng 8001/8002).
"""

import argparse
import concurrent.futures
import datetime as dt
import os
import socket
import sys
import time
import urllib.parse
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import requests

try:
    from samsungtvws import SamsungTVWS
except ImportError:
    SamsungTVWS = None

BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"
TOKEN_FILE = BASE_DIR / "tv_token.txt"

YOUTUBE_APP_ID = "111299001912"
BROWSER_APP_ID = "org.tizen.browser"


def load_env(path: Path) -> Dict[str, str]:
    data: Dict[str, str] = {}
    if not path.exists():
        return data
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        data[k.strip()] = v.strip().strip('"').strip("'")
    return data


def log(msg: str) -> None:
    now = dt.datetime.now().strftime("%H:%M:%S")
    print(f"[{now}] {msg}", flush=True)


def get_local_subnet_prefix() -> str:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        parts = ip.split(".")
        return ".".join(parts[:3])
    except Exception:
        return "192.168.1"


def probe_samsung_ip(ip: str) -> Optional[Tuple[str, str]]:
    try:
        r = requests.get(f"http://{ip}:8001/api/v2/", timeout=0.9)
        if r.status_code == 200:
            info = r.json()
            name = info.get("device", {}).get("name") or info.get("name") or "Samsung Smart TV"
            return ip, name
    except Exception:
        return None
    return None


def scan_samsung_tvs() -> List[Tuple[str, str]]:
    prefix = get_local_subnet_prefix()
    log(f"Đang dò TV Samsung trong mạng Wi-Fi {prefix}.1 → {prefix}.254 ...")
    found: List[Tuple[str, str]] = []
    ips = [f"{prefix}.{i}" for i in range(1, 255)]
    with concurrent.futures.ThreadPoolExecutor(max_workers=40) as ex:
        for res in ex.map(probe_samsung_ip, ips):
            if res:
                found.append(res)
    return found


def check_tv_status(tv_ip: str) -> Tuple[bool, str]:
    """Trả về (tv_online, power_state)."""
    try:
        r = requests.get(f"http://{tv_ip}:8001/api/v2/", timeout=1.5)
        if r.status_code == 200:
            info = r.json()
            power = info.get("device", {}).get("PowerState") or info.get("device", {}).get("powerState") or "on"
            return True, str(power).lower()
    except Exception:
        pass
    return False, "off"


def is_youtube_running(tv_ip: str) -> bool:
    """Một số đời TV Samsung 2019–2020 cho biết app đang chạy qua cổng 8001/8002."""
    for scheme, port in (("http", 8001), ("https", 8002)):
        try:
            r = requests.get(
                f"{scheme}://{tv_ip}:{port}/api/v2/applications/{YOUTUBE_APP_ID}",
                timeout=1.4,
                verify=False,
            )
            if r.status_code == 200:
                data = r.json()
                return bool(data.get("running") and data.get("visible"))
        except Exception:
            continue
    return False


class MacBookTvBridge:
    def __init__(self, env: Dict[str, str]) -> None:
        self.supa_url = env.get("SUPABASE_URL", "").rstrip("/")
        self.supa_key = env.get("SUPABASE_ANON_KEY", "")
        self.family_code = env.get("FAMILY_CODE", "nhaminh01").strip()
        self.tv_ip = env.get("SAMSUNG_TV_IP", "").strip()
        self.app_url = env.get("APP_URL", "").strip()
        self.watchdog_enabled = env.get("WATCHDOG_ENABLED", "1") == "1"
        self.fallback_power_off = env.get("FALLBACK_POWER_OFF", "0") == "1"
        self.last_heartbeat = 0.0
        self.last_watchdog = 0.0
        self.last_sched_minute = ""
        self.last_expired_timer_g3: Optional[float] = None
        self.lock_active = False
        self.lock_message = "Hết giờ xem rồi! Con đi học bài nhé!"
        self.cached_state: Dict = {}

    def headers(self, extra: Optional[Dict[str, str]] = None) -> Dict[str, str]:
        h = {
            "apikey": self.supa_key,
            "Authorization": f"Bearer {self.supa_key}",
            "Content-Type": "application/json",
        }
        if extra:
            h.update(extra)
        return h

    def make_tv(self, timeout: int = 8) -> "SamsungTVWS":
        if SamsungTVWS is None:
            raise RuntimeError("Chưa cài thư viện samsungtvws. Hãy chạy 1_Cai_Dat_Lan_Dau.command trước!")
        return SamsungTVWS(
            host=self.tv_ip,
            port=8002,
            token_file=str(TOKEN_FILE),
            timeout=timeout,
            name="Tram MacBook NhiemVuNhi",
        )

    def pair_tv(self) -> bool:
        if not self.tv_ip:
            log("Chưa có SAMSUNG_TV_IP trong file .env!")
            return False
        log(f"Đang gửi yêu cầu ghép đôi tới TV Samsung ({self.tv_ip})...")
        log("👉 Hãy nhìn lên TV và bấm 'CHO PHÉP / ALLOW' trên remote nhé!")
        try:
            tv = self.make_tv(timeout=30)
            tv.open()
            time.sleep(1.5)
            tv.close()
            if TOKEN_FILE.exists():
                log("✅ Ghép đôi thành công! Đã lưu token vào tv_token.txt")
            else:
                log("✅ Đã kết nối TV (đời TV này không cần lưu token riêng).")
            return True
        except Exception as e:
            log(f"❌ Ghép đôi chưa thành công: {e}")
            log("Kiểm tra: TV đã bật chưa? MacBook và TV có chung 1 Wi-Fi không?")
            return False

    def open_url_on_tv(self, target_url: str) -> bool:
        try:
            tv = self.make_tv(timeout=8)
            tv.open()
            try:
                tv.run_app(BROWSER_APP_ID, app_type="NATIVE_LAUNCH", meta_tag=target_url)
            except Exception:
                # Dự phòng cho một số firmware khác
                tv.open_browser(target_url)
            tv.close()
            return True
        except Exception as e:
            log(f"⚠️ Không mở được trình duyệt TV: {e}")
            if self.fallback_power_off:
                self.send_tv_power_off()
            return False

    def send_tv_power_off(self) -> bool:
        online, power = check_tv_status(self.tv_ip)
        if not online or power in ("off", "standby"):
            log("TV đang tắt sẵn rồi, không bấm nút nguồn kẻo bật lại.")
            return True
        try:
            tv = self.make_tv(timeout=6)
            tv.shortcuts().power()
            tv.close()
            return True
        except Exception as e:
            log(f"⚠️ Không tắt được TV: {e}")
            return False

    def send_tv_key(self, action: str) -> bool:
        try:
            tv = self.make_tv(timeout=6)
            sc = tv.shortcuts()
            if action == "MUTE":
                sc.mute()
            elif action == "VOL_DOWN":
                for _ in range(3):
                    sc.volume_down()
                    time.sleep(0.18)
            elif action == "HOME":
                sc.home()
            tv.close()
            return True
        except Exception as e:
            log(f"⚠️ Lỗi gửi phím {action}: {e}")
            return False

    def build_app_url(self, base: str, params: Dict[str, str]) -> str:
        root = (base or self.app_url).strip()
        if not root:
            return ""
        root = root.split("?")[0]
        return f"{root}?{urllib.parse.urlencode(params)}"

    def execute_command(self, cmd: Dict) -> Tuple[str, str]:
        name = cmd.get("command", "")
        payload = cmd.get("payload") or {}
        app_base = payload.get("app_url") or self.app_url
        log(f"📩 Nhận lệnh từ điện thoại bố mẹ: {name}")

        if name == "LOCK_ALERT":
            msg = str(payload.get("message") or self.lock_message)
            self.lock_active = True
            self.lock_message = msg
            url = self.build_app_url(app_base, {"mode": "alert", "msg": msg, "tv": "1"})
            ok = self.open_url_on_tv(url) if url else self.send_tv_power_off()
            return ("done" if ok else "error", f"Opened lock alert ({url})" if ok else "TV unreachable")

        if name == "UNLOCK":
            self.lock_active = False
            return ("done", "Unlocked")

        if name == "OPEN_QUIZ":
            self.lock_active = False
            grade = payload.get("grade", "g3")
            url = self.build_app_url(app_base, {"mode": "quiz", "grade": grade, "tv": "1"})
            ok = self.open_url_on_tv(url) if url else False
            return ("done" if ok else "error", f"Opened quiz {grade}" if ok else "Missing APP_URL or TV error")

        if name == "POWER_OFF":
            ok = self.send_tv_power_off()
            return ("done" if ok else "error", "Power off sent" if ok else "TV power off failed")

        if name in ("MUTE", "VOL_DOWN", "HOME"):
            ok = self.send_tv_key(name)
            return ("done" if ok else "error", f"Key {name} sent" if ok else f"Key {name} failed")

        return ("error", f"Unknown command: {name}")

    def save_tv_ip_to_env(self, new_ip: str) -> None:
        try:
            if not ENV_PATH.exists():
                return
            lines = ENV_PATH.read_text(encoding="utf-8").splitlines()
            replaced = False
            out = []
            for ln in lines:
                if ln.strip().startswith("SAMSUNG_TV_IP="):
                    out.append(f"SAMSUNG_TV_IP={new_ip}")
                    replaced = True
                else:
                    out.append(ln)
            if not replaced:
                out.append(f"SAMSUNG_TV_IP={new_ip}")
            ENV_PATH.write_text("\n".join(out) + "\n", encoding="utf-8")
            log(f"💾 Đã tự cập nhật IP TV mới vào .env: {new_ip}")
        except Exception as e:
            log(f"⚠️ Không ghi được IP mới vào .env: {e}")

    def rediscover_tv_ip(self) -> Optional[str]:
        tvs = scan_samsung_tvs()
        if tvs:
            new_ip, name = tvs[0]
            if new_ip != self.tv_ip:
                log(f"🔄 Phát hiện TV đổi IP ({self.tv_ip} → {new_ip}, {name})")
                self.tv_ip = new_ip
                self.save_tv_ip_to_env(new_ip)
            return new_ip
        return None

    def mark_command(self, cmd_id: int, status: str, result: str) -> None:
        try:
            url = f"{self.supa_url}/rest/v1/tv_commands?id=eq.{cmd_id}"
            requests.patch(
                url,
                headers=self.headers({"Prefer": "return=minimal"}),
                json={
                    "status": status,
                    "result": result[:300],
                    "executed_at": dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00", "Z"),
                },
                timeout=6,
            )
        except Exception as e:
            log(f"⚠️ Không cập nhật trạng thái lệnh #{cmd_id}: {e}")

    def send_heartbeat(self) -> None:
        online, power = check_tv_status(self.tv_ip) if self.tv_ip else (False, "unknown")
        if not online:
            miss = getattr(self, "_tv_miss", 0) + 1
            self._tv_miss = miss
            if miss >= 4 and miss % 4 == 0:
                found_ip = self.rediscover_tv_ip()
                if found_ip:
                    online, power = check_tv_status(found_ip)
                    self._tv_miss = 0
        else:
            self._tv_miss = 0

        try:
            url = f"{self.supa_url}/rest/v1/family_states?on_conflict=family_code"
            payload = {
                "family_code": self.family_code,
                "bridge_heartbeat": dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00", "Z"),
                "tv_online": online,
                "tv_power": power,
            }
            requests.post(
                url,
                headers=self.headers({"Prefer": "resolution=merge-duplicates,return=minimal"}),
                json=payload,
                timeout=6,
            )
            # Đọc lại trạng thái khóa và lịch tự động từ Cloud
            r = requests.get(
                f"{self.supa_url}/rest/v1/family_states?family_code=eq.{urllib.parse.quote(self.family_code)}&select=state_json",
                headers=self.headers(),
                timeout=6,
            )
            if r.status_code == 200 and r.json():
                st = r.json()[0].get("state_json") or {}
                self.cached_state = st
                rl = st.get("remoteLock") or {}
                self.lock_active = bool(rl.get("active"))
                if rl.get("message"):
                    self.lock_message = str(rl.get("message"))
        except Exception as e:
            log(f"⚠️ Lỗi heartbeat Supabase: {e}")

    def check_auto_schedule(self) -> None:
        if not self.cached_state:
            return
        now = dt.datetime.now()
        hhmm = now.strftime("%H:%M")
        if hhmm == self.last_sched_minute:
            return
        self.last_sched_minute = hhmm

        pw_until = self.cached_state.get("parentWatchUntil")
        if pw_until and pw_until > time.time() * 1000:
            return

        weekday = now.isoweekday()  # 1 = T2 ... 7 = CN
        schedules = self.cached_state.get("schedules") or {}
        for grade in ("g1", "g3"):
            for item in schedules.get(grade) or []:
                if item.get("autoLock") and item.get("time") == hhmm:
                    days = item.get("days") or [1, 2, 3, 4, 5, 6, 7]
                    if weekday in days:
                        msg = f"Đến giờ rồi ({hhmm}): {item.get('title', 'Học bài thôi con ơi!')}"
                        log(f"⏰ Tự động nhắc theo TKB: {msg}")
                        url = self.build_app_url(self.app_url, {"mode": "alert", "msg": msg, "tv": "1"})
                        self.open_url_on_tv(url)
                        return

    def check_active_timers(self) -> None:
        if not self.cached_state:
            return
        now_ms = time.time() * 1000
        pw_until = self.cached_state.get("parentWatchUntil")
        if pw_until and pw_until > now_ms:
            return
        timers = self.cached_state.get("activeTimers") or {}
        end_g3 = timers.get("g3")
        if not isinstance(end_g3, (int, float)) or end_g3 <= 0:
            return
        if end_g3 == self.last_expired_timer_g3:
            return
        # Chỉ tự khóa khi vừa hết hạn (tránh khóa nhầm dữ liệu cũ quá 12 tiếng khi mới bật máy)
        if now_ms >= end_g3 and (now_ms - end_g3) <= 12 * 3600 * 1000:
            self.last_expired_timer_g3 = end_g3
            p3_name = ((self.cached_state.get("profiles") or {}).get("g3") or {}).get("name") or "Bé Lớp 3"
            msg = f"Đã hết giờ xem TV của {p3_name}! Con nghỉ mắt và quay lại học bài nhé!"
            log(f"⏰ Hết giờ đổi Xu trên TV ({p3_name}) → tự khóa TV Samsung!")
            self.lock_active = True
            self.lock_message = msg
            # Cập nhật lại state_json trên Supabase để điện thoại Bố Mẹ đồng bộ
            updated_state = dict(self.cached_state)
            updated_timers = dict(timers)
            updated_timers["g3"] = None
            updated_state["activeTimers"] = updated_timers
            updated_state["remoteLock"] = {
                "active": True,
                "message": msg,
                "updatedAt": int(now_ms),
                "target": "all",
            }
            self.cached_state = updated_state
            try:
                url = f"{self.supa_url}/rest/v1/family_states?family_code=eq.{urllib.parse.quote(self.family_code)}"
                requests.patch(
                    url,
                    headers=self.headers({"Prefer": "return=minimal"}),
                    json={
                        "state_json": updated_state,
                        "updated_at": dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00", "Z"),
                    },
                    timeout=6,
                )
            except Exception as e:
                log(f"⚠️ Không cập nhật được trạng thái hết giờ lên Supabase: {e}")
            alert_url = self.build_app_url(self.app_url, {"mode": "alert", "msg": msg, "tv": "1"})
            if alert_url:
                self.open_url_on_tv(alert_url)
            else:
                self.send_tv_power_off()

    def run_watchdog(self) -> None:
        if not self.watchdog_enabled or not self.lock_active or not self.tv_ip:
            return
        pw_until = self.cached_state.get("parentWatchUntil")
        if pw_until and pw_until > time.time() * 1000:
            return
        online, power = check_tv_status(self.tv_ip)
        if online and power == "on" and is_youtube_running(self.tv_ip):
            log("🛡️ Phát hiện bé mở lại YouTube khi đang khóa → tự đẩy lại màn cảnh báo đỏ!")
            url = self.build_app_url(self.app_url, {"mode": "alert", "msg": self.lock_message, "tv": "1"})
            self.open_url_on_tv(url)

    def is_command_stale(self, cmd: Dict, max_age_sec: int = 180) -> bool:
        created = cmd.get("created_at")
        if not created:
            return False
        try:
            ts = dt.datetime.fromisoformat(str(created).replace("Z", "+00:00"))
            age = (dt.datetime.now(dt.timezone.utc) - ts).total_seconds()
            return age > max_age_sec
        except Exception:
            return False

    def poll_commands(self) -> None:
        url = (
            f"{self.supa_url}/rest/v1/tv_commands"
            f"?family_code=eq.{urllib.parse.quote(self.family_code)}"
            f"&status=eq.pending&order=created_at.asc&limit=5"
        )
        r = requests.get(url, headers=self.headers(), timeout=6)
        if r.status_code != 200:
            return
        for cmd in r.json():
            if self.is_command_stale(cmd):
                log(f"⏭️ Bỏ qua lệnh cũ quá 3 phút (#{cmd['id']}: {cmd.get('command')})")
                self.mark_command(cmd["id"], "expired", "Expired (>180s)")
                continue
            status, result = self.execute_command(cmd)
            self.mark_command(cmd["id"], status, result)

    def run_forever(self) -> None:
        if not self.supa_url or not self.supa_key or "YOUR_PROJECT" in self.supa_url:
            log("❌ Chưa điền SUPABASE_URL và SUPABASE_ANON_KEY trong file .env!")
            sys.exit(1)
        log("==========================================================")
        log("🚀 Trạm điều khiển MacBook 2017 đang chạy!")
        log(f"   • Mã gia đình: {self.family_code}")
        log(f"   • TV Samsung : {self.tv_ip or '(Chưa cấu hình)'}")
        log(f"   • Watchdog   : {'BẬT' if self.watchdog_enabled else 'TẮT'}")
        log("   • Giữ cửa sổ này mở (hoặc thu nhỏ). Đừng gập nắp MacBook!")
        log("==========================================================")

        while True:
            now = time.time()
            try:
                if now - self.last_heartbeat >= 15:
                    self.send_heartbeat()
                    self.last_heartbeat = now
                self.poll_commands()
                self.check_active_timers()
                self.check_auto_schedule()
                if now - self.last_watchdog >= 12:
                    self.run_watchdog()
                    self.last_watchdog = now
            except KeyboardInterrupt:
                log("Đã dừng Trạm điều khiển.")
                break
            except Exception as e:
                log(f"⚠️ Lỗi tạm thời (sẽ tự thử lại): {e}")
            time.sleep(2.2)


def main() -> None:
    try:
        import urllib3
        urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
    except Exception:
        pass

    parser = argparse.ArgumentParser(description="Trạm điều khiển Nhiệm Vụ Nhí cho MacBook 2017")
    parser.add_argument("--scan", action="store_true", help="Tự dò địa chỉ IP TV Samsung trong Wi-Fi nhà")
    parser.add_argument("--pair", action="store_true", help="Ghép đôi 1 lần với TV Samsung 50 inch")
    parser.add_argument("--test-alert", action="store_true", help="Thử mở màn hình cảnh báo đỏ trên TV")
    args = parser.parse_args()

    if args.scan:
        tvs = scan_samsung_tvs()
        if not tvs:
            print("Không tìm thấy TV Samsung nào. Hãy đảm bảo TV đang BẬT và chung Wi-Fi với MacBook!")
        else:
            print("\nTìm thấy TV Samsung:")
            for ip, name in tvs:
                print(f"  → IP: {ip}  ({name})")
        return

    env = load_env(ENV_PATH)
    bridge = MacBookTvBridge(env)

    if args.pair:
        bridge.pair_tv()
        return

    if args.test_alert:
        url = bridge.build_app_url(bridge.app_url, {"mode": "alert", "msg": "Thử nghiệm Trạm MacBook thành công!", "tv": "1"})
        print(f"Đang gửi lệnh mở: {url}")
        ok = bridge.open_url_on_tv(url)
        print("✅ Xong!" if ok else "❌ Chưa mở được TV.")
        return

    bridge.run_forever()


if __name__ == "__main__":
    main()
