/**
 * Bilingual Natural Language Clinical Symptom & Location Extraction (Hindi + English + Hinglish)
 */

const SYMPTOM_KEYWORDS = {
  fever: {
    en: ['fever', 'high temp', 'temperature', 'chills', 'feverish', 'hot', 'shivering', 'cold sweat'],
    hi: [
      'bukhar', 'bukhaar', 'bhukar', 'bhukaar', 'bhookar', 'buhar', 'buxar',
      'tapna', 'thand lagna', 'thand', 'garam sharir', 'taap', 'fever',
      'बुखार', 'ताप', 'ठंड लगना', 'कंपकंपी', 'तेज बुखार', 'फीवर', 'फीवरिश', 'टेंपरेचर'
    ]
  },
  fatigue: {
    en: ['fatigue', 'tired', 'tiredness', 'weak', 'weakness', 'exhausted', 'exhaustion', 'lethargy', 'drained', 'low energy'],
    hi: [
      'thakan', 'thaka', 'thakawat', 'kamzori', 'kamjori', 'kamzoori', 'kamjoori', 'sust', 'sustee', 'alas', 'energy nahi', 'body pain', 'badan dard', 'hararat',
      'थकान', 'थकावट', 'कमजोरी', 'सुस्ती', 'दुर्बलता', 'बदन दर्द', 'फटीग', 'वीकनेस', 'टायर्ड'
    ]
  },
  weight_loss: {
    en: ['weight loss', 'losing weight', 'lost weight', 'weight dropping', 'slimming down', 'underweight', 'clothes loose'],
    hi: [
      'wazan kam', 'vajan kam', 'wazan ghatna', 'vajan ghatna', 'patla ho raha', 'patla hona', 'sukadna', 'weight kam', 'weight loss',
      'वजन कम', 'वजन घटना', 'दुबला होना', 'वजन गिरना', 'वेट लॉस', 'वेट कम'
    ]
  },
  bone_pain: {
    en: ['bone pain', 'bone ache', 'joint pain', 'joints hurt', 'bones hurt', 'aching bones', 'deep pain', 'rib pain'],
    hi: [
      'haddi dard', 'haddiyon me dard', 'haddiyo me dard', 'haddi me dard', 'haddiyon mein dard', 'jodon me dard', 'jodo me dard', 'kamar dard', 'joints pain', 'joint pain', 'bone pain',
      'हड्डियों में दर्द', 'हड्डियों में तेज दर्द', 'हड्डी में दर्द', 'हड्डी दर्द', 'हड्डियों', 'जोड़ों का दर्द', 'जोड़ों में दर्द', 'बोन पेन', 'जॉइंट पेन'
    ]
  },
  night_sweats: {
    en: ['night sweat', 'night sweats', 'sweating at night', 'waking up sweating', 'drenching sweat'],
    hi: [
      'raat ko pasina', 'raat me paseena', 'raat ko paseena', 'soye me pasina', 'pasina aana', 'paseena', 'pasina', 'sweating',
      'रात में पसीना', 'रात को पसीना', 'पसीना आना', 'नाईट स्वेट', 'स्वेटिंग'
    ]
  },
  swollen_nodes: {
    en: ['swollen lymph nodes', 'swollen nodes', 'lumps in neck', 'swollen glands', 'neck swelling', 'armpit lump', 'groin swelling'],
    hi: [
      'gale me gaanth', 'gale me ganth', 'gale me sujan', 'sujan', 'ganth', 'gaanth', 'gilti', 'gilati', 'lump', 'neck swelling',
      'गले में गांठ', 'गांठ', 'सूजन', 'गिल्टी', 'गले में सूजन', 'लिम्फ नोड', 'नोड्स'
    ]
  },
  frequent_infections: {
    en: ['frequent infection', 'frequent infections', 'recurrent infection', 'often sick', 'low immunity', 'getting sick often', 'repeated fever'],
    hi: [
      'baar baar bimar', 'bar bar bimar', 'baar baar infection', 'jaldi bimar', 'sardi jukham', 'infection', 'bimar padna',
      'बार-बार बीमार', 'बार बार बीमार', 'संक्रमण', 'बार-बार संक्रमण', 'बार बार संक्रमण', 'कम रोग प्रतिरोधक क्षमता', 'इन्फेक्शन', 'इंफेक्शन'
    ]
  },
  easy_bruising: {
    en: ['easy bruising', 'bruising easily', 'bruises', 'bleeding gums', 'nose bleed', 'purple spots', 'petechiae', 'blood spots'],
    hi: [
      'neel padna', 'neel pad gaya', 'neela nishan', 'khun behna', 'khoon nikalna', 'chot lagte hi neel', 'bruise', 'neel',
      'नील पड़ना', 'नील पड़', 'नील', 'खून बहना', 'नीले निशान', 'मसूड़ों से खून', 'ब्रूजिंग', 'ब्लीडिंग'
    ]
  }
};

// Domain-specific clinical cues for accurate specialty prediction across all 9 hospital departments
const DOMAIN_CLINICAL_KEYWORDS = {
  Cardiologist: [
    'chest pain', 'chest pressure', 'heart', 'palpitation', 'fast heartbeat', 'bp', 'blood pressure',
    'seene me dard', 'seene mein dard', 'chhati me dard', 'dil ki dhadkan', 'सीने में दर्द', 'छाती में दर्द', 'दिल'
  ],
  Pulmonologist: [
    'cough', 'shortness of breath', 'difficulty breathing', 'asthma', 'wheezing', 'lung', 'phlegm',
    'khansi', 'khasi', 'saans phoolna', 'saans lene me taklif', 'खांसी', 'सांस', 'दमा'
  ],
  Neurologist: [
    'headache', 'migraine', 'dizzy', 'dizziness', 'vertigo', 'seizure', 'numbness', 'tingling', 'memory loss',
    'sir dard', 'sar dard', 'chakkar', 'sunn', 'सिर दर्द', 'चक्कर', 'माइग्रेन'
  ],
  Orthopedic: [
    'fracture', 'sprain', 'knee pain', 'back pain', 'spine', 'shoulder pain', 'arthritis',
    'ghutne me dard', 'kamar dard', 'ghutna', 'घुटने में दर्द', 'कमर दर्द'
  ],
  Dermatologist: [
    'skin rash', 'rash', 'itching', 'eczema', 'allergy', 'pimples', 'hives', 'skin infection',
    'khujli', 'daane', 'chamdi', 'fungal', 'खुजली', 'दाने', 'त्वचा', 'एलर्जी'
  ]
};

// Uttar Pradesh & NCR City Identification from Speech / Text
const UP_CITY_KEYWORDS = {
  'ghaziabad': ['ghaziabad', 'ghazibad', 'गाजियाबाद'],
  'noida': ['noida', 'नोएडा'],
  'greater noida': ['greater noida', 'ग्रेटर नोएडा'],
  'lucknow': ['lucknow', 'lko', 'लखनऊ', 'लखनउ'],
  'kanpur': ['kanpur', 'कानपुर'],
  'varanasi': ['varanasi', 'banaras', 'kashi', 'वाराणसी', 'बनारस', 'काशी'],
  'prayagraj': ['prayagraj', 'allahabad', 'प्रयागराज', 'इलाहाबाद'],
  'agra': ['agra', 'आगरा'],
  'meerut': ['meerut', 'मेरठ'],
  'bareilly': ['bareilly', 'बरेली'],
  'gorakhpur': ['gorakhpur', 'गोरखपुर'],
  'aligarh': ['aligarh', 'अलीगढ़', 'अलीगढ'],
  'moradabad': ['moradabad', 'मुरादाबाद'],
  'jhansi': ['jhansi', 'झांसी'],
  'ayodhya': ['ayodhya', 'faizabad', 'अयोध्या', 'फैजाबाद'],
  'mathura': ['mathura', 'मथुरा'],
  'saharanpur': ['saharanpur', 'सहारनपुर'],
  'muzaffarnagar': ['muzaffarnagar', 'मुजफ्फरनगर'],
  'firozabad': ['firozabad', 'फिरोजाबाद'],
  'hapur': ['hapur', 'हापुड़'],
  'bulandshahr': ['bulandshahr', 'बुलंदशहर'],
  'rampur': ['rampur', 'रामपुर'],
  'shahjahanpur': ['shahjahanpur', 'शाहजहांपुर'],
  'sitapur': ['sitapur', 'सीतापुर'],
  'hardoi': ['hardoi', 'हरदोई'],
  'unnao': ['unnao', 'उन्नाव'],
  'raebareli': ['raebareli', 'रायबरेली'],
  'farrukhabad': ['farrukhabad', 'फर्रुखाबाद'],
  'etawah': ['etawah', 'इटावा'],
  'barabanki': ['barabanki', 'बाराबंकी'],
  'sultanpur': ['sultanpur', 'सुल्तानपुर'],
  'jaunpur': ['jaunpur', 'जौनपुर'],
  'azamgarh': ['azamgarh', 'आजमगढ़'],
  'basti': ['basti', 'बस्ती'],
  'deoria': ['deoria', 'देवरिया'],
  'mirzapur': ['mirzapur', 'मिर्जापुर'],
  'banda': ['banda', 'बांदा'],
  'fatehpur': ['fatehpur', 'फतेहपुर'],
  'orai': ['orai', 'jalaun', 'उरई', 'जालौन'],
  'bahraich': ['bahraich', 'बहराइच'],
  'gonda': ['gonda', 'गोंडा'],
  'baghpat': ['baghpat', 'बागपत'],
  'shamli': ['shamli', 'शामली'],
  'modinagar': ['modinagar', 'मोदीनगर'],
  'delhi': ['delhi', 'new delhi', 'दिल्ली']
};

/**
 * Extracts Uttar Pradesh city mention from spoken speech or user transcript
 * @param {string} text
 * @returns {string|null} detected canonical city name
 */
const extractLocationFromSpeech = (text) => {
  if (!text || typeof text !== 'string') return null;
  const clean = text.toLowerCase();

  for (const [canonicalCity, aliases] of Object.entries(UP_CITY_KEYWORDS)) {
    for (const alias of aliases) {
      const regex = new RegExp(`\\b${alias}\\b`, 'i');
      if (regex.test(clean) || clean.includes(alias)) {
        return canonicalCity;
      }
    }
  }

  return null;
};

/**
 * Extract symptoms dictionary from spoken/typed text in Hindi, English, or Hinglish
 * @param {string} text
 * @returns {Object} { symptoms: { fever: 0|1, ... }, detectedList: Array<string>, detectedCity: string|null }
 */
const extractSymptomsFromSpeech = (text) => {
  if (!text || typeof text !== 'string') {
    return {
      symptoms: {
        fever: 0,
        fatigue: 0,
        weight_loss: 0,
        bone_pain: 0,
        night_sweats: 0,
        swollen_nodes: 0,
        frequent_infections: 0,
        easy_bruising: 0
      },
      detectedList: [],
      detectedCity: null
    };
  }

  const cleanText = text.toLowerCase();
  const symptoms = {};
  const detectedList = [];

  for (const [key, patterns] of Object.entries(SYMPTOM_KEYWORDS)) {
    let matched = false;

    // Check English phrases
    for (const phrase of patterns.en) {
      if (cleanText.includes(phrase)) {
        matched = true;
        break;
      }
    }

    // Check Hindi / Hinglish phrases if not already matched
    if (!matched) {
      for (const phrase of patterns.hi) {
        if (cleanText.includes(phrase)) {
          matched = true;
          break;
        }
      }
    }

    symptoms[key] = matched ? 1 : 0;
    if (matched) {
      detectedList.push(key);
    }
  }

  const detectedCity = extractLocationFromSpeech(text);

  // Extract clinical cues across Cardiology, Pulmonology, Neurology, Orthopedics, Dermatology
  const domainCues = [];
  for (const [specialty, phrases] of Object.entries(DOMAIN_CLINICAL_KEYWORDS)) {
    for (const phrase of phrases) {
      if (cleanText.includes(phrase)) {
        domainCues.push({ specialty, phrase });
        break;
      }
    }
  }

  return { symptoms, detectedList, detectedCity, domainCues };
};

/**
 * Generate bilingual explanation text for speech response
 */
const generateBilingualSummary = (riskLevel, specialization, detectedSymptoms, language = 'en') => {
  const symptomNamesEn = detectedSymptoms.map((s) => s.replace(/_/g, ' ')).join(', ');
  
  if (language === 'hi') {
    return {
      title: `AI Risk Evaluation: ${riskLevel} RISK`,
      voiceText: `AI ने आपके बताए लक्षणों से ${riskLevel} जोखिम स्तर का आकलन किया है। आपको सलाह दी जाती है कि आप ${specialization} विशेषज्ञ डॉक्टर से परामर्श लें।`,
      advice: `Detected symptoms: ${symptomNamesEn || 'General symptoms'}. Recommended specialist: ${specialization}. This is a preliminary indication, not a certified medical diagnosis.`
    };
  }

  return {
    title: `AI Risk Evaluation: ${riskLevel} RISK`,
    voiceText: `The AI has evaluated your reported symptoms with a ${riskLevel} risk indication. You are advised to consult a ${specialization} specialist for medical review.`,
    advice: `Detected symptoms: ${symptomNamesEn || 'General clinical symptoms'}. Recommended specialist: ${specialization}. This is a preliminary indication, not a certified medical diagnosis.`
  };
};

module.exports = {
  extractSymptomsFromSpeech,
  extractLocationFromSpeech,
  generateBilingualSummary,
  UP_CITY_KEYWORDS
};
