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
    const rawEx = await exRes.json();
    const rawProd = await prodRes.json();

    DB.exercises = Array.isArray(rawEx)
      ? rawEx
      : Array.isArray(rawEx.exercises)
      ? rawEx.exercises
      : Object.values(rawEx).flat().filter((x) => x && typeof x === "object");

    DB.products = Array.isArray(rawProd)
      ? rawProd
      : Array.isArray(rawProd.products)
      ? rawProd.products
      : Object.values(rawProd).flat().filter((x) => x && typeof x === "object");

    renderTechniqueAtlas();
  } catch (err) {
    console.error("Błąd ładowania baz JSON:", err);
  }
}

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
      renderQuickChips(null);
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
    errBox.textContent = "Błąd połączenia z serwerem: " + (e.message || e);
  } finally {
    btn.disabled = false;
    btn.textContent = "AKTYWUJ DOSTĘP PRO MAX";
  }
}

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
    if (confirm("Rozpocząć nowy wywiad i przebudować plan?")) {
      state.chatHistory = [];
      saveState();
      startInitialInterview();
    }
  });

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

  document.querySelectorAll(".close-panel").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-close");
      document.getElementById(targetId).classList.add("hidden");
      document.querySelectorAll(".module-tile").forEach((t) => t.classList.remove("active"));
    });
  });
}

const INTERVIEW_STEPS = [
  { key: "gender", q: "Krok 1/6: Wybierz płeć:", options: ["ONA", "ON"] },
  { key: "age", q: "Krok 2/6: Podaj swój wiek (np. 30):", options: ["24", "30", "38", "45"] },
  { key: "weight", q: "Krok 3/6: Podaj aktualną wagę w kg (np. 75):", options: ["58", "68", "78", "88", "98"] },
  { key: "height", q: "Krok 4/6: Podaj wzrost w cm (np. 176):", options: ["164", "172", "180", "188"] },
  { key: "goal", q: "Krok 5/6: Wybierz główny cel:", options: ["Siła i masa", "Redukcja i rzeźba", "Pośladki i wysmuklenie"] },
  { key: "days", q: "Krok 6/6: Ile dni w tygodniu trenujesz i na jakim sprzęcie?", options: ["3 dni • Siłownia", "4 dni • Siłownia", "3 dni • Dom / Hantle", "3 dni • Bez sprzętu"] }
];

function startInitialInterview() {
  state.profile = { _step: 0 };
  saveState();
  appendChatMessage("ai", "Witaj w FORMIX PRO MAX. Wypełnij szybki wywiad (6 kliknięć), a algorytm od razu ułoży Twój plan i makro.\n\n" + INTERVIEW_STEPS[0].q);
  renderQuickChips(INTERVIEW_STEPS[0].options);
}

function renderQuickChips(options) {
  const container = document.getElementById("ai-quick-chips");
  if (!container) return;

  const list =
    Array.isArray(options) && options.length > 0
      ? options
      : ["▶ Live Sesja", "+500 ml wody", "Zapisz sen 8h", "Zjadłem 500 kcal"];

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
  if (state.chatHistory.length > 30) state.chatHistory = state.chatHistory.slice(-30);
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
function buildLocalPlanAndDiet(prof) {
  const isWoman = String(prof.gender || "").toUpperCase().includes("ONA");
  const age = parseInt(prof.age, 10) || 30;
  const weight = parseFloat(String(prof.weight).replace(",", ".")) || (isWoman ? 62 : 80);
  const height = parseInt(prof.height, 10) || (isWoman ? 168 : 180);
  const goalStr = String(prof.goal || "");
  const daysStr = String(prof.days || "3");
  const numDays = daysStr.includes("4") ? 4 : daysStr.includes("5") ? 5 : 3;

  const bmr = isWoman
    ? 10 * weight + 6.25 * height - 5 * age - 161
    : 10 * weight + 6.25 * height - 5 * age + 5;
  let targetKcal = Math.round(bmr * 1.45);
  if (goalStr.toLowerCase().includes("reduk") || goalStr.toLowerCase().includes("wysmuk")) {
    targetKcal -= 350;
  } else if (goalStr.toLowerCase().includes("masa") || goalStr.toLowerCase().includes("siła")) {
    targetKcal += 250;
  }
  const targetWaterMl = Math.round(weight * 35);

  const allEx = Array.isArray(DB.exercises) && DB.exercises.length > 0 ? DB.exercises : [
    { name: "Przysiady ze sztangą / hantlami", sets: 4, reps: "8-10", rest: 90 },
    { name: "Wyciskanie hantli na ławce", sets: 3, reps: "10-12", rest: 90 },
    { name: "Wiosłowanie hantlem w opadzie", sets: 3, reps: "10-12", rest: 90 },
    { name: "Hip Thrust (wypychanie bioder)", sets: 4, reps: "10-12", rest: 90 },
    { name: "Plank (deska)", sets: 3, reps: "45s", rest: 60 }
  ];

  const days = [];
  for (let d = 0; d < numDays; d++) {
    const sliceStart = (d * 4) % Math.max(1, allEx.length);
    const chosen = [];
    for (let k = 0; k < Math.min(5, allEx.length); k++) {
      const item = allEx[(sliceStart + k) % allEx.length];
      chosen.push({
        name: item.name,
        sets: isWoman && goalStr.toLowerCase().includes("poślad") ? 4 : 3,
        reps: goalStr.toLowerCase().includes("siła") ? "6-8" : "10-12",
        rest: 90
      });
    }
    days.push({
      dayName: `Trening ${d + 1} (${daysStr})`,
      exercises: chosen
    });
  }

  const mealKcal = Math.round(targetKcal / 4);
  const pGrams = Math.round((targetKcal * 0.28) / 4 / 4);
  const fGrams = Math.round((targetKcal * 0.27) / 9 / 4);
  const cGrams = Math.round((targetKcal * 0.45) / 4 / 4);

  const meals = [
    { name: "Posiłek 1 — Śniadanie białkowo-węglowodanowe", description: "Płatki owsiane, jaja kurze / skyr naturalny, owoce jagodowe i orzechy.", kcal: mealKcal, protein: pGrams, fat: fGrams, carbs: cGrams },
    { name: "Posiłek 2 — Obiad główny", description: "Pierś z kurczaka lub indyka, ryż basmati / ziemniaki, warzywa i oliwa z oliwek.", kcal: mealKcal, protein: pGrams, fat: fGrams, carbs: cGrams },
    { name: "Posiłek 3 — Posiłek okołotreningowy", description: "Makaron pełnoziarnisty lub wafle ryżowe, chudy twaróg / odżywka białkowa i banan.", kcal: mealKcal, protein: pGrams, fat: fGrams, carbs: cGrams },
    { name: "Posiłek 4 — Kolacja regeneracyjna", description: "Łosoś lub dorsz / serek wiejski, chleb żytni na zakwasie i świeże warzywa.", kcal: mealKcal, protein: pGrams, fat: fGrams, carbs: cGrams }
  ];

  state.plan = { days };
  state.diet = { targetKcal, targetWaterMl, meals };
  saveState();
  renderAllPanels();
  updateRings();
}

async function handleUserSend(customText = null) {
  const input = document.getElementById("ai-user-input");
  const text = (customText || input.value).trim();
  if (!text) return;

  if (!customText) input.value = "";
  appendChatMessage("user", text);

  if (state.profile && typeof state.profile._step === "number" && state.profile._step < INTERVIEW_STEPS.length) {
    const idx = state.profile._step;
    state.profile[INTERVIEW_STEPS[idx].key] = text;
    state.profile._step = idx + 1;
    saveState();

    if (state.profile._step < INTERVIEW_STEPS.length) {
      const nextStep = INTERVIEW_STEPS[state.profile._step];
      appendChatMessage("ai", nextStep.q);
      renderQuickChips(nextStep.options);
      return;
    } else {
      delete state.profile._step;
      buildLocalPlanAndDiet(state.profile);
      renderQuickChips(null);
      appendChatMessage(
        "ai",
        `Gotowe! Twój plan (${state.plan.days.length} dni) i dieta (${state.diet.targetKcal} kcal, woda ${(state.diet.targetWaterMl / 1000).toFixed(1)} L) są już zapisane w kafelkach TRENING i DIETA poniżej.\n\nMożesz teraz klikać szybkie akcje albo pisać do mnie (np. "wypiłem 500 ml wody", "zjadłem 600 kcal", "spałem 8 godzin").`
      );
      return;
    }
  }

  const lower = text.toLowerCase();
  if (lower.includes("wod")) {
    const mlMatch = lower.match(/(\d+)/);
    const ml = mlMatch ? (Number(mlMatch[1]) < 10 ? Number(mlMatch[1]) * 1000 : Number(mlMatch[1])) : 500;
    applyAgentStateUpdate({ logAdd: { waterMl: ml, note: `Wypito ${ml} ml wody` } });
    appendChatMessage("ai", `Zapisano +${ml} ml wody. Pierścień nawodnienia zaktualizowany!`);
    return;
  }
  if (lower.includes("sen") || lower.includes("spał")) {
    const hMatch = lower.match(/(\d+(?:[.,]\d+)?)/);
    const hrs = hMatch ? parseFloat(hMatch[1].replace(",", ".")) : 8;
    applyAgentStateUpdate({ logAdd: { sleepHours: hrs, note: `Sen: ${hrs} h` } });
    appendChatMessage("ai", `Zapisano ${hrs} h snu. Pierścień regeneracji zaktualizowany!`);
    return;
  }
  if (lower.includes("kcal") || lower.includes("zjadł")) {
    const kMatch = lower.match(/(\d+)/);
    if (kMatch && Number(kMatch[1]) > 50) {
      const kc = Number(kMatch[1]);
      applyAgentStateUpdate({ logAdd: { kcal: kc, note: `Posiłek: ${kc} kcal` } });
      appendChatMessage("ai", `Dodałem +${kc} kcal do dzisiejszego bilansu.`);
      return;
    }
  }
  if (lower.includes("trening dzisiaj") && state.plan && state.plan.days && state.plan.days.length > 0) {
    document.querySelector('[data-panel="panel-training"]').click();
    window.startLiveSession(0);
    appendChatMessage("ai", "Uruchomiłem Live Sesję poniżej — zaliczaj kolejne serie i odliczaj przerwy!");
    return;
  }

  const win = document.getElementById("ai-chat-window");
  const loadingDiv = document.createElement("div");
  loadingDiv.className = "msg msg-ai";
  loadingDiv.id = "ai-typing-indicator";
  loadingDiv.textContent = "Trener AI pisze...";
  win.appendChild(loadingDiv);
  win.scrollTop = win.scrollHeight;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "czat",
        pytanie: text,
        historia: state.chatHistory.slice(-6).map((m) => ({ role: m.role === "user" ? "user" : "ai", text: m.text })),
        profil: state.profile ? {
          wiek: state.profile.age,
          waga: state.profile.weight,
          wzrost: state.profile.height,
          cel: state.profile.goal,
          kcal: state.diet ? state.diet.targetKcal : 2200
        } : null
      })
    });
    const data = await res.json();
    const indicator = document.getElementById("ai-typing-indicator");
    if (indicator) indicator.remove();

    appendChatMessage("ai", data.reply || data.error || "Gotowe!");
  } catch (err) {
    const indicator = document.getElementById("ai-typing-indicator");
    if (indicator) indicator.remove();
    appendChatMessage("ai", "Błąd połączenia z trenerem AI. Spróbuj ponownie.");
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
