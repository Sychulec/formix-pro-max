(function () {
  const EXPERT_PROMPTS = [
    { label: "📋 Plan na dziś", q: "Przedstaw dokładnie mój dzisiejszy plan treningowy z podziałem na serie, powtórzenia i przerwy." },
    { label: "📐 Ocena proporcji", q: "Oceń moje proporcje (płeć, waga, wzrost, obwód pasa, cel) i powiedz, na czym powinienem się najbardziej skupić." },
    { label: "🥩 Bilans makro", q: "Policz dokładnie, ile kalorii, białka, węglowodanów i tłuszczów brakuje mi jeszcze do dzisiejszego celu." },
    { label: "🍗 Posiłek pod makro", q: "Zaproponuj konkretny posiłek z gramaturą składników, który idealnie domknie moje brakujące makro na dziś, uwzględniając moje wykluczenia." },
    { label: "🔄 Zamiennik ćwiczenia", q: "Podaj bezpieczne zamienniki dla moich dzisiejszych ćwiczeń, uwzględniając moje wrażliwe stawy lub brak wolnej maszyny." },
    { label: "📈 Progresja ciężaru", q: "Na podstawie moich ostatnich wyników i snu powiedz, w których ćwiczeniach mam dziś dołożyć ciężar, a gdzie utrzymać." },
    { label: "📓 Status bloku", q: "Przypomnij założenia mojego obecnego bloku treningowego, ile dni zostało do zmiany planu i na co zwrócić uwagę." }
  ];

  function upgradeQuickChips() {
    const bar = document.querySelector(".ai-chips");
    if (!bar || bar.dataset.deepDone) return;
    bar.style.display = "flex";
    bar.style.overflowX = "auto";
    bar.style.gap = "6px";
    bar.style.paddingBottom = "4px";

    bar.innerHTML = EXPERT_PROMPTS.map(
      (p) =>
        `<button type="button" class="ai-chip" style="flex-shrink:0;padding:7px 12px;" data-eq="${p.q.replace(/"/g, "&quot;")}">${p.label}</button>`
    ).join("");

    bar.querySelectorAll(".ai-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof window.askCockpitAI === "function") {
          window.askCockpitAI(btn.getAttribute("data-eq"));
        }
      });
    });
    bar.dataset.deepDone = "1";
  }

  function syncGoalsByGender(gender) {
    const goalSel = document.getElementById("igoal");
    if (!goalSel) return;

    if (gender === "female") {
      goalSel.innerHTML = `
        <option value="glutes" selected>Pośladki, brzuch i wysmuklenie</option>
        <option value="recomp">Redukcja tkanki tłuszczowej i ujędrnienie</option>
        <option value="strength">Wzmocnienie całego ciała i siła</option>
      `;
    } else {
      goalSel.innerHTML = `
        <option value="vshape" selected>Szeroka góra i litera V (barki + plecy)</option>
        <option value="strength">Ogólna siła i masa mięśniowa</option>
        <option value="recomp">Redukcja pasa i rzeźba</option>
      `;
    }
  }

  function injectDeepSurveyFields() {
    const p2Box = document.querySelector("#p2 .box");
    const saveBtn = document.querySelector("#p2 .btn");
    if (!p2Box || !saveBtn || document.getElementById("deep-survey-ext")) return;

    const currentGender = (typeof d !== "undefined" && d.g) ? d.g : "male";
    syncGoalsByGender(currentGender);

    const ext = document.createElement("div");
    ext.id = "deep-survey-ext";
    ext.innerHTML = `
      <div class="g2" style="margin-top:8px;">
        <div>
          <span class="sub">Waga docelowa (kg)</span>
          <input type="number" id="itargetw" placeholder="np. 90" />
        </div>
        <div>
          <span class="sub">Czas na 1 trening</span>
          <select id="itime">
            <option value="45">40–45 min (szybki)</option>
            <option value="60" selected>60 min (optymalny)</option>
            <option value="80">75–90 min (rozbudowany)</option>
          </select>
        </div>
      </div>
      <div class="g2" style="margin-top:8px;">
        <div>
          <span class="sub">Poziom stresu</span>
          <select id="istress">
            <option value="niski">Niski (dobra regeneracja)</option>
            <option value="sredni" selected>Średni (praca / obowiązki)</option>
            <option value="wysoki">Wysoki (dużo napięcia)</option>
          </select>
        </div>
        <div>
          <span class="sub">Preferowana kuchnia</span>
          <select id="ikitchen">
            <option value="prosta" selected>Prosta i szybka (15 min)</option>
            <option value="urozmaicona">Urozmaicona / gotowanie</option>
          </select>
        </div>
      </div>
    `;

    const advBlock = document.getElementById("adv-survey-block");
    if (advBlock) {
      p2Box.insertBefore(ext, advBlock);
    } else {
      p2Box.insertBefore(ext, saveBtn);
    }
  }

  const origSetG = window.setG;
  window.setG = function (x) {
    if (typeof origSetG === "function") origSetG.apply(this, arguments);
    syncGoalsByGender(x);
  };

  const origAsk = window.askCockpitAI;
  if (typeof origAsk === "function") {
    window.askCockpitAI = async function (customQuestion) {
      const genderPl = (typeof d !== "undefined" && d.g === "female") ? "Kobieta" : "Mężczyzna";
      const extraProfile =
        typeof d !== "undefined"
          ? ` [SZCZEGÓŁY WYWIADU: Płeć=${genderPl}, Cel=${d.goal}, Waga start=${d.m}kg, Waga cel=${d.targetW || "-"}kg, Pas=${d.p || "-"}cm, ` +
            `Czas treningu=${d.trainTime || 60}min, Stres=${d.stress || "średni"}, Kontuzje=${d.injury || "brak"}, ` +
            `Kuchnia=${d.kitchen || "prosta"}, Wykluczenia=${(d.diet && d.diet.hate) || "brak"}]`
          : "";
      return origAsk.call(this, (customQuestion || document.getElementById("cockpit-ai-in")?.value || "") + extraProfile);
    };
  }

  const origSaveP = window.saveP;
  if (typeof origSaveP === "function") {
    window.saveP = function () {
      const rawGoal = document.getElementById("igoal")?.value;
      const res = origSaveP.apply(this, arguments);
      if (typeof d !== "undefined") {
        d.targetW = +document.getElementById("itargetw")?.value || "";
        d.trainTime = +document.getElementById("itime")?.value || 60;
        d.stress = document.getElementById("istress")?.value || "sredni";
        d.kitchen = document.getElementById("ikitchen")?.value || "prosta";
        if (rawGoal === "vshape") d.goal = "strength";
        if (typeof sv === "function") sv();
      }
      return res;
    };
  }

  document.addEventListener("DOMContentLoaded", () => {
    upgradeQuickChips();
    injectDeepSurveyFields();
    setTimeout(() => {
      upgradeQuickChips();
      injectDeepSurveyFields();
    }, 500);
  });
})();
