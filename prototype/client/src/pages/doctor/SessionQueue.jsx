import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api/client';

export default function SessionQueue() {
  const { id } = useParams();
  const [queue, setQueue] = useState([]);
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [prescribing, setPrescribing] = useState(null); // appointment being prescribed
  const [form, setForm] = useState({ diagnosis: '', medications: '', notes: '' });

  const load = async () => {
    try {
      const [q, s] = await Promise.all([
        api.get(`/sessions/${id}/queue`),
        api.get(`/sessions/${id}`),
      ]);
      setQueue(q.data);
      setSession(s.data);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const submitPrescription = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post(`/appointments/${prescribing.id}/prescription`, form);
      setSuccess(`Prescription issued for ${prescribing.patient.name}.`);
      setPrescribing(null);
      setForm({ diagnosis: '', medications: '', notes: '' });
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>
          Patient queue {session && <span className="muted">— {session.date}, {session.startTime}</span>}
        </h2>
        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}
        <table>
          <thead>
            <tr>
              <th>No.</th><th>Patient</th><th>Phone</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {queue.map((a) => (
              <tr key={a.id}>
                <td>{a.slotNumber}</td>
                <td>{a.patient.name}</td>
                <td>{a.patient.phone || '—'}</td>
                <td><span className={`badge ${a.status}`}>{a.status}</span></td>
                <td>
                  <Link className="btn small secondary" to={`/doctor/patients/${a.patient.id}`}>
                    History
                  </Link>{' '}
                  {a.status === 'booked' && (
                    <button className="btn small" onClick={() => setPrescribing(a)}>Prescribe</button>
                  )}
                </td>
              </tr>
            ))}
            {queue.length === 0 && (
              <tr><td colSpan={5} className="muted">No bookings for this session.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {prescribing && (
        <div className="card">
          <h2>Prescription — {prescribing.patient.name} (No. {prescribing.slotNumber})</h2>
          <form className="stack" onSubmit={submitPrescription}>
            <div>
              <label>Diagnosis</label>
              <input value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} required />
            </div>
            <div>
              <label>Medications</label>
              <textarea rows={3} value={form.medications} onChange={(e) => setForm({ ...form, medications: e.target.value })} required />
            </div>
            <div>
              <label>Notes (optional)</label>
              <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <div>
              <button className="btn" type="submit">Issue prescription</button>{' '}
              <button className="btn secondary" type="button" onClick={() => setPrescribing(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
