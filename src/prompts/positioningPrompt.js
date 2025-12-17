export function generatePositioningPrompt(brief) {
  const briefText = `
Client Name: ${brief.client_name || ""}
Email: ${brief.client_email || ""}
Brand Name: ${brief.brand_name || ""}
Brand Links: ${brief.brand_links || ""}

Business Story: ${brief.business_story || ""}
Current Clients: ${brief.current_clients || ""}
Client Problem: ${brief.client_problem || ""}

Perceived Competitors: ${brief.perceived_competitors || ""}
Future Reputation: ${brief.future_reputation || ""}
Communication Boundaries: ${brief.communication_boundaries || ""}

Brand Persona: ${brief.brand_persona || ""}
Business Why: ${brief.business_why || ""}
Change Needs: ${brief.change_needs || ""}
Taboo Topics: ${brief.taboo_topics || ""}
  `.trim();

  return `You are a senior brand positioning strategist. You receive interview-style responses from a small or medium business owner about their brand.

INTERVIEW RESPONSES:
${briefText}

Based on these responses, create a comprehensive brand positioning strategy.

Return ONLY valid JSON with this exact structure:

{
  "positioningSentence": "A concise one-sentence positioning statement that captures the brand's unique value and differentiation",
  "targetAudienceSummary": "A detailed summary of the target audience with key characteristics, needs, and behaviors",
  "messagePillars": ["Pillar 1: First key message", "Pillar 2: Second key message", "Pillar 3: Third key message"],
  "toneOfVoice": "A detailed description of how the brand should communicate, including personality, language style, formality level, and key phrases",
  "bioVariants": ["Bio variant 1 optimized for social media", "Bio variant 2 optimized for professional platforms", "Bio variant 3 optimized for creative contexts"]
}`;
}

export function generateFollowupPrompt(question, brief, positioning) {
  return `You are a senior brand positioning strategist.

Brand Information:
- Brand Name: ${brief.brand_name || ""}
- Business Story: ${brief.business_story || ""}

Current Positioning:
- Positioning Sentence: ${positioning.positioningSentence || ""}
- Tone of Voice: ${positioning.toneOfVoice || ""}

Question: ${question}

Provide a thoughtful, specific answer that aligns with the brand's positioning and helps clarify or expand on it.`;
}
