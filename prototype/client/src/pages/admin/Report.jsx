import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api/client';

export default function Report() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/report')
      .then(({ data }) => setReport(data))
      .catch((err) => setError(errMsg(err)));
  }, []);

  return (
    <div className="container">
      {error && <div className="alert error">{error}</div>}
      {report && (
        <>
          <div className="card">
            <h2>Appointments by status</h2>
            <table>
              <thead>
                <tr><th>Status</th><th>Count</th></tr>
              </thead>
              <tbody>
                {Object.entries(report.appointments).map(([status, count]) => (
                  <tr key={status}>
                    <td><span className={`badge ${status}`}>{status}</span></td>
                    <td>{count}</td>
                  </tr>
                ))}
                {Object.keys(report.appointments).length === 0 && (
                  <tr><td colSpan={2} className="muted">No appointments yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="card">
            <h2>Session utilisation (upcoming)</h2>
            <table>
              <thead>
                <tr><th>Doctor</th><th>Date</th><th>Time</th><th>Booked</th><th>Utilisation</th></tr>
              </thead>
              <tbody>
                {report.sessions.map((s) => (
                  <tr key={s.id}>
                    <td>{s.doctor}</td>
                    <td>{s.date}</td>
                    <td>{s.startTime}</td>
                    <td>{s.booked} of {s.capacity}</td>
                    <td>{s.utilisation}%</td>
                  </tr>
                ))}
                {report.sessions.length === 0 && (
                  <tr><td colSpan={5} className="muted">No upcoming sessions.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
