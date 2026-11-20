import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { predictionService } from '../services/predictionService';
import { appointmentService } from '../services/appointmentService';
import Loading from '../components/Loading';
import AppointmentCard from '../components/AppointmentCard';
import {
  Activity,
  Calendar,
  FileText,
  Clock,
  ArrowRight,
  ShieldAlert,
  Stethoscope,
  PlusCircle
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [predictions, setPredictions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [predRes, apptRes] = await Promise.all([
          predictionService.getPredictionHistory(),
          appointmentService.getMyAppointments()
        ]);

        if (predRes.success) setPredictions(predRes.data);
        if (apptRes.success) setAppointments(apptRes.data);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <Loading message="Loading patient health dashboard..." />;

  const latestPrediction = predictions.length > 0 ? predictions[0] : null;
  const activeAppointments = appointments.filter((a) => a.status === 'BOOKED');

  const getRiskBadge = (level) => {
    switch (level) {
      case 'HIGH':
        return <span className="badge badge-high">High Risk</span>;
      case 'MEDIUM':
        return <span className="badge badge-medium">Medium Risk</span>;
      default:
        return <span className="badge badge-low">Low Risk</span>;
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1rem' }}>
      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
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
            Hello, {user?.name || 'Patient'}
          </h1>
          <p style={{ opacity: 0.9, marginTop: '0.35rem', maxWidth: '550px', fontSize: '0.95rem' }}>
            Review your AI-assisted disease risk assessments, keep track of doctor consultations,
            and monitor your health records in one unified interface.
          </p>
        </div>

        <div>
          <Link to="/symptoms" className="btn" style={{ background: 'white', color: '#1e3a8a', padding: '0.85rem 1.5rem', fontWeight: 700 }}>
            <Activity size={18} /> Run New Prediction <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Predictions</span>
            <Activity size={20} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800 }}>{predictions.length}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Historical assessments</span>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Latest Risk Tier</span>
            <ShieldAlert size={20} color={latestPrediction?.riskLevel === 'HIGH' ? '#dc2626' : '#10b981'} />
          </div>
          <div style={{ marginTop: '0.25rem' }}>
            {latestPrediction ? getRiskBadge(latestPrediction.riskLevel) : <span style={{ color: 'var(--text-muted)' }}>None</span>}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.5rem' }}>
            {latestPrediction ? `Probability: ${(latestPrediction.probability * 100).toFixed(0)}%` : 'No data yet'}
          </span>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Active Appointments</span>
            <Calendar size={20} color="var(--secondary)" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800 }}>{activeAppointments.length}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Confirmed bookings</span>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Recommended Specialist</span>
            <Stethoscope size={20} color="var(--accent)" />
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.4rem' }}>
            {latestPrediction?.recommendedSpecialization || 'General Physician'}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Based on symptom profile</span>
        </div>
      </div>

      {/* Main Content Grid: Latest Prediction & Upcoming Appointments */}
      <div className="grid-2">
        {/* Latest Prediction Card */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Activity size={20} color="var(--primary)" /> Latest AI Prediction
            </h3>
            {latestPrediction && (
              <Link to={`/prediction-result`} state={{ prediction: latestPrediction }} style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
                View Full Report &rarr;
              </Link>
            )}
          </div>

          {latestPrediction ? (
            <div>
              <div style={{
                background: '#f8fafc',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{latestPrediction.prediction}</span>
                  {getRiskBadge(latestPrediction.riskLevel)}
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Evaluated on {new Date(latestPrediction.createdAt).toLocaleDateString()}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Recommended: <strong>{latestPrediction.recommendedSpecialization}</strong>
                </span>
                <Link to="/doctors" className="btn btn-secondary btn-sm">
                  Find Doctors
                </Link>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              <p>You have not run any AI risk assessments yet.</p>
              <Link to="/symptoms" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
                Enter Symptoms Now
              </Link>
            </div>
          )}
        </div>

        {/* Upcoming Appointments */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={20} color="var(--secondary)" /> Upcoming Appointments
            </h3>
            <Link to="/appointments" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
              View All &rarr;
            </Link>
          </div>

          {activeAppointments.length > 0 ? (
            <div>
              {activeAppointments.slice(0, 2).map((appt) => (
                <div key={appt._id} style={{
                  padding: '1rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '0.75rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{appt.doctorId?.name || 'Doctor'}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {appt.doctorId?.specialization} &bull; {appt.appointmentDate} at {appt.appointmentTime}
                    </div>
                  </div>
                  <span className="badge badge-medium" style={{ background: '#dbeafe', color: '#1e40af' }}>
                    {appt.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              <p>No active doctor appointments scheduled.</p>
              <Link to="/doctors" className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
                Book Consultation
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
