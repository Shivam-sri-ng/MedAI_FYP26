/**
 * Rules-Based Emergency Clinical Triage Service
 * Identifies life-threatening warning signs and red-flag symptoms immediately
 * to prioritize patient life-safety without delay.
 *
 * NOTE: These triage protocols are designed for preliminary health routing
 * and must be reviewed by qualified clinical professionals.
 */

const EMERGENCY_RED_FLAGS = [
  {
    category: 'CARDIAC',
    patterns: [
      'chest pain', 'crushing chest', 'heart attack', 'chest pressure',
      'pain radiating to arm', 'pain radiating to jaw', 'irregular heartbeat with fainting',
      'seene me dard', 'seene mein dard', 'seene me tez dard', 'chhati me dard', 'chhati mein dard', 'dil ka daura',
      'सीने में तेज दर्द', 'सीने में दर्द', 'छाती में दर्द', 'दिल का दौरा'
    ],
    reason: 'Potential Acute Coronary Syndrome or cardiac event',
    action: 'Call emergency medical services immediately (112 / 108 / 911). Do not drive yourself to the hospital.'
  },
  {
    category: 'RESPIRATORY',
    patterns: [
      'cannot breathe', 'severe shortness of breath', 'difficulty breathing',
      'choking', 'stridor', 'lips turning blue', 'cyanosis', 'severe asthma attack',
      'saans nahi aa rahi', 'saans lene me taklif', 'saans lene mein taklif', 'dam ghutna',
      'सांस लेने में बहुत तकलीफ', 'दम घुटना', 'सांस नहीं आ रही'
    ],
    reason: 'Potential acute respiratory failure or severe airway compromise',
    action: 'Seek immediate emergency resuscitation or emergency department care.'
  },
  {
    category: 'NEUROLOGICAL_STROKE',
    patterns: [
      'face drooping', 'arm weakness', 'speech slurred', 'slurred speech',
      'sudden paralysis', 'loss of vision', 'thunderclap headache', 'sudden confusion',
      'loss of consciousness', 'fainted and unresponsive', 'unconscious',
      'behosh', 'aadha sharir sunn', 'chehra tedha', 'boli ladkhadana',
      'चेहरे का टेढ़ा होना', 'आधा शरीर सुन्न', 'बोली लड़खड़ाना', 'बेहोश'
    ],
    reason: 'Potential acute cerebrovascular accident (Stroke) or severe neurological compromise (FAST protocol)',
    action: 'Immediate emergency transfer to a stroke-ready hospital within the therapeutic window.'
  },
  {
    category: 'HEMORRHAGE_TRAUMA',
    patterns: [
      'coughing blood', 'vomiting blood', 'uncontrolled bleeding', 'profuse bleeding',
      'severe head injury', 'heavy blood loss',
      'khoon ki ulti', 'khansi me khoon', 'khoon band nahi ho raha',
      'खून की उल्टी', 'खांसी में खून', 'खून बहना बंद नहीं हो रहा'
    ],
    reason: 'Potential internal hemorrhage or life-threatening blood loss',
    action: 'Apply direct pressure if visible external wound and call emergency services immediately.'
  },
  {
    category: 'ANAPHYLAXIS',
    patterns: [
      'throat swelling', 'throat closing', 'swollen tongue and hives', 'severe allergic reaction',
      'गला बंद होना', 'गंभीर एलर्जी'
    ],
    reason: 'Potential acute anaphylactic shock',
    action: 'Use epinephrine auto-injector if prescribed and contact emergency services immediately.'
  },
  {
    category: 'CRISIS',
    patterns: [
      'kill myself', 'suicide', 'end my life', 'want to die',
      'आत्महत्या', 'जान देना'
    ],
    reason: 'Immediate mental health crisis / self-harm danger',
    action: 'Please call the National Mental Health Helpline (India: 14416 / Tele-MANAS, US: 988, Global: 112) for immediate confidential support.'
  }
];

/**
 * Screen input text for acute emergency warning signs
 * @param {string} text - User input speech transcript or symptom text
 * @returns {Object} Triage outcome
 */
const screenEmergencyTriage = (text) => {
  if (!text || typeof text !== 'string') {
    return {
      isEmergency: false,
      redFlags: [],
      triageLevel: 'ROUTINE',
      guidance: null
    };
  }

  const clean = text.toLowerCase();
  const detectedFlags = [];

  for (const flag of EMERGENCY_RED_FLAGS) {
    for (const pattern of flag.patterns) {
      if (clean.includes(pattern)) {
        detectedFlags.push({
          category: flag.category,
          matchedPattern: pattern,
          reason: flag.reason,
          action: flag.action
        });
        break; // one match per category is sufficient
      }
    }
  }

  if (detectedFlags.length > 0) {
    const primaryFlag = detectedFlags[0];
    return {
      isEmergency: true,
      triageLevel: 'EMERGENCY',
      redFlags: detectedFlags,
      emergencyNotice: 'CRITICAL MEDICAL WARNING: Life-threatening symptom indicator detected.',
      immediateAction: primaryFlag.action,
      emergencyContacts: [
        { service: 'National Emergency Services', number: '112' },
        { service: 'Ambulance / Medical Emergency', number: '108' }
      ],
      disclaimer: 'This emergency screening flagged critical symptoms. Do not wait for doctor appointments; go to the nearest Emergency Department immediately.'
    };
  }

  return {
    isEmergency: false,
    redFlags: [],
    triageLevel: 'ROUTINE',
    emergencyNotice: null,
    immediateAction: null
  };
};

module.exports = {
  screenEmergencyTriage,
  EMERGENCY_RED_FLAGS
};
