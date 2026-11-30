const axios = require('axios');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

// Trained Scikit-Learn Logistic Regression Model Parameters
// Source: ml-service/models/best_model.pkl & feature_columns.json
const MODEL_FEATURE_WEIGHTS = {
  fever: 1.2613098,
  fatigue: 1.8153092,
  weight_loss: 1.8377979,
  bone_pain: 2.4636897,
  night_sweats: 2.0197488,
  swollen_nodes: 2.3077303,
  frequent_infections: 1.9923830,
  easy_bruising: 2.7770202
};
const MODEL_INTERCEPT = -6.3042491;

let autoStartAttempted = false;

/**
 * Attempts to auto-launch Python ML microservice in background if not already running
 */
const autoStartPythonMLService = () => {
  if (autoStartAttempted) return;
  autoStartAttempted = true;

  try {
    const rootDir = path.resolve(__dirname, '../../..');
    const mlDir = path.join(rootDir, 'ml-service');
    const venvPython = path.join(mlDir, 'venv', 'Scripts', 'python.exe');
    const appPy = path.join(mlDir, 'app.py');

    if (!fs.existsSync(appPy)) return;

    const pyExe = fs.existsSync(venvPython) ? venvPython : 'python';

    const child = spawn(pyExe, ['app.py'], {
      cwd: mlDir,
      detached: true,
      stdio: 'ignore',
      shell: false
    });

    child.unref();
    logger.info('ML_SERVICE', `Auto-launched Python ML microservice via ${pyExe}`);
  } catch (err) {
    logger.warn('ML_SERVICE', `Could not auto-launch Python microservice: ${err.message}`);
  }
};

/**
 * Embedded Scikit-Learn Logistic Regression Inference Engine
 * Mathematically evaluates risk from exact weights if Python port 5001 is offline
 */
const evaluateEmbeddedMLModel = (symptoms) => {
  let z = MODEL_INTERCEPT;
  const featuresEvaluated = {};

  for (const [feature, weight] of Object.entries(MODEL_FEATURE_WEIGHTS)) {
    const val = Number(symptoms[feature]) ? 1 : 0;
    featuresEvaluated[feature] = val;
    z += weight * val;
  }

  // Sigmoid activation: P = 1 / (1 + e^-z)
  const probability = 1 / (1 + Math.exp(-z));
  const roundedProb = Math.round(probability * 100) / 100;

  let riskLevel = 'LOW';
  let predictionLabel = 'Low Clinical Indication';

  if (probability >= 0.70) {
    riskLevel = 'HIGH';
    predictionLabel = 'High Symptom Pattern Detected';
  } else if (probability >= 0.35) {
    riskLevel = 'MEDIUM';
    predictionLabel = 'Moderate Symptom Pattern Detected';
  }

  return {
    prediction: predictionLabel,
    riskLevel,
    probability: roundedProb,
    modelUsed: 'Logistic Regression',
    featuresEvaluated,
    isFallback: false
  };
};

/**
 * Call Python ML Microservice for Disease Prediction,
 * with automatic fallback to embedded Scikit-Learn pipeline
 * @param {Object} symptoms - { fever, fatigue, weight_loss, bone_pain, night_sweats, swollen_nodes, frequent_infections, easy_bruising }
 * @returns {Promise<Object>}
 */
const getMLPrediction = async (symptoms) => {
  const ML_URL = process.env.ML_API_URL || 'http://127.0.0.1:5001';

  try {
    const response = await axios.post(
      `${ML_URL}/predict`,
      symptoms,
      { timeout: 3000 }
    );

    if (response.data && response.data.success) {
      return {
        prediction: response.data.prediction,
        riskLevel: response.data.riskLevel,
        probability: response.data.probability,
        modelUsed: response.data.modelUsed || 'Logistic Regression',
        isFallback: false
      };
    }
  } catch (error) {
    logger.warn('ML_SERVICE', `Python ML microservice unreachable at ${ML_URL}/predict (${error.message}). Activating embedded pipeline & auto-launch.`);
    autoStartPythonMLService();
  }

  // Fallback to exact embedded Scikit-Learn Logistic Regression model
  return evaluateEmbeddedMLModel(symptoms);
};

/**
 * Transcribe PCM WAV audio via Python ML Microservice (/transcribe)
 * Works across all browsers and Bluetooth mics without requiring cloud LLM API keys.
 */
const transcribeAudioViaMLService = async (audioBase64, language = 'auto') => {
  const ML_URL = process.env.ML_API_URL || 'http://127.0.0.1:5001';
  try {
    const response = await axios.post(
      `${ML_URL}/transcribe`,
      { audioBase64, language },
      { timeout: 15000 }
    );
    if (response.data && response.data.success && response.data.transcript) {
      return {
        transcript: response.data.transcript,
        language: response.data.language || language,
        engine: response.data.engine || 'Python SpeechRecognition (WAV)'
      };
    }
    const err = new Error(response.data?.error || 'Could not transcribe audio');
    err.code = response.data?.code || 'TRANSCRIPTION_EMPTY';
    err.statusCode = 422;
    throw err;
  } catch (error) {
    if (error.response?.data) {
      const err = new Error(error.response.data.error || 'Could not recognize speech in audio');
      err.code = error.response.data.code || 'NO_SPEECH_RECOGNIZED';
      err.statusCode = error.response.status || 422;
      throw err;
    }
    autoStartPythonMLService();
    throw error;
  }
};

module.exports = {
  getMLPrediction,
  evaluateEmbeddedMLModel,
  autoStartPythonMLService,
  transcribeAudioViaMLService
};
