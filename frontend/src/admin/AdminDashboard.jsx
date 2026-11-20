import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Loading from '../components/Loading';
import {
  Shield,
  Users,
  Stethoscope,
  Calendar,
  Activity,
  BarChart2,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Error fetching admin dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <Loading message="Loading system-wide administrative statistics..." />;

  const stats = data?.stats || {};
  const recentPredictions = data?.recentPredictions || [];
  const recentAppointments = data?.recentAppointments || [];

  return (
    <div className="container" style={{ padding: '3rem 1rem' }}>
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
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
          <span style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#38bdf8' }}>
            Administrative Control Panel
          </span>
          <h1 style={{ color: 'white', fontSize: '2.2rem', marginTop: '0.25rem', marginBottom: 0 }}>
            System Analytics & Governance
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/admin/analytics" className="btn btn-primary">
            <BarChart2 size={18} /> Detailed Analytics
          </Link>
          <Link to="/admin/doctors" className="btn btn-secondary">
            Manage Doctors
          </Link>
        </div>
      </div>

      {/* KPI Counters Grid */}
      <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Patients</span>
            <Users size={20} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{stats.totalPatients || 0}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Registered health users</span>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Doctors</span>
            <Stethoscope size={20} color="var(--secondary)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{stats.totalDoctors || 0}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Verified medical specialists</span>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Appointments</span>
            <Calendar size={20} color="var(--accent)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{stats.totalAppointments || 0}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Consultations booked</span>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total AI Predictions</span>
            <Activity size={20} color="#10b981" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{stats.totalPredictions || 0}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Evaluations performed</span>
        </div>
      </div>

      {/* Risk Tiers Breakdown Card */}
      <div className="card" style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertTriangle size={20} color="var(--warning)" /> Risk Stratification Breakdown
        </h3>

        <div className="grid-3">
          <div style={{ background: '#ecfdf5', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid #a7f3d0' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#065f46', textTransform: 'uppercase' }}>Low Risk Cases</span>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#065f46', marginTop: '0.25rem' }}>
              {stats.lowRiskCount || 0}
            </div>
            <span style={{ fontSize: '0.82rem', color: '#047857' }}>Routine general care</span>
          </div>

          <div style={{ background: '#fffbeb', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid #fde68a' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase' }}>Medium Risk Cases</span>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#92400e', marginTop: '0.25rem' }}>
              {stats.mediumRiskCount || 0}
            </div>
            <span style={{ fontSize: '0.82rem', color: '#b45309' }}>Diagnostics & pathology review</span>
          </div>

          <div style={{ background: '#fef2f2', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid #fecaca' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#991b1b', textTransform: 'uppercase' }}>High Risk Cases</span>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#991b1b', marginTop: '0.25rem' }}>
              {stats.highRiskCount || 0}
            </div>
            <span style={{ fontSize: '0.82rem', color: '#b91c1c' }}>Immediate hematology/oncology alert</span>
          </div>
        </div>
      </div>

      {/* Recent Predictions & Appointments Grid */}
      <div className="grid-2">
        {/* Recent Predictions */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem' }}>Recent Predictions</h3>
            <Link to="/admin/analytics" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
              View Analytics &rarr;
            </Link>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Observation</th>
                  <th>Risk</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentPredictions.map((pred) => (
                  <tr key={pred._id}>
                    <td style={{ fontWeight: 600 }}>{pred.patientId?.userId?.name || 'Patient'}</td>
                    <td style={{ fontSize: '0.85rem' }}>{pred.prediction}</td>
                    <td>
                      <span className={`badge ${pred.riskLevel === 'HIGH' ? 'badge-high' : pred.riskLevel === 'MEDIUM' ? 'badge-medium' : 'badge-low'}`}>
                        {pred.riskLevel}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {new Date(pred.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Appointments */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem' }}>Recent Appointments</h3>
            <Link to="/admin/appointments" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
              All Appointments &rarr;
            </Link>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date/Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((appt) => (
                  <tr key={appt._id}>
                    <td style={{ fontWeight: 600 }}>{appt.patientId?.userId?.name || 'Patient'}</td>
                    <td style={{ fontSize: '0.85rem' }}>{appt.doctorId?.name || 'Doctor'}</td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {appt.appointmentDate} ({appt.appointmentTime})
                    </td>
                    <td>
                      <span className={`badge ${appt.status === 'COMPLETED' ? 'badge-low' : appt.status === 'CANCELLED' ? 'badge-high' : 'badge-medium'}`}>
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
    </div>
  );
};

export default AdminDashboard;
