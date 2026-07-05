import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api/client';

export default function PatientDashboard() {
  const [specialty, setSpecialty] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [selected, setSelected] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadDoctors = async () => {
    try {
      const { data } = await api.get('/doctors', { params: specialty ? { specialty } : {} });
      setDoctors(data);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const openDoctor = async (doctor) => {
    setSelected(doctor);
    setSuccess('');
    setError('');
    try {
      const { data } = await api.get(`/doctors/${doctor.id}/sessions`);
      setSessions(data);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const book = async (session) => {
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post('/appointments', { sessionId: session.id });
      setSuccess(`Booked! Your appointment number is ${data.slotNumber} on ${session.date} at ${session.startTime}. A confirmation email is on its way.`);
      openDoctor(selected); // refresh availability
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Find a doctor</h2>
        <form
          className="stack"
          style={{ flexDirection: 'row', maxWidth: 'none', alignItems: 'flex-end' }}
          onSubmit={(e) => {
            e.preventDefault();
            loadDoctors();
          }}
        >
          <div style={{ flex: 1 }}>
            <label>Specialty</label>
            <input placeholder="e.g. Cardiology" value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
          </div>
          <button className="btn" type="submit">Search</button>
        </form>
      </div>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <div className="grid">
        {doctors.map((d) => (
          <div className="card" key={d.id}>
            <h3>{d.name}</h3>
            <p className="muted">{d.specialty}</p>
            {d.consultationFee && <p className="muted">Fee: Rs. {Number(d.consultationFee).toFixed(2)}</p>}
            <p style={{ marginTop: '0.6rem' }}>
              <button className="btn secondary" onClick={() => openDoctor(d)}>View sessions</button>
            </p>
          </div>
        ))}
        {doctors.length === 0 && <p className="muted">No doctors found.</p>}
      </div>

      {selected && (
        <div className="card">
          <h2>Upcoming sessions — {selected.name}</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th><th>Time</th><th>Available slots</th><th></th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td>{s.date}</td>
                  <td>{s.startTime} – {s.endTime}</td>
                  <td>{s.availableSlots} of {s.capacity}</td>
                  <td>
                    <button className="btn small" disabled={s.availableSlots === 0} onClick={() => book(s)}>
                      {s.availableSlots === 0 ? 'Full' : 'Book'}
                    </button>
                  </td>
                </tr>
              ))}
              {sessions.length === 0 && (
                <tr><td colSpan={4} className="muted">No upcoming sessions.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
