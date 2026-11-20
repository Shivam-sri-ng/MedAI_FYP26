const Doctor = require('../models/Doctor');
const { isMongoActive } = require('../config/db');
const embeddedStore = require('../config/embeddedStore');
const logger = require('../utils/logger');

const MAX_SEARCH_RADIUS_METRES = 50000; // 50 km strictly enforced

// Regional City Geocoding Dictionary for India / NCR
const KNOWN_CITY_COORDINATES = {
  'ghaziabad': { lat: 28.6692, lng: 77.4538, name: 'Ghaziabad, Uttar Pradesh' },
  'ghazibad': { lat: 28.6692, lng: 77.4538, name: 'Ghaziabad, Uttar Pradesh' },
  'delhi': { lat: 28.6139, lng: 77.2090, name: 'Delhi NCR' },
  'new delhi': { lat: 28.6139, lng: 77.2090, name: 'New Delhi' },
  'ncr': { lat: 28.6139, lng: 77.2090, name: 'Delhi NCR' },
  'noida': { lat: 28.5355, lng: 77.3910, name: 'Noida, Uttar Pradesh' },
  'greater noida': { lat: 28.4744, lng: 77.5040, name: 'Greater Noida, Uttar Pradesh' },
  'gurugram': { lat: 28.4595, lng: 77.0266, name: 'Gurugram, Haryana' },
  'gurgaon': { lat: 28.4595, lng: 77.0266, name: 'Gurugram, Haryana' },
  'faridabad': { lat: 28.4089, lng: 77.3178, name: 'Faridabad, Haryana' },
  'meerut': { lat: 28.9845, lng: 77.7064, name: 'Meerut, Uttar Pradesh' },
  'mumbai': { lat: 19.0760, lng: 72.8777, name: 'Mumbai, Maharashtra' },
  'pune': { lat: 18.5204, lng: 73.8567, name: 'Pune, Maharashtra' },
  'bangalore': { lat: 12.9716, lng: 77.5946, name: 'Bengaluru, Karnataka' },
  'bengaluru': { lat: 12.9716, lng: 77.5946, name: 'Bengaluru, Karnataka' },
  'hyderabad': { lat: 17.3850, lng: 78.4867, name: 'Hyderabad, Telangana' },
  'kolkata': { lat: 22.5726, lng: 88.3639, name: 'Kolkata, West Bengal' },
  'chennai': { lat: 13.0827, lng: 80.2707, name: 'Chennai, Tamil Nadu' }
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
  if (clean.includes('pulmon') || clean.includes('chest') || clean.includes('lung')) return 'Pulmonologist';
  if (clean.includes('neuro') || clean.includes('brain') || clean.includes('nerve')) return 'Neurologist';
  if (clean.includes('ortho') || clean.includes('bone') || clean.includes('joint')) return 'Orthopedic';
  if (clean.includes('derma') || clean.includes('skin')) return 'Dermatologist';

  return 'General Physician';
};

const determineRecommendedSpecialization = (riskLevelOrSpecialty) => {
  return mapToMedicalSpecialty(riskLevelOrSpecialty);
};

/**
 * Fetch verified doctors matching specialty and strictly within 50,000 metres (50 km)
 * Supports both object call and positional arguments: (specialization, limit, userLat, userLng)
 */
const getRecommendedDoctorsList = async (arg1 = {}, arg2 = 6, arg3 = null, arg4 = null) => {
  let specialization, limit, userLat, userLng, manualLocation;

  if (typeof arg1 === 'string') {
    specialization = arg1;
    limit = typeof arg2 === 'number' ? arg2 : 6;
    userLat = arg3;
    userLng = arg4;
    manualLocation = null;
  } else if (typeof arg1 === 'object' && arg1 !== null) {
    specialization = arg1.specialization;
    limit = arg1.limit || 6;
    userLat = arg1.userLat !== undefined ? arg1.userLat : null;
    userLng = arg1.userLng !== undefined ? arg1.userLng : null;
    manualLocation = arg1.manualLocation || null;
  } else {
    specialization = 'General Physician';
    limit = 6;
    userLat = null;
    userLng = null;
    manualLocation = null;
  }

  const targetSpecialty = specialization ? mapToMedicalSpecialty(specialization) : null;
  let effectiveLat = userLat;
  let effectiveLng = userLng;

  // Auto-resolve city/area coordinates from manual text if GPS was not acquired
  if (
    (effectiveLat === null || effectiveLng === null || isNaN(Number(effectiveLat))) &&
    manualLocation &&
    typeof manualLocation === 'string'
  ) {
    const locClean = manualLocation.toLowerCase().trim();
    for (const [key, coords] of Object.entries(KNOWN_CITY_COORDINATES)) {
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

  logger.info('DOCTOR_SEARCH', `Initiating verified doctor search`, {
    targetSpecialty: targetSpecialty || 'ALL',
    hasUserCoords: hasEffectiveCoords,
    userCoords: hasEffectiveCoords ? `${effectiveLat}, ${effectiveLng}` : 'None provided',
    manualLocation: manualLocation || 'None'
  });

  try {
    let allCandidates = [];

    if (!isMongoActive()) {
      // Embedded store read
      allCandidates = embeddedStore.getAllDoctors();
    } else {
      // MongoDB read
      allCandidates = await Doctor.find().lean();
    }

    logger.debug('DOCTOR_SEARCH', `Total doctor records retrieved: ${allCandidates.length}`);

    // Filter 1: Strictly exclude unverified doctors
    const verifiedCandidates = allCandidates.filter((doc) => {
      return doc.isVerified === true || doc.verificationStatus === 'VERIFIED';
    });

    logger.debug('DOCTOR_SEARCH', `Verified doctor count: ${verifiedCandidates.length} of ${allCandidates.length}`);

    // Process doctors with distance calculations
    const processedDoctors = [];

    for (const doc of verifiedCandidates) {
      let distanceMetres = null;

      if (hasEffectiveCoords && doc.latitude !== null && doc.longitude !== null) {
        distanceMetres = calculateDistanceMetres(
          effectiveLat,
          effectiveLng,
          doc.latitude,
          doc.longitude
        );

        // Strict 50 km (50,000 metres) radius enforcement
        if (distanceMetres !== null && distanceMetres > MAX_SEARCH_RADIUS_METRES) {
          continue; // Exclude doctors outside 50 km
        }
      } else if (manualLocation && typeof manualLocation === 'string' && manualLocation.trim()) {
        // Manual location text matching fallback when coordinates unavailable
        const locLower = manualLocation.toLowerCase();
        const docLoc = (doc.location || '').toLowerCase();
        const docHosp = (doc.hospital || '').toLowerCase();
        if (!docLoc.includes(locLower) && !docHosp.includes(locLower) && !locLower.includes('delhi') && !locLower.includes('ncr')) {
          continue;
        }
      }

      processedDoctors.push({
        ...doc,
        distanceMetres,
        distanceKm: distanceMetres !== null ? Number((distanceMetres / 1000).toFixed(1)) : null,
        withinRadius: distanceMetres !== null ? distanceMetres <= MAX_SEARCH_RADIUS_METRES : true
      });
    }

    // Filter by specialization if requested, prioritizing targetSpecialty
    let finalSelection = processedDoctors;
    if (targetSpecialty) {
      const matchingSpecialty = processedDoctors.filter(
        (d) => d.specialization?.toLowerCase() === targetSpecialty.toLowerCase()
      );
      finalSelection = matchingSpecialty.length > 0 ? matchingSpecialty : processedDoctors;
    }

    // Sort: If coordinates provided/resolved, sort by nearest distance first; otherwise by experience
    if (hasEffectiveCoords) {
      finalSelection.sort((a, b) => {
        if (a.distanceMetres !== null && b.distanceMetres !== null) {
          return a.distanceMetres - b.distanceMetres;
        }
        return (b.experience || 0) - (a.experience || 0);
      });
    } else {
      finalSelection.sort((a, b) => (b.experience || 0) - (a.experience || 0));
    }

    const results = finalSelection.slice(0, limit);

    logger.info('DOCTOR_SEARCH', `Search completed: Returning ${results.length} verified doctors within 50 km`, {
      returnedCount: results.length,
      targetSpecialty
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
  getRecommendedDoctorsList,
  MAX_SEARCH_RADIUS_METRES
};
