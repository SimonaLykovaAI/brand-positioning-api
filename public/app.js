/* public/app.js
   Saugus front-end skriptas be sintaksės klaidų.
   Funkcijos:
   - Step navigation scroll (button data-target)
   - Greito klausimo widget’as (simuliuotas eksperto ats.)
   - Brief formos siuntimas į /api/generate-positioning
   - Follow-up siuntimas į /api/followup-positioning (jei toks blokas egzistuoja)
*/

(() => {
  // --- Bendra būsena ---
  let currentBrief = null;
  let currentPositioning = null;

  // --- Step navigation (viršuje) ---
  document.addEventListener("DOMContentLoaded", () => {
    const stepLinks = document.querySelectorAll(".step-link[data-target]");
    stepLinks.forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-target");
        const el = id ? document.getElementById(id) : null;
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });

        stepLinks.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });
  });

  // --- Greitas klausimas (dešinėje) ---
  const quickQuestionBtn = document.getElementById("quickQuestionButton");
  const quickQuestionInput = document.getElementById("quickQuestionInput");
  const quickQuestionAnswer = document.getElementById("quickQuestionAnswer");

  if (quickQuestionBtn && quickQuestionInput && quickQuestionAnswer) {
    quickQuestionBtn.addEventListener("click", async () => {
      const question = (quickQuestionInput.value || "").trim();
      if (!question) {
        alert("Prašome įvesti klausimą.");
        return;
      }

      quickQuestionBtn.disabled = true;
      const originalText = quickQuestionBtn.textContent;
      quickQuestionBtn.textContent = "Siunčiama…";

      try {
        // Jei ateityje turėsi backend endpointą – čia pakeisi į fetch(...)
        await new Promise((r) => setTimeout(r, 700));

        // Simuliuotas, bet „agentūrinis“ atsakymas (trumpas ir konkretus)
        let answer =
          `<p><strong>Eksperto atsakymas:</strong> ` +
          `suformuluok vieną aiškų pažadą (koks rezultatas) + vieną išskirtinumą (kodėl tu) + vieną konkrečią situaciją (kam tai aktualu). `;

        const q = question.toLowerCase();

        if (q.includes("komunikac") || q.includes("žinut")) {
          answer += `Pradėk nuo 3 žinučių stulpų ir kiekvienam parašyk po 5 „hook“ sakinius – taip turinys taps nuoseklus.`;
        } else if (q.includes("auditorij") || q.includes("segment")) {
          answer += `Pasirink 1 pirminį segmentą ir įvardink: skausmas → norimas pokytis → ką klientas daro po to.`;
        } else if (q.includes("konkurent") || q.includes("skiriuosi")) {
          answer += `Išsirink 2 kriterijus, kuriuos tau lengviausia laimėti (pvz. greitis, procesas, patirtis) ir paversk tai žinute.`;
        } else if (q.includes("kaina") || q.includes("kainodar")) {
          answer += `Kainą argumentuok procesu ir rezultatu: „ką gauni“ + „ką sutaupai“ + „ką eliminuoji“.`;
        } else {
          answer += `Jei nori, duok 1 pavyzdį (tavo paslauga + auditorija) – suformuluosiu 2–3 tikslesnes žinučių versijas.`;
        }
        answer += `</p>`;

        quickQuestionAnswer.innerHTML = `<h4>Eksperto atsakymas</h4>${answer}`;
        quickQuestionAnswer.style.display = "block";
      } catch (err) {
        console.error("Greito klausimo klaida:", err);
        quickQuestionAnswer.innerHTML =
          `<p style="color:#DC2626;">Nepavyko gauti atsakymo. Bandyk dar kartą.</p>`;
        quickQuestionAnswer.style.display = "block";
      } finally {
        quickQuestionBtn.disabled = false;
        quickQuestionBtn.textContent = originalText;
      }
    });

    quickQuestionInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        quickQuestionBtn.click();
      }
    });
  }

  // --- Brief formos siuntimas ---
  const briefForm = document.getElementById("positioningForm");
  if (briefForm) {
    briefForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const brandTraits = Array.from(
        document.querySelectorAll('input[name="brand_traits"]:checked')
      ).map((el) => el.value);

      const val = (id) => (document.getElementById(id)?.value || "").trim();

      const brief = {
        business_story: val("business_story"),
        business_result: val("business_result"),
        past_communication: val("past_communication"),
        client_impact: val("client_impact"),

        current_clients: val("current_clients"),
        client_segment: val("client_segment"),
        client_emotions: val("client_emotions"),
        client_barriers: val("client_barriers"),
        client_feedback: val("client_feedback"),

        perceived_competitors: val("perceived_competitors"),
        direct_competitors: val("direct_competitors"),
        differentiation: val("differentiation"),
        future_reputation: val("future_reputation"),

        brand_persona: val("brand_persona"),
        brand_principles: val("brand_principles"),
        brand_traits: brandTraits,

        service_delivery: val("service_delivery"),
        pricing_level: val("pricing_level"),
        service_packages: val("service_packages"),

        business_ambitions: val("business_ambitions"),
        communication_concerns: val("communication_concerns"),
        client_transformation: val("client_transformation"),
        communication_channels: val("communication_channels"),

        client_email: val("client_email"),
        client_name: val("client_name"),
        delivery_format: val("delivery_format"),
        consent: document.getElementById("consent")?.checked || false,
      };

      currentBrief = brief;

      const submitBtn = briefForm.querySelector(".btn-submit");
      const resultContainer = document.getElementById("result");
      if (!resultContainer) return;

      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Generuojama…";
        }

        const response = await fetch("/api/generate-positioning", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ brief }),
        });

        if (!response.ok) {
          throw new Error(`Serverio klaida: ${response.status}`);
        }

        const data = await response.json();
        currentPositioning = data;

        // ✅ rezultatą dedam į kortelę (tvarkingas blokas)
        const html = `
          <div class="positioning-block">
            <p class="positioning-intro">
              Žemiau – apibendrinta tavo brando pozicionavimo santrauka, paremta užpildytu briefu.
            </p>

            <h3>1. Pozicionavimo sakinys</h3>
            <p>${data.positioningSentence || "Pozicionavimo sakinys nesugeneruotas."}</p>

            <h3>2. Tikslinė auditorija</h3>
            <p>${data.targetAudienceSummary || ""}</p>

            <h3>3. Žinučių kryptys</h3>
            <ul>
              ${(data.messagePillars || []).map((p) => `<li>${p}</li>`).join("")}
            </ul>

            <h3>4. Balso tonas (profesionaliai)</h3>
            <p>${data.toneOfVoice || ""}</p>

            <h3>5. Bio variantai</h3>
            <ul>
              ${(data.bioVariants || []).map((p) => `<li>${p}</li>`).join("")}
            </ul>
          </div>
        `;

        resultContainer.innerHTML = html;
      } catch (error) {
        console.error("Klaida siunčiant briefą:", error);
        resultContainer.innerHTML =
          '<p style="color:#DC2626;">Nepavyko sugeneruoti pozicionavimo. Patikrink ryšį ir bandyk dar kartą.</p>';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Generuoti pozicionavimą";
        }
      }
    });
  }

  // --- Follow-up (jei yra atskira forma index’e) ---
  const followupForm = document.getElementById("followupForm");
  if (followupForm) {
    followupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const followupInput = document.getElementById("followupQuestion");
      const followupResult = document.getElementById("followupResult");
      const followupBtn = followupForm.querySelector("button[type='submit']");
      const q = (followupInput?.value || "").trim();

      if (!q) {
        alert("Įrašykite klausimą.");
        return;
      }
      if (!followupResult) return;

      try {
        if (followupBtn) {
          followupBtn.disabled = true;
          followupBtn.textContent = "Siunčiama…";
        }

        const response = await fetch("/api/followup-positioning", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            brief: currentBrief,
            positioning: currentPositioning,
            question: q,
          }),
        });

        if (!response.ok) {
          throw new Error(`Serverio klaida: ${response.status}`);
        }

        const data = await response.json();
        const html = data.html || data.answerHtml || `<p>${data.answer || ""}</p>`;
        followupResult.innerHTML = html;
      } catch (err) {
        console.error("Klaida siunčiant follow-up:", err);
        followupResult.innerHTML =
          '<p style="color:#DC2626;">Nepavyko gauti atsakymo. Bandyk vėliau.</p>';
      } finally {
        if (followupBtn) {
          followupBtn.disabled = false;
          followupBtn.textContent = "Klausti dar kartą";
        }
      }
    });
  }
})();