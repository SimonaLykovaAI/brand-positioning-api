import express from "express";
import fetch from "node-fetch";

const router = express.Router();

/**
 * Šis endpointas:
 * 1) priima kontaktų formos duomenis iš frontend
 * 2) persiunčia juos į n8n webhook
 * 3) grąžina OK frontendui
 */

router.post("/submit", async (req, res) => {
  try {
    const {
      name,
      email,
      format,
      consentProcessing,
      consentMarketing,
      positioningResult,
      brief,
      positioning,
    } = req.body;

    const finalName  = name  || brief?.client_name  || brief?.clientName;
    const finalEmail = email || brief?.client_email || brief?.clientEmail;
    const finalFormat = format || brief?.delivery_format || brief?.deliveryFormat || "email";
    const finalPositioning = positioningResult || positioning;

    const N8N_WEBHOOK_URL = process.env.N8N_CONTACT_WEBHOOK;
    if (!N8N_WEBHOOK_URL) {
      return res.status(500).json({ success: false, error: "N8N_CONTACT_WEBHOOK nerastas" });
    }

    const payload = {
      name: finalName,
      email: finalEmail,
      format: finalFormat,
      consentProcessing: !!consentProcessing,
      consentMarketing: !!consentMarketing,
      positioning: finalPositioning,
      brief: brief || null,
    };

    await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    return res.json({ success: true });
  } catch (err) {
    console.error("Submit error:", err);
    return res.status(500).json({ success: false, error: err.message || "Submit failed" });
  }
});

export default router;