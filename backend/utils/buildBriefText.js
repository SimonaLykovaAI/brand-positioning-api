/**
 * BUILD BRIEF TEXT UTILITY
 * Converts frontend form data into structured text for AI analysis
 */

export function buildBriefText(formData) {
  const sections = [];

  sections.push('='.repeat(60));
  sections.push('BRAND POSITIONING BRIEF');
  sections.push('='.repeat(60));
  sections.push('');

  // 1. Brand Business Direction
  sections.push('1. BRAND BUSINESS DIRECTION');
  sections.push('-'.repeat(40));
  if (formData.business_story) {
    sections.push(`Business Story: ${formData.business_story}`);
  }
  if (formData.business_result) {
    sections.push(`Client Results: ${formData.business_result}`);
  }
  if (formData.past_communication) {
    sections.push(`Past Communication: ${formData.past_communication}`);
  }
  if (formData.client_impact) {
    sections.push(`Client Impact: ${formData.client_impact}`);
  }
  sections.push('');

  // 2. Target Audience
  sections.push('2. TARGET AUDIENCE');
  sections.push('-'.repeat(40));
  if (formData.current_clients) {
    sections.push(`Typical Client: ${formData.current_clients}`);
  }
  if (formData.client_segment) {
    sections.push(`Primary Segment: ${formData.client_segment}`);
  }
  if (formData.client_emotions) {
    sections.push(`Client Needs & Emotions: ${formData.client_emotions}`);
  }
  if (formData.client_barriers) {
    sections.push(`Client Barriers: ${formData.client_barriers}`);
  }
  if (formData.client_feedback) {
    sections.push(`Client Feedback: ${formData.client_feedback}`);
  }
  sections.push('');

  // 3. Market & Competition
  sections.push('3. MARKET & COMPETITION');
  sections.push('-'.repeat(40));
  if (formData.perceived_competitors) {
    sections.push(`Perceived Competitors: ${formData.perceived_competitors}`);
  }
  if (formData.direct_competitors) {
    sections.push(`Direct Competitors: ${formData.direct_competitors}`);
  }
  if (formData.differentiation) {
    sections.push(`Differentiation: ${formData.differentiation}`);
  }
  if (formData.future_reputation) {
    sections.push(`Future Reputation Goal: ${formData.future_reputation}`);
  }
  sections.push('');

  // 4. Brand Personality
  sections.push('4. BRAND PERSONALITY');
  sections.push('-'.repeat(40));
  if (formData.brand_traits && Array.isArray(formData.brand_traits)) {
    sections.push(`Brand Traits: ${formData.brand_traits.join(', ')}`);
  }
  if (formData.brand_persona) {
    sections.push(`Brand Persona: ${formData.brand_persona}`);
  }
  sections.push('');

  // 5. Service Architecture
  sections.push('5. SERVICE ARCHITECTURE');
  sections.push('-'.repeat(40));
  if (formData.service_delivery) {
    sections.push(`Service Delivery: ${formData.service_delivery}`);
  }
  if (formData.pricing_level) {
    sections.push(`Pricing Level: ${formData.pricing_level}`);
  }
  if (formData.service_packages) {
    sections.push(`Service Packages: ${formData.service_packages}`);
  }
  sections.push('');

  // 6. Vision & Direction
  sections.push('6. VISION & DIRECTION');
  sections.push('-'.repeat(40));
  if (formData.business_ambitions) {
    sections.push(`Business Ambitions: ${formData.business_ambitions}`);
  }
  if (formData.communication_concerns) {
    sections.push(`Communication Concerns: ${formData.communication_concerns}`);
  }
  if (formData.communication_channels) {
    sections.push(`Priority Channels: ${formData.communication_channels}`);
  }
  sections.push('');

  // 7. Voice Transcript (if provided)
  if (formData.voice_transcript && formData.voice_transcript.trim()) {
    sections.push('7. EXPERT VOICE NOTE');
    sections.push('-'.repeat(40));
    sections.push(formData.voice_transcript);
    sections.push('');
  }

  sections.push('='.repeat(60));

  return sections.join('\n');
}
