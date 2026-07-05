import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api/client';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/appointments/mine');
      setAppointments(data);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    setError('');
    try {
      await api.delete(`/appointments/${id}`);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>My appointments</h2>
        {error && <div className="alert error">{error}</div>}
        <table>
          <thead>
            <tr>
              <th>Doctor</th><th>Date</th><th>Time</th><th>No.</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id}>
                <td>{a.session?.doctor?.name} <span className="muted">({a.session?.doctor?.specialty})</span></td>
                <td>{a.session?.date}</td>
                <td>{a.session?.startTime}</td>
                <td>{a.slotNumber ?? '—'}</td>
                <td><span className={`badge ${a.status}`}>{a.status}</span></td>
                <td>
                  {a.status === 'booked' && (
                    <button className="btn small danger" onClick={() => cancel(a.id)}>Cancel</button>
                  )}
                </td>
              </tr>
            ))}
            {appointments.length === 0 && (
              <tr><td colSpan={6} className="muted">You have no appointments yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
