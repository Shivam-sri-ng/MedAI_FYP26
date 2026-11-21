import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doctorService } from '../services/doctorService';
import { appointmentService } from '../services/appointmentService';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import {
  Stethoscope,
  Building,
  MapPin,
  Award,
  Calendar,
  Clock,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';
import { getDoctorImage } from '../utils/doctorImages';

const getTomorrowDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

const DoctorDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [appointmentDate, setAppointmentDate] = useState(getTomorrowDate());
  const [appointmentTime, setAppointmentTime] = useState('');
  const [reason, setReason] = useState('General medical consultation');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const res = await doctorService.getDoctorById(id);
        if (res.success) {
          setDoctor(res.data);
          if (res.data.availableSlots?.length > 0) {
            setAppointmentTime(res.data.availableSlots[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching doctor details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDoc();
  }, [id]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    setError('');

    if (!isAuthenticated) {
      setError('Please log in with your patient account to book an appointment.');
      setBookingLoading(false);
      return;
    }

    try {
      const res = await appointmentService.bookAppointment({
        doctorId: id,
        appointmentDate,
        appointmentTime,
        reason
      });

      if (res.success) {
        setBookingSuccess(true);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to book appointment. Slot may be taken.'
      );
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <Loading message="Loading doctor profile details..." />;
  if (!doctor) return <div className="container" style={{ padding: '3rem' }}><h3>Doctor not found</h3></div>;

  return (
    <div className="container" style={{ maxWidth: '950px', padding: '3rem 1rem' }}>
      <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid-2" style={{ gap: '2rem', alignItems: 'flex-start' }}>
        {/* Left Column: Doctor Profile Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{
              position: 'relative',
              width: '74px',
              height: '74px',
              flexShrink: 0
            }}>
              <img
                src={getDoctorImage(doctor)}
                alt={doctor.name}
                style={{
                  width: '74px',
                  height: '74px',
                  borderRadius: '20px',
                  objectFit: 'cover',
                  border: '3px solid #ffffff',
                  boxShadow: '0 6px 16px rgba(15, 23, 42, 0.12)'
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
                    bottom: '-4px',
                    right: '-4px',
                    backgroundColor: '#10b981',
                    color: '#ffffff',
                    borderRadius: '50%',
                    width: '22px',
                    height: '22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid #ffffff',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                  }}
                >
                  <CheckCircle2 size={13} strokeWidth={3} />
                </div>
              )}
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem' }}>{doctor.name}</h2>
              <span className="badge badge-medium" style={{ background: '#dbeafe', color: '#1e40af' }}>
                {doctor.specialization}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Award size={18} color="var(--primary)" />
              <span><strong>{doctor.qualification}</strong> ({doctor.experience} years clinical practice)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Building size={18} color="var(--secondary)" />
              <span>{doctor.hospital}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <MapPin size={18} color="#ef4444" />
              <span>{doctor.location}</span>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>Consultation Fee</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
              ₹{doctor.consultationFee || 500}
            </span>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>
              Available Consultation Slots
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {doctor.availableSlots?.map((slot) => (
                <span
                  key={slot}
                  style={{
                    fontSize: '0.82rem',
                    padding: '0.3rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: '#f1f5f9',
                    color: 'var(--text-main)',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                >
                  <Clock size={12} color="var(--primary)" /> {slot}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Appointment Booking Form */}
        <div className="card">
          <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={22} color="var(--primary)" /> Schedule an Appointment
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Select an available date and preferred consultation time slot.
          </p>

          {bookingSuccess ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <CheckCircle2 size={54} color="var(--success)" style={{ margin: '0 auto 1rem' }} />
              <h3>Appointment Booked!</h3>
              <p style={{ color: 'var(--text-muted)', margin: '0.75rem 0 1.5rem' }}>
                Your appointment with {doctor.name} on {appointmentDate} ({appointmentTime}) has been recorded.
              </p>
              <Link to="/appointments" className="btn btn-primary">
                View My Appointments
              </Link>
            </div>
          ) : (
            <div>
              {!isAuthenticated && (
                <div style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1.25rem',
                  fontSize: '0.88rem'
                }}>
                  <div style={{ fontWeight: 700, color: '#1e40af', marginBottom: '0.25rem' }}>
                    Patient Account Required for Booking
                  </div>
                  <p style={{ color: '#1e3a8a', margin: '0 0 0.6rem 0' }}>
                    Please log in to confirm your appointment slot with {doctor.name}.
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

              <form onSubmit={handleBookingSubmit}>
                {error && (
                <div style={{
                  background: 'var(--danger-bg)',
                  color: 'var(--danger)',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1rem',
                  fontSize: '0.88rem'
                }}>
                  {error}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Consultation Date</label>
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
                <label className="form-label">Preferred Time Slot</label>
                <select
                  className="form-control"
                  value={appointmentTime}
                  onChange={(e) => setAppointmentTime(e.target.value)}
                  required
                >
                  {doctor.availableSlots?.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Reason / Symptoms Summary</label>
                <textarea
                  className="form-control"
                  rows="4"
                  placeholder="Describe your health concern or preliminary risk findings..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.85rem' }}
                disabled={bookingLoading}
              >
                {bookingLoading ? 'Confirming...' : 'Book Consultation'}
              </button>
            </form>
          </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDetails;
