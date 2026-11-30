import React from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  MapPin,
  Building,
  Award,
  Calendar,
  CheckCircle2,
  Navigation
} from 'lucide-react';
import { getDoctorImage } from '../utils/doctorImages';

const DoctorCard = ({ doctor, onBookClick, predictionId = null }) => {
  const getSpecializationColor = (spec) => {
    switch (spec) {
      case 'Hematologist':
        return { bg: '#fee2e2', text: '#991b1b', border: '#fca5a5' };
      case 'Oncologist':
        return { bg: '#fef3c7', text: '#92400e', border: '#fcd34d' };
      case 'Pathologist':
        return { bg: '#ede9fe', text: '#5b21b6', border: '#c4b5fd' };
      case 'Cardiologist':
        return { bg: '#ffe4e6', text: '#be123c', border: '#fda4af' };
      case 'Pulmonologist':
        return { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0' };
      case 'Neurologist':
        return { bg: '#f5f3ff', text: '#6d28d9', border: '#ddd6fe' };
      case 'Orthopedic':
        return { bg: '#fff7ed', text: '#c2410c', border: '#ffedd5' };
      case 'Dermatologist':
        return { bg: '#fdf2f8', text: '#be185d', border: '#fbcfe8' };
      default:
        return { bg: '#e0f2fe', text: '#0369a1', border: '#7dd3fc' };
    }
  };

  const specColor = getSpecializationColor(doctor.specialization);

  return (
    <div
      className="card doctor-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: '1.4rem',
        borderRadius: '16px',
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 14px rgba(15, 23, 42, 0.05)',
        transition: 'all 0.25s ease',
        position: 'relative'
      }}
    >
      {/* 1. Header: Doctor Name, Dynamic Badges (Specialization, Verified, Distance), Stethoscope Icon */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '1rem',
          marginBottom: '1rem'
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3
            style={{
              fontSize: '1.22rem',
              fontWeight: 800,
              color: '#0f172a',
              marginBottom: '0.45rem',
              lineHeight: 1.3
            }}
          >
            {doctor.name}
          </h3>

          {/* Dynamic Badges Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              flexWrap: 'wrap'
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '0.22rem 0.7rem',
                borderRadius: '999px',
                backgroundColor: specColor.bg,
                color: specColor.text,
                border: `1px solid ${specColor.border}`
              }}
            >
              {doctor.specialization}
            </span>

            {doctor.isVerified && (
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  backgroundColor: '#dcfce7',
                  color: '#15803d',
                  padding: '0.22rem 0.6rem',
                  borderRadius: '999px',
                  border: '1px solid #bbf7d0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <CheckCircle2 size={12} /> Verified
              </span>
            )}

            {doctor.distanceKm !== null && doctor.distanceKm !== undefined && (
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  color: '#0369a1',
                  backgroundColor: '#f0f9ff',
                  padding: '0.22rem 0.6rem',
                  borderRadius: '999px',
                  border: '1px solid #bae6fd',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <Navigation size={11} color="#0284c7" /> {doctor.distanceKm} km away
              </span>
            )}

            {doctor.matchScore !== undefined && doctor.matchScore !== null && (
              <span
                title={doctor.levelMatchReason || 'Predicted suitability for current triage level'}
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  color: '#6d28d9',
                  backgroundColor: '#f5f3ff',
                  padding: '0.22rem 0.6rem',
                  borderRadius: '999px',
                  border: '1px solid #ddd6fe',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                {doctor.matchScore}% Level Fit
              </span>
            )}
          </div>
        </div>

        <div
          style={{
            position: 'relative',
            width: '56px',
            height: '56px',
            flexShrink: 0
          }}
        >
          <img
            src={getDoctorImage(doctor)}
            alt={doctor.name}
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              objectFit: 'cover',
              border: '2px solid #f8fafc',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)'
            }}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/doctors/hero_doctor.jpg';
            }}
          />
          {doctor.isVerified && (
            <div
              title="State Medical Council Verified"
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
                border: '2px solid #ffffff',
                boxShadow: '0 2px 5px rgba(0,0,0,0.18)'
              }}
            >
              <CheckCircle2 size={11} strokeWidth={3} />
            </div>
          )}
        </div>
      </div>

      {/* 2. Doctor Information Body with Clean Dynamic Spacing */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.7rem',
          fontSize: '0.88rem',
          color: '#475569',
          marginBottom: '1.25rem',
          flex: 1
        }}
      >
        {/* Qualification & Experience */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', lineHeight: 1.45 }}>
          <Award size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong style={{ color: '#0f172a' }}>{doctor.qualification}</strong>
            <span style={{ color: '#64748b' }}> • {doctor.experience} yrs experience</span>
          </div>
        </div>

        {/* Hospital Affiliation */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', lineHeight: 1.45 }}>
          <Building size={16} color="#0284c7" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span style={{ color: '#0f172a', fontWeight: 600 }}>
            {doctor.hospital}
          </span>
        </div>

        {/* Address */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', lineHeight: 1.45 }}>
          <MapPin size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>
            {doctor.address || doctor.location}
          </span>
        </div>

        {doctor.levelMatchReason && (
          <div style={{
            fontSize: '0.78rem',
            color: '#4338ca',
            backgroundColor: '#eef2ff',
            padding: '0.4rem 0.65rem',
            borderRadius: '8px',
            border: '1px solid #e0e7ff',
            fontWeight: 600
          }}>
            AI Match: {doctor.levelMatchReason}
          </div>
        )}
      </div>

      {/* 3. Footer: Fee & Booking Buttons (Always Aligned to Bottom) */}
      <div
        style={{
          paddingTop: '1rem',
          borderTop: '1px solid #f1f5f9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginTop: 'auto'
        }}
      >
        <div>
          <span
            style={{
              fontSize: '0.72rem',
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              fontWeight: 600,
              display: 'block'
            }}
          >
            Consultation Fee
          </span>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
            ₹{doctor.consultationFee || 500}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Link
            to={`/doctors/${doctor._id}`}
            className="btn btn-secondary btn-sm"
            style={{ fontWeight: 600, padding: '0.45rem 0.85rem', borderRadius: '8px' }}
          >
            View Profile
          </Link>
          <button
            onClick={() => (onBookClick ? onBookClick(doctor) : null)}
            className="btn btn-primary btn-sm"
            style={{
              fontWeight: 700,
              padding: '0.45rem 1rem',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <Calendar size={14} /> Book
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;
