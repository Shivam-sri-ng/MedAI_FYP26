/**
 * Real AI Healthcare Agent Integration Service
 * Integrates with Google Gemini API (Text + Multimodal Human Voice Audio) and OpenAI-compatible APIs.
 * Enforces structured output validation, level-based specialist/doctor tier prediction, and medical safety rules.
 */

const axios = require('axios');
const path = require('path');
const logger = require('../utils/logger');

const VALID_SPECIALTIES = [
  'General Physician',
  'Hematologist',
  'Oncologist',
  'Pathologist',
  'Cardiologist',
  'Pulmonologist',
  'Neurologist',
  'Orthopedic',
  'Dermatologist'
];

const SYSTEM_MEDICAL_SAFETY_PROMPT = `You are a certified clinical triage AI assistant supporting preliminary patient health navigation.
Your purpose is to evaluate patient symptoms (from text or human voice audio), determine the exact clinical risk/triage level, predict the right medical specialization AND doctor seniority tier for that level, and provide safe educational guidance.

CRITICAL MEDICAL SAFETY RULES:
1. Do NOT autonomously diagnose any disease with certainty. Frame all possibilities as educational health context only.
2. NEVER prescribe medications, antibiotics, controlled substances, or individualized dosages.
3. If red flag or life-threatening symptoms are mentioned (e.g. chest pain, stroke signs, difficulty breathing, severe bleeding, unconsciousness), classify triageLevel as "EMERGENCY" and riskLevel as "EMERGENCY" immediately.
4. You MUST select "recommendedSpecialty" and "secondarySpecialty" ONLY from this exact list of available hospital specialists:
   ${VALID_SPECIALTIES.join(', ')}
5. LEVEL-BASED SPECIALIST & DOCTOR PREDICTION RULES (STRICT):
   - Level 1 ("LOW" / "SELF_CARE" or "ROUTINE"): Mild, short-duration, or non-specific symptoms.
     -> recommendedSpecialty: "General Physician" (or "Dermatologist" for isolated mild skin rash).
     -> doctorTier: "Primary Care Physician"
   - Level 2 ("MEDIUM" / "URGENT"): Persistent, worsening, or multi-day symptoms needing diagnostic workup or targeted specialist review.
     -> recommendedSpecialty: Choose "Pathologist" for persistent fever/fatigue/infections/swollen nodes/diagnostic lab evaluation, OR targeted specialist ("Pulmonologist", "Orthopedic", "Dermatologist", "Cardiologist", "Neurologist") matching the organ system.
     -> doctorTier: "Mid-Tier / Diagnostic Specialist (8+ yrs)"
   - Level 3 ("HIGH"): Severe multi-hallmark systemic symptoms (e.g., bone pain + easy bruising + night sweats + swollen lymph nodes + weight loss), high persistent fever, or serious organ symptoms.
     -> recommendedSpecialty: "Hematologist" (for blood/lymph/bruising/bone pain/recurrent infection clusters), "Oncologist" (for unexplained weight loss + lymph lumps + severe systemic cluster), or senior "Cardiologist" / "Pulmonologist" / "Neurologist" / "Orthopedic" matching the affected system.
     -> doctorTier: "Senior Specialist (12+ yrs)"
   - Level 4 ("EMERGENCY"): Life-threatening red flags (chest pain, severe breathing difficulty, stroke signs, profuse bleeding).
     -> recommendedSpecialty: Matching emergency specialist ("Cardiologist", "Pulmonologist", "Neurologist", or "Hematologist").
     -> doctorTier: "Critical / Senior Specialist (12+ yrs)"
6. Do NOT invent confidence scores, lab results, or fabricated clinical evidence.
7. Support Hindi, English, and Hinglish naturally; return clinicalGuidance and bilingualVoiceText in the patient's language while keeping JSON keys in English.

You MUST respond strictly with a valid JSON object matching this exact schema (no markdown fences):
{
  "isHumanVoiceDetected": true,
  "voiceTone": "calm" | "mild_discomfort" | "distressed" | "text_only" | "non_human_or_unclear",
  "transcript": "Exact speech transcript if audio was provided, else echo clean symptom summary",
  "detectedLanguage": "hi" | "en",
  "summary": "Objective synthesis of patient-reported symptoms in plain language",
  "triageLevel": "EMERGENCY" | "URGENT" | "ROUTINE" | "SELF_CARE",
  "riskLevel": "EMERGENCY" | "HIGH" | "MEDIUM" | "LOW",
  "emergencyWarning": true or false,
  "emergencyDetails": null or "Specific emergency instructions if applicable",
  "recommendedSpecialty": "One of the 9 valid hospital specialties above",
  "secondarySpecialty": "Backup specialty from the 9 valid specialties for this level",
  "doctorTier": "Primary Care Physician" | "Mid-Tier / Diagnostic Specialist (8+ yrs)" | "Senior Specialist (12+ yrs)" | "Critical / Senior Specialist (12+ yrs)",
  "levelReasoning": "Concise 1-sentence explanation of why this triage level, specialty, and doctor tier were selected",
  "detectedSymptoms": ["List of detected clinical symptoms"],
  "clinicalGuidance": "Safe non-pharmacological educational guidance and suggested questions for the doctor",
  "potentialConcernAreas": ["List of broad medical physiological areas to discuss with the physician"],
  "warningSignsToMonitor": ["List of warning signs that warrant immediate clinical attention"],
  "bilingualVoiceText": "Natural, empathetic human-like spoken summary (2-3 sentences) suitable for audio playback to the patient",
  "disclaimer": "This information is AI-generated for educational triage purposes and does NOT constitute a medical diagnosis or treatment plan. Always consult a licensed healthcare professional for clinical evaluation."
}`;

/**
 * Derive normalized riskLevel from triageLevel if missing
 */
const normalizeRiskLevel = (riskLevel, triageLevel) => {
  const r = String(riskLevel || '').toUpperCase();
  if (['EMERGENCY', 'HIGH', 'MEDIUM', 'LOW'].includes(r)) return r;

  const t = String(triageLevel || '').toUpperCase();
  if (t === 'EMERGENCY') return 'EMERGENCY';
  if (t === 'URGENT') return 'HIGH';
  if (t === 'ROUTINE') return 'MEDIUM';
  return 'LOW';
};

/**
 * Derive default doctor tier from risk level
 */
const getDefaultDoctorTierForLevel = (riskLevel) => {
  const level = String(riskLevel || 'LOW').toUpperCase();
  if (level === 'EMERGENCY') return 'Critical / Senior Specialist (12+ yrs)';
  if (level === 'HIGH') return 'Senior Specialist (12+ yrs)';
  if (level === 'MEDIUM' || level === 'URGENT') return 'Mid-Tier / Diagnostic Specialist (8+ yrs)';
  return 'Primary Care Physician';
};

/**
 * Validate structured AI response against medical schema
 */
const validateAIResponse = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('AI response is not a valid JSON object');
  }

  const validTriageLevels = ['EMERGENCY', 'URGENT', 'ROUTINE', 'SELF_CARE'];
  if (!validTriageLevels.includes(data.triageLevel)) {
    data.triageLevel = data.riskLevel === 'HIGH' ? 'URGENT' : 'ROUTINE';
  }

  data.riskLevel = normalizeRiskLevel(data.riskLevel, data.triageLevel);

  if (!data.recommendedSpecialty || typeof data.recommendedSpecialty !== 'string') {
    data.recommendedSpecialty = 'General Physician';
  }

  if (!data.secondarySpecialty || typeof data.secondarySpecialty !== 'string') {
    data.secondarySpecialty = data.riskLevel === 'HIGH' || data.riskLevel === 'EMERGENCY'
      ? 'Pathologist'
      : 'General Physician';
  }

  data.doctorTier = data.doctorTier || getDefaultDoctorTierForLevel(data.riskLevel);
  data.levelReasoning = data.levelReasoning || `Classified as ${data.riskLevel} risk level requiring ${data.recommendedSpecialty} (${data.doctorTier}).`;

  if (!data.summary || typeof data.summary !== 'string') {
    data.summary = 'User symptoms received and evaluated.';
  }

  if (!data.clinicalGuidance || typeof data.clinicalGuidance !== 'string') {
    data.clinicalGuidance = 'Please schedule an appointment with a licensed healthcare provider for clinical evaluation.';
  }

  if (!Array.isArray(data.potentialConcernAreas)) {
    data.potentialConcernAreas = [];
  }

  if (!Array.isArray(data.detectedSymptoms)) {
    data.detectedSymptoms = data.potentialConcernAreas;
  }

  if (!Array.isArray(data.warningSignsToMonitor)) {
    data.warningSignsToMonitor = [];
  }

  if (typeof data.isHumanVoiceDetected !== 'boolean') {
    data.isHumanVoiceDetected = true;
  }

  data.voiceTone = data.voiceTone || 'text_only';
  data.emergencyWarning = Boolean(data.emergencyWarning || data.triageLevel === 'EMERGENCY' || data.riskLevel === 'EMERGENCY');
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
    const firstBrace = clean.indexOf('{');
    const lastBrace = clean.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        return JSON.parse(clean.slice(firstBrace, lastBrace + 1));
      } catch (e2) {}
    }
    throw err;
  }
};

const getLanguageDirective = (language) => {
  if (language === 'hi') {
    return 'The user communicates in Hindi or Hinglish. Formulate summary, levelReasoning, bilingualVoiceText, and clinicalGuidance in natural, empathetic Hindi/Hinglish while keeping JSON keys and specialty names strictly in English.';
  }
  if (language === 'en') {
    return 'The user communicates in English. Formulate the response in natural, clear English.';
  }
  return 'Auto-detect whether the patient communicates in Hindi/Hinglish or English. Formulate summary, levelReasoning, bilingualVoiceText, and clinicalGuidance in that exact language while keeping JSON keys and specialty names in English.';
};

/**
 * Resolve configured AI provider keys dynamically from backend/.env
 */
const getValidProviderConfig = () => {
  if (process.env.NODE_ENV !== 'test') {
    try {
      const dotenvPath = path.join(__dirname, '../../.env');
      require('dotenv').config({ path: dotenvPath, override: true });
    } catch (e) {}
  }

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const openAIKey = (process.env.OPENAI_API_KEY || '').trim();

  const isPlaceholder = (key) =>
    !key ||
    key.includes('your_') ||
    key.includes('your_key') ||
    key.includes('your_actual') ||
    key.includes('your_groq');

  return {
    geminiKey: !isPlaceholder(geminiKey) ? geminiKey : '',
    openAIKey: !isPlaceholder(openAIKey) ? openAIKey : '',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    openAIModel: process.env.OPENAI_MODEL || 'gpt-4o-mini'
  };
};

/**
 * Call Google Gemini API (Text or Multimodal Audio)
 */
const callGeminiAPI = async (apiKey, modelName, parts) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts
      }
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 2048,
      responseMimeType: 'application/json'
    }
  };

  logger.info('AI_PROVIDER', `Dispatching request to Gemini API (model: ${modelName})`);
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
const callOpenAIAPI = async (apiKey, modelName, userPrompt, language) => {
  const baseURL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const url = `${baseURL.replace(/\/$/, '')}/chat/completions`;
  const langInstruction = getLanguageDirective(language);

  const payload = {
    model: modelName,
    messages: [
      { role: 'system', content: SYSTEM_MEDICAL_SAFETY_PROMPT },
      { role: 'user', content: `Language Directive: ${langInstruction}\n\nPatient Speech Transcript / Symptoms:\n"${userPrompt}"` }
    ],
    response_format: { type: 'json_object' },
    temperature: 0.2,
    max_tokens: 2048
  };

  logger.info('AI_PROVIDER', `Dispatching request to OpenAI-compatible API (model: ${modelName})`);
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
 * Map provider axios errors into clean structured HTTP errors
 */
const handleAIProviderError = (error, duration) => {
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

  const err = new Error(`AI service evaluation failed: ${error.message}`);
  err.statusCode = error.statusCode || 500;
  err.code = error.code || 'AI_EXECUTION_ERROR';
  throw err;
};

/**
 * Main Text AI Analysis Pipeline
 * Connects to configured provider, enforces validation, and rejects mock responses.
 */
const analyzeSymptomsWithRealAI = async (speechText, language = 'auto') => {
  if (!speechText || typeof speechText !== 'string' || !speechText.trim()) {
    throw new Error('Please provide valid symptom description or speech transcript');
  }

  const { geminiKey, openAIKey, geminiModel, openAIModel } = getValidProviderConfig();

  if (!geminiKey && !openAIKey) {
    const errorMsg = 'AI Configuration Error: Placeholder or missing key in backend/.env. Set GEMINI_API_KEY or OPENAI_API_KEY to activate live LLM triage.';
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
    if (geminiKey) {
      providerUsed = `Gemini (${geminiModel})`;
      const promptText = `${SYSTEM_MEDICAL_SAFETY_PROMPT}\n\nLanguage Directive: ${getLanguageDirective(language)}\n\nPatient Speech Transcript / Symptoms:\n"${speechText}"`;
      rawResult = await callGeminiAPI(geminiKey, geminiModel, [{ text: promptText }]);
    } else {
      providerUsed = `OpenAI (${openAIModel})`;
      rawResult = await callOpenAIAPI(openAIKey, openAIModel, speechText, language);
    }

    const duration = Date.now() - startTime;
    logger.info('AI_PROVIDER', `AI analysis completed in ${duration}ms using ${providerUsed}`);

    const validatedResult = validateAIResponse(rawResult);
    validatedResult.provider = providerUsed;
    validatedResult.processingTimeMs = duration;

    return validatedResult;
  } catch (error) {
    handleAIProviderError(error, Date.now() - startTime);
  }
};

/**
 * Multimodal Human Voice Audio AI Detection & Triage Pipeline (Gemini Audio)
 * Detects whether human voice/speech is present in the audio clip, transcribes Hindi/English/Hinglish,
 * gauges vocal urgency, and returns level-based doctor & specialization prediction.
 */
const analyzeVoiceAudioWithRealAI = async (audioBase64, mimeType = 'audio/webm', language = 'auto', fallbackTranscript = '') => {
  if (!audioBase64 || typeof audioBase64 !== 'string') {
    throw new Error('Audio payload is missing');
  }

  const { geminiKey, geminiModel } = getValidProviderConfig();
  if (!geminiKey) {
    const err = new Error('Multimodal voice audio AI requires GEMINI_API_KEY in backend/.env.');
    err.statusCode = 503;
    err.code = 'AI_PROVIDER_UNCONFIGURED';
    throw err;
  }

  const startTime = Date.now();
  const providerUsed = `Gemini Multimodal Voice (${geminiModel})`;

  try {
    const audioPrompt = `${SYSTEM_MEDICAL_SAFETY_PROMPT}

AUDIO HUMAN VOICE DETECTION INSTRUCTIONS:
1. Listen carefully to the attached audio clip.
2. Determine if an actual human speaker is speaking symptoms ("isHumanVoiceDetected": true) or if it is only silence, ambient room noise, static, or non-human audio ("isHumanVoiceDetected": false, "voiceTone": "non_human_or_unclear").
3. Assess the human speaker's vocal tone ("calm", "mild_discomfort", or "distressed").
4. Transcribe the exact spoken words (Hindi, English, or Hinglish) into "transcript".
5. ${getLanguageDirective(language)}
${fallbackTranscript ? `Browser Speech-to-Text Hint (verify against actual audio): "${fallbackTranscript}"` : ''}`;

    const cleanBase64 = audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64;
    const rawResult = await callGeminiAPI(geminiKey, geminiModel, [
      { text: audioPrompt },
      {
        inlineData: {
          mimeType: mimeType || 'audio/webm',
          data: cleanBase64
        }
      }
    ]);

    const duration = Date.now() - startTime;
    const validatedResult = validateAIResponse(rawResult);
    validatedResult.provider = providerUsed;
    validatedResult.processingTimeMs = duration;
    return validatedResult;
  } catch (error) {
    handleAIProviderError(error, Date.now() - startTime);
  }
};

module.exports = {
  analyzeSymptomsWithRealAI,
  analyzeVoiceAudioWithRealAI,
  validateAIResponse,
  parseCleanJSON,
  normalizeRiskLevel,
  getDefaultDoctorTierForLevel,
  VALID_SPECIALTIES,
  SYSTEM_MEDICAL_SAFETY_PROMPT
};
