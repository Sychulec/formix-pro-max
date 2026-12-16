const API_URL = "https://" + ["formix-ai-api", "mocop", "workers", "dev"].join(".");

const STORAGE_KEY = "formix_pro_max_state_v1";

let DB = {
  rules: null,
  exercises: [],
  products: []
};

let state = {
  vipCode: null,
  deviceId: null,
  expiresAt: null,
  profile: null,
  plan: null,
  diet: null,
  logs: {
    date: new Date().toISOString().slice(0, 10),
    trainingDone: false,
    kcal: 0,
    protein: 0,
    fat: 0,
    carbs: 0,
    waterMl: 0,
    sleepHours: 0,
    history: []
  },
  chatHistory: []
};

// --- INICJALIZACJA APLIKACJI ---
document.addEventListener("DOMContentLoaded", async () => {
  loadState();
  await loadDatabases();
  setupUIEvents();
  checkVipAccess();
});

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      state = { ...state, ...parsed };
      const today = new Date().toISOString().slice(0, 10);
      if (state.logs.date !== today) {
        state.logs = {
          date: today,
          trainingDone: false,
          kcal: 0,
          protein: 0,
          fat: 0,
          carbs: 0,
          waterMl: 0,
          sleepHours: 0,
          history: state.logs.history || []
        };
      }
    } catch (e) {
      console.error("Błąd odczytu stanu:", e);
    }
  }
  if (!state.deviceId) {
    state.deviceId = "DEV-" + Math.random().toString(36).substring(2, 12).toUpperCase();
    saveState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

async function loadDatabases() {
  try {
    const [rulesRes, exRes, prodRes] = await Promise.all([
      fetch("formix_rules.json"),
      fetch("exercises.json"),
      fetch("products.json")
    ]);
    DB.rules = await rulesRes.json();
    DB.exercises = await exRes.json();
    DB.products = await prodRes.json();
    renderTechniqueAtlas();
  } catch (err) {
    console.error("Błąd ładowania baz JSON:", err);
  }
}

// --- BRAMKA VIP (MAX-XXXX-YYYY) ---
function checkVipAccess() {
  const gate = document.getElementById("vip-gate");
  const cockpit = document.getElementById("app-cockpit");
  const dock = document.getElementById("rings-dock");

  if (state.vipCode && state.expiresAt && Date.now() < state.expiresAt) {
    gate.classList.add("hidden");
    cockpit.classList.remove("hidden");
    dock.classList.remove("hidden");

    const daysLeft = Math.max(1, Math.ceil((state.expiresAt - Date.now()) / (1000 * 60 * 60 * 24)));
    document.getElementById("days-left-badge").textContent = `VIP • ${daysLeft} DNI`;

    renderAllPanels();
    updateRings();

    if (state.chatHistory.length === 0) {
      startInitialInterview();
    } else {
      renderChatHistory();
    }
  } else {
    gate.classList.remove("hidden");
    cockpit.classList.add("hidden");
    dock.classList.add("hidden");
  }
}

async function activateVipCode() {
  const input = document.getElementById("vip-code-input");
  const errBox = document.getElementById("vip-error-msg");
  const btn = document.getElementById("vip-activate-btn");
  const code = input.value.trim().toUpperCase();

  if (!code.startsWith("MAX-") || code.length < 10) {
    errBox.textContent = "Wpisz poprawny klucz w formacie MAX-XXXX-YYYY.";
    return;
  }

  btn.disabled = true;
  btn.textContent = "WERYFIKACJA KLUCZA...";
  errBox.textContent = "";

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "verify_vip",
        code: code,
        deviceId: state.deviceId
      })
    });
    const data = await res.json();

    if (data.valid) {
      state.vipCode = code;
      state.expiresAt = data.expiresAt || (Date.now() + 30 * 24 * 60 * 60 * 1000);
      saveState();
      checkVipAccess();
    } else {
      errBox.textContent = data.message || "Nieprawidłowy klucz lub kod użyty na innym urządzeniu.";
    }
  } catch (e) {
    errBox.textContent = "Błąd połączenia z serwerem autoryzacji. Spróbuj ponownie.";
  } finally {
    btn.disabled = false;
    btn.textContent = "AKTYWUJ DOSTĘP PRO MAX";
  }
}

// --- ZDARZENIA INTERFEJSU ---
function setupUIEvents() {
  document.getElementById("vip-activate-btn").addEventListener("click", activateVipCode);
  document.getElementById("vip-code-input").addEventListener("keypress", (e) => {
    if (e.key === "Enter") activateVipCode();
  });

  document.getElementById("ai-send-btn").addEventListener("click", () => handleUserSend());
  document.getElementById("ai-user-input").addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleUserSend();
  });

  document.getElementById("reset-interview-btn").addEventListener("click", () => {
    if (confirm("Rozpocząć nowy wywiad z Agentem AI i przebudować plan?")) {
      state.chatHistory = [];
      saveState();
      startInitialInterview();
    }
  });

  // Szybkie podpowiedzi (chipy)
  document.querySelectorAll("#ai-quick-chips .chip-btn").forEach((chip) => {
    chip.addEventListener("click", () => {
      const prompt = chip.getAttribute("data-prompt");
      handleUserSend(prompt);
    });
  });

  // Przełączanie 4 kafelków
  document.querySelectorAll(".module-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      const targetId = tile.getAttribute("data-panel");
      const targetPanel = document.getElementById(targetId);
      const isAlreadyOpen = !targetPanel.classList.contains("hidden");

      document.querySelectorAll(".panel-drawer").forEach((p) => p.classList.add("hidden"));
      document.querySelectorAll(".module-tile").forEach((t) => t.classList.remove("active"));

      if (!isAlreadyOpen) {
        targetPanel.classList.remove("hidden");
        tile.classList.add("active");
        targetPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  });

  // Przyciski zamykania paneli
  document.querySelectorAll(".close-panel").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-close");
      document.getElementById(targetId).classList.add("hidden");
      document.querySelectorAll(".module-tile").forEach((t) => t.classList.remove("active"));
    });
  });
}

// --- WYWIAD POCZĄTKOWY I KOMUNIKACJA Z AGENTEM AI ---
function startInitialInterview() {
  const welcomeMsg =
    "Witaj w FORMIX PRO MAX. Jestem Twoim osobistym Agentem AI. " +
    "Aby zbudować Twój plan treningowy, dietę i cel nawodnienia, podaj mi w jednej wiadomości:\n" +
    "1. Płeć (ONA / ON), wiek, wagę i wzrost\n" +
    "2. Główny cel (siła i masa / rzeźba / pośladki i wysmuklenie)\n" +
    "3. Ile dni w tygodniu trenujesz i jaki masz sprzęt (siłownia / dom ze sprzętem / bez sprzętu)\n" +
    "4. Ewentualne kontuzje oraz czego nie jesz.";

  appendChatMessage("ai", welcomeMsg);
}

function appendChatMessage(role, text) {
  state.chatHistory.push({ role, text });
  if (state.chatHistory.length > 30) {
    state.chatHistory = state.chatHistory.slice(-30);
  }
  saveState();
  renderChatHistory();
}

function renderChatHistory() {
  const win = document.getElementById("ai-chat-window");
  win.innerHTML = "";
  state.chatHistory.forEach((m) => {
    const div = document.createElement("div");
    div.className = `msg ${m.role === "user" ? "msg-user" : "msg-ai"}`;
    div.style.whiteSpace = "pre-line";
    div.textContent = m.text;
    win.appendChild(div);
  });
  win.scrollTop = win.scrollHeight;
}

async function handleUserSend(customText = null) {
  const input = document.getElementById("ai-user-input");
  const text = (customText || input.value).trim();
  if (!text) return;

  if (!customText) input.value = "";
  appendChatMessage("user", text);

  // Tymczasowy komunikat myślenia AI
  const win = document.getElementById("ai-chat-window");
  const loadingDiv = document.createElement("div");
  loadingDiv.className = "msg msg-ai";
  loadingDiv.id = "ai-typing-indicator";
  loadingDiv.textContent = "Analizuję Twoje dane i bazy FORMIX...";
  win.appendChild(loadingDiv);
  win.scrollTop = win.scrollHeight;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "chat_max",
        code: state.vipCode,
        deviceId: state.deviceId,
        message: text,
        chatHistory: state.chatHistory.slice(-10),
        userState: {
          profile: state.profile,
          plan: state.plan,
          diet: state.diet,
          logs: state.logs
        },
        databases: {
          rules: DB.rules,
          exercises: DB.exercises.map((e) => ({
            id: e.id,
            name: e.name,
            muscle: e.muscle || e.category,
            equipment: e.equipment
// --- WYWIAD POCZĄTKOWY (1 PYTANIE NA RAZ + WARIANTY ODPOWIEDZI) ---
function startInitialInterview() {
  const welcomeMsg =
    "Witaj w FORMIX PRO MAX. Zbuduję Twój indywidualny plan treningowy i dietę krok po kroku.\n\n" +
    "Pytanie 1: Dla kogo przygotowujemy plan?";

  appendChatMessage("ai", welcomeMsg);
  renderQuickChips(["ONA", "ON"]);
}

function renderQuickChips(options) {
  const container = document.getElementById("ai-quick-chips");
  if (!container) return;

  const list =
    Array.isArray(options) && options.length > 0
      ? options
      : ["▶ Live Sesja", "+500 ml wody", "Zapisz sen", "Jadłospis"];

  container.innerHTML = list
    .map(
      (opt) =>
        `<button class="chip-btn" style="border-color: #FFD700; color: #FFFFFF; font-weight: 700;" data-prompt="${opt.replace(/"/g, "&quot;")}">${opt}</button>`
    )
    .join("");

  container.querySelectorAll(".chip-btn").forEach((chip) => {
    chip.addEventListener("click", () => {
      const prompt = chip.getAttribute("data-prompt");
      handleUserSend(prompt === "▶ Live Sesja" ? "Trening dzisiaj" : prompt);
    });
  });
}

function appendChatMessage(role, text) {
  state.chatHistory.push({ role, text });
  if (state.chatHistory.length > 30) {
    state.chatHistory = state.chatHistory.slice(-30);
  }
  saveState();
  renderChatHistory();
}

function renderChatHistory() {
  const win = document.getElementById("ai-chat-window");
  win.innerHTML = "";
  state.chatHistory.forEach((m) => {
    const div = document.createElement("div");
    div.className = `msg ${m.role === "user" ? "msg-user" : "msg-ai"}`;
    div.style.whiteSpace = "pre-line";
    div.textContent = m.text;
    win.appendChild(div);
  });
  win.scrollTop = win.scrollHeight;
}

async function handleUserSend(customText = null) {
  const input = document.getElementById("ai-user-input");
  const text = (customText || input.value).trim();
  if (!text) return;

  if (!customText) input.value = "";
  appendChatMessage("user", text);

  const win = document.getElementById("ai-chat-window");
  const loadingDiv = document.createElement("div");
  loadingDiv.className = "msg msg-ai";
  loadingDiv.id = "ai-typing-indicator";
  loadingDiv.textContent = "Agent FORMIX AI analizuje...";
  win.appendChild(loadingDiv);
  win.scrollTop = win.scrollHeight;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "chat_max",
        code: state.vipCode,
        deviceId: state.deviceId,
        message: text,
        chatHistory: state.chatHistory.slice(-10),
        userState: {
          profile: state.profile,
          plan: state.plan,
          diet: state.diet,
          logs: state.logs
        },
        databases: {
          exercises: (DB.exercises || []).slice(0, 45).map((e) => ({
            id: e.id,
            name: e.name,
            muscle: e.muscle || e.category,
            equipment: e.equipment
          })),
          products: (DB.products || []).map((p) => ({
            id: p.id,
            name: p.name,
            kcal: p.kcal,
            protein: p.protein,
            fat: p.fat,
            carbs: p.carbs
          }))
        }
      })
    });

    const data = await res.json();
    const indicator = document.getElementById("ai-typing-indicator");
    if (indicator) indicator.remove();

    if (data.reply) {
      appendChatMessage("ai", data.reply);
    }

    if (Array.isArray(data.quickReplies) && data.quickReplies.length > 0) {
      renderQuickChips(data.quickReplies);
    } else {
      renderQuickChips(null);
    }

    if (data.stateUpdate) {
      applyAgentStateUpdate(data.stateUpdate);
    }
  } catch (err) {
    const indicator = document.getElementById("ai-typing-indicator");
    if (indicator) indicator.remove();
    appendChatMessage("ai", "Wystąpił chwilowy problem z połączeniem. Spróbuj ponownie.");
  }
}


function applyAgentStateUpdate(upd) {
  if (upd.profile) state.profile = { ...state.profile, ...upd.profile };
  if (upd.plan) state.plan = upd.plan;
  if (upd.diet) state.diet = upd.diet;

  if (upd.logAdd) {
    if (upd.logAdd.kcal) state.logs.kcal += Number(upd.logAdd.kcal) || 0;
    if (upd.logAdd.protein) state.logs.protein += Number(upd.logAdd.protein) || 0;
    if (upd.logAdd.fat) state.logs.fat += Number(upd.logAdd.fat) || 0;
    if (upd.logAdd.carbs) state.logs.carbs += Number(upd.logAdd.carbs) || 0;
    if (upd.logAdd.waterMl) state.logs.waterMl += Number(upd.logAdd.waterMl) || 0;
    if (upd.logAdd.sleepHours) state.logs.sleepHours = Number(upd.logAdd.sleepHours) || state.logs.sleepHours;
    if (upd.logAdd.trainingDone === true) state.logs.trainingDone = true;

    if (upd.logAdd.note) {
      state.logs.history.unshift({
        date: new Date().toLocaleString("pl-PL"),
        note: upd.logAdd.note
      });
    }
  }

  saveState();
  renderAllPanels();
  updateRings();
}

// --- RENDEROWANIE 4 PANELI ---
function renderAllPanels() {
  renderTrainingPanel();
  renderDietPanel();
  renderTechniqueAtlas();
  renderProgressPanel();
}

function renderTrainingPanel() {
  const box = document.getElementById("training-content");
  if (!state.plan || !Array.isArray(state.plan.days) || state.plan.days.length === 0) {
    box.innerHTML = `<div class="data-card"><p>Ukończ wywiad z Agentem <strong>FORMIX AI</strong> u góry, aby wygenerować swój plan treningowy.</p></div>`;
    return;
  }

  let html = "";
  state.plan.days.forEach((day, idx) => {
    const exList = (day.exercises || [])
      .map((ex) => `<li><strong>${ex.name}</strong> — ${ex.sets} serie × ${ex.reps} (przerwa: ${ex.rest || 90}s)</li>`)
      .join("");

    html += `
      <div class="data-card">
        <h3>${day.dayName || `Dzień ${idx + 1}`}</h3>
        <ul style="margin: 8px 0 12px 18px; font-size: 13px; color: #C0C0C0;">${exList}</ul>
        <button class="btn-crimson" style="padding: 10px; font-size: 13px;" onclick="startLiveSession(${idx})">
          ▶ URUCHOM LIVE SESJĘ
        </button>
      </div>
    `;
  });

  box.innerHTML = `<div id="live-session-container"></div>` + html;
}

// --- TRYB LIVE SESJA ZE STOPEREM PRZERW ---
let liveTimerInterval = null;

window.startLiveSession = function (dayIndex) {
  const day = state.plan.days[dayIndex];
  if (!day || !day.exercises) return;

  let currentExIdx = 0;
  let currentSet = 1;
  const container = document.getElementById("live-session-container");

  function renderStep() {
    const ex = day.exercises[currentExIdx];
    if (!ex) {
      clearInterval(liveTimerInterval);
      state.logs.trainingDone = true;
      state.logs.history.unshift({
        date: new Date().toLocaleString("pl-PL"),
        note: `Ukończono trening: ${day.dayName}`
      });
      saveState();
      updateRings();
      renderProgressPanel();
      container.innerHTML = `
        <div class="live-session-box">
          <h3 style="color: #FFD700;">🏆 TRENING UKOŃCZONY!</h3>
          <p style="margin-top: 6px;">Świetna robota. Pierścień treningu został wypełniony na 100%.</p>
        </div>
      `;
      return;
    }

    const totalSets = Number(ex.sets) || 3;
    const restSec = Number(ex.rest) || 90;

    container.innerHTML = `
      <div class="live-session-box">
        <div style="font-size: 11px; color: #FFD700; font-weight: 800;">LIVE SESJA • ${day.dayName}</div>
        <h3 style="color: #FFFFFF; font-size: 17px; margin: 4px 0;">${currentExIdx + 1}/${day.exercises.length}. ${ex.name}</h3>
        <p style="font-size: 14px; color: #C0C0C0;">Seria: <strong>${currentSet} z ${totalSets}</strong> • Cel: <strong>${ex.reps}</strong></p>
        <div id="live-timer-val" class="timer-display">GOTOWY</div>
        <div style="display: flex; gap: 8px; margin-top: 8px;">
          <button id="btn-start-rest" class="chip-btn" style="flex:1; padding: 10px;">⏱ Przerwa (${restSec}s)</button>
          <button id="btn-next-set" class="btn-crimson" style="flex:1; padding: 10px; font-size: 13px;">✓ ZALICZ SERIĘ</button>
        </div>
      </div>
    `;

    document.getElementById("btn-start-rest").onclick = () => {
      clearInterval(liveTimerInterval);
      let left = restSec;
      const timerEl = document.getElementById("live-timer-val");
      timerEl.textContent = `${left}s`;
      liveTimerInterval = setInterval(() => {
        left--;
        if (left <= 0) {
          clearInterval(liveTimerInterval);
          timerEl.textContent = "CZAS MINĄŁ!";
        } else {
          timerEl.textContent = `${left}s`;
        }
      }, 1000);
    };

    document.getElementById("btn-next-set").onclick = () => {
      clearInterval(liveTimerInterval);
      if (currentSet < totalSets) {
        currentSet++;
      } else {
        currentSet = 1;
        currentExIdx++;
      }
      renderStep();
    };
  }

  renderStep();
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
};

function renderDietPanel() {
  const box = document.getElementById("diet-content");
  if (!state.diet) {
    box.innerHTML = `<div class="data-card"><p>Twój bilans kaloryczny oraz jadłospis pojawią się tutaj po zakończeniu wywiadu z Agentem AI.</p></div>`;
    return;
  }

  const targetKcal = state.diet.targetKcal || 2200;
  const mealsHtml = (state.diet.meals || [])
    .map(
      (m) => `
      <div class="data-card">
        <h3>${m.name}</h3>
        <p>${m.description}</p>
        <p style="font-size: 11px; color: #FFD700; margin-top: 4px;">${m.kcal || 0} kcal • B: ${m.protein || 0}g • T: ${m.fat || 0}g • W: ${m.carbs || 0}g</p>
      </div>
    `
    )
    .join("");

  box.innerHTML = `
    <div class="data-card" style="border-color: #FFD700;">
      <h3>Cel dzienny: ${targetKcal} kcal</h3>
      <p>Zjedzono dziś: <strong>${Math.round(state.logs.kcal)} / ${targetKcal} kcal</strong> (B: ${Math.round(state.logs.protein)}g, T: ${Math.round(state.logs.fat)}g, W: ${Math.round(state.logs.carbs)}g)</p>
    </div>
    ${mealsHtml}
  `;
}

function renderTechniqueAtlas() {
  const box = document.getElementById("technique-content");
  if (!DB.exercises || DB.exercises.length === 0) return;

  box.innerHTML = DB.exercises
    .slice(0, 25)
    .map(
      (ex) => `
      <div class="data-card">
        <h3>${ex.name}</h3>
        <p style="font-size: 12px; color: #FFD700;">Partia: ${ex.muscle || ex.category || "-"} • Sprzęt: ${ex.equipment || "-"}</p>
        <p style="margin-top: 4px;">${ex.tips || ex.instructions || "Kontroluj fazę opuszczania i utrzymuj stabilny korpus."}</p>
      </div>
    `
    )
    .join("");
}

function renderProgressPanel() {
  const box = document.getElementById("progress-content");
  const hist = state.logs.history || [];
  const histHtml =
    hist.length === 0
      ? `<p>Brak zapisanych wpisów. Napisz do Agenta AI, np. „Ważę dziś 78 kg” lub „Wypiłem 500 ml wody”.</p>`
      : hist
          .slice(0, 15)
          .map((h) => `<div class="data-card"><p style="font-size: 11px; color: #FFD700;">${h.date}</p><p>${h.note}</p></div>`)
          .join("");

  box.innerHTML = `
    <div class="data-card">
      <h3>Podsumowanie dnia (${state.logs.date})</h3>
      <p>Trening: <strong>${state.logs.trainingDone ? "Wykonany ✓" : "Oczekuje"}</strong></p>
      <p>Nawodnienie: <strong>${(state.logs.waterMl / 1000).toFixed(1)} L</strong></p>
      <p>Sen: <strong>${state.logs.sleepHours} h</strong></p>
    </div>
    ${histHtml}
  `;
}

// --- AKTUALIZACJA 4 PIERŚCIENI NA ŻYWO ---
function updateRings() {
  const targetKcal = (state.diet && state.diet.targetKcal) || 2200;
  const targetWater = (state.diet && state.diet.targetWaterMl) || 2500;
  const targetSleep = 8.0;

  const trainPct = state.logs.trainingDone ? 100 : 0;
  const kcalPct = Math.min(100, Math.round((state.logs.kcal / targetKcal) * 100));
  const waterPct = Math.min(100, Math.round((state.logs.waterMl / targetWater) * 100));
  const sleepPct = Math.min(100, Math.round((state.logs.sleepHours / targetSleep) * 100));

  const rTrain = document.getElementById("ring-training");
  rTrain.style.setProperty("--pct", trainPct);
  rTrain.setAttribute("data-val", `${trainPct}%`);

  const rKcal = document.getElementById("ring-calories");
  rKcal.style.setProperty("--pct", kcalPct);
  rKcal.setAttribute("data-val", `${Math.round(state.logs.kcal)}`);

  const rWater = document.getElementById("ring-water");
  rWater.style.setProperty("--pct", waterPct);
  rWater.setAttribute("data-val", `${(state.logs.waterMl / 1000).toFixed(1)}L`);

  const rSleep = document.getElementById("ring-sleep");
  rSleep.style.setProperty("--pct", sleepPct);
  rSleep.setAttribute("data-val", `${state.logs.sleepHours}h`);
}
