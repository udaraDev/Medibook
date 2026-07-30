'use client'

import Link from 'next/link'
import Navbar from '@/components/navbar'
import { useState, useEffect, use } from 'react'
import { Calendar, Clock, Users, CheckCircle, ArrowLeft, FileText, X } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

function calcAge(dob: string): number {
  const birth = new Date(dob)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

export default function SessionQueuePage({ params }: { params: Promise<{ sessionId: string }> }) {
  const unwrappedParams = use(params)
  const sessionId = unwrappedParams.sessionId
  const [queue, setQueue] = useState<any[]>([])
  const [session, setSession] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  
  const [prescribing, setPrescribing] = useState<any | null>(null)
  const [form, setForm] = useState({ diagnosis: '', medications: '', notes: '' })
  
  const [user, setUser] = useState<{name: string, role: string} | null>(null)

  const load = async () => {
    try {
      const [q, s] = await Promise.all([
        api.get(`/sessions/${sessionId}/queue`),
        api.get(`/sessions/${sessionId}`),
      ])
      setQueue(q.data)
      setSession(s.data)
    } catch (err) {
      setError(errMsg(err))
    }
  }

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    load()
  }, [sessionId])

  const submitPrescription = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await api.post(`/appointments/${prescribing.id}/prescription`, form)
      setPrescribing(null)
      setForm({ diagnosis: '', medications: '', notes: '' })
      load()
    } catch (err) {
      setError(errMsg(err))
    }
  }

  if (!session) return <div className="min-h-screen bg-navy flex items-center justify-center text-white">Loading...</div>

  return (
    <div className="min-h-screen bg-navy relative">
      <Navbar role={user?.role || 'doctor'} userName={user?.name || 'Loading...'} />

      {/* Prescription Modal */}
      {prescribing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-strong rounded-2xl p-6 w-full max-w-md animate-fade-in border border-white/10 shadow-2xl relative">
            <button onClick={() => setPrescribing(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-white mb-1">Prescription</h2>
            <p className="text-sm text-slate-400 mb-5">{prescribing.patient.name} (Slot #{prescribing.slotNumber})</p>
            
            <form onSubmit={submitPrescription} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 block">Diagnosis</label>
                <input required value={form.diagnosis} onChange={e => setForm({...form, diagnosis: e.target.value})} className="input-field" placeholder="e.g. Viral Fever" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 block">Medications</label>
                <textarea required value={form.medications} onChange={e => setForm({...form, medications: e.target.value})} className="input-field" rows={3} placeholder="e.g. Paracetamol 500mg, twice a day" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 block">Notes (Optional)</label>
                <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="input-field" rows={2} placeholder="Drink plenty of water" />
              </div>
              <button type="submit" className="w-full gradient-teal text-white font-medium py-2.5 rounded-xl hover:scale-[1.02] transition-transform text-sm teal-glow-sm mt-2">
                Issue Prescription & Mark Complete
              </button>
            </form>
          </div>
        </div>
      )}

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back */}
        <Link href="/doctor/sessions" className="inline-flex items-center gap-2 text-slate-400 hover:text-teal transition-colors text-sm mb-6 animate-fade-in">
          <ArrowLeft size={14} />
          Back to My Sessions
        </Link>

        {/* Session Header Card */}
        <div className="glass rounded-2xl p-6 border border-teal/15 mb-8 animate-fade-in teal-glow-sm">
          <h1 className="text-xl font-bold text-white mb-3">Session Queue</h1>
          <div className="flex flex-wrap gap-5">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Calendar size={14} className="text-teal" />
              <span>{session.date}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Clock size={14} className="text-teal" />
              <span>{session.startTime} — {session.endTime}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Users size={14} className="text-teal" />
              <span>{queue.length} / {session.capacity} patients booked</span>
            </div>
          </div>
        </div>
        
        {error && (
          <div className="p-3 mb-6 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm animate-fade-in">
            {error}
          </div>
        )}
          </div>
        </div>

        {/* Queue */}
        {queue.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <Users size={48} className="mx-auto mb-3 opacity-30" />
            <p>No patients in queue.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {queue.map((appt, i) => (
              <div
                key={appt.id}
                className={`glass rounded-2xl p-5 border border-white/8 flex items-center gap-4 flex-wrap animate-fade-in-up stagger-${Math.min(i + 1, 5)} ${appt.status === 'completed' ? 'opacity-70' : ''}`}
              >
                {/* Slot Badge */}
                <div className="w-12 h-12 rounded-xl gradient-teal flex items-center justify-center flex-shrink-0 teal-glow-sm">
                  <span className="text-white font-bold text-lg">{appt.slotNumber}</span>
                </div>

                {/* Patient Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white">{appt.patient.name}</h3>
                  <p className="text-sm text-slate-400">DOB: {appt.patient.dob} &middot; Age {calcAge(appt.patient.dob)}</p>
                </div>

                {/* Status */}
                <span className={`px-3 py-1 rounded-full border text-xs font-semibold capitalize flex-shrink-0 ${
                  appt.status === 'completed'
                    ? 'bg-green-500/15 text-green-400 border-green-500/20'
                    : 'bg-teal/15 text-teal border-teal/20'
                }`}>
                  {appt.status}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    href={`/doctor/patients/${appt.patient.id}`}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 text-slate-400 hover:text-teal hover:border-teal/30 transition-colors text-xs font-medium"
                  >
                    <FileText size={13} />
                    View Records
                  </Link>
                  {appt.status === 'booked' && (
                    <button
                      onClick={() => setPrescribing(appt)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-green-500/15 border border-green-500/20 text-green-400 hover:bg-green-500/25 transition-colors text-xs font-medium"
                    >
                      <CheckCircle size={13} />
                      Prescribe
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary */}
        <div className="mt-6 glass rounded-xl px-5 py-3 border border-white/8 flex items-center gap-6 animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal" />
            <span className="text-sm text-slate-400">Booked: <strong className="text-white">{queue.filter(p => p.status === 'booked').length}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-sm text-slate-400">Completed: <strong className="text-white">{queue.filter(p => p.status === 'completed').length}</strong></span>
          </div>
        </div>
      </main>
    </div>
  )
}
