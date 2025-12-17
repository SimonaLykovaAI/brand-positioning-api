// src/services/positioningService.js

import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

// OpenAI klientas
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ========================================
// PAGRINDINIS POZICIONAVIMO GENERAVIMAS
// ========================================
export async function generatePositioning(brief) {
  // Trumpa briefo santrauka modelio kontekstui
  const briefDescription = `
KONTAKTINĖ INFORMACIJA
Vardas: ${brief.client_name || "Nenurodyta"}
El. paštas: ${brief.client_email || "Nenurodyta"}

BRANDO ESMĖ IR VERTĖ
Trumpas veiklos aprašymas: ${brief.business_story || ""}
Pagrindinis pokytis klientui: ${brief.business_result || ""}
Kaip tavo paslaugos keičia kliento gyvenimą: ${brief.client_impact || ""}
Ankstesnė komunikacija (kas veikė / neveikė): ${brief.past_communication || ""}
Pagrindiniai brando principai: ${brief.brand_principles || ""}

AUDITORIJA
Tipinis klientas: ${brief.current_clients || ""}
Pagrindinis klientų segmentas: ${brief.client_segment || ""}
Klientų poreikiai / emocijos: ${brief.client_emotions || ""}
Barjerai ir abejonės prieš pirkimą: ${brief.client_barriers || ""}
Kaip klientai apibūdina bendradarbiavimą: ${brief.client_feedback || ""}

RINKA IR KONKURENTAI
Su kuo klientai lygina: ${brief.perceived_competitors || ""}
Tiesioginiai konkurentai, renkami vietoj tavęs: ${brief.direct_competitors || ""}
Išskirtinumas (diferenciacija): ${brief.differentiation || ""}
Norima reputacija po 1–2 metų: ${brief.future_reputation || ""}

BRAND ASMENYBĖ
Pasirinkti brando bruožai: ${(brief.brand_traits || []).join(", ")}
Jei brandas būtų žmogus, koks jis būtų: ${brief.brand_persona || ""}

PASLAUGŲ ARCHITEKTŪRA
Kaip teikiamos paslaugos / parduodami produktai: ${brief.service_delivery || ""}
Kainodaros lygis: ${brief.pricing_level || ""}
Pasiūlymų / paketų struktūra: ${brief.service_packages || ""}

VIZIJA IR KOMUNIKACIJA
Veiklos ambicijos 1–3 metams: ${brief.business_ambitions || ""}
Kas labiausiai neramina komunikacijoje: ${brief.communication_concerns || ""}
Kokią transformaciją nori sukurti klientui (2–3 metai): ${brief.client_transformation || ""}
Kokiuose kanaluose nori stiprinti pozicionavimą: ${brief.communication_channels || ""}

PAPILDOMA INFORMACIJA BALSU
Transkribuotas balsinis atsakymas: ${brief.voice_transcript || ""}

KLIENTO PAGEIDAVIMAI DĖL REZULTATO
Pageidaujamas pateikimo formatas: ${brief.delivery_format || ""}
Sutikimas naudoti atsakymus analizei: ${brief.consent ? "Taip" : "Ne"}
  `.trim();

  const prompt = `
Tu esi vyresnysis brand pozicionavimo strategas, dirbantis su paslaugų verslais (nuo vieno žmogaus veiklų iki smulkių ir vidutinių įmonių).

Gausi briefo atsakymus lietuvių kalba.

Tavo užduotis – pagal šią informaciją sukurti aiškią, profesionalią ir šiltą brand pozicionavimo santrauką lietuviškai.

BRIEFAS:
${briefDescription}

SVARBU:
- Rašyk TIK LIETUVIŲ KALBA.
- Tonas: profesionalus, žmogiškas, šiltas, be sausų šablonų.
- Venk klišių („unikalus ir personalizuotas sprendimas kiekvienam klientui“ ir pan.).
- Nesikartok – nekartok tų pačių sakinių kitose sekcijose.
- Nepasakok dalykų, kurių nėra briefe: NAUDOK tik tai, ką klientas parašė, o kai ko trūksta – aprašyk bendresniais, bet konkrečiais terminais.
- Šnekėk su skaitytoju daugiskaita („jūs“, „jūsų“).

Grąžink TIK validų JSON objektą su tokia struktūra:

{
  "positioningSentence": "Vienas aiškus, konkretus pozicionavimo sakinys lietuviškai, atspindintis kam kuriate vertę, kokį pokytį atnešate ir kuo išsiskiriate rinkoje.",
  "targetAudienceSummary": "Tikslinės auditorijos aprašymas: kas jie, ko siekia, ko bijo, kas jiems svarbu. Be bendrinių frazių, su 2–3 aiškiais aspektais.",
  "messagePillars": [
    "Žinutė 1 – pirma pagrindinė komunikacijos atrama, susieta su verte ir rezultatu klientui.",
    "Žinutė 2 – antra atrama, susieta su procesu, patirtimi ar darbo principu.",
    "Žinutė 3 – trečia atrama, susieta su emocine nauda, santykiu ar išskirtinumu."
  ],
  "toneOfVoice": "Detalus aprašymas, kaip brandas turi skambėti komunikacijoje: koks tonas, žodynas, tempas, kokių frazių verta vengti ir kokias galima kartoti.",
  "bioVariants": [
    "Trumpas bio variantas socialiniams tinklams (1–2 sakiniai, šiltas, labiau emocinis).",
    "Profesionalus bio variantas LinkedIn ar pristatymams (2–3 sakiniai, aiškiai įvardinant specializaciją ir vertę).",
    "Kūrybiškesnis, lyriškas bio variantas kūrybiniams kontekstams, pranešėjų aprašymams ar svetainei."
  ]
}

Bio variantai turi būti skirtingi, o ne tas pats sakinys su smulkiu pakeitimu.
Žinutės atramos turi būti aiškiai atskirtos (3 arba 4 skirtingos mintys, ne tas pats perrašytas tekstas.
`;

  const response = await client.chat.completions.create({
    model: process.env.MODEL_NAME || "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          "Tu esi brand pozicionavimo ekspertas, rašantis šiltu, profesionaliu tonu lietuvių kalba. Visada grąžink TIK validų JSON objektą.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const rawText = response.choices[0]?.message?.content ?? "";

  try {
    const data = JSON.parse(rawText);
    return data;
  } catch (err) {
    console.error("Failed to parse JSON from generatePositioning:", err);
    console.error("Raw model output:", rawText);
    throw new Error("Model did not return valid JSON");
  }
}

// ========================================
// PAPILDOMAS KLAUSIMAS (FOLLOW-UP)
// ========================================
export async function answerFollowup(
  question,
  brief,
  positioning,
  context = ""
) {
  const followupPrompt = `
Tu esi vyresnysis brand strategas.

Žemiau – kliento briefas, jau sugeneruotas pozicionavimas ir papildomas kontekstas.

BRIEFAS:
${JSON.stringify(brief, null, 2)}

SUGENERUOTAS POZICIONAVIMAS:
${JSON.stringify(positioning, null, 2)}

PAPILDOMAS KONTEKSTAS:
${context}

KLIENTO KLAUSIMAS:
${question}

Atsakyk lietuviškai. Duok aiškų, praktišką, įžvalgų pilną atsakymą.
Remkis esamu pozicionavimu ir NEKURK naujo – tik paaiškink, patikslink, pasiūlyk konkrečius žingsnius (pvz. kokias žinutes naudoti, kokius kanalus pasirinkti, kaip adaptuoti toną).
`;

  const response = await client.chat.completions.create({
    model: process.env.MODEL_NAME || "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          "Tu esi brand pozicionavimo ekspertas. Atsakyk aiškiai, praktiškai ir šiltai, visada lietuvių kalba.",
      },
      {
        role: "user",
        content: followupPrompt,
      },
    ],
    temperature: 0.7,
  });

  const answerText = response.choices[0]?.message?.content?.trim() ?? "";
  return answerText;
}