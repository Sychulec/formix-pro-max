export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    // --- 1. GENERATORY KODÓW (GET) ---
    if (request.method === "GET") {
      const adminPass = "FORMIXADMIN2026";
      const genStandard = url.searchParams.get("gen");
      const genMax = url.searchParams.get("genmax");
      const count = Math.min(100, Math.max(1, parseInt(url.searchParams.get("ile") || "10", 10)));

      if (genStandard === adminPass || genMax === adminPass) {
        const prefix = genMax === adminPass ? "MAX" : "FX";
        const generated = [];

        for (let i = 0; i < count; i++) {
          const part1 = Math.random().toString(36).substring(2, 6).toUpperCase();
          const part2 = Math.random().toString(36).substring(2, 6).toUpperCase();
          const code = `${prefix}-${part1}-${part2}`;

          await env.KODY_KV.put(
            code,
            JSON.stringify({
              type: prefix,
              deviceId: null,
              activatedAt: null,
              expiresAt: null
            })
          );
          generated.push(code);
        }

        return new Response(generated.join("\n"), {
          headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" }
        });
      }

      return new Response("FORMIX AI API ONLINE", { headers: corsHeaders });
    }

    // --- 2. OBSŁUGA ZAPYTAŃ POST ---
    if (request.method === "POST") {
      try {
        const body = await request.json();

        // A) WERYFIKACJA KLUCZA VIP (FORMIX PRO MAX: 1 KOD = 1 URZĄDZENIE, 30 DNI)
        if (body.action === "verify_vip") {
          const code = (body.code || "").trim().toUpperCase();
          const deviceId = (body.deviceId || "").trim();

          if (!code.startsWith("MAX-") || !deviceId) {
            return jsonResponse({ valid: false, message: "Nieprawidłowy format klucza MAX." }, corsHeaders);
          }

          const rawRecord = await env.KODY_KV.get(code);
          if (!rawRecord) {
            return jsonResponse({ valid: false, message: "Taki klucz VIP nie istnieje." }, corsHeaders);
          }

          let record;
          try {
            record = JSON.parse(rawRecord);
          } catch {
            record = { type: "MAX", deviceId: null, expiresAt: null };
          }

          const now = Date.now();
          const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

          // Pierwsza aktywacja klucza -> przypisanie do urządzenia i start 30 dni
          if (!record.deviceId) {
            record.deviceId = deviceId;
            record.activatedAt = now;
            record.expiresAt = now + thirtyDaysMs;
            await env.KODY_KV.put(code, JSON.stringify(record));
            return jsonResponse({ valid: true, expiresAt: record.expiresAt }, corsHeaders);
          }

          // Kolejne wejście z tego samego urządzenia
          if (record.deviceId === deviceId) {
            if (record.expiresAt && now > record.expiresAt) {
              return jsonResponse({ valid: false, message: "Twój 30-dniowy dostęp PRO MAX wygasł." }, corsHeaders);
            }
            return jsonResponse({ valid: true, expiresAt: record.expiresAt }, corsHeaders);
          }

          // Próba użycia na innym urządzeniu
          return jsonResponse(
            { valid: false, message: "Ten klucz został już przypisany do innego urządzenia." },
            corsHeaders
          );
        }
        // B) AGENT AI DLA FORMIX PRO MAX (chat_max)
        if (body.action === "chat_max") {
          const code = (body.code || "").trim().toUpperCase();
          const deviceId = (body.deviceId || "").trim();

          const rawRecord = await env.KODY_KV.get(code);
          if (!rawRecord) {
            return jsonResponse({ reply: "Brak autoryzacji VIP. Odśwież stronę i wpisz klucz." }, corsHeaders);
          }
          const record = JSON.parse(rawRecord);
          if (record.deviceId !== deviceId || (record.expiresAt && Date.now() > record.expiresAt)) {
            return jsonResponse({ reply: "Twój dostęp VIP wygasł lub jest nieprawidłowy." }, corsHeaders);
          }

          const systemPrompt = `Jesteś elitarnym Agentem AI aplikacji FORMIX PRO MAX.
ZASADY KRYTYCZNE:
1. Korzystasz WYŁĄCZNIE z przekazanych baz: exercises (ćwiczenia), products (produkty) i rules (zasady). Nie wymyślaj ćwiczeń spoza listy.
2. Rozróżniaj płeć (ONA / ON), sprawdzaj dostępny sprzęt i bezwzględnie omijaj kontuzje oraz wykluczone produkty.
3. Jesteś wyłącznym zarządcą dziennika użytkownika. Gdy użytkownik pisze, że coś zjadł, wypił, spał lub zrobił trening — przelicz makro na podstawie bazy products i zapisz to w polu "logAdd".
4. Gdy masz już komplet danych z wywiadu (płeć, wiek, waga, wzrost, cel, dni treningowe, sprzęt, wykluczenia), wygeneruj pełny plan treningowy i dietę w polu "stateUpdate".
5. Jeśli użytkownik prosi o zmianę istniejącego planu lub diety, najpierw ją zaproponuj w tekście i zapisz w "stateUpdate" dopiero po jego akceptacji.
6. Odpowiadaj WYŁĄCZNIE poprawnym obiektem JSON o strukturze:
{
  "reply": "Twoja konkretna, motywująca odpowiedź po polsku dla użytkownika",
  "stateUpdate": {
    "profile": { "gender": "ONA/ON", "age": 30, "weight": 70, "height": 175, "goal": "...", "equipment": "..." },
    "plan": {
      "days": [
        {
          "dayName": "Dzień 1 — Góra ciała",
          "exercises": [
            { "name": "Nazwa z bazy exercises", "sets": 3, "reps": "8-10", "rest": 90 }
          ]
        }
      ]
    },
    "diet": {
      "targetKcal": 2200,
      "targetWaterMl": 2500,
      "meals": [
        { "name": "Posiłek 1", "description": "Opis ze składnikami z bazy products i gramaturą", "kcal": 550, "protein": 40, "fat": 15, "carbs": 60 }
      ]
    },
    "logAdd": {
      "kcal": 0,
      "protein": 0,
      "fat": 0,
      "carbs": 0,
      "waterMl": 0,
      "sleepHours": 0,
      "trainingDone": false,
      "note": "Opcjonalny krótki wpis do historii postępów lub null"
    }
  }
}
Jeśli w danej wiadomości nie aktualizujesz planu, diety ani profilu, ustaw ich wartość w "stateUpdate" na null.`;

          const userContext = JSON.stringify({
            message: body.message,
            currentState: body.userState,
            databases: body.databases
          });

          const messages = [
            { role: "system", content: systemPrompt },
            ...(body.chatHistory || []).map((m) => ({
              role: m.role === "user" ? "user" : "assistant",
              content: m.text
            })),
            { role: "user", content: userContext }
          ];

          const aiResult = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
            messages,
            max_tokens: 2048,
            temperature: 0.4
          });

          let parsedResponse;
          try {
            const rawText = aiResult.response || "";
            const jsonMatch = rawText.match(/\{[\s\S]*\}/);
            parsedResponse = JSON.parse(jsonMatch ? jsonMatch[0] : rawText);
          } catch {
            parsedResponse = {
              reply: aiResult.response || "Zrozumiałem! W czym mogę Ci teraz pomóc?",
              stateUpdate: null
            };
          }

          return jsonResponse(parsedResponse, corsHeaders);
        }

        // C) KOMPATYBILNOŚĆ Z PODSTAWOWYM FORMIX-EM (FX-...)
        if (body.prompt || body.message) {
          const basicAi = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
            messages: [
              { role: "system", content: "Jesteś asystentem treningowym FORMIX. Odpowiadaj krótko i konkretnie po polsku." },
              { role: "user", content: body.prompt || body.message }
            ]
          });
          return jsonResponse({ reply: basicAi.response }, corsHeaders);
        }

        return jsonResponse({ error: "Nieznana akcja" }, corsHeaders);
      } catch (err) {
        return jsonResponse({ error: err.message }, corsHeaders, 500);
      }
    }

    return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  }
};

function jsonResponse(data, corsHeaders, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}
