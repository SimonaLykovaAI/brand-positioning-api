console.log("🔥 app.js iš public/scripts užsikrovė");
/* public/app.js
   Saugus front-end skriptas be sintaksės klaidų.
   Funkcijos:
   - Greito klausimo widget’as (simuliuotas eksperto ats.)
   - Brief formos siuntimas į /api/generate-positioning
   - Follow-up siuntimas į /api/followup-positioning
   - Voice-to-Voice eksperto konsultacijai (Web Speech API)
*/

(() => {
  // --- Bendra būsena ---
  let currentBrief = null;
  let currentPositioning = null;
  // --- Balso atkūrimo jungiklis ---
  let voiceEnabled = true;

  // --- TTS: perskaito atsakymą lietuviškai ---
  function speakLt(text) {
    try {
      if (!voiceEnabled) return;
      const t = (text || "").trim();
      if (!t) return;
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(t);
      utterance.lang = "lt-LT";
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (_) {
      // tyliai ignoruojam TTS klaidas
    }
  }

  // --- Pagalbinė: sugeneruoja "eksperto atsakymą" (viena logika ir tekstui, ir voice) ---
  const buildExpertAnswerHtml = (questionRaw) => {
    const question = (questionRaw || "").trim();
    const q = question.toLowerCase();

    // ✅ Labiau "marketingo eksperto" stilius (ne bet koks tekstas)
    let answer =
      `<p><strong>Eksperto atsakymas:</strong> pozicionavimas – tai trumpas, aiškus atsakymas į 3 klausimus: ` +
      `<em>kam</em> padedi, <em>ką</em> pakeiti (rezultatas) ir <em>kodėl tu</em> (išskirtinumas). `;

    if (q.includes("kas yra pozicionavimas") || q.includes("pozicionavim")) {
      answer += `Jei nori greitai pasitikrinti, ar pozicionavimas „laiko“ – suformuluok 1 sakinį ir paklausk: ar klientui aišku <em>ką gaus</em> ir <em>kodėl iš manęs</em>?`;
    } else if (q.includes("komunikac")) {
      answer += `Komunikacijoje viską rišk prie 1 pagrindinės žinutės: problema → pažadas → įrodymas (pavyzdys / faktas / procesas).`;
    } else if (q.includes("auditorij") || q.includes("segment")) {
      answer += `Siaurink segmentą pagal „situaciją“, ne demografiją: <em>kas vyksta jų gyvenime dabar</em> ir kokio pokyčio jie ieško.`;
    } else if (q.includes("konkurent")) {
      answer += `Išskirtinumą rinkoje kurk ne „esam geresni“, o „mes darom kitaip“: 1 metodas + 1 procesas + 1 aiški nauda.`;
    } else if (q.includes("kaina") || q.includes("kainodar")) {
      answer += `Kainodarai padeda „paketavimo“ logika: aiškūs lygiai (Start / Growth / Premium) ir kiekviename – konkretus rezultatas, ne valandos.`;
    } else {
      answer += `Duok 1 pavyzdį (tavo paslauga + auditorija) ir suformuluosiu 2–3 tikslesnes žinutės versijas.`;
    }

    answer += `</p>`;
    return `<h4>Eksperto atsakymas</h4>${answer}`;
  };

  // --- Greitas klausimas (tekstu) ---
  // 🧠 KLAUSTI mygtukas (greita konsultacija)
  let quickQuestionBtn = document.getElementById("quickQuestionButton");
  const quickQuestionInput = document.getElementById("quickQuestionInput");

  console.log("🔎 radau quickQuestionButton:", quickQuestionBtn);
  console.log("🔎 radau quickQuestionInput:", quickQuestionInput);

  // 🔥 NUIMAM senus event listenerius (jei jau buvo pridėta anksčiau)
  if (quickQuestionBtn) {
    const newBtn = quickQuestionBtn.cloneNode(true);
    quickQuestionBtn.parentNode.replaceChild(newBtn, quickQuestionBtn);
    quickQuestionBtn = newBtn;
  }

  if (quickQuestionBtn) {
    quickQuestionBtn.addEventListener("click", async () => {
      console.log("🟢 KLAUSTI mygtukas PASPAUSTAS");

      const question = quickQuestionInput?.value?.trim();
      if (!question) {
        alert("Įrašyk klausimą");
        return;
      }

      // ✅ Ensure answer container exists - create if missing
      let quickQuestionAnswer = document.getElementById("quickQuestionAnswer");
      if (!quickQuestionAnswer) {
        quickQuestionAnswer = document.createElement("div");
        quickQuestionAnswer.id = "quickQuestionAnswer";
        quickQuestionAnswer.style.cssText = "margin-top: 20px; padding: 15px; background-color: #f9fafb; border-radius: 8px; border: 1px solid #e5e7eb;";
        
        // Insert after button's parent or button itself
        if (quickQuestionBtn.parentElement) {
          quickQuestionBtn.parentElement.insertAdjacentElement("afterend", quickQuestionAnswer);
        } else {
          quickQuestionBtn.insertAdjacentElement("afterend", quickQuestionAnswer);
        }
        console.log("✅ Sukūriau #quickQuestionAnswer elementą");
      }

      // ✅ Get context from current state or fallback
      const positioning = currentPositioning || window.lastPositioning || window.generatedPositioning || "";
      const brief = currentBrief || window.lastBrief || window.generatedBrief || "";

      try {
        quickQuestionBtn.disabled = true;
        quickQuestionBtn.textContent = "Siunčiu...";

        // Show loading state
        quickQuestionAnswer.innerHTML = `<p style="color: #6B7280;">⏳ Generuojamas eksperto atsakymas...</p>`;
        quickQuestionAnswer.style.display = "block";

        // ✅ Build payload for /api/rag/expert
        const payload = {
          question: question,
          brief: brief,
          positioning: positioning
        };

        console.log("📤 Siunčiu į /api/rag/expert:", payload);

        // ✅ Send to backend RAG endpoint
        const res = await fetch("/api/rag/expert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`Serverio klaida (${res.status}): ${errorText || res.statusText}`);
        }

        const data = await res.json();
        console.log("✅ RAG atsakymas:", data);

        // Display expertCommentary
        const commentary = data.expertCommentary || "Atsakymas negautas.";
        quickQuestionAnswer.innerHTML = `
          <div style="line-height: 1.6;">
            <strong style="color: #111827;">Eksperto atsakymas:</strong>
            <div style="margin-top: 10px; white-space: pre-wrap;">${commentary}</div>
          </div>
        `;
        quickQuestionAnswer.style.display = "block";

      } catch (err) {
        console.error("❌ Klaida siunčiant į /api/rag/expert:", err);
        
        // Always get fresh reference to answer container
        const answerContainer = document.getElementById("quickQuestionAnswer");
        if (answerContainer) {
          answerContainer.innerHTML = `
            <p style="color:#DC2626; font-weight: 600;">❌ Klaida</p>
            <p style="color:#DC2626;">${err.message}</p>
            <p style="color:#6B7280; font-size: 0.875rem; margin-top: 8px;">Patikrink, ar serveris veikia ir bandyk dar kartą.</p>
          `;
          answerContainer.style.display = "block";
        }
      } finally {
        quickQuestionBtn.disabled = false;
        quickQuestionBtn.textContent = "KLAUSTI";
      }
    });

    // Enter key support
    if (quickQuestionInput) {
      quickQuestionInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          quickQuestionBtn.click();
        }
      });
    }
  }

  // --- Brief formos siuntimas ---
  const briefForm = document.getElementById("positioningForm");
  if (briefForm) {
    const submitBtn = briefForm.querySelector(".btn-submit");
    const consentRequired = document.getElementById("consent_required");

    const toggleSubmitAvailability = () => {
      if (!submitBtn || !consentRequired) return;
      if (consentRequired.checked) {
        submitBtn.removeAttribute("disabled");
      } else {
        submitBtn.setAttribute("disabled", "disabled");
      }
    };

    if (consentRequired) {
      consentRequired.addEventListener("change", toggleSubmitAvailability);
      toggleSubmitAvailability();
    }

    briefForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      // Guard: required consent must be checked
      if (consentRequired && !consentRequired.checked) {
        toggleSubmitAvailability();
        return;
      }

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

        voice_transcript: val("voice_transcript"),
        client_email: val("client_email"),
        client_name: val("client_name"),
        delivery_format: val("delivery_format"),
        consent: document.getElementById("consent_required")?.checked || false,
        marketing_consent: document.getElementById("consent_marketing")?.checked || false,
      };

      currentBrief = brief;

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

        if (!response.ok) throw new Error(`Serverio klaida: ${response.status}`);

        const data = await response.json();
        currentPositioning = data;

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

            <h3>4. Balso tonas</h3>
            <p>${data.toneOfVoice || ""}</p>

            <h3>5. Bio variantai</h3>
            <ul>
              ${(data.bioVariants || []).map((p) => `<li>${p}</li>`).join("")}
            </ul>
          </div>
        `;
        resultContainer.innerHTML = html;

        // Send submission data to /submit endpoint
        try {
          const submitResponse = await fetch("/api/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: brief.client_name,
              email: brief.client_email,
              format: brief.delivery_format,
              brief: brief,
              positioningResult: data
            }),
          });

          if (!submitResponse.ok) {
            console.warn("Failed to submit data:", submitResponse.status);
          }
        } catch (submitError) {
          console.error("Error submitting data:", submitError);
        }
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

  // --- Follow-up (jei yra atskira forma) ---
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

        if (!response.ok) throw new Error(`Serverio klaida: ${response.status}`);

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

  // =========================
  // ✅ Voice-to-Voice (EKSPERTO KONSULTACIJAI)
  // =========================
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  const startBtn = document.getElementById("startRecording");
  const stopBtn = document.getElementById("stopRecording");
  const transcriptArea = document.getElementById("voice_transcript");
  const sendVoiceBtn = document.getElementById("sendVoiceQuestion");
  const voiceAnswer = document.getElementById("voiceAnswer");

  let recognition = null;

  if (SpeechRecognition && startBtn && stopBtn && transcriptArea) {
    recognition = new SpeechRecognition();
    recognition.lang = "lt-LT";
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.addEventListener("result", (e) => {
      const text = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join(" ");
      transcriptArea.value = (transcriptArea.value + " " + text).trim();
    });

    recognition.addEventListener("end", () => {
      startBtn.style.display = "";
      stopBtn.style.display = "none";
    });

    startBtn.addEventListener("click", () => {
      try {
        recognition.start();
        startBtn.style.display = "none";
        stopBtn.style.display = "";
      } catch (err) {
        console.error("Nepavyko pradėti atpažinimo:", err);
      }
    });

    stopBtn.addEventListener("click", () => {
      try {
        recognition.stop();
      } catch (err) {
        console.error("Nepavyko sustabdyti atpažinimo:", err);
      } finally {
        startBtn.style.display = "";
        stopBtn.style.display = "none";
      }
    });
  } else {
    // jei naršyklė nepalaiko – tiesiog paliekam mygtukus neveiksnius
    if (startBtn) startBtn.disabled = true;
    if (stopBtn) stopBtn.disabled = true;
  }

  // Siųsti balso klausimą → sugeneruoja atsakymą tame pačiame bloke
  if (sendVoiceBtn && transcriptArea && voiceAnswer) {
    sendVoiceBtn.addEventListener("click", async () => {
      const question = (transcriptArea.value || "").trim();
      if (!question) {
        alert("Pirma įrašyk balsu (arba įrašyk tekstą) – tada siųsk.");
        return;
      }

      sendVoiceBtn.disabled = true;
      const original = sendVoiceBtn.textContent;
      sendVoiceBtn.textContent = "Siunčiama…";

      try {
        // Kol kas simuliuojam (identikai kaip greitam klausimui)
        await new Promise((r) => setTimeout(r, 350));

        voiceAnswer.innerHTML = buildExpertAnswerHtml(question);
        voiceAnswer.style.display = "block";
      } catch (err) {
        console.error("Voice klausimo klaida:", err);
        voiceAnswer.innerHTML =
          `<p style="color:#DC2626;">Nepavyko gauti atsakymo. Bandyk dar kartą.</p>`;
        voiceAnswer.style.display = "block";
      } finally {
        sendVoiceBtn.disabled = false;
        sendVoiceBtn.textContent = original;
      }
    });
  }
// 🎤 VOICE → TEXT (Web Speech API)
const startVoiceBtn = document.getElementById("startVoice");
const voiceOutput = document.getElementById("voiceOutput");
const quickQuestionTextarea = document.getElementById("quickQuestionInput");

if (startVoiceBtn && voiceOutput) {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Naršyklė nepalaiko SpeechRecognition (naudok Chrome)");
  } else {
    const recognition = new SpeechRecognition();
    recognition.lang = "lt-LT";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    startVoiceBtn.addEventListener("click", () => {
      console.log("🎤 Pradedu klausytis...");
      recognition.start();
    });

 recognition.onresult = (event) => {
  const transcript = event.results[0][0].transcript;
  console.log("🎤 Atpažintas tekstas:", transcript);

  // Įrašom tekstą į klausimo lauką (be jokio API kvietimo)
  if (quickQuestionTextarea) {
    quickQuestionTextarea.value = transcript;
  }

  // Jei yra atskiras balso laukelis, parodom ir ten
  if (voiceOutput) {
    voiceOutput.value = transcript;
  }
};

recognition.onerror = (event) => {
  console.error("🎤 Voice klaida:", event.error);
  // Maža, lokali žinutė prie balso srities, be globalių alertų
  if (voiceOutput) {
    voiceOutput.placeholder = "Nepavyko atpažinti balso. Bandyk dar kartą.";
  }
};
    }
  }
})();