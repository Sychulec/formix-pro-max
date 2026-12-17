(function () {
  function attachCalcFix() {
    const vDiet = document.getElementById("v-diet");
    if (!vDiet) return;

    vDiet.querySelectorAll("button").forEach((btn) => {
      if (btn.textContent.includes("Dolicz składnik") && !btn.dataset.calcFixed) {
        btn.dataset.calcFixed = "1";
        btn.onclick = function (e) {
          e.preventDefault();
          e.stopPropagation();

          const box = btn.closest(".box") || vDiet;
          const txt = box.innerText || "";
          const m = txt.match(/B:\s*(\d+)g\s*\|\s*T:\s*(\d+)g\s*\|\s*W:\s*(\d+)g/i);

          if (!m) {
            alert("Wybierz składnik i wpisz gramaturę.");
            return;
          }

          const addP = Number(m[1]) || 0;
          const addF = Number(m[2]) || 0;
          const addC = Number(m[3]) || 0;

          if (typeof d !== "undefined") {
            d.pn = (d.pn || 0) + addP;
            d.fn = (d.fn || 0) + addF;
            d.cn = (d.cn || 0) + addC;
            if (typeof sv === "function") sv();
            if (typeof drw === "function") drw();
          }

          const origLabel = btn.textContent;
          btn.textContent = `✓ Doliczono (+${addP}B / +${addF}T / +${addC}W)`;
          setTimeout(() => {
            btn.textContent = origLabel;
          }, 1800);
        };
      }
    });
  }

  attachCalcFix();
  document.addEventListener("DOMContentLoaded", attachCalcFix);
  const obs = new MutationObserver(attachCalcFix);
  obs.observe(document.body, { childList: true, subtree: true });
})();
