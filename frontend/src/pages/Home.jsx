import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Stethoscope,
  ShieldCheck,
  Calendar,
  ArrowRight,
  HeartPulse,
  Award,
  Mic,
  Sparkles,
  ClipboardList,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Navigation,
  Clock,
  Star,
  Users,
  Building,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { doctorService } from '../services/doctorService';
import { getDoctorImage } from '../utils/doctorImages';

// 6 Featured Doctors for the Interactive Hero Slider with transparent cutouts & distinct locations
const HERO_SLIDER_DOCTORS = [
  {
    id: 'slide_1',
    name: 'Dr. Pradeep Kumar, MD',
    role: 'Chief Medical Officer & Senior Physician',
    hospital: 'Yashoda Super Speciality Hospital, Nehru Nagar',
    location: 'Nehru Nagar, Ghaziabad',
    cityTag: 'Ghaziabad, UP',
    specialization: 'General Physician',
    rating: '4.96',
    patients: '2,600+ Consultations',
    experience: '18 yrs practice',
    fee: 600,
    distanceKm: '4.5 km away',
    image: '/images/doctors/slider_cutout1.png',
    fallbackImage: '/images/doctors/hero_doctor.jpg',
    status: 'ON DUTY IN GHAZIABAD',
    statusBg: '#10b981',
    accentColor: '#38bdf8'
  },
  {
    id: 'slide_2',
    name: 'Dr. Amit Sharma, MD, DM',
    role: 'Senior Interventional Cardiologist',
    hospital: 'Fortis Hospital, Sector 62',
    location: 'Sector 62, Noida',
    cityTag: 'Noida, UP',
    specialization: 'Cardiologist',
    rating: '4.98',
    patients: '3,200+ Consultations',
    experience: '20 yrs practice',
    fee: 1000,
    distanceKm: '8.4 km away',
    image: '/images/doctors/slider_cutout2.png',
    fallbackImage: '/images/doctors/doc_m1.jpg',
    status: 'ON DUTY IN NOIDA',
    statusBg: '#0284c7',
    accentColor: '#60a5fa'
  },
  {
    id: 'slide_3',
    name: 'Dr. Shalini Agrawal, MD, FACP',
    role: 'Senior Clinical Hematologist & Oncologist',
    hospital: 'Max Super Speciality Hospital, Vaishali',
    location: 'Vaishali / Gr. Noida Corridor',
    cityTag: 'Greater Noida, UP',
    specialization: 'Hematologist',
    rating: '4.94',
    patients: '1,950+ Consultations',
    experience: '15 yrs practice',
    fee: 800,
    distanceKm: '5.2 km away',
    image: '/images/doctors/slider_cutout3.png',
    fallbackImage: '/images/doctors/doc_f1.jpg',
    status: 'ON DUTY IN GR. NOIDA',
    statusBg: '#7c3aed',
    accentColor: '#c084fc'
  },
  {
    id: 'slide_4',
    name: 'Dr. Rajiv Nayan, MD',
    role: 'Head of Clinical Pathology & Diagnostics',
    hospital: 'Sarvodaya Hospital, Kavi Nagar',
    location: 'Kavi Nagar & Meerut Road',
    cityTag: 'Meerut / Ghaziabad',
    specialization: 'Pathologist',
    rating: '4.91',
    patients: '2,300+ Consultations',
    experience: '16 yrs practice',
    fee: 650,
    distanceKm: '3.8 km away',
    image: '/images/doctors/slider_cutout4.png',
    fallbackImage: '/images/doctors/doc_m2.jpg',
    status: 'ON DUTY IN MEERUT',
    statusBg: '#ea580c',
    accentColor: '#fb923c'
  },
  {
    id: 'slide_5',
    name: 'Dr. Vikram Malhotra, MD, FCCP',
    role: 'Chief of Pulmonology & Critical Care',
    hospital: 'Santosh Super Speciality Hospital',
    location: 'Pratap Vihar & Anand Vihar Border',
    cityTag: 'Delhi NCR Border',
    specialization: 'Pulmonologist',
    rating: '4.93',
    patients: '2,100+ Consultations',
    experience: '17 yrs practice',
    fee: 750,
    distanceKm: '6.5 km away',
    image: '/images/doctors/slider_cutout5.png',
    fallbackImage: '/images/doctors/doc_m3.jpg',
    status: 'ON DUTY IN DELHI NCR',
    statusBg: '#059669',
    accentColor: '#34d399'
  },
  {
    id: 'slide_6',
    name: 'Dr. Pooja Verma, MD, DM',
    role: 'Senior Consultant Neurologist',
    hospital: 'Regency Hospital & Medanta Center',
    location: 'Lucknow & Central UP Care Hub',
    cityTag: 'Lucknow (Central UP)',
    specialization: 'Neurologist',
    rating: '4.97',
    patients: '2,800+ Consultations',
    experience: '19 yrs practice',
    fee: 900,
    distanceKm: 'State Hub (UP)',
    image: '/images/doctors/slider_cutout6.png',
    fallbackImage: '/images/doctors/doc_f2.jpg',
    status: 'ON DUTY IN LUCKNOW (UP)',
    statusBg: '#d97706',
    accentColor: '#fbbf24'
  }
];

const FEATURED_FALLBACK_DOCTORS = [
  {
    _id: 'doc_ghz_001',
    name: 'Dr. Pradeep Kumar',
    specialization: 'General Physician',
    qualification: 'MBBS, MD (General Medicine)',
    experience: 18,
    hospital: 'Yashoda Super Speciality Hospital, Nehru Nagar',
    location: 'Nehru Nagar, Ghaziabad',
    consultationFee: 600,
    distanceKm: 4.5,
    isVerified: true
  },
  {
    _id: 'doc_ghz_003',
    name: 'Dr. Shalini Agrawal',
    specialization: 'Hematologist',
    qualification: 'MBBS, MD (Hematology), FACP',
    experience: 15,
    hospital: 'Max Super Speciality Hospital, Vaishali',
    location: 'Sector 1, Vaishali, Ghaziabad',
    consultationFee: 800,
    distanceKm: 5.2,
    isVerified: true
  },
  {
    _id: 'doc_ghz_006',
    name: 'Dr. Rajiv Nayan',
    specialization: 'Pathologist',
    qualification: 'MBBS, MD (Pathology)',
    experience: 16,
    hospital: 'Sarvodaya Hospital, Kavi Nagar',
    location: 'C-Block, Kavi Nagar, Ghaziabad',
    consultationFee: 650,
    distanceKm: 3.8,
    isVerified: true
  },
  {
    _id: 'doc_noida_001',
    name: 'Dr. Amit Sharma',
    specialization: 'Cardiologist',
    qualification: 'MBBS, MD, DM (Cardiology)',
    experience: 20,
    hospital: 'Fortis Hospital, Sector 62',
    location: 'Sector 62, Noida',
    consultationFee: 1000,
    distanceKm: 8.4,
    isVerified: true
  }
];

const Home = () => {
  const [featuredDoctors, setFeaturedDoctors] = useState(FEATURED_FALLBACK_DOCTORS);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-play slider every 3.8s, pauses when user hovers
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDER_DOCTORS.length);
    }, 3800);
    return () => clearInterval(interval);
  }, [isPaused]);

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDER_DOCTORS.length) % HERO_SLIDER_DOCTORS.length);
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDER_DOCTORS.length);
  };

  useEffect(() => {
    const fetchTopDoctors = async () => {
      try {
        const res = await doctorService.getAllDoctors({ limit: 4 });
        if (res.success && res.data && res.data.length >= 4) {
          setFeaturedDoctors(res.data.slice(0, 4));
        }
      } catch (err) {
        // Fallback already pre-populated
      }
    };
    fetchTopDoctors();
  }, []);

  const currentDoc = HERO_SLIDER_DOCTORS[activeSlide];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="hero" style={{ padding: '4rem 0 3.5rem', background: 'radial-gradient(circle at 15% 20%, #eff6ff 0%, #f0fdf4 35%, #f8fafc 85%)' }}>
        <div className="container hero-grid">
          {/* Left Column: Hero Copy & Actions */}
          <div>
            {/* Live Clinical Network Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '0.4rem 1rem',
                background: 'rgba(37, 99, 235, 0.08)',
                color: '#1d4ed8',
                borderRadius: '999px',
                fontSize: '0.82rem',
                fontWeight: 700,
                letterSpacing: '0.02em',
                border: '1px solid rgba(191, 219, 254, 0.9)',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.06)',
                marginBottom: '1.25rem'
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#10b981',
                  boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.25)',
                  display: 'inline-block'
                }}
              />
              Verified Clinical Network &bull; Ghaziabad, Noida &amp; 75 UP Districts
            </div>

            <h1
              className="hero-title"
              style={{
                fontSize: '2.85rem',
                fontWeight: 800,
                lineHeight: 1.18,
                color: '#0f172a',
                letterSpacing: '-0.025em',
                marginBottom: '1.25rem'
              }}
            >
              AI-Powered Disease Prediction &amp;{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                Doctor Recommendation
              </span>
            </h1>

            <p
              className="hero-subtitle"
              style={{
                fontSize: '1.1rem',
                color: '#475569',
                lineHeight: 1.65,
                marginBottom: '2rem',
                maxWidth: '620px'
              }}
            >
              Empowering proactive clinical wellness. Report symptoms in Hindi or English using conversational Voice AI or our guided medical checklist, receive instant risk stratification, and connect directly with <strong>137+ verified hospital specialists</strong> across all NCR &amp; Uttar Pradesh locations.
            </p>

            {/* Aesthetic CTA Group */}
            <div className="hero-buttons" style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Link
                to="/voice-assistant"
                className="btn btn-lg"
                style={{
                  background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)',
                  color: '#ffffff',
                  boxShadow: '0 6px 20px rgba(37, 99, 235, 0.35)',
                  fontWeight: 700,
                  borderRadius: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.85rem 1.4rem'
                }}
              >
                <Mic size={20} /> Speak Symptoms (Voice Care)
              </Link>

              <Link
                to="/symptoms"
                className="btn btn-lg"
                style={{
                  background: '#ffffff',
                  color: '#1e293b',
                  border: '1.5px solid #cbd5e1',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                  fontWeight: 600,
                  borderRadius: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.85rem 1.35rem'
                }}
              >
                <Activity size={20} color="#2563eb" /> Symptom Checklist
              </Link>

              <Link
                to="/doctors"
                className="btn btn-lg"
                style={{
                  background: '#f0f9ff',
                  color: '#0369a1',
                  border: '1.5px solid #bae6fd',
                  fontWeight: 600,
                  borderRadius: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.85rem 1.25rem'
                }}
              >
                <Stethoscope size={20} color="#0284c7" /> Browse 137+ Doctors
              </Link>
            </div>

            {/* Trust Micro-Indicators */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1.5rem',
                marginTop: '1.75rem',
                fontSize: '0.84rem',
                color: '#64748b',
                fontWeight: 600,
                flexWrap: 'wrap'
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <CheckCircle2 size={16} color="#10b981" /> ICMR Clinical Protocols
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Navigation size={15} color="#0284c7" /> 50km Smart GPS Matching
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <ShieldCheck size={16} color="#2563eb" /> 100% Free AI Triage
              </span>
            </div>
          </div>

          {/* Right Column: 6-Doctor Auto-Rotating Slider with Transparent Doctor Cutouts */}
          <div>
            <div
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              style={{
                borderRadius: '24px',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(15, 23, 42, 0.04)',
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              {/* Doctor Visual Banner with Transparent Medical Aura Backdrop */}
              <div
                style={{
                  position: 'relative',
                  height: '245px',
                  width: '100%',
                  overflow: 'hidden',
                  background: 'linear-gradient(135deg, #0b1329 0%, #172554 50%, #0369a1 100%)',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center'
                }}
              >
                {/* Ambient Radial Glow behind the transparent doctor */}
                <div
                  style={{
                    position: 'absolute',
                    width: '320px',
                    height: '320px',
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${currentDoc.accentColor || 'rgba(56, 189, 248, 0.4)'} 0%, rgba(37, 99, 235, 0.2) 45%, transparent 75%)`,
                    top: '-30px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    pointerEvents: 'none',
                    opacity: 0.85
                  }}
                />

                {/* Top Floating Pills: City Location & Verified Rating */}
                <div
                  style={{
                    position: 'absolute',
                    top: '0.85rem',
                    left: '1rem',
                    right: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    zIndex: 10
                  }}
                >
                  {/* City/Location Pill */}
                  <div
                    style={{
                      background: 'rgba(15, 23, 42, 0.8)',
                      backdropFilter: 'blur(8px)',
                      padding: '0.28rem 0.75rem',
                      borderRadius: '999px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: currentDoc.accentColor || '#38bdf8',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)'
                    }}
                  >
                    <MapPin size={13} color={currentDoc.accentColor || '#38bdf8'} />
                    <span>{currentDoc.cityTag}</span>
                  </div>

                  {/* Rating Pill */}
                  <div
                    style={{
                      background: 'rgba(255, 255, 255, 0.95)',
                      backdropFilter: 'blur(8px)',
                      padding: '0.28rem 0.75rem',
                      borderRadius: '999px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: '#0f172a',
                      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)'
                    }}
                  >
                    <Star size={13} fill="#f59e0b" color="#f59e0b" />
                    <span>{currentDoc.rating} &bull; {currentDoc.patients}</span>
                  </div>
                </div>

                {/* Navigation Chevron: Prev */}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handlePrevSlide();
                  }}
                  aria-label="Previous Doctor"
                  style={{
                    position: 'absolute',
                    left: '0.65rem',
                    top: '48%',
                    transform: 'translateY(-50%)',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.85)',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0f172a',
                    zIndex: 12,
                    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <ChevronLeft size={18} />
                </button>

                {/* Navigation Chevron: Next */}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleNextSlide();
                  }}
                  aria-label="Next Doctor"
                  style={{
                    position: 'absolute',
                    right: '0.65rem',
                    top: '48%',
                    transform: 'translateY(-50%)',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.85)',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0f172a',
                    zIndex: 12,
                    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <ChevronRight size={18} />
                </button>

                {/* Transparent Doctor Cutout Image */}
                <img
                  key={currentDoc.id}
                  src={currentDoc.image}
                  alt={currentDoc.name}
                  className="doctor-slide-animate"
                  style={{
                    height: '215px',
                    width: 'auto',
                    maxWidth: '85%',
                    objectFit: 'contain',
                    zIndex: 5,
                    filter: 'drop-shadow(0 12px 20px rgba(0, 0, 0, 0.55))'
                  }}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = currentDoc.fallbackImage;
                  }}
                />

                {/* Bottom Shadow Gradient for Text Contrast */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '85px',
                    background: 'linear-gradient(to top, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.6) 55%, transparent 100%)',
                    zIndex: 6
                  }}
                />

                {/* Doctor Identity Banner at bottom of image */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '0.85rem',
                    left: '1.25rem',
                    right: '1.25rem',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                    zIndex: 7
                  }}
                >
                  <div style={{ minWidth: 0, paddingRight: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#ffffff', margin: 0, letterSpacing: '-0.01em' }}>
                      {currentDoc.name}
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: '#93c5fd', margin: '0.15rem 0 0', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {currentDoc.specialization} &bull; {currentDoc.hospital}
                    </p>
                  </div>
                  <span
                    style={{
                      background: currentDoc.statusBg || '#10b981',
                      color: '#ffffff',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '0.22rem 0.6rem',
                      borderRadius: '999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      flexShrink: 0,
                      letterSpacing: '0.03em',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
                    }}
                  >
                    <CheckCircle2 size={11} /> {currentDoc.status}
                  </span>
                </div>
              </div>

              {/* 6-Slide Interactive Dots Indicator */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.65rem 0 0.35rem',
                  background: '#f8fafc',
                  borderBottom: '1px solid #f1f5f9'
                }}
              >
                {HERO_SLIDER_DOCTORS.map((doc, idx) => (
                  <button
                    key={doc.id}
                    onClick={() => setActiveSlide(idx)}
                    title={`${doc.name} (${doc.cityTag})`}
                    style={{
                      width: activeSlide === idx ? '28px' : '8px',
                      height: '8px',
                      borderRadius: '999px',
                      backgroundColor: activeSlide === idx ? 'var(--primary)' : '#cbd5e1',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0,
                      transition: 'all 0.25s ease'
                    }}
                  />
                ))}
              </div>

              {/* Clinical AI Decision Support Content */}
              <div style={{ padding: '1.4rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.15rem' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: '#eff6ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--primary)',
                      flexShrink: 0,
                      border: '1px solid #bfdbfe'
                    }}
                  >
                    <HeartPulse size={22} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                      Clinical AI Decision Support
                    </h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Objective Risk Stratification &bull; Real-time Specialist Referral
                    </span>
                  </div>
                </div>

                {/* 3 Risk Tiers */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.65rem 0.85rem',
                      background: '#f0fdf4',
                      borderRadius: '10px',
                      border: '1px solid #bbf7d0',
                      fontSize: '0.84rem'
                    }}
                  >
                    <span style={{ fontWeight: 700, color: '#166534', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#16a34a' }} />
                      Low Risk Tier
                    </span>
                    <span style={{ color: '#15803d', fontWeight: 600 }}>General Physician Recommendation</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.65rem 0.85rem',
                      background: '#fffbeb',
                      borderRadius: '10px',
                      border: '1px solid #fde68a',
                      fontSize: '0.84rem'
                    }}
                  >
                    <span style={{ fontWeight: 700, color: '#92400e', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#d97706' }} />
                      Medium Risk Tier
                    </span>
                    <span style={{ color: '#b45309', fontWeight: 600 }}>Pathology &amp; Lab Diagnostics</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.65rem 0.85rem',
                      background: '#fef2f2',
                      borderRadius: '10px',
                      border: '1px solid #fecaca',
                      fontSize: '0.84rem'
                    }}
                  >
                    <span style={{ fontWeight: 700, color: '#991b1b', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#dc2626' }} />
                      High Risk Tier
                    </span>
                    <span style={{ color: '#b91c1c', fontWeight: 600 }}>Hematology &amp; Oncology Consultation</span>
                  </div>
                </div>

                {/* Active Slide Doctor Location & Proximity Footer */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '1.15rem',
                    paddingTop: '0.9rem',
                    borderTop: '1px solid #f1f5f9',
                    fontSize: '0.8rem',
                    color: '#64748b'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: '#0f172a' }}>
                    <ShieldCheck size={16} color="#10b981" /> 137+ Verified Doctors Online
                  </span>
                  <Link
                    to="/doctors"
                    style={{
                      color: 'var(--primary)',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}
                  >
                    View Directory &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Impact & Proximity Statistics Bar */}
      <section style={{ padding: '2.5rem 0', background: '#ffffff', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container">
          <div className="grid-4" style={{ gap: '1.5rem', textAlign: 'center' }}>
            <div style={{ padding: '1rem', borderRadius: '16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#2563eb', marginBottom: '0.2rem' }}>
                137+
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Verified Specialists</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>Ghaziabad, Noida &amp; NCR</div>
            </div>

            <div style={{ padding: '1rem', borderRadius: '16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#0284c7', marginBottom: '0.2rem' }}>
                50 km
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Smart GPS Radius</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>Nearest Hospital Routing</div>
            </div>

            <div style={{ padding: '1rem', borderRadius: '16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#7c3aed', marginBottom: '0.2rem' }}>
                75+
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>UP Districts Covered</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>State-wide Adaptive Care</div>
            </div>

            <div style={{ padding: '1rem', borderRadius: '16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#10b981', marginBottom: '0.2rem' }}>
                &lt; 3s
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Voice &amp; AI Triage</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>Hindi &amp; English Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Top Medical Specialists Showcase */}
      <section style={{ padding: '4.5rem 0', background: '#f8fafc' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.3rem 0.85rem',
                  background: '#eff6ff',
                  color: '#2563eb',
                  borderRadius: '999px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  border: '1px solid #bfdbfe',
                  marginBottom: '0.6rem'
                }}
              >
                <Award size={14} /> Verified Clinical Leadership
              </span>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', margin: 0 }}>
                Consult Top Verified Specialists in UP &amp; NCR
              </h2>
              <p style={{ color: '#64748b', fontSize: '1rem', marginTop: '0.45rem' }}>
                Book appointments directly with state-licensed practitioners across 9 medical specialties.
              </p>
            </div>

            <Link
              to="/doctors"
              className="btn btn-secondary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: 700,
                borderRadius: '10px'
              }}
            >
              View All 137 Specialists <ArrowRight size={16} />
            </Link>
          </div>

          {/* Doctor Cards Grid */}
          <div className="grid-4" style={{ gap: '1.5rem' }}>
            {featuredDoctors.map((doc) => {
              const docImg = getDoctorImage(doc);
              return (
                <div
                  key={doc._id}
                  style={{
                    background: '#ffffff',
                    borderRadius: '18px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 14px rgba(15, 23, 42, 0.05)',
                    padding: '1.4rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                  }}
                >
                  <div>
                    {/* Top Doctor Avatar & Badges */}
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                      <div style={{ position: 'relative', width: '64px', height: '64px', flexShrink: 0 }}>
                        <img
                          src={docImg}
                          alt={doc.name}
                          style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '16px',
                            objectFit: 'cover',
                            border: '2px solid #f1f5f9',
                            boxShadow: '0 4px 10px rgba(0, 0, 0, 0.08)'
                          }}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/images/doctors/hero_doctor.jpg';
                          }}
                        />
                        <div
                          title="Verified Specialist"
                          style={{
                            position: 'absolute',
                            bottom: '-3px',
                            right: '-3px',
                            backgroundColor: '#10b981',
                            color: '#ffffff',
                            borderRadius: '50%',
                            width: '18px',
                            height: '18px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '2px solid #ffffff'
                          }}
                        >
                          <CheckCircle2 size={11} strokeWidth={3} />
                        </div>
                      </div>

                      <div style={{ minWidth: 0, flex: 1 }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {doc.name}
                        </h3>
                        <span
                          style={{
                            display: 'inline-block',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            padding: '0.2rem 0.6rem',
                            borderRadius: '999px',
                            background: '#eff6ff',
                            color: '#1d4ed8',
                            border: '1px solid #bfdbfe'
                          }}
                        >
                          {doc.specialization}
                        </span>
                      </div>
                    </div>

                    {/* Qualifications & Hospital */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.84rem', color: '#64748b', marginBottom: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Award size={15} color="#2563eb" style={{ flexShrink: 0 }} />
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {doc.qualification} ({doc.experience} yrs exp)
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
                        <Building size={15} color="#64748b" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span style={{ fontSize: '0.8rem', lineHeight: 1.35, color: '#475569' }}>
                          {doc.hospital}
                        </span>
                      </div>
                      {doc.distanceKm && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <Navigation size={13} color="#0284c7" style={{ flexShrink: 0 }} />
                          <span style={{ fontSize: '0.78rem', color: '#0284c7', fontWeight: 600 }}>
                            {doc.distanceKm} km away from your location
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Fee & Action Button */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.85rem', borderTop: '1px solid #f1f5f9' }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#94a3b8', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Fee</span>
                      <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>₹{doc.consultationFee}</span>
                    </div>

                    <Link
                      to={`/doctors/${doc._id}`}
                      className="btn btn-primary btn-sm"
                      style={{
                        borderRadius: '8px',
                        fontWeight: 700,
                        padding: '0.45rem 0.9rem',
                        fontSize: '0.82rem'
                      }}
                    >
                      Book Visit
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Directory Specialty Quick Filter Banner */}
          <div
            style={{
              marginTop: '2.5rem',
              padding: '1.25rem 1.5rem',
              background: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Stethoscope size={24} color="#2563eb" />
              <div>
                <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem', display: 'block' }}>
                  Looking for a specific clinical discipline?
                </span>
                <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                  10+ Doctors each for Hematology, Oncology, Pathology, Cardiology, Neurology, Pulmonology &amp; more.
                </span>
              </div>
            </div>

            <Link
              to="/doctors"
              className="btn btn-sm btn-primary"
              style={{ fontWeight: 700, borderRadius: '8px' }}
            >
              Explore 9 Specialties &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* 4. 4-Step Patient Care Journey Workflow */}
      <section style={{ padding: '5rem 0', background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3.5rem' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.35rem 0.95rem',
                background: '#eff6ff',
                color: '#2563eb',
                borderRadius: '999px',
                fontSize: '0.8rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                border: '1px solid #bfdbfe',
                boxShadow: '0 2px 6px rgba(37, 99, 235, 0.08)',
                marginBottom: '0.75rem'
              }}
            >
              <Sparkles size={14} /> Care Pathway
            </span>
            <h2 style={{ fontSize: '2.3rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginTop: '0.5rem' }}>
              How Your Health Evaluation &amp; Care Works
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginTop: '0.65rem', lineHeight: 1.6 }}>
              A seamless, transparent patient journey from initial symptom reporting to direct specialist consultation.
            </p>
          </div>

          <div className="grid-4" style={{ gap: '1.5rem' }}>
            {/* Step 1 */}
            <div
              style={{
                background: '#ffffff',
                borderRadius: '20px',
                padding: '2.25rem 1.5rem',
                border: '1px solid #e2e8f0',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.02)',
                position: 'relative',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: '#2563eb',
                  background: '#eff6ff',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '999px',
                  border: '1px solid #bfdbfe'
                }}
              >
                STEP 01
              </span>

              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '18px',
                  background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.25rem',
                  boxShadow: '0 8px 20px -3px rgba(59, 130, 246, 0.4)'
                }}
              >
                <ClipboardList size={32} />
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                Select Symptoms
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                Choose observed symptoms from our guided checklist or speak naturally in Hindi or English using Voice AI.
              </p>
            </div>

            {/* Step 2 */}
            <div
              style={{
                background: '#ffffff',
                borderRadius: '20px',
                padding: '2.25rem 1.5rem',
                border: '1px solid #e2e8f0',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.02)',
                position: 'relative',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: '#dc2626',
                  background: '#fef2f2',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '999px',
                  border: '1px solid #fecaca'
                }}
              >
                STEP 02
              </span>

              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '18px',
                  background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.25rem',
                  boxShadow: '0 8px 20px -3px rgba(239, 68, 68, 0.4)'
                }}
              >
                <HeartPulse size={32} />
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                Health Risk Evaluation
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                Instantly receive an objective clinical risk tier (Low, Medium, or High) with safety red flags and guidance.
              </p>
            </div>

            {/* Step 3 */}
            <div
              style={{
                background: '#ffffff',
                borderRadius: '20px',
                padding: '2.25rem 1.5rem',
                border: '1px solid #e2e8f0',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.02)',
                position: 'relative',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: '#7c3aed',
                  background: '#f5f3ff',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '999px',
                  border: '1px solid #ddd6fe'
                }}
              >
                STEP 03
              </span>

              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '18px',
                  background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.25rem',
                  boxShadow: '0 8px 20px -3px rgba(139, 92, 246, 0.4)'
                }}
              >
                <Stethoscope size={32} />
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                50km Proximity Match
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                Match directly with top doctors based on proximity, hospital tier, and verified specialization.
              </p>
            </div>

            {/* Step 4 */}
            <div
              style={{
                background: '#ffffff',
                borderRadius: '20px',
                padding: '2.25rem 1.5rem',
                border: '1px solid #e2e8f0',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.02)',
                position: 'relative',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: '#059669',
                  background: '#ecfdf5',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '999px',
                  border: '1px solid #a7f3d0'
                }}
              >
                STEP 04
              </span>

              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '18px',
                  background: 'linear-gradient(135deg, #10b981, #047857)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.25rem',
                  boxShadow: '0 8px 20px -3px rgba(16, 185, 129, 0.4)'
                }}
              >
                <CalendarCheck size={32} />
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                Book Doctor Visit
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                Select an open consultation slot, confirm your appointment instantly, and save your visit history securely.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Hospital Network & Emergency Safety Banner */}
      <section style={{ padding: '3.5rem 0', background: '#0f172a', color: '#ffffff' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', alignItems: 'center' }}>
            <div>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  color: '#38bdf8',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  display: 'block',
                  marginBottom: '0.4rem'
                }}
              >
                Accredited Hospital Network
              </span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.6rem' }}>
                Trusted by Top Hospitals across UP &amp; Delhi-NCR
              </h3>
              <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>
                Our platform partners with verified medical practitioners from premier multi-speciality institutions including Yashoda, Sarvodaya, Max Healthcare, Fortis, Manipal, and Santosh Super Speciality Hospitals.
              </p>
            </div>

            <div
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '16px',
                padding: '1.5rem',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f87171', fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.5rem' }}>
                <HeartPulse size={18} /> Emergency Medical Triage Notice
              </div>
              <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.55, margin: 0 }}>
                MedAI is an early disease prediction and doctor referral support system. If you experience severe chest pain, sudden numbness, or acute shortness of breath, please call 108 / 112 or visit your nearest hospital emergency ward immediately.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
