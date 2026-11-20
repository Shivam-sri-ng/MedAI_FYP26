import React, { useState, useEffect } from 'react';
import { appointmentService } from '../services/appointmentService';
import Loading from '../components/Loading';
import { FileText, Stethoscope, Calendar, Pill, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const MedicalRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const res = await appointmentService.getMedicalRecords();
        if (res.success) {
          setRecords(res.data);
        }
      } catch (err) {
        console.error('Error fetching medical records:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, []);

  if (loading) return <Loading message="Loading patient clinical records..." />;

  return (
    <div className="container" style={{ maxWidth: '900px', padding: '3rem 1rem' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.2rem', display: 'flex', alignItems: 'center', gap: '0.6rem', margin: 0 }}>
          <FileText size={28} color="var(--primary)" /> Medical & Consultation Records
        </h1>
      </div>

      {records.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
          <FileText size={48} color="var(--text-light)" style={{ margin: '0 auto 1rem' }} />
          <h3>No Consultation Records Yet</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1.5rem', maxWidth: '480px', marginInline: 'auto' }}>
            Consultation records and clinical notes are logged automatically when your consulting doctor marks an appointment as completed.
          </p>
          <Link to="/doctors" className="btn btn-primary">
            Schedule Doctor Consultation
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {records.map((rec) => (
            <div key={rec._id} className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: '#eff6ff',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Stethoscope size={24} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem' }}>{rec.doctorId?.name || 'Consulting Physician'}</h3>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {rec.doctorId?.specialization} &bull; {rec.doctorId?.hospital}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  <Calendar size={15} />
                  <span>{new Date(rec.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Consultation Notes */}
              <div style={{
                background: '#f8fafc',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                marginBottom: '1.25rem'
              }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Physician's Clinical Notes
                </span>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-main)', lineHeight: 1.6 }}>
                  {rec.notes}
                </p>
              </div>

              {/* Prescriptions */}
              {rec.prescriptions && rec.prescriptions.length > 0 && (
                <div>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
                    <Pill size={15} color="var(--primary)" /> Prescriptions & Diagnostic Recommendations
                  </span>
                  <ul style={{ paddingLeft: '1.25rem', fontSize: '0.92rem', color: 'var(--text-main)' }}>
                    {rec.prescriptions.map((rx, idx) => (
                      <li key={idx} style={{ marginBottom: '0.25rem' }}>
                        {rx}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MedicalRecords;
