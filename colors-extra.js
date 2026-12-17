(function () {
  // Dodatkowe style dla Żółtego (yellow) i Różowego (pink)
  const style = document.createElement("style");
  style.textContent = `
    [data-theme="yellow"] {
      --neon: #ffd600;
      --neon-dim: rgba(255, 214, 0, 0.15);
      --neon-border: rgba(255, 214, 0, 0.58);
      --neon-glow: rgba(255, 214, 0, 0.28);
      --bg-grad: radial-gradient(circle at top, #292205 0%, #05070b 65%);
      --btn-txt: #09090b;
    }
    [data-theme="pink"] {
      --neon: #ff2e93;
      --neon-dim: rgba(255, 46, 147, 0.15);
      --neon-border: rgba(255, 46, 147, 0.58);
      --neon-glow: rgba(255, 46, 147, 0.28);
      --bg-grad: radial-gradient(circle at top, #2b0618 0%, #05070b 65%);
      --btn-txt: #ffffff;
    }
  `;
  document.head.appendChild(style);

  // Dopisz 2 nowe kropki (Żółtą i Różową) do wszystkich przełączników kolorów na ekranie
  function injectExtraDots() {
    document.querySelectorAll(".theme-switcher").forEach((sw) => {
      if (sw.dataset.extraDots) return;
      const btnY = document.createElement("button");
      btnY.type = "button";
      btnY.className = "theme-dot";
      btnY.style.background = "#ffd600";
      btnY.onclick = () => window.setTheme && window.setTheme("yellow");

      const btnP = document.createElement("button");
      btnP.type = "button";
      btnP.className = "theme-dot";
      btnP.style.background = "#ff2e93";
      btnP.onclick = () => window.setTheme && window.setTheme("pink");

      sw.appendChild(btnY);
      sw.appendChild(btnP);
      sw.dataset.extraDots = "1";
    });
  }

  // Gdy kobieta wybierze "ONA" w ankiecie, przełącz automatycznie na Różowy (można zmienić w każdej chwili)
  const origSetG = window.setG;
  window.setG = function (g) {
    if (typeof origSetG === "function") origSetG.apply(this, arguments);
    if (g === "female" && typeof window.setTheme === "function") {
      window.setTheme("pink");
    }
  };

  document.addEventListener("DOMContentLoaded", injectExtraDots);
  setTimeout(injectExtraDots, 200);
})();
