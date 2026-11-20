import React from 'react';
import {
  Calendar,
  Clock,
  User,
  Stethoscope,
  Building,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

const AppointmentCard = ({ appointment, onCancel, onStatusUpdate, isDoctorView = false }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return <span className="badge badge-low"><CheckCircle size={12} /> Completed</span>;
      case 'CANCELLED':
        return <span className="badge badge-high"><XCircle size={12} /> Cancelled</span>;
      case 'BOOKED':
      default:
        return <span className="badge badge-medium" style={{ background: '#dbeafe', color: '#1e40af', borderColor: '#bfdbfe' }}><Clock size={12} /> Booked</span>;
    }
  };

  const patientInfo = appointment.patientId && appointment.patientId.userId
    ? appointment.patientId.userId
    : null;

  return (
    <div className="card" style={{ marginBottom: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Calendar size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>{appointment.appointmentDate}</span>
              <span style={{ color: 'var(--text-muted)' }}>&bull;</span>
              <span style={{ fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Clock size={14} /> {appointment.appointmentTime}
              </span>
            </div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Appointment ID: #{appointment._id.slice(-6).toUpperCase()}
            </span>
          </div>
        </div>

        <div>{getStatusBadge(appointment.status)}</div>
      </div>

      <div className="grid-2" style={{ gap: '1rem', background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
        {/* Doctor Info */}
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Consulting Specialist
          </span>
          <div style={{ fontWeight: 700, color: 'var(--text-main)', marginTop: '0.2rem' }}>
            {appointment.doctorId ? appointment.doctorId.name : 'Doctor Profile'}
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {appointment.doctorId ? `${appointment.doctorId.specialization} • ${appointment.doctorId.hospital}` : 'Hospital Clinic'}
          </div>
        </div>

        {/* Patient Info */}
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Patient Information
          </span>
          <div style={{ fontWeight: 700, color: 'var(--text-main)', marginTop: '0.2rem' }}>
            {patientInfo ? patientInfo.name : 'Registered Patient'}
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {patientInfo ? `${patientInfo.email} • ${patientInfo.phone || 'Phone verified'}` : 'Patient Records'}
          </div>
        </div>
      </div>

      {/* Reason */}
      <div style={{ marginBottom: '1.25rem' }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>Reason for Visit:</span>
        <p style={{ fontSize: '0.92rem', color: 'var(--text-main)', marginTop: '0.2rem' }}>
          {appointment.reason}
        </p>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
        {appointment.status === 'BOOKED' && onCancel && (
          <button
            onClick={() => onCancel(appointment._id)}
            className="btn btn-secondary btn-sm"
            style={{ color: 'var(--danger)', borderColor: '#fca5a5' }}
          >
            Cancel Appointment
          </button>
        )}

        {isDoctorView && appointment.status === 'BOOKED' && onStatusUpdate && (
          <button
            onClick={() => onStatusUpdate(appointment._id, 'COMPLETED')}
            className="btn btn-primary btn-sm"
          >
            <CheckCircle size={14} /> Mark Completed
          </button>
        )}
      </div>
    </div>
  );
};

export default AppointmentCard;
