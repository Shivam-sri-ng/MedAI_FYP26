// Professional doctor portrait resolver for MedAI platform
const FEMALE_NAMES = [
  'shalini', 'pooja', 'sunita', 'meera', 'anjali', 'neha', 'ritu', 'priya',
  'swati', 'kavita', 'vandana', 'sangeeta', 'rekha', 'sneha', 'divya', 'smita',
  'preeti', 'rashmi', 'anamika', 'pallavi', 'garima', 'manju', 'deepa', 'tanu',
  'monika', 'seema', 'anita', 'archana', 'sapna', 'radha', 'shashi', 'alka'
];

const FEMALE_AVATARS = [
  '/images/doctors/doc_f1.jpg',
  '/images/doctors/doc_f2.jpg',
  '/images/doctors/doc_f3.jpg',
  '/images/doctors/doc_f4.jpg'
];

const MALE_AVATARS = [
  '/images/doctors/doc_m1.jpg',
  '/images/doctors/doc_m2.jpg',
  '/images/doctors/doc_m3.jpg',
  '/images/doctors/hero_doctor.jpg'
];

export const getDoctorImage = (doctor) => {
  if (!doctor) return MALE_AVATARS[0];
  if (doctor.profileImage && typeof doctor.profileImage === 'string' && doctor.profileImage.trim() !== '') {
    return doctor.profileImage;
  }

  const name = (doctor.name || '').toLowerCase();
  const id = doctor._id || doctor.id || 'doc';

  // Check if female by first name token
  const isFemale = FEMALE_NAMES.some((fn) => name.includes(fn));

  // Deterministic hash based on name and id
  let hash = 0;
  for (let i = 0; i < (name + id).length; i++) {
    hash = (hash * 31 + (name + id).charCodeAt(i)) >>> 0;
  }

  if (isFemale) {
    return FEMALE_AVATARS[hash % FEMALE_AVATARS.length];
  }
  return MALE_AVATARS[hash % MALE_AVATARS.length];
};
