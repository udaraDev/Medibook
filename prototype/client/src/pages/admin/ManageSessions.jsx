import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api/client';

export default function ManageSessions() {
  const [sessions, setSessions] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctorId: '', date: '', startTime: '', endTime: '', capacity: 5 });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => {
    try {
      const [s, d] = await Promise.all([api.get('/admin/sessions'), api.get('/doctors')]);
      setSessions(s.data);
      setDoctors(d.data);
      if (!form.doctorId && d.data.length) setForm((f) => ({ ...f, doctorId: d.data[0].id }));
    } catch (err) {
      setError(errMsg(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/admin/sessions', { ...form, doctorId: Number(form.doctorId), capacity: Number(form.capacity) });
      setSuccess('Session created.');
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const cancel = async (id) => {
    if (!window.confirm('Cancel this session? All booked patients will be notified.')) return;
    setError('');
    setSuccess('');
    try {
      const { data } = await api.patch(`/admin/sessions/${id}/cancel`);
      setSuccess(`Session cancelled. ${data.cancelledBookings} booking(s) cancelled and patients notified.`);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Create a session</h2>
        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}
        <form className="stack" onSubmit={create}>
          <div>
            <label>Doctor</label>
            <select value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })}>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Date</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </div>
          <div style={{ display: 'flex', gap: '0.7rem' }}>
            <div style={{ flex: 1 }}>
              <label>Start time</label>
              <input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required />
            </div>
            <div style={{ flex: 1 }}>
              <label>End time</label>
              <input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required />
            </div>
            <div style={{ flex: 1 }}>
              <label>Capacity</label>
              <input type="number" min={1} max={200} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} required />
            </div>
          </div>
          <button className="btn" type="submit">Create session</button>
        </form>
      </div>

      <div className="card">
        <h2>Upcoming sessions</h2>
        <table>
          <thead>
            <tr>
              <th>Doctor</th><th>Date</th><th>Time</th><th>Booked</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.id}>
                <td>{s.doctor?.name}</td>
                <td>{s.date}</td>
                <td>{s.startTime} – {s.endTime}</td>
                <td>{s.capacity - s.availableSlots} of {s.capacity}</td>
                <td><span className={`badge ${s.status === 'open' ? 'booked' : 'cancelled'}`}>{s.status}</span></td>
                <td>
                  {s.status === 'open' && (
                    <button className="btn small danger" onClick={() => cancel(s.id)}>Cancel</button>
                  )}
                </td>
              </tr>
            ))}
            {sessions.length === 0 && (
              <tr><td colSpan={6} className="muted">No upcoming sessions.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
