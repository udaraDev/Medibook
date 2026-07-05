import { useState } from 'react';
import api, { errMsg } from '../../api/client';

export default function ManageStaff() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', role: 'doctor',
    specialty: '', registrationNo: '', consultationFee: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = { ...form };
      if (payload.role !== 'doctor') {
        delete payload.specialty;
        delete payload.registrationNo;
        delete payload.consultationFee;
      }
      const { data } = await api.post('/admin/staff', payload);
      setSuccess(`${data.role === 'doctor' ? 'Doctor' : 'Admin'} account created for ${data.name}.`);
      setForm({ name: '', email: '', password: '', phone: '', role: 'doctor', specialty: '', registrationNo: '', consultationFee: '' });
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Create a staff account</h2>
        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}
        <form className="stack" onSubmit={submit}>
          <div>
            <label>Role</label>
            <select value={form.role} onChange={set('role')}>
              <option value="doctor">Doctor</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
          <div>
            <label>Full name</label>
            <input value={form.name} onChange={set('name')} required />
          </div>
          <div>
            <label>Email</label>
            <input type="email" value={form.email} onChange={set('email')} required />
          </div>
          <div>
            <label>Temporary password (min 8 characters)</label>
            <input value={form.password} onChange={set('password')} minLength={8} required />
          </div>
          <div>
            <label>Phone</label>
            <input value={form.phone} onChange={set('phone')} />
          </div>
          {form.role === 'doctor' && (
            <>
              <div>
                <label>Specialty</label>
                <input value={form.specialty} onChange={set('specialty')} required />
              </div>
              <div>
                <label>SLMC registration no.</label>
                <input value={form.registrationNo} onChange={set('registrationNo')} />
              </div>
              <div>
                <label>Consultation fee (Rs.)</label>
                <input type="number" min={0} value={form.consultationFee} onChange={set('consultationFee')} />
              </div>
            </>
          )}
          <button className="btn" type="submit">Create account</button>
        </form>
      </div>
    </div>
  );
}
