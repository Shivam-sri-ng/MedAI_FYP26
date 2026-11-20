import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import { Users, Search, Mail, Phone, MapPin } from 'lucide-react';

const ManagePatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await api.get('/admin/patients');
        if (res.data.success) {
          setPatients(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching patients:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  if (loading) return <Loading message="Loading registered patients..." />;

  const filtered = patients.filter((p) => {
    const name = p.userId?.name?.toLowerCase() || '';
    const email = p.userId?.email?.toLowerCase() || '';
    const q = search.toLowerCase();
    return name.includes(q) || email.includes(q) || (p.phone && p.phone.includes(q));
  });

  return (
    <div className="container" style={{ padding: '3rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Users size={28} color="var(--primary)" /> Registered Patients Directory
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Total registered patient profiles: {patients.length}
          </p>
        </div>

        <div style={{ maxWidth: '320px', width: '100%' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Search patient by name, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Email Address</th>
                <th>Age / Gender</th>
                <th>Blood Group</th>
                <th>Phone</th>
                <th>City / Address</th>
                <th>Joined Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 700 }}>{p.userId?.name || 'Unknown Patient'}</td>
                  <td>{p.userId?.email}</td>
                  <td>{p.age || 'N/A'} yrs &bull; {p.gender || 'N/A'}</td>
                  <td>
                    <span className="badge badge-neutral" style={{ fontWeight: 700 }}>
                      {p.bloodGroup || 'N/A'}
                    </span>
                  </td>
                  <td>{p.phone || 'N/A'}</td>
                  <td style={{ fontSize: '0.85rem' }}>{p.address || 'N/A'}</td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {new Date(p.createdAt).toLocaleDateString()}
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

export default ManagePatients;
