import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { predictionService } from '../services/predictionService';
import Loading from '../components/Loading';
import { Activity, Clock, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';

const PredictionHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await predictionService.getPredictionHistory();
        if (res.success) {
          setHistory(res.data);
        }
      } catch (err) {
        console.error('Error fetching history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) return <Loading message="Loading prediction audit history..." />;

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
    <div className="container" style={{ padding: '3rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', display: 'flex', alignItems: 'center', gap: '0.6rem', margin: 0 }}>
            <Clock size={28} color="var(--primary)" /> Prediction History & Audit
          </h1>
        </div>

        <Link to="/symptoms" className="btn btn-primary">
          <Activity size={18} /> New Symptom Check
        </Link>
      </div>

      {history.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <Activity size={48} color="var(--text-light)" style={{ margin: '0 auto 1rem' }} />
          <h3>No Historical Predictions Yet</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1.5rem' }}>
            You haven't run any AI disease risk predictions yet.
          </p>
          <Link to="/symptoms" className="btn btn-primary">
            Start First Prediction
          </Link>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="custom-table" style={{ width: '100%', tableLayout: 'fixed', textAlign: 'center' }}>
              <thead>
                <tr>
                  <th style={{ width: '16%', textAlign: 'center' }}>Date & Time</th>
                  <th style={{ width: '24%', textAlign: 'center' }}>Observation</th>
                  <th style={{ width: '15%', textAlign: 'center' }}>Risk Tier</th>
                  <th style={{ width: '14%', textAlign: 'center' }}>Probability</th>
                  <th style={{ width: '18%', textAlign: 'center' }}>Recommended Specialist</th>
                  <th style={{ width: '13%', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item._id}>
                    <td style={{ textAlign: 'center', verticalAlign: 'middle', fontWeight: 600 }}>
                      {new Date(item.createdAt).toLocaleDateString()}
                      <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center', verticalAlign: 'middle', fontWeight: 600, wordBreak: 'break-word', padding: '1rem 0.75rem' }}>
                      {item.prediction}
                    </td>
                    <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        {getRiskBadge(item.riskLevel)}
                      </div>
                    </td>
                    <td style={{ textAlign: 'center', verticalAlign: 'middle', fontWeight: 700 }}>
                      {(item.probability * 100).toFixed(0)}%
                    </td>
                    <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                      <span style={{
                        display: 'inline-block',
                        background: '#eff6ff',
                        color: '#1d4ed8',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '4px',
                        fontSize: '0.82rem',
                        fontWeight: 600
                      }}>
                        {item.recommendedSpecialization}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                      <button
                        onClick={() => navigate('/prediction-result', { state: { prediction: item } })}
                        className="btn btn-secondary btn-sm"
                      >
                        View Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionHistory;
