const API_URL = "https://" + ["formix-ai-api", "mocop", "workers", "dev"].join(".");

const FOOD_TAGS = [
  "Kurczak", "Indyk", "Wołowina", "Ryba", "Jajka", "Twaróg",
  "Skyr", "Jogurt", "Mozzarella", "Ziemniaki", "Bataty", "Ryż",
  "Kasza", "Makaron", "Owsianka", "Pieczywo", "Oliwa", "Awokado",
  "Orzechy", "Banan", "Owoce"
];

const MEALS = [
  { id: "m1", name: "Jajecznica (4 jajka) + 2 bułki + pomidor i szczypiorek", p: 35, f: 22, c: 52, tags: ["jajka", "pieczywo"] },
  { id: "m2", name: "Pierś z kurczaka 200g + ziemniaki 300g + oliwa + surówka", p: 46, f: 12, c: 55, tags: ["kurczak", "ziemniaki", "oliwa"] },
  { id: "m3", name: "Twaróg półtłusty 200g + skyr + banan + orzechy włoskie", p: 45, f: 14, c: 48, tags: ["twaróg", "skyr", "banan", "orzechy"] },
  { id: "m4", name: "Łosoś pieczony 160g + ryż basmati 80g + awokado", p: 36, f: 24, c: 62, tags: ["ryba", "ryż", "awokado"] },
  { id: "m5", name: "Owsianka białkowa (płatki 70g + skyr + masło orzechowe + owoce)", p: 38, f: 15, c: 58, tags: ["owsianka", "skyr", "orzechy", "owoce"] },
  { id: "m6", name: "Indyk mielony 200g + kasza gryczana 80g + oliwa + ogórek", p: 44, f: 14, c: 56, tags: ["indyk", "kasza", "oliwa"] },
  { id: "m7", name: "Kanapki z szynką z kurczaka i jajkiem + skyr pitny", p: 40, f: 13, c: 54, tags: ["kurczak", "jajka", "pieczywo", "skyr"] },
  { id: "m8", name: "Wołowina chuda 180g + bataty pieczone 300g + oliwa", p: 42, f: 16, c: 60, tags: ["wołowina", "bataty", "oliwa"] },
  { id: "m9", name: "Makaron pełnoziarnisty 90g + kurczak 180g + mozzarella light", p: 52, f: 14, c: 64, tags: ["makaron", "kurczak", "mozzarella"] },
  { id: "m10", name: "Szejk regeneracyjny (WPC 30g + płatki owsiane 80g + mleko + banan)", p: 42, f: 11, c: 76, tags: ["owsianka", "banan"] },
  { id: "m11", name: "Omlet na słodko (3 jajka + płatki owsiane 50g + jogurt + owoce)", p: 32, f: 18, c: 46, tags: ["jajka", "owsianka", "jogurt", "owoce"] },
  { id: "m12", name: "Dorsz / Miruna pieczona 220g + ziemniaki 300g + oliwa", p: 44, f: 11, c: 52, tags: ["ryba", "ziemniaki", "oliwa"] },
  { id: "m13", name: "Tosty z indykiem, mozzarellą i awokado (3 kromki żytnie)", p: 38, f: 19, c: 48, tags: ["pieczywo", "indyk", "mozzarella", "awokado"] },
  { id: "m14", name: "Ryż jaśminowy 80g + indyk 200g + orzechy nerkowca 20g", p: 47, f: 13, c: 68, tags: ["ryż", "indyk", "orzechy"] }
];

const FOOD_CALC = [
  { n: "Płatki owsiane górskie (100g)", p: 13, f: 7, c: 62 },
  { n: "Odżywka białkowa WPC (100g)", p: 80, f: 5, c: 7 },
  { n: "Mleko 1,2% tłuszczu (100ml)", p: 3.3, f: 1.2, c: 4.8 },
  { n: "Mleko 2% tłuszczu (100ml)", p: 3.3, f: 2, c: 4.8 },
  { n: "Pierś z kurczaka surowa (100g)", p: 21.5, f: 1.3, c: 0 },
  { n: "Pierś z indyka surowa (100g)", p: 21, f: 1.5, c: 0 },
  { n: "Wołowina chuda / polędwica (100g)", p: 21, f: 5, c: 0 },
  { n: "Schab wieprzowy surowy (100g)", p: 21, f: 6, c: 0 },
  { n: "Łosoś świeży (100g)", p: 20, f: 13, c: 0 },
  { n: "Dorsz / Mintaj filet (100g)", p: 18, f: 0.7, c: 0 },
  { n: "Tuńczyk w sosie własnym (100g)", p: 25, f: 1, c: 0 },
  { n: "Jajko kurze całe (100g ≈ 2 szt.)", p: 12.5, f: 9.7, c: 0.7 },
  { n: "Twaróg chudy (100g)", p: 19.8, f: 0.5, c: 3.5 },
  { n: "Twaróg półtłusty (100g)", p: 18.7, f: 4.7, c: 3.7 },
  { n: "Skyr naturalny (100g)", p: 12, f: 0.2, c: 4.1 },
  { n: "Jogurt grecki naturalny (100g)", p: 6, f: 9, c: 4 },
  { n: "Ser mozzarella light (100g)", p: 19, f: 9, c: 2 },
  { n: "Ryż biały / basmati suchy (100g)", p: 7, f: 0.7, c: 78 },
  { n: "Kasza gryczana / jaglana sucha (100g)", p: 12.6, f: 3.1, c: 69 },
  { n: "Makaron pełnoziarnisty suchy (100g)", p: 13, f: 2.5, c: 65 },
  { n: "Ziemniaki obrane (100g)", p: 2, f: 0.1, c: 17 },
  { n: "Bataty obrane (100g)", p: 1.6, f: 0.1, c: 20 },
  { n: "Chleb żytni / pełnoziarnisty (100g)", p: 7, f: 1.5, c: 48 },
  { n: "Banan bez skórki (100g)", p: 1.1, f: 0.3, c: 22.8 },
  { n: "Jabłko / Owoce leśne (100g)", p: 0.5, f: 0.3, c: 12 },
  { n: "Awokado (100g)", p: 2, f: 15, c: 8.5 },
  { n: "Oliwa z oliwek / masło (100g)", p: 0, f: 95, c: 0 },
  { n: "Masło orzechowe / orzechy (100g)", p: 25, f: 50, c: 14 }
];

const EX_DB = {
  gym_upper_a: [
    ["g1", "Modlitewnik EZ (Priorytet biceps)", "8-10", "Łokcie oparte stabilnie o poduszkę, pełny zakres ruchu."],
    ["g2", "Podciąganie / Ściąganie drążka", "6-10", "Klatka wypchnięta w górę, ciągnij łokcie w dół bez bujania."],
    ["g3", "Wyciskanie hantli skos dodatni", "8-10", "Ściągnij łopatki do ławki, kontroluj opuszczanie hantli."],
    ["g4", "Wiosłowanie sztangą / hantlem", "8-10", "Plecy proste, przyciągaj ciężar w stronę biodra."],
    ["g8", "Wznosy hantli bokiem stojąc", "12-15", "Prowadź ruch łokciem do linii barków, lekko pochyl tułów."],
    ["g9", "Face Pull (lina do twarzy)", "12-15", "Ciągnij linę do czoła z rotacją zewnętrzną dłoni."],
    ["g10", "Prostowanie ramion wyciąg (triceps)", "10-15", "Łokcie przyklejone do tułowia, pełny wyprost w dół."]
  ],
  gym_upper_b: [
    ["g10", "Prostowanie nad głową z liną (Priorytet triceps)", "10-12", "Łokcie skierowane w górę, pełne rozciągnięcie tricepsa."],
    ["g6", "Wyciskanie sztangi ławka płaska", "6-8", "Stopy mocno wbite w podłogę, łopatki ściągnięte do ławki."],
    ["g7", "Wiosłowanie siedząc wyciąg dolny", "8-12", "Przyciągaj uchwyt do dolnej części brzucha, spinaj łopatki."],
    ["g4", "OHP (Wyciskanie żołnierskie)", "6-10", "Napnij mocno brzuch i pośladki, nie wyginaj lędźwi."],
    ["g5", "Dipy + Wznosy bokiem + Młotki (superseria)", "10-15", "Kontrolowane tempo, pełne dopięcie ramion i barków."]
  ],
  gym_lower_a: [
    ["g11", "Przysiad ze sztangą / Suwnica", "6-10", "Stopy na szerokość barków, kolana kieruj na zewnątrz."],
    ["g12", "RDL ze sztangą (dwugłowe uda)", "8-10", "Lekko ugięte kolana, wypychaj biodra mocno w tył."],
    ["g16", "Przysiad bułgarski z hantlami", "8-12", "Stabilny tułów, zejście w pełnym zakresie ruchu."],
    ["g15", "Hip Thrust (pośladki i siła)", "8-12", "Mocne spięcie pośladków w górze przez 1 sekundę."],
    ["g14", "Łydki + Allachy brzuch", "12-15", "Pełne wspięcie na palce + mocne spięcie mięśni brzucha."]
  ],
  gym_glutes: [
    ["g15", "Hip Thrust (wypychanie bioder)", "8-12", "Podbródek do klatki, mocne spięcie pośladków w górze przez 1s."],
    ["g16", "Przysiad bułgarski z hantlami", "10-12", "Lekko pochyl tułów do przodu, aby mocniej zaangażować pośladek."],
    ["g17", "RDL z hantlami / sztangą", "10-12", "Prowadź ciężar blisko nóg, rozciągnij tył uda i pośladek."],
    ["g18", "Odwodzenie nóg na maszynie / z gumą", "15-20", "Płynny ruch bez szarpania, pauza w maksymalnym odwiedzeniu."],
    ["g19", "Martwy robak (Dead Bug — brzuch)", "12", "Wciśnij odcinek lędźwiowy w matę przez cały czas trwania serii."]
  ],
  home_glutes: [
    ["h1", "Mostek biodrowy jednonóż / z hantlem", "12-15", "Odepchnij się z pięt, zatrzymaj mocne spięcie na górze na 2s."],
    ["h2", "Przysiad bułgarski przy kanapie", "10-12", "Lekko pochyl tułów do przodu, kolano stabilnie w linii stopy."],
    ["h3", "RDL z hantlami / gumą oporową", "10-12", "Plecy proste, wypychaj biodra w tył aż poczujesz rozciąganie."],
    ["h4", "Odwodzenie nogi w tył w klęku (Kickbacks)", "15-20", "Nie wyginaj lędźwi, ruch wychodzi wyłącznie z pośladka."],
    ["h5", "Martwy robak (Dead Bug — brzuch)", "12", "Lędźwia przyklejone do podłogi, powolny ruch kończyn."]
  ],
  home_upper: [
    ["h6", "Pompki (klasyczne lub o kanapę)", "8-15", "Ciało w jednej linii, łokcie pod kątem 45 stopni do tułowia."],
    ["h7", "Wiosłowanie hantlem / pod stołem", "10-12", "Ściągaj łopatki mocno do siebie, otwieraj klatkę."],
    ["h8", "Wyciskanie hantli nad głowę", "10-12", "Napnij brzuch, nie wyginaj dolnego odcinka pleców."],
    ["h9", "Dipy na krześle / Wznosy bokiem", "12-15", "Barki opuszczone, pełna kontrola w dół i w górę."]
  ],
  home_full: [
    ["h10", "Przysiad szeroki (Sumo) z pauzą 2s", "12-15", "Szeroki rozstaw stóp, kolana na zewnątrz, klatka wysoko."],
    ["h11", "Jaskółka (RDL jednonóż)", "10", "Utrzymaj równowagę, biodra równolegle do podłogi."],
    ["h12", "Pompki wąskie / diamentowe", "8-12", "Łokcie blisko ciała, mocna praca ramion i klatki."],
    ["h13", "Plank z dotykaniem barków", "30-40s", "Nie kołysz biodrami na boki, mocno napnij brzuch."]
  ]
};

let d = {
  done: false, clientId: "", trialStart: "", pro: false, theme: "green",
  g: "male", w: "", m: "", h: "", p: "", goal: "strength",
  lvl: "beg", days: 3, mj: "gym", s: 7.5, sq: "ok",
  k: 2200, bp: 150, tf: 65, wc: 250,
  pn: 0, fn: 0, cn: 0, st: 0, dy: 0,
  lg: {}, reps: {}, checks: {}, lastSession: {}, history: [],
  diet: { m: 4, likedTags: [], hate: "" }, eatenLog: {},
  regLogs: [], achs: [], remTime: "17:00"
};

function setTheme(t) {
  d.theme = t;
  document.documentElement.setAttribute("data-theme", t);
  sv();
}

function ensureClient() {
  if (!d.clientId) d.clientId = "FORMIX-" + Math.floor(100000 + Math.random() * 900000);
  if (!d.trialStart) d.trialStart = todayStr();
}
function sv() { ensureClient(); try { localStorage.setItem("fx_neon", JSON.stringify(d)); } catch (e) {} }
function todayStr() { return new Date().toISOString().slice(0, 10); }
function buildPlan() {
  const isGym = d.mj === "gym";
  const isGlutes = d.goal === "glutes" || (d.g === "female" && d.goal !== "strength");

  if (isGym) {
    if (d.days === 2) return [
      { n: "Dzień 1: CAŁE CIAŁO A", e: [EX_DB.gym_lower_a[0], EX_DB.gym_upper_a[0], EX_DB.gym_upper_a[1], EX_DB.gym_lower_a[3]] },
      { n: "Dzień 2: CAŁE CIAŁO B", e: [EX_DB.gym_glutes[0], EX_DB.gym_upper_b[0], EX_DB.gym_upper_b[1], EX_DB.gym_upper_b[2]] }
    ];
    if (d.days === 3) return isGlutes ? [
      { n: "Dzień 1: POŚLADKI I DÓŁ A", e: EX_DB.gym_glutes },
      { n: "Dzień 2: GÓRA I POSTAWA", e: EX_DB.gym_upper_a },
      { n: "Dzień 3: DÓŁ I CORE B", e: EX_DB.gym_lower_a }
    ] : [
      { n: "Dzień 1: GÓRA A (Siła)", e: EX_DB.gym_upper_a },
      { n: "Dzień 2: DÓŁ + CORE", e: EX_DB.gym_lower_a },
      { n: "Dzień 3: GÓRA B (Objętość)", e: EX_DB.gym_upper_b }
    ];
    const base4 = [
      { n: "Dzień 1: GÓRA A", e: EX_DB.gym_upper_a },
      { n: "Dzień 2: DÓŁ A (Pośladki/Uda)", e: EX_DB.gym_glutes },
      { n: "Dzień 3: GÓRA B", e: EX_DB.gym_upper_b },
      { n: "Dzień 4: DÓŁ B (Siła/Core)", e: EX_DB.gym_lower_a }
    ];
    if (d.days === 5) base4.push({ n: "Dzień 5: SPRAWNOŚĆ I CORE", e: [EX_DB.gym_upper_b[2], EX_DB.gym_upper_b[3], EX_DB.gym_glutes[3], EX_DB.gym_lower_a[3]] });
    return base4;
  } else {
    if (d.days === 2) return [
      { n: "Dzień 1: DOM A (Pośladki/Góra)", e: [EX_DB.home_glutes[0], EX_DB.home_glutes[1], EX_DB.home_upper[0], EX_DB.home_glutes[4]] },
      { n: "Dzień 2: DOM B (Full Body)", e: [EX_DB.home_full[0], EX_DB.home_upper[1], EX_DB.home_full[1], EX_DB.home_full[3]] }
    ];
    const base3 = [
      { n: "Dzień 1: POŚLADKI I NOGI A", e: EX_DB.home_glutes },
      { n: "Dzień 2: GÓRA CIAŁA I POSTAWA", e: EX_DB.home_upper },
      { n: "Dzień 3: FULL BODY I CORE", e: EX_DB.home_full }
    ];
    if (d.days >= 4) base3.push({ n: "Dzień 4: POŚLADKI I BRZUCH B", e: [EX_DB.home_glutes[0], EX_DB.home_full[0], EX_DB.home_glutes[3], EX_DB.home_full[3]] });
    if (d.days === 5) base3.push({ n: "Dzień 5: MOBILNOŚĆ I CORE", e: [EX_DB.home_full[1], EX_DB.home_upper[3], EX_DB.home_glutes[4], EX_DB.home_full[3]] });
    return base3;
  }
}

function setG(x) {
  d.g = x;
  document.getElementById("btn-m").style.borderColor = (x === "male") ? "var(--neon)" : "rgba(255,255,255,0.2)";
  document.getElementById("btn-m").style.color = (x === "male") ? "var(--neon)" : "#e2e8f0";
  document.getElementById("btn-f").style.borderColor = (x === "female") ? "var(--neon)" : "rgba(255,255,255,0.2)";
  document.getElementById("btn-f").style.color = (x === "female") ? "var(--neon)" : "#e2e8f0";
}

function openOb() {
  document.getElementById("p1").style.display = "none";
  document.getElementById("p2").style.display = "block";
  document.getElementById("p3").style.display = "none";
  setG(d.g || "male");
  document.getElementById("iw").value = d.w || "";
  document.getElementById("im").value = d.m || "";
  document.getElementById("ih").value = d.h || "";
  document.getElementById("ip").value = d.p || "";
  document.getElementById("igoal").value = d.goal || "strength";
  document.getElementById("ilvl").value = d.lvl || "beg";
  document.getElementById("idays").value = d.days || 3;
  document.getElementById("imj").value = d.mj || "gym";
  document.getElementById("is").value = d.s || 7.5;
  document.getElementById("isq").value = d.sq || "ok";
}

function showApp() {
  document.getElementById("p1").style.display = "none";
  document.getElementById("p2").style.display = "none";
  document.getElementById("p3").style.display = "block";
  drw();
}

function saveP() {
  const wVal = +document.getElementById("iw").value;
  const mVal = +document.getElementById("im").value;
  const hVal = +document.getElementById("ih").value;
  if (!wVal || !mVal || !hVal) { alert("Wpisz swój wiek, wagę i wzrost!"); return; }

  d.w = wVal; d.m = mVal; d.h = hVal;
  d.p = document.getElementById("ip").value.trim();
  d.goal = document.getElementById("igoal").value;
  d.lvl = document.getElementById("ilvl").value;
  d.days = +document.getElementById("idays").value || 3;
  d.mj = document.getElementById("imj").value;
  d.s = +document.getElementById("is").value || 7.5;
  d.sq = document.getElementById("isq").value;
  d.dy = 0; d.done = true; d.checks = {};

  const base = (d.g === "male") ? 5 : -161;
  const mult = d.days >= 4 ? 1.55 : 1.45;
  const tdee = Math.round(((10 * d.m) + (6.25 * d.h) - (5 * d.w) + base) * mult);
  d.bp = Math.round(d.m * 1.9);
  d.tf = Math.round(d.m * 0.85);
  d.k = (d.goal === "strength") ? tdee + 150 : tdee;
  d.wc = Math.max(120, Math.round((d.k - (d.bp * 4 + d.tf * 9)) / 4));

  sv();
  showApp();
}

function updateCockpitRingsAndAgent() {
  const kNow = d.pn * 4 + d.fn * 9 + d.cn * 4;
  const kcalPct = Math.min(100, Math.round((kNow / Math.max(1, d.k)) * 100));
  const protPct = Math.min(100, Math.round((d.pn / Math.max(1, d.bp)) * 100));
  const sleepPct = Math.min(100, Math.round((d.s / 8) * 100));
  const todayDone = (d.history || []).some(h => h.date === todayStr());
  const trPct = todayDone ? 100 : 0;

  const rTr = document.getElementById("ring-tr");
  if (rTr) { rTr.style.setProperty("--p", trPct); document.getElementById("rp-tr").textContent = trPct + "%"; }
  const rKc = document.getElementById("ring-kc");
  if (rKc) { rKc.style.setProperty("--p", kcalPct); document.getElementById("rp-kc").textContent = kcalPct + "%"; }
  const rPr = document.getElementById("ring-pr");
  if (rPr) { rPr.style.setProperty("--p", protPct); document.getElementById("rp-pr").textContent = protPct + "%"; }
  const rSl = document.getElementById("ring-sl");
  if (rSl) { rSl.style.setProperty("--p", sleepPct); document.getElementById("rp-sl").textContent = d.s + "h"; }

  const bubble = document.getElementById("ai-live-bubble");
  if (bubble) {
    const plans = buildPlan();
    const curPlan = plans[d.dy] ? plans[d.dy].n : "Trening dnia";
    const pLeft = Math.max(0, d.bp - d.pn);
    const kLeft = Math.max(0, d.k - kNow);
    bubble.innerHTML = `<b class="grn">FORMIX AI:</b> Dziś w planie: <b>${curPlan}</b>. Do celu zostało Ci <b>${kLeft} kcal</b> i <b>${pLeft}g białka</b>. Kliknij kafelek poniżej lub zapytaj mnie!`;
  }
}

async function askCockpitAI(customQuestion) {
  const inp = document.getElementById("cockpit-ai-in");
  const q = (customQuestion || (inp ? inp.value : "")).trim();
  if (!q) return;
  if (!customQuestion && inp) inp.value = "";

  const bubble = document.getElementById("ai-live-bubble");
  if (bubble) bubble.innerHTML = `<b class="grn">FORMIX AI:</b> Analizuję Twój profil i plan...`;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "czat",
        pytanie: q,
        profil: { wiek: d.w, waga: d.m, wzrost: d.h, cel: d.goal, kcal: d.k }
      })
    });
    const data = await res.json();
    if (bubble) bubble.innerHTML = `<b class="grn">FORMIX AI:</b> ${data.reply || data.error || "Gotowe!"}`;
  } catch (e) {
    if (bubble) bubble.innerHTML = `<b class="grn">FORMIX AI:</b> Błąd połączenia z serwerem. Spróbuj ponownie.`;
  }
}

function quickAskAI(txt) {
  askCockpitAI(txt);
}
function drw() {
  const mp = { gym: "Siłownia", home: "Dom+Sprzęt", body: "Dom" };
  const plans = buildPlan();
  if (d.dy >= plans.length) d.dy = 0;

  document.getElementById("t-m").innerText = mp[d.mj] + " • " + d.days + " dni";
  document.getElementById("kn").innerText = d.pn * 4 + d.fn * 9 + d.cn * 4;
  document.getElementById("km").innerText = d.k;
  document.getElementById("pn").innerText = d.pn;
  document.getElementById("pm").innerText = d.bp;
  document.getElementById("fn").innerText = d.fn;
  document.getElementById("fm").innerText = d.tf;
  document.getElementById("cn").innerText = d.cn;
  document.getElementById("cm").innerText = d.wc;
  document.getElementById("sn").innerText = d.st;
  document.getElementById("cw").value = d.m;
  document.getElementById("cs").value = d.s;

  const wd = document.getElementById("wd");
  wd.innerHTML = "";
  plans.forEach((item, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = item.n;
    wd.appendChild(opt);
  });
  wd.value = d.dy;

  const pl = plans[d.dy];
  document.getElementById("wn").innerText = pl.n;

  const exl = document.getElementById("exl");
  exl.innerHTML = "";
  const setsCount = d.lvl === "beg" ? 3 : (d.lvl === "mid" ? 4 : 5);

  const warmBox = document.createElement("div");
  warmBox.className = "box";
  warmBox.style.borderColor = "#eab308";
  const wTitle = document.createElement("div");
  wTitle.className = "row";
  const wb = document.createElement("b");
  wb.style.color = "#facc15";
  wb.textContent = "ROZGRZEWKA OBOWIĄZKOWA (6 min)";
  const wChk = document.createElement("input");
  wChk.type = "checkbox";
  wChk.style.width = "22px";
  wChk.style.height = "22px";
  wChk.checked = !!(d.checks && d.checks["warm_" + d.dy]);
  wChk.onchange = function () {
    if (!d.checks) d.checks = {};
    d.checks["warm_" + d.dy] = this.checked;
    sv();
  };
  wTitle.append(wb, wChk);

  const isLower = pl.n.toLowerCase().includes("dół") || pl.n.toLowerCase().includes("pośladki") || pl.n.toLowerCase().includes("nogi");
  const wText = document.createElement("div");
  wText.className = "sub";
  wText.style.marginTop = "6px";
  wText.textContent = isLower
    ? "1) Krążenia bioder i kolan 2 min • 2) Mostki biodrowe 2x15 • 3) Przysiad bez ciężaru 2x10 • 4) 1 seria wstępna (50% ciężaru)."
    : "1) Krążenia ramion i łopatek 2 min • 2) Odwodzenie ramion 2x15 • 3) Pompki o podwyższenie 2x10 • 4) 1 seria wstępna (50% ciężaru).";
  warmBox.append(wTitle, wText);
  exl.appendChild(warmBox);

  pl.e.forEach(x => {
    const box = document.createElement("div");
    box.className = "box";

    const top = document.createElement("div");
    top.className = "row";
    top.style.marginBottom = "4px";
    const title = document.createElement("b");
    title.textContent = x[1];
    const badge = document.createElement("span");
    badge.className = "grn";
    badge.textContent = setsCount + "x" + x[2];
    top.append(title, badge);

    const tip = document.createElement("div");
    tip.className = "sub";
    tip.style.marginBottom = "6px";
    tip.textContent = x[3];

    const lastInfo = document.createElement("div");
    lastInfo.style.fontSize = "11px";
    lastInfo.style.marginBottom = "8px";
    const prev = d.lastSession && d.lastSession[x[0]];
    if (prev) {
      const canProgress = d.s >= 6.5 && d.mj !== "body";
      lastInfo.style.color = canProgress ? "var(--neon)" : "#facc15";
      lastInfo.textContent = "Ostatnio: " + prev + (canProgress ? " • KONTROLA: Dołóż +2.5 kg lub +1 powt.!" : " • KONTROLA: Krótki sen — utrzymaj ciężar!");
    } else {
      lastInfo.className = "sub";
      lastInfo.textContent = "Pierwsza sesja — wpisz swój ciężar roboczy i powtórzenia poniżej.";
    }

    box.append(top, tip, lastInfo);

    for (let s = 1; s <= setsCount; s++) {
      const key = x[0] + "_s" + s;
      const savedW = (d.lg[key] !== undefined) ? d.lg[key] : "";
      const savedR = (d.reps && d.reps[key] !== undefined) ? d.reps[key] : "";

      const row = document.createElement("div");
      row.className = "g4";
      row.style.marginTop = "6px";

      const lbl = document.createElement("span");
      lbl.className = "sub";
      lbl.textContent = "S" + s + " (kg)";

      const inpW = document.createElement("input");
      inpW.type = "number";
      inpW.step = "0.5";
      inpW.placeholder = "kg";
      inpW.value = savedW;
      inpW.onchange = function () { uw(key, x[0], this.value); };

      const inpR = document.createElement("input");
      inpR.type = "number";
      inpR.placeholder = x[2];
      inpR.value = savedR;
      inpR.onchange = function () { ur(key, this.value); };

      const chk = document.createElement("input");
      chk.type = "checkbox";
      chk.style.width = "22px";
      chk.style.height = "22px";
      chk.checked = !!(d.checks && d.checks[key]);
      chk.onchange = function () {
        if (!d.checks) d.checks = {};
        d.checks[key] = this.checked;
        sv();
        if (this.checked) stT(90);
      };

      row.append(lbl, inpW, inpR, chk);
      box.appendChild(row);
    }
    exl.appendChild(box);
  });

  initGramCalc();
  renderDiet();
  renderTech();
  renderAnalyzer();
  updateCockpitRingsAndAgent();
}

function uw(key, exId, v) { d.lg[key] = v === "" ? "" : (+v || 0); d.lg[exId] = d.lg[key]; sv(); }
function ur(key, v) { if (!d.reps) d.reps = {}; d.reps[key] = v; sv(); }
function setD() { d.dy = +document.getElementById("wd").value; sv(); drw(); }

function endW() {
  if (!d.checks || !d.checks["warm_" + d.dy]) {
    if (!confirm("Nie odhaczyłeś rozgrzewki! Na pewno zapisać trening bez rozgrzewki?")) return;
  }
  const plans = buildPlan();
  const current = plans[d.dy];
  const today = todayStr();
  if (!d.history) d.history = [];
  if (!d.lastSession) d.lastSession = {};

  const summary = [];
  current.e.forEach(x => {
    const w = d.lg[x[0] + "_s1"] !== undefined ? d.lg[x[0] + "_s1"] : (d.lg[x[0]] || "");
    const r = (d.reps && d.reps[x[0] + "_s1"]) ? d.reps[x[0] + "_s1"] : "";
    if (w !== "") {
      d.lastSession[x[0]] = w + " kg" + (r ? " × " + r + " powt." : "");
      summary.push(x[1] + ": " + w + "kg");
    }
  });

  d.history.unshift({ date: today, name: current.n, place: d.mj, details: summary.join(" | ") || "Ukończono" });
  d.checks = {};
  d.dy = (d.dy + 1) % plans.length;
  sv();
  drw();
  alert("Trening zapisany (" + today + ")! Ciężary zapamiętane na kolejny tydzień.");
  tab("dash");
}

function chgM() { const a = ["gym", "home", "body"]; d.mj = a[(a.indexOf(d.mj) + 1) % 3]; d.dy = 0; sv(); drw(); }
function addS() { d.st += 1000; sv(); drw(); }
function rstF() { d.pn = 0; d.fn = 0; d.cn = 0; sv(); drw(); }

function initGramCalc() {
  const dietView = document.getElementById("v-diet");
  if (!dietView || document.getElementById("gram-calc-box")) return;

  const box = document.createElement("div");
  box.id = "gram-calc-box";
  box.className = "box";

  const title = document.createElement("b");
  title.className = "grn";
  title.style.fontSize = "13px";
  title.textContent = "⚖️ KALKULATOR SKŁADNIKÓW (Wpisz gramy)";

  const sel = document.createElement("select");
  sel.id = "gc-item";
  sel.style.marginTop = "8px";
  FOOD_CALC.forEach((item, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = item.n;
    sel.appendChild(opt);
  });

  const row = document.createElement("div");
  row.className = "g2";
  row.style.marginTop = "8px";

  const inpG = document.createElement("input");
  inpG.id = "gc-grams";
  inpG.type = "number";
  inpG.placeholder = "Ilość (g / ml)";
  inpG.style.margin = "0";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn";
  btn.style.padding = "11px";
  btn.style.fontSize = "12px";
  btn.textContent = "+ Dolicz składnik";

  const prev = document.createElement("div");
  prev.id = "gc-prev";
  prev.className = "sub";
  prev.style.marginTop = "6px";
  prev.textContent = "Wpisz wagę w gramach/ml, aby zobaczyć makro.";

  function calcVals() {
    const item = FOOD_CALC[+sel.value || 0];
    const g = +inpG.value || 0;
    const p = Math.round((item.p * g) / 100);
    const f = Math.round((item.f * g) / 100);
    const c = Math.round((item.c * g) / 100);
    const kcal = p * 4 + f * 9 + c * 4;
    return { p, f, c, kcal, g };
  }

  function updatePrev() {
    const v = calcVals();
    prev.textContent = v.g > 0
      ? "Wynik: " + v.kcal + " kcal • B: " + v.p + "g | T: " + v.f + "g | W: " + v.c + "g"
      : "Wpisz wagę w gramach/ml, aby zobaczyć makro.";
  }

  sel.onchange = updatePrev;
  inpG.oninput = updatePrev;
  btn.onclick = function () {
    const v = calcVals();
    if (v.g <= 0) { alert("Wpisz ilość w gramach lub ml!"); return; }
    d.pn += v.p; d.fn += v.f; d.cn += v.c;
    inpG.value = ""; updatePrev(); sv(); drw();
  };

  row.append(inpG, btn);
  box.append(title, sel, row, prev);
  dietView.insertBefore(box, dietView.lastElementChild);
}

function addF() {
  d.pn += +document.getElementById("ap").value || 0;
  d.fn += +document.getElementById("af").value || 0;
  d.cn += +document.getElementById("ac").value || 0;
  sv(); drw();
}

function toggleFoodTag(tag) {
  if (!d.diet) d.diet = { m: 4, likedTags: [], hate: "" };
  const low = tag.toLowerCase();
  const idx = d.diet.likedTags.indexOf(low);
  if (idx >= 0) d.diet.likedTags.splice(idx, 1);
  else d.diet.likedTags.push(low);
  sv(); renderDiet();
}

function saveDietPref() {
  if (!d.diet) d.diet = { m: 4, likedTags: [], hate: "" };
  d.diet.m = +document.getElementById("dp-m").value || 4;
  d.diet.hate = document.getElementById("dp-hate").value;
  sv(); renderDiet();
}

function toggleMealEaten(meal) {
  const td = todayStr();
  if (!d.eatenLog) d.eatenLog = {};
  if (!d.eatenLog[td]) d.eatenLog[td] = [];
  const idx = d.eatenLog[td].indexOf(meal.id);
  if (idx >= 0) {
    d.eatenLog[td].splice(idx, 1);
    d.pn = Math.max(0, d.pn - meal.p);
    d.fn = Math.max(0, d.fn - meal.f);
    d.cn = Math.max(0, d.cn - meal.c);
  } else {
    d.eatenLog[td].push(meal.id);
    d.pn += meal.p;
    d.fn += meal.f;
    d.cn += meal.c;
  }
  sv();
  drw();
}

function renderDiet() {
  const table = document.getElementById("meal-table");
  if (!table) return;
  if (!d.diet) d.diet = { m: 4, likedTags: [], hate: "" };
  document.getElementById("dp-m").value = d.diet.m;
  document.getElementById("dp-hate").value = d.diet.hate || "";

  const chips = document.getElementById("like-chips");
  chips.innerHTML = "";
  FOOD_TAGS.forEach(tag => {
    const active = d.diet.likedTags.includes(tag.toLowerCase());
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn2";
    b.style.padding = "7px 4px";
    b.style.fontSize = "11px";
    b.style.borderColor = active ? "var(--neon)" : "rgba(255,255,255,0.2)";
    b.style.color = active ? "var(--neon)" : "#cbd5e1";
    b.textContent = (active ? "✓ " : "+ ") + tag;
    b.onclick = function () { toggleFoodTag(tag); };
    chips.appendChild(b);
  });

  const kNow = d.pn * 4 + d.fn * 9 + d.cn * 4;
  const bars = document.getElementById("macro-bars");
  bars.innerHTML = "";
  [
    { lbl: "Kalorie", now: kNow, max: d.k, unit: "kcal" },
    { lbl: "Białko (budulec)", now: d.pn, max: d.bp, unit: "g" },
    { lbl: "Tłuszcze (hormony)", now: d.fn, max: d.tf, unit: "g" },
    { lbl: "Węglowodany (energia)", now: d.cn, max: d.wc, unit: "g" }
  ].forEach(m => {
    const pct = Math.min(100, Math.round((m.now / Math.max(1, m.max)) * 100));
    const wrap = document.createElement("div");
    wrap.style.marginBottom = "8px";
    wrap.innerHTML = `<div class="row" style="font-size:12px;"><span>${m.lbl}</span><b class="${pct >= 85 ? "grn" : ""}">${m.now} / ${m.max} ${m.unit} (${pct}%)</b></div><div style="height:7px;background:rgba(255,255,255,0.1);border-radius:6px;margin-top:4px;overflow:hidden;"><div style="height:100%;width:${pct}%;background:${pct >= 85 ? "var(--neon)" : "#eab308"};"></div></div>`;
    bars.appendChild(wrap);
  });

  const pMissing = Math.max(0, d.bp - d.pn);
  const st = document.getElementById("diet-status");
  st.textContent = pMissing > 0 ? "Brakuje " + pMissing + "g białka!" : "Cel białka domknięty ✓";

  const hates = (d.diet.hate || "").toLowerCase().split(",").map(s => s.trim()).filter(Boolean);
  const filtered = MEALS.filter(m => !hates.some(h => (m.name + " " + m.tags.join(" ")).toLowerCase().includes(h)));
  filtered.sort((a, b) => b.tags.filter(t => d.diet.likedTags.includes(t)).length - a.tags.filter(t => d.diet.likedTags.includes(t)).length);

  const td = todayStr();
  const eaten = (d.eatenLog && d.eatenLog[td]) ? d.eatenLog[td] : [];
  document.getElementById("meal-avg").textContent = "Zjedzone: " + eaten.length + "/" + d.diet.m;

  table.innerHTML = "";
  filtered.slice(0, d.diet.m + 1).forEach(m => {
    const isEaten = eaten.includes(m.id);
    const kcal = m.p * 4 + m.f * 9 + m.c * 4;
    const card = document.createElement("div");
    card.style.cssText = `border:1px solid ${isEaten ? "var(--neon)" : "rgba(255,255,255,0.15)"};background:${isEaten ? "var(--neon-dim)" : "rgba(8,11,16,0.7)"};border-radius:12px;padding:10px;margin-top:8px;`;
    const row = document.createElement("div");
    row.className = "row";
    row.style.gap = "8px";
    row.innerHTML = `<div style="flex:1;"><div style="font-size:12px;font-weight:700;text-decoration:${isEaten ? "line-through" : "none"}">${m.name}</div><div class="sub" style="margin-top:3px;">${kcal} kcal • B: ${m.p}g | T: ${m.f}g | W: ${m.c}g</div></div>`;
    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.checked = isEaten;
    chk.style.width = "24px";
    chk.style.height = "24px";
    chk.onchange = function () { toggleMealEaten(m); };
    row.appendChild(chk);
    card.appendChild(row);
    table.appendChild(card);
  });
}
const TECH_DB = {
  g1: { start: "Usiądź stabilnie, pachy oparte o krawędź modlitewnika.", move: "Zginaj przedramiona z kontrolą, wdech w dół, wydech w górę.", err: "Odrywanie łokci od poduszki i szarpanie tułowiem.", mus: "Biceps, mięsień ramienny." },
  g2: { start: "Chwyt nieco szerzej niż barki, klatka wypchnięta w górę.", move: "Ciągnij drążek do górnej części klatki prowadząc łokcie w dół.", err: "Zaokrąglanie barków i odchylanie się mocno do tyłu.", mus: "Najszerszy grzbietu, obły większy, biceps." },
  g3: { start: "Jedno kolano i dłoń oparte o ławkę, plecy równolegle do podłogi.", move: "Przyciągaj hantel w stronę biodra, zatrzymaj na 1s u góry.", err: "Skręcanie tułowia i ciągnięcie ciężaru w stronę szyi.", mus: "Najszerszy grzbietu, czworoboczny, tył barku." },
  g4: { start: "Oparcie pod kątem 80 stopni, brzuch napięty, lędźwia przyklejone.", move: "Wyciśnij hantle nad głowę po lekkim łuku bez zderzania ich.", err: "Mocne wyginanie dolnego odcinka pleców w łuk.", mus: "Przedni i środkowy akton barków, triceps." },
  g5: { start: "Stopy na szerokość bioder, łokcie zablokowane przy bokach tułowia.", move: "Ugnij ramiona do pełnego napięcia, opuszczaj przez 2 sekundy.", err: "Bujanie biodrami do przodu przy podnoszeniu sztangi.", mus: "Biceps, przedramiona." },
  g6: { start: "Ściągnij łopatki do ławki, stopy mocno wbite w podłogę.", move: "Opuść gryf do linii sutków (wdech) i wyciśnij pionowo (wydech).", err: "Odrywanie pośladków od ławki i rozszerzanie łokci na 90 stopni.", mus: "Klatka piersiowa, przedni bark, triceps." },
  g7: { start: "Wyprostowane plecy, lekko ugięte kolana na podnóżku.", move: "Przyciągnij uchwyt do dolnej części brzucha spinając łopatki.", err: "Garbienie się przy prostowaniu rąk.", mus: "Środkowa część pleców, najszerszy grzbietu." },
  g8: { start: "Lekkie pochylenie tułowia w przód, hantle po bokach ud.", move: "Unieś ramiona na boki do wysokości barków prowadząc ruch łokciem.", err: "Unoszenie kapturów do uszu i machanie ciężarem.", mus: "Środkowy akton mięśnia naramiennego." },
  g9: { start: "Chwyt za końce liny kciukami skierowanymi do siebie.", move: "Ciągnij linę w stronę czoła z rotacją dłoni na zewnątrz.", err: "Ciągnięcie liny do klatki zamiast na wysokość twarzy.", mus: "Tył barku, stożek rotatorów, czworoboczny." },
  g10: { start: "Łokcie przyklejone do tułowia, barki opuszczone w dół.", move: "Wyprostuj całkowicie przedramiona w dół i mocno zepnij triceps.", err: "Rozchodzenie się łokci na boki podczas wyprostu.", mus: "Triceps." },
  g11: { start: "Stopy na szerokość barków na platformie, lędźwia dociśnięte.", move: "Opuść ciężar do kąta 90 stopni w kolanach i wypchnij z pięt.", err: "Odrywanie dolnych pleców od oparcia i schodzenie kolan do środka.", mus: "Czworogłowe uda, pośladki." },
  g12: { start: "Stopy na szerokość bioder, kolana lekko ugięte i zablokowane.", move: "Wypychaj biodra maksymalnie w tył prowadząc ciężar blisko nóg.", err: "Zaokrąglanie pleców w dolnej fazie ruchu.", mus: "Dwugłowe uda, pośladki, prostowniki grzbietu." },
  g14: { start: "Łokcie pod barkami, ciało w jednej linii, podwinięta miednica.", move: "Utrzymaj maksymalne napięcie brzucha i pośladków, oddychaj spokojnie.", err: "Zapadanie się odcinka lędźwiowego w dół.", mus: "Mięsień poprzeczny i prosty brzucha (Core)." },
  g15: { start: "Łopatki oparte o krawędź ławki, golenie pionowo w górnej fazie.", move: "Wypchnij biodra w górę z podbródkiem przy klatce, pauza 1s na górze.", err: "Przeprost w lędźwiach i patrzenie w sufit zamiast przed siebie.", mus: "Pośladek wielki i średni, tył uda." },
  g16: { start: "Jedna stopa z przodu, druga oparta na podwyższeniu z tyłu.", move: "Zejdź biodrem w dół z lekko pochylonym tułowiem, wypchnij się z pięty.", err: "Uciekanie przedniego kolana mocno do środka.", mus: "Pośladki, czworogłowe uda." },
  g17: { start: "Hantle przy udach, łopatki ściągnięte, neutralny kręgosłup.", move: "Cofaj biodra aż poczujesz wyraźne rozciągnięcie pod pośladkami.", err: "Robienie przysiadu zamiast ruchu zawiasowego w biodrze.", mus: "Tył uda, pośladki." },
  g18: { start: "Plecy oparte, stopy stabilnie na podnóżkach maszyny.", move: "Rozszerz kolana na zewnątrz, zatrzymaj na 1s, wróć powoli.", err: "Odbijanie ciężaru bez kontroli fazy powrotnej.", mus: "Pośladek średni i mały." },
  g19: { start: "Leżenie na plecach, ręce pionowo w górze, kolana ugięte pod kątem 90°.", move: "Wyprostuj powoli przeciwną rękę i nogę nie odrywając lędźwi od maty.", err: "Powstawanie luki pod dolnymi plecami przy opuszczaniu nogi.", mus: "Mięśnie głębokie brzucha." },
  h1: { start: "Leżenie na plecach, pięta nogi roboczej blisko pośladka.", move: "Wypchnij biodra w górę z pięty, przytrzymaj spięcie pośladka przez 2s.", err: "Wypychanie ciężaru z palców stopy zamiast z pięty.", mus: "Pośladki, tył uda." },
  h2: { start: "Stopa zakroczna oparta o kanapę, tułów lekko pochylony w przód.", move: "Zejdź kolanem tylnej nogi w stronę podłogi, wróć z przedniej pięty.", err: "Zbyt wąski rozstaw stóp powodujący utratę równowagi.", mus: "Pośladki, uda." },
  h3: { start: "Stopy na szerokość bioder, plecy proste, brzuch napięty.", move: "Cofaj biodra maksymalnie do tyłu z lekko ugiętymi kolanami.", err: "Garbienie górnej części pleców.", mus: "Dwugłowe uda, pośladki." },
  h4: { start: "Klęk podparty, dłonie pod barkami, kolana pod biodrami.", move: "Unieś ugiętą nogę w tył i w górę bez poruszania odcinkiem lędźwiowym.", err: "Wyginanie pleców w łuk przy wymachu nogi.", mus: "Pośladek wielki." },
  h5: { start: "Leżenie na plecach, lędźwia wciśnięte w podłogę.", move: "Opuszczaj naprzemiennie przeciwległą rękę i nogę z wydechem.", err: "Zbyt szybkie machanie kończynami bez kontroli brzucha.", mus: "Mięśnie głębokie brzucha." },
  h6: { start: "Dłonie nieco szerzej niż barki, ciało sztywne jak deska.", move: "Opuść klatkę w stronę podłogi/kanapy z łokciami pod kątem 45°.", err: "Rozstawianie łokci szeroko na boki i opadanie bioder.", mus: "Klatka piersiowa, barki, triceps." },
  h7: { start: "Oparcie dłonią o krzesło/kanapę lub podciąganie pod stabilnym stołem.", move: "Przyciągnij ciężar/klatkę spinając mocno łopatki.", err: "Ciągnięcie samymi rękami bez pracy pleców.", mus: "Mięśnie grzbietu, biceps." },
  h8: { start: "Pozycja stojąca lub siedząca, napięty brzuch i pośladki.", move: "Wyciśnij hantle nad głowę w jednej linii z uszami.", err: "Odchylanie się do tyłu przy wyciskaniu.", mus: "Barki, triceps." },
  h9: { start: "Dłonie na krawędzi stabilnego krzesła za plecami, barki opuszczone.", move: "Ugnij łokcie do kąta 90 stopni prowadząc plecy blisko krzesła.", err: "Wysuwanie barków mocno do przodu.", mus: "Triceps." },
  h10: { start: "Stopy szeroko na zewnątrz, palce skierowane pod kątem 45°.", move: "Usiądź głęboko między biodra, zatrzymaj na 2s na dole i wstań.", err: "Zapadanie się kolan do wewnątrz.", mus: "Przywodziciele, pośladki, czworogłowe." },
  h11: { start: "Stanie na jednej nodze, lekko ugięte kolano nogi podporowej.", move: "Pochyl tułów w przód unosząc drugą nogę w tył w jednej linii.", err: "Otwieranie biodra w bok podczas pochylania.", mus: "Pośladki, dwugłowe uda, stabilizacja." },
  h12: { start: "Dłonie blisko siebie pod klatką piersiową, ciało w jednej linii.", move: "Opuść klatkę do dłoni prowadząc łokcie blisko żeber.", err: "Wypychanie bioder w górę.", mus: "Triceps, wewnętrzna część klatki." },
  h13: { start: "Podpór przodem na dłoniach, stopy nieco szerzej dla stabilizacji.", move: "Dotknij naprzemiennie dłonią przeciwnego barku bez ruchu bioder.", err: "Kołysanie miednicą na boki przy oderwaniu ręki.", mus: "Core, mięśnie skośne brzucha, barki." }
};

function renderTech() {
  const list = document.getElementById("tech-list");
  if (!list) return;
  list.innerHTML = "";
  const plans = buildPlan();
  plans.forEach(day => {
    const head = document.createElement("div");
    head.className = "grn";
    head.style.cssText = "font-weight:800;font-size:13px;margin:12px 0 6px;";
    head.textContent = day.n;
    list.appendChild(head);

    day.e.forEach(x => {
      const info = TECH_DB[x[0]] || { start: x[3], move: "Kontroluj tempo.", err: "Szarpanie.", mus: "Partie główne." };
      const box = document.createElement("div");
      box.className = "box";
      box.style.cssText = "padding:12px 14px;margin-bottom:8px;";

      const top = document.createElement("div");
      top.className = "row";
      top.style.cursor = "pointer";
      const title = document.createElement("b");
      title.style.fontSize = "13px";
      title.textContent = x[1];
      const plus = document.createElement("span");
      plus.className = "grn";
      plus.style.cssText = "font-weight:900;font-size:18px;";
      plus.textContent = "+";
      top.append(title, plus);

      const body = document.createElement("div");
      body.style.cssText = "display:none;margin-top:10px;border-top:1px solid rgba(255,255,255,0.12);padding-top:8px;font-size:12px;line-height:1.5;";
      body.innerHTML = `<div><b class="grn">Pozycja startowa: </b>${info.start}</div><div><b class="grn">Ruch i oddech: </b>${info.move}</div><div><b class="grn">Czego unikać: </b>${info.err}</div><div><b class="grn">Mięśnie: </b>${info.mus}</div>`;

      top.onclick = function () {
        const open = body.style.display === "block";
        body.style.display = open ? "none" : "block";
        plus.textContent = open ? "+" : "−";
      };
      box.append(top, body);
      list.appendChild(box);
    });
  });
}

function togSec(id, plusId) {
  const el = document.getElementById(id);
  const pl = document.getElementById(plusId);
  const open = el.style.display === "block";
  el.style.display = open ? "none" : "block";
  pl.textContent = open ? "+" : "−";
}

function chk() {
  const nw = +document.getElementById("cw").value;
  const ns = +document.getElementById("cs").value;
  const note = document.getElementById("cnote").value.trim();
  if (!d.regLogs) d.regLogs = [];
  d.m = nw || d.m;
  d.s = ns || d.s;
  d.regLogs.unshift({ date: todayStr(), w: d.m, s: d.s, note: note || (ns < 6.5 ? "Niedobór snu (<6.5h)" : "Dobra regeneracja") });
  document.getElementById("cnote").value = "";
  sv();
  drw();
}

function exportData() {
  const raw = JSON.stringify(d);
  if (navigator.clipboard) navigator.clipboard.writeText(raw);
  alert("Kopia danych FORMIX skopiowana do schowka!");
}

function renderAnalyzer() {
  const box = document.getElementById("an-verdict");
  if (!box) return;
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86400000).toISOString().slice(0, 10);
  const hist = d.history || [];
  const weekWorkouts = hist.filter(h => h.date >= weekAgo).length;
  document.getElementById("an-week").textContent = "Tydzień: " + weekWorkouts + " / " + d.days + " tr.";

  const pMissing = Math.max(0, d.bp - d.pn);
  box.innerHTML = `<div>${d.s < 6.5 ? "⚠️ SEN PONIŻEJ 6.5H: Priorytet to regeneracja." : "✅ REGENERACJA OK: Sen (" + d.s + "h) pozwala na progresję."}</div><div style="margin-top:4px;">📌 PLAN TYGODNIA: Wykonano ${weekWorkouts} z ${d.days} treningów.</div><div style="margin-top:4px;">${pMissing > 0 ? "🥩 BIAŁKO: Brakuje " + pMissing + "g do celu (" + d.bp + "g)." : "💪 BIAŁKO DOMKNIĘTE ✓"}</div>`;

  const cal = document.getElementById("sec-cal");
  cal.innerHTML = "";
  const year = now.getFullYear(), month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const trainedDates = new Set(hist.map(h => h.date));
  const grid = document.createElement("div");
  grid.style.cssText = "display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;";
  for (let day = 1; day <= daysInMonth; day++) {
    const ds = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
    const cell = document.createElement("div");
    const hasW = trainedDates.has(ds);
    cell.style.cssText = `padding:6px 0;border-radius:6px;font-size:11px;font-weight:${hasW ? "800" : "400"};background:${hasW ? "var(--neon)" : "rgba(255,255,255,0.05)"};color:${hasW ? "var(--btn-txt)" : "#94a3b8"};`;
    cell.textContent = day;
    grid.appendChild(cell);
  }
  cal.appendChild(grid);

  const histEl = document.getElementById("sec-hist");
  histEl.innerHTML = hist.length
    ? hist.slice(0, 10).map(h => `<div style="margin-bottom:8px;font-size:12px;"><b class="grn">${h.date} • ${h.name}</b><div class="sub">${h.details || "Ukończono"}</div></div>`).join("")
    : "Brak zapisanych sesji.";

  const regEl = document.getElementById("reg-logs");
  regEl.innerHTML = (d.regLogs || []).slice(0, 5).map(r => `<div class="sub" style="margin-top:4px;">${r.date} • Sen: ${r.s}h • Waga: ${r.w}kg — ${r.note}</div>`).join("");
  renderClientBox();
}

let ti = null;
function stT(s) {
  clearInterval(ti);
  let r = s;
  ti = setInterval(function () {
    r--;
    const m = Math.floor(r / 60), sc = r % 60;
    document.getElementById("tm").innerText = (m < 10 ? "0" : "") + m + ":" + (sc < 10 ? "0" : "") + sc;
    if (r <= 0) { clearInterval(ti); document.getElementById("tm").innerText = "KONIEC!"; }
  }, 1000);
}
function spT() { clearInterval(ti); document.getElementById("tm").innerText = "00:00"; }

function tab(t) {
  const a = ["dash", "work", "tech", "diet", "check"];
  const b = ["nd", "nw", "nt", "ni", "nc"];
  for (let i = 0; i < 5; i++) {
    document.getElementById("v-" + a[i]).style.display = (a[i] === t) ? "block" : "none";
    document.getElementById(b[i]).className = (a[i] === t) ? "on" : "";
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getTrialDaysLeft() {
  ensureClient();
  const start = new Date(d.trialStart + "T00:00:00");
  return Math.max(0, 7 - Math.floor((new Date() - start) / 86400000));
}

function unlockPro() {
  const inp = document.getElementById("pro-code");
  const code = (inp ? inp.value : "").trim().toUpperCase();
  if (code === "FORMIX2026" || code.startsWith("FXPRO") || code.startsWith("MAX-")) {
    d.pro = true;
    sv();
    const lock = document.getElementById("fx-paywall");
    if (lock) lock.style.display = "none";
    renderClientBox();
    alert("Dostęp PRO MAX aktywowany dla " + d.clientId + "!");
  } else {
    alert("Nieprawidłowy kod. Wpisz kod otrzymany po opłaceniu dostępu.");
  }
}

function importData() {
  const raw = prompt("Wklej skopiowany wcześniej kod kopii zapasowej FORMIX:");
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw);
    d = Object.assign(d, parsed);
    sv();
    location.reload();
  } catch (e) {
    alert("Błędny format kopii danych.");
  }
}

function renderClientBox() {
  ensureClient();
  const left = getTrialDaysLeft();
  const statusShort = d.pro ? "PRO MAX ✓" : (left > 0 ? "Test: " + left + " dni" : "Test zakończony");
  const topInfo = document.getElementById("t-i");
  if (topInfo) topInfo.innerHTML = `ID: <b class='grn'>${d.clientId}</b> • ${statusShort}`;

  const setSec = document.getElementById("sec-set");
  if (!setSec) return;
  let box = document.getElementById("fx-client-panel");
  if (!box) {
    box = document.createElement("div");
    box.id = "fx-client-panel";
    box.style.cssText = "margin-bottom:10px;padding:10px;border-radius:10px;background:var(--neon-dim);border:1px solid var(--neon-border);font-size:12px;";
    setSec.insertBefore(box, setSec.firstChild);
  }
  box.innerHTML = `<div>Numer Klienta: <b class='grn'>${d.clientId}</b></div><div class='sub' style='margin-top:3px;'>${statusShort}</div>`;
  if (!d.pro) {
    box.innerHTML += `<div class='row' style='gap:6px;margin-top:8px;'><input id='pro-code' type='text' placeholder='Wpisz kod MAX-...' style='margin:0;font-size:12px;padding:8px;' /><button type='button' class='btn' style='width:auto;padding:8px 12px;font-size:11px;' onclick='unlockPro()'>Aktywuj</button></div>`;
  }
}

function checkPaywall() {
  if (!d.done || d.pro || getTrialDaysLeft() > 0) return;
  let pw = document.getElementById("fx-paywall");
  if (!pw) {
    pw = document.createElement("div");
    pw.id = "fx-paywall";
    pw.style.cssText = "position:fixed;inset:0;z-index:90;background:rgba(5,7,11,0.96);display:flex;align-items:center;padding:16px;";
    pw.innerHTML = `<div class="box" style="max-width:400px;margin:0 auto;text-align:center;"><b class="grn" style="font-size:16px;">7-DNIOWY TEST ZAKOŃCZONY</b><p class="sub" style="margin:8px 0;">Aby odblokować pełny dostęp PRO MAX na kolejne 30 dni, wpisz swój klucz aktywacyjny:</p><input id="pro-code" type="text" placeholder="MAX-XXXX-YYYY" style="text-align:center;margin-bottom:10px;" /><button type="button" class="btn" onclick="unlockPro()">ODBLOKUJ DOSTĘP PRO MAX</button></div>`;
    document.body.appendChild(pw);
  }
  pw.style.display = "flex";
}

try {
  const saved = localStorage.getItem("fx_neon");
  if (saved) {
    d = Object.assign(d, JSON.parse(saved));
    if (d.theme) setTheme(d.theme);
    ensureClient();
    if (d.done) {
      showApp();
      checkPaywall();
    }
  }
} catch (e) {}
