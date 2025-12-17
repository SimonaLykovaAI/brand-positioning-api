# Brand Positioning Assistant  
### AI Integration Project (Backend + RAG + Automation)

Šis projektas – pilnai veikiantis AI integracijos sprendimas, kuris iš vartotojo užpildyto brand pozicionavimo briefo automatiškai sugeneruoja struktūruotą pozicionavimo dokumentą, suformuoja PDF „lead magnetą“ ir išsiunčia jį vartotojui el. paštu.

Projektas demonstruoja *realų AI taikymą verslo aplinkoje*, apimant visą duomenų srautą – nuo vartotojo įvesties iki galutinio rezultato.

---

## Projekto tikslas

Sukurti sistemą, kuri:

- padeda smulkiems ir vidutiniams paslaugų verslams aiškiai suformuoti brand pozicionavimą;
- automatizuoja ekspertiškai atrodančio „lead magnet“ generavimą;
- parodo, kaip AI integracija gali kurti *realią verslo vertę*, o ne būti eksperimentu.

---

## Pagrindinė idėja

*Vartotojas:*
1. Naršyklėje užpildo brand pozicionavimo briefą;
2. Pateikia kontaktinius duomenis (vardą, el. paštą).

*Sistema:*
1. Apdoroja duomenis backend’e (Node.js + Express);
2. Naudoja AI su RAG (ekspertine žinių baze);
3. Sugeneruoja struktūruotą pozicionavimo santrauką (JSON);
4. Per n8n workflow:
   - sugeneruoja PDF dokumentą;
   - išsiunčia personalizuotą el. laišką su PDF priedu;
   - (nebūtina) išsaugo kontaktus Google Sheets.

---

## Funkcionalumas

### Įgyvendinta
- UI naršyklėje (HTML / CSS / JavaScript)
- Brand pozicionavimo briefo forma
- AI generuojamas struktūruotas pozicionavimo dokumentas (JSON)
- RAG (Retrieval-Augmented Generation) su ekspertine žinių baze
- PDF lead magneto generavimas
- Automatinis el. laiškas su prisegtu PDF (per n8n)

### Papildoma (optional)
- Voice-to-voice funkcionalumas (balso įrašymas → transkribacija → AI atsakymas)
- Google Sheets integracija (kontaktų ir užklausų log’inimas)

---

## Technologijų stack’as

### Frontend
- HTML
- CSS
- JavaScript  
(public/ katalogas)

### Backend
- Node.js
- Express

### AI
- OpenAI API (chat completions, embeddings)
- Struktūruotas atsakymo formatas (JSON)

### RAG
- Pinecone Vector Database
- Ekspertinių dokumentų bazė (Markdown failai)

### Automatizacija
- n8n (webhook’ai, PDF generavimas, el. pašto siuntimas)

---

## Projekto struktūra

BRAND-POSITIONING-API/

public/
- Frontend (UI, brand pozicionavimo forma)

src/
- Backend logika

src/prompts/
- AI promptų struktūra ir logika

src/routes/
- API maršrutai
- positioningRoutes.js – pagrindinis pozicionavimo endpointas
- submitRoutes.js – briefo pateikimas
- ragAsk.js – RAG pagrįstos AI užklausos

src/routes/rag/
- Ekspertinių žinių bazė (RAG kontekstas)
- 01_brand_essence.md
- 02_target_audience.md
- 03_value_proposition.md
- 04_brand_tone_communication.md
- 05_expert_recommendations.md

src/services/
- AI ir RAG pagalbinės funkcijos

n8n/
- n8n-workflow_brand_positioning_leadmagnet.json  
  (PDF generavimas, el. laiškų siuntimas, automatizacijos)

server.js
- Express serverio paleidimas

package.json
- Projekto priklausomybės ir skriptai

.env.example
- Aplinkos kintamųjų pavyzdys

.gitignore
- Failai, neįtraukiami į Git repozitoriją

README.md
- Projekto dokumentacija

---

## RAG veikimo logika (supaprastintai)

1. Ekspertiniai dokumentai konvertuojami į embedding’us;
2. Jie saugomi Pinecone vektorinėje duomenų bazėje;
3. Vartotojo užklausa paverčiama embedding’u;
4. Iš Pinecone gaunamas aktualiausias kontekstas;
5. AI atsakymas generuojamas apjungiant:
   - vartotojo duomenis;
   - RAG kontekstą;
   - ekspertiškai suformuotą promptą.

---

## n8n workflow vaidmuo

n8n naudojamas kaip automatizacijos orkestratorius:

- gauna AI sugeneruotą struktūruotą JSON;
- suformuoja PDF lead magnetą;
- išsiunčia personalizuotą el. laišką vartotojui;
- (nebūtina) įrašo kontaktus į Google Sheets.

Workflow eksportuotas ir pateiktas šiame repozitorijoje kaip JSON failas:
/n8n/n8n-workflow_brand_positioning_leadmagnet.json

---

## Projekto paleidimas lokaliai

### Backend

1. Įsidiegti priklausomybes:
```bash
npm install

2. Susikurti .env pagal .env.example


3. Paleisti serverį:



npm start

Serveris pasiekiamas per:

http://localhost:3000


---

Pastabos vertinimui

Projektas orientuotas į AI integracijos architektūrą, o ne UI dizaino tobulumą;

Demonstruojamas pilnas duomenų srautas nuo vartotojo įvesties iki galutinio rezultato;

RAG naudojamas kaip patikimas ekspertinis žinių šaltinis;

Sistema sukurta taip, kad būtų realistiškai pritaikoma verslo aplinkoje.

## n8n Workflow

n8n automatizacijos workflow pateiktas atskirai /n8n kataloge kaip .json failas.
Jis apima PDF generavimą ir el. laiško siuntimą.