import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/client';

export default function MySessions() {
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/sessions/mine')
      .then(({ data }) => setSessions(data))
      .catch((err) => setError(errMsg(err)));
  }, []);

  return (
    <div className="container">
      <div className="card">
        <h2>My upcoming sessions</h2>
        {error && <div className="alert error">{error}</div>}
        <table>
          <thead>
            <tr>
              <th>Date</th><th>Time</th><th>Booked</th><th></th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.id}>
                <td>{s.date}</td>
                <td>{s.startTime} – {s.endTime}</td>
                <td>{s.capacity - s.availableSlots} of {s.capacity}</td>
                <td>
                  <Link className="btn small" to={`/doctor/sessions/${s.id}`}>View queue</Link>
                </td>
              </tr>
            ))}
            {sessions.length === 0 && (
              <tr><td colSpan={4} className="muted">No upcoming sessions.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
