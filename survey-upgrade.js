(function () {
  function getDefaultStrategy() {
    const goalMap = {
      strength: "Priorytet: szeroka góra (litera V — najszerszy grzbietu i bok barków 2×/tydz.) + progresja siłowa.",
      recomp: "Priorytet: redukcja obwodu pasa i tkanki tłuszczowej przy utrzymaniu siły i masy mięśniowej.",
      glutes: "Priorytet: wzmocnienie pośladków, brzucha i poprawa proporcji sylwetki."
    };
    return {
      startDate: typeof todayStr === "function" ? todayStr() : new Date().toISOString().slice(0, 10),
      weeks: 6,
      startWeight: (typeof d !== "undefined" && d.m) ? d.m : 85,
      startWaist: (typeof d !== "undefined" && d.p) ? d.p : 95,
      why: (typeof d !== "undefined" && goalMap[d.goal]) || goalMap.strength,
      whenChange: "Po 6 tygodniach (lub wcześniej, jeśli waga stoi przez 14 dni lub obwód pasa wzrośnie powyżej +2 cm).",
      notes: []
    };
  }

  function ensureStrategy() {
    if (typeof d === "undefined") return null;
    if (!d.strategy) {
      d.strategy = getDefaultStrategy();
      if (typeof sv === "function") sv();
    }
    return d.strategy;
  }

  function getBlockProgress(st) {
    const start = new Date(st.startDate + "T00:00:00");
    const totalDays = (st.weeks || 6) * 7;
    const passedDays = Math.max(0, Math.floor((new Date() - start) / 86400000));
    const leftDays = Math.max(0, totalDays - passedDays);
    const endDate = new Date(start.getTime() + totalDays * 86400000).toISOString().slice(0, 10);
    return { totalDays, passedDays, leftDays, endDate };
  }

  function renderNotebookSection() {
    const vCheck = document.getElementById("v-check");
    if (!vCheck || typeof d === "undefined") return;
    const st = ensureStrategy();
    const prog = getBlockProgress(st);

    let box = document.getElementById("coach-notebook-box");
    if (!box) {
      box = document.createElement("div");
      box.id = "coach-notebook-box";
      box.className = "box";
      box.style.borderColor = "var(--neon)";
      const verdictBox = document.getElementById("an-verdict");
      if (verdictBox && verdictBox.nextSibling) {
        vCheck.insertBefore(box, verdictBox.nextSibling);
      } else {
        vCheck.appendChild(box);
      }
    }

    const notesHtml = (st.notes || [])
      .slice(0, 5)
      .map(
        (n) =>
          `<div style="padding:6px 8px;margin-top:6px;border-radius:8px;background:rgba(8,11,16,0.85);border-left:2px solid var(--neon);font-size:11.5px;">` +
          `<span class="grn" style="font-weight:700;">${n.date}:</span> ${n.text}` +
          `</div>`
      )
      .join("");

    const alertHtml =
      prog.leftDays === 0
        ? `<div style="margin-top:8px;padding:8px;border-radius:8px;background:var(--neon-dim);border:1px solid var(--neon);color:#fff;font-size:12px;font-weight:700;">🔔 CZAS NA ZMIANĘ PLANU! Ukończyłeś ${st.weeks}-tygodniowy blok. Zaktualizuj wagę/pas i rozpocznij nowy etap.</div>`
        : "";

    box.innerHTML = `
      <div class="row" style="margin-bottom:8px;">
        <b class="grn" style="font-size:13px;">NOTATNIK STRATEGII I KOREKTY</b>
        <span style="font-size:11px;font-weight:800;color:var(--neon);background:var(--neon-dim);padding:3px 8px;border-radius:10px;">
          ${prog.leftDays > 0 ? `Zmiana za ${prog.leftDays} dni` : "Gotowy do zmiany!"}
        </span>
      </div>

      <div style="font-size:12px;line-height:1.5;color:#e2e8f0;">
        <div><b class="grn">Czas bloku:</b> ${st.weeks} tygodni (do <b>${prog.endDate}</b>)</div>
        <div style="margin-top:4px;"><b class="grn">Dlaczego ten plan:</b> ${st.why}</div>
        <div style="margin-top:4px;"><b class="grn">Kiedy zmiana planu:</b> ${st.whenChange}</div>
        <div style="margin-top:4px;"><b class="grn">Punkt startowy:</b> Waga ${st.startWeight} kg • Pas ${st.startWaist} cm</div>
      </div>

      ${alertHtml}

      <div style="margin-top:10px;display:flex;gap:6px;">
        <input type="text" id="nb-new-note" placeholder="Dopisz notatkę (np. +2.5kg na ławce, pas -1cm)..." style="margin:0;font-size:12px;padding:8px 10px;" />
        <button type="button" class="btn" style="width:auto;padding:8px 12px;font-size:11px;" onclick="addCoachNote()">Zapisz</button>
      </div>

      ${notesHtml}

      <div class="g2" style="margin-top:10px;">
        <button type="button" class="btn2" style="font-size:11px;" onclick="editCoachStrategy()">✏️ Edytuj strategię</button>
        <button type="button" class="btn2" style="font-size:11px;border-color:var(--neon);color:var(--neon);" onclick="startNewTrainingBlock()">🔄 Nowy blok 6 tyg.</button>
      </div>
    `;
  }

  window.addCoachNote = function () {
    const inp = document.getElementById("nb-new-note");
    const txt = (inp ? inp.value : "").trim();
    if (!txt) return;
    const st = ensureStrategy();
    st.notes.unshift({ date: typeof todayStr === "function" ? todayStr() : "Dziś", text: txt });
    inp.value = "";
    if (typeof sv === "function") sv();
    renderNotebookSection();
  };

  window.editCoachStrategy = function () {
    const st = ensureStrategy();
    const newWhy = prompt("Dlaczego realizujesz ten plan (uzasadnienie):", st.why);
    if (newWhy !== null && newWhy.trim()) st.why = newWhy.trim();
    const newWeeks = prompt("Na ile tygodni ustawiamy ten blok (np. 4, 6, 8):", st.weeks);
    if (newWeeks !== null && +newWeeks > 0) st.weeks = +newWeeks;
    const newWhen = prompt("Kiedy zmieniamy plan (warunek korekty):", st.whenChange);
    if (newWhen !== null && newWhen.trim()) st.whenChange = newWhen.trim();
    if (typeof sv === "function") sv();
    renderNotebookSection();
  };

  window.startNewTrainingBlock = function () {
    if (!confirm("Rozpocząć nowy 6-tygodniowy blok od dzisiejszej daty z aktualną wagą?")) return;
    d.strategy = getDefaultStrategy();
    d.strategy.startDate = typeof todayStr === "function" ? todayStr() : new Date().toISOString().slice(0, 10);
    d.strategy.startWeight = d.m || 85;
    if (typeof sv === "function") sv();
    renderNotebookSection();
    alert("Nowy 6-tygodniowy blok treningowy rozpoczęty!");
  };

  const origRenderAnalyzer = window.renderAnalyzer;
  if (typeof origRenderAnalyzer === "function") {
    window.renderAnalyzer = function () {
      origRenderAnalyzer.apply(this, arguments);
      renderNotebookSection();
    };
  }
  document.addEventListener("DOMContentLoaded", () => setTimeout(renderNotebookSection, 400));
})();
