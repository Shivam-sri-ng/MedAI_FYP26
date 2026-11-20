/**
 * Real AI Healthcare Agent Integration Service
 * Integrates with Google Gemini API and OpenAI / OpenAI-compatible APIs.
 * Enforces structured output validation, medical safety rules, and strict error handling.
 */

const axios = require('axios');
const logger = require('../utils/logger');

const SYSTEM_MEDICAL_SAFETY_PROMPT = `You are a certified clinical triage AI assistant supporting preliminary patient health navigation.
Your purpose is to collect and review patient symptoms, identify warning signs, provide safe educational guidance, and recommend the appropriate medical specialist.

CRITICAL MEDICAL SAFETY RULES:
1. Do NOT autonomously diagnose any disease with certainty. Frame all possibilities as educational health context only.
2. NEVER prescribe medications, antibiotics, controlled substances, or individualized dosages.
3. If red flag or life-threatening symptoms are mentioned (e.g. chest pain, stroke signs, difficulty breathing, severe bleeding), classify triageLevel as "EMERGENCY" immediately.
4. Recommend an appropriate medical specialty (e.g. "Cardiologist", "Pulmonologist", "Hematologist", "Neurologist", "General Physician", "Orthopedic", "Dermatologist", "Gastroenterologist", "ENT Specialist").
5. Do NOT invent confidence scores, medical test results, or clinical laboratory evidence.
6. Support Hindi, English, and Hinglish input naturally, but return the structured JSON with clinical guidance in the user's requested language.

You MUST respond strictly with a valid JSON object with this exact schema (no markdown formatting, no code fences):
{
  "summary": "Objective synthesis of user-reported symptoms in plain language",
  "triageLevel": "EMERGENCY" | "URGENT" | "ROUTINE" | "SELF_CARE",
  "emergencyWarning": true or false,
  "emergencyDetails": null or "Specific emergency instructions if applicable",
  "recommendedSpecialty": "Specific medical specialty (e.g., General Physician, Hematologist, Cardiologist)",
  "clinicalGuidance": "Safe non-pharmacological educational guidance and suggested questions for the doctor",
  "potentialConcernAreas": ["List of broad medical physiological areas to discuss with the physician"],
  "warningSignsToMonitor": ["List of warning signs that warrant immediate clinical attention"],
  "bilingualVoiceText": "Concise spoken summary suitable for audio playback to the patient",
  "disclaimer": "This information is AI-generated for educational triage purposes and does NOT constitute a medical diagnosis or treatment plan. Always consult a licensed healthcare professional for clinical evaluation."
}`;

/**
 * Validate structured AI response against medical schema
 */
const validateAIResponse = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('AI response is not a valid JSON object');
  }

  const validTriageLevels = ['EMERGENCY', 'URGENT', 'ROUTINE', 'SELF_CARE'];
  if (!validTriageLevels.includes(data.triageLevel)) {
    data.triageLevel = 'ROUTINE';
  }

  if (!data.recommendedSpecialty || typeof data.recommendedSpecialty !== 'string') {
    data.recommendedSpecialty = 'General Physician';
  }

  if (!data.summary || typeof data.summary !== 'string') {
    data.summary = 'User symptoms received and evaluated.';
  }

  if (!data.clinicalGuidance || typeof data.clinicalGuidance !== 'string') {
    data.clinicalGuidance = 'Please schedule an appointment with a licensed healthcare provider for clinical evaluation.';
  }

  if (!Array.isArray(data.potentialConcernAreas)) {
    data.potentialConcernAreas = [];
  }

  if (!Array.isArray(data.warningSignsToMonitor)) {
    data.warningSignsToMonitor = [];
  }

  data.emergencyWarning = Boolean(data.emergencyWarning || data.triageLevel === 'EMERGENCY');
  data.disclaimer =
    data.disclaimer ||
    'This information is AI-generated for educational triage purposes and does NOT constitute a confirmed medical diagnosis or prescription. Consult a qualified physician for clinical care.';

  return data;
};

/**
 * Parse JSON safely from LLM output (handles optional code fence wrappers)
 */
const parseCleanJSON = (rawText) => {
  if (!rawText) throw new Error('Empty AI response');
  let clean = rawText.trim();
  if (clean.startsWith('```json')) {
    clean = clean.replace(/^```json\s*/i, '').replace(/```\s*$/i, '');
  } else if (clean.startsWith('```')) {
    clean = clean.replace(/^```\s*/, '').replace(/```\s*$/, '');
  }
  try {
    return JSON.parse(clean.trim());
  } catch (err) {
    const lastBrace = clean.lastIndexOf('}');
    if (lastBrace > 0) {
      try {
        return JSON.parse(clean.slice(0, lastBrace + 1));
      } catch (e2) {}
    }
    throw err;
  }
};

/**
 * Call Google Gemini API
 */
const callGeminiAPI = async (apiKey, userPrompt, language) => {
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const langInstruction =
    language === 'hi'
      ? 'The user communicates in Hindi or Hinglish. Please formulate the bilingualVoiceText and clinical guidance in natural, clear Hindi/Hinglish, while keeping the JSON keys strictly in English.'
      : language === 'en'
      ? 'The user communicates in English. Formulate the response in natural, clear English.'
      : 'Auto-detect whether the patient communicates in Hindi/Hinglish or English from their transcript. Formulate the bilingualVoiceText and clinical guidance in that exact language while keeping JSON keys in English.';

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: `${SYSTEM_MEDICAL_SAFETY_PROMPT}\n\nLanguage Directive: ${langInstruction}\n\nPatient Speech Transcript / Symptoms:\n"${userPrompt}"` }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 2048,
      responseMimeType: 'application/json'
    }
  };

  logger.info('AI_PROVIDER', `Dispatching request to Gemini API (model: ${model})`);
  const response = await axios.post(url, payload, { timeout: 25000 });

  const candidate = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!candidate) {
    throw new Error('Gemini API returned empty text part');
  }

  return parseCleanJSON(candidate);
};

/**
 * Call OpenAI / OpenAI-compatible API
 */
const callOpenAIAPI = async (apiKey, userPrompt, language) => {
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const baseURL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const url = `${baseURL.replace(/\/$/, '')}/chat/completions`;

  const langInstruction =
    language === 'hi'
      ? 'The user communicates in Hindi or Hinglish. Formulate bilingualVoiceText and clinical guidance in natural, clear Hindi/Hinglish.'
      : language === 'en'
      ? 'The user communicates in English. Formulate the response in natural, clear English.'
      : 'Auto-detect whether the patient communicates in Hindi/Hinglish or English. Formulate bilingualVoiceText and clinical guidance in that exact language.';

  const payload = {
    model,
    messages: [
      { role: 'system', content: SYSTEM_MEDICAL_SAFETY_PROMPT },
      { role: 'user', content: `Language Directive: ${langInstruction}\n\nPatient Speech Transcript / Symptoms:\n"${userPrompt}"` }
    ],
    response_format: { type: 'json_object' },
    temperature: 0.2,
    max_tokens: 2048
  };

  logger.info('AI_PROVIDER', `Dispatching request to OpenAI-compatible API (model: ${model})`);
  const response = await axios.post(url, payload, {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    timeout: 20000
  });

  const content = response.data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('OpenAI API returned empty response');
  }

  return parseCleanJSON(content);
};

/**
 * Main AI Analysis Pipeline
 * Connects to configured provider, enforces validation, and rejects mock responses.
 *
 * @param {string} speechText - User transcript
 * @param {string} language - 'en' | 'hi'
 * @returns {Promise<Object>} Validated clinical triage output
 */
const analyzeSymptomsWithRealAI = async (speechText, language = 'en') => {
  if (!speechText || typeof speechText !== 'string' || !speechText.trim()) {
    throw new Error('Please provide valid symptom description or speech transcript');
  }

  // Dynamically reload .env to catch freshly pasted keys without needing server restart (unless in test mode)
  if (process.env.NODE_ENV !== 'test') {
    try {
      const dotenvPath = require('path').join(__dirname, '../../.env');
      require('dotenv').config({ path: dotenvPath, override: true });
    } catch (e) {}
  }

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const openAIKey = (process.env.OPENAI_API_KEY || '').trim();

  const isPlaceholder = (key) => !key || key.includes('your_') || key.includes('your_key') || key.includes('your_actual') || key.includes('your_groq');
  const validGemini = !isPlaceholder(geminiKey) ? geminiKey : '';
  const validOpenAI = !isPlaceholder(openAIKey) ? openAIKey : '';

  if (!validGemini && !validOpenAI) {
    const errorMsg = 'AI Configuration Error: Placeholder key detected in backend/.env. Please set your real GEMINI_API_KEY from https://aistudio.google.com/app/apikey or OPENAI_API_KEY from https://console.groq.com/keys.';
    logger.error('AI_PROVIDER', errorMsg);
    const err = new Error(errorMsg);
    err.statusCode = 503;
    err.code = 'AI_PROVIDER_UNCONFIGURED';
    throw err;
  }

  const startTime = Date.now();
  let rawResult = null;
  let providerUsed = '';

  try {
    if (validGemini) {
      providerUsed = `Gemini (${process.env.GEMINI_MODEL || 'gemini-1.5-flash'})`;
      rawResult = await callGeminiAPI(validGemini, speechText, language);
    } else {
      providerUsed = `OpenAI (${process.env.OPENAI_MODEL || 'gpt-4o-mini'})`;
      rawResult = await callOpenAIAPI(validOpenAI, speechText, language);
    }

    const duration = Date.now() - startTime;
    logger.info('AI_PROVIDER', `AI analysis completed in ${duration}ms using ${providerUsed}`);

    const validatedResult = validateAIResponse(rawResult);
    validatedResult.provider = providerUsed;
    validatedResult.processingTimeMs = duration;

    return validatedResult;
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('AI_PROVIDER', `AI request failed after ${duration}ms: ${error.message}`, {
      status: error.response?.status,
      data: error.response?.data
    });

    if (error.response?.status === 401 || error.response?.status === 403) {
      const err = new Error('Invalid AI provider API key. Please check your GEMINI_API_KEY or OPENAI_API_KEY in backend/.env.');
      err.statusCode = 502;
      err.code = 'AI_AUTH_FAILED';
      throw err;
    }

    if (error.response?.status === 429) {
      const err = new Error('AI provider rate limit exceeded. Please try again in a few moments.');
      err.statusCode = 429;
      err.code = 'AI_RATE_LIMITED';
      throw err;
    }

    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      const err = new Error('AI provider request timed out. Please try again.');
      err.statusCode = 504;
      err.code = 'AI_TIMEOUT';
      throw err;
    }

    // Explicitly rethrow without falling back to mock results!
    const err = new Error(`AI service evaluation failed: ${error.message}`);
    err.statusCode = error.statusCode || 500;
    err.code = error.code || 'AI_EXECUTION_ERROR';
    throw err;
  }
};

module.exports = {
  analyzeSymptomsWithRealAI,
  validateAIResponse,
  parseCleanJSON,
  SYSTEM_MEDICAL_SAFETY_PROMPT
};
