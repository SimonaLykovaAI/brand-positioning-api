# Copilot Instructions – AI Brand Positioning Assistant

## Tikslas
Sukurti web programėlę, kuri:
- Leidžia vartotojui pateikti brand pozicionavimo brief'ą tekstu ar balsu.
- Nusiunčia brief'ą į Express API.
- Sugeneruoja brand pozicionavimo dokumentą (pozicionavimo sakinys, auditorija, žinučių stulpai, tone of voice, bio variantai).
- Leidžia užduoti papildomus klausimus apie pozicionavimą.
- Naudoja gražią, modernią UI.
- Yra paruošta integracijai su RAG (per n8n).

## Projekto Struktūra
project/
 ├─ package.json
 ├─ .env
 ├─ COPILOT_INSTRUCTIONS.md
 ├─ src/
 │   ├─ server.js
 │   ├─ routes/
 │   │   └─ api.js
 │   ├─ services/
 │   │   └─ openaiService.js
 │   └─ prompts/
 │       └─ positioningPrompt.js
 └─ public/
     ├─ index.html
     ├─ style.css
     └─ app.js

## Backend Reikalavimai
### Endpoint: POST /api/generate-positioning
Input:
{
  "brief": {
    "businessName": "",
    "industry": "",
    "targetAudience": "",
    "problem": "",
    "benefit": "",
    "uniqueness": "",
    "tone": ""
  },
  "context": ""
}

Output:
{
  "positioningSentence": "",
  "targetAudienceSummary": "",
  "messagePillars": [],
  "toneOfVoice": "",
  "bioVariants": []
}

### Endpoint: POST /api/ask
Input:
{
  "question": "",
  "brief": {},
  "positioning": {}
}

Output:
{
  "answer": ""
}

### Endpoint: POST /api/transcribe (opcionalu)
Priima audio blob → grąžina tekstą.

## Prompt Generatorius
Failas positioningPrompt.js turi sugeneruoti sisteminį promptą iš brief + context ir prašyti struktūruoto output.

## Front-End Reikalavimai
### index.html turi turėti:
- Kairėje: brief forma (visi laukai + mygtukas "Generuoti pozicionavimą").
- Dešinėje: rezultato blokas.
- Papildomas klausimas (textarea + mygtukas "Klausti").
- Balso įrašymo mygtukas (opcionaliai).

### Dizaino gairės
Naudoti spalvas:
--bg: #F9F5F1
--card-bg: #FFFFFF
--card-border: #E2D6C8
--text-main: #333333
--text-muted: #6B6B6B
--accent: #315D63
--accent-soft: #E7A28A

UI turi būti dviejų stulpelių layout (CSS Grid), šiuolaikiškas, su apvaliais kampais ir šešėliais.

## Front-End Logika (app.js)
- Surinkti formos duomenis → siųsti fetch į /api/generate-positioning.
- Gautą rezultatą generuoti į rezultatų bloką.
- Papildomo klausimo forma → fetch į /api/ask → parodyti atsakymą.
- MediaRecorder naudojamas balso įrašymui ir siuntimui į /api/transcribe (jei naudojama).

## RAG Integracija
Backend endpoint'ai privalo priimti "context" string.
n8n vėliau paduos RAG paieškos rezultatą į context.

## Kodavimo Taisyklės
- Naudoti ESM importus.
- Naudoti async/await.
- Aiškūs failų pavadinimai.
- Express turi aptarnauti static failus iš public/.

## Minimalus MVP
1. Brief forma → /api/generate-positioning → rodomas rezultatas.
2. /api/ask veikia.
3. UI tvarkinga ir šiuolaikiška.
