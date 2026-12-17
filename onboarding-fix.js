(function () {
  function runCompleteOnboarding(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const wVal = Number(document.getElementById("iw")?.value) || 0;
    const mVal = Number(document.getElementById("im")?.value) || 0;
    const hVal = Number(document.getElementById("ih")?.value) || 0;

    if (!wVal || !mVal || !hVal) {
      alert("Wpisz swój wiek, wagę i wzrost!");
      return;
    }

    if (typeof d === "undefined") window.d = {};

    const rawGoal = document.getElementById("igoal")?.value || "strength";
    const isVShape = rawGoal === "vshape";
    const safeGoal = isVShape ? "strength" : rawGoal;

    const act = parseFloat(document.getElementById("iact")?.value || "1.5");
    const isFemale = d.g === "female";
    const bmr = 10 * mVal + 6.25 * hVal - 5 * wVal + (isFemale ? -161 : 5);
    let kcal = Math.round(bmr * act);
    if (safeGoal === "strength") kcal += 200;
    if (safeGoal === "recomp") kcal -= 300;
    if (safeGoal === "glutes") kcal -= 100;

    const bp = Math.round(mVal * (safeGoal === "recomp" ? 2.1 : 1.9));
    const tf = Math.round(mVal * 0.85);
    const wc = Math.max(100, Math.round((kcal - (bp * 4 + tf * 9)) / 4));

    const pVal = Number(document.getElementById("ip")?.value) || 0;
    const daysVal = Number(document.getElementById("idays")?.value) || 3;
    const mjVal = document.getElementById("imj")?.value || "gym";
    const lvlVal = document.getElementById("ilvl")?.value || "beg";
    const sleepVal = parseFloat(document.getElementById("is")?.value || "7.5");
    const mealsVal = Number(document.getElementById("imeals")?.value) || 4;
    const hateVal = (document.getElementById("ihate")?.value || "").trim();
    const injVal = document.getElementById("iinj")?.value || "brak";
    const targetWVal = Number(document.getElementById("itargetw")?.value) || "";
    const timeVal = Number(document.getElementById("itime")?.value) || 60;
    const stressVal = document.getElementById("istress")?.value || "sredni";
    const kitchenVal = document.getElementById("ikitchen")?.value || "prosta";

    // Zapisz kompletny profil nowego użytkownika
    d.w = wVal;
    d.m = mVal;
    d.h = hVal;
    d.p = pVal;
    d.goal = safeGoal;
    d.vshapePriority = isVShape;
    d.lvl = lvlVal;
    d.days = daysVal;
    d.mj = mjVal;
    d.s = sleepVal;
    d.k = kcal;
    d.bp = bp;
    d.tf = tf;
    d.wc = wc;
    d.activity = act;
    d.injury = injVal;
    d.targetW = targetWVal;
    d.trainTime = timeVal;
    d.stress = stressVal;
    d.kitchen = kitchenVal;
    d.dy = 0;
    d.done = true;

    if (!d.diet) d.diet = { m: mealsVal, likedTags: [], hate: hateVal };
    d.diet.m = mealsVal;
    d.diet.hate = hateVal;

    // Utwórz indywidualny Notatnik Strategii pod tego użytkownika
    const today = new Date().toISOString().slice(0, 10);
    let whyStr = `Budowa czystej masy mięśniowej i progresja siłowa (${kcal} kcal/dzień).`;
    if (isVShape) {
      whyStr = `Szeroka góra (litera V — priorytet na plecy i bok barków 2×/tydz.) oraz kontrola pasa (${pVal ? pVal + " cm" : "w normie"}).`;
    } else if (safeGoal === "recomp") {
      whyStr = `Redukcja tkanki tłuszczowej i wysmuklenie sylwetki przy zachowaniu mięśni (${kcal} kcal/dzień).`;
    } else if (safeGoal === "glutes") {
      whyStr = `Wzmocnienie pośladków, brzucha i proporcji sylwetki (${daysVal} treningi w tygodniu).`;
    }

    d.strategy = {
      startDate: today,
      weeks: 6,
      startWeight: mVal,
      startWaist: pVal > 0 ? pVal + " cm" : "nie podano",
      why: whyStr,
      whenChange: "Po 6 tygodniach (lub wcześniej, jeśli waga stoi w miejscu przez 14 dni).",
      notes: []
    };

    if (!d.clientId) d.clientId = "FORMIX-" + Math.floor(100000 + Math.random() * 900000);
    if (!d.trialStart) d.trialStart = today;

    try { localStorage.setItem("fx_neon", JSON.stringify(d)); } catch (err) {}

    // Przełącz ekran na kokpit i wymuś pełne wyrysowanie treningu, makro oraz notatnika
    const p1 = document.getElementById("p1");
    const p2 = document.getElementById("p2");
    const p3 = document.getElementById("p3");
    if (p1) p1.style.display = "none";
    if (p2) p2.style.display = "none";
    if (p3) p3.style.display = "block";

    if (typeof drw === "function") drw();
    if (typeof tab === "function") tab("dash");
    if (typeof window.renderClientBox === "function") window.renderClientBox();
  }

  function bindOnboardingButton() {
    const btn = document.querySelector("#p2 .btn");
    if (btn && !btn.dataset.onbFixed) {
      btn.dataset.onbFixed = "1";
      btn.onclick = runCompleteOnboarding;
    }
  }

  bindOnboardingButton();
  document.addEventListener("DOMContentLoaded", bindOnboardingButton);
  setTimeout(bindOnboardingButton, 300);
})();
