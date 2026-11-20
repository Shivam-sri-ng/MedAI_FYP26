import React, { useState, useEffect } from 'react';
import { appointmentService } from '../services/appointmentService';
import Loading from '../components/Loading';
import {
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  User,
  X,
  Plus,
  Trash2
} from 'lucide-react';

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  // Consultation completion modal state
  const [completingAppt, setCompletingAppt] = useState(null);
  const [notes, setNotes] = useState('');
  const [prescriptions, setPrescriptions] = useState(['']);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchAppointments = async () => {
    try {
      const res = await appointmentService.getMyAppointments();
      if (res.success) {
        setAppointments(res.data);
      }
    } catch (err) {
      console.error('Error fetching doctor appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleOpenCompleteModal = (appt) => {
    setCompletingAppt(appt);
    setNotes('');
    setPrescriptions(['']);
  };

  const handleCloseModal = () => {
    setCompletingAppt(null);
  };

  const handleAddPrescriptionField = () => {
    setPrescriptions([...prescriptions, '']);
  };

  const handlePrescriptionChange = (index, value) => {
    const updated = [...prescriptions];
    updated[index] = value;
    setPrescriptions(updated);
  };

  const handleRemovePrescription = (index) => {
    setPrescriptions(prescriptions.filter((_, i) => i !== index));
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const filteredRx = prescriptions.filter((r) => r.trim() !== '');
      const res = await appointmentService.updateStatus(completingAppt._id, {
        status: 'COMPLETED',
        notes,
        prescriptions: filteredRx
      });

      if (res.success) {
        setSuccessMsg('Consultation marked COMPLETED and Medical Record saved successfully.');
        handleCloseModal();
        fetchAppointments();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update appointment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this scheduled appointment?')) return;
    try {
      const res = await appointmentService.cancelAppointment(id);
      if (res.success) {
        fetchAppointments();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  if (loading) return <Loading message="Loading patient appointments..." />;

  const filtered = appointments.filter((appt) => {
    if (filter === 'ALL') return true;
    if (filter === 'BOOKED') {
      return appt.status === 'BOOKED' || appt.status === 'CONFIRMED' || appt.status === 'APPOINTMENT_REQUEST';
    }
    return appt.status === filter;
  });

  return (
    <div className="container" style={{ maxWidth: '1000px', padding: '3rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Calendar size={28} color="var(--primary)" /> Patient Consultations Queue
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Review incoming appointments, evaluate patient symptoms, and record verified consultation findings.
          </p>
        </div>
      </div>

      {successMsg && (
        <div style={{
          backgroundColor: '#ecfdf5',
          color: '#065f46',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          border: '1px solid #a7f3d0'
        }}>
          {successMsg}
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['ALL', 'BOOKED', 'COMPLETED', 'CANCELLED'].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`btn btn-sm ${filter === st ? 'btn-primary' : 'btn-secondary'}`}
          >
            {st === 'ALL' ? 'All' : st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>No appointments matching the current filter.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map((appt) => {
            const patientUser = appt.patientId?.userId;
            return (
              <div key={appt._id} className="card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '1.15rem' }}>
                        {patientUser?.name || 'Registered Patient'}
                      </span>
                      <span className={`badge ${
                        appt.status === 'COMPLETED' ? 'badge-low' : appt.status === 'CANCELLED' ? 'badge-high' : 'badge-medium'
                      }`}>
                        {appt.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {patientUser?.email} &bull; Phone: {appt.patientId?.phone || 'N/A'} &bull; Age: {appt.patientId?.age || 'N/A'} &bull; Blood Group: {appt.patientId?.bloodGroup || 'N/A'}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={15} /> {appt.appointmentDate} at {appt.appointmentTime}
                    </div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                    Patient's Reported Reason & Symptoms:
                  </span>
                  <p style={{ fontSize: '0.92rem', marginTop: '0.25rem', color: 'var(--text-main)' }}>
                    {appt.reason}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  {appt.status === 'BOOKED' && (
                    <>
                      <button
                        onClick={() => handleCancel(appt._id)}
                        className="btn btn-secondary btn-sm"
                        style={{ color: 'var(--danger)', borderColor: '#fecaca' }}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleOpenCompleteModal(appt)}
                        className="btn btn-primary btn-sm"
                      >
                        <CheckCircle size={14} /> Complete Consultation & Add Notes
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Complete Consultation Modal */}
      {completingAppt && (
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
          <div className="card" style={{ maxWidth: '620px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.3rem' }}>Complete Consultation</h3>
              <button onClick={handleCloseModal} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCompleteSubmit}>
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}>
                <strong>Patient:</strong> {completingAppt.patientId?.userId?.name || 'Patient'} ({completingAppt.appointmentDate} - {completingAppt.appointmentTime})
              </div>

              <div className="form-group">
                <label className="form-label">Doctor Consultation Notes & Clinical Findings</label>
                <textarea
                  className="form-control"
                  rows="4"
                  placeholder="Record formal diagnosis, clinical examination observations, physical examination results..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Prescriptions & Recommended Lab Tests</label>
                  <button
                    type="button"
                    onClick={handleAddPrescriptionField}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                  >
                    <Plus size={12} /> Add Medicine/Test
                  </button>
                </div>

                {prescriptions.map((rx, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder={`e.g. Complete Blood Count (CBC) with peripheral smear or Medication name`}
                      value={rx}
                      onChange={(e) => handlePrescriptionChange(idx, e.target.value)}
                    />
                    {prescriptions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePrescription(idx)}
                        className="btn btn-secondary btn-sm"
                        style={{ color: 'var(--danger)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={handleCloseModal} className="btn btn-secondary">
                  Close
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Archiving Case...' : 'Save & Mark Completed'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAppointments;
