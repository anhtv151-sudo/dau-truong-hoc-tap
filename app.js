// =============================================================================
// NHIỆM VỤ NHÍ v5 — ỨNG DỤNG GIA ĐÌNH (SGK 2026 + SCAN AI + TRẠM MACBOOK 2017)
// Hoạt động ngay lập tức ở chế độ Offline Local, tự đồng bộ thời gian thực
// khi nhập Supabase URL & Anon Key trong mục Bố Mẹ -> Cài đặt.
// =============================================================================

(() => {
  const STATE_KEY = "nvn_state_v5";
  const CONFIG_KEY = "nvn_config_v5";
  const urlParams = new URLSearchParams(window.location.search);

  // ---------------------------------------------------------------------------
  // 1. CẤU HÌNH & TRẠNG THÁI MẶC ĐỊNH
  // ---------------------------------------------------------------------------
  const DEFAULT_CONFIG = {
    supabaseUrl: "",
    supabaseKey: "",
    familyCode: "nhaminh01",
    tvMode: urlParams.get("mode") === "tv" || urlParams.get("tv") === "1",
    soundEnabled: true,
    telegramEnabled: false
  };

  const DEFAULT_STATE = {
    pin: "1234",
    pinChanged: false,
    parentWatchUntil: null,
    remoteLock: {
      active: false,
      message: "",
      updatedAt: 0,
      target: "all"
    },
    bridgeStatus: {
      lastSeen: 0,
      tvOnline: false,
      tvPower: "unknown",
      note: "Chưa kết nối Trạm MacBook"
    },
    profiles: {
      g1: { name: "Bé Lớp 1", device: "iPad", coins: 25, streak: 0, lastActiveDate: null, wrongTopics: [] },
      g3: { name: "Bé Lớp 3", device: "TV Samsung", coins: 30, streak: 0, lastActiveDate: null, wrongTopics: [] }
    },
    activeTimers: { g1: null, g3: null },
    baoBai: {
      g1: [
        { id: "bb1", text: "Đọc lại bài ôn tập Tiếng Việt 1", done: false, rewarded: false },
        { id: "bb2", text: "Viết 2 dòng chữ: ghế gỗ, con nghé", done: false, rewarded: false }
      ],
      g3: [
        { id: "bb3", text: "Ôn bảng nhân 7 và bảng chia 8", done: false, rewarded: false },
        { id: "bb4", text: "Làm VBT Toán bài Chu vi hình chữ nhật", done: false, rewarded: false }
      ]
    },
    schedules: structuredClone(window.DEFAULT_SCHEDULES || { g1: [], g3: [] }),
    mindMaps: structuredClone(window.SAMPLE_MINDMAPS || []),
    customQuestions: [],
    extraMissions: [], // Bộ đề import từ file JSON
    redeemRequests: [],
    voiceMessages: [], // Nhắn thoại 2 chiều Bố Mẹ <-> Con (tối đa 12 tin, 4 clip âm thanh mới nhất)
    logs: [
      { time: "Khởi tạo", text: "Sẵn sàng học theo chương trình SGK thống nhất 2026!" }
    ]
  };

  let config = loadJson(CONFIG_KEY, DEFAULT_CONFIG);
  let state = mergeState(loadJson(STATE_KEY, DEFAULT_STATE));

  let view = "home";
  let activeGrade = "g1";
  let activeTerm = "hk1";
  let activeMindMapId = state.mindMaps[0]?.id || null;
  let activeBranchIdx = 0;
  let activeParentTab = "remote";
  let session = null;
  let buddyMood = "idle";
  let buddyLine = "Cùng hoàn thành nhiệm vụ để tích Xu nào!";
  let alertShownForTs = 0;
  let scanFiles = []; // { name, mimeType, dataUrl, base64 }
  let scanDraft = null; // Kết quả preview sau khi scan AI
  let tvFocusIdx = -1;
  let syncBusy = false;
  let isTyping = false;
  let lastLocalAlertDismissed = 0;
  let parentUnlocked = false;
  let audioCtx = null;
  let activeRecorder = null;
  let recordingRole = null; // "parent" | "g1" | "g3" | null
  let recordingTimer = null;
  let isListeningQuiz = false;

  // Áp dụng TV mode nếu có query ?mode=tv
  if (config.tvMode) {
    document.body.classList.add("tv-mode");
  }

  // ---------------------------------------------------------------------------
  // 2. TIỆN ÍCH CƠ BẢN (AN TOÀN HTML, LƯU TRỮ, ÂM THANH, GIỌNG ĐỌC)
  // ---------------------------------------------------------------------------
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      return { ...structuredClone(fallback), ...JSON.parse(raw) };
    } catch {
      return structuredClone(fallback);
    }
  }

  function mergeState(raw) {
    const base = structuredClone(DEFAULT_STATE);
    if (!raw || typeof raw !== "object") return base;
    return {
      ...base,
      ...raw,
      remoteLock: { ...base.remoteLock, ...(raw.remoteLock || {}) },
      bridgeStatus: { ...base.bridgeStatus, ...(raw.bridgeStatus || {}) },
      profiles: {
        g1: { ...base.profiles.g1, ...(raw.profiles?.g1 || {}) },
        g3: { ...base.profiles.g3, ...(raw.profiles?.g3 || {}) }
      },
      activeTimers: { ...base.activeTimers, ...(raw.activeTimers || {}) },
      baoBai: {
        g1: Array.isArray(raw.baoBai?.g1) ? raw.baoBai.g1 : base.baoBai.g1,
        g3: Array.isArray(raw.baoBai?.g3) ? raw.baoBai.g3 : base.baoBai.g3
      },
      schedules: {
        g1: Array.isArray(raw.schedules?.g1) ? raw.schedules.g1 : base.schedules.g1,
        g3: Array.isArray(raw.schedules?.g3) ? raw.schedules.g3 : base.schedules.g3
      },
      mindMaps: Array.isArray(raw.mindMaps) ? raw.mindMaps : base.mindMaps,
      customQuestions: Array.isArray(raw.customQuestions) ? raw.customQuestions : [],
      extraMissions: Array.isArray(raw.extraMissions) ? raw.extraMissions : [],
      redeemRequests: Array.isArray(raw.redeemRequests) ? raw.redeemRequests : [],
      voiceMessages: Array.isArray(raw.voiceMessages) ? raw.voiceMessages.slice(0, 12) : [],
      logs: Array.isArray(raw.logs) ? raw.logs.slice(0, 40) : base.logs
    };
  }

  function saveConfig() {
    try { localStorage.setItem(CONFIG_KEY, JSON.stringify(config)); } catch {}
  }

  function saveState(pushCloud = true) {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch {}
    if (pushCloud && isCloudReady()) {
      pushStateToCloud();
    }
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function todayKey(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function nowLabel() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function dayOfWeekNumber() {
    const d = new Date().getDay();
    return d === 0 ? 7 : d; // 1 = T2 ... 7 = CN
  }

  function addLog(text) {
    state.logs.unshift({ time: nowLabel(), text });
    state.logs = state.logs.slice(0, 40);
  }

  function touchStreak(grade) {
    const prof = state.profiles[grade];
    const today = todayKey(0);
    const yesterday = todayKey(-1);
    if (prof.lastActiveDate === today) return;
    if (prof.lastActiveDate === yesterday) {
      prof.streak = (prof.streak || 0) + 1;
    } else {
      prof.streak = 1;
    }
    prof.lastActiveDate = today;
  }

  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function formatRemaining(endTs) {
    if (!endTs) return null;
    const diff = Math.max(0, Math.floor((endTs - Date.now()) / 1000));
    if (diff <= 0) return null;
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function showToast(msg, ms = 2600) {
    const root = document.getElementById("toast-root");
    if (!root) return;
    root.innerHTML = `<div class="toast anim-in">${esc(msg)}</div>`;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { root.innerHTML = ""; }, ms);
  }

  function ensureAudio(cb) {
    if (!config.soundEnabled) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().then(() => { if (cb) cb(); }).catch(() => {});
      } else if (cb) {
        cb();
      }
    } catch {}
  }

  function playSfx(type) {
    ensureAudio(() => {
      try {
        const now = audioCtx.currentTime;
        const tone = (freq, start, dur, wave = "sine", vol = 0.16) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = wave;
          osc.frequency.setValueAtTime(freq, now + start);
          gain.gain.setValueAtTime(vol, now + start);
          gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + start);
          osc.stop(now + start + dur);
        };
        if (type === "tap") tone(580, 0, 0.055, "sine", 0.08);
        else if (type === "ok") { tone(523, 0, 0.11, "triangle", 0.18); tone(659, 0.08, 0.11, "triangle", 0.18); tone(784, 0.16, 0.2, "triangle", 0.2); }
        else if (type === "err") { tone(260, 0, 0.14, "sine", 0.15); tone(195, 0.11, 0.2, "sine", 0.14); }
        else if (type === "alarm") { tone(440, 0, 0.18, "sawtooth", 0.11); tone(330, 0.2, 0.24, "sawtooth", 0.11); tone(440, 0.48, 0.2, "sawtooth", 0.11); }
        else if (type === "win") { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.08, 0.24, "triangle", 0.18)); }
      } catch {}
    });
  }

  function speakText(text, lang = "vi-VN") {
    if (!config.soundEnabled) return false;
    try {
      if (!("speechSynthesis" in window)) return false;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = lang.startsWith("en") ? 0.88 : 0.94;
      window.speechSynthesis.speak(u);
      return true;
    } catch {
      return false;
    }
  }

  function getSpeechRecognitionCtor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function trimVoiceMessages() {
    if (!Array.isArray(state.voiceMessages)) state.voiceMessages = [];
    state.voiceMessages = state.voiceMessages.slice(0, 12);
    // Chỉ giữ tối đa 4 đoạn ghi âm mới nhất để state_json trên Supabase luôn nhẹ
    let audioKept = 0;
    state.voiceMessages = state.voiceMessages.map((m) => {
      if (m.audioUrl) {
        if (audioKept < 4) {
          audioKept += 1;
          return m;
        }
        return { ...m, audioUrl: null };
      }
      return m;
    });
  }

  function addVoiceMessage(fromRole, text, audioUrl = null) {
    const cleanText = String(text || "").trim();
    if (!cleanText && !audioUrl) return;
    const fromLabel = fromRole === "parent"
      ? "Bố / Mẹ"
      : (state.profiles[fromRole]?.name || (fromRole === "g1" ? "Bé Lớp 1" : "Bé Lớp 3"));
    const msg = {
      id: uid("vm"),
      from: fromRole,
      fromLabel,
      text: cleanText || "🎙️ Tin nhắn thoại",
      audioUrl: audioUrl || null,
      time: nowLabel()
    };
    state.voiceMessages.unshift(msg);
    trimVoiceMessages();
    addLog(`💬 Nhắn thoại từ ${fromLabel}: "${msg.text.slice(0, 60)}"`);
    saveState(true);
    if (fromRole !== "parent") {
      sendTelegramIfEnabled(`🎙️ ${fromLabel} nhắn về: "${msg.text}"`);
    }
    playSfx("ok");
    showToast("📨 Đã gửi lời nhắn!");
    render();
  }

  function dictateIntoInput(inputId, lang = "vi-VN") {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      showToast("Thiết bị/trình duyệt này chưa hỗ trợ chuyển giọng nói thành chữ — hãy gõ chữ hoặc bấm Ghi âm!");
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = lang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      showToast("🎙️ Đang nghe... hãy nói rõ ràng nhé!");
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || "";
        const el = document.getElementById(inputId);
        if (el && transcript) {
          el.value = el.value ? `${el.value} ${transcript}` : transcript;
          showToast(`✅ Đã nghe: "${transcript}"`);
        }
      };
      rec.onerror = () => {
        showToast("⚠️ Không nghe rõ hoặc chưa cấp quyền Micro.");
      };
      rec.start();
    } catch {
      showToast("⚠️ Không mở được Micro trên trình duyệt này.");
    }
  }

  function matchSpokenOption(transcript, opts) {
    const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    const spoken = norm(transcript);
    if (!spoken) return -1;
    // Khớp chữ cái đáp án A/B/C/D
    if (/^(a|dap an a|cau a|so 1|mot|1)$/.test(spoken)) return 0;
    if (/^(b|dap an b|cau b|be|so 2|hai|2)$/.test(spoken) && opts.length >= 2) return 1;
    if (/^(c|dap an c|cau c|xe|so 3|ba|3)$/.test(spoken) && opts.length >= 3) return 2;
    if (/^(d|dap an d|cau d|de|so 4|bon|4)$/.test(spoken) && opts.length >= 4) return 3;
    // Khớp trực tiếp nội dung đáp án
    let bestIdx = -1;
    let bestLen = 0;
    opts.forEach((opt, i) => {
      const o = norm(opt);
      if (!o) return;
      if (spoken.includes(o) || o.includes(spoken)) {
        if (o.length > bestLen) { bestLen = o.length; bestIdx = i; }
      }
    });
    return bestIdx;
  }

  function startQuizVoiceAnswer() {
    if (!session || session.answered || session.finished) return;
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      showToast("Trình duyệt này chưa hỗ trợ Mic trả lời — dùng Safari/Chrome trên iPad hoặc điện thoại nhé!");
      return;
    }
    const q = session.mission.questions[session.idx];
    if (!q) return;
    try {
      const rec = new Ctor();
      rec.lang = q.speakLang || "vi-VN";
      rec.interimResults = false;
      rec.maxAlternatives = 2;
      isListeningQuiz = true;
      render();
      showToast("🎙️ Bé nói đáp án (ví dụ 'A', 'B', hoặc đọc kết quả)...");
      rec.onresult = (ev) => {
        isListeningQuiz = false;
        const transcript = ev.results?.[0]?.[0]?.transcript || "";
        const idx = matchSpokenOption(transcript, q.opts);
        if (idx >= 0) {
          showToast(`🎙️ Nghe được: "${transcript}" → chọn ${["A", "B", "C", "D"][idx]}`);
          answerQuestion(idx);
        } else {
          showToast(`🎙️ Nghe được: "${transcript}" (chưa khớp đáp án, bé bấm chọn nhé!)`);
          render();
        }
      };
      rec.onerror = () => {
        isListeningQuiz = false;
        showToast("⚠️ Không nghe rõ hoặc chưa cấp quyền Micro.");
        render();
      };
      rec.onend = () => {
        if (isListeningQuiz) { isListeningQuiz = false; render(); }
      };
      rec.start();
    } catch {
      isListeningQuiz = false;
      showToast("⚠️ Không mở được Micro trên thiết bị này.");
      render();
    }
  }

  async function toggleVoiceRecord(role) {
    // Nếu đang ghi âm thì bấm lần nữa để dừng & gửi
    if (activeRecorder && activeRecorder.state === "recording") {
      clearTimeout(recordingTimer);
      activeRecorder.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      // Fallback sang đọc thành chữ nếu thiết bị không có MediaRecorder
      dictateIntoInput(role === "parent" ? "remote-msg" : "kid-voice-input", "vi-VN");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : (MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : "");
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 24000 }) : new MediaRecorder(stream);
      activeRecorder = recorder;
      recordingRole = role;
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        clearTimeout(recordingTimer);
        activeRecorder = null;
        recordingRole = null;
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        if (blob.size < 400) {
          showToast("Đoạn ghi âm quá ngắn, thử nói lại nhé!");
          render();
          return;
        }
        if (blob.size > 120000) {
          showToast("Đoạn ghi âm hơi dài — hãy ghi ngắn dưới 8 giây nhé!");
          render();
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          const textInputId = role === "parent" ? "remote-msg" : "kid-voice-input";
          const note = document.getElementById(textInputId)?.value?.trim() || "🎙️ Tin nhắn thoại";
          addVoiceMessage(role, note, reader.result);
        };
        reader.readAsDataURL(blob);
      };
      recorder.start();
      showToast("🔴 Đang ghi âm (tối đa 8 giây) — bấm lần nữa để gửi!");
      render();
      recordingTimer = setTimeout(() => {
        if (activeRecorder && activeRecorder.state === "recording") {
          activeRecorder.stop();
        }
      }, 8000);
    } catch {
      recordingRole = null;
      activeRecorder = null;
      showToast("⚠️ Chưa cấp quyền Micro hoặc trình duyệt TV không hỗ trợ ghi âm.");
      render();
    }
  }

  // ---------------------------------------------------------------------------
  // 3. ĐỒNG BỘ SUPABASE (REST NHẸ — CHẠY TỐT TRÊN TIZEN 2019, IPAD, S21+, 15 PRO)
  // ---------------------------------------------------------------------------
  function isCloudReady() {
    return Boolean(config.supabaseUrl && config.supabaseKey && config.familyCode);
  }

  function supaHeaders() {
    return {
      apikey: config.supabaseKey,
      Authorization: `Bearer ${config.supabaseKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    };
  }

  function cleanUrl(u) {
    return String(u || "").trim().replace(/\/+$/, "");
  }

  async function pushStateToCloud() {
    if (!isCloudReady()) return;
    try {
      const url = `${cleanUrl(config.supabaseUrl)}/rest/v1/family_states?on_conflict=family_code`;
      await fetch(url, {
        method: "POST",
        headers: { ...supaHeaders(), Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({
          family_code: config.familyCode.trim(),
          state_json: state,
          updated_at: new Date().toISOString()
        })
      });
    } catch {}
  }

  async function pullStateFromCloud(forceRender = false) {
    if (!isCloudReady() || syncBusy) return;
    syncBusy = true;
    try {
      const url = `${cleanUrl(config.supabaseUrl)}/rest/v1/family_states?family_code=eq.${encodeURIComponent(config.familyCode.trim())}&select=state_json,bridge_heartbeat,tv_online,tv_power,updated_at`;
      const res = await fetch(url, { headers: supaHeaders() });
      if (!res.ok) return;
      const rows = await res.json();
      if (!Array.isArray(rows) || !rows.length) return;
      const row = rows[0];
      if (row.state_json) {
        const merged = mergeState(row.state_json);
        // Cập nhật trạng thái Trạm MacBook trực tiếp từ cột riêng để tránh xung đột ghi
        merged.bridgeStatus = {
          lastSeen: row.bridge_heartbeat ? Date.parse(row.bridge_heartbeat) : (merged.bridgeStatus?.lastSeen || 0),
          tvOnline: typeof row.tv_online === "boolean" ? row.tv_online : Boolean(merged.bridgeStatus?.tvOnline),
          tvPower: row.tv_power || merged.bridgeStatus?.tvPower || "unknown",
          note: row.bridge_heartbeat ? "Đã kết nối Trạm MacBook" : (merged.bridgeStatus?.note || "Chưa kết nối Trạm MacBook")
        };
        state = merged;
        try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch {}
      }

      // Kiểm tra lệnh khóa đỏ từ xa (không bật đè lên màn hình điều khiển Bố Mẹ)
      if (state.remoteLock?.active && state.remoteLock.updatedAt > lastLocalAlertDismissed) {
        if (alertShownForTs !== state.remoteLock.updatedAt) {
          alertShownForTs = state.remoteLock.updatedAt;
          if (!(parentUnlocked && view === "parent")) {
            showRedAlert(state.remoteLock.message || "Hết giờ xem rồi! Con đi học bài nhé!");
          }
        }
      }

      if (forceRender || (!isTyping && !recordingRole && !isListeningQuiz && view !== "quiz" && !document.getElementById("modal-root").innerHTML)) {
        render();
      }
    } catch {
      // Mạng yếu bỏ qua êm
    } finally {
      syncBusy = false;
    }
  }

  async function sendTvCommand(command, payload = {}) {
    if (command === "LOCK_ALERT") {
      state.remoteLock = {
        active: true,
        message: payload.message || "Hết giờ xem rồi! Con đi học bài nhé!",
        updatedAt: Date.now(),
        target: payload.target || "all"
      };
      alertShownForTs = state.remoteLock.updatedAt;
      addLog(`Gửi lệnh Khóa TV: "${state.remoteLock.message}"`);
      saveState(true);
    } else if (command === "UNLOCK") {
      state.remoteLock = { active: false, message: "", updatedAt: Date.now(), target: "all" };
      addLog("Bố/Mẹ đã gửi lệnh Mở khóa TV");
      saveState(true);
    } else if (command === "OPEN_QUIZ") {
      state.remoteLock = { active: false, message: "", updatedAt: Date.now(), target: "all" };
      addLog(`Chiếu bài tập ${state.profiles[payload.grade || "g3"].name} lên TV`);
      saveState(true);
    } else if (command === "POWER_OFF") {
      addLog("Gửi lệnh Tắt TV Samsung từ xa");
      saveState(true);
    }

    if (!isCloudReady()) {
      showToast("⚠️ Chế độ dùng thử (chưa gắn Supabase): đã cập nhật tại máy này.");
      if (command === "LOCK_ALERT" && config.tvMode) {
        showRedAlert(state.remoteLock.message);
      }
      render();
      return true;
    }

    try {
      const url = `${cleanUrl(config.supabaseUrl)}/rest/v1/tv_commands`;
      const res = await fetch(url, {
        method: "POST",
        headers: supaHeaders(),
        body: JSON.stringify({
          family_code: config.familyCode.trim(),
          command,
          payload: { ...payload, app_url: window.location.origin + window.location.pathname },
          status: "pending"
        })
      });
      if (!res.ok) {
        showToast("❌ Gửi lệnh lên Supabase thất bại — kiểm tra lại Key/SQL.");
        return false;
      }
      showToast("✅ Đã bắn lệnh về Trạm MacBook 2017!");
      sendTelegramIfEnabled(`📡 Lệnh TV: ${command}${payload.message ? ` — "${payload.message}"` : ""}`);
      render();
      return true;
    } catch {
      showToast("❌ Không kết nối được mạng.");
      return false;
    }
  }

  async function sendTelegramIfEnabled(message) {
    if (!isCloudReady() || !config.telegramEnabled) return;
    try {
      await fetch(`${cleanUrl(config.supabaseUrl)}/functions/v1/send-telegram`, {
        method: "POST",
        headers: supaHeaders(),
        body: JSON.stringify({ family_code: config.familyCode.trim(), message })
      });
    } catch {}
  }

  function isBridgeOnline() {
    const ls = state.bridgeStatus?.lastSeen || 0;
    return ls > 0 && Date.now() - ls < 40000;
  }

  // ---------------------------------------------------------------------------
  // 4. MÀN HÌNH CẢNH BÁO ĐỎ & HỘP THOẠI PIN (ĐÃ ẨN MÃ PIN!)
  // ---------------------------------------------------------------------------
  function showRedAlert(reason = "Đã hết giờ xem rồi!") {
    playSfx("alarm");
    speakText(reason, "vi-VN");
    const root = document.getElementById("alert-root");
    root.innerHTML = `
      <div class="red-alert anim-in" role="alertdialog" aria-modal="true">
        <div class="red-alert-badge">⏰ Hết giờ • Lời nhắc của bố mẹ</div>
        <h2>${esc(reason)}</h2>
        <p>Hoàn thành 1 chặng bài tập SGK 2026 để kiếm thêm Xu, hoặc nhờ bố mẹ mở khóa bằng mã PIN.</p>
        <div class="row" style="justify-content:center; margin-top:8px;">
          <button data-alert-action="study" class="btn" style="background:#fff; color:#991B1B; padding:14px 22px; font-size:1rem;">📚 Vào làm bài kiếm Xu</button>
          <button data-alert-action="speak" class="btn" style="background:rgba(255,255,255,0.18); color:#fff; border:1.5px solid rgba(255,255,255,0.45); padding:14px 18px;">🔊 Đọc lại</button>
          <button data-alert-action="pin" class="btn" style="background:#7F1D1D; color:#fff; border:1.5px solid #FCA5A5; padding:14px 18px;">🔑 Bố Mẹ mở khóa</button>
        </div>
      </div>
    `;
  }

  function closeRedAlert() {
    document.getElementById("alert-root").innerHTML = "";
    lastLocalAlertDismissed = Date.now();
  }

  document.getElementById("alert-root").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-alert-action]");
    if (!btn) return;
    playSfx("tap");
    const act = btn.dataset.alertAction;
    if (act === "speak") {
      speakText(state.remoteLock?.message || "Đã hết giờ xem rồi! Con đi học bài nhé!", "vi-VN");
    } else if (act === "study") {
      closeRedAlert();
      view = "home";
      render();
    } else if (act === "pin") {
      openPinModal("Bố Mẹ mở khóa màn hình", () => {
        state.remoteLock = { active: false, message: "", updatedAt: Date.now(), target: "all" };
        addLog("Bố/Mẹ nhập PIN mở khóa cảnh báo đỏ");
        saveState(true);
        closeRedAlert();
        showToast("✅ Đã mở khóa!");
        render();
      });
    }
  });

  function openPinModal(title, onSuccess) {
    let entered = "";
    const root = document.getElementById("modal-root");
    const draw = () => {
      const dots = [0, 1, 2, 3].map(i => `<span class="pin-dot ${i < entered.length ? "filled" : ""}"></span>`).join("");
      root.innerHTML = `
        <div class="modal-backdrop" role="dialog" aria-modal="true">
          <div class="modal-box anim-in">
            <div style="font-size:1.9rem;">🔐</div>
            <h3 style="margin:6px 0 4px; font-size:1.05rem;">${esc(title)}</h3>
            <p style="margin:0; font-size:0.78rem; color:var(--muted);">Nhập mã PIN 4 số của bố mẹ</p>
            <div class="pin-dots">${dots}</div>
            <div class="pin-pad">
              ${[1,2,3,4,5,6,7,8,9].map(n => `<button class="pin-key" data-pin-num="${n}">${n}</button>`).join("")}
              <button class="pin-key" style="font-size:0.86rem;" data-pin-act="cancel">Hủy</button>
              <button class="pin-key" data-pin-num="0">0</button>
              <button class="pin-key" style="font-size:0.86rem;" data-pin-act="del">⌫ Xóa</button>
            </div>
          </div>
        </div>
      `;
    };
    draw();

    const cleanup = () => {
      root.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      root.innerHTML = "";
    };

    const submitDigit = (d) => {
      if (entered.length >= 4) return;
      entered += d;
      draw();
      if (entered.length === 4) {
        setTimeout(() => {
          if (entered === String(state.pin)) {
            playSfx("ok");
            cleanup();
            onSuccess();
          } else {
            playSfx("err");
            showToast("❌ Sai mã PIN!");
            entered = "";
            draw();
          }
        }, 120);
      }
    };

    const onClick = (e) => {
      const numBtn = e.target.closest("[data-pin-num]");
      const actBtn = e.target.closest("[data-pin-act]");
      if (numBtn) { playSfx("tap"); submitDigit(numBtn.dataset.pinNum); }
      else if (actBtn) {
        playSfx("tap");
        if (actBtn.dataset.pinAct === "cancel") cleanup();
        else { entered = entered.slice(0, -1); draw(); }
      } else if (e.target.classList.contains("modal-backdrop")) {
        cleanup();
      }
    };

    const onKey = (e) => {
      if (/^[0-9]$/.test(e.key)) { playSfx("tap"); submitDigit(e.key); }
      else if (e.key === "Backspace") { entered = entered.slice(0, -1); draw(); }
      else if (e.key === "Escape") cleanup();
    };

    root.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
  }

  // ---------------------------------------------------------------------------
  // 5. LOGIC BÀI TẬP, BÁNH TƯ DUY & IMPORT JSON
  // ---------------------------------------------------------------------------
  function getMission(grade, term, subject) {
    const termData = window.MISSIONS?.[grade]?.[term];
    if (!termData) return null;

    if (subject === "tonghop") {
      const t = termData.toan.questions.slice(0, 3);
      const tv = termData.tiengviet.questions.slice(0, 3);
      const ta = termData.tienganh.questions.slice(0, 2);
      const custom = (state.customQuestions || []).filter(q => q.grade === grade && (!q.term || q.term === term)).slice(0, 2);
      return {
        title: `Thi Thử Tổng Hợp ${term.toUpperCase()} (${state.profiles[grade].name})`,
        buddy: "🏆",
        subject: "tonghop",
        storyReward: `Tuyệt vời! ${state.profiles[grade].name} đã chinh phục trọn bộ 3 môn Toán, Tiếng Việt, Tiếng Anh ${term.toUpperCase()}!`,
        questions: [...t, ...tv, ...ta, ...custom]
      };
    }

    const base = termData[subject];
    const custom = (state.customQuestions || []).filter(q => q.grade === grade && q.subject === subject && (!q.term || q.term === term));
    return {
      ...base,
      subject,
      questions: [...base.questions, ...custom]
    };
  }

  function startMission(mission, grade = activeGrade) {
    if (!mission || !mission.questions?.length) {
      showToast("Chưa có câu hỏi cho bài này.");
      return;
    }
    playSfx("tap");
    activeGrade = grade;
    session = {
      mission,
      grade,
      idx: 0,
      correct: 0,
      combo: 0,
      coinsEarned: 0,
      answered: false,
      selectedOpt: null,
      finished: false
    };
    buddyMood = "idle";
    buddyLine = `Bắt đầu "${mission.title}" nào! Cố gắng trả lời đúng liên tiếp để nhận thưởng combo nhé!`;
    view = "quiz";
    render();
    const firstQ = mission.questions[0];
    if (grade === "g1" && firstQ?.speak) {
      speakText(firstQ.speak, firstQ.speakLang || "vi-VN");
    }
  }

  function answerQuestion(optIdx) {
    if (!session || session.answered) return;
    const q = session.mission.questions[session.idx];
    session.answered = true;
    session.selectedOpt = optIdx;
    if (optIdx === q.ans) {
      playSfx("ok");
      session.correct += 1;
      session.combo += 1;
      const bonus = session.combo >= 3 ? 2 : 0;
      session.coinsEarned += 5 + bonus;
      buddyMood = "joy";
      buddyLine = bonus ? `Chuỗi ${session.combo} câu đúng! Thưởng nóng +${5 + bonus} Xu!` : "Chính xác rồi! +5 Xu!";
    } else {
      playSfx("err");
      session.combo = 0;
      buddyMood = "sad";
      buddyLine = "Suýt đúng thôi! Xem gợi ý bên dưới để lần sau nhớ chắc nhé!";
      const subjLabel = { toan: "Toán", tiengviet: "Tiếng Việt", tienganh: "Tiếng Anh", tonghop: "Tổng hợp", mindmap: "Bánh tư duy" }[session.mission.subject] || "Ôn tập";
      const wt = state.profiles[session.grade].wrongTopics;
      if (!wt.includes(subjLabel)) wt.push(subjLabel);
      saveState(true);
    }
    render();
  }

  function nextQuestion() {
    if (!session) return;
    playSfx("tap");
    if (session.idx + 1 < session.mission.questions.length) {
      session.idx += 1;
      session.answered = false;
      session.selectedOpt = null;
      buddyMood = "idle";
      buddyLine = "Câu tiếp theo đến rồi đây!";
      render();
      const q = session.mission.questions[session.idx];
      if (session.grade === "g1" && q?.speak) speakText(q.speak, q.speakLang || "vi-VN");
    } else {
      playSfx("win");
      const prof = state.profiles[session.grade];
      prof.coins += session.coinsEarned;
      touchStreak(session.grade);
      addLog(`${prof.name} xong "${session.mission.title}" (${session.correct}/${session.mission.questions.length} câu, +${session.coinsEarned} Xu)`);
      saveState(true);
      sendTelegramIfEnabled(`🎉 ${prof.name} vừa xong bài "${session.mission.title}" (${session.correct}/${session.mission.questions.length} câu, +${session.coinsEarned} Xu).`);
      session.finished = true;
      buddyMood = "joy";
      buddyLine = "Chiến thắng rồi! Bấm đổi Xu xem TV/iPad nhé!";
      render();
    }
  }

  // Render SVG Bánh Tư Duy tương tác (Radial Mind Map Wheel)
  function renderMindMapSvg(mm, selectedIdx) {
    const cx = 180, cy = 180, rInner = 54, rOuter = 132;
    const branches = mm.branches || [];
    const n = Math.max(branches.length, 1);
    const step = (Math.PI * 2) / n;

    const slices = branches.map((b, i) => {
      const a0 = -Math.PI / 2 + i * step;
      const a1 = a0 + step;
      const x0 = cx + rOuter * Math.cos(a0);
      const y0 = cy + rOuter * Math.sin(a0);
      const x1 = cx + rOuter * Math.cos(a1);
      const y1 = cy + rOuter * Math.sin(a1);
      const ix0 = cx + rInner * Math.cos(a0);
      const iy0 = cy + rInner * Math.sin(a0);
      const ix1 = cx + rInner * Math.cos(a1);
      const iy1 = cy + rInner * Math.sin(a1);
      const largeArc = step > Math.PI ? 1 : 0;
      const d = [
        `M ${ix0} ${iy0}`,
        `L ${x0} ${y0}`,
        `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${x1} ${y1}`,
        `L ${ix1} ${iy1}`,
        `A ${rInner} ${rInner} 0 ${largeArc} 0 ${ix0} ${iy0}`,
        "Z"
      ].join(" ");
      const mid = (a0 + a1) / 2;
      const tx = cx + ((rInner + rOuter) / 2) * Math.cos(mid);
      const ty = cy + ((rInner + rOuter) / 2) * Math.sin(mid);
      const isSel = i === selectedIdx;
      const shortLabel = b.label.length > 15 ? b.label.slice(0, 14) + "…" : b.label;
      return `
        <g class="mm-node" data-mm-branch="${i}">
          <path d="${d}" fill="${esc(b.color || "#0D7A67")}" opacity="${isSel ? 1 : 0.78}" stroke="#fff" stroke-width="${isSel ? 5 : 3}" />
          <text x="${tx}" y="${ty}" fill="#fff" font-size="11.5" font-weight="800" text-anchor="middle" dominant-baseline="middle">${esc(shortLabel)}</text>
        </g>
      `;
    }).join("");

    const centerLines = String(mm.center || mm.title || "Bài học").split("\n").slice(0, 2);
    return `
      <svg class="mindmap-svg" viewBox="0 0 360 360" role="img" aria-label="${esc(mm.title)}">
        <circle cx="${cx}" cy="${cy}" r="${rOuter + 10}" fill="var(--surface-alt)" opacity="0.7" />
        ${slices}
        <circle cx="${cx}" cy="${cy}" r="${rInner - 2}" fill="var(--surface)" stroke="var(--line)" stroke-width="2.5" />
        <text x="${cx}" y="${cy - (centerLines.length > 1 ? 8 : 0)}" fill="var(--ink)" font-size="13" font-weight="800" text-anchor="middle" dominant-baseline="middle">${esc(centerLines[0] || "")}</text>
        ${centerLines[1] ? `<text x="${cx}" y="${cy + 11}" fill="var(--primary)" font-size="11.5" font-weight="700" text-anchor="middle" dominant-baseline="middle">${esc(centerLines[1])}</text>` : ""}
      </svg>
    `;
  }

  // Nén ảnh trước khi gửi lên Gemini API (giúp upload từ S21+ / 15 Pro cực nhanh)
  function compressImageFile(file, maxSide = 1400, quality = 0.8) {
    return new Promise((resolve) => {
      if (file.type === "application/pdf") {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result || "");
          resolve({ name: file.name, mimeType: "application/pdf", dataUrl: "", base64: dataUrl.split(",")[1] || "" });
        };
        reader.readAsDataURL(file);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width, h = img.height;
          if (Math.max(w, h) > maxSide) {
            const scale = maxSide / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          resolve({ name: file.name, mimeType: "image/jpeg", dataUrl, base64: dataUrl.split(",")[1] || "" });
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  // Demo AI parse nếu chưa cấu hình Supabase/Gemini key
  function buildDemoScanResult(grade, subject, pastedText) {
    const lines = String(pastedText || "")
      .split("\n")
      .map(s => s.trim().replace(/^[-•*]\s*/, ""))
      .filter(Boolean);
    const subjName = subject === "toan" ? "Toán" : subject === "tiengviet" ? "Tiếng Việt" : "Tiếng Anh";
    const defaultLines = lines.length
      ? lines
      : [
          `Xem lại bài học ${subjName} hôm nay trong SGK 2026`,
          `Hoàn thành 2 bài tập mẫu trong vở bài tập`,
          `Trả lời lại câu hỏi trong Bánh Tư Duy bên dưới`
        ];
    const palette = ["#0D7A67", "#1D6FA5", "#D47F06", "#C92A2A", "#6C5CE7"];
    const branches = defaultLines.slice(0, 4).map((l, i) => ({
      label: `Ý chính ${i + 1}`,
      color: palette[i % palette.length],
      summary: l,
      example: "Con tự đọc lại to và lấy thêm 1 ví dụ tương tự nhé!"
    }));
    while (branches.length < 3) {
      branches.push({
        label: `Ghi nhớ ${branches.length + 1}`,
        color: palette[branches.length % palette.length],
        summary: `Ôn kỹ phần ${subjName} theo SGK thống nhất 2026.`,
        example: "Viết gọn vào sổ tay hoặc kể lại cho bố mẹ nghe."
      });
    }
    return {
      title: `Bài scan ${subjName} (${state.profiles[grade].name})`,
      grade,
      subject,
      baoBai: defaultLines,
      mindMap: {
        id: uid("mm"),
        grade,
        subject,
        title: `Bánh Tư Duy: ${subjName} — ${nowLabel()}`,
        center: `${subjName}\n${grade === "g1" ? "Lớp 1" : "Lớp 3"}`,
        branches,
        questions: [
          {
            q: `Nhiệm vụ đầu tiên trong bài ${subjName} hôm nay là gì?`,
            speak: `Nhiệm vụ đầu tiên trong bài ${subjName} hôm nay là gì?`,
            opts: [defaultLines[0], "Đi ngủ ngay lập tức", "Xem TV cả buổi tối"],
            ans: 0,
            hint: `Nhiệm vụ đầu tiên là: ${defaultLines[0]}`
          },
          {
            q: "Sau khi đọc xong Bánh Tư Duy, con nên làm gì để nhớ lâu nhất?",
            speak: "Sau khi đọc xong Bánh Tư Duy, con nên làm gì để nhớ lâu nhất?",
            opts: ["Đóng sách quên luôn", "Tự kể lại ý chính và làm câu hỏi", "Chỉ nhìn qua 1 giây"],
            ans: 1,
            hint: "Tự kể lại và làm bài kiểm tra giúp nhớ lâu gấp 3 lần!"
          }
        ]
      }
    };
  }

  async function runAiScan(grade, subject, pastedText) {
    if (!scanFiles.length && !pastedText.trim()) {
      showToast("Hãy chụp/chọn ảnh báo bài, trang SGK, file PDF hoặc dán chữ nhé!");
      return;
    }
    const btn = document.getElementById("btn-run-scan");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Đang đọc bài & tạo Bánh tư duy..."; }

    try {
      if (isCloudReady()) {
        const res = await fetch(`${cleanUrl(config.supabaseUrl)}/functions/v1/scan-lesson`, {
          method: "POST",
          headers: supaHeaders(),
          body: JSON.stringify({
            grade,
            subject,
            text: pastedText,
            files: scanFiles.map(f => ({ mimeType: f.mimeType, base64: f.base64, name: f.name }))
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.mindMap && data?.baoBai) {
            scanDraft = {
              ...data,
              grade,
              subject,
              mindMap: { ...data.mindMap, id: uid("mm"), grade, subject, questions: data.questions || data.mindMap.questions || [] }
            };
            showToast("✅ AI đã tạo xong Báo bài, Bánh tư duy & Câu hỏi!");
            render();
            return;
          }
        }
        showToast("⚠️ Chưa bật Gemini Edge Function — dùng bản mẫu Demo để xem trước!");
      } else {
        showToast("ℹ️ Chưa gắn Supabase/Gemini — tạo bản Demo xem trước.");
      }
      scanDraft = buildDemoScanResult(grade, subject, pastedText);
      render();
    } catch {
      scanDraft = buildDemoScanResult(grade, subject, pastedText);
      showToast("⚠️ Lỗi kết nối AI — đang hiển thị bản Demo xem trước.");
      render();
    }
  }

  // ---------------------------------------------------------------------------
  // 6. CÁC HÀM RENDER GIAO DIỆN
  // ---------------------------------------------------------------------------
  function renderTopBar() {
    const p1 = state.profiles.g1;
    const p3 = state.profiles.g3;
    const bridgeOk = isBridgeOnline();
    const cloudOk = isCloudReady();
    const pwRem = formatRemaining(state.parentWatchUntil);
    const pendingCount = (state.redeemRequests || []).filter(r => r.status === "pending").length;

    return `
      <header class="topbar">
        <button class="brand" data-nav="home">
          <div class="brand-mark">⭐</div>
          <div>
            <h1 class="brand-title">Nhiệm Vụ Nhí</h1>
            <div class="brand-sub">
              <span>SGK Thống Nhất 2026</span>
              <span>•</span>
              <span><span class="status-dot ${cloudOk ? (bridgeOk ? "online" : "offline") : ""}"></span> ${cloudOk ? (bridgeOk ? "Trạm MacBook Online" : "Chưa thấy MacBook") : "Chế độ dùng thử Local"}</span>
              ${cloudOk && bridgeOk ? `<span>• TV: ${state.bridgeStatus.tvOnline ? "Bật" : "Tắt/Chờ"}</span>` : ""}
            </div>
          </div>
        </button>
        <div class="topbar-actions">
          <button class="btn btn-soft btn-sm" data-action="toggle-sound">${config.soundEnabled ? "🔊 Âm thanh" : "🔇 Im lặng"}</button>
          <button class="btn btn-soft btn-sm" data-action="toggle-tv-mode">${config.tvMode ? "📺 TV Mode: BẬT" : "📺 Chế độ TV"}</button>
          <button class="btn btn-primary btn-sm" data-action="open-parent">👨‍👩‍👧 Bố Mẹ${pendingCount ? ` (${pendingCount})` : ""}</button>
        </div>
      </header>

      ${pwRem ? `
        <div class="banner banner-sky" style="margin-bottom:12px;">
          <span>👔 Chế độ <strong>Bố Mẹ xem</strong> đang bật — miễn khóa còn <strong>${pwRem}</strong></span>
          <button class="btn btn-soft btn-sm" data-action="stop-parent-watch">Tắt ngay</button>
        </div>
      ` : ""}

      <div class="kid-strip">
        <button class="kid-pill ${activeGrade === "g1" ? "active" : ""}" data-pick-grade="g1">
          <div>
            <div class="kid-pill-name">🐣 ${esc(p1.name)}</div>
            <div class="kid-pill-meta">📱 ${esc(p1.device)} • ${formatRemaining(state.activeTimers.g1) ? `▶️ ${formatRemaining(state.activeTimers.g1)}` : "🔒 Đang khóa"}</div>
          </div>
          <div style="text-align:right;">
            <div class="coin-badge">🪙 ${p1.coins}</div>
            <div class="streak-badge">🔥 ${p1.streak} ngày</div>
          </div>
        </button>
        <button class="kid-pill ${activeGrade === "g3" ? "active" : ""}" data-pick-grade="g3">
          <div>
            <div class="kid-pill-name">🦁 ${esc(p3.name)}</div>
            <div class="kid-pill-meta">📺 ${esc(p3.device)} • ${formatRemaining(state.activeTimers.g3) ? `▶️ ${formatRemaining(state.activeTimers.g3)}` : "🔒 Đang khóa"}</div>
          </div>
          <div style="text-align:right;">
            <div class="coin-badge">🪙 ${p3.coins}</div>
            <div class="streak-badge">🔥 ${p3.streak} ngày</div>
          </div>
        </button>
      </div>
    `;
  }

  function renderVoiceBox(role, isParentView = false) {
    const msgs = (state.voiceMessages || []).slice(0, isParentView ? 8 : 3);
    const isRecHere = recordingRole === role;
    const inputId = isParentView ? "parent-voice-input" : "kid-voice-input";
    return `
      <section class="card stack" style="gap:10px;">
        <div class="row-between">
          <h3 class="card-title" style="margin:0;">💬 Nhắn thoại 2 chiều ${isParentView ? "(Bố Mẹ ↔ Con)" : "với Bố Mẹ"}</h3>
          ${isParentView && msgs.length ? `<button class="btn btn-danger-soft btn-sm" data-action="clear-vm">Xóa hết</button>` : `<span class="badge">${msgs.length ? `${msgs.length} tin` : "Trống"}</span>`}
        </div>
        ${msgs.length ? `
          <div class="voice-list">
            ${msgs.map(m => `
              <div class="voice-msg ${m.from === "parent" ? "from-parent" : ""}">
                <div class="voice-msg-head">
                  <strong>${m.from === "parent" ? "👨‍👩‍👧" : (m.from === "g1" ? "🐣" : "🦁")} ${esc(m.fromLabel)} • ${esc(m.time)}</strong>
                  <div class="row" style="gap:6px;">
                    <button class="btn btn-soft btn-sm" data-voice-speak="${esc(m.id)}">🔊 Đọc</button>
                    ${isParentView ? `<button class="btn btn-danger-soft btn-sm" data-del-vm="${esc(m.id)}">Xóa</button>` : ""}
                  </div>
                </div>
                <div class="voice-msg-text">${esc(m.text)}</div>
                ${m.audioUrl ? `<audio class="voice-audio" controls preload="metadata" src="${esc(m.audioUrl)}"></audio>` : ""}
              </div>
            `).join("")}
          </div>
        ` : `<p class="card-sub">Chưa có tin nhắn thoại nào. Bấm Mic để nhắn ngắn cho ${isParentView ? "hai con" : "bố mẹ"}!</p>`}
        <div class="field" style="gap:6px;">
          <input id="${inputId}" class="input" type="text" placeholder="${isParentView ? "Nhắn lời dặn cho con (hoặc bấm Mic)..." : "Nhắn bố mẹ (vd: Con xong bài rồi!)..."}" />
          <div class="voice-bar">
            <button class="btn btn-soft btn-sm ${isRecHere ? "btn-recording" : ""}" data-voice-rec="${esc(role)}">${isRecHere ? "⏹ Dừng & Gửi" : "🎙 Ghi âm 8s"}</button>
            <button class="btn btn-soft btn-sm" data-voice-dictate="${inputId}">🗣️ Nói → Chữ</button>
            <button class="btn btn-primary btn-sm" data-voice-send="${esc(role)}" data-voice-input="${inputId}">📨 Gửi${isParentView ? " cho con" : ""}</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderHome() {
    const prof = state.profiles[activeGrade];
    const termObj = window.MISSIONS[activeGrade][activeTerm];
    const baoBai = state.baoBai[activeGrade] || [];
    const todayNum = dayOfWeekNumber();
    const todaySched = (state.schedules[activeGrade] || [])
      .filter(s => !s.days?.length || s.days.includes(todayNum))
      .sort((a, b) => a.time.localeCompare(b.time));
    const latestMm = (state.mindMaps || []).find(m => m.grade === activeGrade) || state.mindMaps[0];
    const extraForKid = (state.extraMissions || []).filter(m => m.grade === activeGrade);

    return `
      <div class="stack anim-in">
        <div class="seg" role="tablist">
          <button class="${activeTerm === "hk1" ? "active" : ""}" data-term="hk1">📘 Học Kỳ 1 (Tuần 1–18)</button>
          <button class="${activeTerm === "hk2" ? "active" : ""}" data-term="hk2">📗 Học Kỳ 2 (Tuần 19–35)</button>
        </div>

        <div class="grid-2">
          <section class="card">
            <div class="row-between" style="margin-bottom:10px;">
              <h2 class="card-title" style="margin:0;">🎯 Nhiệm vụ của ${esc(prof.name)}</h2>
              <span class="badge badge-ok">${activeTerm.toUpperCase()}</span>
            </div>
            <div class="subject-list">
              <button class="subject-row hero" data-start-subject="tonghop">
                <span class="subject-meta"><span class="subject-icon">🏆</span><span>Thi Thử Tổng Hợp ${activeTerm.toUpperCase()}<span class="subject-desc">Kết hợp Toán, Tiếng Việt & Tiếng Anh</span></span></span>
                <span>Bắt đầu →</span>
              </button>
              <button class="subject-row" data-start-subject="toan">
                <span class="subject-meta"><span class="subject-icon">${termObj.toan.buddy}</span><span>${esc(termObj.toan.title)}<span class="subject-desc">${termObj.toan.questions.length} câu • ${esc(termObj.toan.week)}</span></span></span>
                <span>Ôn →</span>
              </button>
              <button class="subject-row" data-start-subject="tiengviet">
                <span class="subject-meta"><span class="subject-icon">${termObj.tiengviet.buddy}</span><span>${esc(termObj.tiengviet.title)}<span class="subject-desc">${termObj.tiengviet.questions.length} câu • ${esc(termObj.tiengviet.week)}</span></span></span>
                <span>Ôn →</span>
              </button>
              <button class="subject-row" data-start-subject="tienganh">
                <span class="subject-meta"><span class="subject-icon">${termObj.tienganh.buddy}</span><span>${esc(termObj.tienganh.title)}<span class="subject-desc">${termObj.tienganh.questions.length} câu • Có đọc nghe</span></span></span>
                <span>Ôn →</span>
              </button>
              ${extraForKid.map(em => `
                <button class="subject-row" data-start-extra="${esc(em.id)}">
                  <span class="subject-meta"><span class="subject-icon">📖</span><span>${esc(em.title)}<span class="subject-desc">${em.questions.length} câu (Từ bộ đề nạp thêm)</span></span></span>
                  <span>Ôn →</span>
                </button>
              `).join("")}
              <button class="subject-row" data-nav="paper">
                <span class="subject-meta"><span class="subject-icon">✏️</span><span>Thực chiến Vở giấy<span class="subject-desc">Làm ra vở, bố mẹ duyệt +20 Xu</span></span></span>
                <span>Mở →</span>
              </button>
            </div>
          </section>

          <div class="stack">
            <section class="card">
              <div class="row-between" style="margin-bottom:8px;">
                <h2 class="card-title" style="margin:0;">📋 Báo bài cô dặn</h2>
                <span class="badge">${baoBai.filter(b => b.done).length}/${baoBai.length} xong</span>
              </div>
              ${baoBai.length ? `
                <ul class="task-list">
                  ${baoBai.map(b => `
                    <li class="task-item ${b.done ? "done" : ""}">
                      <label class="task-check">
                        <input type="checkbox" ${b.done ? "checked" : ""} data-toggle-bb="${esc(b.id)}" />
                        <span>${esc(b.text)}</span>
                      </label>
                    </li>
                  `).join("")}
                </ul>
              ` : `<p class="card-sub">Hôm nay chưa có báo bài. Bố mẹ có thể scan/dán trong mục Bố Mẹ.</p>`}
            </section>

            ${latestMm ? `
              <section class="card">
                <h2 class="card-title">🧠 Bánh Tư Duy gợi ý</h2>
                <p class="card-sub" style="margin-bottom:10px;">${esc(latestMm.title)}</p>
                <div class="row">
                  <button class="btn btn-soft btn-sm" data-open-mm="${esc(latestMm.id)}">Xem sơ đồ & hỏi lại →</button>
                </div>
              </section>
            ` : ""}

            <section class="card">
              <div class="row-between" style="margin-bottom:8px;">
                <h2 class="card-title" style="margin:0;">🗓️ Lịch hôm nay</h2>
                <button class="btn btn-soft btn-sm" data-nav="schedule">Xem cả tuần</button>
              </div>
              ${todaySched.length ? `
                <div class="stack" style="gap:6px;">
                  ${todaySched.slice(0, 4).map(s => `
                    <div class="sched-row">
                      <div class="row" style="gap:8px; flex-wrap:nowrap;">
                        <span class="sched-time">${esc(s.time)}</span>
                        <span>${esc(s.title)}</span>
                      </div>
                      ${s.autoLock ? `<span class="badge badge-warn">Tự khóa</span>` : ""}
                    </div>
                  `).join("")}
                </div>
              ` : `<p class="card-sub">Chưa có lịch cho hôm nay.</p>`}
            </section>
          </div>
        </div>
        ${renderVoiceBox(activeGrade, false)}
      </div>
    `;
  }

  function renderQuiz() {
    if (!session) return renderHome();
    const m = session.mission;
    if (session.finished) {
      return `
        <section class="card anim-in" style="text-align:center; padding:28px 20px;">
          <div style="font-size:3.5rem;" class="anim-joy">${esc(m.buddy || "🏆")}</div>
          <h2 style="margin:8px 0 6px; font-size:1.35rem;">Chiến thắng "${esc(m.title)}"!</h2>
          <p class="card-sub" style="max-width:520px; margin:0 auto 14px;">${esc(m.storyReward || "Con làm rất giỏi! Đã cộng Xu vào tài khoản.")}</p>
          <div class="row" style="justify-content:center; margin-bottom:18px;">
            <span class="badge badge-ok" style="font-size:0.9rem; padding:7px 14px;">✅ Đúng ${session.correct}/${m.questions.length} câu</span>
            <span class="badge badge-warn" style="font-size:0.9rem; padding:7px 14px;">🪙 +${session.coinsEarned} Xu</span>
            <span class="badge" style="font-size:0.9rem; padding:7px 14px;">🔥 Chuỗi ${state.profiles[session.grade].streak} ngày</span>
          </div>
          <div class="row" style="justify-content:center;">
            <button class="btn btn-primary" data-nav="rewards">🎁 Đổi Xu xem TV / iPad</button>
            <button class="btn btn-soft" data-nav="home">🏠 Về trang chủ</button>
          </div>
        </section>
      `;
    }

    const q = m.questions[session.idx];
    const pct = Math.round(((session.idx + 1) / m.questions.length) * 100);
    const labels = ["A", "B", "C", "D"];
    const mascotCls = buddyMood === "joy" ? "anim-joy" : buddyMood === "sad" ? "anim-shake" : "";

    return `
      <section class="card anim-in stack">
        <div class="quiz-head">
          <button class="btn btn-soft btn-sm" data-nav="home">← Thoát</button>
          <span style="font-size:0.82rem; font-weight:700; color:var(--muted);">${esc(m.title)} (${session.idx + 1}/${m.questions.length})</span>
          <span class="coin-badge">${session.combo >= 2 ? `🔥x${session.combo} ` : ""}+${session.coinsEarned} 🪙</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%"></div>
          <span class="progress-buddy" style="left:${Math.min(Math.max(pct, 6), 94)}%">${esc(m.buddy || "⭐")}</span>
        </div>

        <div class="banner banner-sky" style="background:var(--surface-alt); color:var(--ink);">
          <span class="row" style="gap:10px; flex-wrap:nowrap;">
            <span style="font-size:1.75rem;" class="${mascotCls}">${esc(m.buddy || "🦉")}</span>
            <span style="font-size:0.86rem;">${esc(buddyLine)}</span>
          </span>
        </div>

        <div class="quiz-prompt">
          <div class="row-between" style="align-items:flex-start; flex-wrap:wrap; gap:8px;">
            <h2 class="quiz-question" style="flex:1; min-width:200px;">${esc(q.q)}</h2>
            <div class="row" style="gap:6px; flex-shrink:0;">
              ${q.speak ? `<button class="btn btn-soft btn-sm" data-action="speak-q">🔊 Nghe</button>` : ""}
              ${!session.answered ? `<button class="btn btn-soft btn-sm ${isListeningQuiz ? "btn-recording" : ""}" data-action="quiz-mic">${isListeningQuiz ? "🎙 Đang nghe…" : "🎙 Nói đáp án"}</button>` : ""}
            </div>
          </div>
          ${q.visual ? `<div class="quiz-visual">${esc(q.visual)}</div>` : ""}
        </div>

        <div class="opt-grid">
          ${q.opts.map((opt, i) => {
            let cls = "";
            if (session.answered) {
              if (i === q.ans) cls = "correct";
              else if (i === session.selectedOpt) cls = "wrong";
            }
            return `
              <button class="opt-btn ${cls}" data-opt="${i}" ${session.answered ? "disabled" : ""}>
                <span class="opt-key">${labels[i] || i + 1}</span>
                <span>${esc(opt)}</span>
              </button>
            `;
          }).join("")}
        </div>

        ${session.answered ? `
          <div class="banner ${session.selectedOpt === q.ans ? "banner-success" : "banner-amber"}">
            <div style="flex:1; min-width:180px;">
              <strong>${session.selectedOpt === q.ans ? "✅ Tuyệt vời!" : "💡 Gợi ý để nhớ:"}</strong>
              <div style="font-weight:500; margin-top:2px;">${esc(q.hint || "Con xem lại phần này cùng bố mẹ nhé!")}</div>
            </div>
            <button class="btn btn-primary" data-action="next-q">${session.idx + 1 < m.questions.length ? "Câu tiếp →" : "Nhận thưởng 🏆"}</button>
          </div>
        ` : ""}
      </section>
    `;
  }

  function renderPaper() {
    const prof = state.profiles[activeGrade];
    const tasks = window.PAPER_TASKS?.[activeGrade]?.[activeTerm] || [];
    const bb = state.baoBai[activeGrade] || [];
    return `
      <section class="card anim-in stack">
        <div class="row-between">
          <button class="btn btn-soft btn-sm" data-nav="home">← Quay lại</button>
          <span class="badge badge-warn">Thưởng: +20 Xu</span>
        </div>
        <h2 class="card-title" style="font-size:1.2rem;">✏️ Thực chiến Vở giấy — ${esc(prof.name)} (${activeTerm.toUpperCase()})</h2>
        ${bb.length ? `
          <div class="card" style="background:var(--primary-soft); border-color:transparent;">
            <strong style="font-size:0.84rem; color:var(--primary);">📋 Báo bài cô dặn hôm nay:</strong>
            <ul style="margin:6px 0 0; padding-left:18px; font-size:0.88rem;">
              ${bb.map(b => `<li>${esc(b.text)}</li>`).join("")}
            </ul>
          </div>
        ` : ""}
        <div class="card" style="background:var(--bg);">
          <strong style="font-size:0.84rem; color:var(--muted);">Bài luyện gợi ý SGK 2026:</strong>
          <ul style="margin:6px 0 0; padding-left:18px; font-size:0.88rem;">
            ${tasks.map(t => `<li style="margin-bottom:4px;">${esc(t)}</li>`).join("")}
          </ul>
        </div>
        <button class="btn btn-primary btn-block" data-action="approve-paper">👨‍👩‍👧 Con đã làm xong — Bố/Mẹ nhập PIN duyệt +20 Xu</button>
      </section>
    `;
  }

  function renderMindMaps() {
    const list = state.mindMaps || [];
    if (!list.length) {
      return `<section class="card"><p class="card-sub">Chưa có Bánh Tư Duy nào. Bố mẹ vào mục Bố Mẹ → Scan để tạo mới nhé!</p></section>`;
    }
    const mm = list.find(m => m.id === activeMindMapId) || list[0];
    activeMindMapId = mm.id;
    const branches = mm.branches || [];
    if (activeBranchIdx >= branches.length) activeBranchIdx = 0;
    const br = branches[activeBranchIdx];

    return `
      <div class="stack anim-in">
        <div class="row-between">
          <h2 class="card-title" style="margin:0; font-size:1.18rem;">🧠 Bánh Tư Duy & Hỏi Lại</h2>
          <button class="btn btn-soft btn-sm" data-open-scan="1">📷 Scan bài mới</button>
        </div>

        <div class="branch-chips">
          ${list.map(item => `
            <button class="chip ${item.id === mm.id ? "active" : ""}" data-select-mm="${esc(item.id)}">${esc(item.title)}</button>
          `).join("")}
        </div>

        <section class="card">
          <div class="mindmap-wrap">
            ${renderMindMapSvg(mm, activeBranchIdx)}
            <div class="stack">
              <div class="branch-chips" style="margin:0;">
                ${branches.map((b, i) => `
                  <button class="chip ${i === activeBranchIdx ? "active" : ""}" style="${i === activeBranchIdx ? `background:${esc(b.color)}; border-color:${esc(b.color)};` : ""}" data-mm-branch="${i}">${esc(b.label)}</button>
                `).join("")}
              </div>
              ${br ? `
                <div class="branch-detail">
                  <div style="font-size:0.75rem; font-weight:800; color:${esc(br.color || "var(--primary)")}; text-transform:uppercase; letter-spacing:0.04em;">Nhánh ${activeBranchIdx + 1}/${branches.length}</div>
                  <h3 style="margin:4px 0 6px; font-size:1.05rem;">${esc(br.label)}</h3>
                  <p style="margin:0 0 8px; font-size:0.9rem;">${esc(br.summary)}</p>
                  ${br.example ? `<div class="badge badge-ok" style="white-space:normal; padding:6px 10px;">Ví dụ: ${esc(br.example)}</div>` : ""}
                  <div class="row" style="margin-top:12px;">
                    <button class="btn btn-soft btn-sm" data-speak-branch="${activeBranchIdx}">🔊 Đọc nhánh này</button>
                  </div>
                </div>
              ` : ""}
              ${mm.questions?.length ? `
                <button class="btn btn-primary btn-block" data-quiz-mm="${esc(mm.id)}">❓ Hỏi lại ${mm.questions.length} câu kiếm Xu →</button>
              ` : `<p class="card-sub">Bánh tư duy này chưa có câu hỏi kiểm tra.</p>`}
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function renderSchedule() {
    const prof = state.profiles[activeGrade];
    const items = (state.schedules[activeGrade] || []).slice().sort((a, b) => a.time.localeCompare(b.time));
    const dayNames = ["", "T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    const books = window.SGK_LIBRARY?.[activeGrade] || [];

    return `
      <div class="stack anim-in">
        <section class="card">
          <div class="row-between" style="margin-bottom:10px;">
            <h2 class="card-title" style="margin:0;">🗓️ Thời khóa biểu — ${esc(prof.name)}</h2>
            <button class="btn btn-soft btn-sm" data-open-parent-tab="schedule">Sửa lịch (Bố Mẹ)</button>
          </div>
          ${items.length ? `
            <div class="stack" style="gap:8px;">
              ${items.map(s => `
                <div class="sched-row">
                  <div class="row" style="gap:10px;">
                    <span class="sched-time">${esc(s.time)}</span>
                    <div>
                      <div style="font-weight:700;">${esc(s.title)}</div>
                      <div style="font-size:0.74rem; color:var(--muted);">${(s.days || [1,2,3,4,5,6,7]).map(d => dayNames[d]).join(" · ")}</div>
                    </div>
                  </div>
                  ${s.autoLock ? `<span class="badge badge-warn">Tự nhắc/khóa TV</span>` : `<span class="badge">Nhắc nhẹ</span>`}
                </div>
              `).join("")}
            </div>
          ` : `<p class="card-sub">Chưa có lịch trình cho bé.</p>`}
        </section>

        <section class="card">
          <h2 class="card-title">📚 Thư viện SGK Thống Nhất 2026 (${esc(prof.name)})</h2>
          <p class="card-sub" style="margin-bottom:10px;">Mở trực tiếp tài liệu gốc miễn phí trên <strong>taphuan.nxbgd.vn</strong> để tải PDF về scan hoặc tạo bộ đề mới.</p>
          <div class="stack" style="gap:8px;">
            ${books.map(b => `
              <a href="${esc(b.url)}" target="_blank" rel="noopener" class="subject-row" style="text-decoration:none; color:inherit;">
                <span class="subject-meta"><span class="subject-icon">📖</span><span>${esc(b.subject)}<span class="subject-desc">${esc(b.note)}</span></span></span>
                <span class="badge badge-ok">Mở ↗</span>
              </a>
            `).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderRewards() {
    const p1 = state.profiles.g1;
    const p3 = state.profiles.g3;
    const packages = [
      { mins: 15, cost: 15, label: "15 phút xem vui" },
      { mins: 30, cost: 25, label: "30 phút (tiết kiệm)" },
      { mins: 45, cost: 35, label: "45 phút cuối tuần" }
    ];
    return `
      <div class="stack anim-in">
        <div class="grid-2">
          ${["g1", "g3"].map(g => {
            const p = g === "g1" ? p1 : p3;
            const rem = formatRemaining(state.activeTimers[g]);
            return `
              <section class="card stack" style="gap:10px;">
                <div class="row-between">
                  <h2 class="card-title" style="margin:0;">${g === "g1" ? "📱 iPad" : "📺 TV Samsung"} — ${esc(p.name)}</h2>
                  <span class="coin-badge">🪙 ${p.coins}</span>
                </div>
                <div id="timer-${g}" class="badge ${rem ? "badge-ok" : "badge-err"}">${rem ? `▶️ Đang mở: ${rem}` : "🔒 Đang khóa giờ xem"}</div>
                ${packages.map(pkg => `
                  <button class="subject-row ${pkg.mins === 15 ? "hero" : ""}" data-req-redeem="${g}" data-cost="${pkg.cost}" data-mins="${pkg.mins}">
                    <span>▶️ ${pkg.label}</span>
                    <span>${pkg.cost} 🪙</span>
                  </button>
                `).join("")}
                <button class="btn btn-soft btn-sm btn-block" data-direct-redeem="${g}" data-cost="15" data-mins="15">🔑 Bố Mẹ duyệt PIN mở ngay 15p</button>
              </section>
            `;
          }).join("")}
        </div>

        <section class="card row-between">
          <div>
            <div style="font-weight:800; font-size:0.92rem;">👔 Chế độ Bố Mẹ xem phim / bóng đá</div>
            <div class="card-sub">Miễn khóa tự động trong 2 tiếng hoặc thử nghiệm màn cảnh báo đỏ.</div>
          </div>
          <div class="row">
            <button class="btn btn-soft btn-sm" data-action="start-parent-watch">Miễn khóa 2 giờ</button>
            <button class="btn btn-danger-soft btn-sm" data-action="test-alert">🚨 Thử cảnh báo đỏ</button>
          </div>
        </section>
      </div>
    `;
  }

  function renderParent() {
    const p1 = state.profiles.g1;
    const p3 = state.profiles.g3;
    const bridgeOk = isBridgeOnline();
    const pendingReqs = (state.redeemRequests || []).filter(r => r.status === "pending");

    return `
      <div class="stack anim-in">
        <div class="row-between">
          <h2 style="margin:0; font-size:1.2rem;">👨‍👩‍👧 Điều Khiển Tổng (Bố Mẹ)</h2>
          <button class="btn btn-soft btn-sm" data-nav="home">← Thoát</button>
        </div>

        <div class="seg">
          <button class="${activeParentTab === "remote" ? "active" : ""}" data-ptab="remote">📺 TV & Nhắc</button>
          <button class="${activeParentTab === "scan" ? "active" : ""}" data-ptab="scan">📷 Scan AI</button>
          <button class="${activeParentTab === "schedule" ? "active" : ""}" data-ptab="schedule">🗓️ Lịch & Đề</button>
          <button class="${activeParentTab === "settings" ? "active" : ""}" data-ptab="settings">⚙️ Cài đặt</button>
        </div>

        ${state.remoteLock?.active ? `
          <div class="banner banner-danger">
            <span>🚨 <strong>Đang KHÓA TV:</strong> "${esc(state.remoteLock.message)}"</span>
            <button class="btn btn-soft btn-sm" data-tv-cmd="UNLOCK">Mở khóa ngay</button>
          </div>
        ` : ""}

        ${pendingReqs.length ? `
          <section class="card" style="background:var(--amber-soft); border-color:var(--amber);">
            <h3 class="card-title" style="color:var(--amber);">🔔 Yêu cầu đổi Xu đang chờ (${pendingReqs.length})</h3>
            <div class="stack" style="gap:8px;">
              ${pendingReqs.map(r => `
                <div class="row-between" style="background:var(--surface); padding:10px 12px; border-radius:10px;">
                  <div style="font-size:0.86rem;">
                    <strong>${esc(state.profiles[r.grade]?.name || r.grade)}</strong> xin đổi <strong>${r.cost} Xu → ${r.mins} phút</strong> (${esc(state.profiles[r.grade]?.device || "")})
                  </div>
                  <div class="row" style="gap:6px;">
                    <button class="btn btn-primary btn-sm" data-approve-req="${esc(r.id)}">Duyệt</button>
                    <button class="btn btn-danger-soft btn-sm" data-reject-req="${esc(r.id)}">Từ chối</button>
                  </div>
                </div>
              `).join("")}
            </div>
          </section>
        ` : ""}

        ${activeParentTab === "remote" ? `
          <section class="card stack">
            <div class="row-between">
              <h3 class="card-title" style="margin:0;">📡 Trạm MacBook 2017 & TV Samsung 50"</h3>
              <span class="badge ${bridgeOk ? "badge-ok" : "badge-err"}">${bridgeOk ? "● Trạm Online" : "○ Chưa nối MacBook"}</span>
            </div>
            <div class="field">
              <label for="remote-msg">Lời nhắn hiện trên màn hình khóa TV (con sẽ nghe & đọc thấy)</label>
              <div class="row" style="gap:8px; flex-wrap:nowrap;">
                <input id="remote-msg" class="input" style="flex:1;" type="text" value="${esc(state.remoteLock.message || window.QUICK_REMINDERS[0])}" placeholder="Ví dụ: Hết giờ! Hai anh em đi dọn nhà ngay!" />
                <button class="btn btn-soft btn-sm" type="button" data-voice-dictate="remote-msg" style="flex-shrink:0;">🎙️ Nói</button>
              </div>
            </div>
            <div class="branch-chips" style="margin:0;">
              ${window.QUICK_REMINDERS.map(r => `<button class="chip" data-quick-msg="${esc(r)}">${esc(r.slice(0, 32))}${r.length > 32 ? "…" : ""}</button>`).join("")}
            </div>
            <div class="remote-grid">
              <button class="btn btn-danger" data-tv-cmd="LOCK_ALERT">🚨 Khóa TV & Hiện Cảnh Báo</button>
              <button class="btn btn-primary" data-tv-cmd="UNLOCK">✅ Mở khóa TV</button>
              <button class="btn btn-sky" data-tv-cmd="OPEN_QUIZ" data-tv-grade="g1">📚 Chiếu bài Bé Lớp 1 lên TV</button>
              <button class="btn btn-sky" data-tv-cmd="OPEN_QUIZ" data-tv-grade="g3">📚 Chiếu bài Bé Lớp 3 lên TV</button>
              <button class="btn btn-soft" data-tv-cmd="POWER_OFF">⏻ Tắt TV Samsung ngay</button>
              <button class="btn btn-soft" data-tv-cmd="MUTE">🔇 Tắt/Bật tiếng TV</button>
              <button class="btn btn-soft" data-tv-cmd="VOL_DOWN">🔉 Giảm âm lượng</button>
              <button class="btn btn-soft" data-tv-cmd="HOME">🏠 Bấm nút Home TV</button>
            </div>
            <p class="card-sub">Mẹo: khi bạn ở công ty, chỉ cần bấm nút trên S21+ hoặc iPhone 15 Pro → lệnh đi qua Supabase về <strong>MacBook 2017 ở nhà</strong> → điều khiển trực tiếp TV Samsung 50" trong 2 giây.</p>
          </section>

          <div class="grid-2">
            ${["g1", "g3"].map(g => {
              const p = g === "g1" ? p1 : p3;
              return `
                <section class="card stack" style="gap:8px;">
                  <div class="row-between">
                    <strong>${g === "g1" ? "🐣" : "🦁"} ${esc(p.name)} (${esc(p.device)})</strong>
                    <span class="coin-badge">🪙 ${p.coins}</span>
                  </div>
                  <div class="card-sub">Cần ôn thêm: <strong>${p.wrongTopics.length ? esc(p.wrongTopics.join(", ")) : "Chưa ghi nhận"}</strong></div>
                  <div class="row">
                    <button class="btn btn-soft btn-sm" data-coin="${g}" data-delta="10">+10 Xu</button>
                    <button class="btn btn-soft btn-sm" data-coin="${g}" data-delta="20">+20 Xu (Việc nhà)</button>
                    <button class="btn btn-danger-soft btn-sm" data-coin="${g}" data-delta="-10">-10 Xu</button>
                    <button class="btn btn-soft btn-sm" data-grant-time="${g}" data-mins="15">+15p xem</button>
                  </div>
                </section>
              `;
            }).join("")}
          </div>

          ${renderVoiceBox("parent", true)}

          <section class="card">
            <h3 class="card-title">📜 Nhật ký hoạt động gần đây</h3>
            ${state.logs.slice(0, 12).map(l => `<div class="log-row"><span>${esc(l.text)}</span><span class="log-time">${esc(l.time)}</span></div>`).join("")}
          </section>
        ` : ""}

        ${activeParentTab === "scan" ? `
          <section class="card stack">
            <h3 class="card-title" style="margin:0;">📷 Scan Báo Bài, Trang SGK 2026 & Đề Cương → Bánh Tư Duy</h3>
            <p class="card-sub">Chụp trực tiếp bằng S21+ / iPhone 15 Pro, chọn file PDF đề cương, hoặc dán tin nhắn báo bài cô gửi từ Zalo.</p>
            <div class="grid-2">
              <div class="field">
                <label for="scan-grade">Giao cho bé</label>
                <select id="scan-grade" class="select">
                  <option value="g1">${esc(p1.name)} (Lớp 1)</option>
                  <option value="g3">${esc(p3.name)} (Lớp 3)</option>
                </select>
              </div>
              <div class="field">
                <label for="scan-subject">Môn học</label>
                <select id="scan-subject" class="select">
                  <option value="toan">Toán</option>
                  <option value="tiengviet">Tiếng Việt</option>
                  <option value="tienganh">Tiếng Anh</option>
                </select>
              </div>
            </div>
            <label class="dropzone" for="scan-file-input">
              <span style="font-size:1.8rem;">📸</span>
              <strong>Chụp ảnh / Chọn ảnh SGK / Tải file PDF đề cương</strong>
              <span class="card-sub">Hỗ trợ nhiều ảnh cùng lúc — tự động nén gọn để gửi nhanh bằng 4G</span>
              <input id="scan-file-input" type="file" accept="image/*,.pdf" multiple capture="environment" style="display:none;" />
            </label>
            ${scanFiles.length ? `
              <div class="preview-strip">
                ${scanFiles.map((f, i) => f.dataUrl
                  ? `<img class="preview-thumb" src="${f.dataUrl}" alt="${esc(f.name)}" title="${esc(f.name)}" />`
                  : `<div class="badge" style="padding:10px;">📄 ${esc(f.name)}</div>`).join("")}
                <button class="btn btn-danger-soft btn-sm" data-action="clear-scan-files">Xóa ảnh</button>
              </div>
            ` : ""}
            <div class="field">
              <label for="scan-text">Hoặc dán chữ báo bài / đề cương Zalo vào đây</label>
              <textarea id="scan-text" class="textarea" placeholder="Ví dụ:\n- Ôn bảng nhân 7, chia 8\n- Làm VBT Toán trang 42\n- Học thuộc 5 từ vựng Unit 5"></textarea>
            </div>
            <div class="row" style="gap:8px;">
              <button id="btn-run-scan" class="btn btn-primary btn-wrap" style="flex:1; min-width:210px;" data-action="run-scan">✨ Scan AI tạo Báo bài + Bánh tư duy + Câu hỏi</button>
              <button class="btn btn-soft btn-wrap" style="flex:1; min-width:210px;" data-action="quick-zalo-bb">📋 Giao thẳng báo bài Zalo (không cần AI)</button>
            </div>
          </section>

          ${scanDraft ? `
            <section class="card stack" style="border-color:var(--primary);">
              <h3 class="card-title">✅ Kết quả xem trước: ${esc(scanDraft.title || scanDraft.mindMap?.title)}</h3>
              <div>
                <strong style="font-size:0.84rem;">📋 Báo bài (${scanDraft.baoBai.length} mục):</strong>
                <ul style="margin:6px 0 0; padding-left:18px; font-size:0.86rem;">
                  ${scanDraft.baoBai.map(x => `<li>${esc(x)}</li>`).join("")}
                </ul>
              </div>
              <div>
                <strong style="font-size:0.84rem;">🧠 Bánh tư duy (${scanDraft.mindMap.branches.length} nhánh):</strong>
                <div style="margin-top:8px;">${renderMindMapSvg(scanDraft.mindMap, 0)}</div>
              </div>
              <div>
                <strong style="font-size:0.84rem;">❓ Câu hỏi kiểm tra lại (${(scanDraft.mindMap.questions || []).length} câu):</strong>
                <ul style="margin:6px 0 0; padding-left:18px; font-size:0.84rem;">
                  ${(scanDraft.mindMap.questions || []).map(q => `<li>${esc(q.q)}</li>`).join("")}
                </ul>
              </div>
              <div class="row">
                <button class="btn btn-primary" data-action="save-scan-draft">💾 Lưu & Giao ngay cho ${esc(state.profiles[scanDraft.grade].name)}</button>
                <button class="btn btn-soft" data-action="discard-scan-draft">Hủy bản nháp</button>
              </div>
            </section>
          ` : ""}
        ` : ""}

        ${activeParentTab === "schedule" ? `
          <form id="sched-form" class="card stack">
            <h3 class="card-title" style="margin:0;">🗓️ Thêm giờ học / nhắc việc vào Thời khóa biểu</h3>
            <div class="grid-3">
              <div class="field">
                <label>Bé</label>
                <select id="sc-grade" class="select"><option value="g1">${esc(p1.name)}</option><option value="g3">${esc(p3.name)}</option></select>
              </div>
              <div class="field">
                <label>Giờ nhắc</label>
                <input id="sc-time" class="input" type="time" value="19:30" required />
              </div>
              <div class="field">
                <label>Tự khóa TV?</label>
                <select id="sc-lock" class="select"><option value="1">Có — tự nhắc & khóa TV</option><option value="0">Chỉ nhắc nhẹ</option></select>
              </div>
            </div>
            <div class="field">
              <label>Nội dung nhắc</label>
              <input id="sc-title" class="input" type="text" placeholder="Ví dụ: Học Toán 3 & dọn bàn học" required />
            </div>
            <button type="submit" class="btn btn-primary">Thêm vào Thời khóa biểu</button>
          </form>

          <section class="card stack">
            <h3 class="card-title" style="margin:0;">Danh sách lịch đang bật</h3>
            ${["g1", "g3"].map(g => (state.schedules[g] || []).map(s => `
              <div class="sched-row">
                <span><strong>${g === "g1" ? "L1" : "L3"}</strong> • <span class="sched-time">${esc(s.time)}</span> ${esc(s.title)} ${s.autoLock ? `<span class="badge badge-warn">Tự khóa</span>` : ""}</span>
                <button class="btn btn-danger-soft btn-sm" data-del-sched="${g}:${esc(s.id)}">Xóa</button>
              </div>
            `).join("")).join("") || `<p class="card-sub">Chưa có lịch nào.</p>`}
          </section>

          <form id="custom-q-form" class="card stack">
            <h3 class="card-title" style="margin:0;">➕ Thêm nhanh câu hỏi SGK / đề cương (2–4 đáp án)</h3>
            <div class="grid-3">
              <select id="cq-grade" class="select"><option value="g1">Lớp 1</option><option value="g3">Lớp 3</option></select>
              <select id="cq-term" class="select"><option value="hk1">Học Kỳ 1</option><option value="hk2">Học Kỳ 2</option></select>
              <select id="cq-subject" class="select"><option value="toan">Toán</option><option value="tiengviet">Tiếng Việt</option><option value="tienganh">Tiếng Anh</option></select>
            </div>
            <input id="cq-q" class="input" type="text" placeholder="Nội dung câu hỏi..." required />
            <div class="grid-2">
              <input id="cq-a" class="input" type="text" placeholder="Đáp án A (bắt buộc)" required />
              <input id="cq-b" class="input" type="text" placeholder="Đáp án B (bắt buộc)" required />
              <input id="cq-c" class="input" type="text" placeholder="Đáp án C (tùy chọn)" />
              <input id="cq-d" class="input" type="text" placeholder="Đáp án D (tùy chọn)" />
            </div>
            <div class="grid-2">
              <select id="cq-ans" class="select">
                <option value="0">Đáp án đúng: A</option>
                <option value="1">Đáp án đúng: B</option>
                <option value="2">Đáp án đúng: C</option>
                <option value="3">Đáp án đúng: D</option>
              </select>
              <input id="cq-hint" class="input" type="text" placeholder="Gợi ý giải thích ngắn..." />
            </div>
            <button type="submit" class="btn btn-primary">Lưu câu hỏi</button>
          </form>

          ${state.customQuestions.length ? `
            <section class="card stack">
              <h3 class="card-title" style="margin:0;">Câu hỏi đã thêm (${state.customQuestions.length})</h3>
              ${state.customQuestions.map(q => `
                <div class="sched-row">
                  <span style="flex:1;"><strong>${q.grade === "g1" ? "L1" : "L3"} • ${esc(q.subject)}</strong>: ${esc(q.q)}</span>
                  <button class="btn btn-danger-soft btn-sm" data-del-q="${esc(q.id)}">Xóa</button>
                </div>
              `).join("")}
            </section>
          ` : ""}

          <section class="card stack">
            <h3 class="card-title" style="margin:0;">📦 Nạp bộ đề JSON (từ PDF taphuan.nxbgd.vn)</h3>
            <p class="card-sub">Dán mảng JSON bộ đề tạo từ AI (gồm <code>title</code>, <code>grade</code>, <code>questions</code>) hoặc chọn file <code>.json</code> để nạp thêm bài học không cần sửa code.</p>
            <textarea id="import-json-text" class="textarea" placeholder='{"title":"Toán 3 Tuần 10","grade":"g3","questions":[{"q":"8 x 7 = ?","opts":["54","56","64"],"ans":1,"hint":"8x7=56"}]}'></textarea>
            <button class="btn btn-soft" data-action="import-json">Nạp bộ đề JSON</button>
          </section>

          <section class="card stack">
            <h3 class="card-title" style="margin:0;">📋 Quản lý Báo bài cô dặn</h3>
            ${["g1", "g3"].map(g => (state.baoBai[g] || []).map(b => `
              <div class="sched-row">
                <span style="flex:1;"><strong>${g === "g1" ? "L1" : "L3"}</strong>: ${esc(b.text)} ${b.done ? `<span class="badge badge-ok">Xong</span>` : ""}</span>
                <button class="btn btn-danger-soft btn-sm" data-del-bb="${g}:${esc(b.id)}">Xóa</button>
              </div>
            `).join("")).join("") || `<p class="card-sub">Chưa có dòng báo bài nào.</p>`}
          </section>

          ${state.mindMaps?.length ? `
            <section class="card stack">
              <h3 class="card-title" style="margin:0;">🧠 Quản lý Bánh Tư Duy (${state.mindMaps.length})</h3>
              ${state.mindMaps.map(m => `
                <div class="sched-row">
                  <span style="flex:1;"><strong>${m.grade === "g1" ? "L1" : "L3"}</strong>: ${esc(m.title)}</span>
                  <button class="btn btn-danger-soft btn-sm" data-del-mm="${esc(m.id)}">Xóa</button>
                </div>
              `).join("")}
            </section>
          ` : ""}

          ${state.extraMissions?.length ? `
            <section class="card stack">
              <h3 class="card-title" style="margin:0;">📚 Bộ đề JSON đã nạp (${state.extraMissions.length})</h3>
              ${state.extraMissions.map(em => `
                <div class="sched-row">
                  <span style="flex:1;"><strong>${em.grade === "g1" ? "L1" : "L3"}</strong>: ${esc(em.title)} (${em.questions.length} câu)</span>
                  <button class="btn btn-danger-soft btn-sm" data-del-extra="${esc(em.id)}">Xóa</button>
                </div>
              `).join("")}
            </section>
          ` : ""}
        ` : ""}

        ${activeParentTab === "settings" ? `
          <form id="cfg-form" class="card stack">
            <h3 class="card-title" style="margin:0;">☁️ Kết nối đồng bộ Online (Supabase)</h3>
            <p class="card-sub">Điền thông tin Supabase để S21+ Bố, iPhone 15 Pro Mẹ, iPad, TV Samsung và Trạm MacBook 2017 đồng bộ thời gian thực.</p>
            <div class="field">
              <label>Supabase Project URL</label>
              <input id="cfg-url" class="input" type="url" value="${esc(config.supabaseUrl)}" placeholder="https://xxxx.supabase.co" />
            </div>
            <div class="field">
              <label>Supabase Anon Public Key</label>
              <input id="cfg-key" class="input" type="password" value="${esc(config.supabaseKey)}" placeholder="eyJhbGciOi..." />
            </div>
            <div class="grid-2">
              <div class="field">
                <label>Mã gia đình (dùng chung mọi máy)</label>
                <input id="cfg-code" class="input" type="text" value="${esc(config.familyCode)}" placeholder="nhaminh01" />
              </div>
              <div class="field">
                <label>Báo về Telegram Bot?</label>
                <select id="cfg-tg" class="select">
                  <option value="0" ${!config.telegramEnabled ? "selected" : ""}>Chưa bật</option>
                  <option value="1" ${config.telegramEnabled ? "selected" : ""}>Đang bật</option>
                </select>
              </div>
            </div>
            <div class="row">
              <button type="submit" class="btn btn-primary">Lưu & Đồng bộ ngay</button>
              <button type="button" class="btn btn-soft" data-action="pull-cloud">🔄 Tải dữ liệu từ Cloud</button>
            </div>
          </form>

          <form id="profile-form" class="card stack">
            <h3 class="card-title" style="margin:0;">👧👦 Đổi tên bé & Đổi mã PIN bố mẹ</h3>
            <div class="grid-2">
              <div class="field"><label>Tên Bé Lớp 1</label><input id="pf-g1" class="input" value="${esc(p1.name)}" /></div>
              <div class="field"><label>Tên Bé Lớp 3</label><input id="pf-g3" class="input" value="${esc(p3.name)}" /></div>
            </div>
            <div class="field">
              <label>Mã PIN mới (4 chữ số — để trống nếu giữ nguyên)</label>
              <input id="pf-pin" class="input" type="password" maxlength="4" pattern="[0-9]{4}" placeholder="••••" />
            </div>
            <button type="submit" class="btn btn-primary">Lưu hồ sơ & PIN</button>
          </form>

          <section class="card stack">
            <h3 class="card-title" style="margin:0;">🔗 Link nhanh cài lên TV Samsung 50"</h3>
            <div class="card-sub">Mở trên trình duyệt Internet của TV rồi bấm <strong>Thêm vào Dấu trang / Trang chủ</strong>:</div>
            <code style="display:block; background:var(--bg); padding:10px; border-radius:8px; font-size:0.78rem; overflow-wrap:anywhere;">${esc(window.location.origin + window.location.pathname)}?mode=tv</code>
          </section>
        ` : ""}
      </div>
    `;
  }

  function renderBottomNav() {
    const nav = document.getElementById("bottom-nav");
    const items = [
      { id: "home", ico: "🏠", label: "Học tập" },
      { id: "mindmap", ico: "🧠", label: "Bánh TD" },
      { id: "schedule", ico: "🗓️", label: "Lịch & SGK" },
      { id: "rewards", ico: "🎁", label: "Đổi Xu" },
      { id: "parent", ico: "👨‍👩‍👧", label: "Bố Mẹ" }
    ];
    nav.innerHTML = `
      <div class="bottom-nav-inner">
        ${items.map(it => `
          <button class="nav-btn ${view === it.id ? "active" : ""}" data-nav="${it.id}">
            <span class="ico">${it.ico}</span>
            <span>${it.label}</span>
          </button>
        `).join("")}
      </div>
    `;
  }

  function render() {
    const app = document.getElementById("app");
    let body = "";
    if (view === "home") body = renderHome();
    else if (view === "quiz") body = renderQuiz();
    else if (view === "paper") body = renderPaper();
    else if (view === "mindmap") body = renderMindMaps();
    else if (view === "schedule") body = renderSchedule();
    else if (view === "rewards") body = renderRewards();
    else if (view === "parent") body = renderParent();
    app.innerHTML = renderTopBar() + body;
    renderBottomNav();
    tvFocusIdx = -1;
  }

  // ---------------------------------------------------------------------------
  // 7. SỰ KIỆN TƯƠNG TÁC
  // ---------------------------------------------------------------------------
  document.addEventListener("focusin", (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target?.tagName)) isTyping = true;
  });
  document.addEventListener("focusout", () => {
    setTimeout(() => {
      isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
    }, 100);
  });

  function openParentView(tab = "remote") {
    if (parentUnlocked) {
      activeParentTab = tab;
      view = "parent";
      render();
      return;
    }
    openPinModal("Mở khu vực Bố Mẹ", () => {
      parentUnlocked = true;
      activeParentTab = tab;
      view = "parent";
      render();
    });
  }

  function handleNavClick(target) {
    playSfx("tap");
    if (target === "parent") {
      openParentView(activeParentTab);
      return;
    }
    if (target === "home") session = null;
    view = target;
    render();
  }

  document.getElementById("bottom-nav").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-nav]");
    if (btn) handleNavClick(btn.dataset.nav);
  });

  document.getElementById("app").addEventListener("click", async (e) => {
    ensureAudio();
    const el = e.target.closest("button, [data-mm-branch]");
    if (!el) return;

    if (el.dataset.nav) {
      handleNavClick(el.dataset.nav);
    } else if (el.dataset.pickGrade) {
      playSfx("tap");
      activeGrade = el.dataset.pickGrade;
      render();
    } else if (el.dataset.term) {
      playSfx("tap");
      activeTerm = el.dataset.term;
      render();
    } else if (el.dataset.ptab) {
      playSfx("tap");
      activeParentTab = el.dataset.ptab;
      render();
    } else if (el.dataset.openParentTab) {
      playSfx("tap");
      openParentView(el.dataset.openParentTab);
    } else if (el.dataset.openScan) {
      playSfx("tap");
      openParentView("scan");
    } else if (el.dataset.action === "open-parent") {
      playSfx("tap");
      openParentView("remote");
    } else if (el.dataset.action === "toggle-sound") {
      config.soundEnabled = !config.soundEnabled;
      saveConfig();
      if (config.soundEnabled) playSfx("tap");
      render();
    } else if (el.dataset.action === "toggle-tv-mode") {
      playSfx("tap");
      config.tvMode = !config.tvMode;
      saveConfig();
      document.body.classList.toggle("tv-mode", config.tvMode);
      showToast(config.tvMode ? "📺 Đã bật Chế độ TV chữ lớn & Remote!" : "Đã tắt Chế độ TV.");
      render();
    } else if (el.dataset.startSubject) {
      startMission(getMission(activeGrade, activeTerm, el.dataset.startSubject), activeGrade);
    } else if (el.dataset.startExtra) {
      const em = (state.extraMissions || []).find(x => x.id === el.dataset.startExtra);
      if (em) startMission({ title: em.title, buddy: "📖", subject: "extra", storyReward: "Xuất sắc! Con đã hoàn thành bộ đề nạp thêm!", questions: em.questions }, em.grade || activeGrade);
    } else if (el.dataset.opt !== undefined) {
      answerQuestion(parseInt(el.dataset.opt, 10));
    } else if (el.dataset.action === "next-q") {
      nextQuestion();
    } else if (el.dataset.action === "speak-q") {
      const q = session?.mission?.questions?.[session.idx];
      if (q?.speak && !speakText(q.speak, q.speakLang || "vi-VN")) showToast("Trình duyệt không hỗ trợ đọc giọng nói.");
    } else if (el.dataset.openMm) {
      playSfx("tap");
      activeMindMapId = el.dataset.openMm;
      activeBranchIdx = 0;
      view = "mindmap";
      render();
    } else if (el.dataset.selectMm) {
      playSfx("tap");
      activeMindMapId = el.dataset.selectMm;
      activeBranchIdx = 0;
      render();
    } else if (el.dataset.mmBranch !== undefined) {
      playSfx("tap");
      activeBranchIdx = parseInt(el.dataset.mmBranch, 10);
      render();
    } else if (el.dataset.speakBranch !== undefined) {
      const mm = state.mindMaps.find(m => m.id === activeMindMapId);
      const br = mm?.branches?.[parseInt(el.dataset.speakBranch, 10)];
      if (br) speakText(`${br.label}. ${br.summary}. ${br.example ? "Ví dụ: " + br.example : ""}`, "vi-VN");
    } else if (el.dataset.quizMm) {
      const mm = state.mindMaps.find(m => m.id === el.dataset.quizMm);
      if (mm?.questions?.length) {
        startMission({ title: mm.title, buddy: "🧠", subject: "mindmap", storyReward: "Con đã hiểu chắc Bánh Tư Duy này rồi!", questions: mm.questions }, mm.grade || activeGrade);
      }
    } else if (el.dataset.action === "approve-paper") {
      playSfx("tap");
      openPinModal("Duyệt bài Vở giấy +20 Xu", () => {
        state.profiles[activeGrade].coins += 20;
        touchStreak(activeGrade);
        addLog(`${state.profiles[activeGrade].name} xong Vở giấy (+20 Xu)`);
        saveState(true);
        playSfx("win");
        showToast("✅ Đã cộng +20 Xu!");
        view = "home";
        render();
      });
    } else if (el.dataset.reqRedeem) {
      playSfx("tap");
      const g = el.dataset.reqRedeem;
      const cost = parseInt(el.dataset.cost, 10);
      const mins = parseInt(el.dataset.mins, 10);
      if (state.profiles[g].coins < cost) {
        playSfx("err");
        showToast(`Thiếu ${cost - state.profiles[g].coins} Xu nữa nhé!`);
        return;
      }
      const req = { id: uid("req"), grade: g, cost, mins, status: "pending", time: nowLabel() };
      state.redeemRequests.unshift(req);
      addLog(`${state.profiles[g].name} xin đổi ${cost} Xu lấy ${mins} phút`);
      saveState(true);
      sendTelegramIfEnabled(`🎁 ${state.profiles[g].name} xin đổi ${cost} Xu lấy ${mins} phút xem ${state.profiles[g].device}. Mở app Bố Mẹ để duyệt!`);
      playSfx("ok");
      showToast("📨 Đã gửi yêu cầu đến điện thoại Bố Mẹ!");
      render();
    } else if (el.dataset.directRedeem) {
      playSfx("tap");
      const g = el.dataset.directRedeem;
      const cost = parseInt(el.dataset.cost, 10);
      const mins = parseInt(el.dataset.mins, 10);
      if (state.profiles[g].coins < cost) {
        playSfx("err");
        showToast(`Thiếu ${cost - state.profiles[g].coins} Xu!`);
        return;
      }
      openPinModal(`Mở ${mins}p cho ${state.profiles[g].name}`, () => {
        state.profiles[g].coins -= cost;
        state.activeTimers[g] = Date.now() + mins * 60 * 1000;
        addLog(`Duyệt ${cost} Xu → Mở ${mins}p (${state.profiles[g].device})`);
        saveState(true);
        if (g === "g3") sendTvCommand("UNLOCK", { mins });
        playSfx("win");
        showToast(`🎉 Đã mở ${mins} phút!`);
        render();
      });
    } else if (el.dataset.approveReq) {
      const req = state.redeemRequests.find(r => r.id === el.dataset.approveReq);
      if (!req) return;
      const p = state.profiles[req.grade];
      if (p.coins < req.cost) {
        showToast("Bé không đủ Xu nữa.");
        req.status = "rejected";
      } else {
        p.coins -= req.cost;
        state.activeTimers[req.grade] = Date.now() + req.mins * 60 * 1000;
        req.status = "approved";
        addLog(`Duyệt đổi ${req.cost} Xu → ${req.mins}p (${p.device})`);
        if (req.grade === "g3") sendTvCommand("UNLOCK", { mins: req.mins });
        playSfx("win");
        showToast(`✅ Đã mở ${req.mins} phút cho ${p.name}!`);
      }
      saveState(true);
      render();
    } else if (el.dataset.rejectReq) {
      const req = state.redeemRequests.find(r => r.id === el.dataset.rejectReq);
      if (req) {
        req.status = "rejected";
        addLog(`Từ chối yêu cầu đổi giờ của ${state.profiles[req.grade]?.name || req.grade}`);
        saveState(true);
        render();
      }
    } else if (el.dataset.action === "start-parent-watch") {
      openPinModal("Bật Bố Mẹ xem (2 tiếng)", () => {
        state.parentWatchUntil = Date.now() + 2 * 60 * 60 * 1000;
        state.remoteLock = { active: false, message: "", updatedAt: Date.now(), target: "all" };
        addLog("Bật chế độ Bố Mẹ xem miễn khóa 2 tiếng");
        saveState(true);
        showToast("👔 Đã miễn khóa 2 tiếng!");
        render();
      });
    } else if (el.dataset.action === "stop-parent-watch") {
      state.parentWatchUntil = null;
      saveState(true);
      render();
    } else if (el.dataset.action === "test-alert") {
      showRedAlert("Thử nghiệm cảnh báo đỏ! Hết giờ rồi con ơi!");
    } else if (el.dataset.quickMsg) {
      const input = document.getElementById("remote-msg");
      if (input) input.value = el.dataset.quickMsg;
      playSfx("tap");
    } else if (el.dataset.tvCmd) {
      playSfx("tap");
      const cmd = el.dataset.tvCmd;
      const msg = document.getElementById("remote-msg")?.value?.trim() || window.QUICK_REMINDERS[0];
      sendTvCommand(cmd, { message: msg, grade: el.dataset.tvGrade || "g3" });
    } else if (el.dataset.coin) {
      playSfx("tap");
      const g = el.dataset.coin;
      const d = parseInt(el.dataset.delta, 10);
      state.profiles[g].coins = Math.max(0, state.profiles[g].coins + d);
      addLog(`Bố/Mẹ ${d >= 0 ? "+" : ""}${d} Xu cho ${state.profiles[g].name}`);
      saveState(true);
      render();
    } else if (el.dataset.grantTime) {
      playSfx("tap");
      const g = el.dataset.grantTime;
      const mins = parseInt(el.dataset.mins, 10);
      state.activeTimers[g] = Date.now() + mins * 60 * 1000;
      addLog(`Tặng ${mins} phút xem cho ${state.profiles[g].name}`);
      saveState(true);
      if (g === "g3") sendTvCommand("UNLOCK", { mins });
      showToast(`✅ Đã mở ${mins} phút cho ${state.profiles[g].name}!`);
      render();
    } else if (el.dataset.action === "clear-scan-files") {
      scanFiles = [];
      render();
    } else if (el.dataset.action === "run-scan") {
      runAiScan(
        document.getElementById("scan-grade").value,
        document.getElementById("scan-subject").value,
        document.getElementById("scan-text").value
      );
    } else if (el.dataset.action === "save-scan-draft" && scanDraft) {
      const g = scanDraft.grade;
      const newBb = (scanDraft.baoBai || []).map(t => ({ id: uid("bb"), text: t, done: false, rewarded: false }));
      state.baoBai[g] = [...newBb, ...(state.baoBai[g] || [])].slice(0, 12);
      if (scanDraft.mindMap) {
        state.mindMaps.unshift(scanDraft.mindMap);
        activeMindMapId = scanDraft.mindMap.id;
      }
      if (Array.isArray(scanDraft.mindMap?.questions)) {
        scanDraft.mindMap.questions.forEach(q => {
          state.customQuestions.unshift({ id: uid("cq"), grade: g, term: activeTerm, subject: scanDraft.subject, ...q });
        });
      }
      addLog(`Giao bài scan mới cho ${state.profiles[g].name} (+${newBb.length} báo bài & 1 Bánh tư duy)`);
      scanDraft = null;
      scanFiles = [];
      saveState(true);
      sendTelegramIfEnabled(`📷 Bố/Mẹ vừa giao bài mới cho ${state.profiles[g].name} kèm Bánh Tư Duy!`);
      playSfx("win");
      showToast("✅ Đã lưu & đẩy sang máy con!");
      render();
    } else if (el.dataset.action === "discard-scan-draft") {
      scanDraft = null;
      render();
    } else if (el.dataset.delSched) {
      const [g, id] = el.dataset.delSched.split(":");
      state.schedules[g] = (state.schedules[g] || []).filter(s => s.id !== id);
      saveState(true);
      render();
    } else if (el.dataset.delQ) {
      state.customQuestions = state.customQuestions.filter(q => q.id !== el.dataset.delQ);
      saveState(true);
      render();
    } else if (el.dataset.delBb) {
      const [g, id] = el.dataset.delBb.split(":");
      state.baoBai[g] = (state.baoBai[g] || []).filter(b => b.id !== id);
      saveState(true);
      showToast("🗑️ Đã xóa dòng báo bài.");
      render();
    } else if (el.dataset.delMm) {
      state.mindMaps = (state.mindMaps || []).filter(m => m.id !== el.dataset.delMm);
      if (activeMindMapId === el.dataset.delMm) activeMindMapId = state.mindMaps[0]?.id || null;
      saveState(true);
      showToast("🗑️ Đã xóa Bánh Tư Duy.");
      render();
    } else if (el.dataset.delExtra) {
      state.extraMissions = (state.extraMissions || []).filter(m => m.id !== el.dataset.delExtra);
      saveState(true);
      showToast("🗑️ Đã xóa bộ đề JSON.");
      render();
    } else if (el.dataset.action === "quick-zalo-bb") {
      const g = document.getElementById("scan-grade")?.value || "g1";
      const raw = document.getElementById("scan-text")?.value || "";
      const lines = raw
        .split("\n")
        .map(s => s.trim().replace(/^[-•*+]\s*/, ""))
        .filter(Boolean);
      if (!lines.length) {
        showToast("Hãy dán ít nhất 1 dòng báo bài Zalo vào ô văn bản trước nhé!");
        return;
      }
      const newBb = lines.slice(0, 8).map(t => ({ id: uid("bb"), text: t, done: false, rewarded: false }));
      state.baoBai[g] = [...newBb, ...(state.baoBai[g] || [])].slice(0, 12);
      addLog(`Dán nhanh ${newBb.length} báo bài Zalo cho ${state.profiles[g].name}`);
      saveState(true);
      sendTelegramIfEnabled(`📋 Bố/Mẹ vừa giao ${newBb.length} mục báo bài cho ${state.profiles[g].name}!`);
      playSfx("ok");
      showToast(`✅ Đã giao thẳng ${newBb.length} mục báo bài cho ${state.profiles[g].name}!`);
      const ta = document.getElementById("scan-text");
      if (ta) ta.value = "";
      render();
    } else if (el.dataset.action === "quiz-mic") {
      startQuizVoiceAnswer();
    } else if (el.dataset.voiceRec) {
      toggleVoiceRecord(el.dataset.voiceRec);
    } else if (el.dataset.voiceDictate) {
      dictateIntoInput(el.dataset.voiceDictate, "vi-VN");
    } else if (el.dataset.voiceSend) {
      const inputId = el.dataset.voiceInput;
      const input = document.getElementById(inputId);
      const txt = input?.value?.trim() || "";
      if (!txt) {
        showToast("Hãy gõ lời nhắn hoặc bấm 🗣️ Nói → Chữ / 🎙 Ghi âm!");
        return;
      }
      if (input) input.value = "";
      addVoiceMessage(el.dataset.voiceSend, txt, null);
    } else if (el.dataset.voiceSpeak) {
      const m = (state.voiceMessages || []).find(x => x.id === el.dataset.voiceSpeak);
      if (m) {
        if (!speakText(`${m.fromLabel} nhắn: ${m.text}`, "vi-VN")) {
          showToast("Trình duyệt không hỗ trợ đọc giọng nói.");
        }
      }
    } else if (el.dataset.delVm) {
      state.voiceMessages = (state.voiceMessages || []).filter(m => m.id !== el.dataset.delVm);
      saveState(true);
      render();
    } else if (el.dataset.action === "clear-vm") {
      state.voiceMessages = [];
      saveState(true);
      showToast("🗑️ Đã xóa lịch sử nhắn thoại.");
      render();
    } else if (el.dataset.action === "import-json") {
      const raw = document.getElementById("import-json-text")?.value?.trim();
      if (!raw) { showToast("Hãy dán nội dung JSON trước nhé!"); return; }
      try {
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed) ? parsed : [parsed];
        let added = 0;
        list.forEach(item => {
          if (item?.title && Array.isArray(item.questions) && item.questions.length) {
            state.extraMissions.unshift({
              id: uid("em"),
              title: String(item.title),
              grade: item.grade === "g1" ? "g1" : "g3",
              questions: item.questions.map(q => ({
                q: String(q.q || ""),
                speak: String(q.speak || q.q || ""),
                opts: Array.isArray(q.opts) ? q.opts.map(String) : ["A", "B"],
                ans: Number.isInteger(q.ans) ? q.ans : 0,
                hint: String(q.hint || "")
              }))
            });
            added += 1;
          }
        });
        if (!added) { showToast("JSON chưa đúng mẫu (cần title + questions)."); return; }
        addLog(`Nạp thành công ${added} bộ đề JSON mới`);
        saveState(true);
        showToast(`✅ Đã nạp ${added} bộ đề mới!`);
        render();
      } catch {
        showToast("❌ JSON bị lỗi cú pháp, kiểm tra lại dấu ngoặc/dấu phẩy nhé!");
      }
    } else if (el.dataset.action === "pull-cloud") {
      if (!isCloudReady()) { showToast("Chưa nhập Supabase URL & Key."); return; }
      await pullStateFromCloud(true);
      showToast("✅ Đã đồng bộ mới nhất từ Cloud!");
    }
  });

  document.getElementById("app").addEventListener("change", async (e) => {
    if (e.target.dataset.toggleBb) {
      const id = e.target.dataset.toggleBb;
      const item = (state.baoBai[activeGrade] || []).find(b => b.id === id);
      if (item) {
        item.done = e.target.checked;
        if (item.done && !item.rewarded) {
          item.rewarded = true;
          playSfx("ok");
          state.profiles[activeGrade].coins += 3;
          touchStreak(activeGrade);
          addLog(`${state.profiles[activeGrade].name} hoàn thành: ${item.text} (+3 Xu)`);
          showToast("✅ Giỏi quá! +3 Xu!");
        }
        saveState(true);
        render();
      }
    } else if (e.target.id === "scan-file-input" && e.target.files?.length) {
      const files = Array.from(e.target.files).slice(0, 5);
      showToast(`Đang nén ${files.length} tệp...`);
      const compressed = await Promise.all(files.map(f => compressImageFile(f)));
      scanFiles = [...scanFiles, ...compressed].slice(0, 5);
      render();
    }
  });

  document.getElementById("app").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (e.target.id === "sched-form") {
      const g = document.getElementById("sc-grade").value;
      const time = document.getElementById("sc-time").value;
      const title = document.getElementById("sc-title").value.trim();
      const autoLock = document.getElementById("sc-lock").value === "1";
      if (!time || !title) return;
      state.schedules[g].push({ id: uid("s"), time, title, days: [1,2,3,4,5,6,7], autoLock });
      addLog(`Thêm lịch ${time} cho ${state.profiles[g].name}: ${title}`);
      saveState(true);
      showToast("✅ Đã thêm vào Thời khóa biểu!");
      render();
    } else if (e.target.id === "custom-q-form") {
      const grade = document.getElementById("cq-grade").value;
      const term = document.getElementById("cq-term").value;
      const subject = document.getElementById("cq-subject").value;
      const q = document.getElementById("cq-q").value.trim();
      const opts = ["cq-a", "cq-b", "cq-c", "cq-d"].map(id => document.getElementById(id).value.trim()).filter(Boolean);
      let ans = parseInt(document.getElementById("cq-ans").value, 10);
      if (ans >= opts.length) ans = 0;
      const hint = document.getElementById("cq-hint").value.trim() || "Câu hỏi bố mẹ thêm từ đề cương.";
      if (!q || opts.length < 2) { showToast("Nhập câu hỏi và ít nhất 2 đáp án nhé!"); return; }
      state.customQuestions.unshift({ id: uid("cq"), grade, term, subject, q, speak: q, opts, ans, hint });
      addLog(`Thêm câu hỏi mới (${grade === "g1" ? "L1" : "L3"} - ${subject})`);
      saveState(true);
      showToast("✅ Đã thêm câu hỏi!");
      render();
    } else if (e.target.id === "cfg-form") {
      config.supabaseUrl = cleanUrl(document.getElementById("cfg-url").value);
      config.supabaseKey = document.getElementById("cfg-key").value.trim();
      config.familyCode = document.getElementById("cfg-code").value.trim() || "nhaminh01";
      config.telegramEnabled = document.getElementById("cfg-tg").value === "1";
      saveConfig();
      if (isCloudReady()) {
        await pushStateToCloud();
        await pullStateFromCloud(true);
        showToast("✅ Đã lưu & đồng bộ Supabase!");
      } else {
        showToast("Đã lưu (chế độ Local Offline).");
        render();
      }
    } else if (e.target.id === "profile-form") {
      const n1 = document.getElementById("pf-g1").value.trim();
      const n3 = document.getElementById("pf-g3").value.trim();
      const newPin = document.getElementById("pf-pin").value.trim();
      if (n1) state.profiles.g1.name = n1;
      if (n3) state.profiles.g3.name = n3;
      if (newPin) {
        if (!/^\d{4}$/.test(newPin)) { showToast("Mã PIN phải đúng 4 chữ số!"); return; }
        state.pin = newPin;
        state.pinChanged = true;
      }
      saveState(true);
      showToast("✅ Đã cập nhật hồ sơ & mã PIN!");
      render();
    }
  });

  // ---------------------------------------------------------------------------
  // 8. ĐIỀU KHIỂN REMOTE TV TOÀN BỘ ỨNG DỤNG (ARROW KEYS + ENTER + ESC)
  // ---------------------------------------------------------------------------
  document.addEventListener("keydown", (e) => {
    if (document.getElementById("modal-root").innerHTML) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;

    const focusables = Array.from(document.querySelectorAll("#app button:not([disabled]), #bottom-nav button:not([disabled])"))
      .filter(el => el.offsetParent !== null);
    if (!focusables.length) return;

    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      tvFocusIdx = (tvFocusIdx + 1) % focusables.length;
      focusables.forEach(el => el.classList.remove("tv-focus"));
      focusables[tvFocusIdx].classList.add("tv-focus");
      focusables[tvFocusIdx].scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      tvFocusIdx = (tvFocusIdx - 1 + focusables.length) % focusables.length;
      focusables.forEach(el => el.classList.remove("tv-focus"));
      focusables[tvFocusIdx].classList.add("tv-focus");
      focusables[tvFocusIdx].scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else if (e.key === "Enter" && tvFocusIdx >= 0 && focusables[tvFocusIdx]) {
      e.preventDefault();
      focusables[tvFocusIdx].click();
    } else if (e.key === "Escape" && view !== "home") {
      e.preventDefault();
      handleNavClick("home");
    }
  });

  // ---------------------------------------------------------------------------
  // 9. VÒNG LẶP ĐẾM GIỜ & ĐỒNG BỘ TỰ ĐỘNG
  // ---------------------------------------------------------------------------
  setInterval(() => {
    ["g1", "g3"].forEach((g) => {
      if (state.activeTimers[g]) {
        if (Date.now() >= state.activeTimers[g]) {
          state.activeTimers[g] = null;
          if (!state.parentWatchUntil) {
            const msg = `Đã hết giờ xem trên ${state.profiles[g].device} (${state.profiles[g].name})! Con nghỉ mắt và quay lại học bài nhé!`;
            showRedAlert(msg);
            if (g === "g3" && isCloudReady()) sendTvCommand("LOCK_ALERT", { message: msg });
            sendTelegramIfEnabled(`⏰ ${msg}`);
          }
          saveState(true);
        } else {
          const el = document.getElementById(`timer-${g}`);
          if (el) el.textContent = `▶️ Đang mở: ${formatRemaining(state.activeTimers[g])}`;
        }
      }
    });
    if (state.parentWatchUntil && Date.now() >= state.parentWatchUntil) {
      state.parentWatchUntil = null;
      saveState(true);
      render();
    }
  }, 1000);

  // Pull Supabase mỗi 3.5 giây nếu đã kết nối
  setInterval(() => {
    if (isCloudReady()) pullStateFromCloud(false);
  }, 3500);

  // Đăng ký Service Worker PWA
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  // Khởi động theo URL parameter (MacBook bridge gọi thẳng ?mode=alert&msg=... hoặc ?mode=quiz&grade=g3)
  render();
  if (urlParams.get("mode") === "alert") {
    const customMsg = urlParams.get("msg") || state.remoteLock?.message || window.QUICK_REMINDERS[0];
    showRedAlert(customMsg);
  } else if (urlParams.get("mode") === "quiz") {
    const g = urlParams.get("grade") === "g1" ? "g1" : "g3";
    activeGrade = g;
    startMission(getMission(g, activeTerm, "tonghop"), g);
  }
  if (isCloudReady()) {
    pullStateFromCloud(true);
  }
})();
