import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import DoctorCard from '../components/DoctorCard';
import { appointmentService } from '../services/appointmentService';
import { useAuth } from '../context/AuthContext';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Stethoscope,
  ArrowRight,
  ShieldAlert,
  Info,
  Clock,
  X
} from 'lucide-react';

const getTomorrowDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

const PredictionResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const prediction = location.state?.prediction;
  const recommendedDoctors = location.state?.recommendedDoctors || [];

  // Booking modal state
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState(getTomorrowDate());
  const [appointmentTime, setAppointmentTime] = useState('');
  const [reason, setReason] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState('');

  if (!prediction) {
    return (
      <div className="container" style={{ maxWidth: '600px', padding: '4rem 1rem', textAlign: 'center' }}>
        <div className="card">
          <Info size={40} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
          <h2>No Active Prediction Found</h2>
          <p style={{ color: 'var(--text-muted)', margin: '0.75rem 0 1.5rem' }}>
            Please submit your clinical symptoms first to receive an AI risk prediction.
          </p>
          <Link to="/symptoms" className="btn btn-primary">
            Enter Symptoms
          </Link>
        </div>
      </div>
    );
  }

  const getRiskCardStyle = (risk) => {
    switch (risk) {
      case 'HIGH':
        return {
          bg: '#fef2f2',
          border: '#fca5a5',
          text: '#991b1b',
          badgeClass: 'badge-high',
          icon: AlertTriangle
        };
      case 'MEDIUM':
        return {
          bg: '#fffbeb',
          border: '#fde68a',
          text: '#92400e',
          badgeClass: 'badge-medium',
          icon: ShieldAlert
        };
      default:
        return {
          bg: '#ecfdf5',
          border: '#a7f3d0',
          text: '#065f46',
          badgeClass: 'badge-low',
          icon: CheckCircle2
        };
    }
  };

  const riskStyle = getRiskCardStyle(prediction.riskLevel);
  const RiskIcon = riskStyle.icon;

  const handleOpenBooking = (doctor) => {
    setSelectedDoctor(doctor);
    setAppointmentDate(getTomorrowDate());
    setAppointmentTime(doctor.availableSlots?.[0] || '10:00 AM');
    setReason(`Consultation regarding preliminary ${prediction.riskLevel} risk assessment (${prediction.prediction}).`);
    setBookingError('');
    setBookingSuccess(null);
  };

  const handleCloseBooking = () => {
    setSelectedDoctor(null);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    setBookingError('');

    if (!isAuthenticated) {
      setBookingError('Please log in with your account to confirm your appointment.');
      setBookingLoading(false);
      return;
    }

    try {
      const cleanPredId =
        prediction?._id && !String(prediction._id).startsWith('guest_')
          ? prediction._id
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
      setBookingError(
        err.response?.data?.message || 'Failed to book appointment. Please check availability.'
      );
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '1000px', padding: '3rem 1rem' }}>
      {/* Top Banner */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          fontSize: '0.85rem',
          fontWeight: 700,
          color: 'var(--primary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}>
          <Activity size={16} /> Diagnostic Inference Report
        </span>
        <h1 style={{ fontSize: '2.4rem', marginTop: '0.35rem' }}>Preliminary AI Risk Assessment</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Report ID: #{prediction._id.slice(-8).toUpperCase()} &bull; Generated on {new Date(prediction.createdAt).toLocaleString()}
        </p>
      </div>

      {/* Primary Result Card */}
      <div className="card" style={{
        backgroundColor: riskStyle.bg,
        borderColor: riskStyle.border,
        padding: '2.5rem',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              backgroundColor: 'white',
              color: riskStyle.text,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <RiskIcon size={32} />
            </div>
            <div>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: riskStyle.text }}>
                Risk Classification Tier
              </span>
              <h2 style={{ fontSize: '2rem', color: riskStyle.text, lineHeight: 1.1 }}>
                {prediction.riskLevel} RISK
              </h2>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Estimated Model Probability</span>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)' }}>
              {(prediction.probability * 100).toFixed(0)}%
            </div>
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '1.25rem 1.5rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          border: '1px solid var(--border-color)'
        }}>
          <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '0.35rem' }}>
            Observation: {prediction.prediction}
          </div>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            Evaluated based on correlated multi-symptom presentation and clinical patterns.
          </p>
        </div>

        {/* Symptoms Breakdown */}
        <div style={{ marginBottom: '1.5rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>
            Submitted Symptoms Evaluated
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {Object.entries(prediction.symptoms)
              .filter(([key]) => key !== 'rawTranscript')
              .map(([key, val]) => (
              <span
                key={key}
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  padding: '0.3rem 0.75rem',
                  borderRadius: '999px',
                  backgroundColor: val === 1 ? '#dbeafe' : '#f1f5f9',
                  color: val === 1 ? '#1e40af' : '#94a3b8',
                  border: `1px solid ${val === 1 ? '#bfdbfe' : '#e2e8f0'}`
                }}
              >
                {key.replace(/_/g, ' ').toUpperCase()}: {val === 1 ? 'YES' : 'NO'}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Recommended Specialist Section */}
      <div style={{ marginBottom: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Stethoscope size={26} color="var(--primary)" /> Recommended Specialist: {prediction.recommendedSpecialization}
            </h2>
            {prediction.doctorTier && (
              <span style={{
                display: 'inline-block',
                marginTop: '0.3rem',
                marginBottom: '0.35rem',
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '0.2rem 0.65rem',
                borderRadius: '999px',
                background: '#eef2ff',
                color: '#4338ca',
                border: '1px solid #c7d2fe'
              }}>
                Doctor Tier: {prediction.doctorTier}
              </span>
            )}
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              {prediction.levelReasoning || `Based on your preliminary ${prediction.riskLevel} risk assessment, the following practitioners are recommended for clinical evaluation.`}
            </p>
          </div>
          <Link to="/doctors" className="btn btn-secondary btn-sm">
            View All Doctors &rarr;
          </Link>
        </div>

        {recommendedDoctors.length > 0 ? (
          <div className="grid-3">
            {recommendedDoctors.map((doc) => (
              <DoctorCard
                key={doc._id}
                doctor={doc}
                onBookClick={handleOpenBooking}
                predictionId={prediction._id}
              />
            ))}
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>
              No immediate specialists cached for this specific category.
            </p>
            <Link to="/doctors" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
              Browse General Directory
            </Link>
          </div>
        )}
      </div>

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
              <h3 style={{ fontSize: '1.25rem' }}>Book Appointment</h3>
              <button onClick={handleCloseBooking} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            {bookingSuccess ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <CheckCircle2 size={54} color="var(--success)" style={{ margin: '0 auto 1rem' }} />
                <h3>Appointment Confirmed!</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: '0.75rem 0 1.5rem' }}>
                  Your appointment with <strong>{selectedDoctor.name}</strong> on{' '}
                  <strong>{bookingSuccess.appointmentDate}</strong> at{' '}
                  <strong>{bookingSuccess.appointmentTime}</strong> is booked.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                  <Link to="/appointments" className="btn btn-primary">
                    View Appointments
                  </Link>
                  <button onClick={handleCloseBooking} className="btn btn-secondary">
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
                    Consultation Fee: ₹{selectedDoctor.consultationFee || 500}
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
                      Please log in to confirm your consultation slot with {selectedDoctor.name}.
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
                  <label className="form-label">Select Date</label>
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
                  <label className="form-label">Reason for Consultation</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                  <button type="button" onClick={handleCloseBooking} className="btn btn-secondary">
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
    </div>
  );
};

export default PredictionResult;
