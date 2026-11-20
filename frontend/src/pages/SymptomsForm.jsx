import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { predictionService } from '../services/predictionService';
import {
  Activity,
  Flame,
  BatteryLow,
  TrendingDown,
  Bone,
  Moon,
  CircleDot,
  ShieldOff,
  Droplets,
  ArrowRight,
  ShieldCheck,
  Check,
  Sparkles
} from 'lucide-react';

const SYMPTOM_DEFINITIONS = [
  {
    key: 'fever',
    label: 'Persistent Fever',
    desc: 'Unexplained elevated body temperature or recurrent chills',
    icon: Flame,
    color: '#dc2626',
    bgColor: '#fee2e2',
    borderColor: '#fca5a5',
    activeGradient: 'linear-gradient(135deg, #ef4444, #dc2626)'
  },
  {
    key: 'fatigue',
    label: 'Chronic Fatigue',
    desc: 'Persistent severe tiredness or lethargy not relieved by rest',
    icon: BatteryLow,
    color: '#d97706',
    bgColor: '#fef3c7',
    borderColor: '#fde68a',
    activeGradient: 'linear-gradient(135deg, #f59e0b, #d97706)'
  },
  {
    key: 'weight_loss',
    label: 'Unexplained Weight Loss',
    desc: 'Noticeable involuntary loss of body mass over recent weeks',
    icon: TrendingDown,
    color: '#7c3aed',
    bgColor: '#ede9fe',
    borderColor: '#ddd6fe',
    activeGradient: 'linear-gradient(135deg, #8b5cf6, #7c3aed)'
  },
  {
    key: 'bone_pain',
    label: 'Bone or Joint Pain',
    desc: 'Aching, tenderness, or discomfort in bones, ribs, or joints',
    icon: Bone,
    color: '#0284c7',
    bgColor: '#e0f2fe',
    borderColor: '#bae6fd',
    activeGradient: 'linear-gradient(135deg, #0284c7, #0369a1)'
  },
  {
    key: 'night_sweats',
    label: 'Excessive Night Sweats',
    desc: 'Waking up with drenching perspiration during sleep',
    icon: Moon,
    color: '#4338ca',
    bgColor: '#e0e7ff',
    borderColor: '#c7d2fe',
    activeGradient: 'linear-gradient(135deg, #6366f1, #4338ca)'
  },
  {
    key: 'swollen_nodes',
    label: 'Swollen Lymph Nodes',
    desc: 'Painless enlargement in neck, armpits, or groin',
    icon: CircleDot,
    color: '#db2777',
    bgColor: '#fce7f3',
    borderColor: '#fbcfe8',
    activeGradient: 'linear-gradient(135deg, #ec4899, #db2777)'
  },
  {
    key: 'frequent_infections',
    label: 'Frequent Infections',
    desc: 'Recurrent illness, colds, or slow recovery due to low immunity',
    icon: ShieldOff,
    color: '#e11d48',
    bgColor: '#ffe4e6',
    borderColor: '#fecdd3',
    activeGradient: 'linear-gradient(135deg, #f43f5e, #e11d48)'
  },
  {
    key: 'easy_bruising',
    label: 'Easy Bruising / Bleeding',
    desc: 'Spontaneous skin bruises, bleeding gums, or petechiae',
    icon: Droplets,
    color: '#9333ea',
    bgColor: '#fae8ff',
    borderColor: '#f5d0fe',
    activeGradient: 'linear-gradient(135deg, #a855f7, #9333ea)'
  }
];

const SymptomsForm = () => {
  const [symptoms, setSymptoms] = useState({
    fever: 0,
    fatigue: 0,
    weight_loss: 0,
    bone_pain: 0,
    night_sweats: 0,
    swollen_nodes: 0,
    frequent_infections: 0,
    easy_bruising: 0
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const toggleSymptom = (key) => {
    setSymptoms((prev) => ({
      ...prev,
      [key]: prev[key] === 1 ? 0 : 1
    }));
  };

  const selectedCount = Object.values(symptoms).filter((v) => v === 1).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await predictionService.createPrediction(symptoms);
      if (res.success) {
        navigate('/prediction-result', {
          state: {
            prediction: res.data.prediction,
            recommendedDoctors: res.data.recommendedDoctors
          }
        });
      }
    } catch (err) {
      console.error('Prediction failed:', err);
      setError(
        err.response?.data?.message || 'Failed to generate prediction. Please ensure the backend is connected.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '880px', padding: '3.5rem 1rem' }}>
      {/* Aesthetic Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.75rem' }}>
        <div style={{
          width: '60px',
          height: '60px',
          borderRadius: '18px',
          background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem',
          boxShadow: '0 8px 22px -3px rgba(37, 99, 235, 0.4)'
        }}>
          <Activity size={32} />
        </div>

        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          padding: '0.35rem 0.95rem',
          background: '#eff6ff',
          color: '#2563eb',
          borderRadius: '999px',
          fontSize: '0.8rem',
          fontWeight: 700,
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          border: '1px solid #bfdbfe',
          boxShadow: '0 2px 6px rgba(37, 99, 235, 0.08)',
          marginBottom: '0.75rem'
        }}>
          <Sparkles size={14} /> Health Assessment
        </span>

        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginTop: '0.35rem' }}>
          Clinical Symptoms Evaluation
        </h1>
      </div>

      {error && (
        <div style={{
          background: 'var(--danger-bg)',
          color: 'var(--danger)',
          padding: '1rem 1.25rem',
          borderRadius: '12px',
          marginBottom: '1.75rem',
          border: '1px solid #fecaca',
          fontSize: '0.92rem',
          fontWeight: 600
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Title & Counter Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem',
          padding: '0 0.25rem'
        }}>
          <span style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-main)' }}>
            Select Observed Symptoms
          </span>
          <span style={{
            fontSize: '0.85rem',
            fontWeight: 700,
            padding: '0.35rem 0.95rem',
            borderRadius: '999px',
            background: selectedCount > 0 ? '#dbeafe' : '#f1f5f9',
            color: selectedCount > 0 ? '#1d4ed8' : '#64748b',
            border: selectedCount > 0 ? '1px solid #bfdbfe' : '1px solid #e2e8f0',
            transition: 'all 0.2s ease'
          }}>
            {selectedCount} of 8 Selected
          </span>
        </div>

        {/* Symptoms Interactive Grid with High-Contrast Aesthetic Symbols */}
        <div className="grid-2" style={{ gap: '1.15rem', marginBottom: '2.5rem' }}>
          {SYMPTOM_DEFINITIONS.map((item) => {
            const Icon = item.icon;
            const isChecked = symptoms[item.key] === 1;

            return (
              <div
                key={item.key}
                onClick={() => toggleSymptom(item.key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.1rem',
                  padding: '1.25rem 1.35rem',
                  borderRadius: '16px',
                  backgroundColor: isChecked ? '#f0f7ff' : '#ffffff',
                  border: isChecked ? '2px solid #2563eb' : '1.5px solid #e2e8f0',
                  boxShadow: isChecked
                    ? '0 10px 25px -4px rgba(37, 99, 235, 0.15), 0 4px 6px -2px rgba(37, 99, 235, 0.05)'
                    : '0 2px 8px rgba(0, 0, 0, 0.03)',
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  userSelect: 'none'
                }}
              >
                {/* Bold High-Contrast Symbol Box */}
                <div style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '14px',
                  background: isChecked ? item.activeGradient : item.bgColor,
                  color: isChecked ? '#ffffff' : item.color,
                  border: isChecked ? 'none' : `1.5px solid ${item.borderColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: isChecked
                    ? '0 6px 14px -2px rgba(0, 0, 0, 0.18)'
                    : `0 3px 8px ${item.bgColor}`,
                  transition: 'all 0.2s ease'
                }}>
                  <Icon size={26} strokeWidth={2.4} />
                </div>

                {/* Text Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontWeight: 700,
                    fontSize: '1.02rem',
                    color: isChecked ? '#1d4ed8' : 'var(--text-main)',
                    lineHeight: 1.3,
                    marginBottom: '0.25rem'
                  }}>
                    {item.label}
                  </div>
                  <p style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                    margin: 0,
                    lineHeight: 1.45
                  }}>
                    {item.desc}
                  </p>
                </div>

                {/* Aesthetic Custom Checkbox */}
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '7px',
                  border: isChecked ? '2px solid #2563eb' : '2px solid #cbd5e1',
                  backgroundColor: isChecked ? '#2563eb' : '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'all 0.2s ease',
                  boxShadow: isChecked ? '0 2px 6px rgba(37, 99, 235, 0.35)' : 'none'
                }}>
                  {isChecked && <Check size={16} color="#ffffff" strokeWidth={3} />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Button Section */}
        <div style={{ textAlign: 'center' }}>
          <button
            type="submit"
            className="btn btn-lg"
            disabled={loading}
            style={{
              minWidth: '320px',
              padding: '1.05rem 2.25rem',
              fontSize: '1.1rem',
              fontWeight: 700,
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              color: '#ffffff',
              boxShadow: '0 8px 24px -4px rgba(37, 99, 235, 0.45)',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.65rem',
              transition: 'all 0.2s ease'
            }}
          >
            {loading ? 'Evaluating Health Indicators...' : 'Evaluate Symptoms & Find Specialists'} <ArrowRight size={20} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default SymptomsForm;
