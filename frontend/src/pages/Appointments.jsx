import React, { useState, useEffect } from 'react';
import { appointmentService } from '../services/appointmentService';
import AppointmentCard from '../components/AppointmentCard';
import Loading from '../components/Loading';
import { Calendar, PlusCircle, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [message, setMessage] = useState('');

  const fetchAppointments = async () => {
    try {
      const res = await appointmentService.getMyAppointments();
      if (res.success) {
        setAppointments(res.data);
      }
    } catch (err) {
      console.error('Error fetching appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancelAppointment = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

    try {
      const res = await appointmentService.cancelAppointment(id);
      if (res.success) {
        setMessage('Appointment cancelled successfully.');
        fetchAppointments();
        setTimeout(() => setMessage(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  if (loading) return <Loading message="Loading your appointments..." />;

  const filtered = appointments.filter((appt) => {
    if (filter === 'ALL') return true;
    if (filter === 'BOOKED') {
      return appt.status === 'BOOKED' || appt.status === 'CONFIRMED' || appt.status === 'APPOINTMENT_REQUEST';
    }
    return appt.status === filter;
  });

  return (
    <div className="container" style={{ maxWidth: '900px', padding: '3rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', display: 'flex', alignItems: 'center', gap: '0.6rem', margin: 0 }}>
            <Calendar size={28} color="var(--primary)" /> My Doctor Consultations
          </h1>
        </div>

        <Link to="/doctors" className="btn btn-primary">
          <PlusCircle size={18} /> Book New Appointment
        </Link>
      </div>

      {message && (
        <div style={{
          backgroundColor: '#eff6ff',
          color: '#1d4ed8',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          border: '1px solid #bfdbfe'
        }}>
          {message}
        </div>
      )}

      {/* Status Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.75rem' }}>
        {['ALL', 'BOOKED', 'COMPLETED', 'CANCELLED'].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`btn btn-sm ${filter === st ? 'btn-primary' : 'btn-secondary'}`}
          >
            {st === 'ALL' ? 'All Appointments' : st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
          <Calendar size={48} color="var(--text-light)" style={{ margin: '0 auto 1rem' }} />
          <h3>No Appointments Found</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1.5rem' }}>
            {filter === 'ALL'
              ? 'You do not have any appointments on record.'
              : `No appointments marked as ${filter}.`}
          </p>
          <Link to="/doctors" className="btn btn-primary">
            Find Doctors & Book
          </Link>
        </div>
      ) : (
        <div>
          {filtered.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointment={appt}
              onCancel={handleCancelAppointment}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Appointments;
