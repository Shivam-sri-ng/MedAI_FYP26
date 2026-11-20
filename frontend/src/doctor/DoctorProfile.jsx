import React, { useState, useEffect } from 'react';
import { doctorService } from '../services/doctorService';
import Loading from '../components/Loading';
import { Stethoscope, Clock, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

const DoctorProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Doctor Form Fields
  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('Hematologist');
  const [qualification, setQualification] = useState('');
  const [experience, setExperience] = useState('');
  const [hospital, setHospital] = useState('');
  const [location, setLocation] = useState('');
  const [consultationFee, setConsultationFee] = useState(500);
  const [available, setAvailable] = useState(true);
  const [slots, setSlots] = useState([]);
  const [newSlot, setNewSlot] = useState('');

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const res = await doctorService.getMyDoctorProfile();
        if (res.success) {
          const d = res.data;
          setName(d.name || '');
          setSpecialization(d.specialization || 'Hematologist');
          setQualification(d.qualification || '');
          setExperience(d.experience || 5);
          setHospital(d.hospital || '');
          setLocation(d.location || '');
          setConsultationFee(d.consultationFee || 500);
          setAvailable(d.available !== undefined ? d.available : true);
          setSlots(d.availableSlots || []);
        }
      } catch (err) {
        console.error('Error fetching doctor profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDoc();
  }, []);

  const handleAddSlot = () => {
    if (!newSlot.trim()) return;
    if (slots.includes(newSlot.trim())) {
      alert('This slot already exists');
      return;
    }
    setSlots([...slots, newSlot.trim()]);
    setNewSlot('');
  };

  const handleRemoveSlot = (slotToRemove) => {
    setSlots(slots.filter((s) => s !== slotToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const res = await doctorService.updateMyDoctorProfile({
        name,
        specialization,
        qualification,
        experience: Number(experience),
        hospital,
        location,
        consultationFee: Number(consultationFee),
        available,
        availableSlots: slots
      });

      if (res.success) {
        setMessage('Doctor credentials and consultation slots updated successfully!');
        setTimeout(() => setMessage(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading message="Loading profile settings..." />;

  return (
    <div className="container" style={{ maxWidth: '850px', padding: '3rem 1rem' }}>
      <div className="card" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: '#eff6ff',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Stethoscope size={30} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.75rem' }}>Doctor Profile & Availability Slots</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Manage your credentials, hospital details, and patient booking schedule
            </p>
          </div>
        </div>

        {message && (
          <div style={{
            backgroundColor: '#ecfdf5',
            color: '#065f46',
            padding: '0.85rem 1rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.5rem',
            border: '1px solid #a7f3d0',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <CheckCircle2 size={18} />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div style={{
            backgroundColor: 'var(--danger-bg)',
            color: 'var(--danger)',
            padding: '0.85rem 1rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.5rem',
            border: '1px solid #fecaca',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Doctor Full Name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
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
              <label className="form-label">Academic Qualifications</label>
              <input
                type="text"
                className="form-control"
                placeholder="MBBS, MD, FACP"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Clinical Experience (Years)</label>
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
              <label className="form-label">Primary Hospital / Clinic</label>
              <input
                type="text"
                className="form-control"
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
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid-2">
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

            <div className="form-group">
              <label className="form-label">Practice Status</label>
              <select
                className="form-control"
                value={available ? 'true' : 'false'}
                onChange={(e) => setAvailable(e.target.value === 'true')}
              >
                <option value="true">Active & Accepting Appointments</option>
                <option value="false">Busy / Not Accepting</option>
              </select>
            </div>
          </div>

          {/* Time Slots Management Section */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
            <label className="form-label">Manage Available Time Slots</label>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              These slots appear for patients booking consultations with you.
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', maxWidth: '400px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. 09:30 AM or 04:00 PM"
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="btn btn-secondary"
                style={{ flexShrink: 0 }}
              >
                <Plus size={16} /> Add Slot
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              {slots.map((slot) => (
                <span
                  key={slot}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.35rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: '#eff6ff',
                    color: '#1e40af',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    border: '1px solid #bfdbfe'
                  }}
                >
                  <Clock size={13} /> {slot}
                  <button
                    type="button"
                    onClick={() => handleRemoveSlot(slot)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', marginLeft: '0.2rem' }}
                    title="Remove slot"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '2rem', padding: '0.85rem' }}
            disabled={saving}
          >
            {saving ? 'Updating Settings...' : 'Save Doctor Profile Settings'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DoctorProfile;
