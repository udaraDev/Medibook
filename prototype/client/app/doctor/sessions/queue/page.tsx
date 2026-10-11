'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import AppShell from '@/components/app-shell'
import { useState, useEffect, useCallback, Suspense } from 'react'
import { Calendar, Clock, Users, CheckCircle2, ArrowLeft, FileText, Circle, X } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

function calcAge(dob: string) {
  if (!dob) return 0
  const b = new Date(dob)
  const t = new Date()
  let age = t.getFullYear() - b.getFullYear()
  if (t.getMonth() - b.getMonth() < 0 || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) age--
  return age
}

function SessionQueueContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('id')
  
  const [queue, setQueue] = useState<any[]>([])
  const [session, setSession] = useState<any>(null)
  const [user, setUser] = useState<{name: string, role: string} | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [prescribeTarget, setPrescribeTarget] = useState<any | null>(null)
  
  // Prescription form
  const [diagnosis, setDiagnosis] = useState('')
  const [medications, setMedications] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadQueue = useCallback(() => {
    if (!sessionId) return
    api.get(`/sessions/${sessionId}/queue`)
      .then(res => setQueue(res.data))
      .catch(err => setError(errMsg(err)))
  }, [sessionId])

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    
    if (sessionId) {
      // Fetch session details
      api.get(`/sessions/${sessionId}`)
        .then(res => setSession(res.data))
        .catch(err => setError(errMsg(err)))

      // Fetch queue
      loadQueue()
    }
  }, [sessionId, loadQueue])

  const handlePrescribe = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const medsArray = medications.split(',').map(m => m.trim()).filter(Boolean)
      await api.post(`/appointments/${prescribeTarget.id}/prescription`, {
        diagnosis,
        medications: JSON.stringify(medsArray),
        notes
      })
      setPrescribeTarget(null)
      loadQueue() // Reload to show completed status
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setSubmitting(false)
    }
  }

  const completedCount = queue.filter(p => p.status === 'completed').length
  const pendingCount   = queue.filter(p => p.status === 'booked').length

  return (
    <AppShell role="doctor" userName={user?.name || 'Loading...'} pageTitle="Session Queue" breadcrumb="My Sessions">
      
      {prescribeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl p-6 max-w-md w-full animate-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900">Complete Appointment</h3>
              <button onClick={() => setPrescribeTarget(null)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
            <p className="text-sm text-slate-500 mb-5">
              Issue prescription for <span className="font-medium text-slate-700">{prescribeTarget.patient.name}</span>
            </p>
            <form onSubmit={handlePrescribe} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Diagnosis *</label>
                <input required value={diagnosis} onChange={e => setDiagnosis(e.target.value)} className="field-input" placeholder="e.g. Viral Fever" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Medications * (comma separated)</label>
                <input required value={medications} onChange={e => setMedications(e.target.value)} className="field-input" placeholder="e.g. Paracetamol 500mg, Amoxicillin" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Notes (Optional)</label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} className="field-input min-h-[80px]" placeholder="Rest for 3 days..." />
              </div>
              <div className="pt-2 flex gap-3">
                <button type="button" onClick={() => setPrescribeTarget(null)} className="btn-ghost flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 justify-center disabled:opacity-50">
                  {submitting ? 'Saving...' : 'Mark as Done'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="p-6 max-w-4xl mx-auto">
        {/* Back */}
        <Link href="/doctor/sessions" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors mb-5">
          <ArrowLeft size={14} /> Back to Sessions
        </Link>

        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}

        {!sessionId && <div className="mb-4 p-3 bg-amber-50 text-amber-600 text-sm rounded-lg border border-amber-100">No session ID provided.</div>}

        {/* Session info card */}
        {session && (
          <div className="card p-5 mb-6 border-l-4 border-sky-500">
            <h2 className="font-semibold text-slate-900 mb-3">Session Details</h2>
            <div className="flex flex-wrap gap-5 text-sm text-slate-500">
              <span className="flex items-center gap-2"><Calendar size={14} className="text-slate-400" />{session.date}</span>
              <span className="flex items-center gap-2"><Clock size={14} className="text-slate-400" />{session.startTime} — {session.endTime}</span>
              <span className="flex items-center gap-2"><Users size={14} className="text-slate-400" />{queue.length} / {session.capacity} patients</span>
            </div>
          </div>
        )}

        {/* Progress summary */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="card p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center">
              <Circle size={15} className="text-amber-500" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">{pendingCount}</p>
              <p className="text-xs text-slate-500">Waiting</p>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center">
              <CheckCircle2 size={15} className="text-green-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">{completedCount}</p>
              <p className="text-xs text-slate-500">Completed</p>
            </div>
          </div>
        </div>

        {/* Queue list */}
        {queue.length === 0 && sessionId ? (
          <div className="card p-12 text-center">
            <Users size={36} className="mx-auto mb-3 text-slate-300" />
            <p className="text-slate-500 text-sm">No patients in queue.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {queue.map((appointment, i) => {
              const done = appointment.status === 'completed'
              const patient = appointment.patient
              return (
                <div
                  key={appointment.slotNumber}
                  className={`card card-hover flex items-center gap-4 px-4 py-3.5 animate-in delay-${Math.min(i + 1, 5) as 1 | 2 | 3 | 4 | 5} ${done ? 'opacity-60' : ''}`}
                >
                  {/* Slot number */}
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold ${done ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-sky-50 border border-sky-200 text-sky-700'}`}>
                    {appointment.slotNumber}
                  </div>

                  {/* Patient info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 text-sm">{patient.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      DOB: {patient.dateOfBirth || 'Unknown'} &middot; Age {calcAge(patient.dateOfBirth)}
                    </p>
                  </div>

                  {/* Status badge */}
                  <span className={`badge flex-shrink-0 ${done ? 'badge-green' : 'badge-blue'}`}>
                    {done ? 'Completed' : 'Waiting'}
                  </span>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Link
                      href={`/doctor/patient/records?id=${patient.id}`}
                      className="btn-ghost text-xs py-1.5 px-2.5"
                    >
                      <FileText size={12} /> Records
                    </Link>
                    {!done && (
                      <button
                        onClick={() => {
                          setDiagnosis(''); setMedications(''); setNotes('');
                          setPrescribeTarget(appointment)
                        }}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-green-50 border border-green-200 text-green-700 hover:bg-green-100 transition-colors text-xs font-medium"
                      >
                        <CheckCircle2 size={12} /> Done
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </AppShell>
  )
}

export default function SessionQueuePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-500">Loading queue...</div>}>
      <SessionQueueContent />
    </Suspense>
  )
}
