(function () {
  function safeUpdateMacro(addP, addF, addC) {
    if (typeof d === "undefined") return;
    d.pn = Math.max(0, (Number(d.pn) || 0) + addP);
    d.fn = Math.max(0, (Number(d.fn) || 0) + addF);
    d.cn = Math.max(0, (Number(d.cn) || 0) + addC);
    if (typeof sv === "function") sv();
    if (typeof drw === "function") drw();
  }

  function bindDietControls() {
    const vDiet = document.getElementById("v-diet");
    if (!vDiet) return;

    // 1. Naprawa przycisku "+ Dolicz składnik" z kalkulatora
    vDiet.querySelectorAll("button").forEach((btn) => {
      if (btn.textContent.includes("Dolicz składnik") && !btn.dataset.fixedCalc) {
        btn.dataset.fixedCalc = "1";
        btn.onclick = function (e) {
          e.preventDefault();
          e.stopPropagation();
          const box = btn.closest(".box") || vDiet;
          const m = (box.innerText || "").match(/B:\s*(\d+)g\s*\|\s*T:\s*(\d+)g\s*\|\s*W:\s*(\d+)g/i);
          if (!m) return;
          const p = Number(m[1]) || 0;
          const f = Number(m[2]) || 0;
          const c = Number(m[3]) || 0;
          safeUpdateMacro(p, f, c);

          const oldTxt = btn.textContent;
          btn.textContent = `✓ Doliczono (+${p}B / +${f}T / +${c}W)`;
          setTimeout(() => { btn.textContent = oldTxt; }, 1600);
        };
      }

      // 2. Naprawa przycisku "+ DODAJ DO BILANSU" (B, T, W)
      if (btn.textContent.includes("DODAJ DO BILANSU") && !btn.dataset.fixedQuick) {
        btn.dataset.fixedQuick = "1";
        btn.onclick = function (e) {
          e.preventDefault();
          e.stopPropagation();
          const pIn = document.getElementById("ap");
          const fIn = document.getElementById("af");
          const cIn = document.getElementById("ac");
          const p = Number(pIn?.value) || 0;
          const f = Number(fIn?.value) || 0;
          const c = Number(cIn?.value) || 0;
          if (!p && !f && !c) {
            alert("Wpisz ilość Białka, Tłuszczu lub Węglowodanów.");
            return;
          }
          safeUpdateMacro(p, f, c);
          if (pIn) pIn.value = "";
          if (fIn) fIn.value = "";
          if (cIn) cIn.value = "";

          const oldTxt = btn.textContent;
          btn.textContent = `✓ Dodano (+${p}B / +${f}T / +${c}W)`;
          setTimeout(() => { btn.textContent = oldTxt; }, 1600);
        };
      }
    });

    // 3. Naprawa zaznaczania i odznaczania posiłków (doliczanie oraz odliczanie przy odhaczeniu)
    const mealTable = document.getElementById("meal-table");
    if (mealTable) {
      mealTable.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        if (cb.dataset.fixedMeal) return;
        cb.dataset.fixedMeal = "1";
        cb.onchange = function (e) {
          e.stopPropagation();
          const row = cb.closest("div") || cb.parentElement;
          const m = (row ? row.innerText : "").match(/B:\s*(\d+)g\s*\|\s*T:\s*(\d+)g\s*\|\s*W:\s*(\d+)g/i);
          if (!m) return;
          const sign = cb.checked ? 1 : -1;
          safeUpdateMacro(sign * (Number(m[1]) || 0), sign * (Number(m[2]) || 0), sign * (Number(m[3]) || 0));

          const checkedCount = mealTable.querySelectorAll('input[type="checkbox"]:checked').length;
          const totalCount = mealTable.querySelectorAll('input[type="checkbox"]').length;
          const avgEl = document.getElementById("meal-avg");
          if (avgEl) avgEl.textContent = `Zjedzone: ${checkedCount}/${totalCount}`;
        };
      });
    }
  }

  bindDietControls();
  document.addEventListener("DOMContentLoaded", bindDietControls);
  const obs = new MutationObserver(bindDietControls);
  obs.observe(document.body, { childList: true, subtree: true });
})();
