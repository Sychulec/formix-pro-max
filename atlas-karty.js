(function () {
  const BASE_KARTY_URL = "https://githubusercontent.com";

  function injectAtlasButton() {
    const vTech = document.getElementById("v-tech");
    const techList = document.getElementById("tech-list");
    if (!vTech || !techList || document.getElementById("atlas-karty-box")) return;

    const box = document.createElement("div");
    box.id = "atlas-karty-box";
    box.className = "box";
    box.style.borderColor = "var(--neon)";
    box.innerHTML = `
      <b class="grn" style="font-size:13px;">ATLAS TECHNIKI DO TWOJEGO PLANU</b>
      <button type="button" class="btn" style="margin-top:8px;" onclick="openVisualAtlasModal()">
        Otwórz Atlas Kart Graficznych (35 plansz)
      </button>
      <p class="sub" style="margin-top:6px;">Kliknij ćwiczenie poniżej (+), aby przeczytać instrukcję, lub otwórz plansze anatomiczne.</p>
    `;

    vTech.insertBefore(box, techList);
  }

  window.tryNextCardExt = function (imgEl, id) {
    const step = Number(imgEl.dataset.step || 0);
    if (step === 0) {
      imgEl.dataset.step = "1";
      imgEl.src = BASE_KARTY_URL + id + ".png";
    } else if (step === 1) {
      imgEl.dataset.step = "2";
      imgEl.src = BASE_KARTY_URL + id + ".jpg";
    } else {
      imgEl.style.display = "none";
    }
  };

  window.openVisualAtlasModal = function () {
    const old = document.getElementById("visual-atlas-modal");
    if (old) old.remove();

    const modal = document.createElement("div");
    modal.id = "visual-atlas-modal";
    modal.style.cssText =
      "position:fixed;inset:0;z-index:95;background:rgba(5,7,11,0.96);overflow-y:auto;padding:14px;";

    const plans = typeof buildPlan === "function" ? buildPlan() : [];
    const allEx = [];
    plans.forEach((day) => {
      (day.e || []).forEach((x) => {
        if (!allEx.some((item) => item[0] === x[0])) allEx.push(x);
      });
    });

    const cardsHtml = allEx
      .map(
        (x, idx) => `
        <div class="box" style="margin-bottom:10px;">
          <div class="row" style="margin-bottom:6px;">
            <b class="grn" style="font-size:13px;">${idx + 1}. ${x[1]}</b>
            <span class="sub">${x[2]}</span>
          </div>
          <img src="${BASE_KARTY_URL}${x[0]}.webp" alt="${x[1]}" data-step="0"
               style="width:100%;border-radius:10px;border:1px solid var(--neon-border);margin-bottom:6px;"
               onerror="tryNextCardExt(this, '${x[0]}')" />
          <div class="sub" style="color:#e2e8f0;">${x[3]}</div>
        </div>`
      )
      .join("");

    modal.innerHTML = `
      <div style="max-width:480px;margin:0 auto;">
        <div class="row" style="margin-bottom:12px;position:sticky;top:0;background:#05070b;padding:8px 0;z-index:2;">
          <b class="grn" style="font-size:15px;">ATLAS KART GRAFICZNYCH</b>
          <button type="button" class="btn2" onclick="document.getElementById('visual-atlas-modal').style.display='none'">✕ Zamknij</button>
        </div>
        ${cardsHtml}
      </div>
    `;
    document.body.appendChild(modal);
  };

  document.addEventListener("DOMContentLoaded", () => {
    injectAtlasButton();
    setTimeout(injectAtlasButton, 400);
  });
})();
