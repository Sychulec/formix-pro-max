(function () {
    const GITHUB_API_KARTY = ["https://api.github", "com/repos/Sychulec/formix/contents/karty"].join(".");
  const RAW_BASE = ["https://raw.githubusercontent", "com/Sychulec/formix/main/karty/"].join(".");

  let cachedFiles = null;

  function norm(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  async function fetchKartyList() {
    if (cachedFiles) return cachedFiles;
    try {
      const res = await fetch(GITHUB_API_KARTY);
      const data = await res.json();
      if (Array.isArray(data)) {
        cachedFiles = data
          .filter((f) => f && f.name && /\.(png|jpg|jpeg|webp)$/i.test(f.name) && !f.name.startsWith("file_"))
          .map((f) => ({
            name: f.name,
            clean: norm(f.name.replace(/\.(png|jpg|jpeg|webp)$/i, "")),
            url: RAW_BASE + encodeURIComponent(f.name)
          }));
        return cachedFiles;
      }
    } catch (e) {}
    return [];
  }

  function findBestCard(exTitle, files) {
    const words = norm(exTitle)
      .split(" ")
      .filter((w) => w.length > 2 && !["priorytet", "hantlami", "sztanga", "wyciag"].includes(w));
    let best = null;
    let bestScore = 0;

    files.forEach((f) => {
      let score = 0;
      words.forEach((w) => {
        if (f.clean.includes(w)) score += 1;
      });
      if (score > bestScore) {
        bestScore = score;
        best = f;
      }
    });
    return bestScore > 0 ? best : null;
  }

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
        Otwórz Atlas Kart Graficznych (Plansze 3D)
      </button>
      <p class="sub" style="margin-top:6px;">Kliknij ćwiczenie poniżej (+), aby przeczytać instrukcję, lub otwórz plansze graficzne.</p>
    `;

    vTech.insertBefore(box, techList);
  }

  window.openVisualAtlasModal = async function () {
    const old = document.getElementById("visual-atlas-modal");
    if (old) old.remove();

    const modal = document.createElement("div");
    modal.id = "visual-atlas-modal";
    modal.style.cssText =
      "position:fixed;inset:0;z-index:95;background:rgba(5,7,11,0.97);overflow-y:auto;padding:14px;";
    modal.innerHTML = `<div style="max-width:480px;margin:40px auto;text-align:center;"><b class="grn">Ładowanie plansz z repozytorium...</b></div>`;
    document.body.appendChild(modal);

    const files = await fetchKartyList();
    const plans = typeof buildPlan === "function" ? buildPlan() : [];
    const allEx = [];
    plans.forEach((day) => {
      (day.e || []).forEach((x) => {
        if (!allEx.some((item) => item[0] === x[0])) allEx.push(x);
      });
    });

    const planCardsHtml = allEx
      .map((x, idx) => {
        const matched = findBestCard(x[1], files);
        return `
          <div class="box" style="margin-bottom:10px;">
            <div class="row" style="margin-bottom:6px;">
              <b class="grn" style="font-size:13px;">${idx + 1}. ${x[1]}</b>
              <span class="sub">${x[2]}</span>
            </div>
            ${
              matched
                ? `<img src="${matched.url}" alt="${x[1]}" style="width:100%;border-radius:10px;border:1px solid var(--neon-border);margin-bottom:6px;" />`
                : ""
            }
            <div class="sub" style="color:#e2e8f0;">${x[3]}</div>
          </div>`;
      })
      .join("");

    const allGalleryHtml = files
      .map(
        (f) => `
        <div class="box" style="margin-bottom:10px;">
          <b class="grn" style="font-size:12px;display:block;margin-bottom:6px;">${f.name.replace(/\.(png|jpg|jpeg|webp)$/i, "")}</b>
          <img src="${f.url}" alt="${f.name}" style="width:100%;border-radius:10px;border:1px solid var(--neon-border);" loading="lazy" />
        </div>`
      )
      .join("");

    modal.innerHTML = `
      <div style="max-width:480px;margin:0 auto;">
        <div class="row" style="margin-bottom:12px;position:sticky;top:0;background:#05070b;padding:8px 0;z-index:2;">
          <b class="grn" style="font-size:15px;">ATLAS KART GRAFICZNYCH (${files.length})</b>
          <button type="button" class="btn2" onclick="document.getElementById('visual-atlas-modal').style.display='none'">✕ Zamknij</button>
        </div>
        <div class="grn" style="font-weight:800;font-size:12px;margin-bottom:8px;">PLANSZE DO TWOJEGO PLANU:</div>
        ${planCardsHtml}
        <div class="grn" style="font-weight:800;font-size:12px;margin:16px 0 8px;">WSZYSTKIE DOSTĘPNE PLANSZE:</div>
        ${allGalleryHtml}
      </div>
    `;
  };

  document.addEventListener("DOMContentLoaded", () => {
    injectAtlasButton();
    setTimeout(injectAtlasButton, 400);
  });
})();
