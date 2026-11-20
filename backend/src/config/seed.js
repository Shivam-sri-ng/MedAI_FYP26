const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Prediction = require('../models/Prediction');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_disease_prediction';
    console.log(`Connecting to MongoDB for seeding at: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    console.log('Clearing existing database collections...');
    await Promise.all([
      User.deleteMany(),
      Patient.deleteMany(),
      Doctor.deleteMany(),
      Prediction.deleteMany(),
      Appointment.deleteMany(),
      MedicalRecord.deleteMany()
    ]);

    console.log('Seeding Admin account...');
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@medai.com',
      password: 'admin123',
      role: 'ADMIN'
    });

    console.log('Seeding Doctors...');
    const doctorUsers = [
      {
        name: 'Dr. Sarah Mitchell',
        email: 'dr.sarah@medai.com',
        password: 'doctor123',
        specialization: 'Hematologist',
        qualification: 'MBBS, MD (Hematology), FACP',
        experience: 14,
        hospital: 'Apex Medical Center & Institute',
        location: 'Metro City Hospital Tower A',
        consultationFee: 750,
        availableSlots: ['09:00 AM', '10:30 AM', '02:00 PM', '04:00 PM']
      },
      {
        name: 'Dr. Rajesh Rao',
        email: 'dr.rajesh@medai.com',
        password: 'doctor123',
        specialization: 'Oncologist',
        qualification: 'MBBS, MS, DNB (Medical Oncology)',
        experience: 16,
        hospital: 'National Cancer Research Hospital',
        location: 'Healthcare Boulevard East',
        consultationFee: 900,
        availableSlots: ['10:00 AM', '11:30 AM', '03:00 PM', '05:00 PM']
      },
      {
        name: 'Dr. Anita Desai',
        email: 'dr.anita@medai.com',
        password: 'doctor123',
        specialization: 'Pathologist',
        qualification: 'MBBS, MD (Pathology), DCP',
        experience: 11,
        hospital: 'Central Clinical Diagnostic Labs',
        location: 'Parkside Medical District',
        consultationFee: 600,
        availableSlots: ['09:30 AM', '11:00 AM', '01:30 PM', '03:30 PM']
      },
      {
        name: 'Dr. David Miller',
        email: 'dr.david@medai.com',
        password: 'doctor123',
        specialization: 'General Physician',
        qualification: 'MBBS, MD (General Medicine)',
        experience: 9,
        hospital: 'St. Jude Community Hospital',
        location: 'Downtown Health Plaza',
        consultationFee: 450,
        availableSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM']
      },
      {
        name: 'Dr. Vikram Malhotra',
        email: 'dr.vikram@medai.com',
        password: 'doctor123',
        specialization: 'Cardiologist',
        qualification: 'MBBS, MD, DM (Cardiology), FACC',
        experience: 15,
        hospital: 'Heart & Vascular Care Institute',
        location: 'South City Cardiac Center',
        consultationFee: 850,
        availableSlots: ['09:30 AM', '11:00 AM', '02:30 PM', '04:30 PM']
      },
      {
        name: 'Dr. Priya Sharma',
        email: 'dr.priya@medai.com',
        password: 'doctor123',
        specialization: 'Pulmonologist',
        qualification: 'MBBS, MD (Pulmonary Medicine), FCCP',
        experience: 12,
        hospital: 'Chest & Respiratory Care Hospital',
        location: 'Green Park Medical Enclave',
        consultationFee: 700,
        availableSlots: ['10:00 AM', '11:30 AM', '03:00 PM', '05:00 PM']
      },
      {
        name: 'Dr. Aris Thorne',
        email: 'dr.aris@medai.com',
        password: 'doctor123',
        specialization: 'Neurologist',
        qualification: 'MBBS, MD, DM (Neurology)',
        experience: 13,
        hospital: 'NeuroScience Super Speciality Hospital',
        location: 'Midtown Neuro Institute',
        consultationFee: 800,
        availableSlots: ['09:00 AM', '11:00 AM', '01:30 PM', '04:00 PM']
      },
      {
        name: 'Dr. Rohan Mehta',
        email: 'dr.rohan@medai.com',
        password: 'doctor123',
        specialization: 'Orthopedic',
        qualification: 'MBBS, MS (Orthopedics), MCh',
        experience: 14,
        hospital: 'Bone & Joint Care Center',
        location: 'Westside Ortho Care',
        consultationFee: 650,
        availableSlots: ['10:00 AM', '12:00 PM', '02:00 PM', '04:30 PM']
      },
      {
        name: 'Dr. Ananya Sen',
        email: 'dr.ananya@medai.com',
        password: 'doctor123',
        specialization: 'Dermatologist',
        qualification: 'MBBS, MD (Dermatology & Venereology)',
        experience: 10,
        hospital: 'Skin & Allergy Specialty Clinic',
        location: 'Ring Road Skin Pavilion',
        consultationFee: 550,
        availableSlots: ['09:30 AM', '11:30 AM', '02:00 PM', '03:30 PM']
      },
      {
        name: 'Dr. Kabir Verma',
        email: 'dr.kabir@medai.com',
        password: 'doctor123',
        specialization: 'General Physician',
        qualification: 'MBBS, MD (Internal Medicine & Infectious Diseases)',
        experience: 11,
        hospital: 'Global Infectious Disease Institute',
        location: 'Central Health Square',
        consultationFee: 500,
        availableSlots: ['09:00 AM', '10:30 AM', '01:00 PM', '03:00 PM']
      }
    ];

    const createdDoctors = [];
    for (const d of doctorUsers) {
      const u = await User.create({
        name: d.name,
        email: d.email,
        password: d.password,
        role: 'DOCTOR'
      });

      const doc = await Doctor.create({
        userId: u._id,
        name: d.name,
        specialization: d.specialization,
        qualification: d.qualification,
        experience: d.experience,
        hospital: d.hospital,
        location: d.location,
        consultationFee: d.consultationFee,
        availableSlots: d.availableSlots
      });
      createdDoctors.push(doc);
    }

    console.log('Seeding Patients...');
    const patientUser = await User.create({
      name: 'John Doe',
      email: 'patient@medai.com',
      password: 'patient123',
      role: 'PATIENT'
    });

    const patient = await Patient.create({
      userId: patientUser._id,
      age: 34,
      gender: 'Male',
      phone: '+1 555-0199-432',
      address: '742 Evergreen Terrace, Springfield',
      bloodGroup: 'O+'
    });

    console.log('Seeding Sample Prediction...');
    const samplePrediction = await Prediction.create({
      patientId: patient._id,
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
      modelUsed: 'Random Forest',
      recommendedSpecialization: 'Hematologist',
      disclaimer:
        'This AI-based preliminary risk indication is NOT a confirmed medical diagnosis. Please consult a qualified specialist for clinical validation.'
    });

    console.log('Seeding Sample Appointment...');
    await Appointment.create({
      patientId: patient._id,
      doctorId: createdDoctors[0]._id, // Dr. Sarah Mitchell (Hematologist)
      predictionId: samplePrediction._id,
      appointmentDate: '2026-10-15',
      appointmentTime: '10:30 AM',
      reason: 'Follow-up consultation regarding persistent fatigue, swollen lymph nodes, and high preliminary risk score.',
      status: 'BOOKED'
    });

    console.log('Database Seeding Completed Successfully!');
    console.log('----------------------------------------------------');
    console.log('Default Credentials:');
    console.log('Admin:   admin@medai.com   / admin123');
    console.log('Doctor:  dr.sarah@medai.com / doctor123');
    console.log('Patient: patient@medai.com  / patient123');
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
