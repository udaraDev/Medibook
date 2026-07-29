import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { errMsg } from '../api/client';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(
    location.state?.registered ? 'Account created successfully! Please log in with your credentials.' : ''
  );

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="center-page">
      <div className="brand-big">MediBook</div>
      <div className="card">
        <h2>Log in</h2>
        {success && <div className="alert success">{success}</div>}
        {error && <div className="alert error">{error}</div>}
        <form className="stack" onSubmit={submit}>
          <div>
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button className="btn" type="submit">Log in</button>
        </form>
        <p className="muted" style={{ marginTop: '0.8rem' }}>
          New patient? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
