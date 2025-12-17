/**
 * ANALYSIS SERVICE
 * Core logic for brand positioning analysis using OpenAI
 * 
 * REQUIRED: openai package (npm install openai)
 */

import OpenAI from 'openai';
import { buildBriefText } from '../utils/buildBriefText.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Reads prompt template from file
 */
function loadPrompt(filename) {
  try {
    const path = join(__dirname, '../prompts', filename);
    return readFileSync(path, 'utf-8');
  } catch (error) {
    console.error(`Failed to load prompt ${filename}:`, error.message);
    return '';
  }
}

/**
 * Main analysis function - sends brief to OpenAI and processes response
 * @param {Object} formData - Form data from frontend
 * @returns {Object} Analysis result with positioning elements
 */
export async function runPositioningAnalysis(formData) {
  try {
    // Build comprehensive brief text from form data
    const briefText = buildBriefText(formData);

    // Load prompts
    const systemPrompt = loadPrompt('system-positioning.txt');
    const userPromptTemplate = loadPrompt('user-positioning.txt');

    // Replace placeholder in user prompt
    const userPrompt = userPromptTemplate.replace('{BRIEF}', briefText);

    console.log('📤 Sending request to OpenAI...');

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo',
      temperature: 0.7,
      max_tokens: 2000,
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: userPrompt
        }
      ]
    });

    // Extract response text
    const analysisText = response.choices[0].message.content;

    // Parse the structured response
    const result = parseAnalysisResponse(analysisText);

    console.log('✅ Analysis completed');

    return result;
  } catch (error) {
    console.error('Analysis Service Error:', error);
    throw new Error(`Analysis failed: ${error.message}`);
  }
}

/**
 * Parse AI response into structured positioning elements
 * Expected format: JSON structure with positioning components
 */
function parseAnalysisResponse(text) {
  try {
    // Try to extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    // Fallback: structure the response manually
    return {
      brand_essence: extractSection(text, 'Brand Essence'),
      target_audience_summary: extractSection(text, 'Target Audience'),
      usp_summary: extractSection(text, 'Unique Value Proposition'),
      positioning_statement: extractSection(text, 'Positioning Statement'),
      brand_tone: extractSection(text, 'Brand Tone'),
      value_proposition: extractSection(text, 'Value Proposition'),
      content_recommendations: extractSection(text, 'Content Recommendations'),
      expert_commentary: extractSection(text, 'Expert Commentary')
    };
  } catch (error) {
    console.error('Parse error:', error.message);
    return {
      brand_essence: text,
      target_audience_summary: '',
      usp_summary: '',
      positioning_statement: '',
      brand_tone: '',
      value_proposition: '',
      content_recommendations: '',
      expert_commentary: ''
    };
  }
}

/**
 * Extract section from text by heading
 */
function extractSection(text, heading) {
  const regex = new RegExp(`${heading}[:\\s]*([^\\n]*(?:\\n(?!\\w)[^\\n]*)*)`, 'i');
  const match = text.match(regex);
  return match ? match[1].trim() : '';
}
