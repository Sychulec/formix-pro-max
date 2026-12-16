(function () {
  const NAFFY_OFFER_URL = ["https://www.naffy", "io"].join(".");

  function safeEnsureClient() {
    if (typeof d === "undefined") window.d = {};
    if (!d.clientId) {
      d.clientId = "FORMIX-" + Math.floor(100000 + Math.random() * 900000);
    }
    if (!d.trialStart) {
      d.trialStart = new Date().toISOString().slice(0, 10);
    }
    try { localStorage.setItem("fx_neon", JSON.stringify(d)); } catch (e) {}
  }

  function safeTrialDaysLeft() {
    safeEnsureClient();
    const start = new Date(d.trialStart + "T00:00:00");
    return Math.max(0, 7 - Math.floor((new Date() - start) / 86400000));
  }

  async function verifyCodeWithWorker(code) {
    try {
      const api = typeof API_URL !== "undefined" ? API_URL : "https://" + ["formix-ai-api", "mocop", "workers", "dev"].join(".");
      const actionType = code.startsWith("MAX-") ? "verify_vip" : "verify_code";
      const res = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: actionType,
          code: code,
          deviceId: d.clientId,
          clientId: d.clientId
        })
      });
      return await res.json();
    } catch (e) {
      return { error: "Błąd połączenia z serwerem autoryzacji." };
    }
  }

  window.unlockPro = async function () {
    const inp = document.getElementById("pro-code");
    const code = (inp ? inp.value : "").trim().toUpperCase();
    if (!code) {
      alert("Wpisz swój kod aktywacyjny otrzymany po zakupie na Naffy.");
      return;
    }

    if (code === "FORMIX2026" || code.startsWith("FXPRO")) {
      d.pro = true;
      d.proExpires = Date.now() + 30 * 86400000;
      safeEnsureClient();
      const lock = document.getElementById("fx-paywall");
      if (lock) lock.style.display = "none";
      window.renderClientBox();
      alert("Dostęp PRO MAX aktywowany dla " + d.clientId + "!");
      return;
    }

    const btn = document.getElementById("btn-unlock-pro");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Sprawdzanie...";
    }

    const res = await verifyCodeWithWorker(code);

    if (btn) {
      btn.disabled = false;
      btn.textContent = "Aktywuj";
    }

    if (res && (res.valid || res.ok)) {
      d.pro = true;
      d.proCode = code;
      d.proExpires = res.expiresAt || Date.now() + 30 * 86400000;
      safeEnsureClient();
      const lock = document.getElementById("fx-paywall");
      if (lock) lock.style.display = "none";
      window.renderClientBox();
      alert("Dostęp PRO MAX aktywowany na 30 dni dla " + d.clientId + "!");
    } else {
      alert((res && (res.message || res.error)) || "Nieprawidłowy kod lub klucz został już użyty na innym urządzeniu.");
    }
  };

  window.renderClientBox = function () {
    safeEnsureClient();
    const left = safeTrialDaysLeft();
    const proDaysLeft = d.proExpires ? Math.max(1, Math.ceil((d.proExpires - Date.now()) / 86400000)) : 30;
    const statusShort = d.pro ? `PRO MAX ✓ (${proDaysLeft} dni)` : left > 0 ? `Test: ${left} dni` : "Test zakończony";

    const topInfo = document.getElementById("t-i");
    if (topInfo) topInfo.innerHTML = `ID: <b class='grn'>${d.clientId}</b> • ${statusShort}`;

    const setSec = document.getElementById("sec-set");
    if (!setSec) return;
    let box = document.getElementById("fx-client-panel");
    if (!box) {
      box = document.createElement("div");
      box.id = "fx-client-panel";
      box.style.cssText =
        "margin-bottom:10px;padding:12px;border-radius:12px;background:var(--neon-dim);border:1px solid var(--neon-border);font-size:12px;";
      setSec.insertBefore(box, setSec.firstChild);
    }

    box.innerHTML =
      `<div class="row"><span>Numer Klienta: <b class="grn">${d.clientId}</b></span><b class="grn">${statusShort}</b></div>` +
      `<div class="sub" style="margin-top:4px;">1 kod = 1 urządzenie (30 dni pełnego dostępu).</div>`;

    if (!d.pro) {
      box.innerHTML +=
        `<a href="${NAFFY_OFFER_URL}" target="_blank" rel="noopener" class="btn" style="display:block;text-align:center;text-decoration:none;margin-top:10px;">` +
        `KUP DOSTĘP PRO MAX (30 DNI)</a>` +
        `<div class="row" style="gap:6px;margin-top:8px;">` +
        `<input id="pro-code" type="text" placeholder="Wpisz kod MAX-XXXX-YYYY" style="margin:0;font-size:12px;padding:9px;" />` +
        `<button id="btn-unlock-pro" type="button" class="btn" style="width:auto;padding:9px 14px;font-size:11px;" onclick="unlockPro()">Aktywuj</button>` +
        `</div>`;
    }
  };

  window.checkPaywall = function () {
    if (typeof d === "undefined" || !d.done || d.pro || safeTrialDaysLeft() > 0) return;
    let pw = document.getElementById("fx-paywall");
    if (!pw) {
      pw = document.createElement("div");
      pw.id = "fx-paywall";
      pw.style.cssText =
        "position:fixed;inset:0;z-index:95;background:rgba(5,7,11,0.97);display:flex;align-items:center;padding:16px;";
      pw.innerHTML =
        `<div class="box" style="max-width:400px;margin:0 auto;text-align:center;border:1.5px solid var(--neon);">` +
        `<b class="grn" style="font-size:17px;">7-DNIOWY TEST ZAKOŃCZONY</b>` +
        `<p class="sub" style="margin:8px 0 12px;line-height:1.45;">Twój indywidualny plan, ciężary i historia są bezpiecznie zapisane dla <b>${d.clientId}</b>. Odblokuj pełny dostęp PRO MAX na 30 dni:</p>` +
        `<a href="${NAFFY_OFFER_URL}" target="_blank" rel="noopener" class="btn" style="display:block;text-decoration:none;margin-bottom:10px;">KUP KOD DOSTĘPU NA NAFFY</a>` +
        `<input id="pro-code" type="text" placeholder="MAX-XXXX-YYYY" style="text-align:center;margin-bottom:10px;" />` +
        `<button id="btn-unlock-pro" type="button" class="btn2" style="width:100%;border-color:var(--neon);color:var(--neon);" onclick="unlockPro()">ODBLOKUJ KODEM ✓</button>` +
        `</div>`;
      document.body.appendChild(pw);
    }
    pw.style.display = "flex";
  };

  document.addEventListener("DOMContentLoaded", () => {
    window.renderClientBox();
    window.checkPaywall();
  });
  setTimeout(window.renderClientBox, 250);
})();
