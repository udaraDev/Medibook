'use client'

import Navbar from '@/components/navbar'
import { useState, useEffect } from 'react'
import { CalendarPlus, Calendar, Clock, Users, AlertTriangle, CheckCircle } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

const SPECIALTIES = ['Cardiology', 'General Practice', 'Neurology', 'Orthopedics', 'Dermatology', 'Pediatrics']

export default function AdminSessionsPage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [form, setForm] = useState({ doctorId: '', date: '', startTime: '', endTime: '', capacity: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [cancelId, setCancelId] = useState<string | null>(null)

  const load = async () => {
    try {
      const [s, d] = await Promise.all([api.get('/admin/sessions'), api.get('/doctors')])
      setSessions(s.data)
      setDoctors(d.data)
      if (d.data.length && !form.doctorId) setForm(f => ({ ...f, doctorId: d.data[0].id }))
    } catch (err) {
      setErrorMsg(errMsg(err))
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (errors[e.target.name]) setErrors(prev => { const n = { ...prev }; delete n[e.target.name]; return n })
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.doctorId) e.doctorId = 'Please select a doctor.'
    if (!form.date) e.date = 'Date is required.'
    if (!form.startTime) e.startTime = 'Start time is required.'
    if (!form.endTime) e.endTime = 'End time is required.'
    if (!form.capacity || Number(form.capacity) < 1) e.capacity = 'Capacity must be at least 1.'
    return e
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setErrorMsg(null)
    try {
      await api.post('/admin/sessions', {
        doctorId: Number(form.doctorId),
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        capacity: Number(form.capacity)
      })
      setForm(f => ({ ...f, date: '', startTime: '', endTime: '', capacity: '' }))
      setSuccessMsg('Session created.')
      setTimeout(() => setSuccessMsg(null), 3000)
      load()
    } catch (err) {
      setErrorMsg(errMsg(err))
    }
  }

  const handleCancelSession = async (id: string) => {
    setErrorMsg(null)
    try {
      const { data } = await api.patch(`/admin/sessions/${id}/cancel`)
      setSuccessMsg(`Session cancelled. ${data.cancelledBookings} booking(s) cancelled.`)
      setTimeout(() => setSuccessMsg(null), 4000)
      setCancelId(null)
      load()
    } catch (err) {
      setErrorMsg(errMsg(err))
      setCancelId(null)
    }
  }

  return (
    <div className="min-h-screen bg-navy">
      <Navbar role="admin" userName="Admin" />

      {successMsg && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-teal/90 text-white text-sm font-medium shadow-lg animate-fade-in">
          <CheckCircle size={16} />
          {successMsg}
        </div>
      )}
      
      {errorMsg && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/90 text-white text-sm font-medium shadow-lg animate-fade-in">
          <AlertTriangle size={16} />
          {errorMsg}
        </div>
      )}

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 animate-fade-in">
          <div className="w-10 h-10 rounded-xl gradient-teal flex items-center justify-center">
            <CalendarPlus size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Manage Sessions</h1>
            <p className="text-slate-400 text-sm">Create and manage clinic sessions</p>
          </div>
        </div>

        {/* Create Session Form */}
        <div className="glass rounded-2xl p-6 border border-white/8 mb-8 animate-fade-in">
          <h2 className="text-lg font-semibold text-white mb-5">Create New Session</h2>
          <form onSubmit={handleCreate} noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              <div className="sm:col-span-2 lg:col-span-1 space-y-1.5">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Doctor</label>
                <select
                  name="doctorId"
                  value={form.doctorId}
                  onChange={handleChange}
                  className={`input-field ${errors.doctorId ? 'border-red-500/60' : ''}`}
                >
                  <option value="">Select a doctor...</option>
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>
                  ))}
                </select>
                {errors.doctorId && <p className="text-xs text-red-400">{errors.doctorId}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Date</label>
                <input type="date" name="date" value={form.date} onChange={handleChange}
                  className={`input-field ${errors.date ? 'border-red-500/60' : ''}`} />
                {errors.date && <p className="text-xs text-red-400">{errors.date}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Start Time</label>
                <input type="time" name="startTime" value={form.startTime} onChange={handleChange}
                  className={`input-field ${errors.startTime ? 'border-red-500/60' : ''}`} />
                {errors.startTime && <p className="text-xs text-red-400">{errors.startTime}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">End Time</label>
                <input type="time" name="endTime" value={form.endTime} onChange={handleChange}
                  className={`input-field ${errors.endTime ? 'border-red-500/60' : ''}`} />
                {errors.endTime && <p className="text-xs text-red-400">{errors.endTime}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Capacity</label>
                <input type="number" name="capacity" value={form.capacity} onChange={handleChange}
                  placeholder="e.g. 12" min={1}
                  className={`input-field ${errors.capacity ? 'border-red-500/60' : ''}`} />
                {errors.capacity && <p className="text-xs text-red-400">{errors.capacity}</p>}
              </div>
            </div>

            <button type="submit" className="gradient-teal text-white font-semibold px-6 py-2.5 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-transform teal-glow-sm text-sm">
              Create Session
            </button>
          </form>
        </div>

        {/* Sessions List */}
        <h2 className="text-lg font-semibold text-white mb-4 animate-fade-in">All Sessions</h2>
        <div className="space-y-4">
          {sessions.map((session, i) => {
            const booked = session.capacity - session.availableSlots
            const utilPct = Math.round((booked / session.capacity) * 100)
            return (
              <div key={session.id} className={`glass rounded-2xl p-5 border border-white/8 card-hover animate-fade-in-up stagger-${Math.min(i + 1, 5)}`}>
                <div className="flex items-start justify-between flex-wrap gap-4 mb-4">
                  <div>
                    <h3 className="font-semibold text-white">{session.doctor?.name}</h3>
                    <p className="text-teal text-sm">{session.doctor?.specialty}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full border text-xs font-semibold capitalize ${
                    session.status === 'open' ? 'bg-teal/15 text-teal border-teal/20' : 'bg-slate-500/15 text-slate-400 border-slate-500/20'
                  }`}>
                    {session.status}
                  </span>
                </div>

                <div className="flex flex-wrap gap-4 mb-4">
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Calendar size={13} className="text-slate-500" /> {session.date}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Clock size={13} className="text-slate-500" /> {session.startTime} — {session.endTime}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Users size={13} className="text-slate-500" /> {session.capacity - session.availableSlots} / {session.capacity} booked
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex-1 min-w-32">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-500">Utilisation</span>
                      <span className={utilPct > 80 ? 'text-green-400' : utilPct > 50 ? 'text-yellow-400' : 'text-red-400'}>{utilPct}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${utilPct}%`, background: utilPct > 80 ? '#22c55e' : utilPct > 50 ? '#f59e0b' : '#ef4444' }}
                      />
                    </div>
                  </div>

                  {session.status === 'open' && (
                    cancelId === session.id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">Confirm cancel?</span>
                        <button onClick={() => handleCancelSession(session.id)} className="px-3 py-1.5 rounded-lg bg-red-500/80 text-white text-xs font-medium hover:bg-red-500 transition-colors">Yes</button>
                        <button onClick={() => setCancelId(null)} className="px-3 py-1.5 rounded-lg border border-white/10 text-slate-400 text-xs hover:bg-white/5 transition-colors">No</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setCancelId(session.id)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors text-xs font-medium"
                      >
                        <AlertTriangle size={12} /> Cancel Session
                      </button>
                    )
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
