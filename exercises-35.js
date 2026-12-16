(function () {
  if (typeof EX_DB === "undefined" || typeof TECH_DB === "undefined") return;

  // Dodatkowe ćwiczenia (łącznie ponad 42 ćwiczenia dla 3 trybów)
  EX_DB.gym_v_shape = [
    ["g20", "Ściąganie drążka wyciągu górnego szeroko (Litera V)", "8-12", "Ciągnij drążek do obojczyków, łokcie prowadź w płaszczyźnie tułowia."],
    ["g21", "Wznosy linki wyciągu dolnego bokiem jednorącz", "12-15", "Stałe napięcie mięśnia naramiennego w całym zakresie ruchu."],
    ["g22", "Wiosłowanie na maszynie (Hammer / T-Bar)", "8-10", "Klatka oparta o poduszkę, maksymalne ściągnięcie łopatek."],
    ["g23", "Wyciskanie hantli na ławce skośnej 30°", "8-10", "Kontrolowane opuszczanie przez 2 sekundy, pełny wyprost bez blokady łokci."],
    ["g24", "Uginanie młotkowe z liną na wyciągu dolnym", "10-12", "Łokcie nieruchomo przy tułowiu, mocne dopięcie ramienia."]
  ];

  EX_DB.home_equipment = [
    ["h14", "Podciąganie na drążku rozporowym / z gumą", "6-10", "Pełny zwis na dole, podciągnij brodę nad drążek z wypiętą klatką."],
    ["h15", "Wiosłowanie dwoma hantlami w opadzie tułowia", "10-12", "Plecy proste, ciągnij hantle w stronę kieszeni spodni."],
    ["h16", "Wznosy hantli bokiem + tył barku w opadzie", "12-15", "Lekko ugięte łokcie, prowadź ruch bokiem bez bujania tułowiem."],
    ["h17", "Wyciskanie hantli na podłodze (Floor Press)", "10-12", "Łokcie dotykają podłogi pod kątem 45°, dynamiczny wyprost w górę."],
    ["h18", "Wyciskanie francuskie hantlami leżąc", "10-12", "Zginaj wyłącznie stawy łokciowe, opuszczaj hantle obok głowy."]
  ];

  EX_DB.home_bodyweight = [
    ["b1", "Pompki szczupakowe (Pike Push-Ups na barki)", "8-12", "Biodra wysoko w górze, opuszczaj czubek głowy przed linię dłoni."],
    ["b2", "Podciąganie australijskie pod stołem / drążkiem", "8-15", "Ciało sztywne w linii, przyciągaj mostek do krawędzi."],
    ["b3", "Pompki szerokie z pauzą 2s na dole", "10-15", "Szeroki rozstaw dłoni, pełne rozciągnięcie klatki na dole."],
    ["b4", "Przysiady kozackie (Cosack Squats)", "10 na nogę", "Przenoś ciężar ciała na jedną nogę trzymając piętę na podłodze."],
    ["b5", "Superman (wznosy tułowia leżąc na brzuchu)", "15", "Zatrzymaj napięcie pleców i pośladków na 2 sekundy u góry."]
  ];

  const EXTRA_TECH = {
    g20: { start: "Usiądź stabilnie, uda zablokowane pod wałkami, chwyt szerszy niż barki.", move: "Ściągnij drążek do górnej części klatki prowadząc łokcie w dół.", err: "Mocne odchylanie tułowia do tyłu i ciągnięcie za kark.", mus: "Najszerszy grzbietu (szerokość pleców), obły większy." },
    g21: { start: "Stań bokiem do wyciągu dolnego, chwyt za rączkę, wolną ręką złap ramę.", move: "Unieś ramię w bok do wysokości barku z lekko ugiętym łokciem.", err: "Unoszenie barku do ucha i szarpanie ciężaru.", mus: "Środkowy akton mięśnia naramiennego." },
    g22: { start: "Oprzyj klatkę piersiową o poduszkę maszyny, stopy stabilnie na podnóżkach.", move: "Przyciągnij uchwyty w tył mocno spinając łopatki przez 1 sekundę.", err: "Odrywanie klatki od oparcia przy przyciąganiu.", mus: "Czworoboczny, równoległoboczny, najszerszy grzbietu." },
    g23: { start: "Ławka ustawiona pod kątem 30 stopni, łopatki ściągnięte, stopy wbite w ziemię.", move: "Opuść hantle po bokach klatki (wdech) i wyciśnij w górę (wydech).", err: "Zderzanie hantli nad głową i odrywanie pośladków.", mus: "Górna część klatki piersiowej, przedni bark, triceps." },
    g24: { start: "Chwyt neutralny (kciuki w górę) za końce liny wyciągu dolnego.", move: "Ugnij przedramiona w górę bez poruszania łokciami.", err: "Wysuwanie łokci do przodu w górnej fazie ruchu.", mus: "Mięsień ramienny, ramienno-promieniowy, biceps." },
    h14: { start: "Złap drążek nachwytem nieco szerzej niż barki, zepnij brzuch.", move: "Podciągnij klatkę w stronę drążka ściągając łopatki w dół.", err: "Machanie nogami i niepełny wyprost rąk na dole.", mus: "Najszerszy grzbietu, biceps, core." },
    h15: { start: "Pochyl tułów do kąta 45 stopni, plecy idealnie proste, kolana lekko ugięte.", move: "Przyciągnij oba hantle w stronę bioder zatrzymując ruch na 1s.", err: "Zaokrąglanie odcinka lędźwiowego pleców.", mus: "Mięśnie grzbietu, tył barku." },
    h16: { start: "Hantle po bokach ud, łopatki opuszczone, brzuch napięty.", move: "Unieś hantle na boki do linii barków, opuszczaj przez 2 sekundy.", err: "Bujanie tułowiem dla nadania pędu.", mus: "Boczny i tylny akton barków." },
    h17: { start: "Leżenie na plecach na macie, kolana ugięte, stopy płasko na podłodze.", move: "Wyciśnij hantle pionowo nad klatkę, opuść aż tricepsy dotkną maty.", err: "Odbijanie łokci od podłogi.", mus: "Klatka piersiowa, triceps." },
    h18: { start: "Leżenie na plecach, ramiona ustawione pionowo w górę chwytem neutralnym.", move: "Ugnij łokcie opuszczając hantle po bokach głowy i wyprostuj.", err: "Rozchodzenie się łokci szeroko na boki.", mus: "Triceps (głowa długa)." },
    b1: { start: "Pozycja odwróconej litery V (biodra wysoko w górze), dłonie na szerokość barków.", move: "Zegnij łokcie opuszczając głowę przed linię dłoni i wypchnij się w górę.", err: "Opuszczanie bioder w dół jak przy zwykłej pompce.", mus: "Barki (przedni i środkowy akton), triceps." },
    b2: { start: "Chwyt za krawędź stabilnego stołu lub niskiego drążka, pięty na ziemi.", move: "Przyciągnij klatkę piersiową do krawędzi spinając mocno łopatki.", err: "Zginanie ciała w biodrach zamiast utrzymania prostej linii.", mus: "Plecy, tył barku, biceps." },
    b3: { start: "Dłonie ustawione o 15 cm szerzej niż barki na stronę, ciało sztywne.", move: "Zejdź klatką nisko nad podłogę, zatrzymaj na 2s i wypchnij.", err: "Opadanie brzucha w dół.", mus: "Klatka piersiowa." },
    b4: { start: "Bardzo szeroki rozkrok, palce stóp skierowane lekko na zewnątrz.", move: "Ugnij jedną nogę schodząc biodrem w dół, druga noga wyprostowana.", err: "Odrywanie pięty nogi ugiętej od podłoża.", mus: "Czworogłowe uda, przywodziciele, pośladki." },
    b5: { start: "Leżenie przodem na macie, ręce wyciągnięte przed siebie.", move: "Unieś jednocześnie klatkę piersiową i nogi na kilka centymetrów.", err: "Gwałtowne szarpanie głową w tył.", mus: "Prostowniki grzbietu, pośladki." }
  };

  Object.assign(TECH_DB, EXTRA_TECH);

  // Rozszerz generator planów dla 3 trybów: Siłownia, Dom+Sprzęt, Dom bez sprzętu
  const origBuildPlan = window.buildPlan;
  window.buildPlan = function () {
    if (d.mj === "gym" && d.goal === "strength" && d.days === 3) {
      return [
        { n: "Dzień 1: GÓRA A (Szerokość V + Klatka)", e: [EX_DB.gym_v_shape[0], EX_DB.gym_v_shape[3], EX_DB.gym_v_shape[1], EX_DB.gym_v_shape[2], EX_DB.gym_v_shape[4]] },
        { n: "Dzień 2: DÓŁ + CORE (Fundament)", e: EX_DB.gym_lower_a },
        { n: "Dzień 3: GÓRA B (Barki 3D + Plecy + Triceps)", e: [EX_DB.gym_upper_b[3], EX_DB.gym_upper_b[2], EX_DB.gym_upper_b[1], EX_DB.gym_upper_a[4], EX_DB.gym_upper_b[0]] }
      ];
    }
    if (d.mj === "home" && d.days === 3) {
      return [
        { n: "Dzień 1: DOM + SPRZĘT • GÓRA A", e: EX_DB.home_equipment },
        { n: "Dzień 2: DOM + SPRZĘT • DÓŁ I POŚLADKI", e: EX_DB.home_glutes },
        { n: "Dzień 3: DOM + SPRZĘT • GÓRA B I CORE", e: [EX_DB.home_upper[0], EX_DB.home_upper[1], EX_DB.home_upper[2], EX_DB.home_upper[3], EX_DB.home_glutes[4]] }
      ];
    }
    if (d.mj === "body" && d.days === 3) {
      return [
        { n: "Dzień 1: BEZ SPRZĘTU • GÓRA I BARKI", e: EX_DB.home_bodyweight.slice(0, 3).concat([EX_DB.home_full[2], EX_DB.home_full[3]]) },
        { n: "Dzień 2: BEZ SPRZĘTU • NOGI I POŚLADKI", e: [EX_DB.home_full[0], EX_DB.home_bodyweight[3], EX_DB.home_glutes[0], EX_DB.home_glutes[3], EX_DB.home_bodyweight[4]] },
        { n: "Dzień 3: BEZ SPRZĘTU • FULL BODY", e: EX_DB.home_full }
      ];
    }
    return typeof origBuildPlan === "function" ? origBuildPlan() : [];
  };
})();
