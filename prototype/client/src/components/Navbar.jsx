import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import NotificationsBell from './NotificationsBell';

const LINKS = {
  patient: [
    ['/patient', 'Find a Doctor'],
    ['/patient/appointments', 'My Appointments'],
    ['/patient/records', 'My Records'],
  ],
  doctor: [['/doctor', 'My Sessions']],
  admin: [
    ['/admin', 'Sessions'],
    ['/admin/staff', 'Staff'],
    ['/admin/report', 'Report'],
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <nav className="navbar">
      <span className="brand">MediBook</span>
      {LINKS[user.role].map(([to, label]) => (
        <NavLink key={to} to={to} end>
          {label}
        </NavLink>
      ))}
      <span className="spacer" />
      <NotificationsBell />
      <span className="who">
        {user.name} ({user.role})
      </span>
      <button
        className="btn small secondary"
        style={{ color: '#fff', borderColor: '#fff' }}
        onClick={() => {
          logout();
          navigate('/login');
        }}
      >
        Log out
      </button>
    </nav>
  );
}
