import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import { Calendar, Search, Clock, CheckCircle, XCircle } from 'lucide-react';

const ManageAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await api.get('/admin/appointments');
        if (res.data.success) {
          setAppointments(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching admin appointments:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  if (loading) return <Loading message="Loading system appointments..." />;

  const filtered = appointments.filter((appt) => {
    if (filter !== 'ALL' && appt.status !== filter) return false;
    const pName = appt.patientId?.userId?.name?.toLowerCase() || '';
    const dName = appt.doctorId?.name?.toLowerCase() || '';
    const q = search.toLowerCase();
    return pName.includes(q) || dName.includes(q);
  });

  return (
    <div className="container" style={{ padding: '3rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Calendar size={28} color="var(--primary)" /> Master Consultations Registry
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            System-wide appointments record: {appointments.length} consultations
          </p>
        </div>

        <div style={{ maxWidth: '320px', width: '100%' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Search patient or doctor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {['ALL', 'BOOKED', 'COMPLETED', 'CANCELLED'].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`btn btn-sm ${filter === st ? 'btn-primary' : 'btn-secondary'}`}
          >
            {st === 'ALL' ? 'All Records' : st}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Date & Slot</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Hospital</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((appt) => (
                <tr key={appt._id}>
                  <td style={{ fontWeight: 600 }}>
                    {appt.appointmentDate}
                    <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--primary)' }}>
                      {appt.appointmentTime}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700 }}>
                    {appt.patientId?.userId?.name || 'Patient'}
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {appt.patientId?.userId?.email}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{appt.doctorId?.name || 'Doctor'}</td>
                  <td>
                    <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>
                      {appt.doctorId?.specialization}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>{appt.doctorId?.hospital}</td>
                  <td style={{ fontSize: '0.85rem', maxWidth: '240px' }}>{appt.reason}</td>
                  <td>
                    <span className={`badge ${
                      appt.status === 'COMPLETED' ? 'badge-low' : appt.status === 'CANCELLED' ? 'badge-high' : 'badge-medium'
                    }`}>
                      {appt.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageAppointments;
