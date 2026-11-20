import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import {
  BarChart2,
  PieChart,
  Activity,
  Calendar,
  Stethoscope,
  TrendingUp,
  ShieldAlert
} from 'lucide-react';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/admin/analytics');
        if (res.data.success) {
          setData(res.data.analytics);
        }
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) return <Loading message="Computing real-time clinical analytics..." />;

  const riskStats = data?.riskStats || [];
  const modelStats = data?.modelStats || [];
  const appointmentStats = data?.appointmentStats || [];
  const specializationStats = data?.specializationStats || [];

  const totalRiskCount = riskStats.reduce((acc, curr) => acc + curr.count, 0) || 1;
  const totalModelCount = modelStats.reduce((acc, curr) => acc + curr.count, 0) || 1;
  const totalApptCount = appointmentStats.reduce((acc, curr) => acc + curr.count, 0) || 1;
  const totalSpecCount = specializationStats.reduce((acc, curr) => acc + curr.count, 0) || 1;

  return (
    <div className="container" style={{ padding: '3rem 1rem' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.2rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <BarChart2 size={28} color="var(--primary)" /> Machine Learning & Clinical Analytics
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Aggregated distributions of AI inference outcomes, algorithm usage, and consultation demand.
        </p>
      </div>

      <div className="grid-2" style={{ gap: '2rem' }}>
        {/* 1. Risk Level Distribution */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <ShieldAlert size={22} color="var(--primary)" />
            <h3 style={{ fontSize: '1.25rem' }}>Risk Level Stratification</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Proportion of low, medium, and high preliminary disease risk classifications.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {riskStats.map((item) => {
              const pct = Math.round((item.count / totalRiskCount) * 100);
              const color =
                item._id === 'HIGH' ? '#ef4444' : item._id === 'MEDIUM' ? '#f59e0b' : '#10b981';

              return (
                <div key={item._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.9rem', fontWeight: 600 }}>
                    <span>{item._id} RISK</span>
                    <span>{item.count} cases ({pct}%)</span>
                  </div>
                  <div style={{ width: '100%', height: '10px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '999px' }} />
                  </div>
                </div>
              );
            })}
            {riskStats.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No prediction data available yet.</p>
            )}
          </div>
        </div>

        {/* 2. Model Used Breakdown */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <Activity size={22} color="var(--secondary)" />
            <h3 style={{ fontSize: '1.25rem' }}>Model Engine Utilization</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Classifiers deployed for inference (Naive Bayes, Logistic Regression, Random Forest).
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {modelStats.map((item) => {
              const pct = Math.round((item.count / totalModelCount) * 100);
              return (
                <div key={item._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.9rem', fontWeight: 600 }}>
                    <span>{item._id}</span>
                    <span>{item.count} predictions ({pct}%)</span>
                  </div>
                  <div style={{ width: '100%', height: '10px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #2563eb, #6366f1)', borderRadius: '999px' }} />
                  </div>
                </div>
              );
            })}
            {modelStats.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No model statistics recorded yet.</p>
            )}
          </div>
        </div>

        {/* 3. Appointment Status Breakdown */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <Calendar size={22} color="var(--accent)" />
            <h3 style={{ fontSize: '1.25rem' }}>Consultation Status Overview</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Status distribution of all booked, completed, and cancelled consultations.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {appointmentStats.map((item) => {
              const pct = Math.round((item.count / totalApptCount) * 100);
              const color =
                item._id === 'COMPLETED' ? '#10b981' : item._id === 'CANCELLED' ? '#ef4444' : '#3b82f6';

              return (
                <div key={item._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.9rem', fontWeight: 600 }}>
                    <span>{item._id}</span>
                    <span>{item.count} appointments ({pct}%)</span>
                  </div>
                  <div style={{ width: '100%', height: '10px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '999px' }} />
                  </div>
                </div>
              );
            })}
            {appointmentStats.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No appointments recorded yet.</p>
            )}
          </div>
        </div>

        {/* 4. Recommended Specialist Demand */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <Stethoscope size={22} color="#059669" />
            <h3 style={{ fontSize: '1.25rem' }}>Specialist Recommendation Demand</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Medical disciplines recommended to patients based on risk levels.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {specializationStats.map((item) => {
              const pct = Math.round((item.count / totalSpecCount) * 100);
              return (
                <div key={item._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.9rem', fontWeight: 600 }}>
                    <span>{item._id}</span>
                    <span>{item.count} recommendations ({pct}%)</span>
                  </div>
                  <div style={{ width: '100%', height: '10px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #10b981, #06b6d4)', borderRadius: '999px' }} />
                  </div>
                </div>
              );
            })}
            {specializationStats.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No recommendations generated yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
