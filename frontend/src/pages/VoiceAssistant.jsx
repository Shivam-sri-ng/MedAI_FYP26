import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import DoctorCard from '../components/DoctorCard';
import { appointmentService } from '../services/appointmentService';
import { useAuth } from '../context/AuthContext';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Activity,
  AlertTriangle,
  Stethoscope,
  CheckCircle2,
  ArrowRight,
  ArrowUp,
  Crosshair,
  MapPin,
  Loader2,
  ShieldAlert,
  Send,
  Calendar,
  X
} from 'lucide-react';

const getTomorrowDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

const UNIFIED_VOICE_PROMPTS = [
  { label: '🇮🇳 तेज बुखार और कमजोरी', text: 'मुझे बहुत दिनों से तेज बुखार है और लगातार थकान और कमजोरी लगती है', lang: 'hi' },
  { label: '🇬🇧 Persistent Fever & Fatigue', text: 'I have been suffering from persistent high fever and extreme fatigue for two weeks', lang: 'en' },
  { label: '🇮🇳 हड्डियों में दर्द और शरीर पर नील', text: 'मेरी हड्डियों में तेज दर्द है, रात को पसीना आता है, गले में गांठ है और शरीर पर नील पड़ रहे हैं', lang: 'hi' },
  { label: '🇬🇧 Severe Bone Pain & Bruising', text: 'I am experiencing severe bone pain, night sweats, swollen lymph nodes in my neck, and easy bruising', lang: 'en' },
  { label: '🇮🇳 अचानक वजन घटना और बार बार संक्रमण', text: 'मेरा अचानक वजन कम हो रहा है और बार बार संक्रमण और बुखार हो जाता है', lang: 'hi' },
  { label: '🇬🇧 Unexplained Weight Loss', text: 'I have noticeable unexplained weight loss and frequent recurrent bacterial infections', lang: 'en' }
];

const detectLanguage = (text) => {
  if (!text || typeof text !== 'string') return 'auto';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  const hindiPattern = /\b(mujhe|mera|meri|mere|hai|hain|mein|me|se|aur|ya|bahut|tez|dard|bukhar|thakan|kamzori|kamjori|sir|sar|gale|peth|pet|chhati|ulti|chakkar|saans|sans|khoon|neel|vajan|wazan|pareshani|problem|din|dino|mahine|subah|raat|khansi|pashina|pasina)\b/i;
  return hindiPattern.test(text) ? 'hi' : 'en';
};

const VoiceAssistant = () => {
  const { isAuthenticated, user } = useAuth();
  const [detectedLanguage, setDetectedLanguage] = useState('auto'); // 'auto', 'hi', or 'en'
  const [speechLang, setSpeechLang] = useState('hi-IN'); // 'hi-IN' or 'en-IN'
  const [isListening, setIsListening] = useState(false);
  const [voiceDetected, setVoiceDetected] = useState(false);
  const [humanVoiceActive, setHumanVoiceActive] = useState(false);
  const [voiceEnergy, setVoiceEnergy] = useState(0);
  const [exclusiveSpeechMode, setExclusiveSpeechMode] = useState(false);
  const [micWarning, setMicWarning] = useState('');
  const [audioDevices, setAudioDevices] = useState([]);
  const [selectedMicId, setSelectedMicId] = useState('');
  const [autoAnalyzeEnabled, setAutoAnalyzeEnabled] = useState(true);
  const [hasRecordedAudio, setHasRecordedAudio] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [errorDetails, setErrorDetails] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Geolocation & 50 km Search Radius State
  const [userLat, setUserLat] = useState(null);
  const [userLng, setUserLng] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState('');

  // Booking Modal State
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState(getTomorrowDate());
  const [appointmentTime, setAppointmentTime] = useState('');
  const [reason, setReason] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState('');

  const recognitionRef = useRef(null);
  const isListeningRef = useRef(false);
  const sessionAccumulatorRef = useRef('');
  const currentFinalRef = useRef('');
  const audioStreamRef = useRef(null);
  const audioContextRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordedBlobRef = useRef(null);
  const vadRafRef = useRef(null);
  const hadHumanSpeechRef = useRef(false);
  const manualMicOverrideRef = useRef(false);
  const autoSubmitTimerRef = useRef(null);
  const noResultTimerRef = useRef(null);
  const latestTranscriptRef = useRef('');
  const analyzingRef = useRef(false);
  const pcmChunksRef = useRef([]);
  const pcmSampleRateRef = useRef(44100);
  const scriptProcessorRef = useRef(null);
  const autoAnalyzeEnabledRef = useRef(true);

  // Master List of Uttar Pradesh Cities & Healthcare Hubs for instant offline GPS matching
  const UP_DISTRICTS = [
    { name: 'Ghaziabad, Uttar Pradesh', lat: 28.6692, lng: 77.4538 },
    { name: 'Noida, Uttar Pradesh', lat: 28.5355, lng: 77.3910 },
    { name: 'Greater Noida, Uttar Pradesh', lat: 28.4744, lng: 77.5040 },
    { name: 'Meerut, Uttar Pradesh', lat: 28.9845, lng: 77.7064 },
    { name: 'Hapur, Uttar Pradesh', lat: 28.7306, lng: 77.7759 },
    { name: 'Bulandshahr, Uttar Pradesh', lat: 28.4069, lng: 77.8498 },
    { name: 'Muzaffarnagar, Uttar Pradesh', lat: 29.4727, lng: 77.7085 },
    { name: 'Saharanpur, Uttar Pradesh', lat: 29.9640, lng: 77.5460 },
    { name: 'Baghpat, Uttar Pradesh', lat: 28.9444, lng: 77.2241 },
    { name: 'Shamli, Uttar Pradesh', lat: 29.4494, lng: 77.3090 },
    { name: 'Lucknow, Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
    { name: 'Kanpur, Uttar Pradesh', lat: 26.4499, lng: 80.3319 },
    { name: 'Unnao, Uttar Pradesh', lat: 26.5453, lng: 80.4878 },
    { name: 'Raebareli, Uttar Pradesh', lat: 26.2298, lng: 81.2415 },
    { name: 'Barabanki, Uttar Pradesh', lat: 26.9269, lng: 81.1834 },
    { name: 'Sitapur, Uttar Pradesh', lat: 27.5684, lng: 80.6806 },
    { name: 'Hardoi, Uttar Pradesh', lat: 27.3989, lng: 80.1313 },
    { name: 'Lakhimpur Kheri, Uttar Pradesh', lat: 27.9466, lng: 80.7787 },
    { name: 'Agra, Uttar Pradesh', lat: 27.1767, lng: 78.0081 },
    { name: 'Mathura, Uttar Pradesh', lat: 27.4924, lng: 77.6737 },
    { name: 'Aligarh, Uttar Pradesh', lat: 27.8974, lng: 78.0880 },
    { name: 'Firozabad, Uttar Pradesh', lat: 27.1593, lng: 78.3957 },
    { name: 'Mainpuri, Uttar Pradesh', lat: 27.2289, lng: 79.0252 },
    { name: 'Etawah, Uttar Pradesh', lat: 26.7769, lng: 79.0232 },
    { name: 'Hathras, Uttar Pradesh', lat: 27.5968, lng: 78.0518 },
    { name: 'Kasganj, Uttar Pradesh', lat: 27.8083, lng: 78.6465 },
    { name: 'Bareilly, Uttar Pradesh', lat: 28.3670, lng: 79.4304 },
    { name: 'Badaun, Uttar Pradesh', lat: 28.0355, lng: 79.1234 },
    { name: 'Pilibhit, Uttar Pradesh', lat: 28.6315, lng: 79.8044 },
    { name: 'Shahjahanpur, Uttar Pradesh', lat: 27.8805, lng: 79.9120 },
    { name: 'Moradabad, Uttar Pradesh', lat: 28.8351, lng: 78.7733 },
    { name: 'Rampur, Uttar Pradesh', lat: 28.8093, lng: 79.0264 },
    { name: 'Sambhal, Uttar Pradesh', lat: 28.5835, lng: 78.5714 },
    { name: 'Amroha, Uttar Pradesh', lat: 28.9044, lng: 78.4678 },
    { name: 'Bijnor, Uttar Pradesh', lat: 29.3732, lng: 78.1358 },
    { name: 'Varanasi, Uttar Pradesh', lat: 25.3176, lng: 82.9739 },
    { name: 'Prayagraj, Uttar Pradesh', lat: 25.4358, lng: 81.8463 },
    { name: 'Gorakhpur, Uttar Pradesh', lat: 26.7606, lng: 83.3732 },
    { name: 'Ayodhya, Uttar Pradesh', lat: 26.7922, lng: 82.1998 },
    { name: 'Sultanpur, Uttar Pradesh', lat: 26.2648, lng: 82.0727 },
    { name: 'Amethi, Uttar Pradesh', lat: 26.1558, lng: 81.8143 },
    { name: 'Pratapgarh, Uttar Pradesh', lat: 25.8974, lng: 81.9472 },
    { name: 'Jaunpur, Uttar Pradesh', lat: 25.7464, lng: 82.6837 },
    { name: 'Azamgarh, Uttar Pradesh', lat: 26.0738, lng: 83.1859 },
    { name: 'Mau, Uttar Pradesh', lat: 25.9417, lng: 83.5611 },
    { name: 'Ballia, Uttar Pradesh', lat: 25.7581, lng: 84.1497 },
    { name: 'Ghazipur, Uttar Pradesh', lat: 25.5840, lng: 83.5770 },
    { name: 'Deoria, Uttar Pradesh', lat: 26.5024, lng: 83.7791 },
    { name: 'Kushinagar, Uttar Pradesh', lat: 26.7408, lng: 83.8890 },
    { name: 'Basti, Uttar Pradesh', lat: 26.8140, lng: 82.7630 },
    { name: 'Gonda, Uttar Pradesh', lat: 27.1337, lng: 81.9619 },
    { name: 'Bahraich, Uttar Pradesh', lat: 27.5750, lng: 81.5947 },
    { name: 'Mirzapur, Uttar Pradesh', lat: 25.1460, lng: 82.5690 },
    { name: 'Sonbhadra, Uttar Pradesh', lat: 24.6860, lng: 83.0670 },
    { name: 'Bhadohi, Uttar Pradesh', lat: 25.3956, lng: 82.5685 },
    { name: 'Chandauli, Uttar Pradesh', lat: 25.2608, lng: 83.2662 },
    { name: 'Fatehpur, Uttar Pradesh', lat: 25.9272, lng: 80.8130 },
    { name: 'Jhansi, Uttar Pradesh', lat: 25.4484, lng: 78.5685 },
    { name: 'Lalitpur, Uttar Pradesh', lat: 24.6908, lng: 78.4116 },
    { name: 'Jalaun (Orai), Uttar Pradesh', lat: 25.9898, lng: 79.4522 },
    { name: 'Banda, Uttar Pradesh', lat: 25.4754, lng: 80.3347 },
    { name: 'Chitrakoot, Uttar Pradesh', lat: 25.2078, lng: 80.8986 },
    { name: 'Hamirpur, Uttar Pradesh', lat: 25.9554, lng: 80.1507 },
    { name: 'Mahoba, Uttar Pradesh', lat: 25.2934, lng: 79.8722 },
    { name: 'Delhi NCR', lat: 28.6139, lng: 77.2090 }
  ];

  // Reverse geocode GPS coordinates to human-readable City / Area name in Uttar Pradesh
  const resolveCityFromCoords = async (lat, lng) => {
    // 1. Instant Nearest Uttar Pradesh City Calculation (100% offline, zero latency)
    let closestCity = null;
    let minDistanceKm = Infinity;

    for (const district of UP_DISTRICTS) {
      const dLat = (district.lat - lat) * 111; // ~111 km per latitude degree
      const dLng = (district.lng - lng) * 111 * Math.cos((lat * Math.PI) / 180);
      const dist = Math.sqrt(dLat * dLat + dLng * dLng);
      if (dist < minDistanceKm) {
        minDistanceKm = dist;
        closestCity = district.name;
      }
    }

    if (closestCity && minDistanceKm <= 55) {
      return closestCity;
    }

    // 2. Fetch live reverse geocoder for any other global location
    try {
      const res = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
      );
      if (res.ok) {
        const data = await res.json();
        const city = data.city || data.locality || data.principalSubdivision;
        if (city) {
          return `${city}${data.principalSubdivision ? ', ' + data.principalSubdivision : ''}`;
        }
      }
    } catch (e) {
      // Fallback
    }

    return closestCity || `Area (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
  };

  // Request browser geolocation, resolve city name, and enforce 50 km radius
  const detectUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocation is not supported by your browser. Please enter location manually.');
      return;
    }
    setLocating(true);
    setLocationStatus('Acquiring GPS & detecting city...');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setUserLat(lat);
        setUserLng(lng);

        const detectedCity = await resolveCityFromCoords(lat, lng);
        setLocationName(detectedCity);
        setLocationStatus(`📍 Detected: ${detectedCity} (${lat.toFixed(2)}, ${lng.toFixed(2)}) • 50 km doctor radius active`);
        setLocating(false);
      },
      (err) => {
        console.warn('Geolocation error:', err.message);
        setLocationStatus('Location access denied. Doctors will be listed by general availability.');
        setLocating(false);
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  // Auto-detect location on initial page load
  useEffect(() => {
    if (navigator.geolocation && !userLat) {
      detectUserLocation();
    }
  }, []);

  useEffect(() => {
    autoAnalyzeEnabledRef.current = autoAnalyzeEnabled;
  }, [autoAnalyzeEnabled]);

  const isBluetoothOrHeadset = (label = '') =>
    /(bluetooth|headset|hands-free|airpods|buds|earbuds|neckband|wireless|jbl|boat|oneplus|realme|sony|bose|bt\b)/i.test(
      label
    );

  const pickPreferredBluetoothMic = (mics = []) => {
    const btMatches = mics.filter((m) => isBluetoothOrHeadset(m.label));
    if (btMatches.length === 0) return null;
    // Prefer direct hardware deviceId over 'default' / 'communications' aliases
    return (
      btMatches.find((m) => m.deviceId && m.deviceId !== 'default' && m.deviceId !== 'communications') ||
      btMatches[0]
    );
  };

  // Enumerate microphones and automatically select Bluetooth / Headset mic when connected
  const refreshAudioDevices = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return null;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const mics = devices.filter((d) => d.kind === 'audioinput');
      setAudioDevices(mics);

      if (!manualMicOverrideRef.current && mics.length > 0) {
        const btMic = pickPreferredBluetoothMic(mics);
        if (btMic && btMic.deviceId) {
          setSelectedMicId(btMic.deviceId);
          return btMic.deviceId;
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  };

  useEffect(() => {
    refreshAudioDevices();
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', refreshAudioDevices);
      return () => navigator.mediaDevices.removeEventListener('devicechange', refreshAudioDevices);
    }
  }, []);

  // Clean up recognition, timers, VAD monitor & speech synthesis on unmount
  useEffect(() => {
    return () => {
      isListeningRef.current = false;
      if (autoSubmitTimerRef.current) clearTimeout(autoSubmitTimerRef.current);
      if (noResultTimerRef.current) clearTimeout(noResultTimerRef.current);
      stopHumanVoiceMonitor();
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) { }
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Encode captured Float32 PCM audio frames into a lightweight 16 kHz mono 16-bit WAV Base64 string
  const encodePcmWavBase64 = (chunks, inputSampleRate) => {
    if (!chunks || chunks.length === 0) return null;
    let totalLength = 0;
    for (let i = 0; i < chunks.length; i++) totalLength += chunks[i].length;
    if (totalLength < inputSampleRate * 0.25) return null; // ignore <250ms clips

    const merged = new Float32Array(totalLength);
    let offset = 0;
    for (let i = 0; i < chunks.length; i++) {
      merged.set(chunks[i], offset);
      offset += chunks[i].length;
    }

    // Downsample to 16 kHz mono for fast, crisp speech transcription
    const targetRate = 16000;
    let samples = merged;
    if (inputSampleRate > targetRate) {
      const ratio = inputSampleRate / targetRate;
      const newLen = Math.round(merged.length / ratio);
      samples = new Float32Array(newLen);
      for (let i = 0; i < newLen; i++) {
        const idx = Math.min(merged.length - 1, Math.floor(i * ratio));
        samples[i] = merged[idx];
      }
    }

    // Normalize soft Bluetooth/laptop mic levels up safely without clipping
    let peak = 0;
    for (let i = 0; i < samples.length; i++) {
      const abs = Math.abs(samples[i]);
      if (abs > peak) peak = abs;
    }
    const gain = peak > 0.005 && peak < 0.7 ? Math.min(8, 0.7 / peak) : 1;

    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeStr = (pos, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(pos + i, str.charCodeAt(i));
    };

    const actualRate = inputSampleRate > targetRate ? targetRate : inputSampleRate;
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, actualRate, true);
    view.setUint32(28, actualRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, samples.length * 2, true);

    let bytePos = 44;
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i] * gain));
      view.setInt16(bytePos, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      bytePos += 2;
    }

    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return `data:audio/wav;base64,${btoa(binary)}`;
  };

  // Real-time Human Voice Activity Detection (Time-domain RMS + 85 Hz - 3000 Hz) + PCM WAV Capture
  const stopHumanVoiceMonitor = () => {
    if (vadRafRef.current) {
      cancelAnimationFrame(vadRafRef.current);
      vadRafRef.current = null;
    }
    if (scriptProcessorRef.current) {
      try { scriptProcessorRef.current.disconnect(); } catch (e) { }
      scriptProcessorRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.stop(); } catch (e) { }
    }
    if (audioContextRef.current) {
      try { audioContextRef.current.close(); } catch (e) { }
      audioContextRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = null;
    }
    setHumanVoiceActive(false);
    setVoiceEnergy(0);
  };

  const startHumanVoiceMonitor = async (stream, preCreatedCtx = null) => {
    audioStreamRef.current = stream;
    pcmChunksRef.current = [];
    audioChunksRef.current = [];
    recordedBlobRef.current = null;
    setHasRecordedAudio(false);
    setMicWarning('');
    setExclusiveSpeechMode(false);

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = preCreatedCtx || new AudioCtx();
      audioContextRef.current = ctx;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      pcmSampleRateRef.current = ctx.sampleRate || 44100;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.65;

      // Capture raw PCM float audio directly from the auto-selected Bluetooth / active microphone
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      scriptProcessorRef.current = processor;
      processor.onaudioprocess = (ev) => {
        if (!isListeningRef.current) return;
        const input = ev.inputBuffer.getChannelData(0);
        pcmChunksRef.current.push(new Float32Array(input));
      };

      // Connect through a zero-gain sink so Chrome always pulls live audio frames without echo
      const silentGain = ctx.createGain();
      silentGain.gain.value = 0;
      source.connect(analyser);
      analyser.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(ctx.destination);

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const timeData = new Uint8Array(analyser.fftSize);
      const binHz = ctx.sampleRate / analyser.fftSize;
      const lowVoiceBin = Math.max(1, Math.floor(85 / binHz));
      const highVoiceBin = Math.min(freqData.length - 1, Math.ceil(3000 / binHz));

      let speechFrames = 0;
      let silenceAfterSpeechFrames = 0;
      let flatZeroFrames = 0;
      let warnedZero = false;
      let autoSubmitted = false;

      const tick = () => {
        if (!isListeningRef.current || !audioContextRef.current) return;
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        let sqSum = 0;
        let maxDev = 0;
        for (let i = 0; i < timeData.length; i++) {
          const centered = (timeData[i] - 128) / 128;
          sqSum += centered * centered;
          const absDev = Math.abs(timeData[i] - 128);
          if (absDev > maxDev) maxDev = absDev;
        }
        const rms = Math.sqrt(sqSum / timeData.length);

        const vocalBins = [];
        let vocalPeak = 0;
        for (let i = lowVoiceBin; i <= highVoiceBin; i++) {
          const val = freqData[i];
          vocalBins.push(val);
          if (val > vocalPeak) vocalPeak = val;
        }
        vocalBins.sort((a, b) => b - a);
        const topCount = Math.min(10, vocalBins.length || 1);
        let topSum = 0;
        for (let j = 0; j < topCount; j++) topSum += vocalBins[j];
        const topHarmonicAvg = topSum / topCount;

        if (maxDev === 0 && vocalPeak === 0) {
          flatZeroFrames += 1;
          if (!warnedZero && flatZeroFrames > 220 && !hadHumanSpeechRef.current) {
            warnedZero = true;
            setMicWarning(
              'Microphone signal is 0%. Please unmute your mic or pick another input device below.'
            );
          }
        } else {
          flatZeroFrames = 0;
          if (warnedZero) {
            warnedZero = false;
            setMicWarning('');
          }
        }

        const normalizedLevel = Math.min(
          100,
          Math.round(Math.max(rms * 480, (topHarmonicAvg / 55) * 100))
        );
        setVoiceEnergy(normalizedLevel);

        const isSpeechNow = rms > 0.009 || topHarmonicAvg > 13 || vocalPeak > 26;
        if (isSpeechNow) {
          speechFrames += 1;
          silenceAfterSpeechFrames = 0;
          hadHumanSpeechRef.current = true;
          setHasRecordedAudio(true);
          setHumanVoiceActive(true);
          setVoiceDetected(true);
        } else {
          if (speechFrames >= 12) {
            silenceAfterSpeechFrames += 1;
          }
          if (silenceAfterSpeechFrames > 18) {
            setHumanVoiceActive(false);
          }
          // Auto-submit ~1.6s after user stops speaking!
          if (
            autoAnalyzeEnabledRef.current &&
            !autoSubmitted &&
            !analyzingRef.current &&
            speechFrames >= 18 &&
            silenceAfterSpeechFrames >= 95
          ) {
            autoSubmitted = true;
            handleAnalyze(latestTranscriptRef.current || undefined);
            return;
          }
        }

        vadRafRef.current = requestAnimationFrame(tick);
      };

      vadRafRef.current = requestAnimationFrame(tick);
    } catch (vadErr) {
      console.warn('Human VAD monitor skipped:', vadErr);
    }
  };

  // Speech + Direct Bluetooth PCM WAV Capture Starter
  const startRecognition = async (preCreatedCtx = null, langOverride = null) => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    hadHumanSpeechRef.current = false;
    setMicWarning('');
    if (autoSubmitTimerRef.current) clearTimeout(autoSubmitTimerRef.current);
    if (noResultTimerRef.current) clearTimeout(noResultTimerRef.current);

    let activeDeviceId = selectedMicId;

    // 1. Acquire microphone directly (disable Chrome echoCancellation/noiseSuppression so Bluetooth HFP stays loud!)
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const buildConstraints = (devId) => ({
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: true,
          ...(devId ? { deviceId: { exact: devId } } : {})
        });

        let micStream;
        try {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: buildConstraints(activeDeviceId) });
        } catch (constraintErr) {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: { autoGainControl: true } });
        }

        // Now that permission is granted, device labels are unlocked — auto-switch to Bluetooth if found!
        const discoveredBtId = await refreshAudioDevices();
        const currentTrackDeviceId = micStream.getAudioTracks()[0]?.getSettings?.()?.deviceId;
        if (
          discoveredBtId &&
          !manualMicOverrideRef.current &&
          discoveredBtId !== currentTrackDeviceId
        ) {
          micStream.getTracks().forEach((t) => t.stop());
          try {
            micStream = await navigator.mediaDevices.getUserMedia({ audio: buildConstraints(discoveredBtId) });
            activeDeviceId = discoveredBtId;
          } catch (btErr) {
            micStream = await navigator.mediaDevices.getUserMedia({ audio: { autoGainControl: true } });
          }
        }

        await startHumanVoiceMonitor(micStream, preCreatedCtx);
      } catch (micErr) {
        if (preCreatedCtx) {
          try { preCreatedCtx.close(); } catch (e) { }
        }
        console.warn('Microphone permission or hardware error:', micErr);
        isListeningRef.current = false;
        setIsListening(false);
        setVoiceDetected(false);
        setError(
          'Microphone access was denied or no microphone was detected. Please allow microphone access in your browser URL bar, or click a symptom prompt below.'
        );
        return;
      }
    }

    if (!isListeningRef.current) return;

    // 2. Optionally run browser SpeechRecognition for instant live words (if non-blocking; PCM WAV handles fallback 100%)
    if (!SpeechRecognition) {
      setIsListening(true);
      setError('');
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) { }
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = langOverride || speechLang || 'hi-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setError('');
      };

      recognition.onresult = (event) => {
        hadHumanSpeechRef.current = true;
        setHumanVoiceActive(true);
        setVoiceDetected(true);
        setMicWarning('');

        let sessionFinal = '';
        let sessionInterim = '';

        for (let i = 0; i < event.results.length; i++) {
          const item = event.results[i];
          if (item.isFinal) {
            sessionFinal += item[0].transcript + ' ';
          } else {
            sessionInterim += item[0].transcript;
          }
        }

        currentFinalRef.current = sessionFinal;
        const fullText = (sessionAccumulatorRef.current + sessionFinal + sessionInterim).trim();
        if (fullText) {
          latestTranscriptRef.current = fullText;
          setTranscript(fullText);
          setDetectedLanguage(detectLanguage(fullText));
        }
      };

      recognition.onerror = (event) => {
        // Never kill our live PCM WAV recorder on browser SpeechRecognition errors!
        console.warn('Browser SpeechRecognition optional preview skipped:', event.error);
      };

      recognition.onend = () => {
        if (isListeningRef.current) {
          sessionAccumulatorRef.current = (sessionAccumulatorRef.current + currentFinalRef.current).trim() + ' ';
          currentFinalRef.current = '';
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('Optional SpeechRecognition start skipped, using direct WAV AI:', err);
    }
  };

  const stopRecognition = () => {
    isListeningRef.current = false;
    if (autoSubmitTimerRef.current) clearTimeout(autoSubmitTimerRef.current);
    if (noResultTimerRef.current) clearTimeout(noResultTimerRef.current);
    setIsListening(false);
    setVoiceDetected(false);
    setExclusiveSpeechMode(false);
    setMicWarning('');
    stopHumanVoiceMonitor();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        try { recognitionRef.current.abort(); } catch (err) { }
      }
    }
  };

  // Toggle Microphone: Click to Start Listening, Click again to Stop & Auto-Transcribe/Recommend!
  const toggleListening = () => {
    if (isListening) {
      if (pcmChunksRef.current.length > 0 || latestTranscriptRef.current.trim()) {
        handleAnalyze(latestTranscriptRef.current || undefined);
      } else {
        stopRecognition();
      }
    } else {
      setError('');
      setMicWarning('');
      sessionAccumulatorRef.current = transcript.trim() ? transcript.trim() + ' ' : '';
      currentFinalRef.current = '';
      latestTranscriptRef.current = transcript.trim();
      isListeningRef.current = true;
      setIsListening(true);

      let syncCtx = null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          syncCtx = new AudioCtx();
        } catch (e) { }
      }
      startRecognition(syncCtx);
    }
  };

  // Submit transcript and/or 16kHz PCM WAV audio to Backend Transcription + LLM + Level-Aware Doctor Predictor
  const handleAnalyze = async (textToAnalyze, overrideLang) => {
    const pcmSnapshot = [...pcmChunksRef.current];
    const sampleRateSnapshot = pcmSampleRateRef.current;

    stopRecognition();

    const queryText = (typeof textToAnalyze === 'string' ? textToAnalyze : transcript) || '';
    let audioBase64 = null;
    let audioMimeType = null;

    if (!queryText.trim() && pcmSnapshot.length > 0) {
      audioBase64 = encodePcmWavBase64(pcmSnapshot, sampleRateSnapshot);
      audioMimeType = 'audio/wav';
    }

    if (!queryText.trim() && !audioBase64) {
      setError('Please speak clearly into your microphone or type your symptoms first.');
      return;
    }

    const langToSend =
      overrideLang ||
      (queryText.trim()
        ? (detectedLanguage !== 'auto' ? detectedLanguage : detectLanguage(queryText))
        : (speechLang.startsWith('hi') ? 'hi' : 'en'));

    analyzingRef.current = true;
    setAnalyzing(true);
    setError('');
    setErrorDetails(null);
    setResult(null);

    try {
      const response = await api.post('/predictions/voice-analyze', {
        speechText: queryText,
        audioBase64,
        audioMimeType,
        humanVoiceDetected: hadHumanSpeechRef.current || Boolean(queryText.trim()),
        language: langToSend,
        userLat,
        userLng,
        location: locationName || null
      });

      if (response.data.success) {
        const data = response.data.data;
        // Put recognized speech text directly into the Symptoms Transcript / Voice Input box!
        const finalTranscript = data.transcript || data.speechText || queryText;
        if (finalTranscript) {
          latestTranscriptRef.current = finalTranscript;
          setTranscript(finalTranscript);
          setDetectedLanguage(detectLanguage(finalTranscript));
        }
        setHasRecordedAudio(false);
        pcmChunksRef.current = [];
        setResult(data);
        // Automatically speak back AI recommendation in natural human-like voice
        speakAIResponse(data.bilingualSummary?.voiceText, data.language || langToSend);
      }
    } catch (err) {
      console.error('Voice analysis failed:', err);
      const respData = err.response?.data;
      setError(
        respData?.message || 'Failed to analyze symptoms. Please check backend & ML service connection.'
      );
      setErrorDetails(respData);
      if (respData?.emergencyTriage) {
        setResult({
          isEmergency: true,
          emergencyNotice: respData.emergencyTriage.emergencyNotice,
          immediateAction: respData.emergencyTriage.immediateAction,
          emergencyContacts: respData.emergencyTriage.emergencyContacts,
          riskLevel: 'EMERGENCY',
          prediction: 'Emergency Symptoms Detected',
          bilingualSummary: {
            title: 'EMERGENCY TRIAGE WARNING',
            voiceText: respData.emergencyTriage.immediateAction
          },
          recommendedSpecialization: 'Emergency Medicine',
          aiAnalysis: {
            summary: 'Life-threatening symptom detected during preliminary triage.',
            clinicalGuidance: respData.emergencyTriage.immediateAction,
            disclaimer: respData.emergencyTriage.disclaimer
          },
          detectedSymptoms: respData.emergencyTriage.redFlags?.map(r => r.matchedPattern) || []
        });
      }
    } finally {
      analyzingRef.current = false;
      setAnalyzing(false);
    }
  };

  // Text-to-Speech (Natural Human-Sounding AI Voice Playback with Language Matching)
  const speakAIResponse = (text, lang) => {
    if (!window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel();

    const isHindi = lang === 'hi' || /[\u0900-\u097F]/.test(text);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = isHindi ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.96;
    utterance.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices() || [];
    const preferredVoice = isHindi
      ? voices.find((v) => /swara|google हिन्दी|hindi|hi-in/i.test(v.name) || v.lang === 'hi-IN')
      : voices.find((v) => /neerja|aria|jenny|natural|google uk|google us|en-in/i.test(v.name)) ||
        voices.find((v) => v.lang && v.lang.startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Doctor Booking Handlers
  const handleOpenBooking = (doctor) => {
    setSelectedDoctor(doctor);
    setAppointmentDate(getTomorrowDate());
    setAppointmentTime(doctor.availableSlots?.[0] || '10:00 AM');
    setReason(`Voice AI Consultation for ${result?.riskLevel || 'clinical'} risk assessment (${result?.prediction || 'Symptom Triage'}).`);
    setBookingSuccess(null);
    setBookingError('');
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    setBookingError('');

    if (!isAuthenticated) {
      setBookingError('Please log in with your patient account to confirm your appointment.');
      setBookingLoading(false);
      return;
    }

    try {
      const cleanPredId =
        result?.savedRecord?._id && !String(result.savedRecord._id).startsWith('guest_')
          ? result.savedRecord._id
          : null;

      const payload = {
        doctorId: selectedDoctor._id,
        predictionId: cleanPredId,
        appointmentDate,
        appointmentTime,
        reason
      };
      const res = await appointmentService.bookAppointment(payload);
      if (res.success) {
        setBookingSuccess(res.data);
      }
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Failed to book appointment. Please check availability.');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '960px', padding: '3rem 1rem' }}>
      {/* Header Banner */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
          Describe Your Symptoms with AI Voice
        </h1>
      </div>

      {/* Primary Voice Interaction Card */}
      <div className="card" style={{
        padding: '2.5rem',
        textAlign: 'center',
        background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
        position: 'relative',
        marginBottom: '2rem'
      }}>
        {/* Animated Microphone Button */}
        <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1.25rem' }}>
          {isListening && (
            <div style={{
              position: 'absolute',
              top: '-12px',
              left: '-12px',
              right: '-12px',
              bottom: '-12px',
              borderRadius: '50%',
              background: voiceDetected ? 'rgba(34, 197, 94, 0.25)' : 'rgba(239, 68, 68, 0.25)',
              animation: 'pulse 1.5s infinite ease-out'
            }} />
          )}

          <button
            type="button"
            onClick={toggleListening}
            title={isListening ? 'Click to Stop Listening' : 'Click to Speak Symptoms'}
            style={{
              width: '90px',
              height: '90px',
              borderRadius: '50%',
              backgroundColor: isListening ? (voiceDetected ? '#16a34a' : '#ef4444') : 'var(--primary)',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isListening
                ? (voiceDetected
                  ? '0 0 0 10px rgba(34, 197, 94, 0.2), 0 8px 25px rgba(34, 197, 94, 0.4)'
                  : '0 0 0 10px rgba(239, 68, 68, 0.2), 0 8px 25px rgba(239, 68, 68, 0.4)')
                : '0 8px 25px rgba(37, 99, 235, 0.35)',
              transition: 'all 0.25s ease'
            }}
          >
            {isListening ? <MicOff size={42} /> : <Mic size={42} />}
          </button>
        </div>

        {/* Live Human Voice Activity Detection & Audio Sound Waves */}
        {isListening ? (
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', height: '24px', marginBottom: '0.45rem' }}>
              <span className="wave-bar wave-bar-1" style={{ backgroundColor: humanVoiceActive || voiceDetected ? '#16a34a' : '#ef4444' }} />
              <span className="wave-bar wave-bar-2" style={{ backgroundColor: humanVoiceActive || voiceDetected ? '#16a34a' : '#ef4444' }} />
              <span className="wave-bar wave-bar-3" style={{ backgroundColor: humanVoiceActive || voiceDetected ? '#16a34a' : '#ef4444' }} />
              <span className="wave-bar wave-bar-4" style={{ backgroundColor: humanVoiceActive || voiceDetected ? '#16a34a' : '#ef4444' }} />
              <span className="wave-bar wave-bar-5" style={{ backgroundColor: humanVoiceActive || voiceDetected ? '#16a34a' : '#ef4444' }} />
            </div>
            <h3 style={{ fontSize: '1.22rem', fontWeight: 800, color: humanVoiceActive || voiceDetected ? '#15803d' : '#dc2626', margin: 0 }}>
              {humanVoiceActive
                ? '🟢 Human Voice Detected! Listening to symptoms...'
                : voiceDetected
                ? '🟢 Sound Detected! Speak clearly...'
                : 'AI is Listening... Waiting for human voice'}
            </h3>
            <div style={{ maxWidth: '300px', margin: '0.55rem auto 0' }}>
              <div style={{ height: '6px', borderRadius: '999px', background: '#e2e8f0', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.max(8, voiceEnergy)}%`,
                    height: '100%',
                    borderRadius: '999px',
                    background: humanVoiceActive ? '#16a34a' : '#94a3b8',
                    transition: 'width 0.1s ease, background-color 0.2s ease'
                  }}
                />
              </div>
              <div style={{ fontSize: '0.73rem', color: '#64748b', marginTop: '0.25rem', fontWeight: 600 }}>
                {exclusiveSpeechMode
                  ? `Speech Recognition Mode (${speechLang}) • Activity: ${voiceEnergy}%`
                  : `Human Vocal Band Filter (85 Hz – 3 kHz) • Signal: ${voiceEnergy}%`}
              </div>
            </div>
            {micWarning && (
              <div style={{
                maxWidth: '520px',
                margin: '0.7rem auto 0',
                padding: '0.55rem 0.9rem',
                borderRadius: '10px',
                background: '#fffbeb',
                border: '1px solid #fde68a',
                color: '#92400e',
                fontSize: '0.8rem',
                fontWeight: 600
              }}>
                ⚠️ {micWarning}
              </div>
            )}
          </div>
        ) : (
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
              Click the Microphone to Speak
            </h3>
          </div>
        )}

        {/* Speech Language & Microphone Selector Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '0.6rem',
            marginBottom: '1.15rem'
          }}
        >
          <div style={{ display: 'inline-flex', background: '#f1f5f9', padding: '0.22rem', borderRadius: '999px', border: '1px solid #e2e8f0' }}>
            {[
              { code: 'hi-IN', label: '🇮🇳 Hindi / Hinglish' },
              { code: 'en-IN', label: '🇬🇧 English' }
            ].map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  setSpeechLang(opt.code);
                  if (isListening) {
                    stopRecognition();
                    setTimeout(() => {
                      isListeningRef.current = true;
                      setIsListening(true);
                      startRecognition(null, opt.code);
                    }, 120);
                  }
                }}
                style={{
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.3rem 0.8rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: speechLang === opt.code ? '#ffffff' : 'transparent',
                  color: speechLang === opt.code ? 'var(--primary)' : '#64748b',
                  boxShadow: speechLang === opt.code ? '0 1px 3px rgba(0,0,0,0.08)' : 'none'
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {audioDevices.length > 0 && (
            <select
              value={selectedMicId}
              onChange={(e) => {
                manualMicOverrideRef.current = true;
                setSelectedMicId(e.target.value);
                if (isListening) {
                  stopRecognition();
                }
              }}
              title="Select Microphone Device"
              style={{
                padding: '0.36rem 0.75rem',
                borderRadius: '999px',
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#334155',
                fontSize: '0.78rem',
                fontWeight: 600,
                maxWidth: '240px',
                cursor: 'pointer'
              }}
            >
              <option value="">🎙️ Default Microphone</option>
              {audioDevices.map((dev, idx) => (
                <option key={dev.deviceId || idx} value={dev.deviceId}>
                  {isBluetoothOrHeadset(dev.label) ? '🎧' : '🎙️'} {dev.label || `Microphone ${idx + 1}`}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => setAutoAnalyzeEnabled((prev) => !prev)}
            title="Automatically predict & recommend doctors right after you finish speaking"
            style={{
              border: autoAnalyzeEnabled ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
              borderRadius: '999px',
              padding: '0.34rem 0.8rem',
              fontSize: '0.76rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: autoAnalyzeEnabled ? '#f0fdf4' : '#f8fafc',
              color: autoAnalyzeEnabled ? '#15803d' : '#64748b'
            }}
          >
            {autoAnalyzeEnabled ? '⚡ Auto-Recommend: ON' : '⚡ Auto-Recommend: OFF'}
          </button>
        </div>

        {/* Aesthetic Modern Location Bar: Single Unified Capsule */}
        <div
          style={{
            maxWidth: '680px',
            margin: '0 auto 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            background: '#ffffff',
            padding: '0.5rem 0.95rem',
            borderRadius: '999px',
            border: '1.5px solid #e2e8f0',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
            fontSize: '0.85rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flex: 1, minWidth: 0 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                color: userLat ? '#15803d' : '#0369a1',
                fontWeight: 700,
                fontSize: '0.82rem',
                whiteSpace: 'nowrap',
                backgroundColor: userLat ? '#f0fdf4' : '#f0f9ff',
                padding: '0.2rem 0.6rem',
                borderRadius: '999px',
                border: userLat ? '1px solid #bbf7d0' : '1px solid #bae6fd'
              }}
            >
              <MapPin size={13} color={userLat ? '#16a34a' : '#0284c7'} />
              {userLat ? 'GPS Active' : 'Location'}
            </span>

            <input
              type="text"
              placeholder="City in Uttar Pradesh (e.g. Ghaziabad, Lucknow, Kanpur...)"
              title="Auto-detected via GPS, or type any UP city"
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                color: '#1e293b',
                fontWeight: 600,
                fontSize: '0.86rem',
                width: '100%',
                padding: '0'
              }}
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
            />
          </div>

          <button
            type="button"
            onClick={detectUserLocation}
            disabled={locating}
            title="Auto-detect current GPS location"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.32rem 0.75rem',
              borderRadius: '999px',
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              color: '#334155',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: locating ? 'wait' : 'pointer',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              transition: 'all 0.2s ease'
            }}
          >
            <Crosshair size={13} color="var(--primary)" />
            {locating ? 'Locating...' : 'Auto Detect'}
          </button>
        </div>

        {/* Aesthetic Modern AI Prompt Box with Embedded Arrow Send Button */}
        <div
          style={{
            maxWidth: '680px',
            margin: '0 auto 1rem',
            background: '#ffffff',
            borderRadius: '22px',
            border: '1.5px solid #e2e8f0',
            boxShadow: '0 8px 30px -4px rgba(15, 23, 42, 0.06), 0 2px 6px -1px rgba(15, 23, 42, 0.03)',
            padding: '1.15rem 1.35rem 0.9rem',
            textAlign: 'left',
            display: 'flex',
            flexDirection: 'column',
            transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
            position: 'relative'
          }}
        >
          {/* Top Label & Language Tag */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: '#64748b'
              }}
            >
              Symptoms Transcript / Voice Input
            </span>
            {transcript.trim() && (
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: detectedLanguage === 'hi' ? '#92400e' : '#0369a1',
                  background: detectedLanguage === 'hi' ? '#fef3c7' : '#e0f2fe',
                  padding: '0.15rem 0.55rem',
                  borderRadius: '999px',
                  border: detectedLanguage === 'hi' ? '1px solid #fde68a' : '1px solid #bae6fd'
                }}
              >
                {detectedLanguage === 'hi' ? '🇮🇳 Hindi Detected' : '🇬🇧 English Detected'}
              </span>
            )}
          </div>

          {/* Seamless Borderless Textarea */}
          <textarea
            rows="3"
            placeholder="Describe your symptoms in Hindi or English (e.g. 'mujhe 2 din se tej bukhar hai')..."
            value={transcript}
            onChange={(e) => {
              if (autoSubmitTimerRef.current) clearTimeout(autoSubmitTimerRef.current);
              latestTranscriptRef.current = e.target.value;
              setTranscript(e.target.value);
              setDetectedLanguage(detectLanguage(e.target.value));
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (!analyzing && transcript.trim()) {
                  handleAnalyze(transcript);
                }
              }
            }}
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: '1.02rem',
              color: '#0f172a',
              lineHeight: 1.55,
              resize: 'none',
              fontFamily: 'inherit',
              padding: '0.2rem 0'
            }}
          />

          {/* Bottom Bar: Action Buttons */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingTop: '0.65rem',
              borderTop: '1px solid #f1f5f9',
              marginTop: '0.35rem',
              gap: '0.5rem'
            }}
          >
            {isSpeaking && (
              <button
                type="button"
                onClick={stopSpeaking}
                title="Stop Audio"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '999px',
                  border: '1px solid #fecaca',
                  background: '#fef2f2',
                  color: '#dc2626',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <VolumeX size={14} /> Stop Audio
              </button>
            )}

            {/* Arrow Symbol Submit Button (supports typed text OR live recorded voice) */}
            <button
              type="button"
              onClick={() => handleAnalyze(transcript)}
              disabled={analyzing || (!transcript.trim() && !isListening && !hasRecordedAudio)}
              title={isListening ? 'Stop & Analyze Spoken Symptoms' : 'Send / Analyze Symptoms'}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '14px',
                border: 'none',
                cursor: analyzing || (!transcript.trim() && !isListening && !hasRecordedAudio) ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: analyzing || (!transcript.trim() && !isListening && !hasRecordedAudio)
                  ? '#e2e8f0'
                  : 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                color: analyzing || (!transcript.trim() && !isListening && !hasRecordedAudio) ? '#94a3b8' : '#ffffff',
                boxShadow: analyzing || (!transcript.trim() && !isListening && !hasRecordedAudio)
                  ? 'none'
                  : '0 4px 14px rgba(37, 99, 235, 0.35)',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: 'scale(1)'
              }}
            >
              {analyzing ? (
                <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
              ) : (
                <ArrowUp size={21} strokeWidth={2.7} />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div style={{
            background: errorDetails?.code === 'AI_PROVIDER_UNCONFIGURED' ? '#eff6ff' : 'var(--danger-bg)',
            color: errorDetails?.code === 'AI_PROVIDER_UNCONFIGURED' ? '#1e40af' : 'var(--danger)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            marginTop: '1.5rem',
            fontSize: '0.92rem',
            border: errorDetails?.code === 'AI_PROVIDER_UNCONFIGURED' ? '1px solid #bfdbfe' : '1px solid #fecaca',
            textAlign: 'left',
            maxWidth: '680px',
            margin: '1.5rem auto 0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              <AlertTriangle size={20} />
              <span>{errorDetails?.code === 'AI_PROVIDER_UNCONFIGURED' ? 'Real AI Provider Configuration Required' : 'Service Notice'}</span>
            </div>
            <p style={{ margin: '0.25rem 0 0.5rem' }}>{error}</p>
            {errorDetails?.hint && (
              <div style={{
                background: 'white',
                padding: '0.5rem 0.75rem',
                borderRadius: '6px',
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                color: '#334155'
              }}>
                💡 {errorDetails.hint}
              </div>
            )}
          </div>
        )}

        {/* 1-Click Presentation Demo Chips */}
        <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '0.75rem' }}>
            💡 Test Prompts for Clinical Triage & Evaluation:
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {UNIFIED_VOICE_PROMPTS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  stopRecognition();
                  setTranscript(sample.text);
                  setDetectedLanguage(sample.lang);
                  handleAnalyze(sample.text, sample.lang);
                }}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.82rem' }}
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Prediction & Specialist Recommendation Results */}
      {result && (
        <div>
          {/* Emergency Warning Banner if detected */}
          {result.isEmergency && (
            <div style={{
              backgroundColor: '#dc2626',
              color: 'white',
              padding: '1.5rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.5rem',
              boxShadow: '0 4px 15px rgba(220, 38, 38, 0.4)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <ShieldAlert size={28} />
                <h3 style={{ margin: 0, color: 'white', fontSize: '1.3rem' }}>
                  🚨 {result.emergencyNotice || 'CRITICAL MEDICAL EMERGENCY WARNING'}
                </h3>
              </div>
              <p style={{ margin: '0.5rem 0 0.75rem', fontSize: '1rem', fontWeight: 600 }}>
                {result.immediateAction || 'Life-threatening symptom indicators detected. Do not delay emergency medical care.'}
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                <a href="tel:112" className="btn" style={{ background: 'white', color: '#dc2626', fontWeight: 800, textDecoration: 'none' }}>
                  📞 Call 112 (National Emergency)
                </a>
                <a href="tel:108" className="btn" style={{ background: '#fef08a', color: '#854d0e', fontWeight: 800, textDecoration: 'none' }}>
                  🚑 Call 108 (Ambulance)
                </a>
              </div>
            </div>
          )}

          {/* Professional Aesthetic Result Card */}
          {(() => {
            const isHigh = result.riskLevel === 'EMERGENCY' || result.riskLevel === 'HIGH';
            const isMedium = result.riskLevel === 'URGENT' || result.riskLevel === 'MEDIUM';

            const theme = isHigh
              ? {
                topBorder: '#ef4444',
                badgeBg: '#fef2f2',
                badgeText: '#dc2626',
                badgeBorder: '#fecaca',
                badgeDot: '#ef4444',
                titleColor: '#991b1b',
                accentColor: '#dc2626',
                shadow: '0 12px 35px -4px rgba(239, 68, 68, 0.12)'
              }
              : isMedium
                ? {
                  topBorder: '#f59e0b',
                  badgeBg: '#fffbeb',
                  badgeText: '#b45309',
                  badgeBorder: '#fde68a',
                  badgeDot: '#f59e0b',
                  titleColor: '#92400e',
                  accentColor: '#d97706',
                  shadow: '0 12px 35px -4px rgba(245, 158, 11, 0.12)'
                }
                : {
                  topBorder: '#10b981',
                  badgeBg: '#f0fdf4',
                  badgeText: '#15803d',
                  badgeBorder: '#bbf7d0',
                  badgeDot: '#16a34a',
                  titleColor: '#065f46',
                  accentColor: '#059669',
                  shadow: '0 12px 35px -4px rgba(16, 185, 129, 0.10)'
                };

            const adviceText =
              result.aiAnalysis?.clinicalGuidance ||
              result.bilingualSummary?.voiceText ||
              result.prediction;

            return (
              <div
                className="card"
                style={{
                  padding: '2rem 2.25rem',
                  marginBottom: '2rem',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderTop: `4px solid ${theme.topBorder}`,
                  borderRadius: '20px',
                  boxShadow: `${theme.shadow}, 0 2px 10px rgba(15, 23, 42, 0.04)`
                }}
              >
                {/* Header: Status Pill, Title & Play Voice Button */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    marginBottom: '1.5rem',
                    paddingBottom: '1.25rem',
                    borderBottom: '1px solid #f1f5f9'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '999px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                          backgroundColor: theme.badgeBg,
                          color: theme.badgeText,
                          border: `1px solid ${theme.badgeBorder}`
                        }}
                      >
                        <span
                          style={{
                            width: '7px',
                            height: '7px',
                            borderRadius: '50%',
                            backgroundColor: theme.badgeDot
                          }}
                        />
                        {result.riskLevel} Clinical Triage Tier
                      </span>

                      {result.doctorTier && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '999px',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            backgroundColor: '#eef2ff',
                            color: '#4338ca',
                            border: '1px solid #c7d2fe'
                          }}
                        >
                          {result.doctorTier}
                        </span>
                      )}

                      {result.isHumanVoiceDetected && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '999px',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            backgroundColor: '#f0fdf4',
                            color: '#15803d',
                            border: '1px solid #bbf7d0'
                          }}
                        >
                          Human Voice Verified
                        </span>
                      )}
                    </div>

                    <h2
                      style={{
                        fontSize: '1.75rem',
                        fontWeight: 800,
                        color: '#0f172a',
                        letterSpacing: '-0.02em',
                        margin: 0
                      }}
                    >
                      {result.bilingualSummary?.title || `AI Health Evaluation: ${result.riskLevel} Tier`}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakAIResponse(result.bilingualSummary?.voiceText || adviceText, result.language)}
                    title="Listen to AI clinical voice advice"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      padding: '0.5rem 1.1rem',
                      borderRadius: '999px',
                      border: '1.5px solid #e2e8f0',
                      background: isSpeaking ? '#eff6ff' : '#ffffff',
                      color: isSpeaking ? 'var(--primary)' : '#1e293b',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Volume2 size={16} color="var(--primary)" />
                    {isSpeaking ? 'Speaking...' : 'Play Voice'}
                  </button>
                </div>

                {/* Unified Hero Clinical Guidance & Specialist Advice */}
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderLeft: '4px solid var(--primary)',
                    borderRadius: '14px',
                    padding: '1.25rem 1.4rem',
                    marginBottom: '1.5rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.45rem' }}>
                    <Stethoscope size={17} color="var(--primary)" />
                    <span
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        color: '#0284c7'
                      }}
                    >
                      Clinical Guidance & Medical Advice
                    </span>
                  </div>

                  <p
                    style={{
                      fontSize: '1.02rem',
                      fontWeight: 500,
                      color: '#1e293b',
                      lineHeight: 1.6,
                      margin: 0
                    }}
                  >
                    {adviceText}
                  </p>
                </div>

                {/* 2-Column Responsive Grid: Observed Symptoms & Clinical Watch-List */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '1rem'
                  }}
                >
                  {/* Column 1: Observed Symptoms */}
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '14px',
                      padding: '1.15rem 1.25rem',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.75rem' }}>
                      <Activity size={16} color="var(--primary)" />
                      <span
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                          color: '#475569'
                        }}
                      >
                        Observed Symptoms
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      {result.detectedSymptoms && result.detectedSymptoms.length > 0 ? (
                        result.detectedSymptoms.map((sym, idx) => (
                          <span
                            key={idx}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              padding: '0.3rem 0.75rem',
                              borderRadius: '999px',
                              backgroundColor: '#f0f9ff',
                              color: '#0369a1',
                              fontWeight: 700,
                              fontSize: '0.8rem',
                              border: '1px solid #bae6fd'
                            }}
                          >
                            <CheckCircle2 size={13} color="#0284c7" />
                            {String(sym).replace(/_/g, ' ').toUpperCase()}
                          </span>
                        ))
                      ) : (
                        <span style={{ color: '#64748b', fontSize: '0.85rem' }}>
                          Baseline clinical observation recorded.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Column 2: Clinical Watch-List */}
                  <div
                    style={{
                      background: '#fffbeb',
                      border: '1px solid #fef3c7',
                      borderRadius: '14px',
                      padding: '1.15rem 1.25rem',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.75rem' }}>
                      <AlertTriangle size={16} color="#d97706" />
                      <span
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                          color: '#92400e'
                        }}
                      >
                        Warning Signs to Monitor
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      {result.aiAnalysis?.warningSignsToMonitor && result.aiAnalysis.warningSignsToMonitor.length > 0 ? (
                        result.aiAnalysis.warningSignsToMonitor.map((sign, idx) => (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.45rem',
                              color: '#78350f',
                              fontSize: '0.85rem',
                              lineHeight: 1.4
                            }}
                          >
                            <span style={{ color: '#f59e0b', fontSize: '0.9rem' }}>•</span>
                            <span>{sign}</span>
                          </div>
                        ))
                      ) : (
                        <div style={{ color: '#92400e', fontSize: '0.85rem' }}>
                          No critical immediate red flags identified.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Recommended Specialist Doctors Section (50 km Enforced) */}
          <div style={{ marginBottom: '3rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Stethoscope size={24} color="var(--primary)" />
                  Predicted Specialists ({result.riskLevel} Level): {result.recommendedSpecialization}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.25rem 0 0' }}>
                  {result.levelReasoning || `Showing level-matched verified specialists near ${locationName || 'Uttar Pradesh Healthcare Network'}:`}
                </p>
              </div>
              <Link to="/doctors" className="btn btn-secondary btn-sm">
                View All Doctors
              </Link>
            </div>

            {result.recommendedDoctors && result.recommendedDoctors.length > 0 ? (
              <div className="grid-2">
                {result.recommendedDoctors.map((doc) => (
                  <DoctorCard
                    key={doc._id}
                    doctor={doc}
                    onBookClick={handleOpenBooking}
                    predictionId={result.savedRecord?._id}
                  />
                ))}
              </div>
            ) : (
              <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
                  No verified {result.recommendedSpecialization} doctors found within 50,000 metres (50 km) of your current location.
                </p>
                <Link to="/doctors" className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
                  Browse All Available Clinics
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {selectedDoctor && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
          padding: '1rem'
        }}>
          <div className="card" style={{ maxWidth: '520px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Book Consultation</h3>
              <button onClick={() => setSelectedDoctor(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            {bookingSuccess ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <CheckCircle2 size={54} color="var(--success)" style={{ margin: '0 auto 1rem' }} />
                <h3>Appointment Confirmed!</h3>
                <p style={{ color: 'var(--text-muted)', margin: '0.75rem 0 1.5rem' }}>
                  Your appointment with <strong>{selectedDoctor.name}</strong> on{' '}
                  <strong>{bookingSuccess.appointmentDate}</strong> at{' '}
                  <strong>{bookingSuccess.appointmentTime}</strong> is booked.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                  <Link to="/appointments" className="btn btn-primary">
                    View Appointments
                  </Link>
                  <button onClick={() => setSelectedDoctor(null)} className="btn btn-secondary">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking}>
                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}>
                  <div style={{ fontWeight: 700 }}>{selectedDoctor.name}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {selectedDoctor.specialization} &bull; {selectedDoctor.hospital}
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)', marginTop: '0.25rem' }}>
                    Fee: ₹{selectedDoctor.consultationFee || 500}
                  </div>
                </div>

                {!isAuthenticated && (
                  <div style={{
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '1rem',
                    fontSize: '0.88rem'
                  }}>
                    <div style={{ fontWeight: 700, color: '#1e40af', marginBottom: '0.25rem' }}>
                      Patient Account Required for Booking
                    </div>
                    <p style={{ color: '#1e3a8a', margin: '0 0 0.6rem 0' }}>
                      Please log in to confirm your appointment with {selectedDoctor.name}.
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link to="/login" className="btn btn-primary btn-sm" style={{ padding: '0.4rem 0.85rem', fontSize: '0.82rem' }}>
                        Log In to Book
                      </Link>
                      <Link to="/register" className="btn btn-secondary btn-sm" style={{ padding: '0.4rem 0.85rem', fontSize: '0.82rem' }}>
                        Register New Patient
                      </Link>
                    </div>
                  </div>
                )}

                {bookingError && (
                  <div style={{
                    background: 'var(--danger-bg)',
                    color: 'var(--danger)',
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '1rem',
                    fontSize: '0.88rem'
                  }}>
                    {bookingError}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Consultation Date</label>
                  <input
                    type="date"
                    className="form-control"
                    min={new Date().toISOString().split('T')[0]}
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Available Time Slot</label>
                  <select
                    className="form-control"
                    value={appointmentTime}
                    onChange={(e) => setAppointmentTime(e.target.value)}
                    required
                  >
                    {selectedDoctor.availableSlots?.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Reason</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                  <button type="button" onClick={() => setSelectedDoctor(null)} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={bookingLoading}>
                    {bookingLoading ? 'Confirming...' : 'Confirm Booking'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Animation Styles */}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(1.4); opacity: 0; }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default VoiceAssistant;
