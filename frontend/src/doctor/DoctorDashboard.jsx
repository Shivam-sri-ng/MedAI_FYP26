import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { doctorService } from '../services/doctorService';
import { appointmentService } from '../services/appointmentService';
import Loading from '../components/Loading';
import {
  Stethoscope,
  Calendar,
  Clock,
  CheckCircle2,
  Users,
  AlertCircle,
  Building,
  MapPin,
  ArrowRight
} from 'lucide-react';

const DoctorDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docRes, apptRes] = await Promise.all([
          doctorService.getMyDoctorProfile(),
          appointmentService.getMyAppointments()
        ]);

        if (docRes.success) setProfile(docRes.data);
        if (apptRes.success) setAppointments(apptRes.data);
      } catch (err) {
        console.error('Error fetching doctor dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleToggleAvailability = async () => {
    try {
      const newStatus = !profile.available;
      const res = await doctorService.updateAvailability({
        available: newStatus,
        availableSlots: profile.availableSlots
      });
      if (res.success) {
        setProfile((prev) => ({ ...prev, available: newStatus }));
      }
    } catch (err) {
      alert('Failed to update availability status');
    }
  };

  if (loading) return <Loading message="Loading doctor practice dashboard..." />;

  const activeAppointments = appointments.filter((a) => a.status === 'BOOKED');
  const completedAppointments = appointments.filter((a) => a.status === 'COMPLETED');

  return (
    <div className="container" style={{ padding: '3rem 1rem' }}>
      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #065f46 0%, #059669 100%)',
        color: 'white',
        borderRadius: 'var(--radius-lg)',
        padding: '2.5rem',
        marginBottom: '2.5rem',
        boxShadow: 'var(--shadow-lg)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div>
          <h1 style={{ color: 'white', fontSize: '2.2rem', margin: 0 }}>
            {profile?.name || 'Dr. Practitioner'}
          </h1>
          <p style={{ opacity: 0.9, marginTop: '0.35rem', fontSize: '0.95rem' }}>
            {profile?.specialization} &bull; {profile?.qualification} &bull; {profile?.hospital}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={handleToggleAvailability}
            className="btn"
            style={{
              backgroundColor: profile?.available ? '#d1fae5' : '#fee2e2',
              color: profile?.available ? '#065f46' : '#991b1b',
              fontWeight: 700
            }}
          >
            {profile?.available ? '● Accepting Appointments' : '○ Status: Busy'}
          </button>
          <Link to="/doctor/appointments" className="btn btn-secondary">
            Manage Queue
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid-3" style={{ marginBottom: '2.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Scheduled Consultations</span>
            <Calendar size={20} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{activeAppointments.length}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pending patient visits</span>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Completed Cases</span>
            <CheckCircle2 size={20} color="var(--success)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{completedAppointments.length}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Archived consultations</span>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Daily Time Slots</span>
            <Clock size={20} color="var(--accent)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{profile?.availableSlots?.length || 0}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active slots configured</span>
        </div>
      </div>

      {/* Up Next Patient Schedule */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={20} color="var(--primary)" /> Today's Upcoming Patient Schedule
          </h3>
          <Link to="/doctor/appointments" style={{ fontSize: '0.88rem', color: 'var(--primary)', fontWeight: 600 }}>
            View Full Patient List &rarr;
          </Link>
        </div>

        {activeAppointments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
            <CheckCircle2 size={40} color="var(--success)" style={{ margin: '0 auto 0.75rem' }} />
            <p>No pending consultations in your queue right now.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Patient Name</th>
                  <th>Contact Details</th>
                  <th>Visit Reason</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {activeAppointments.slice(0, 5).map((appt) => (
                  <tr key={appt._id}>
                    <td style={{ fontWeight: 600 }}>
                      {appt.appointmentDate}
                      <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--primary)' }}>
                        {appt.appointmentTime}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700 }}>
                      {appt.patientId?.userId?.name || 'Registered Patient'}
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {appt.patientId?.userId?.email} &bull; {appt.patientId?.phone || 'N/A'}
                    </td>
                    <td style={{ fontSize: '0.9rem', maxWidth: '280px' }}>
                      {appt.reason}
                    </td>
                    <td>
                      <Link to="/doctor/appointments" className="btn btn-primary btn-sm">
                        Open Case
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
