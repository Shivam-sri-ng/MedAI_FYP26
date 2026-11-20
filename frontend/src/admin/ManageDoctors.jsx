import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import {
  Stethoscope,
  Plus,
  Trash2,
  X,
  Building,
  MapPin,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // New Doctor Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('doctor123');
  const [specialization, setSpecialization] = useState('Hematologist');
  const [qualification, setQualification] = useState('');
  const [experience, setExperience] = useState('5');
  const [hospital, setHospital] = useState('');
  const [location, setLocation] = useState('');
  const [consultationFee, setConsultationFee] = useState('600');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/admin/doctors');
      if (res.data.success) {
        setDoctors(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching doctors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const res = await api.post('/admin/doctors', {
        name,
        email,
        password,
        specialization,
        qualification,
        experience,
        hospital,
        location,
        consultationFee
      });

      if (res.data.success) {
        setMessage('Doctor registered successfully!');
        setShowModal(false);
        // Reset form
        setName('');
        setEmail('');
        setQualification('');
        setHospital('');
        setLocation('');
        fetchDoctors();
        setTimeout(() => setMessage(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create doctor');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDoctor = async (id) => {
    if (!window.confirm('Are you sure you want to remove this doctor from the registry?')) return;
    try {
      const res = await api.delete(`/admin/doctors/${id}`);
      if (res.data.success) {
        fetchDoctors();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete doctor');
    }
  };

  if (loading) return <Loading message="Loading registered specialists..." />;

  return (
    <div className="container" style={{ padding: '3rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Stethoscope size={28} color="var(--primary)" /> Manage Medical Specialists
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Total registered doctors in database: {doctors.length}
          </p>
        </div>

        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus size={18} /> Register New Doctor
        </button>
      </div>

      {message && (
        <div style={{
          backgroundColor: '#ecfdf5',
          color: '#065f46',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          border: '1px solid #a7f3d0'
        }}>
          {message}
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Qualification</th>
                <th>Experience</th>
                <th>Hospital & Location</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doc) => (
                <tr key={doc._id}>
                  <td style={{ fontWeight: 700 }}>
                    {doc.name}
                    <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {doc.userId?.email}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-medium" style={{ background: '#dbeafe', color: '#1e40af' }}>
                      {doc.specialization}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.88rem' }}>{doc.qualification}</td>
                  <td>{doc.experience} yrs</td>
                  <td style={{ fontSize: '0.85rem' }}>
                    <strong>{doc.hospital}</strong>
                    <span style={{ display: 'block', color: 'var(--text-muted)' }}>{doc.location}</span>
                  </td>
                  <td style={{ fontWeight: 700 }}>₹{doc.consultationFee || 500}</td>
                  <td>
                    <span className={`badge ${doc.available ? 'badge-low' : 'badge-high'}`}>
                      {doc.available ? 'Active' : 'Busy'}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => handleDeleteDoctor(doc._id)}
                      className="btn btn-secondary btn-sm"
                      style={{ color: 'var(--danger)', borderColor: '#fecaca' }}
                      title="Delete doctor"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Doctor Modal */}
      {showModal && (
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
          <div className="card" style={{ maxWidth: '640px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.3rem' }}>Register New Specialist Doctor</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            {error && (
              <div style={{
                background: 'var(--danger-bg)',
                color: 'var(--danger)',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1rem',
                fontSize: '0.88rem'
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleCreateDoctor}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Doctor Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Dr. Alexander Wright"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="doctor@medai.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Specialization</label>
                  <select
                    className="form-control"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                  >
                    <option value="Hematologist">Hematologist</option>
                    <option value="Oncologist">Oncologist</option>
                    <option value="Pathologist">Pathologist</option>
                    <option value="General Physician">General Physician</option>
                  </select>
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Qualifications</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="MBBS, MD (Hematology)"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Experience (Years)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Hospital</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Central Medical Research Hospital"
                    value={hospital}
                    onChange={(e) => setHospital(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Location / City</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Medical District Suite 400"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Consultation Fee (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  value={consultationFee}
                  onChange={(e) => setConsultationFee(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Creating Doctor...' : 'Register Specialist'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageDoctors;
