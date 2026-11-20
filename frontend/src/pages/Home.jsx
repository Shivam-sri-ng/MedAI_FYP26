import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Stethoscope,
  ShieldCheck,
  Calendar,
  ArrowRight,
  Cpu,
  HeartPulse,
  UserCheck,
  Award,
  Mic,
  Sparkles,
  ClipboardList,
  CalendarCheck
} from 'lucide-react';

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.35rem 0.85rem',
              background: '#dbeafe',
              color: '#1e40af',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.82rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: '1.25rem'
            }}>
              <HeartPulse size={15} /> Smart Health Assessment & Clinical Care
            </div>

            <h1 className="hero-title">
              AI Based Disease Prediction & Doctor Recommendation System
            </h1>

            <p className="hero-subtitle">
              Empowering proactive wellness and early health assessment. Share your symptoms to receive an instant
              medical health evaluation, personalized care guidance, and connect directly with verified doctor specialists
              for expert treatment.
            </p>

            <div className="hero-buttons" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/voice-assistant" className="btn btn-lg" style={{
                background: 'linear-gradient(135deg, #ef4444, #f97316)',
                color: 'white',
                boxShadow: '0 4px 14px rgba(239, 68, 68, 0.35)',
                fontWeight: 700
              }}>
                <Mic size={20} /> Speak Your Symptoms (Voice Care)
              </Link>
              <Link to="/symptoms" className="btn btn-primary btn-lg">
                <Activity size={20} /> Symptom Checklist
              </Link>
              <Link to="/doctors" className="btn btn-secondary btn-lg">
                <Stethoscope size={20} /> Consult Specialists
              </Link>
            </div>
          </div>

          <div>
            {/* Visual Glassmorphism Highlight Card */}
            <div className="card" style={{
              background: 'linear-gradient(145deg, #ffffff, #f0f9ff)',
              border: '2px solid #bfdbfe',
              boxShadow: 'var(--shadow-xl)',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  flexShrink: 0
                }}>
                  <HeartPulse size={26} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1.1rem' }}>Clinical AI Decision Support</h4>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Objective Risk Stratification &bull; Real-time Specialist Referral
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: '#ecfdf5', borderRadius: 'var(--radius-md)', border: '1px solid #a7f3d0', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 600, color: '#065f46' }}>Low Risk Tier</span>
                  <span style={{ fontSize: '0.85rem', color: '#047857' }}>General Physician Recommendation</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: '#fffbeb', borderRadius: 'var(--radius-md)', border: '1px solid #fde68a', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 600, color: '#92400e' }}>Medium Risk Tier</span>
                  <span style={{ fontSize: '0.85rem', color: '#b45309' }}>Pathology & Lab Diagnostics</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: '#fef2f2', borderRadius: 'var(--radius-md)', border: '1px solid #fecaca', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 600, color: '#991b1b' }}>High Risk Tier</span>
                  <span style={{ fontSize: '0.85rem', color: '#b91c1c' }}>Hematology & Oncology Consultation</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Patient Care Journey Workflow */}
      <section style={{ padding: '5rem 0', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3.5rem' }}>
            <span style={{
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
            }}>
              <Sparkles size={14} /> Care Pathway
            </span>
            <h2 style={{ fontSize: '2.3rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginTop: '0.5rem' }}>
              How Your Health Evaluation & Care Works
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginTop: '0.65rem', lineHeight: 1.6 }}>
              A seamless, transparent patient journey from initial symptom reporting to direct specialist consultation.
            </p>
          </div>

          <div className="grid-4" style={{ gap: '1.5rem' }}>
            {/* Step 1 */}
            <div style={{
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
            }}>
              <span style={{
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
              }}>
                STEP 01
              </span>

              <div style={{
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
              }}>
                <ClipboardList size={32} />
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                Select Symptoms
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                Choose observed symptoms from our guided checklist or speak naturally using voice input to describe how you feel.
              </p>
            </div>

            {/* Step 2 */}
            <div style={{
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
            }}>
              <span style={{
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
              }}>
                STEP 02
              </span>

              <div style={{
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
              }}>
                <HeartPulse size={32} />
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                Health Risk Evaluation
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                Instantly receive an objective health risk evaluation (Low, Medium, or High) with personalized wellness indicators.
              </p>
            </div>

            {/* Step 3 */}
            <div style={{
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
            }}>
              <span style={{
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
              }}>
                STEP 03
              </span>

              <div style={{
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
              }}>
                <Stethoscope size={32} />
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                Doctor Specialist Match
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                Get connected with verified specialist doctors, including Hematologists, Pathologists, Oncologists, or Physicians.
              </p>
            </div>

            {/* Step 4 */}
            <div style={{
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
            }}>
              <span style={{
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
              }}>
                STEP 04
              </span>

              <div style={{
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
              }}>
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
    </div>
  );
};

export default Home;
