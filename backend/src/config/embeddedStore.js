const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Generate unique ID
const generateId = () => {
  return 'emb_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
};

// Initial Seed Dataset
const getInitialData = () => {
  const salt = bcrypt.genSaltSync(10);
  const adminPasswordHash = bcrypt.hashSync('admin123', salt);
  const doctorPasswordHash = bcrypt.hashSync('doctor123', salt);
  const patientPasswordHash = bcrypt.hashSync('patient123', salt);

  const adminUserId = 'usr_admin_001';
  const docSarahUserId = 'usr_doc_001';
  const docRajeshUserId = 'usr_doc_002';
  const docAnitaUserId = 'usr_doc_003';
  const docDavidUserId = 'usr_doc_004';
  const patientUserId = 'usr_pat_001';

  const docSarahId = 'doc_001';
  const docRajeshId = 'doc_002';
  const docAnitaId = 'doc_003';
  const docDavidId = 'doc_004';
  const docVikramId = 'doc_005';
  const docPriyaId = 'doc_006';
  const docArisId = 'doc_007';
  const docRohanId = 'doc_008';
  const docAnanyaId = 'doc_009';
  const docKabirId = 'doc_010';
  const patientId = 'pat_001';

  const docVikramUserId = 'usr_doc_005';
  const docPriyaUserId = 'usr_doc_006';
  const docArisUserId = 'usr_doc_007';
  const docRohanUserId = 'usr_doc_008';
  const docAnanyaUserId = 'usr_doc_009';
  const docKabirUserId = 'usr_doc_010';

  return {
    users: [
      {
        _id: adminUserId,
        name: 'System Administrator',
        email: 'admin@medai.com',
        password: adminPasswordHash,
        role: 'ADMIN',
        createdAt: new Date().toISOString()
      },
      {
        _id: docSarahUserId,
        name: 'Dr. Sarah Mitchell',
        email: 'dr.sarah@medai.com',
        password: doctorPasswordHash,
        role: 'DOCTOR',
        createdAt: new Date().toISOString()
      },
      {
        _id: docRajeshUserId,
        name: 'Dr. Rajesh Rao',
        email: 'dr.rajesh@medai.com',
        password: doctorPasswordHash,
        role: 'DOCTOR',
        createdAt: new Date().toISOString()
      },
      {
        _id: docAnitaUserId,
        name: 'Dr. Anita Desai',
        email: 'dr.anita@medai.com',
        password: doctorPasswordHash,
        role: 'DOCTOR',
        createdAt: new Date().toISOString()
      },
      {
        _id: docDavidUserId,
        name: 'Dr. David Miller',
        email: 'dr.david@medai.com',
        password: doctorPasswordHash,
        role: 'DOCTOR',
        createdAt: new Date().toISOString()
      },
      {
        _id: docVikramUserId,
        name: 'Dr. Vikram Malhotra',
        email: 'dr.vikram@medai.com',
        password: doctorPasswordHash,
        role: 'DOCTOR',
        createdAt: new Date().toISOString()
      },
      {
        _id: docPriyaUserId,
        name: 'Dr. Priya Sharma',
        email: 'dr.priya@medai.com',
        password: doctorPasswordHash,
        role: 'DOCTOR',
        createdAt: new Date().toISOString()
      },
      {
        _id: docArisUserId,
        name: 'Dr. Aris Thorne',
        email: 'dr.aris@medai.com',
        password: doctorPasswordHash,
        role: 'DOCTOR',
        createdAt: new Date().toISOString()
      },
      {
        _id: docRohanUserId,
        name: 'Dr. Rohan Mehta',
        email: 'dr.rohan@medai.com',
        password: doctorPasswordHash,
        role: 'DOCTOR',
        createdAt: new Date().toISOString()
      },
      {
        _id: docAnanyaUserId,
        name: 'Dr. Ananya Sen',
        email: 'dr.ananya@medai.com',
        password: doctorPasswordHash,
        role: 'DOCTOR',
        createdAt: new Date().toISOString()
      },
      {
        _id: docKabirUserId,
        name: 'Dr. Kabir Verma',
        email: 'dr.kabir@medai.com',
        password: doctorPasswordHash,
        role: 'DOCTOR',
        createdAt: new Date().toISOString()
      },
      {
        _id: patientUserId,
        name: 'John Doe',
        email: 'patient@medai.com',
        password: patientPasswordHash,
        role: 'PATIENT',
        createdAt: new Date().toISOString()
      }
    ],
    patients: [
      {
        _id: patientId,
        userId: patientUserId,
        age: 34,
        gender: 'Male',
        phone: '+1 555-0199-432',
        address: '742 Evergreen Terrace, Springfield',
        bloodGroup: 'O+',
        createdAt: new Date().toISOString()
      }
    ],
    doctors: [
      {
        _id: docSarahId,
        userId: docSarahUserId,
        name: 'Dr. Sarah Mitchell',
        specialization: 'Hematologist',
        qualification: 'MBBS, MD (Hematology), FACP',
        experience: 14,
        hospital: 'Apex Medical Center & Institute',
        location: 'Metro City Hospital Tower A',
        address: 'Tower A, Floor 4, Metro Medical City, Central Hub',
        latitude: 28.6200,
        longitude: 77.2100,
        isVerified: true,
        verificationStatus: 'VERIFIED',
        consultationFee: 750,
        available: true,
        availableSlots: ['09:00 AM', '10:30 AM', '02:00 PM', '04:00 PM'],
        createdAt: new Date().toISOString()
      },
      {
        _id: docRajeshId,
        userId: docRajeshUserId,
        name: 'Dr. Rajesh Rao',
        specialization: 'Oncologist',
        qualification: 'MBBS, MS, DNB (Medical Oncology)',
        experience: 16,
        hospital: 'National Cancer Research Hospital',
        location: 'Healthcare Boulevard East',
        address: 'Block B, National Research Hospital, East Wing',
        latitude: 28.5800,
        longitude: 77.2300,
        isVerified: true,
        verificationStatus: 'VERIFIED',
        consultationFee: 900,
        available: true,
        availableSlots: ['10:00 AM', '11:30 AM', '03:00 PM', '05:00 PM'],
        createdAt: new Date().toISOString()
      },
      {
        _id: docAnitaId,
        userId: docAnitaUserId,
        name: 'Dr. Anita Desai',
        specialization: 'Pathologist',
        qualification: 'MBBS, MD (Pathology), DCP',
        experience: 11,
        hospital: 'Central Clinical Diagnostic Labs',
        location: 'Parkside Medical District',
        address: 'Suite 12, Parkside Diagnostics, North Ring',
        latitude: 28.5400,
        longitude: 77.2600,
        isVerified: true,
        verificationStatus: 'VERIFIED',
        consultationFee: 600,
        available: true,
        availableSlots: ['09:30 AM', '11:00 AM', '01:30 PM', '03:30 PM'],
        createdAt: new Date().toISOString()
      },
      {
        _id: docDavidId,
        userId: docDavidUserId,
        name: 'Dr. David Miller',
        specialization: 'General Physician',
        qualification: 'MBBS, MD (General Medicine)',
        experience: 9,
        hospital: 'St. Jude Community Hospital',
        location: 'Downtown Health Plaza',
        address: 'Ground Floor, St. Jude Clinic, Pusa Road',
        latitude: 28.6300,
        longitude: 77.2200,
        isVerified: true,
        verificationStatus: 'VERIFIED',
        consultationFee: 450,
        available: true,
        availableSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM'],
        createdAt: new Date().toISOString()
      },
      {
        _id: docVikramId,
        userId: docVikramUserId,
        name: 'Dr. Vikram Malhotra',
        specialization: 'Cardiologist',
        qualification: 'MBBS, MD, DM (Cardiology), FACC',
        experience: 15,
        hospital: 'Heart & Vascular Care Institute',
        location: 'South City Cardiac Center',
        address: 'South City Cardiac Center, Block C',
        latitude: 28.6010,
        longitude: 77.2150,
        isVerified: true,
        verificationStatus: 'VERIFIED',
        consultationFee: 850,
        available: true,
        availableSlots: ['09:30 AM', '11:00 AM', '02:30 PM', '04:30 PM'],
        createdAt: new Date().toISOString()
      },
      {
        _id: docPriyaId,
        userId: docPriyaUserId,
        name: 'Dr. Priya Sharma',
        specialization: 'Pulmonologist',
        qualification: 'MBBS, MD (Pulmonary Medicine), FCCP',
        experience: 12,
        hospital: 'Chest & Respiratory Care Hospital',
        location: 'Green Park Medical Enclave',
        address: 'Green Park Medical Enclave, Wing 2',
        latitude: 28.5670,
        longitude: 77.2050,
        isVerified: true,
        verificationStatus: 'VERIFIED',
        consultationFee: 700,
        available: true,
        availableSlots: ['10:00 AM', '11:30 AM', '03:00 PM', '05:00 PM'],
        createdAt: new Date().toISOString()
      },
      {
        _id: docArisId,
        userId: docArisUserId,
        name: 'Dr. Aris Thorne',
        specialization: 'Neurologist',
        qualification: 'MBBS, MD, DM (Neurology)',
        experience: 13,
        hospital: 'NeuroScience Super Speciality Hospital',
        location: 'Midtown Neuro Institute',
        address: 'Midtown Neuro Institute, Tower B',
        latitude: 28.6350,
        longitude: 77.2180,
        isVerified: true,
        verificationStatus: 'VERIFIED',
        consultationFee: 800,
        available: true,
        availableSlots: ['09:00 AM', '11:00 AM', '01:30 PM', '04:00 PM'],
        createdAt: new Date().toISOString()
      },
      {
        _id: docRohanId,
        userId: docRohanUserId,
        name: 'Dr. Rohan Mehta',
        specialization: 'Orthopedic',
        qualification: 'MBBS, MS (Orthopedics), MCh',
        experience: 14,
        hospital: 'Bone & Joint Care Center',
        location: 'Westside Ortho Care',
        address: 'Westside Ortho Care, Health Plaza',
        latitude: 28.6500,
        longitude: 77.1950,
        isVerified: true,
        verificationStatus: 'VERIFIED',
        consultationFee: 650,
        available: true,
        availableSlots: ['10:00 AM', '12:00 PM', '02:00 PM', '04:30 PM'],
        createdAt: new Date().toISOString()
      },
      {
        _id: docAnanyaId,
        userId: docAnanyaUserId,
        name: 'Dr. Ananya Sen',
        specialization: 'Dermatologist',
        qualification: 'MBBS, MD (Dermatology & Venereology)',
        experience: 10,
        hospital: 'Skin & Allergy Specialty Clinic',
        location: 'Ring Road Skin Pavilion',
        address: 'Ring Road Skin Pavilion, Suite 4',
        latitude: 28.5850,
        longitude: 77.2350,
        isVerified: true,
        verificationStatus: 'VERIFIED',
        consultationFee: 550,
        available: true,
        availableSlots: ['09:30 AM', '11:30 AM', '02:00 PM', '03:30 PM'],
        createdAt: new Date().toISOString()
      },
      {
        _id: docKabirId,
        userId: docKabirUserId,
        name: 'Dr. Kabir Verma',
        specialization: 'General Physician',
        qualification: 'MBBS, MD (Internal Medicine & Infectious Diseases)',
        experience: 11,
        hospital: 'Global Infectious Disease Institute',
        location: 'Central Health Square',
        address: 'Central Health Square, Medical Block',
        latitude: 28.6250,
        longitude: 77.2100,
        isVerified: true,
        verificationStatus: 'VERIFIED',
        consultationFee: 500,
        available: true,
        availableSlots: ['09:00 AM', '10:30 AM', '01:00 PM', '03:00 PM'],
        createdAt: new Date().toISOString()
      }
    ],
    predictions: [
      {
        _id: 'pred_001',
        patientId: patientId,
        symptoms: {
          fever: 1,
          fatigue: 1,
          weight_loss: 1,
          bone_pain: 1,
          night_sweats: 0,
          swollen_nodes: 1,
          frequent_infections: 0,
          easy_bruising: 1
        },
        prediction: 'High Symptom Pattern Detected',
        riskLevel: 'HIGH',
        probability: 0.84,
        modelUsed: 'Logistic Regression',
        recommendedSpecialization: 'Hematologist',
        disclaimer:
          'This AI-based preliminary risk indication is NOT a confirmed medical diagnosis. Please consult a qualified specialist for clinical validation.',
        createdAt: new Date(Date.now() - 86400000).toISOString()
      }
    ],
    appointments: [
      {
        _id: 'appt_001',
        patientId: patientId,
        doctorId: docSarahId,
        predictionId: 'pred_001',
        appointmentDate: '2026-10-15',
        appointmentTime: '10:30 AM',
        reason: 'Follow-up consultation regarding persistent fatigue, swollen lymph nodes, and high preliminary risk score.',
        status: 'BOOKED',
        createdAt: new Date(Date.now() - 43200000).toISOString()
      }
    ],
    medicalRecords: [
      {
        _id: 'rec_001',
        patientId: patientId,
        doctorId: docSarahId,
        appointmentId: 'appt_001',
        predictionId: 'pred_001',
        notes: 'Initial clinical evaluation completed. Advised immediate Complete Blood Count (CBC) and peripheral blood smear review.',
        prescriptions: ['CBC with Differential', 'Peripheral Blood Smear Examination', 'Multivitamin supplement daily'],
        createdAt: new Date().toISOString()
      }
    ]
  };
};

class EmbeddedStore {
  constructor() {
    this.data = null;
    this.init();
  }

  init() {
    if (!fs.existsSync(DATA_FILE)) {
      this.data = getInitialData();
      this.save();
    } else {
      try {
        const raw = fs.readFileSync(DATA_FILE, 'utf8');
        this.data = JSON.parse(raw);
        // Hydrate doctors if missing verification/coords from older runs
        let updated = false;
        if (Array.isArray(this.data.doctors)) {
          this.data.doctors.forEach((d, idx) => {
            if (d.isVerified === undefined) {
              d.isVerified = true;
              d.verificationStatus = 'VERIFIED';
              updated = true;
            }
            if (d.latitude === undefined || d.latitude === null) {
              d.latitude = 28.6139 + idx * 0.015;
              d.longitude = 77.2090 + idx * 0.012;
              updated = true;
            }
            if (!d.address) {
              d.address = d.location || 'Central Medical Hub';
              updated = true;
            }
          });
        }
        if (updated) {
          this.save();
        }
      } catch (e) {
        this.data = getInitialData();
        this.save();
      }
    }
  }

  save() {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (e) {
      console.error('Failed to save embedded store:', e);
    }
  }

  // --- User Operations ---
  findUserByEmail(email) {
    if (!email) return null;
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    return this.data.users.find((u) => String(u._id) === String(id));
  }

  createUser(userData) {
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(userData.password, salt);
    const newUser = {
      _id: generateId(),
      name: userData.name,
      email: userData.email.toLowerCase(),
      password: hashedPassword,
      role: userData.role || 'PATIENT',
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  // --- Patient Operations ---
  findPatientByUserId(userId) {
    return this.data.patients.find((p) => String(p.userId) === String(userId));
  }

  findPatientById(id) {
    return this.data.patients.find((p) => String(p._id) === String(id));
  }

  createPatient(patientData) {
    const newPatient = {
      _id: generateId(),
      userId: patientData.userId,
      age: patientData.age || 25,
      gender: patientData.gender || 'Other',
      phone: patientData.phone || 'N/A',
      address: patientData.address || 'N/A',
      bloodGroup: patientData.bloodGroup || 'Unknown',
      createdAt: new Date().toISOString()
    };
    this.data.patients.push(newPatient);
    this.save();
    return newPatient;
  }

  updatePatient(userId, updateData) {
    let patient = this.findPatientByUserId(userId);
    if (!patient) {
      patient = this.createPatient({ userId, ...updateData });
    } else {
      Object.assign(patient, updateData);
      this.save();
    }
    return patient;
  }

  getAllPatients() {
    return this.data.patients.map((p) => {
      const user = this.findUserById(p.userId);
      return {
        ...p,
        userId: user ? { _id: user._id, name: user.name, email: user.email, role: user.role } : null
      };
    });
  }

  // --- Doctor Operations ---
  findDoctorByUserId(userId) {
    return this.data.doctors.find((d) => String(d.userId) === String(userId));
  }

  findDoctorById(id) {
    return this.data.doctors.find((d) => String(d._id) === String(id));
  }

  createDoctor(doctorData) {
    const newDoc = {
      _id: generateId(),
      userId: doctorData.userId,
      name: doctorData.name,
      specialization: doctorData.specialization || 'General Physician',
      qualification: doctorData.qualification || 'MBBS',
      experience: Number(doctorData.experience) || 3,
      hospital: doctorData.hospital || 'General Hospital',
      location: doctorData.location || 'City Center',
      address: doctorData.address || doctorData.location || 'City Center',
      latitude: doctorData.latitude !== undefined ? Number(doctorData.latitude) : 28.6139,
      longitude: doctorData.longitude !== undefined ? Number(doctorData.longitude) : 77.2090,
      isVerified: doctorData.isVerified !== undefined ? Boolean(doctorData.isVerified) : true,
      verificationStatus: doctorData.verificationStatus || 'VERIFIED',
      consultationFee: Number(doctorData.consultationFee) || 500,
      available: doctorData.available !== undefined ? doctorData.available : true,
      availableSlots: doctorData.availableSlots || [
        '09:00 AM',
        '10:30 AM',
        '02:00 PM',
        '04:00 PM'
      ],
      createdAt: new Date().toISOString()
    };
    this.data.doctors.push(newDoc);
    this.save();
    return newDoc;
  }

  updateDoctor(userId, updateData) {
    const doc = this.findDoctorByUserId(userId);
    if (doc) {
      Object.assign(doc, updateData);
      this.save();
      return doc;
    }
    return null;
  }

  deleteDoctor(id) {
    const index = this.data.doctors.findIndex((d) => String(d._id) === String(id));
    if (index !== -1) {
      const doc = this.data.doctors[index];
      this.data.doctors.splice(index, 1);
      // Remove associated user as well
      const uIdx = this.data.users.findIndex((u) => String(u._id) === String(doc.userId));
      if (uIdx !== -1) this.data.users.splice(uIdx, 1);
      this.save();
      return true;
    }
    return false;
  }

  getAllDoctors(filters = {}) {
    let docs = [...this.data.doctors];

    if (filters.specialization) {
      docs = docs.filter((d) => d.specialization === filters.specialization);
    }
    if (filters.available !== undefined) {
      docs = docs.filter((d) => d.available === filters.available);
    }
    if (filters.isVerified !== undefined) {
      docs = docs.filter((d) => d.isVerified === filters.isVerified);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      docs = docs.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.hospital.toLowerCase().includes(q) ||
          d.specialization.toLowerCase().includes(q)
      );
    }

    return docs.map((doc) => {
      const user = this.findUserById(doc.userId);
      return {
        ...doc,
        userId: user ? { _id: user._id, name: user.name, email: user.email, role: user.role } : null
      };
    });
  }

  // --- Prediction Operations ---
  createPrediction(predData) {
    const newPred = {
      _id: generateId(),
      patientId: predData.patientId,
      symptoms: predData.symptoms,
      prediction: predData.prediction,
      riskLevel: predData.riskLevel,
      probability: predData.probability,
      modelUsed: predData.modelUsed,
      recommendedSpecialization: predData.recommendedSpecialization,
      disclaimer: predData.disclaimer,
      createdAt: new Date().toISOString()
    };
    this.data.predictions.unshift(newPred);
    this.save();
    return newPred;
  }

  getPredictionsByPatientId(patientId) {
    return this.data.predictions.filter((p) => String(p.patientId) === String(patientId));
  }

  getPredictionById(id) {
    const pred = this.data.predictions.find((p) => String(p._id) === String(id));
    if (!pred) return null;
    const patient = this.findPatientById(pred.patientId);
    const user = patient ? this.findUserById(patient.userId) : null;
    return {
      ...pred,
      patientId: patient
        ? {
            ...patient,
            userId: user ? { _id: user._id, name: user.name, email: user.email } : null
          }
        : null
    };
  }

  // --- Appointment Operations ---
  createAppointment(apptData) {
    // Concurrency-safe slot collision check
    const activeStatuses = ['BOOKED', 'CONFIRMED', 'PENDING_CONFIRMATION', 'APPOINTMENT_REQUEST'];
    const conflict = this.data.appointments.find(
      (a) =>
        String(a.doctorId) === String(apptData.doctorId) &&
        a.appointmentDate === apptData.appointmentDate &&
        a.appointmentTime === apptData.appointmentTime &&
        activeStatuses.includes(a.status)
    );

    if (conflict) {
      const err = new Error(
        `The selected time slot (${apptData.appointmentTime}) on ${apptData.appointmentDate} is already reserved. Please choose another time.`
      );
      err.code = 'SLOT_CONFLICT';
      err.statusCode = 409;
      throw err;
    }

    const newAppt = {
      _id: generateId(),
      patientId: apptData.patientId,
      doctorId: apptData.doctorId,
      predictionId: apptData.predictionId || null,
      appointmentDate: apptData.appointmentDate,
      appointmentTime: apptData.appointmentTime,
      reason: apptData.reason,
      status: apptData.status || 'APPOINTMENT_REQUEST', // Clearly labeled appointment request
      createdAt: new Date().toISOString()
    };
    this.data.appointments.unshift(newAppt);
    this.save();
    return this.populateAppointment(newAppt);
  }

  populateAppointment(appt) {
    const doctor = this.findDoctorById(appt.doctorId);
    const patient = this.findPatientById(appt.patientId);
    const user = patient ? this.findUserById(patient.userId) : null;
    return {
      ...appt,
      doctorId: doctor || null,
      patientId: patient
        ? {
            ...patient,
            userId: user ? { _id: user._id, name: user.name, email: user.email, phone: patient.phone } : null
          }
        : null
    };
  }

  getAppointments(filters = {}) {
    let appts = [...this.data.appointments];
    if (filters.patientId) {
      appts = appts.filter((a) => String(a.patientId) === String(filters.patientId));
    }
    if (filters.doctorId) {
      appts = appts.filter((a) => String(a.doctorId) === String(filters.doctorId));
    }
    return appts.map((a) => this.populateAppointment(a));
  }

  findAppointmentById(id) {
    return this.data.appointments.find((a) => String(a._id) === String(id));
  }

  updateAppointmentStatus(id, status) {
    const appt = this.findAppointmentById(id);
    if (appt) {
      appt.status = status;
      this.save();
      return this.populateAppointment(appt);
    }
    return null;
  }

  // --- Medical Records ---
  createMedicalRecord(recData) {
    const newRec = {
      _id: generateId(),
      patientId: recData.patientId,
      doctorId: recData.doctorId,
      appointmentId: recData.appointmentId,
      predictionId: recData.predictionId || null,
      notes: recData.notes,
      prescriptions: recData.prescriptions || [],
      createdAt: new Date().toISOString()
    };
    this.data.medicalRecords.unshift(newRec);
    this.save();
    return newRec;
  }

  getMedicalRecords(patientId) {
    let recs = [...this.data.medicalRecords];
    if (patientId) {
      recs = recs.filter((r) => String(r.patientId) === String(patientId));
    }
    return recs.map((r) => {
      const doctor = this.findDoctorById(r.doctorId);
      return {
        ...r,
        doctorId: doctor || null
      };
    });
  }

  // --- Analytics ---
  getAnalytics() {
    const riskCounts = { LOW: 0, MEDIUM: 0, HIGH: 0 };
    const modelCounts = {};
    const apptCounts = { BOOKED: 0, COMPLETED: 0, CANCELLED: 0 };
    const specCounts = {};

    this.data.predictions.forEach((p) => {
      if (riskCounts[p.riskLevel] !== undefined) riskCounts[p.riskLevel]++;
      modelCounts[p.modelUsed] = (modelCounts[p.modelUsed] || 0) + 1;
      specCounts[p.recommendedSpecialization] =
        (specCounts[p.recommendedSpecialization] || 0) + 1;
    });

    this.data.appointments.forEach((a) => {
      if (apptCounts[a.status] !== undefined) apptCounts[a.status]++;
    });

    return {
      riskStats: Object.keys(riskCounts).map((k) => ({ _id: k, count: riskCounts[k] })),
      modelStats: Object.keys(modelCounts).map((k) => ({ _id: k, count: modelCounts[k] })),
      appointmentStats: Object.keys(apptCounts).map((k) => ({ _id: k, count: apptCounts[k] })),
      specializationStats: Object.keys(specCounts).map((k) => ({ _id: k, count: specCounts[k] }))
    };
  }
}

const embeddedStore = new EmbeddedStore();

module.exports = embeddedStore;
