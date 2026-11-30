const Prediction = require('../models/Prediction');
const Patient = require('../models/Patient');
const { isMongoActive } = require('../config/db');
const embeddedStore = require('../config/embeddedStore');
const { getMLPrediction, evaluateEmbeddedMLModel, transcribeAudioViaMLService } = require('../services/predictionService');
const {
  getRecommendedDoctorsList,
  mapToMedicalSpecialty,
  determineRecommendedSpecialization,
  getSecondarySpecialtyForLevel
} = require('../services/doctorService');
const {
  analyzeSymptomsWithRealAI,
  analyzeVoiceAudioWithRealAI,
  getDefaultDoctorTierForLevel,
  normalizeRiskLevel
} = require('../services/aiService');
const { screenEmergencyTriage } = require('../services/emergencyTriageService');
const {
  extractSymptomsFromSpeech,
  extractLocationFromSpeech,
  generateBilingualSummary
} = require('../services/voiceNLPService');
const logger = require('../utils/logger');

// @desc    Submit symptoms, get AI/ML prediction, store in DB, and get recommended doctors
// @route   POST /api/predictions
// @access  Private (PATIENT only)
const createPrediction = async (req, res) => {
  try {
    const {
      fever = 0,
      fatigue = 0,
      weight_loss = 0,
      bone_pain = 0,
      night_sweats = 0,
      swollen_nodes = 0,
      frequent_infections = 0,
      easy_bruising = 0,
      userLat = null,
      userLng = null,
      location = null
    } = req.body;

    const symptoms = {
      fever: Number(fever) ? 1 : 0,
      fatigue: Number(fatigue) ? 1 : 0,
      weight_loss: Number(weight_loss) ? 1 : 0,
      bone_pain: Number(bone_pain) ? 1 : 0,
      night_sweats: Number(night_sweats) ? 1 : 0,
      swollen_nodes: Number(swollen_nodes) ? 1 : 0,
      frequent_infections: Number(frequent_infections) ? 1 : 0,
      easy_bruising: Number(easy_bruising) ? 1 : 0
    };

    const activeList = Object.keys(symptoms).filter((k) => symptoms[k] === 1);
    const activeText = activeList.length > 0 ? activeList.join(', ') : 'no acute hallmark symptoms';

    // Emergency triage screening
    const triage = screenEmergencyTriage(activeText);

    // Call ML Microservice or Real AI
    let mlResult = null;
    let modelUsed = '';
    let recommendedSpecialty = 'General Physician';
    let summaryText = '';
    let riskLevel = triage.isEmergency ? 'HIGH' : 'LOW';

    try {
      mlResult = await getMLPrediction(symptoms);
      modelUsed = mlResult.modelUsed;
      riskLevel = triage.isEmergency ? 'HIGH' : mlResult.riskLevel;
      recommendedSpecialty = determineRecommendedSpecialization(riskLevel, symptoms);
      summaryText = mlResult.prediction;
    } catch (mlErr) {
      // If ML service is offline, check if real AI provider is configured
      if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
        logger.info('PREDICTION', 'ML service offline; evaluating with configured LLM');
        try {
          const aiOutput = await analyzeSymptomsWithRealAI(
            `Observed symptoms checklist: ${activeText}`,
            'en'
          );
          modelUsed = aiOutput.provider;
          riskLevel = triage.isEmergency ? 'HIGH' : normalizeRiskLevel(aiOutput.riskLevel, aiOutput.triageLevel);
          recommendedSpecialty = mapToMedicalSpecialty(aiOutput.recommendedSpecialty);
          summaryText = aiOutput.summary;
        } catch (aiErr) {
          logger.warn('PREDICTION', `Real AI fallback failed (${aiErr.message}), falling back to embedded Scikit-Learn model.`);
          mlResult = evaluateEmbeddedMLModel(symptoms);
          modelUsed = mlResult.modelUsed;
          riskLevel = triage.isEmergency ? 'HIGH' : mlResult.riskLevel;
          recommendedSpecialty = determineRecommendedSpecialization(riskLevel, symptoms);
          summaryText = mlResult.prediction;
        }
      } else {
        // Fallback to embedded Scikit-Learn Logistic Regression pipeline
        logger.info('PREDICTION', 'Evaluating via embedded Scikit-Learn Logistic Regression model.');
        mlResult = evaluateEmbeddedMLModel(symptoms);
        modelUsed = mlResult.modelUsed;
        riskLevel = triage.isEmergency ? 'HIGH' : mlResult.riskLevel;
        recommendedSpecialty = determineRecommendedSpecialization(riskLevel, symptoms);
        summaryText = mlResult.prediction;
      }
    }

    const doctorTier = getDefaultDoctorTierForLevel(riskLevel);
    const levelReasoning = `Evaluated as ${riskLevel} risk tier -> routed to ${recommendedSpecialty} (${doctorTier}).`;
    const secondarySpecialty = getSecondarySpecialtyForLevel(recommendedSpecialty, riskLevel);

    let predictionDoc = null;

    if (req.user && req.user.role === 'PATIENT') {
      if (!isMongoActive()) {
        let patient = embeddedStore.findPatientByUserId(req.user._id);
        if (!patient) {
          patient = embeddedStore.createPatient({ userId: req.user._id });
        }

        predictionDoc = embeddedStore.createPrediction({
          patientId: patient._id,
          symptoms,
          prediction: summaryText,
          riskLevel,
          probability: mlResult ? mlResult.probability : null,
          modelUsed,
          recommendedSpecialization: recommendedSpecialty,
          doctorTier,
          levelReasoning,
          disclaimer:
            'This AI-based preliminary evaluation is NOT a confirmed medical diagnosis. Please consult a qualified specialist for clinical validation.'
        });
      } else {
        let patient = await Patient.findOne({ userId: req.user._id });
        if (!patient) {
          patient = await Patient.create({
            userId: req.user._id,
            age: 28,
            gender: 'Other',
            phone: 'N/A',
            address: 'N/A'
          });
        }

        predictionDoc = await Prediction.create({
          patientId: patient._id,
          symptoms,
          prediction: summaryText,
          riskLevel,
          probability: mlResult ? mlResult.probability : null,
          modelUsed,
          recommendedSpecialization: recommendedSpecialty,
          doctorTier,
          levelReasoning,
          disclaimer:
            'This AI-based preliminary evaluation is NOT a confirmed medical diagnosis. Please consult a qualified specialist for clinical validation.'
        });
      }
    } else {
      // Guest or unauthenticated prediction record
      predictionDoc = {
        _id: 'guest_' + Date.now(),
        symptoms,
        prediction: summaryText,
        riskLevel,
        probability: mlResult ? mlResult.probability : null,
        modelUsed,
        recommendedSpecialization: recommendedSpecialty,
        doctorTier,
        levelReasoning,
        disclaimer:
          'This AI-based preliminary evaluation is NOT a confirmed medical diagnosis. Please consult a qualified specialist for clinical validation.',
        createdAt: new Date().toISOString()
      };
    }

    // Recommended verified doctors ranked by level & within 50 km
    const recommendedDoctors = await getRecommendedDoctorsList({
      specialization: recommendedSpecialty,
      secondarySpecialty,
      riskLevel,
      userLat,
      userLng,
      manualLocation: location,
      limit: 6
    });

    return res.status(201).json({
      success: true,
      message: 'Prediction generated successfully',
      data: {
        prediction: predictionDoc,
        emergencyWarning: triage.isEmergency,
        emergencyNotice: triage.emergencyNotice,
        immediateAction: triage.immediateAction,
        recommendedDoctors
      }
    });
  } catch (error) {
    logger.error('PREDICTION', `Prediction generation error: ${error.message}`);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to generate disease prediction',
      code: error.code || 'PREDICTION_ERROR'
    });
  }
};

// @desc    Get prediction history for logged-in patient
// @route   GET /api/predictions/history
// @access  Private (PATIENT only)
const getPredictionHistory = async (req, res) => {
  try {
    if (!isMongoActive()) {
      const patient = embeddedStore.findPatientByUserId(req.user._id);
      if (!patient) {
        return res.status(200).json({ success: true, count: 0, data: [] });
      }
      const predictions = embeddedStore.getPredictionsByPatientId(patient._id);
      return res.status(200).json({
        success: true,
        count: predictions.length,
        data: predictions
      });
    }

    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    const predictions = await Prediction.find({ patientId: patient._id }).sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      count: predictions.length,
      data: predictions
    });
  } catch (error) {
    logger.error('PREDICTION_HISTORY', `History fetch error: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve prediction history',
      error: error.message
    });
  }
};

// @desc    Get single prediction by ID
// @route   GET /api/predictions/:id
// @access  Private (PATIENT, DOCTOR, ADMIN)
const getPredictionById = async (req, res) => {
  try {
    if (!isMongoActive()) {
      const prediction = embeddedStore.getPredictionById(req.params.id);
      if (!prediction) {
        return res.status(404).json({ success: false, message: 'Prediction record not found' });
      }
      return res.status(200).json({ success: true, data: prediction });
    }

    const prediction = await Prediction.findById(req.params.id).populate({
      path: 'patientId',
      populate: { path: 'userId', select: 'name email' }
    });

    if (!prediction) {
      return res.status(404).json({ success: false, message: 'Prediction record not found' });
    }

    return res.status(200).json({ success: true, data: prediction });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve prediction details',
      error: error.message
    });
  }
};

// @desc    Process patient speech transcript, execute emergency triage, run real AI, and recommend verified doctors within 50 km
// @route   POST /api/predictions/voice-analyze
// @access  Public / Authenticated
const analyzeVoiceSymptoms = async (req, res) => {
  try {
    let speechText = req.body.speechText || req.body.transcript || '';
    const audioBase64 = req.body.audioBase64 || null;
    const audioMimeType = req.body.audioMimeType || 'audio/webm';
    const clientHumanVoiceDetected = req.body.humanVoiceDetected;
    let { language = 'auto', userLat = null, userLng = null, location = null } = req.body;

    if ((!speechText || typeof speechText !== 'string' || !speechText.trim()) && !audioBase64) {
      return res.status(400).json({
        success: false,
        message: 'Please provide patient speech audio or symptom text (Hindi or English)'
      });
    }

    let aiResult = null;

    // 1. If raw human voice audio was captured, try Gemini Multimodal Audio first, then ML Service /transcribe WAV fallback
    if (audioBase64) {
      try {
        aiResult = await analyzeVoiceAudioWithRealAI(audioBase64, audioMimeType, language, speechText);
        if (aiResult.isHumanVoiceDetected === false) {
          return res.status(422).json({
            success: false,
            code: 'NO_HUMAN_VOICE_DETECTED',
            isHumanVoiceDetected: false,
            voiceTone: aiResult.voiceTone || 'non_human_or_unclear',
            message: 'No clear human voice detected in the audio. Please speak your symptoms clearly into the microphone.'
          });
        }
        if (aiResult.transcript && !speechText.trim()) {
          speechText = aiResult.transcript;
        }
        if (aiResult.detectedLanguage && (language === 'auto' || !language)) {
          language = aiResult.detectedLanguage;
        }
      } catch (audioErr) {
        logger.warn('VOICE_AI', `Multimodal audio AI unavailable (${audioErr.message}); trying Python WAV transcription.`);
        if (!speechText.trim()) {
          try {
            const sttRes = await transcribeAudioViaMLService(audioBase64, language);
            if (sttRes && sttRes.transcript) {
              speechText = sttRes.transcript;
              if (sttRes.language && (language === 'auto' || !language)) {
                language = sttRes.language;
              }
              logger.info('VOICE_AI', `WAV Audio transcribed via ML service (${sttRes.engine}): "${speechText}"`);
            }
          } catch (sttErr) {
            logger.warn('VOICE_AI', `WAV transcription failed: ${sttErr.message}`);
            if (sttErr.code === 'NO_SPEECH_RECOGNIZED') {
              return res.status(422).json({
                success: false,
                code: 'NO_SPEECH_RECOGNIZED',
                message: 'Audio received, lekin clear words samajh nahi aaye. Kripya mic ke paas thoda zor aur saaf bolein.'
              });
            }
          }
        }
      }
    }

    if (!speechText || typeof speechText !== 'string' || !speechText.trim()) {
      return res.status(400).json({
        success: false,
        code: 'NO_SPEECH_TRANSCRIPT',
        message: 'Could not detect clear spoken words. Please speak again or type your symptoms.'
      });
    }

    // Auto-detect UP city from speech/text if not provided via GPS
    const detectedSpeechCity = extractLocationFromSpeech(speechText);
    if (detectedSpeechCity && !location) {
      location = detectedSpeechCity;
      logger.info('VOICE_AI', `Auto-detected UP City from patient transcript: ${detectedSpeechCity}`);
    }

    // Auto-detect language if 'auto' or unspecified
    if (!language || language === 'auto') {
      language = /[\u0900-\u097F]/.test(speechText) ||
        /\b(mujhe|mera|meri|mere|hai|hain|mein|me|se|aur|ya|bahut|tez|dard|bukhar|thakan|kamzori|kamjori|sir|sar|gale|peth|pet|chhati|ulti|chakkar|saans|sans|khoon|neel|vajan|wazan|pareshani|problem|din|dino|mahine|subah|raat|khansi|pashina|pasina)\b/i.test(speechText)
          ? 'hi'
          : 'en';
    }

    logger.info('VOICE_AI', 'Voice symptom transcript received', {
      textLength: speechText.length,
      language,
      hasAudioPayload: Boolean(audioBase64),
      clientHumanVoiceDetected: Boolean(clientHumanVoiceDetected),
      hasUserCoords: userLat !== null && userLng !== null
    });

    // 2. Immediate Rules-Based Emergency Clinical Triage
    const triageResult = screenEmergencyTriage(speechText);
    if (triageResult.isEmergency) {
      logger.warn('TRIAGE', 'Emergency red flags detected in patient transcript', {
        categories: triageResult.redFlags.map((r) => r.category)
      });
    }

    // 3. Real AI Text Analysis (Gemini / OpenAI) if not already evaluated via Audio, with Level-Aware Local Fallback
    if (!aiResult) {
      try {
        aiResult = await analyzeSymptomsWithRealAI(speechText, language);
      } catch (aiError) {
        logger.warn('VOICE_AI', `Real AI service unavailable (${aiError.message}). Engaging level-aware bilingual NLP & ML pipeline.`);

        const nlpResult = extractSymptomsFromSpeech(speechText);
        const activeSymptoms = nlpResult.symptoms;
        const detectedSymptoms = nlpResult.detectedList;
        const domainCues = nlpResult.domainCues || [];

        let mlOutput = null;
        try {
          mlOutput = await getMLPrediction(activeSymptoms);
        } catch (mlErr) {
          mlOutput = evaluateEmbeddedMLModel(activeSymptoms);
        }

        // Determine level dynamically from emergency triage, ML risk, severity keywords, and domain cues
        const hasSeverityCue = /\b(severe|extreme|intense|unbearable|continuous|persistent|days|weeks|bahut|tez|zyada|lagatar|gambhir|तेज|बहुत|लगातार|गंभीर)\b/i.test(speechText);
        let computedRisk = triageResult.isEmergency ? 'EMERGENCY' : mlOutput.riskLevel;

        if (!triageResult.isEmergency && computedRisk === 'LOW' && domainCues.length > 0) {
          computedRisk = hasSeverityCue || domainCues.length >= 2 ? 'HIGH' : 'MEDIUM';
        }

        const targetSpecialty = determineRecommendedSpecialization(computedRisk, speechText);
        const secondarySpecialty = getSecondarySpecialtyForLevel(targetSpecialty, computedRisk);
        const doctorTier = getDefaultDoctorTierForLevel(computedRisk);
        const combinedSymptoms = [
          ...detectedSymptoms,
          ...domainCues.map((c) => c.phrase)
        ];

        const bilingualSummary = generateBilingualSummary(
          computedRisk,
          targetSpecialty,
          combinedSymptoms,
          language
        );

        const detectedLabel = combinedSymptoms.length > 0
          ? combinedSymptoms.map((s) => s.replace(/_/g, ' ')).join(', ')
          : 'general clinical observations';

        const levelReasoning = language === 'hi'
          ? `${computedRisk} स्तर के लक्षणों के आधार पर ${targetSpecialty} (${doctorTier}) की अनुशंसा की गई है।`
          : `Classified as ${computedRisk} clinical tier based on reported symptoms, routing to ${targetSpecialty} (${doctorTier}).`;

        aiResult = {
          isHumanVoiceDetected: clientHumanVoiceDetected !== false,
          voiceTone: triageResult.isEmergency ? 'distressed' : (hasSeverityCue ? 'mild_discomfort' : 'calm'),
          transcript: speechText,
          summary: language === 'hi'
            ? `पहचाने गए लक्षण: ${detectedLabel}। AI जोखिम स्तर: ${computedRisk}।`
            : `Detected clinical symptoms: ${detectedLabel}. Risk indication: ${computedRisk}.`,
          triageLevel: triageResult.isEmergency ? 'EMERGENCY' : (computedRisk === 'HIGH' ? 'URGENT' : computedRisk === 'MEDIUM' ? 'ROUTINE' : 'SELF_CARE'),
          riskLevel: computedRisk,
          emergencyWarning: Boolean(triageResult.isEmergency),
          emergencyDetails: triageResult.immediateAction || null,
          recommendedSpecialty: targetSpecialty,
          secondarySpecialty,
          doctorTier,
          levelReasoning,
          clinicalGuidance: language === 'hi'
            ? `आपके ${computedRisk} स्तर के लक्षणों के आधार पर ${targetSpecialty} (${doctorTier}) से परामर्श लेने की सलाह दी जाती है।`
            : `Based on your ${computedRisk} level symptoms, consultation with a ${targetSpecialty} (${doctorTier}) is recommended.`,
          potentialConcernAreas: combinedSymptoms.map((s) => s.replace(/_/g, ' ')),
          warningSignsToMonitor: ['Persistent high fever over 102°F', 'Severe fatigue or dizziness', 'Chest pain, breathing difficulty, or unexplained bleeding'],
          bilingualVoiceText: bilingualSummary.voiceText,
          disclaimer: 'This evaluation is generated using the level-aware Scikit-Learn ML & Bilingual NLP pipeline. It provides preliminary clinical decision support and is not a certified medical diagnosis.',
          provider: `${mlOutput.modelUsed || 'Logistic Regression'} (Level-Aware Bilingual NLP)`
        };
      }
    }

    // 4. Normalize Risk Level, Specialization & Doctor Tier
    const effectiveRiskLevel = triageResult.isEmergency
      ? 'EMERGENCY'
      : normalizeRiskLevel(aiResult.riskLevel, aiResult.triageLevel);
    const targetSpecialty = aiResult.recommendedSpecialty
      ? mapToMedicalSpecialty(aiResult.recommendedSpecialty)
      : determineRecommendedSpecialization(effectiveRiskLevel, speechText);
    const secondarySpecialty = aiResult.secondarySpecialty
      ? mapToMedicalSpecialty(aiResult.secondarySpecialty)
      : getSecondarySpecialtyForLevel(targetSpecialty, effectiveRiskLevel);
    const doctorTier = aiResult.doctorTier || getDefaultDoctorTierForLevel(effectiveRiskLevel);
    const levelReasoning = aiResult.levelReasoning || `Classified as ${effectiveRiskLevel} level -> ${targetSpecialty} (${doctorTier}).`;

    // 5. Predict & Rank Verified Doctors strictly by Level, Specialization, Seniority & Proximity
    const recommendedDoctors = await getRecommendedDoctorsList({
      specialization: targetSpecialty,
      secondarySpecialty,
      riskLevel: effectiveRiskLevel,
      userLat,
      userLng,
      manualLocation: location,
      limit: 4
    });

    let savedRecord = null;

    // 6. If user is logged in as patient, persist record
    if (req.user && req.user.role === 'PATIENT') {
      const predData = {
        symptoms: { rawTranscript: speechText },
        prediction: aiResult.summary,
        riskLevel: effectiveRiskLevel,
        probability: null,
        modelUsed: aiResult.provider,
        recommendedSpecialization: targetSpecialty,
        doctorTier,
        levelReasoning,
        disclaimer: aiResult.disclaimer
      };

      if (!isMongoActive()) {
        let patient = embeddedStore.findPatientByUserId(req.user._id);
        if (!patient) {
          patient = embeddedStore.createPatient({ userId: req.user._id });
        }
        savedRecord = embeddedStore.createPrediction({
          patientId: patient._id,
          ...predData
        });
      } else {
        let patient = await Patient.findOne({ userId: req.user._id });
        if (!patient) {
          patient = await Patient.create({
            userId: req.user._id,
            age: 28,
            gender: 'Other',
            phone: 'N/A',
            address: 'N/A'
          });
        }
        savedRecord = await Prediction.create({
          patientId: patient._id,
          ...predData
        });
      }
    }

    // Structured, validated response matching frontend components
    return res.status(200).json({
      success: true,
      message: 'Voice symptoms processed and analyzed with level-aware AI',
      data: {
        speechText,
        transcript: aiResult.transcript || speechText,
        language,
        isHumanVoiceDetected: aiResult.isHumanVoiceDetected !== false,
        voiceTone: aiResult.voiceTone || (clientHumanVoiceDetected ? 'human_speech' : 'text_only'),
        isEmergency: triageResult.isEmergency || aiResult.emergencyWarning,
        emergencyNotice: triageResult.emergencyNotice || (aiResult.emergencyWarning ? 'Urgent clinical evaluation recommended' : null),
        immediateAction: triageResult.immediateAction || aiResult.emergencyDetails || null,
        emergencyContacts: triageResult.emergencyContacts || null,
        detectedSymptoms: aiResult.potentialConcernAreas || [],
        riskLevel: effectiveRiskLevel,
        triageLevel: triageResult.isEmergency ? 'EMERGENCY' : aiResult.triageLevel,
        prediction: aiResult.summary,
        probability: null,
        modelUsed: aiResult.provider,
        recommendedSpecialization: targetSpecialty,
        secondarySpecialization: secondarySpecialty,
        doctorTier,
        levelReasoning,
        bilingualSummary: {
          title: `AI Health Evaluation: ${effectiveRiskLevel} TIER`,
          voiceText: aiResult.bilingualVoiceText || aiResult.summary,
          advice: aiResult.clinicalGuidance
        },
        aiAnalysis: {
          summary: aiResult.summary,
          triageLevel: triageResult.isEmergency ? 'EMERGENCY' : aiResult.triageLevel,
          riskLevel: effectiveRiskLevel,
          clinicalGuidance: aiResult.clinicalGuidance,
          potentialConcernAreas: aiResult.potentialConcernAreas,
          warningSignsToMonitor: aiResult.warningSignsToMonitor,
          recommendedSpecialty: targetSpecialty,
          secondarySpecialty,
          doctorTier,
          levelReasoning,
          disclaimer: aiResult.disclaimer,
          provider: aiResult.provider,
          processingTimeMs: aiResult.processingTimeMs
        },
        recommendedDoctors,
        savedRecord
      }
    });
  } catch (error) {
    logger.error('VOICE_AI', `Voice Analysis Unhandled Error: ${error.message}`);
    return res.status(error.statusCode || 500).json({
      success: false,
      code: error.code || 'VOICE_ANALYSIS_FAILED',
      message: error.message || 'Failed to process voice symptoms'
    });
  }
};

module.exports = {
  createPrediction,
  getPredictionHistory,
  getPredictionById,
  analyzeVoiceSymptoms
};
