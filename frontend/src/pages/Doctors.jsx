import React, { useState, useEffect } from 'react';
import { doctorService } from '../services/doctorService';
import { appointmentService } from '../services/appointmentService';
import DoctorCard from '../components/DoctorCard';
import Loading from '../components/Loading';
import { Stethoscope, Search, Filter, Calendar, X, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getDoctorImage } from '../utils/doctorImages';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [specialization, setSpecialization] = useState('');
  const [search, setSearch] = useState('');

  // Booking modal
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [reason, setReason] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState('');

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = {};
      if (specialization) params.specialization = specialization;
      if (search) params.search = search;

      const res = await doctorService.getAllDoctors(params);
      if (res.success) {
        setDoctors(res.data);
      }
    } catch (err) {
      console.error('Error fetching doctors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [specialization]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  const handleOpenBooking = (doctor) => {
    setSelectedDoctor(doctor);
    setAppointmentTime(doctor.availableSlots?.[0] || '10:00 AM');
    setReason('General clinical consultation and medical review.');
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

    try {
      const payload = {
        doctorId: selectedDoctor._id,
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
    <div className="container" style={{ padding: '3rem 1rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}>
          <Stethoscope size={32} color="var(--primary)" /> Specialist Doctor Directory
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '650px', margin: '0.5rem auto 0' }}>
          Consult verified specialists across all medical disciplines for personalized clinical healthcare.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Specialization Filter Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {[
              '',
              'Hematologist',
              'Oncologist',
              'Pathologist',
              'General Physician',
              'Cardiologist',
              'Pulmonologist',
              'Neurologist',
              'Orthopedic',
              'Dermatologist'
            ].map((spec) => (
              <button
                key={spec || 'all'}
                onClick={() => setSpecialization(spec)}
                className={`btn btn-sm ${specialization === spec ? 'btn-primary' : 'btn-secondary'}`}
              >
                {spec || 'All Specialists'}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.5rem', flex: '1 1 280px', maxWidth: '100%' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search doctor, hospital, location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              <Search size={16} />
            </button>
          </form>
        </div>
      </div>

      {loading ? (
        <Loading message="Fetching active doctor profiles..." />
      ) : doctors.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <Stethoscope size={48} color="var(--text-light)" style={{ margin: '0 auto 1rem' }} />
          <h3>No Doctors Found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            No doctors matched your current filter criteria. Try resetting your search.
          </p>
          <button onClick={() => { setSpecialization(''); setSearch(''); }} className="btn btn-secondary" style={{ marginTop: '1rem' }}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {doctors.map((doctor) => (
            <DoctorCard
              key={doctor._id}
              doctor={doctor}
              onBookClick={handleOpenBooking}
            />
          ))}
        </div>
      )}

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
                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <img
                    src={getDoctorImage(selectedDoctor)}
                    alt={selectedDoctor.name}
                    style={{ width: '56px', height: '56px', borderRadius: '14px', objectFit: 'cover', border: '2px solid #e2e8f0', flexShrink: 0 }}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/doctors/hero_doctor.jpg';
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: 800, color: '#0f172a' }}>{selectedDoctor.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {selectedDoctor.specialization} &bull; {selectedDoctor.hospital}
                    </div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)', marginTop: '0.2rem' }}>
                      Consultation Fee: ₹{selectedDoctor.consultationFee || 500}
                    </div>
                  </div>
                </div>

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

export default Doctors;
