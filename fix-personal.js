(function () {
  // 1. Naprawa pustej zakładki TRENING po wypełnieniu ankiety (obsługa każdego celu i trybu)
  function ensureWorkoutRendered() {
    if (typeof d === "undefined") return;
    if (d.goal === "vshape") {
      d.goal = "strength";
      d.vshapePriority = true;
    }
    if (!d.mj) d.mj = "gym";
    if (!d.days) d.days = 3;

    const exl = document.getElementById("exl");
    if (exl && exl.innerHTML.trim() === "" && typeof drw === "function") {
      drw();
    }
  }

  // 2. Indywidualny Notatnik Strategii dla każdego klienta na podstawie JEGO ankiety
  function buildPersonalStrategyFromProfile() {
    if (typeof d === "undefined" || !d.done) return null;

    const weight = Number(d.m) || 75;
    const height = Number(d.h) || 175;
    const waist = Number(d.p) || 0;
    const isFemale = d.g === "female";

    let whyTxt = "";
    let whenTxt = "Po 6 tygodniach (lub wcześniej, jeśli waga stoi w miejscu przez 14 dni).";

    if (d.goal === "recomp") {
      whyTxt = isFemale
        ? `Redukcja tkanki tłuszczowej i wysmuklenie sylwetki przy zachowaniu jędrności mięśni (cel: ${d.k} kcal).`
        : `Redukcja obwodu pasa i tkanki tłuszczowej przy utrzymaniu siły mięśniowej (cel: ${d.k} kcal).`;
      whenTxt = "Po 6 tygodniach lub gdy obwód pasa spadnie o 4–5 cm.";
    } else if (d.goal === "glutes") {
      whyTxt = `Wzmocnienie pośladków, brzucha i poprawa proporcji sylwetki (${d.days} dni treningowe w tygodniu).`;
    } else if (d.vshapePriority) {
      whyTxt = `Budowa szerokiej góry (litera V — priorytet na najszerszy grzbietu i boczny akton barków 2×/tydz.).`;
      if (waist > 0 && waist / height > 0.5) {
        whyTxt += ` Kontrola obwodu pasa (${waist} cm przy ${height} cm wzrostu) dla maksymalnego efektu V.`;
      }
    } else {
      whyTxt = `Budowa czystej masy mięśniowej i progresja siłowa w głównych bojach (${d.k} kcal dziennie).`;
    }

    return {
      startDate: new Date().toISOString().slice(0, 10),
      weeks: 6,
      startWeight: weight,
      startWaist: waist > 0 ? `${waist} cm` : "nie podano",
      why: whyTxt,
      whenChange: whenTxt,
      notes: []
    };
  }

  // Nadpisz zapis ankiety, aby od razu wygenerować osobistą strategię i odświeżyć listę ćwiczeń
  const prevSaveP = window.saveP;
  window.saveP = function () {
    const rawGoal = document.getElementById("igoal")?.value;
    if (typeof prevSaveP === "function") prevSaveP.apply(this, arguments);

    if (typeof d !== "undefined") {
      if (rawGoal === "vshape") {
        d.goal = "strength";
        d.vshapePriority = true;
      } else {
        d.vshapePriority = false;
      }
      d.strategy = buildPersonalStrategyFromProfile();
      if (typeof sv === "function") sv();
      if (typeof drw === "function") drw();
    }
  };

  // Jeśli zapisana strategia ma jeszcze stare domyślne dane (85 kg / 95 cm), a użytkownik podał inne w ankiecie — zaktualizuj ją
  function syncExistingStrategy() {
    if (typeof d === "undefined" || !d.done) return;
    if (!d.strategy || (d.strategy.startWeight === 85 && Number(d.m) !== 85)) {
      d.strategy = buildPersonalStrategyFromProfile();
      if (typeof sv === "function") sv();
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    ensureWorkoutRendered();
    syncExistingStrategy();
  });
  setTimeout(() => {
    ensureWorkoutRendered();
    syncExistingStrategy();
  }, 300);
})();
