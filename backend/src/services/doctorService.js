const Doctor = require('../models/Doctor');
const { isMongoActive } = require('../config/db');
const embeddedStore = require('../config/embeddedStore');
const logger = require('../utils/logger');

const MAX_SEARCH_RADIUS_METRES = 50000; // 50 km strictly enforced local threshold

// Comprehensive Uttar Pradesh & NCR City / District Geocoding Dictionary (All 75 Districts & Regional Hubs)
const KNOWN_CITY_COORDINATES = {
  // NCR & Western UP
  'ghaziabad': { lat: 28.6692, lng: 77.4538, name: 'Ghaziabad, Uttar Pradesh' },
  'ghazibad': { lat: 28.6692, lng: 77.4538, name: 'Ghaziabad, Uttar Pradesh' },
  'sahibabad': { lat: 28.6720, lng: 77.3480, name: 'Sahibabad, Ghaziabad, Uttar Pradesh' },
  'modinagar': { lat: 28.8317, lng: 77.5831, name: 'Modinagar, Ghaziabad, Uttar Pradesh' },
  'muradnagar': { lat: 28.7750, lng: 77.5020, name: 'Muradnagar, Ghaziabad, Uttar Pradesh' },
  'loni': { lat: 28.7510, lng: 77.2890, name: 'Loni, Ghaziabad, Uttar Pradesh' },
  'noida': { lat: 28.5355, lng: 77.3910, name: 'Noida, Gautam Buddha Nagar, Uttar Pradesh' },
  'greater noida': { lat: 28.4744, lng: 77.5040, name: 'Greater Noida, Uttar Pradesh' },
  'meerut': { lat: 28.9845, lng: 77.7064, name: 'Meerut, Uttar Pradesh' },
  'hapur': { lat: 28.7306, lng: 77.7759, name: 'Hapur, Uttar Pradesh' },
  'bulandshahr': { lat: 28.4069, lng: 77.8498, name: 'Bulandshahr, Uttar Pradesh' },
  'baghpat': { lat: 28.9444, lng: 77.2241, name: 'Baghpat, Uttar Pradesh' },
  'muzaffarnagar': { lat: 29.4727, lng: 77.7085, name: 'Muzaffarnagar, Uttar Pradesh' },
  'saharanpur': { lat: 29.9640, lng: 77.5460, name: 'Saharanpur, Uttar Pradesh' },
  'shamli': { lat: 29.4494, lng: 77.3090, name: 'Shamli, Uttar Pradesh' },

  // Central UP Hubs
  'lucknow': { lat: 26.8467, lng: 80.9462, name: 'Lucknow, Uttar Pradesh' },
  'lko': { lat: 26.8467, lng: 80.9462, name: 'Lucknow, Uttar Pradesh' },
  'kanpur': { lat: 26.4499, lng: 80.3319, name: 'Kanpur, Uttar Pradesh' },
  'kanpur nagar': { lat: 26.4499, lng: 80.3319, name: 'Kanpur, Uttar Pradesh' },
  'kanpur dehat': { lat: 26.3980, lng: 79.9480, name: 'Kanpur Dehat, Uttar Pradesh' },
  'unnao': { lat: 26.5453, lng: 80.4878, name: 'Unnao, Uttar Pradesh' },
  'raebareli': { lat: 26.2298, lng: 81.2415, name: 'Raebareli, Uttar Pradesh' },
  'barabanki': { lat: 26.9269, lng: 81.1834, name: 'Barabanki, Uttar Pradesh' },
  'sitapur': { lat: 27.5684, lng: 80.6806, name: 'Sitapur, Uttar Pradesh' },
  'hardoi': { lat: 27.3989, lng: 80.1313, name: 'Hardoi, Uttar Pradesh' },
  'lakhimpur': { lat: 27.9466, lng: 80.7787, name: 'Lakhimpur Kheri, Uttar Pradesh' },
  'lakhimpur kheri': { lat: 27.9466, lng: 80.7787, name: 'Lakhimpur Kheri, Uttar Pradesh' },
  'fatehpur': { lat: 25.9272, lng: 80.8130, name: 'Fatehpur, Uttar Pradesh' },

  // Eastern UP (Purvanchal & Awadh)
  'varanasi': { lat: 25.3176, lng: 82.9739, name: 'Varanasi, Uttar Pradesh' },
  'banaras': { lat: 25.3176, lng: 82.9739, name: 'Varanasi, Uttar Pradesh' },
  'kashi': { lat: 25.3176, lng: 82.9739, name: 'Varanasi, Uttar Pradesh' },
  'prayagraj': { lat: 25.4358, lng: 81.8463, name: 'Prayagraj, Uttar Pradesh' },
  'allahabad': { lat: 25.4358, lng: 81.8463, name: 'Prayagraj, Uttar Pradesh' },
  'gorakhpur': { lat: 26.7606, lng: 83.3732, name: 'Gorakhpur, Uttar Pradesh' },
  'ayodhya': { lat: 26.7922, lng: 82.1998, name: 'Ayodhya, Uttar Pradesh' },
  'faizabad': { lat: 26.7780, lng: 82.1460, name: 'Ayodhya, Uttar Pradesh' },
  'sultanpur': { lat: 26.2648, lng: 82.0727, name: 'Sultanpur, Uttar Pradesh' },
  'amethi': { lat: 26.1558, lng: 81.8143, name: 'Amethi, Uttar Pradesh' },
  'pratapgarh': { lat: 25.8974, lng: 81.9472, name: 'Pratapgarh, Uttar Pradesh' },
  'jaunpur': { lat: 25.7464, lng: 82.6837, name: 'Jaunpur, Uttar Pradesh' },
  'azamgarh': { lat: 26.0738, lng: 83.1859, name: 'Azamgarh, Uttar Pradesh' },
  'mau': { lat: 25.9417, lng: 83.5611, name: 'Mau, Uttar Pradesh' },
  'ballia': { lat: 25.7581, lng: 84.1497, name: 'Ballia, Uttar Pradesh' },
  'ghazipur': { lat: 25.5840, lng: 83.5770, name: 'Ghazipur, Uttar Pradesh' },
  'deoria': { lat: 26.5024, lng: 83.7791, name: 'Deoria, Uttar Pradesh' },
  'kushinagar': { lat: 26.7408, lng: 83.8890, name: 'Kushinagar, Uttar Pradesh' },
  'basti': { lat: 26.8140, lng: 82.7630, name: 'Basti, Uttar Pradesh' },
  'sant kabir nagar': { lat: 26.7820, lng: 83.0250, name: 'Sant Kabir Nagar, Uttar Pradesh' },
  'siddharthnagar': { lat: 27.2917, lng: 82.8125, name: 'Siddharthnagar, Uttar Pradesh' },
  'maharajganj': { lat: 27.1479, lng: 83.5611, name: 'Maharajganj, Uttar Pradesh' },
  'gonda': { lat: 27.1337, lng: 81.9619, name: 'Gonda, Uttar Pradesh' },
  'bahraich': { lat: 27.5750, lng: 81.5947, name: 'Bahraich, Uttar Pradesh' },
  'shravasti': { lat: 27.7025, lng: 82.0464, name: 'Shravasti, Uttar Pradesh' },
  'balrampur': { lat: 27.4287, lng: 82.1793, name: 'Balrampur, Uttar Pradesh' },
  'mirzapur': { lat: 25.1460, lng: 82.5690, name: 'Mirzapur, Uttar Pradesh' },
  'sonbhadra': { lat: 24.6860, lng: 83.0670, name: 'Sonbhadra, Uttar Pradesh' },
  'bhadohi': { lat: 25.3956, lng: 82.5685, name: 'Bhadohi, Uttar Pradesh' },
  'chandauli': { lat: 25.2608, lng: 83.2662, name: 'Chandauli, Uttar Pradesh' },
  'kaushambi': { lat: 25.5310, lng: 81.4250, name: 'Kaushambi, Uttar Pradesh' },

  // Braj, Rohilkhand & Western Regional
  'agra': { lat: 27.1767, lng: 78.0081, name: 'Agra, Uttar Pradesh' },
  'mathura': { lat: 27.4924, lng: 77.6737, name: 'Mathura, Uttar Pradesh' },
  'aligarh': { lat: 27.8974, lng: 78.0880, name: 'Aligarh, Uttar Pradesh' },
  'firozabad': { lat: 27.1593, lng: 78.3957, name: 'Firozabad, Uttar Pradesh' },
  'mainpuri': { lat: 27.2289, lng: 79.0252, name: 'Mainpuri, Uttar Pradesh' },
  'etawah': { lat: 26.7769, lng: 79.0232, name: 'Etawah, Uttar Pradesh' },
  'farrukhabad': { lat: 27.3826, lng: 79.5830, name: 'Farrukhabad, Uttar Pradesh' },
  'kannauj': { lat: 27.0543, lng: 79.9142, name: 'Kannauj, Uttar Pradesh' },
  'auraiya': { lat: 26.4670, lng: 79.5160, name: 'Auraiya, Uttar Pradesh' },
  'kasganj': { lat: 27.8083, lng: 78.6465, name: 'Kasganj, Uttar Pradesh' },
  'hathras': { lat: 27.5968, lng: 78.0518, name: 'Hathras, Uttar Pradesh' },
  'bareilly': { lat: 28.3670, lng: 79.4304, name: 'Bareilly, Uttar Pradesh' },
  'badaun': { lat: 28.0355, lng: 79.1234, name: 'Badaun, Uttar Pradesh' },
  'pilibhit': { lat: 28.6315, lng: 79.8044, name: 'Pilibhit, Uttar Pradesh' },
  'shahjahanpur': { lat: 27.8805, lng: 79.9120, name: 'Shahjahanpur, Uttar Pradesh' },
  'moradabad': { lat: 28.8351, lng: 78.7733, name: 'Moradabad, Uttar Pradesh' },
  'rampur': { lat: 28.8093, lng: 79.0264, name: 'Rampur, Uttar Pradesh' },
  'sambhal': { lat: 28.5835, lng: 78.5714, name: 'Sambhal, Uttar Pradesh' },
  'amroha': { lat: 28.9044, lng: 78.4678, name: 'Amroha, Uttar Pradesh' },
  'bijnor': { lat: 29.3732, lng: 78.1358, name: 'Bijnor, Uttar Pradesh' },

  // Bundelkhand Hubs
  'jhansi': { lat: 25.4484, lng: 78.5685, name: 'Jhansi, Uttar Pradesh' },
  'lalitpur': { lat: 24.6908, lng: 78.4116, name: 'Lalitpur, Uttar Pradesh' },
  'jalaun': { lat: 25.9898, lng: 79.4522, name: 'Jalaun, Uttar Pradesh' },
  'orai': { lat: 25.9898, lng: 79.4522, name: 'Orai, Jalaun, Uttar Pradesh' },
  'banda': { lat: 25.4754, lng: 80.3347, name: 'Banda, Uttar Pradesh' },
  'chitrakoot': { lat: 25.2078, lng: 80.8986, name: 'Chitrakoot, Uttar Pradesh' },
  'hamirpur': { lat: 25.9554, lng: 80.1507, name: 'Hamirpur, Uttar Pradesh' },
  'mahoba': { lat: 25.2934, lng: 79.8722, name: 'Mahoba, Uttar Pradesh' },

  // National Capital Region
  'delhi': { lat: 28.6139, lng: 77.2090, name: 'Delhi NCR' },
  'new delhi': { lat: 28.6139, lng: 77.2090, name: 'New Delhi' },
  'ncr': { lat: 28.6139, lng: 77.2090, name: 'Delhi NCR' },
  'gurugram': { lat: 28.4595, lng: 77.0266, name: 'Gurugram, Haryana' },
  'gurgaon': { lat: 28.4595, lng: 77.0266, name: 'Gurugram, Haryana' },
  'faridabad': { lat: 28.4089, lng: 77.3178, name: 'Faridabad, Haryana' }
};

/**
 * Haversine formula to calculate great-circle distance between two GPS coordinates in metres
 * @param {number} lat1
 * @param {number} lon1
 * @param {number} lat2
 * @param {number} lon2
 * @returns {number} distance in metres
 */
const calculateDistanceMetres = (lat1, lon1, lat2, lon2) => {
  if (
    lat1 === null || lat1 === undefined ||
    lon1 === null || lon1 === undefined ||
    lat2 === null || lat2 === undefined ||
    lon2 === null || lon2 === undefined
  ) {
    return null;
  }

  const numLat1 = Number(lat1);
  const numLon1 = Number(lon1);
  const numLat2 = Number(lat2);
  const numLon2 = Number(lon2);

  if (isNaN(numLat1) || isNaN(numLon1) || isNaN(numLat2) || isNaN(numLon2)) {
    return null;
  }

  const R = 6371000; // Radius of Earth in metres
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(numLat2 - numLat1);
  const dLon = toRad(numLon2 - numLon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(numLat1)) *
      Math.cos(toRad(numLat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
};

/**
 * Maps a clinical concern or AI recommendation to a recognized medical specialty
 * @param {string} rawSpecialty
 * @returns {string} normalized specialty name
 */
const mapToMedicalSpecialty = (rawSpecialty) => {
  if (!rawSpecialty || typeof rawSpecialty !== 'string') {
    return 'General Physician';
  }

  const clean = rawSpecialty.toLowerCase();
  if (clean.includes('hematolog') || clean.includes('blood') || clean.includes('hema')) return 'Hematologist';
  if (clean.includes('oncolog') || clean.includes('cancer') || clean.includes('tumor')) return 'Oncologist';
  if (clean.includes('patholog') || clean.includes('biopsy') || clean.includes('lab')) return 'Pathologist';
  if (clean.includes('cardio') || clean.includes('heart')) return 'Cardiologist';
  if (clean.includes('pulmon') || clean.includes('chest') || clean.includes('lung') || clean.includes('respirat')) return 'Pulmonologist';
  if (clean.includes('neuro') || clean.includes('brain') || clean.includes('nerve')) return 'Neurologist';
  if (clean.includes('ortho') || clean.includes('bone') || clean.includes('joint')) return 'Orthopedic';
  if (clean.includes('derma') || clean.includes('skin')) return 'Dermatologist';

  return 'General Physician';
};

/**
 * Infer medical specialty domain from free text or binary symptom object
 */
const inferDomainSpecialty = (symptomContext) => {
  if (!symptomContext) return null;

  if (typeof symptomContext === 'string') {
    const text = symptomContext.toLowerCase();
    if (/(chest pain|heart|palpitation|cardiac|bp|blood pressure|seene\s+(?:me|mein)\s+(?:\w+\s+)?dard|chhati\s+(?:me|mein)\s+(?:\w+\s+)?dard|dil|सीने में|छाती में|दिल)/i.test(text)) {
      return 'Cardiologist';
    }
    if (/(breath|cough|asthma|wheez|lung|pulmon|saans|sans|khansi|khasi|dam|सांस|खांसी|दमा)/i.test(text)) {
      return 'Pulmonologist';
    }
    if (/(headache|migraine|dizzy|dizziness|seizure|stroke|paralysis|numb|sir dard|sar dard|chakkar|behosh|सिर दर्द|चक्कर|बेहोश)/i.test(text)) {
      return 'Neurologist';
    }
    if (/(rash|itch|skin|eczema|allergy|hives|khujli|daane|chamdi|त्वचा|खुजली|दाने)/i.test(text)) {
      return 'Dermatologist';
    }

    // Check hematology / oncology hallmark words before general bone pain
    const hasBloodHallmarks = /(bruis|bleed|lymph|swollen node|night sweat|frequent infection|neel|gaanth|gilti|khoon|paseena|pasina|नील|गांठ|खून|पसीना)/i.test(text);
    const hasWeightLoss = /(weight loss|losing weight|wazan kam|vajan kam|वजन कम)/i.test(text);
    if (hasBloodHallmarks && hasWeightLoss) {
      return 'Hematologist';
    }
    if (hasBloodHallmarks) {
      return 'Hematologist';
    }
    if (/(tumor|cancer|lump|unexplained weight loss|गांठ|कैंसर)/i.test(text)) {
      return 'Oncologist';
    }
    if (/(bone pain|joint pain|fracture|knee|back pain|spine|arthritis|haddi|jodon|kamar dard|हड्डी|जोड़ों|कमर दर्द)/i.test(text)) {
      return 'Orthopedic';
    }
    return null;
  }

  if (typeof symptomContext === 'object') {
    const s = symptomContext;
    const bloodScore =
      (Number(s.easy_bruising) ? 2 : 0) +
      (Number(s.swollen_nodes) ? 2 : 0) +
      (Number(s.night_sweats) ? 1 : 0) +
      (Number(s.frequent_infections) ? 1 : 0);

    if (bloodScore >= 2) return 'Hematologist';
    if (Number(s.weight_loss) && Number(s.swollen_nodes)) return 'Oncologist';
    if (Number(s.bone_pain) && !bloodScore) return 'Orthopedic';
  }

  return null;
};

/**
 * Predict medical specialization strictly according to Triage / Risk Level AND Symptom Context
 * @param {string} riskLevelOrSpecialty - 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY' | 'URGENT' | 'ROUTINE' | 'SELF_CARE' or specialty name
 * @param {string|Object|null} symptomContext - optional symptom text or binary symptom object
 * @returns {string} normalized medical specialty
 */
const determineRecommendedSpecialization = (riskLevelOrSpecialty, symptomContext = null) => {
  const input = String(riskLevelOrSpecialty || 'LOW').trim();
  const upper = input.toUpperCase();
  const levelTokens = ['LOW', 'MEDIUM', 'HIGH', 'EMERGENCY', 'URGENT', 'ROUTINE', 'SELF_CARE'];

  // If caller already passed a concrete specialty name (not a risk level token)
  if (!levelTokens.includes(upper)) {
    return mapToMedicalSpecialty(input);
  }

  const domainSpecialty = inferDomainSpecialty(symptomContext);

  if (upper === 'EMERGENCY' || upper === 'HIGH') {
    return domainSpecialty || 'Hematologist';
  }

  if (upper === 'MEDIUM' || upper === 'URGENT') {
    if (domainSpecialty && domainSpecialty !== 'Hematologist' && domainSpecialty !== 'Oncologist') {
      return domainSpecialty;
    }
    return 'Pathologist';
  }

  // LOW / ROUTINE / SELF_CARE
  if (domainSpecialty === 'Dermatologist') {
    return 'Dermatologist';
  }
  return 'General Physician';
};

/**
 * Secondary fallback specialization appropriate for the given risk level
 */
const getSecondarySpecialtyForLevel = (primarySpecialty, riskLevel = 'LOW') => {
  const level = String(riskLevel || 'LOW').toUpperCase();
  if (level === 'EMERGENCY' || level === 'HIGH') {
    if (primarySpecialty === 'Hematologist') return 'Oncologist';
    if (primarySpecialty === 'Oncologist') return 'Hematologist';
    return 'Pathologist';
  }
  if (level === 'MEDIUM' || level === 'URGENT') {
    return primarySpecialty === 'Pathologist' ? 'General Physician' : 'Pathologist';
  }
  return 'General Physician';
};

/**
 * Score a doctor candidate based on triage level, specialization fit, seniority/tier, and proximity
 */
const scoreDoctorForLevel = (doc, { primarySpecialty, secondarySpecialty, riskLevel, hasEffectiveCoords }) => {
  const level = String(riskLevel || 'LOW').toUpperCase();
  const docSpec = (doc.specialization || '').toLowerCase();
  const primaryLower = (primarySpecialty || '').toLowerCase();
  const secondaryLower = (secondarySpecialty || '').toLowerCase();
  const exp = Number(doc.experience || 0);
  const fee = Number(doc.consultationFee || 500);
  const qual = String(doc.qualification || '').toUpperCase();

  let score = 0;
  const reasons = [];

  if (primarySpecialty && docSpec === primaryLower) {
    score += 50;
    reasons.push(`Exact ${primarySpecialty} match for ${level} level`);
  } else if (secondarySpecialty && docSpec === secondaryLower) {
    score += 25;
    reasons.push(`Backup ${secondarySpecialty} match for ${level} level`);
  }

  if (level === 'EMERGENCY' || level === 'HIGH') {
    if (exp >= 12) {
      score += 25;
      reasons.push(`Senior specialist (${exp} yrs exp)`);
    } else if (exp >= 8) {
      score += 15;
    } else {
      score += 5;
    }
    if (/(DM|MCH|DNB|FACP|FACC|FCCP)/.test(qual)) {
      score += 10;
      reasons.push('Super-specialty board qualification');
    }
  } else if (level === 'MEDIUM' || level === 'URGENT') {
    if (exp >= 8) {
      score += 20;
      reasons.push(`Experienced mid-tier specialist (${exp} yrs)`);
    } else {
      score += 10;
    }
    if (/(MD|MS|DNB|DCP)/.test(qual)) {
      score += 8;
    }
  } else {
    // LOW / ROUTINE / SELF_CARE
    score += Math.min(exp, 10);
    if (fee <= 600) {
      score += 10;
      reasons.push('Accessible primary care fee');
    }
  }

  if (hasEffectiveCoords && doc.distanceKm !== null && doc.distanceKm !== undefined) {
    if (doc.distanceKm <= 10) score += 20;
    else if (doc.distanceKm <= 25) score += 15;
    else if (doc.distanceKm <= 50) score += 10;
    else score += Math.max(0, 5 - Math.floor(doc.distanceKm / 100));
  }

  return {
    matchScore: Math.min(100, score),
    recommendedForLevel: level,
    levelMatchReason: reasons.length > 0 ? reasons.join(' • ') : `Verified ${doc.specialization}`
  };
};

/**
 * Fetch verified doctors matching specialty across Uttar Pradesh
 * 1. Checks strictly within 50 km (50,000 metres).
 * 2. If no specialist within 50 km, dynamically retrieves the nearest UP Regional Medical Center specialists!
 */
const getRecommendedDoctorsList = async (arg1 = {}, arg2 = 6, arg3 = null, arg4 = null) => {
  let specialization, secondarySpecialty, riskLevel, limit, userLat, userLng, manualLocation;

  if (typeof arg1 === 'string') {
    specialization = arg1;
    secondarySpecialty = null;
    riskLevel = 'LOW';
    limit = typeof arg2 === 'number' ? arg2 : 6;
    userLat = arg3;
    userLng = arg4;
    manualLocation = null;
  } else if (typeof arg1 === 'object' && arg1 !== null) {
    specialization = arg1.specialization;
    secondarySpecialty = arg1.secondarySpecialty || null;
    riskLevel = arg1.riskLevel || 'LOW';
    limit = arg1.limit || 6;
    userLat = arg1.userLat !== undefined ? arg1.userLat : null;
    userLng = arg1.userLng !== undefined ? arg1.userLng : null;
    manualLocation = arg1.manualLocation || null;
  } else {
    specialization = 'General Physician';
    secondarySpecialty = null;
    riskLevel = 'LOW';
    limit = 6;
    userLat = null;
    userLng = null;
    manualLocation = null;
  }

  const targetSpecialty = specialization ? mapToMedicalSpecialty(specialization) : null;
  const fallbackSpecialty = secondarySpecialty
    ? mapToMedicalSpecialty(secondarySpecialty)
    : getSecondarySpecialtyForLevel(targetSpecialty, riskLevel);
  let effectiveLat = userLat;
  let effectiveLng = userLng;

  // Auto-resolve city/area coordinates from manual location text or speech transcript
  if (
    (effectiveLat === null || effectiveLng === null || isNaN(Number(effectiveLat))) &&
    manualLocation &&
    typeof manualLocation === 'string'
  ) {
    const locClean = manualLocation.toLowerCase().trim();
    // Sort keys by descending length so multi-word cities (e.g. 'greater noida') match before single words ('noida')
    const sortedEntries = Object.entries(KNOWN_CITY_COORDINATES).sort((a, b) => b[0].length - a[0].length);
    for (const [key, coords] of sortedEntries) {
      if (locClean.includes(key)) {
        effectiveLat = coords.lat;
        effectiveLng = coords.lng;
        break;
      }
    }
  }

  const hasEffectiveCoords =
    effectiveLat !== null &&
    effectiveLng !== null &&
    effectiveLat !== undefined &&
    effectiveLng !== undefined &&
    !isNaN(Number(effectiveLat)) &&
    !isNaN(Number(effectiveLng));

  logger.info('DOCTOR_SEARCH', `Initiating level-aware verified doctor search across Uttar Pradesh`, {
    riskLevel,
    targetSpecialty: targetSpecialty || 'ALL',
    fallbackSpecialty,
    hasUserCoords: hasEffectiveCoords,
    userCoords: hasEffectiveCoords ? `${effectiveLat}, ${effectiveLng}` : 'None provided',
    manualLocation: manualLocation || 'None'
  });

  try {
    let allCandidates = [];

    if (!isMongoActive()) {
      allCandidates = embeddedStore.getAllDoctors();
    } else {
      allCandidates = await Doctor.find().lean();
    }

    // Filter: Exclude unverified doctors
    const verifiedCandidates = allCandidates.filter((doc) => {
      return doc.isVerified === true || doc.verificationStatus === 'VERIFIED';
    });

    // 1. First Pass: Look for specialists strictly within 50 km (50,000 metres)
    const localDoctors = [];
    const allWithDistance = [];

    for (const doc of verifiedCandidates) {
      let distanceMetres = null;

      if (hasEffectiveCoords && doc.latitude !== null && doc.longitude !== null) {
        distanceMetres = calculateDistanceMetres(
          effectiveLat,
          effectiveLng,
          doc.latitude,
          doc.longitude
        );

        allWithDistance.push({
          ...doc,
          distanceMetres,
          distanceKm: distanceMetres !== null ? Number((distanceMetres / 1000).toFixed(1)) : null,
          withinRadius: distanceMetres !== null ? distanceMetres <= MAX_SEARCH_RADIUS_METRES : true
        });

        // 50 km local search threshold
        if (distanceMetres !== null && distanceMetres <= MAX_SEARCH_RADIUS_METRES) {
          localDoctors.push({
            ...doc,
            distanceMetres,
            distanceKm: Number((distanceMetres / 1000).toFixed(1)),
            withinRadius: true
          });
        }
      } else if (manualLocation && typeof manualLocation === 'string' && manualLocation.trim()) {
        const locLower = manualLocation.toLowerCase();
        const docLoc = (doc.location || '').toLowerCase();
        const docHosp = (doc.hospital || '').toLowerCase();
        const docAddr = (doc.address || '').toLowerCase();
        if (
          docLoc.includes(locLower) ||
          docHosp.includes(locLower) ||
          docAddr.includes(locLower) ||
          locLower.includes('up') ||
          locLower.includes('uttar pradesh')
        ) {
          localDoctors.push({
            ...doc,
            distanceMetres: null,
            distanceKm: null,
            withinRadius: true
          });
        }
      } else {
        // No location info at all
        localDoctors.push({
          ...doc,
          distanceMetres: null,
          distanceKm: null,
          withinRadius: true
        });
      }
    }

    // Filter local candidates by targetSpecialty (or secondary level specialty if primary absent)
    let specialtyLocal = localDoctors;
    if (targetSpecialty) {
      const exactMatch = localDoctors.filter(
        (d) => d.specialization?.toLowerCase() === targetSpecialty.toLowerCase()
      );
      if (exactMatch.length > 0) {
        specialtyLocal = exactMatch;
      } else {
        const secondaryLocal = localDoctors.filter(
          (d) => d.specialization?.toLowerCase() === fallbackSpecialty.toLowerCase()
        );
        specialtyLocal = secondaryLocal.length > 0 ? secondaryLocal : [];
      }
    }

    let finalSelection = specialtyLocal;

    // 2. Second Pass: Adaptive UP Regional Fallback
    if (finalSelection.length === 0 && hasEffectiveCoords) {
      logger.info('DOCTOR_SEARCH', 'No local specialist within 50 km. Engaging UP Regional Medical Hub adaptive expansion.');
      const specialtyAll = allWithDistance.filter(
        (d) => !targetSpecialty || d.specialization?.toLowerCase() === targetSpecialty.toLowerCase()
      );
      if (specialtyAll.length > 0) {
        finalSelection = specialtyAll;
      } else {
        const secondaryAll = allWithDistance.filter(
          (d) => d.specialization?.toLowerCase() === fallbackSpecialty.toLowerCase()
        );
        finalSelection = secondaryAll.length > 0 ? secondaryAll : allWithDistance;
      }
    } else if (finalSelection.length === 0) {
      const exactFallback = verifiedCandidates.filter(
        (d) => !targetSpecialty || d.specialization?.toLowerCase() === targetSpecialty.toLowerCase()
      );
      if (exactFallback.length > 0) {
        finalSelection = exactFallback;
      } else {
        const secFallback = verifiedCandidates.filter(
          (d) => d.specialization?.toLowerCase() === fallbackSpecialty.toLowerCase()
        );
        finalSelection = secFallback.length > 0 ? secFallback : verifiedCandidates;
      }
    }

    // 3. Level-aware Doctor Suitability Scoring & Ranking
    const scoredSelection = finalSelection.map((doc) => ({
      ...doc,
      ...scoreDoctorForLevel(doc, {
        primarySpecialty: targetSpecialty,
        secondarySpecialty: fallbackSpecialty,
        riskLevel,
        hasEffectiveCoords
      })
    }));

    scoredSelection.sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      if (hasEffectiveCoords && a.distanceMetres !== null && b.distanceMetres !== null) {
        return a.distanceMetres - b.distanceMetres;
      }
      return (b.experience || 0) - (a.experience || 0);
    });

    const results = scoredSelection.slice(0, limit);

    logger.info('DOCTOR_SEARCH', `Search completed: Returning ${results.length} level-ranked UP doctors`, {
      returnedCount: results.length,
      riskLevel,
      targetSpecialty,
      topDoctor: results[0]?.name || 'None',
      topScore: results[0]?.matchScore || 0,
      closestDistanceKm: results[0]?.distanceKm || 'N/A'
    });

    return results;
  } catch (error) {
    logger.error('DOCTOR_SEARCH', `Error in doctor search: ${error.message}`);
    return [];
  }
};

module.exports = {
  calculateDistanceMetres,
  mapToMedicalSpecialty,
  determineRecommendedSpecialization,
  getSecondarySpecialtyForLevel,
  scoreDoctorForLevel,
  getRecommendedDoctorsList,
  KNOWN_CITY_COORDINATES,
  MAX_SEARCH_RADIUS_METRES
};
