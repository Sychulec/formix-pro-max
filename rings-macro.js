(function () {
  function syncMacroRings() {
    if (typeof d === "undefined") return;
    const grid = document.querySelector(".rings-grid");
    if (!grid) return;

    const kNow = (d.pn || 0) * 4 + (d.fn || 0) * 9 + (d.cn || 0) * 4;
    const items = [
      {
        lbl: "Kalorie",
        now: kNow,
        max: d.k || 2200,
        unit: "",
        ico: '<path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z"/>'
      },
      {
        lbl: "Białko",
        now: d.pn || 0,
        max: d.bp || 150,
        unit: "g",
        ico: '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>'
      },
      {
        lbl: "Węgle",
        now: d.cn || 0,
        max: d.wc || 250,
        unit: "g",
        ico: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'
      },
      {
        lbl: "Tłuszcze",
        now: d.fn || 0,
        max: d.tf || 65,
        unit: "g",
        ico: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>'
      }
    ];

    grid.innerHTML = items
      .map((item) => {
        const pct = Math.min(100, Math.round((item.now / Math.max(1, item.max)) * 100));
        return `
          <div class="ring-wrap">
            <div class="ring" style="--p:${pct};">
              <div class="ring-in">
                <svg class="ring-ico" viewBox="0 0 24 24">${item.ico}</svg>
                <span class="ring-pct">${pct}%</span>
                <span class="ring-sub">${item.now}/${item.max}${item.unit}</span>
              </div>
            </div>
            <span class="ring-lbl">${item.lbl}</span>
          </div>`;
      })
      .join("");
  }

  const origDrw = window.drw;
  if (typeof origDrw === "function") {
    window.drw = function () {
      origDrw.apply(this, arguments);
      syncMacroRings();
    };
  }

  document.addEventListener("DOMContentLoaded", syncMacroRings);
  setTimeout(syncMacroRings, 200);
})();
