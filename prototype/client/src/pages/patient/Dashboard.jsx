import { useEffect, useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import api, { errMsg } from '../../api/client';

export default function PatientDashboard() {
  const { user } = useAuth();

  // Digital Clock & Date State
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  // Dashboard Data States
  const [specialty, setSpecialty] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [selected, setSelected] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [myAppointments, setMyAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  // Status Alerts
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // UX Booking Modal State
  const [modal, setModal] = useState(null);

  // Live Digital Clock Effect
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
      setDateStr(
        now.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch Doctors & Patient Bookings
  const loadDoctors = async (specFilter = specialty) => {
    try {
      const { data } = await api.get('/doctors', { params: specFilter ? { specialty: specFilter } : {} });
      setDoctors(data);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const loadMyAppointments = async () => {
    setLoadingAppointments(true);
    try {
      const { data } = await api.get('/appointments/mine');
      setMyAppointments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAppointments(false);
    }
  };

  useEffect(() => {
    loadDoctors();
    loadMyAppointments();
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

  const cancelAppointment = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/appointments/${id}`);
      setSuccess('Appointment cancelled successfully.');
      loadMyAppointments();
      if (selected) openDoctor(selected);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  // Initiate UX Flow: Availability Checking -> Payment -> Booking
  const startBookingFlow = (session) => {
    setModal({
      session,
      doctor: selected,
      step: 'checking', // 'checking' | 'payment' | 'submitting' | 'success' | 'error'
      progress: 0,
      statusText: 'Connecting to clinic reservation server...',
      paymentMethod: 'card',
      cardNumber: '4532 •••• •••• 8892',
      cardExpiry: '12/28',
      cardCvc: '482',
      result: null,
      modalError: '',
    });
  };

  // Dummy Availability Progress Timer
  useEffect(() => {
    if (!modal || modal.step !== 'checking') return;

    const interval = setInterval(() => {
      setModal((prev) => {
        if (!prev || prev.step !== 'checking') return prev;
        const nextProgress = prev.progress + 5;
        let nextStatus = prev.statusText;

        if (nextProgress >= 30 && nextProgress < 70) {
          nextStatus = 'Checking doctor session locks & quota...';
        } else if (nextProgress >= 70 && nextProgress < 100) {
          nextStatus = 'Verifying real-time slot availability...';
        } else if (nextProgress >= 100) {
          clearInterval(interval);
          return {
            ...prev,
            progress: 100,
            statusText: 'Slot verified! Routing to payment gateway...',
            step: 'payment',
          };
        }

        return { ...prev, progress: nextProgress, statusText: nextStatus };
      });
    }, 75);

    return () => clearInterval(interval);
  }, [modal?.step]);

  // Execute Final Booking API Call
  const handlePaymentAndConfirm = async () => {
    if (!modal) return;
    setModal((prev) => ({ ...prev, step: 'submitting', modalError: '' }));

    try {
      const { data } = await api.post('/appointments', { sessionId: modal.session.id });
      setModal((prev) => ({
        ...prev,
        step: 'success',
        result: data,
      }));
      setSuccess(`Booked! Appointment No. ${data.slotNumber} confirmed for ${modal.session.date} at ${modal.session.startTime}.`);
      loadMyAppointments(); // Refresh bookings widget
      openDoctor(selected); // Refresh session availability
    } catch (err) {
      setModal((prev) => ({
        ...prev,
        step: 'error',
        modalError: errMsg(err),
      }));
    }
  };

  const closeModal = () => setModal(null);

  // Circle progress calculation (Radius 50 -> Circumference = ~314.15)
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = modal ? circumference - (modal.progress / 100) * circumference : circumference;

  const consultationFee = selected?.consultationFee ? Number(selected.consultationFee) : 2500;
  const serviceFee = 500;
  const totalAmount = consultationFee + serviceFee;

  // Calculate statistics
  const activeBookingsCount = myAppointments.filter((a) => a.status === 'booked').length;
  const totalBookingsCount = myAppointments.length;

  return (
    <div className="container">
      {/* HERO WELCOME BANNER WITH DIGITAL CLOCK WIDGET */}
      <div className="dashboard-hero">
        <div className="hero-greeting">
          <h1>Welcome back, {user?.name || 'Patient'} 👋</h1>
          <p>
            <span className="live-indicator"></span>
            MediBook e-Channeling • Online Booking Portal Active
          </p>
        </div>

        <div className="clock-widget">
          <div className="clock-time">{timeStr || '12:00:00 AM'}</div>
          <div className="clock-date">{dateStr || 'Loading date...'}</div>
        </div>
      </div>

      {/* STATISTICAL WIDGETS GRID */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon blue">📅</div>
          <div className="stat-info">
            <div className="number">{activeBookingsCount}</div>
            <div className="label">Active Appointments</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">🩺</div>
          <div className="stat-info">
            <div className="number">{doctors.length}</div>
            <div className="label">Available Specialists</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">📋</div>
          <div className="stat-info">
            <div className="number">{totalBookingsCount}</div>
            <div className="label">Total Consultations</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">⚡</div>
          <div className="stat-info">
            <div className="number" style={{ fontSize: '1rem', color: 'var(--green)' }}>Operational</div>
            <div className="label">Channeling Server</div>
          </div>
        </div>
      </div>

      {/* QUICK SHORTCUT ACTIONS BAR */}
      <div className="quick-actions">
        <button
          className={`quick-action-btn ${specialty === '' ? 'active' : ''}`}
          onClick={() => {
            setSpecialty('');
            loadDoctors('');
          }}
        >
          🏥 All Specialties
        </button>
        <button
          className={`quick-action-btn ${specialty === 'Cardiology' ? 'active' : ''}`}
          onClick={() => {
            setSpecialty('Cardiology');
            loadDoctors('Cardiology');
          }}
        >
          ❤️ Cardiology
        </button>
        <button
          className={`quick-action-btn ${specialty === 'Dermatology' ? 'active' : ''}`}
          onClick={() => {
            setSpecialty('Dermatology');
            loadDoctors('Dermatology');
          }}
        >
          🩺 Dermatology
        </button>
        <button
          className={`quick-action-btn ${specialty === 'Pediatrics' ? 'active' : ''}`}
          onClick={() => {
            setSpecialty('Pediatrics');
            loadDoctors('Pediatrics');
          }}
        >
          👶 Pediatrics
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      {/* PREVIOUS & UPCOMING BOOKINGS WIDGET */}
      <div className="card">
        <div className="section-header">
          <h2>My Appointments & Bookings</h2>
          <span className="badge booked">{myAppointments.length} Recorded</span>
        </div>

        {loadingAppointments ? (
          <p className="muted">Loading your appointments...</p>
        ) : myAppointments.length === 0 ? (
          <p className="muted">You have no appointment bookings yet. Search for a doctor below to book your first slot.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialty</th>
                <th>Date & Time</th>
                <th>Slot</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {myAppointments.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.session?.doctor?.name || 'Doctor'}</strong>
                  </td>
                  <td>{a.session?.doctor?.specialty || 'General'}</td>
                  <td>
                    {a.session?.date} ({a.session?.startTime})
                  </td>
                  <td>
                    {a.slotNumber ? <strong>#{a.slotNumber}</strong> : <span className="muted">—</span>}
                  </td>
                  <td>
                    <span className={`badge ${a.status}`}>{a.status}</span>
                  </td>
                  <td>
                    {a.status === 'booked' ? (
                      <button className="btn danger small" onClick={() => cancelAppointment(a.id)}>
                        Cancel
                      </button>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* FIND A DOCTOR & SESSIONS SEARCH WIDGET */}
      <div className="card">
        <h2>Find & Book Specialist Doctors</h2>
        <form
          className="stack"
          style={{ flexDirection: 'row', maxWidth: 'none', alignItems: 'flex-end', marginBottom: '1rem' }}
          onSubmit={(e) => {
            e.preventDefault();
            loadDoctors();
          }}
        >
          <div style={{ flex: 1 }}>
            <label>Search Specialty or Doctor Name</label>
            <input
              placeholder="e.g. Cardiology, Dr. Silva..."
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
            />
          </div>
          <button className="btn" type="submit">Search</button>
        </form>

        <div className="grid">
          {doctors.map((d) => (
            <div className="card" key={d.id} style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.6rem' }}>
                <div className="doctor-avatar">
                  {d.name.replace('Dr. ', '').charAt(0)}
                </div>
                <div>
                  <h3 style={{ margin: 0 }}>{d.name}</h3>
                  <span className="badge booked" style={{ fontSize: '0.7rem' }}>{d.specialty || 'General Practitioner'}</span>
                </div>
              </div>
              {d.consultationFee && (
                <p className="muted" style={{ fontSize: '0.85rem' }}>
                  Consultation Fee: <strong>Rs. {Number(d.consultationFee).toFixed(2)}</strong>
                </p>
              )}
              <p style={{ marginTop: '0.8rem' }}>
                <button className="btn secondary" style={{ width: '100%' }} onClick={() => openDoctor(d)}>
                  View Upcoming Sessions
                </button>
              </p>
            </div>
          ))}
          {doctors.length === 0 && <p className="muted">No doctors found matching your search.</p>}
        </div>
      </div>

      {/* UPCOMING SESSIONS LIST WIDGET */}
      {selected && (
        <div className="card">
          <div className="section-header">
            <h2>Available Sessions — {selected.name}</h2>
            <button className="btn secondary small" onClick={() => setSelected(null)}>Close</button>
          </div>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Time Window</th>
                <th>Available Capacity</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.date}</strong>
                  </td>
                  <td>{s.startTime} – {s.endTime}</td>
                  <td>
                    <span className={s.availableSlots > 0 ? 'badge completed' : 'badge cancelled'}>
                      {s.availableSlots} of {s.capacity} slots left
                    </span>
                  </td>
                  <td>
                    <button className="btn small" disabled={s.availableSlots === 0} onClick={() => startBookingFlow(s)}>
                      {s.availableSlots === 0 ? 'Full' : 'Book Now'}
                    </button>
                  </td>
                </tr>
              ))}
              {sessions.length === 0 && (
                <tr>
                  <td colSpan={4} className="muted">No open sessions scheduled for this doctor.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ENHANCED BOOKING UX MODAL (Availability Progress -> Payment -> Receipt) */}
      {modal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>
                {modal.step === 'checking' && 'Checking Real-Time Availability'}
                {modal.step === 'payment' && 'Confirm & Pay Consultation'}
                {modal.step === 'submitting' && 'Processing Transaction'}
                {modal.step === 'success' && 'Booking Confirmed!'}
                {modal.step === 'error' && 'Booking Failed'}
              </h3>
              {modal.step !== 'checking' && modal.step !== 'submitting' && (
                <button className="modal-close" onClick={closeModal}>&times;</button>
              )}
            </div>

            <div className="modal-body">
              {/* STEP 1: DUMMY CIRCULAR AVAILABILITY CHECKER */}
              {modal.step === 'checking' && (
                <div className="checker-container">
                  <div className="circle-progress-wrapper">
                    <svg className="circle-progress-svg" viewBox="0 0 120 120">
                      <circle className="circle-bg" cx="60" cy="60" r={radius} />
                      <circle
                        className="circle-fill"
                        cx="60"
                        cy="60"
                        r={radius}
                        style={{
                          strokeDasharray: circumference,
                          strokeDashoffset: progressOffset,
                        }}
                      />
                    </svg>
                    <div className="circle-text">{modal.progress}%</div>
                  </div>
                  <div className="checker-status">{modal.statusText}</div>
                  <div className="checker-subtext">
                    Verifying slot for {selected?.name} on {modal.session.date} ({modal.session.startTime})
                  </div>
                </div>
              )}

              {/* STEP 2: PAYMENT & CONFIRMATION */}
              {modal.step === 'payment' && (
                <div>
                  <div className="order-summary">
                    <div className="summary-row">
                      <span>Doctor:</span>
                      <strong>{selected?.name}</strong>
                    </div>
                    <div className="summary-row">
                      <span>Date & Time:</span>
                      <span>{modal.session.date} ({modal.session.startTime})</span>
                    </div>
                    <div className="summary-row">
                      <span>Consultation Fee:</span>
                      <span>Rs. {consultationFee.toFixed(2)}</span>
                    </div>
                    <div className="summary-row">
                      <span>Hospital Service Fee:</span>
                      <span>Rs. {serviceFee.toFixed(2)}</span>
                    </div>
                    <div className="summary-row total">
                      <span>Total Amount:</span>
                      <span>Rs. {totalAmount.toFixed(2)}</span>
                    </div>
                  </div>

                  <label>Select Payment Method</label>
                  <div className="payment-methods">
                    <button
                      type="button"
                      className={`payment-btn ${modal.paymentMethod === 'card' ? 'active' : ''}`}
                      onClick={() => setModal((prev) => ({ ...prev, paymentMethod: 'card' }))}
                    >
                      💳 Credit / Debit Card
                    </button>
                    <button
                      type="button"
                      className={`payment-btn ${modal.paymentMethod === 'e-wallet' ? 'active' : ''}`}
                      onClick={() => setModal((prev) => ({ ...prev, paymentMethod: 'e-wallet' }))}
                    >
                      📱 E-Wallet / PayHere
                    </button>
                  </div>

                  {modal.paymentMethod === 'card' && (
                    <div className="stack" style={{ gap: '0.6rem' }}>
                      <div>
                        <label>Card Number</label>
                        <input
                          type="text"
                          value={modal.cardNumber}
                          onChange={(e) => setModal((prev) => ({ ...prev, cardNumber: e.target.value }))}
                        />
                      </div>
                      <div className="input-row">
                        <div style={{ flex: 1 }}>
                          <label>Expiry Date</label>
                          <input
                            type="text"
                            value={modal.cardExpiry}
                            onChange={(e) => setModal((prev) => ({ ...prev, cardExpiry: e.target.value }))}
                          />
                        </div>
                        <div style={{ width: '100px' }}>
                          <label>CVC</label>
                          <input
                            type="text"
                            value={modal.cardCvc}
                            onChange={(e) => setModal((prev) => ({ ...prev, cardCvc: e.target.value }))}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    className="btn"
                    style={{ width: '100%', marginTop: '1.2rem', padding: '0.65rem' }}
                    onClick={handlePaymentAndConfirm}
                  >
                    Pay Rs. {totalAmount.toFixed(2)} & Confirm Appointment
                  </button>
                </div>
              )}

              {/* STEP 3: SUBMITTING SPINNER */}
              {modal.step === 'submitting' && (
                <div className="checker-container">
                  <div className="circle-progress-wrapper">
                    <svg className="circle-progress-svg" viewBox="0 0 120 120">
                      <circle className="circle-bg" cx="60" cy="60" r={radius} />
                      <circle
                        className="circle-fill"
                        cx="60"
                        cy="60"
                        r={radius}
                        style={{
                          strokeDasharray: circumference,
                          strokeDashoffset: 0,
                        }}
                      />
                    </svg>
                  </div>
                  <div className="checker-status">Processing Payment & Securing Lock...</div>
                  <div className="checker-subtext">Executing ACID transaction in database...</div>
                </div>
              )}

              {/* STEP 4: SUCCESS RECEIPT */}
              {modal.step === 'success' && modal.result && (
                <div className="receipt-box">
                  <div className="receipt-icon">✓</div>
                  <h2 style={{ fontSize: '1.3rem', marginBottom: '0.3rem' }}>Appointment Confirmed!</h2>
                  <p className="muted">Your slot has been reserved successfully.</p>
                  <div className="slot-badge-big">
                    Appointment No: #{modal.result.slotNumber}
                  </div>
                  <div className="order-summary" style={{ textAlign: 'left', marginTop: '1rem' }}>
                    <div className="summary-row">
                      <span>Doctor:</span>
                      <strong>{selected?.name}</strong>
                    </div>
                    <div className="summary-row">
                      <span>Date & Time:</span>
                      <span>{modal.session.date} ({modal.session.startTime})</span>
                    </div>
                    <div className="summary-row">
                      <span>Status:</span>
                      <span className="badge booked">Booked</span>
                    </div>
                  </div>
                  <p className="muted" style={{ fontSize: '0.8rem', margin: '0.8rem 0' }}>
                    📧 A confirmation email has been dispatched asynchronously to your registered email address.
                  </p>
                  <button className="btn" style={{ width: '100%' }} onClick={closeModal}>
                    Done & View Dashboard
                  </button>
                </div>
              )}

              {/* STEP 5: ERROR STATE */}
              {modal.step === 'error' && (
                <div className="receipt-box">
                  <div className="receipt-icon" style={{ background: '#fdecea', color: 'var(--danger)' }}>✕</div>
                  <h3 style={{ color: 'var(--danger)', marginBottom: '0.5rem' }}>Unable to Book</h3>
                  <div className="alert error" style={{ textAlign: 'left' }}>
                    {modal.modalError}
                  </div>
                  <button className="btn secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={closeModal}>
                    Close & Try Another Session
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
