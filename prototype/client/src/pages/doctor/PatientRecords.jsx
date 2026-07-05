import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { errMsg } from '../../api/client';

export default function PatientRecords() {
  const { id } = useParams();
  const [records, setRecords] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/records/patients/${id}`)
      .then(({ data }) => setRecords(data))
      .catch((err) => setError(errMsg(err)));
  }, [id]);

  return (
    <div className="container">
      <div className="card">
        <h2>
          Medical history{records && <> — {records.patient.name}</>}
          {records?.patient.dateOfBirth && (
            <span className="muted"> (DOB {records.patient.dateOfBirth})</span>
          )}
        </h2>
        <p className="muted">This access is recorded in the audit log.</p>
        {error && <div className="alert error">{error}</div>}
        {records && records.visits.length === 0 && <p className="muted">No visit history.</p>}
        {records &&
          records.visits.map((v) => (
            <div className="card" key={v.id} style={{ background: '#f9fbfe' }}>
              <h3>
                {v.session?.date} — {v.session?.doctor?.name}{' '}
                <span className={`badge ${v.status}`}>{v.status}</span>
              </h3>
              {v.Prescription ? (
                <>
                  <p><strong>Diagnosis:</strong> {v.Prescription.diagnosis}</p>
                  <p><strong>Medications:</strong> {v.Prescription.medications}</p>
                  {v.Prescription.notes && <p><strong>Notes:</strong> {v.Prescription.notes}</p>}
                </>
              ) : (
                <p className="muted">No prescription recorded for this visit.</p>
              )}
            </div>
          ))}
        <Link to="/doctor" className="muted">← Back to my sessions</Link>
      </div>
    </div>
  );
}
