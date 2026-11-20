import React from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  MapPin,
  Building,
  Award,
  Calendar,
  CheckCircle2
} from 'lucide-react';

const DoctorCard = ({ doctor, onBookClick, predictionId = null }) => {
  const getSpecializationColor = (spec) => {
    switch (spec) {
      case 'Hematologist':
        return { bg: '#fee2e2', text: '#991b1b', border: '#fca5a5' };
      case 'Oncologist':
        return { bg: '#fef3c7', text: '#92400e', border: '#fcd34d' };
      case 'Pathologist':
        return { bg: '#ede9fe', text: '#5b21b6', border: '#c4b5fd' };
      default:
        return { bg: '#e0f2fe', text: '#0369a1', border: '#7dd3fc' };
    }
  };

  const specColor = getSpecializationColor(doctor.specialization);

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>{doctor.name}</h3>
          <span
            style={{
              display: 'inline-block',
              fontSize: '0.78rem',
              fontWeight: 700,
              padding: '0.2rem 0.65rem',
              borderRadius: '999px',
              backgroundColor: specColor.bg,
              color: specColor.text,
              border: `1px solid ${specColor.border}`
            }}
          >
            {doctor.specialization}
          </span>
        </div>
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '50%',
          backgroundColor: '#eff6ff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--primary)'
        }}>
          <Stethoscope size={22} />
        </div>
      </div>

      {/* Doctor Meta Details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.25rem', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Award size={16} color="var(--primary)" />
          <span><strong>{doctor.qualification}</strong> ({doctor.experience} yrs experience)</span>
          {doctor.isVerified && (
            <span style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              backgroundColor: '#dcfce7',
              color: '#15803d',
              padding: '0.15rem 0.5rem',
              borderRadius: '999px',
              border: '1px solid #bbf7d0'
            }}>
              ✓ Verified
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Building size={16} color="var(--secondary)" />
          <span>{doctor.hospital}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MapPin size={16} color="#ef4444" />
          <span>{doctor.address || doctor.location}</span>
          {doctor.distanceKm !== null && doctor.distanceKm !== undefined && (
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#0369a1',
              backgroundColor: '#e0f2fe',
              padding: '0.15rem 0.5rem',
              borderRadius: '999px',
              marginLeft: 'auto'
            }}>
              {doctor.distanceKm} km away
            </span>
          )}
        </div>
      </div>

      {/* Footer Info & Booking */}
      <div style={{
        paddingTop: '1rem',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem'
      }}>
        <div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Consultation Fee</span>
          <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
            ₹{doctor.consultationFee || 500}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to={`/doctors/${doctor._id}`} className="btn btn-secondary btn-sm">
            View Profile
          </Link>
          <button
            onClick={() => onBookClick ? onBookClick(doctor) : null}
            className="btn btn-primary btn-sm"
          >
            <Calendar size={14} /> Book
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;
