(function () {
  const MODES = [
    { key: "gym", label: "Siłownia" },
    { key: "home", label: "Dom + sprzęt" },
    { key: "body", label: "Dom bez sprzętu" }
  ];

  window.chgM = function () {
    if (typeof d === "undefined") return;
    const idx = MODES.findIndex((m) => m.key === d.mj);
    const next = MODES[(idx + 1) % MODES.length];
    d.mj = next.key;
    d.dy = 0;
    if (typeof sv === "function") sv();
    if (typeof drw === "function") drw();

    const topMode = document.getElementById("t-m");
    if (topMode) topMode.textContent = `${next.label} • ${d.days || 3} dni`;
    alert(`Przełączono tryb treningu na: ${next.label}`);
  };

  window.endW = function () {
    if (typeof d === "undefined") return;
    if (!d.lastSession) d.lastSession = {};
    if (!d.lg) d.lg = {};
    if (!d.history) d.history = [];

    // Zapisz ciężary i powtórzenia ze wszystkich pól w bieżącym treningu
    const vWork = document.getElementById("v-work");
    if (vWork) {
      vWork.querySelectorAll(".box").forEach((box) => {
        const titleEl = box.querySelector("b.grn, b");
        const inputs = box.querySelectorAll('input[type="number"]');
        if (titleEl && inputs.length >= 2) {
          const exName = titleEl.textContent.trim();
          let bestW = 0;
          let bestR = 0;
          for (let i = 0; i < inputs.length; i += 2) {
            const w = Number(inputs[i].value) || 0;
            const r = Number(inputs[i + 1]?.value) || 0;
            if (w >= bestW && r > 0) {
              bestW = w;
              bestR = r;
            }
          }
          if (bestW > 0) {
            d.lg[exName] = { w: bestW, r: bestR };
            d.lastSession[exName] = `${bestW} kg × ${bestR} powt.`;
          }
        }
      });

      // Odznacz wszystkie checkboxy po zapisaniu sesji
      vWork.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        cb.checked = false;
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    const dayTitle = document.getElementById("wn")?.textContent || `Dzień ${(d.dy || 0) + 1}`;
    d.history.unshift({ date: today, name: dayTitle, mode: d.mj || "gym" });
    d.lastWorkoutDate = today;

    const plans = typeof buildPlan === "function" ? buildPlan() : [];
    if (plans.length > 0) {
      d.dy = ((Number(d.dy) || 0) + 1) % plans.length;
    }

    if (typeof sv === "function") sv();
    if (typeof drw === "function") drw();
    alert("Trening zapisany! Ciężary zapamiętane do progresji na kolejną sesję.");
    if (typeof tab === "function") tab("dash");
  };

  function bindWorkoutLive() {
    const vWork = document.getElementById("v-work");
    if (!vWork) return;

    // Podepnij zmianę trybu pod przycisk
    vWork.querySelectorAll("button").forEach((btn) => {
      if (btn.textContent.includes("Zmień tryb") && !btn.dataset.fixedMode) {
        btn.dataset.fixedMode = "1";
        btn.onclick = function (e) {
          e.preventDefault();
          e.stopPropagation();
          window.chgM();
        };
      }
      if (btn.textContent.includes("ZAKOŃCZ I ZAPISZ") && !btn.dataset.fixedEnd) {
        btn.dataset.fixedEnd = "1";
        btn.onclick = function (e) {
          e.preventDefault();
          e.stopPropagation();
          window.endW();
        };
      }
    });

    // Zapamiętuj na żywo wpisywane ciężary i kliknięcia checkboxów serii
    vWork.querySelectorAll('input[type="checkbox"]').forEach((cb, idx) => {
      if (cb.dataset.fixedCb) return;
      cb.dataset.fixedCb = "1";
      cb.onchange = function () {
        if (cb.checked && typeof stT === "function") stT(90);
        if (typeof sv === "function") sv();
      };
    });

    // Pokaż podpowiedź progresji z ostatniego treningu pod każdym ćwiczeniem
    if (typeof d !== "undefined" && d.lastSession) {
      vWork.querySelectorAll(".box").forEach((box) => {
        if (box.dataset.progShown) return;
        const titleEl = box.querySelector("b.grn, b");
        if (!titleEl) return;
        const exName = titleEl.textContent.trim();
        if (d.lastSession[exName]) {
          const hint = document.createElement("div");
          hint.style.cssText = "font-size:11.5px;color:var(--neon);font-weight:700;margin:4px 0 8px;";
          const adv = (Number(d.s) || 7.5) >= 6.5 ? "KONTROLA: Dołóż +2.5 kg lub +1 powt.!" : "Krótki sen: utrzymaj dzisiejszy ciężar.";
          hint.textContent = `Ostatnio: ${d.lastSession[exName]} • ${adv}`;
          titleEl.parentElement.insertAdjacentElement("afterend", hint);
          box.dataset.progShown = "1";
        }
      });
    }
  }

  bindWorkoutLive();
  document.addEventListener("DOMContentLoaded", bindWorkoutLive);
  const obs = new MutationObserver(bindWorkoutLive);
  obs.observe(document.body, { childList: true, subtree: true });
})();
