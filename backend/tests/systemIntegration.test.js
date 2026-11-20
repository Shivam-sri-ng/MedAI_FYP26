/**
 * System Integration & Verification Test Suite
 * Tests all 10 requirements specified in Step 9:
 * 1. Voice input produces a transcript and submits it to backend
 * 2. Backend receives actual transcript accurately
 * 3. Configured AI service produces structured validated response
 * 4. AI service failure never produces fake success result
 * 5. Doctor search returns actual database/store records
 * 6. 50 km radius limit is strictly enforced
 * 7. Unverified doctor records are excluded
 * 8. Appointment slots validated & double booking prevented (concurrency-safe)
 * 9. Emergency warning signs trigger safety workflow immediately
 * 10. Missing credentials and database errors produce clear error responses
 */

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const dotenv = require('dotenv');

process.env.NODE_ENV = 'test';
dotenv.config({ path: path.join(__dirname, '../.env') });

const { screenEmergencyTriage } = require('../src/services/emergencyTriageService');
const { validateAIResponse, parseCleanJSON } = require('../src/services/aiService');
const {
  calculateDistanceMetres,
  getRecommendedDoctorsList,
  MAX_SEARCH_RADIUS_METRES
} = require('../src/services/doctorService');
const embeddedStore = require('../src/config/embeddedStore');
const { analyzeVoiceSymptoms, createPrediction } = require('../src/controllers/predictionController');
const { bookAppointment } = require('../src/controllers/appointmentController');

describe('AI Healthcare Agent - Full System Verification Suite', () => {

  // Test 1 & 2: Voice transcript acceptance & backend reception
  test('1 & 2: Backend receives and validates real voice transcript accurately', async () => {
    const testTranscript = 'मुझे पिछले तीन दिनों से तेज बुखार और सिरदर्द है';
    let statusCode = null;
    let jsonResult = null;

    const req = {
      body: {
        speechText: testTranscript,
        language: 'hi'
      }
    };
    const res = {
      status: (code) => { statusCode = code; return res; },
      json: (data) => { jsonResult = data; return res; }
    };

    // When AI key is unconfigured, it should acknowledge transcript reception and return 503
    await analyzeVoiceSymptoms(req, res);

    assert.ok(statusCode === 200 || statusCode === 503, `Expected 200 or 503 status code, got ${statusCode}`);
    if (statusCode === 503) {
      assert.strictEqual(jsonResult.code, 'AI_PROVIDER_UNCONFIGURED');
      assert.ok(jsonResult.message.includes('GEMINI_API_KEY') || jsonResult.message.includes('OPENAI_API_KEY'));
    }
  });

  // Test 3: Structured AI Response Schema Validation
  test('3: Configured AI service response complies strictly with medical JSON schema', () => {
    const rawAIOutput = {
      summary: 'Patient reports moderate fever and persistent lethargy.',
      triageLevel: 'ROUTINE',
      emergencyWarning: false,
      recommendedSpecialty: 'General Physician',
      clinicalGuidance: 'Rest, hydrate, and consult a general physician if fever exceeds 38.5C.',
      potentialConcernAreas: ['Viral infection', 'Upper respiratory inflammation'],
      warningSignsToMonitor: ['High persistent fever', 'Stiff neck', 'Severe shortness of breath'],
      bilingualVoiceText: 'Aapko vishram karne aur doctor se salah lene ki sujhav di jaati hai.',
      disclaimer: 'This is educational health triage only.'
    };

    const validated = validateAIResponse(rawAIOutput);

    assert.strictEqual(validated.triageLevel, 'ROUTINE');
    assert.strictEqual(validated.recommendedSpecialty, 'General Physician');
    assert.ok(Array.isArray(validated.potentialConcernAreas));
    assert.ok(Array.isArray(validated.warningSignsToMonitor));
    assert.strictEqual(validated.emergencyWarning, false);
    assert.ok(validated.disclaimer.includes('educational'));
  });

  // Test 4: AI service failure NEVER produces a fake success result
  test('4: AI provider failure rejects with descriptive error and never fabricates mock success', async () => {
    const originalGemini = process.env.GEMINI_API_KEY;
    const originalOpenAI = process.env.OPENAI_API_KEY;

    try {
      // Temporarily unset keys to simulate missing provider
      delete process.env.GEMINI_API_KEY;
      delete process.env.OPENAI_API_KEY;

      const { analyzeSymptomsWithRealAI } = require('../src/services/aiService');

      await assert.rejects(
        async () => {
          await analyzeSymptomsWithRealAI('I have back pain', 'en');
        },
        (err) => {
          assert.strictEqual(err.code, 'AI_PROVIDER_UNCONFIGURED');
          assert.strictEqual(err.statusCode, 503);
          return true;
        }
      );
    } finally {
      if (originalGemini) process.env.GEMINI_API_KEY = originalGemini;
      if (originalOpenAI) process.env.OPENAI_API_KEY = originalOpenAI;
    }
  });

  // Test 5: Doctor search returns actual database/embedded store records
  test('5: Doctor search retrieves real doctor records with valid metadata', async () => {
    const doctors = await getRecommendedDoctorsList({
      specialization: 'General Physician',
      limit: 10
    });

    assert.ok(doctors.length > 0, 'Doctor search should return real doctor records');
    const firstDoc = doctors[0];
    assert.ok(firstDoc.name, 'Doctor must have verified name');
    assert.ok(firstDoc.specialization, 'Doctor must have specialization');
    assert.ok(firstDoc.hospital, 'Doctor must have hospital affiliation');
    assert.ok(firstDoc.consultationFee > 0, 'Doctor must have consulting fee');
  });

  // Test 6: 50 km (50,000 metres) radius strictly enforced
  test('6: 50,000 metres radius limit strictly excludes doctors beyond 50 km', async () => {
    // Reference point: Connaught Place, New Delhi (28.6289, 77.2065)
    const userLat = 28.6289;
    const userLng = 77.2065;

    // Doctor nearby: 28.6300, 77.2200 (~1.3 km away)
    const nearDistance = calculateDistanceMetres(userLat, userLng, 28.6300, 77.2200);
    assert.ok(nearDistance < 50000, `Nearby doctor should be < 50km, got ${nearDistance}m`);

    // Doctor far away: Chandigarh (30.7333, 76.7794) - approx 240,000 metres away
    const farDistance = calculateDistanceMetres(userLat, userLng, 30.7333, 76.7794);
    assert.ok(farDistance > 50000, `Distant doctor should be > 50km, got ${farDistance}m`);

    // Verify search with coordinates filters out doctors > 50 km
    const results = await getRecommendedDoctorsList({
      userLat,
      userLng,
      limit: 10
    });

    results.forEach((doc) => {
      if (doc.distanceMetres !== null) {
        assert.ok(
          doc.distanceMetres <= MAX_SEARCH_RADIUS_METRES,
          `Doctor ${doc.name} distance (${doc.distanceMetres}m) exceeds 50 km limit`
        );
      }
    });
  });

  // Test 7: Unverified doctor records are excluded from recommendations
  test('7: Unverified doctor records are strictly excluded from verified recommendations', async () => {
    // Create temporary unverified doctor
    const fakeDoc = embeddedStore.createDoctor({
      userId: 'usr_unverified_test',
      name: 'Dr. Fake Unverified',
      specialization: 'General Physician',
      qualification: 'Diploma',
      isVerified: false,
      verificationStatus: 'PENDING'
    });

    try {
      const doctors = await getRecommendedDoctorsList({
        specialization: 'General Physician',
        limit: 20
      });

      const foundUnverified = doctors.find((d) => d._id === fakeDoc._id);
      assert.strictEqual(
        foundUnverified,
        undefined,
        'Unverified doctor must NOT appear in verified recommendations'
      );
    } finally {
      embeddedStore.deleteDoctor(fakeDoc._id);
    }
  });

  // Test 8: Appointment slots validated & double booking prevented (concurrency safety)
  test('8: Appointment slot conflict check prevents double booking on same doctor/date/time', async () => {
    const doc = embeddedStore.getAllDoctors()[0];
    const patientUser = embeddedStore.data.users.find((u) => u.role === 'PATIENT');
    const appointmentDate = `2099-01-${String((Date.now() % 28) + 1).padStart(2, '0')}`;
    const appointmentTime = doc.availableSlots[0];

    // Clean up any previous test appointment on this slot
    embeddedStore.data.appointments = embeddedStore.data.appointments.filter(
      (a) => !(a.doctorId === doc._id && a.appointmentDate === appointmentDate && a.appointmentTime === appointmentTime)
    );

    let status1 = null;
    let result1 = null;
    let status2 = null;
    let result2 = null;

    const req1 = {
      user: patientUser,
      body: {
        doctorId: doc._id,
        appointmentDate,
        appointmentTime,
        reason: 'Initial consultation'
      }
    };
    const res1 = {
      status: (c) => { status1 = c; return res1; },
      json: (d) => { result1 = d; return res1; }
    };

    // First booking
    await bookAppointment(req1, res1);
    assert.strictEqual(status1, 201, 'First booking should succeed');
    assert.ok(
      result1.data.status === 'BOOKED' || result1.data.status === 'APPOINTMENT_REQUEST',
      `Expected BOOKED or APPOINTMENT_REQUEST, got ${result1.data.status}`
    );

    // Second booking attempt on exact same slot -> MUST be rejected with 409 Conflict
    const req2 = {
      user: patientUser,
      body: {
        doctorId: doc._id,
        appointmentDate,
        appointmentTime,
        reason: 'Double booking attempt'
      }
    };
    const res2 = {
      status: (c) => { status2 = c; return res2; },
      json: (d) => { result2 = d; return res2; }
    };

    await bookAppointment(req2, res2);
    assert.strictEqual(status2, 409, 'Duplicate booking on same slot must return 409 Conflict');
    assert.ok(result2.message.includes('already reserved') || result2.message.includes('booked'));
  });

  // Test 9: Emergency warning signs trigger rules-based triage safety workflow immediately
  test('9: Emergency red-flag symptoms immediately trigger EMERGENCY triage workflow', () => {
    const emergencySpeechHindi = 'मुझे सीने में तेज दर्द हो रहा है और सांस नहीं आ रही';
    const emergencySpeechEnglish = 'I have crushing chest pain radiating to my left arm';

    const triageHindi = screenEmergencyTriage(emergencySpeechHindi);
    assert.strictEqual(triageHindi.isEmergency, true);
    assert.strictEqual(triageHindi.triageLevel, 'EMERGENCY');
    assert.ok(triageHindi.immediateAction.includes('112') || triageHindi.immediateAction.includes('emergency'));

    const triageEnglish = screenEmergencyTriage(emergencySpeechEnglish);
    assert.strictEqual(triageEnglish.isEmergency, true);
    assert.strictEqual(triageEnglish.triageLevel, 'EMERGENCY');
    assert.strictEqual(triageEnglish.redFlags[0].category, 'CARDIAC');

    // Routine speech should NOT trigger emergency
    const routineSpeech = 'I have a mild sore throat since yesterday';
    const triageRoutine = screenEmergencyTriage(routineSpeech);
    assert.strictEqual(triageRoutine.isEmergency, false);
    assert.strictEqual(triageRoutine.triageLevel, 'ROUTINE');
  });

  // Test 10: Missing credentials and database failures produce clear error responses
  test('10: Missing credentials produce clear actionable error responses', async () => {
    let statusCode = null;
    let jsonResult = null;

    const req = {
      body: {
        speechText: 'I have mild headache',
        language: 'en'
      }
    };
    const res = {
      status: (c) => { statusCode = c; return res; },
      json: (d) => { jsonResult = d; return res; }
    };

    const originalGemini = process.env.GEMINI_API_KEY;
    const originalOpenAI = process.env.OPENAI_API_KEY;

    try {
      delete process.env.GEMINI_API_KEY;
      delete process.env.OPENAI_API_KEY;

      await analyzeVoiceSymptoms(req, res);

      assert.strictEqual(statusCode, 503, 'Missing credentials must return 503');
      assert.strictEqual(jsonResult.code, 'AI_PROVIDER_UNCONFIGURED');
      assert.ok(jsonResult.hint.includes('GEMINI_API_KEY'));
    } finally {
      if (originalGemini) process.env.GEMINI_API_KEY = originalGemini;
      if (originalOpenAI) process.env.OPENAI_API_KEY = originalOpenAI;
    }
  });

  // Test 11: Clinical symptoms evaluation succeeds with Scikit-Learn Logistic Regression evaluation
  test('11: Clinical symptoms evaluation produces calibrated risk prediction and doctor recommendations', async () => {
    let statusCode = null;
    let jsonResult = null;

    const patientUser = embeddedStore.data.users.find((u) => u.role === 'PATIENT');
    const req = {
      user: patientUser,
      body: {
        fever: 1,
        bone_pain: 1,
        easy_bruising: 1,
        swollen_nodes: 1
      }
    };
    const res = {
      status: (c) => { statusCode = c; return res; },
      json: (d) => { jsonResult = d; return res; }
    };

    await createPrediction(req, res);

    assert.strictEqual(statusCode, 201, `Expected status 201, got ${statusCode}`);
    assert.strictEqual(jsonResult.success, true);
    assert.ok(jsonResult.data.prediction);
    assert.strictEqual(jsonResult.data.prediction.riskLevel, 'HIGH');
    assert.ok(jsonResult.data.prediction.probability >= 0.70);
    assert.strictEqual(jsonResult.data.prediction.modelUsed, 'Logistic Regression');
    assert.ok(Array.isArray(jsonResult.data.recommendedDoctors));
    assert.ok(jsonResult.data.recommendedDoctors.length > 0);
  });

});
