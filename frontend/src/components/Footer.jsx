import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Stethoscope,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  HeartPulse,
  Calendar,
  Mic,
  FileText
} from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{
      backgroundColor: '#0f172a',
      color: '#cbd5e1',
      borderTop: '1px solid #1e293b',
      paddingTop: '3.5rem',
      paddingBottom: '2rem',
      marginTop: 'auto'
    }}>
      <div className="container">
        {/* Top 4-Column Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '2.5rem',
          marginBottom: '2.5rem'
        }}>
          {/* Col 1: Brand & Emergency */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(37, 99, 235, 0.35)'
              }}>
                <Activity size={22} />
              </div>
              <div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
                  MedAI Predict
                </div>
                <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Disease & Doctor System
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              An intelligent clinical decision support platform providing preliminary disease risk assessment and connecting patients with verified doctor specialists.
            </p>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: 'rgba(239, 68, 68, 0.12)',
              color: '#fca5a5',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: '8px',
              padding: '0.5rem 0.75rem',
              fontSize: '0.78rem',
              fontWeight: 600
            }}>
              <AlertCircle size={15} color="#ef4444" style={{ flexShrink: 0 }} />
              <span>Medical Emergency? Dial <strong>112</strong> immediately.</span>
            </div>
          </div>

          {/* Col 2: Patient Care Services */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '1rem' }}>
              Patient Services
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li>
                <Link to="/symptoms" style={{ color: '#cbd5e1', fontSize: '0.88rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', transition: 'color 0.2s' }}>
                  <Activity size={14} color="#60a5fa" /> Check Symptoms Checklist
                </Link>
              </li>
              <li>
                <Link to="/voice-assistant" style={{ color: '#cbd5e1', fontSize: '0.88rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', transition: 'color 0.2s' }}>
                  <Mic size={14} color="#f87171" /> Voice Health Assistant
                </Link>
              </li>
              <li>
                <Link to="/doctors" style={{ color: '#cbd5e1', fontSize: '0.88rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', transition: 'color 0.2s' }}>
                  <Stethoscope size={14} color="#a78bfa" /> Find Specialist Doctors
                </Link>
              </li>
              <li>
                <Link to="/appointments" style={{ color: '#cbd5e1', fontSize: '0.88rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', transition: 'color 0.2s' }}>
                  <Calendar size={14} color="#34d399" /> Doctor Appointments
                </Link>
              </li>
              <li>
                <Link to="/medical-records" style={{ color: '#cbd5e1', fontSize: '0.88rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', transition: 'color 0.2s' }}>
                  <FileText size={14} color="#fbbf24" /> Digital Health Records
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Medical Specialties */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '1rem' }}>
              Specialties
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li style={{ color: '#94a3b8', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <CheckCircle2 size={14} color="#38bdf8" /> General Physician & Triage
              </li>
              <li style={{ color: '#94a3b8', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <CheckCircle2 size={14} color="#38bdf8" /> Hematology (Blood Care)
              </li>
              <li style={{ color: '#94a3b8', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <CheckCircle2 size={14} color="#38bdf8" /> Oncology Consultations
              </li>
              <li style={{ color: '#94a3b8', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <CheckCircle2 size={14} color="#38bdf8" /> Pathology & Diagnostics
              </li>
              <li style={{ color: '#94a3b8', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <CheckCircle2 size={14} color="#38bdf8" /> Cardiology & Pulmonology
              </li>
            </ul>
          </div>

          {/* Col 4: Trust & Portal Access */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '1rem' }}>
              Clinical Assurance
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#cbd5e1' }}>
                <ShieldCheck size={16} color="#10b981" /> Verified Doctors Only
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#cbd5e1' }}>
                <HeartPulse size={16} color="#ef4444" /> Early Risk Stratification
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#cbd5e1' }}>
                <CheckCircle2 size={16} color="#60a5fa" /> Confirmed Slot Booking
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <Link to="/login" className="btn btn-sm" style={{ background: '#1e293b', color: '#ffffff', border: '1px solid #334155', fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
                Doctor Portal
              </Link>
              <Link to="/login" className="btn btn-sm" style={{ background: '#2563eb', color: '#ffffff', fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
                Patient Login
              </Link>
            </div>
          </div>
        </div>


        {/* Bottom Copyright Bar */}
        <div style={{
          borderTop: '1px solid #1e293b',
          paddingTop: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.82rem',
          color: '#64748b'
        }}>
          <div>
            AI Based Disease Prediction & Doctor Recommendation System &copy; {new Date().getFullYear()}. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
            <span>Clinical Decision Support</span>
            <span>&bull;</span>
            <span>Ethical Healthcare AI</span>
            <span>&bull;</span>
            <span>Verified Medical Registry</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
