import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api/client';

export default function MyRecords() {
  const [records, setRecords] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/records/mine')
      .then(({ data }) => setRecords(data))
      .catch((err) => setError(errMsg(err)));
  }, []);

  return (
    <div className="container">
      <div className="card">
        <h2>My medical records</h2>
        {error && <div className="alert error">{error}</div>}
        {records && records.visits.filter((v) => v.Prescription).length === 0 && (
          <p className="muted">No prescriptions on file yet.</p>
        )}
        {records &&
          records.visits
            .filter((v) => v.Prescription)
            .map((v) => (
              <div className="card" key={v.id} style={{ background: '#f9fbfe' }}>
                <h3>
                  {v.session?.date} — {v.session?.doctor?.name}{' '}
                  <span className="muted">({v.session?.doctor?.specialty})</span>
                </h3>
                <p><strong>Diagnosis:</strong> {v.Prescription.diagnosis}</p>
                <p><strong>Medications:</strong> {v.Prescription.medications}</p>
                {v.Prescription.notes && <p><strong>Notes:</strong> {v.Prescription.notes}</p>}
                <p className="muted">Issued {new Date(v.Prescription.issuedAt).toLocaleString()}</p>
              </div>
            ))}
      </div>
    </div>
  );
}
