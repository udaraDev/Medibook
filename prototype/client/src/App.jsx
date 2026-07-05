import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import PatientDashboard from './pages/patient/Dashboard';
import MyAppointments from './pages/patient/MyAppointments';
import MyRecords from './pages/patient/MyRecords';
import MySessions from './pages/doctor/MySessions';
import SessionQueue from './pages/doctor/SessionQueue';
import PatientRecords from './pages/doctor/PatientRecords';
import ManageSessions from './pages/admin/ManageSessions';
import ManageStaff from './pages/admin/ManageStaff';
import Report from './pages/admin/Report';

function RequireRole({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function Home() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const home = { patient: '/patient', doctor: '/doctor', admin: '/admin' }[user.role];
  return <Navigate to={home} replace />;
}

export default function App() {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/patient" element={<RequireRole roles={['patient']}><PatientDashboard /></RequireRole>} />
        <Route path="/patient/appointments" element={<RequireRole roles={['patient']}><MyAppointments /></RequireRole>} />
        <Route path="/patient/records" element={<RequireRole roles={['patient']}><MyRecords /></RequireRole>} />

        <Route path="/doctor" element={<RequireRole roles={['doctor']}><MySessions /></RequireRole>} />
        <Route path="/doctor/sessions/:id" element={<RequireRole roles={['doctor']}><SessionQueue /></RequireRole>} />
        <Route path="/doctor/patients/:id" element={<RequireRole roles={['doctor']}><PatientRecords /></RequireRole>} />

        <Route path="/admin" element={<RequireRole roles={['admin']}><ManageSessions /></RequireRole>} />
        <Route path="/admin/staff" element={<RequireRole roles={['admin']}><ManageStaff /></RequireRole>} />
        <Route path="/admin/report" element={<RequireRole roles={['admin']}><Report /></RequireRole>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
