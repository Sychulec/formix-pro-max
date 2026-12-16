(function () {
  let aiChatLog = [];

  function formatAiText(txt) {
    return String(txt || "")
      .replace(/\*\*(.*?)\*\*/g, "<b class='grn'>$1</b>")
      .replace(/\n/g, "<br>");
  }

  function tryLocalCommand(q) {
    const low = q.toLowerCase();

    // 1. Szybkie dodawanie kroków
    if (low.includes("krok")) {
      const m = low.match(/(\d+)/);
      const steps = m ? Number(m[1]) : 1000;
      d.st += steps;
      sv();
      drw();
      return `Dodałem <b>+${steps} kroków</b>. Twój łączny wynik dziś to <b>${d.st}</b>!`;
    }

    // 2. Zapis snu (np. "spałem 8h", "sen 7.5")
    if (low.includes("sen") || low.includes("spał")) {
      const m = low.match(/(\d+(?:[.,]\d+)?)/);
      if (m) {
        const hrs = parseFloat(m[1].replace(",", "."));
        d.s = hrs;
        sv();
        drw();
        return `Zaktualizowałem sen na <b>${hrs}h</b>. ${hrs >= 6.5 ? "Regeneracja w normie — możesz dokładać ciężar!" : "Krótki sen — dziś pilnuj techniki i nie dokładaj ciężaru."}`;
      }
    }

    // 3. Dodawanie makro (np. "dodaj 40g białka", "zjadłem 500 kcal")
    if (low.includes("dodaj") || low.includes("zjadł")) {
      const numM = low.match(/(\d+)/);
      if (numM) {
        const val = Number(numM[1]);
        if (low.includes("białk")) {
          d.pn += val;
          sv();
          drw();
          return `Dodałem <b>+${val}g białka</b> do bilansu. Masz dziś <b>${d.pn}/${d.bp}g</b>.`;
        }
        if (low.includes("tłuszcz")) {
          d.fn += val;
          sv();
          drw();
          return `Dodałem <b>+${val}g tłuszczu</b>. Masz dziś <b>${d.fn}/${d.tf}g</b>.`;
        }
        if (low.includes("węgl")) {
          d.cn += val;
          sv();
          drw();
          return `Dodałem <b>+${val}g węglowodanów</b>. Masz dziś <b>${d.cn}/${d.wc}g</b>.`;
        }
        if (low.includes("kcal") || low.includes("kalor")) {
          d.cn += Math.round(val / 4);
          sv();
          drw();
          return `Dodałem <b>+${val} kcal</b> do dzisiejszego bilansu kalorycznego!`;
        }
      }
    }

    return null;
  }

  window.askCockpitAI = async function (customQuestion) {
    const inp = document.getElementById("cockpit-ai-in");
    const q = (customQuestion || (inp ? inp.value : "")).trim();
    if (!q) return;
    if (!customQuestion && inp) inp.value = "";

    const bubble = document.getElementById("ai-live-bubble");

    // Najpierw sprawdź błyskawiczną komendę lokalną (0.01s)
    const localReply = tryLocalCommand(q);
    if (localReply) {
      aiChatLog.push({ role: "user", text: q }, { role: "ai", text: localReply });
      if (bubble) bubble.innerHTML = `<b class="grn">FORMIX AI:</b> ${localReply}`;
      return;
    }

    if (bubble) bubble.innerHTML = `<b class="grn">FORMIX AI:</b> Analizuję Twój dzisiejszy plan i bilans...`;

    // Zbuduj pełny kontekst: dzisiejsze ćwiczenia, ciężary i brakujące makro
    const plans = buildPlan();
    const curDay = plans[d.dy] || plans[0];
    const exSummary = curDay
      ? curDay.e.map((x) => `${x[1]} (${x[2]}${d.lastSession && d.lastSession[x[0]] ? ", ostatnio: " + d.lastSession[x[0]] : ""})`).join("; ")
      : "brak";

    const kNow = d.pn * 4 + d.fn * 9 + d.cn * 4;
    const contextQuestion =
      `${q}\n[KONTEKST KLIENTA: Dzisiejszy trening: ${curDay ? curDay.n : "-"} -> Ćwiczenia: ${exSummary}. ` +
      `Zjedzono dziś: ${kNow}/${d.k} kcal, Białko: ${d.pn}/${d.bp}g, Tłuszcz: ${d.fn}/${d.tf}g, Węgle: ${d.cn}/${d.wc}g, Kroki: ${d.st}, Sen: ${d.s}h.]`;

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "czat",
          pytanie: contextQuestion,
          historia: aiChatLog.slice(-4),
          profil: { wiek: d.w, waga: d.m, wzrost: d.h, cel: d.goal, kcal: d.k }
        })
      });
      const data = await res.json();
      const rawReply = data.reply || data.error || "Gotowe!";
      aiChatLog.push({ role: "user", text: q }, { role: "ai", text: rawReply });
      if (bubble) bubble.innerHTML = `<b class="grn">FORMIX AI:</b> ${formatAiText(rawReply)}`;
    } catch (e) {
      if (bubble) bubble.innerHTML = `<b class="grn">FORMIX AI:</b> Chwilowy problem z połączeniem. Spróbuj ponownie.`;
    }
  };
})();
