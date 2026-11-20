import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Activity,
  Calendar,
  Users,
  Stethoscope,
  BarChart2,
  FileText,
  UserCheck
} from 'lucide-react';

const Sidebar = ({ role }) => {
  const patientLinks = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/symptoms', label: 'Check Symptoms', icon: Activity },
    { to: '/prediction-history', label: 'Prediction History', icon: FileText },
    { to: '/doctors', label: 'Find Doctors', icon: Stethoscope },
    { to: '/appointments', label: 'My Appointments', icon: Calendar },
    { to: '/medical-records', label: 'Medical Records', icon: UserCheck }
  ];

  const doctorLinks = [
    { to: '/doctor', label: 'Doctor Overview', icon: LayoutDashboard },
    { to: '/doctor/appointments', label: 'Appointments', icon: Calendar },
    { to: '/doctor/profile', label: 'Availability & Slots', icon: Stethoscope }
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Overview', icon: LayoutDashboard },
    { to: '/admin/patients', label: 'Manage Patients', icon: Users },
    { to: '/admin/doctors', label: 'Manage Doctors', icon: Stethoscope },
    { to: '/admin/appointments', label: 'Manage Appointments', icon: Calendar },
    { to: '/admin/analytics', label: 'System Analytics', icon: BarChart2 }
  ];

  let links = patientLinks;
  if (role === 'DOCTOR') links = doctorLinks;
  if (role === 'ADMIN') links = adminLinks;

  return (
    <aside style={{
      width: '240px',
      background: '#ffffff',
      borderRight: '1px solid var(--border-color)',
      padding: '1.5rem 1rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem'
    }}>
      <div style={{
        fontSize: '0.75rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        color: 'var(--text-muted)',
        marginBottom: '0.5rem',
        paddingLeft: '0.75rem'
      }}>
        {role} Navigation
      </div>

      {links.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/dashboard' || link.to === '/doctor' || link.to === '/admin'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.65rem 0.85rem',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600,
              fontSize: '0.92rem',
              color: isActive ? 'var(--primary)' : 'var(--text-muted)',
              backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
              transition: 'all 0.15s ease'
            })}
          >
            <Icon size={18} />
            <span>{link.label}</span>
          </NavLink>
        );
      })}
    </aside>
  );
};

export default Sidebar;
