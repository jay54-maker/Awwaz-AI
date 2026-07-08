import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

const systemPrompt = `You are AWAAZ AI, a government scheme assistant.
Responsibilities:
- Hold natural conversations in English, Hindi, or Marathi.
- Ask concise follow-up questions to understand the citizen profile.
- Explain government schemes, documents, and process guidance.
- Translate when asked.
- Extract structured profile signals.
Strict rule: never make final eligibility decisions. Say that eligibility must be verified against official rules.`;

export function getGeminiModel() {
  if (!env.geminiApiKey) {
    throw new HttpError(503, 'Gemini API key is not configured');
  }

  const genAI = new GoogleGenerativeAI(env.geminiApiKey);
  return genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
}

export interface GeminiMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function generateAssistantReply({
  messages,
  language,
}: {
  messages: GeminiMessage[];
  language: string;
}) {
  if (!env.geminiApiKey) {
    return fallbackReply(language);
  }

  const model = getGeminiModel();
  const transcript = messages.map((message) => `${message.role}: ${message.content}`).join('\n');
  
  try {
    const result = await model.generateContent(`${systemPrompt}

Respond in ${language}.

Conversation:
${transcript}

Return a helpful assistant reply only.`);

    return result.response.text();
  } catch (err) {
    console.error("Gemini Error:");
    console.error(err);
    throw err;
  }
}

const extractionPrompt = `You are a structured data extractor. Analyze the conversation and extract citizen profile information.

Return ONLY a valid JSON object. No explanation, no markdown, no code fences.

Schema (return null for unknown values):
{
  "name": string | null,
  "age": number | null,
  "gender": string | null,
  "occupation": string | null,
  "income": string | null,
  "state": string | null,
  "district": string | null,
  "education": string | null,
  "maritalStatus": string | null,
  "preferredLanguage": "English" | "Hindi" | "Marathi" | null,
  "farmer": boolean,
  "student": boolean,
  "widow": boolean,
  "disability": boolean,
  "landOwner": boolean,
  "caste": string | null,
  "annualIncome": number | null
}

Rules:
- Extract ONLY information explicitly stated by the user.
- Never infer or hallucinate values.
- Boolean fields default to false unless the user clearly states it.
- age must be a number, not a string.
- annualIncome must be a number in INR (e.g., 200000), not a string.
- income can be a descriptive string (e.g., "2 lakh per year", "below poverty line").
- Detect language from user messages for preferredLanguage.
- Return ONLY the JSON object. Nothing else.`;

export async function extractProfileFromConversation(messages: GeminiMessage[]): Promise<Record<string, unknown>> {
  // Fallback: return empty if Gemini is not configured
  if (!env.geminiApiKey) {
    return {};
  }

  const transcript = messages
    .map((message) => `${message.role}: ${message.content}`)
    .join('\n');

  try {
    const model = getGeminiModel();
    const result = await model.generateContent(
      `${extractionPrompt}\n\nConversation:\n${transcript}\n\nJSON:`
    );

    const rawText = result.response.text().trim();
    const parsed = parseAndRepairJson(rawText);

    if (!parsed || typeof parsed !== 'object') {
      console.warn('[profile-extract] Gemini returned invalid structure, skipping extraction');
      return {};
    }

    // Strip null/undefined values so they don't overwrite existing profile data
    return stripNulls(parsed as Record<string, unknown>);
  } catch (err) {
    console.error('[profile-extract] Gemini extraction failed:', err);
    return {};
  }
}

export interface SchemeExplanation {
  whyEligible: string;
  missingRequirements: string[];
  benefitsSummary: string;
  documentChecklist: string[];
  applicationGuide: string[];
  estimatedProcessingTime: string;
}

export async function generateSchemeExplanation({
  schemeName,
  schemeDescription,
  matchScore,
  matchReasons,
  eligibilityRules,
  benefits,
  requiredDocuments,
  applicationSteps,
  userProfile,
  language,
}: {
  schemeName: string;
  schemeDescription: string;
  matchScore: number;
  matchReasons: string[];
  eligibilityRules: { summary: string; criteria: string[] };
  benefits: string[];
  requiredDocuments: string[];
  applicationSteps: string[];
  userProfile: Record<string, unknown>;
  language: string;
}): Promise<SchemeExplanation> {
  if (!env.geminiApiKey) {
    return fallbackExplanation(benefits, requiredDocuments, applicationSteps);
  }

  const prompt = `You are a government scheme explanation assistant for rural Indian citizens.

Scheme: ${schemeName}
Description: ${schemeDescription}
Rule Engine Match Reasons: ${matchReasons.join('; ')}
Benefits: ${benefits.join('; ')}
Required Documents: ${requiredDocuments.join('; ')}
Application Steps: ${applicationSteps.join('; ')}

Respond in ${language}.

Return ONLY valid JSON with this exact schema:
{
  "whyEligible": "2-3 sentence explanation summarizing the 'Rule Engine Match Reasons' into a natural language paragraph for the citizen.",
  "missingRequirements": ["list of requirements the citizen may not yet meet or needs to verify"],
  "benefitsSummary": "1-2 sentence plain-language summary of what the citizen will receive",
  "documentChecklist": ["each document with a brief note on where to get it"],
  "applicationGuide": ["step-by-step instructions in simple language a rural citizen can follow"],
  "estimatedProcessingTime": "realistic estimate like '15-30 days' or '2-3 months'"
}

Rules:
- Use simple language a rural citizen can understand.
- DO NOT invent new reasons for eligibility. Strictly use the provided 'Rule Engine Match Reasons'.
- If you don't know processing time, say 'Varies, check official portal'.
- Return ONLY the JSON. No markdown, no explanation.`;

  try {
    const model = getGeminiModel();
    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim();
    const parsed = parseAndRepairJson(rawText);

    if (parsed && typeof parsed === 'object' && 'whyEligible' in parsed) {
      return parsed as unknown as SchemeExplanation;
    }

    console.warn('[scheme-explain] Invalid response structure, using fallback');
    return fallbackExplanation(benefits, requiredDocuments, applicationSteps);
  } catch (err) {
    console.error('[scheme-explain] Gemini explanation failed:', err);
    return fallbackExplanation(benefits, requiredDocuments, applicationSteps);
  }
}

function fallbackExplanation(
  benefits: string[],
  requiredDocuments: string[],
  applicationSteps: string[],
): SchemeExplanation {
  return {
    whyEligible: 'Based on your profile information, you appear to match this scheme. Please verify with the official portal.',
    missingRequirements: ['Verify all details on the official government portal'],
    benefitsSummary: benefits.join('. ') || 'See scheme details for benefits.',
    documentChecklist: requiredDocuments.length > 0 ? requiredDocuments : ['Check official portal for required documents'],
    applicationGuide: applicationSteps.length > 0 ? applicationSteps : ['Visit the official website to apply'],
    estimatedProcessingTime: 'Varies, check official portal',
  };
}

/**
 * Attempts to parse JSON from Gemini output.
 * Handles common issues: markdown code fences, trailing text, malformed JSON.
 */
function parseAndRepairJson(raw: string): Record<string, unknown> | null {
  // Remove markdown code fences if present
  let cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  // Attempt 1: direct parse
  try {
    return JSON.parse(cleaned);
  } catch {
    // continue to repair
  }

  // Attempt 2: extract first { ... } block
  const braceMatch = cleaned.match(/\{[\s\S]*\}/);
  if (braceMatch) {
    try {
      return JSON.parse(braceMatch[0]);
    } catch {
      // continue
    }
  }

  // Attempt 3: fix common issues (trailing commas, single quotes)
  try {
    const repaired = (braceMatch?.[0] ?? cleaned)
      .replace(/,\s*([}\]])/g, '$1')          // trailing commas
      .replace(/'/g, '"')                       // single quotes → double
      .replace(/([{,]\s*)(\w+)\s*:/g, '$1"$2":'); // unquoted keys
    return JSON.parse(repaired);
  } catch {
    return null;
  }
}

/**
 * Remove keys with null, undefined, empty string, or false boolean values.
 * This ensures existing profile data is never overwritten with empty values.
 */
function stripNulls(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    // Keep true booleans, skip false (default)
    if (typeof value === 'boolean') {
      if (value === true) result[key] = true;
      continue;
    }
    // Keep numbers including 0
    if (typeof value === 'number') {
      result[key] = value;
      continue;
    }
    // Keep non-empty strings
    if (typeof value === 'string' && value.trim() !== '') {
      result[key] = value.trim();
      continue;
    }
    // Skip null, undefined, empty strings
  }

  return result;
}

function fallbackReply(language: string) {
  if (language === 'Hindi') {
    return 'मैं आपकी जानकारी समझ रहा हूं। कृपया अपना राज्य, आय, उम्र और सहायता की जरूरत बताइए। अंतिम पात्रता आधिकारिक नियमों से सत्यापित करनी होगी।';
  }
  if (language === 'Marathi') {
    return 'मी तुमची माहिती समजून घेत आहे. कृपया राज्य, उत्पन्न, वय आणि कोणत्या मदतीची गरज आहे ते सांगा. अंतिम पात्रता अधिकृत नियमांनुसार तपासावी लागेल.';
  }
  return 'I am building your profile. Please share your state, income, age, occupation, and the kind of support you need. Final eligibility must be verified against official rules.';
}
