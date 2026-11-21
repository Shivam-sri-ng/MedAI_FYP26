const Prediction = require('../models/Prediction');
const Patient = require('../models/Patient');
const { isMongoActive } = require('../config/db');
const embeddedStore = require('../config/embeddedStore');
const { getMLPrediction, evaluateEmbeddedMLModel } = require('../services/predictionService');
const {
  getRecommendedDoctorsList,
  mapToMedicalSpecialty,
  determineRecommendedSpecialization
} = require('../services/doctorService');
const { analyzeSymptomsWithRealAI } = require('../services/aiService');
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
      recommendedSpecialty = determineRecommendedSpecialization(riskLevel);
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
          riskLevel = triage.isEmergency ? 'HIGH' : aiOutput.triageLevel;
          recommendedSpecialty = aiOutput.recommendedSpecialty;
          summaryText = aiOutput.summary;
        } catch (aiErr) {
          logger.warn('PREDICTION', `Real AI fallback failed (${aiErr.message}), falling back to embedded Scikit-Learn model.`);
          mlResult = evaluateEmbeddedMLModel(symptoms);
          modelUsed = mlResult.modelUsed;
          riskLevel = triage.isEmergency ? 'HIGH' : mlResult.riskLevel;
          recommendedSpecialty = determineRecommendedSpecialization(riskLevel);
          summaryText = mlResult.prediction;
        }
      } else {
        // Fallback to embedded Scikit-Learn Logistic Regression pipeline
        logger.info('PREDICTION', 'Evaluating via embedded Scikit-Learn Logistic Regression model.');
        mlResult = evaluateEmbeddedMLModel(symptoms);
        modelUsed = mlResult.modelUsed;
        riskLevel = triage.isEmergency ? 'HIGH' : mlResult.riskLevel;
        recommendedSpecialty = determineRecommendedSpecialization(riskLevel);
        summaryText = mlResult.prediction;
      }
    }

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
        disclaimer:
          'This AI-based preliminary evaluation is NOT a confirmed medical diagnosis. Please consult a qualified specialist for clinical validation.',
        createdAt: new Date().toISOString()
      };
    }

    // Recommended verified doctors within 50 km
    const recommendedDoctors = await getRecommendedDoctorsList({
      specialization: recommendedSpecialty,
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
    const speechText = req.body.speechText || req.body.transcript;
    let { language = 'auto', userLat = null, userLng = null, location = null } = req.body;

    if (!speechText || typeof speechText !== 'string' || !speechText.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide patient speech or text (Hindi or English)'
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
      autoDetected: req.body.language === 'auto' || !req.body.language,
      hasUserCoords: userLat !== null && userLng !== null
    });

    // 1. Immediate Rules-Based Emergency Clinical Triage
    const triageResult = screenEmergencyTriage(speechText);
    if (triageResult.isEmergency) {
      logger.warn('TRIAGE', 'Emergency red flags detected in patient transcript', {
        categories: triageResult.redFlags.map((r) => r.category)
      });
    }

    // 2. Real AI Service Analysis (Gemini / OpenAI) with automatic Bilingual NLP + Scikit-Learn fallback
    let aiResult = null;
    try {
      aiResult = await analyzeSymptomsWithRealAI(speechText, language);
    } catch (aiError) {
      logger.warn('VOICE_AI', `Real AI service unavailable (${aiError.message}). Seamlessly engaging local bilingual NLP & ML inference pipeline.`);

      // Extract clinical symptoms directly from Hindi / English / Hinglish speech text
      const nlpResult = extractSymptomsFromSpeech(speechText);
      const activeSymptoms = nlpResult.symptoms;
      const detectedSymptoms = nlpResult.detectedList;

      // Evaluate risk via ML microservice or local embedded Scikit-Learn Logistic Regression
      let mlOutput = null;
      try {
        mlOutput = await getMLPrediction(activeSymptoms);
      } catch (mlErr) {
        mlOutput = evaluateEmbeddedMLModel(activeSymptoms);
      }

      const riskLevel = triageResult.isEmergency ? 'HIGH' : mlOutput.riskLevel;
      const targetSpecialty = determineRecommendedSpecialization(riskLevel);
      const bilingualSummary = generateBilingualSummary(
        riskLevel,
        targetSpecialty,
        detectedSymptoms,
        language
      );

      const detectedLabel = detectedSymptoms.length > 0
        ? detectedSymptoms.map((s) => s.replace(/_/g, ' ')).join(', ')
        : 'general clinical observations';

      aiResult = {
        summary: language === 'hi'
          ? `पहचाने गए लक्षण: ${detectedLabel}। AI जोखिम स्तर: ${riskLevel}।`
          : `Detected clinical symptoms: ${detectedLabel}. Risk indication: ${riskLevel}.`,
        triageLevel: triageResult.isEmergency ? 'EMERGENCY' : riskLevel,
        emergencyWarning: Boolean(triageResult.isEmergency),
        emergencyDetails: triageResult.immediateAction || null,
        recommendedSpecialty: targetSpecialty,
        clinicalGuidance: language === 'hi'
          ? `आपके लक्षणों के आधार पर ${targetSpecialty} से परामर्श लेने की सलाह दी जाती है। कृपया अधिक विश्राम करें और पानी पिएं।`
          : `Based on your reported symptoms, clinical consultation with a ${targetSpecialty} is recommended for comprehensive assessment.`,
        potentialConcernAreas: detectedSymptoms.map((s) => s.replace(/_/g, ' ')),
        warningSignsToMonitor: ['Persistent high fever over 102°F', 'Severe fatigue', 'Unexplained bruising or bleeding'],
        bilingualVoiceText: bilingualSummary.voiceText,
        disclaimer: 'This evaluation is generated using the trained Scikit-Learn ML pipeline with bilingual NLP symptom extraction. It provides preliminary clinical decision support and is not a certified medical diagnosis.',
        provider: `${mlOutput.modelUsed || 'Logistic Regression'} (Bilingual NLP Engine)`
      };
    }

    // 3. Recommended Specialty Mapping
    const targetSpecialty = mapToMedicalSpecialty(aiResult.recommendedSpecialty);

    // 4. Fetch Verified Doctors within 50 km (50,000 metres)
    const recommendedDoctors = await getRecommendedDoctorsList({
      specialization: targetSpecialty,
      userLat,
      userLng,
      manualLocation: location,
      limit: 4
    });

    let savedRecord = null;

    // 5. If user is logged in as patient, persist record
    if (req.user && req.user.role === 'PATIENT') {
      const predData = {
        symptoms: { rawTranscript: speechText },
        prediction: aiResult.summary,
        riskLevel: triageResult.isEmergency ? 'HIGH' : aiResult.triageLevel,
        probability: null, // We do NOT invent false probabilities
        modelUsed: aiResult.provider,
        recommendedSpecialization: targetSpecialty,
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
      message: 'Voice symptoms processed and analyzed with real AI',
      data: {
        speechText,
        language,
        isEmergency: triageResult.isEmergency || aiResult.emergencyWarning,
        emergencyNotice: triageResult.emergencyNotice || (aiResult.emergencyWarning ? 'Urgent clinical evaluation recommended' : null),
        immediateAction: triageResult.immediateAction || aiResult.emergencyDetails || null,
        emergencyContacts: triageResult.emergencyContacts || null,
        detectedSymptoms: aiResult.potentialConcernAreas || [],
        riskLevel: triageResult.isEmergency ? 'HIGH' : aiResult.triageLevel,
        prediction: aiResult.summary,
        probability: null,
        modelUsed: aiResult.provider,
        recommendedSpecialization: targetSpecialty,
        bilingualSummary: {
          title: `AI Health Evaluation: ${triageResult.isEmergency ? 'EMERGENCY' : aiResult.triageLevel} TIER`,
          voiceText: aiResult.bilingualVoiceText || aiResult.summary,
          advice: aiResult.clinicalGuidance
        },
        aiAnalysis: {
          summary: aiResult.summary,
          triageLevel: triageResult.isEmergency ? 'EMERGENCY' : aiResult.triageLevel,
          clinicalGuidance: aiResult.clinicalGuidance,
          potentialConcernAreas: aiResult.potentialConcernAreas,
          warningSignsToMonitor: aiResult.warningSignsToMonitor,
          recommendedSpecialty: targetSpecialty,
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
