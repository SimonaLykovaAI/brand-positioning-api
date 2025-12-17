// src/routes/positioningRoutes.js

import express from "express";
import OpenAI from "openai";
import {
  generatePositioning,
  answerFollowup,
} from "../services/positioningService.js";

const router = express.Router();

// Helper function to safely normalize values to text
const normalizeToText = (value) => {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
};

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Helper: Answer general education questions about brand positioning
 */
async function answerGeneralQuestion(question) {
  const response = await openai.chat.completions.create({
    model: process.env.MODEL_NAME || "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "Tu - paslaugus ekspertas apie brand pozicionavimą. Atsakyk trumpai, aiškiai ir lietuviškai. Sukaupintas žinias apie pozicionavimą, brand esmę, tikslinę auditoriją ir konkurencinę poziciją."
      },
      {
        role: "user",
        content: question
      }
    ]
  });
  
  return response.choices[0]?.message?.content || "";
}

/**
 * POST /api/generate-positioning
 * Pagrindinis briefo apdorojimas
 */
router.post("/generate-positioning", async (req, res) => {
  try {
    // 👇 FRONTENDAS SIUNČIA { brief: {...} }, todėl taip ir pasiimam:
    const { brief } = req.body || {};

    if (!brief) {
      return res.status(400).json({
        error: "Trūksta brief objekto (body turi būti { brief: {...} }).",
      });
    }

    // Patikrinam kelis privalomus laukus
    const requiredFields = [
      "business_story",
      "client_segment",
      "perceived_competitors",
      "differentiation",
    ];

    const missing = requiredFields.filter(
      (key) => !brief[key] || !String(brief[key]).trim()
    );

    if (missing.length > 0) {
      return res.status(400).json({
        error:
          "Trūksta privalomų laukų: " + missing.join(", "),
      });
    }

    const result = await generatePositioning(brief);
    // result yra JSON (su positioningSentence, targetAudienceSummary ir t.t.)
    return res.json(result);
  } catch (error) {
    console.error("Error generating positioning:", error);

    const details =
      error?.response?.data?.error?.message ||
      error?.message ||
      "Nežinoma klaida iš modelio";

    return res.status(500).json({
      error: "Failed to generate positioning",
      details,
    });
  }
});

/**
 * POST /api/followup-positioning
 * Papildomas klausimas po pozicionavimo
 */
router.post("/followup-positioning", async (req, res) => {
  try {
    const { question, brief, positioning } = req.body || {};

    if (!question) {
      return res.status(400).json({
        error: "Missing required field (question).",
      });
    }

    const safeBrief = normalizeToText(brief);
    const safePositioning = normalizeToText(positioning);

    const effectiveBrief = safeBrief || question || "";
    const effectivePositioning = safePositioning || question || "";

    const briefIsEmpty = !effectiveBrief || effectiveBrief.toLowerCase() === "nenurodyta";
    const positioningIsEmpty = !effectivePositioning || effectivePositioning.toLowerCase() === "nenurodyta";

    if (briefIsEmpty && positioningIsEmpty) {
      return res.status(400).json({
        error: "Missing context (brief and positioning required).",
      });
    }

    const answerText = await answerFollowup(question, effectiveBrief, effectivePositioning);
    return res.json({ answer: answerText });
  } catch (error) {
    console.error("Error answering follow-up question:", error);

    const details =
      error?.response?.data?.error?.message ||
      error?.message ||
      "Nežinoma klaida";

    return res.status(500).json({
      error: "Failed to answer question",
      details,
    });
  }
});

/*
 MAIN ASK ENDPOINT
 This endpoint is responsible for expert decision logic:
 - decides whether data is sufficient
 - returns either a clarifying question or a final answer
*/
router.post("/ask", async (req, res) => {
  try {
    const { question, brief, positioning } = req.body || {};

    // Basic validation: question must exist
    if (!question || question.trim() === "") {
      return res.json({
        type: "clarify",
        questions: [
          "Kokia yra jūsų pagrindinė paslauga ar produktas?",
          "Kam konkrečiai skirtas jūsų pasiūlymas?",
          "Kokią problemą ar poreikį sprendžiate?",
          "Kuo išsiskirtumėte iš konkurentų?"
        ]
      });
    }

    // Decision step: derive effective values and check sufficiency
    const generalQuestions = [
      "kas yra pozicionavimas",
      "kas yra brand pozicionavimas",
      "kas yra brand positioning",
      "kas yra pozicionavimas?",
      "kas yra brand pozicionavimas?",
      "kas yra brand positioning?"
    ];

    const normalizedQuestion = (question || "").trim().toLowerCase();
    const isGeneralQuestion = generalQuestions.includes(normalizedQuestion);

    // Fast path: answer general questions directly without context
    if (isGeneralQuestion) {
      try {
        const answerText = await answerGeneralQuestion(question);
        return res.json({ answer: answerText });
      } catch (error) {
        console.error("Error answering general question:", error);
        return res.json({
          answer: "Nepavyko apdoroti klausimo. Prašome bandyti vėliau."
        });
      }
    }

    const safeBrief = normalizeToText(brief);
    const safePositioning = normalizeToText(positioning);

    const effectiveBrief = safeBrief || question || "";
    const effectivePositioning = safePositioning || question || "";

    const briefIsEmpty = !effectiveBrief || effectiveBrief.toLowerCase() === "nenurodyta";
    const positioningIsEmpty = !effectivePositioning || effectivePositioning.toLowerCase() === "nenurodyta";

    if (!isGeneralQuestion && briefIsEmpty && positioningIsEmpty) {
      console.log("⚠️ Insufficient context - returning clarifying questions");
      return res.json({
        type: "clarify",
        questions: [
          "Kokia jūsų veiklos sritis ar paslaugų kategorija?",
          "Kas yra jūsų tipiškiausias klientas?",
          "Kokią pagrindinę vertę kuriate klientui?",
          "Koks yra žadamas rezultatas?"
        ]
      });
    }

    const webhookUrl = "http://localhost:5678/webhook/brand-positioning-agent";
    
    console.log("✅ Sufficient context - forwarding to webhook");
    
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(req.body),
    });

    const rawText = await response.text();
    console.log("Webhook status:", response.status);

    if (!response.ok) {
      console.error("Webhook error:", rawText);
      return res.json({
        type: "clarify",
        questions: [
          "Kad galėčiau tiksliai atsakyti, man reikia daugiau konteksto iš jūsų breef'o.",
          "Užpildykite \"Brand esmė\" skyrių - kokią vertę jūs kuriate?",
          "Aprašykite savo tikslinę auditoriją - kam konkrečiai skirtas jūsų pasiūlymas?",
          "Tada paspauskite \"Generuoti pozicionavimą\" ir paklauskite iš naujo."
        ]
      });
    }

    let answer = rawText;
    try {
      const data = JSON.parse(rawText);
      answer = data.answer || data.result || rawText;
    } catch (parseError) {
      answer = rawText;
    }

    return res.json({ type: "answer", answer });
  } catch (error) {
    console.error("Error in /ask endpoint:", error);

    return res.json({
      type: "answer",
      answer: "Įvyko klaida apdorojant užklausą. Prašome bandyti dar kartą."
    });
  }
});

export default router;