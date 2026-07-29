import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { errMsg } from '../api/client';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', dateOfBirth: '' });
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register({ ...form, dateOfBirth: form.dateOfBirth || undefined });
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="center-page">
      <div className="brand-big">MediBook</div>
      <div className="card">
        <h2>Create a patient account</h2>
        {error && <div className="alert error">{error}</div>}
        <form className="stack" onSubmit={submit}>
          <div>
            <label>Full name</label>
            <input value={form.name} onChange={set('name')} required />
          </div>
          <div>
            <label>Email</label>
            <input type="email" value={form.email} onChange={set('email')} required />
          </div>
          <div>
            <label>Password (min 8 characters)</label>
            <input type="password" value={form.password} onChange={set('password')} minLength={8} required />
          </div>
          <div>
            <label>Phone</label>
            <input value={form.phone} onChange={set('phone')} />
          </div>
          <div>
            <label>Date of birth</label>
            <input type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} />
          </div>
          <button className="btn" type="submit">Register</button>
        </form>
        <p className="muted" style={{ marginTop: '0.8rem' }}>
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
