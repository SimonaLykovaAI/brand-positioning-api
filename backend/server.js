/**
 * BRAND POSITIONING ANALYSIS BACKEND
 * Express server for AI-powered positioning analysis
 * 
 * REQUIRED PACKAGES (install via npm):
 * - express
 * - dotenv
 * - openai (official Node.js SDK)
 * 
 * ENV VARIABLES NEEDED:
 * - OPENAI_API_KEY (your OpenAI API key)
 * - PORT (optional, defaults to 4000)
 */

import express from 'express';
import dotenv from 'dotenv';
import { runPositioningAnalysis } from './services/analysisService.js';
import ragAskRouter from '../src/routes/ragAsk.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS headers (if calling from different domain)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  next();
});

// Mount RAG router
app.use('/api', ragAskRouter);

/**
 * POST /api/positioning
 * 
 * Receives form data from frontend brief form and runs AI analysis.
 * 
 * Request body (from public/index.html form):
 * {
 *   business_story: string,
 *   business_result: string,
 *   past_communication: string,
 *   client_impact: string,
 *   current_clients: string,
 *   client_segment: string,
 *   client_emotions: string,
 *   client_barriers: string,
 *   client_feedback: string,
 *   perceived_competitors: string,
 *   direct_competitors: string,
 *   differentiation: string,
 *   future_reputation: string,
 *   brand_traits: array of strings,
 *   brand_persona: string,
 *   service_delivery: string,
 *   pricing_level: string,
 *   service_packages: string,
 *   business_ambitions: string,
 *   communication_concerns: string,
 *   communication_channels: string,
 *   voice_transcript: string (optional),
 *   client_email: string,
 *   client_name: string
 * }
 * 
 * Response:
 * {
 *   success: true,
 *   data: {
 *     brand_essence: string,
 *     target_audience_summary: string,
 *     usp_summary: string,
 *     positioning_statement: string,
 *     brand_tone: string,
 *     value_proposition: string,
 *     content_recommendations: string,
 *     expert_commentary: string
 *   }
 * }
 */
app.post('/api/positioning', async (req, res) => {
  try {
    const formData = req.body;

    // Validate essential fields
    if (!formData.business_story || !formData.client_segment) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: business_story, client_segment'
      });
    }

    // Run the analysis
    const result = await runPositioningAnalysis(formData);

    return res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Positioning Analysis Error:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate positioning analysis'
    });
  }
});

/**
 * POST /api/submit
 * 
 * Forwards submission data to n8n webhook
 */
app.post('/api/submit', async (req, res) => {
  try {
    const { name, email, format, positioningResult } = req.body;

    const webhookUrl = process.env.N8N_CONTACT_WEBHOOK;
    if (!webhookUrl) {
      throw new Error('N8N_CONTACT_WEBHOOK not configured');
    }

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        email,
        format,
        positioningResult
      })
    });

    if (!response.ok) {
      throw new Error(`Webhook failed: ${response.status}`);
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('Submit endpoint error:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to submit data'
    });
  }
});

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Brand Positioning Backend running on http://localhost:${PORT}`);
  console.log(`📧 API endpoint: POST http://localhost:${PORT}/api/positioning`);
});
