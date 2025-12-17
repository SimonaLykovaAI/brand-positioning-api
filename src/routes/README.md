# Brand Positioning Assistant (AI Integration)

Šis projektas – pilnai veikianti AI integracijos sistema, kuri iš vartotojo užpildyto brand pozicionavimo briefo automatiškai sugeneruoja struktūruotą pozicionavimo santrauką, suformuoja PDF lead magnetą ir išsiunčia jį el. paštu.

Projektas demonstruoja realų AI sprendimo pritaikymą verslo aplinkoje, apimant visą duomenų srautą nuo vartotojo įvesties iki galutinio rezultato.

---

## Pagrindinė idėja

Vartotojas:
- užpildo brand pozicionavimo briefą (UI naršyklėje);
- pateikia kontaktinius duomenis (vardą, el. paštą).

Sistema:
1. Apdoroja vartotojo duomenis backend’e;
2. Naudoja AI + RAG (ekspertinę žinių bazę);
3. Sugeneruoja struktūruotą pozicionavimo dokumentą (JSON);
4. Per n8n workflow:
   - sugeneruoja PDF lead magnetą;
   - išsiunčia personalizuotą el. laišką su PDF priedu;
   - (optional) išsaugo kontaktus Google Sheets.

---

## Funkcionalumas

- UI naršyklėje (HTML / CSS / JS)
- Brand pozicionavimo briefo forma
- AI generuojamas struktūruotas pozicionavimo dokumentas
- RAG (Pinecone) – ekspertinių žinių panaudojimas
- PDF lead magneto generavimas
- Automatinis el. laiškas su prisegtu PDF
- (Optional) Voice-to-voice funkcija (transkribacija + atsakymas balsu)
- (Optional) Kontaktų įrašymas į Google Sheets

---

## Tech Stack

- Frontend: HTML / CSS / JavaScript (public/)
- Backend: Node.js + Express
- AI: OpenAI API (chat + embeddings)
- Vector DB: Pinecone
- Automation: n8n
- Email: SMTP / Gmail per n8n
- (Optional) Google Sheets API

---

## Projekto struktūra

BRAND-POSITIONING-API

public/
- Frontend dalis (HTML, CSS, JavaScript)
- Vartotojo briefo forma ir UI

src/
- Backend logika

src/routes/
- API maršrutai
- positioningRoutes.js – pagrindinis pozicionavimo endpointas
- ragAsk.js – RAG pagrįstos užklausos
- submitRoutes.js – briefo pateikimas

src/routes/rag/
- Ekspertinių žinių dokumentai (RAG kontekstas)
- 01_brand_essence.md
- 02_target_audience.md
- 03_value_proposition.md
- 04_brand_tone_communication.md
- 05_expert_recommendations.md

src/prompts/
- AI promptų struktūra ir logika

src/services/
- Pagalbinės paslaugos (AI, RAG, utils)

server.js
- Express serverio paleidimas

package.json
- Projekto priklausomybės ir skriptai

.env.example
- Aplinkos kintamųjų pavyzdys

README.md
- Projekto dokumentacija

---

## RAG logika (supaprastintai)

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

n8n naudojamas kaip:
- automatizacijų orkestratorius;
- tarpinė grandis tarp backend ir galutinio vartotojo.

Per n8n:
- generuojamas PDF iš AI JSON;
- siunčiamas personalizuotas el. laiškas;
- (optional) įrašomi kontaktai į Google Sheets.

---

## Kaip paleisti projektą lokaliai

### Backend

1. Įsidiegti priklausomybes:
```bash
npm install

2. Susikurti .env pagal .env.example


3. Paleisti serverį:



npm start

Serveris pasiekiamas per:

http://localhost:3000

(ar kitą nurodytą portą)


---

Pastabos vertinimui

Projektas orientuotas ne į UI dizaino tobulumą, o į AI integracijos logiką;

Demonstracija apima pilną duomenų srautą nuo vartotojo įvesties iki galutinio rezultato;

RAG naudojamas kaip patikimas ekspertinis šaltinis;

Sistema sukurta taip, kad būtų realiai pritaikoma verslo aplinkoje.