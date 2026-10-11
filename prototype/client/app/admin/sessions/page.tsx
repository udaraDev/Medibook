'use client'

import AppShell from '@/components/app-shell'
import { useState, useEffect } from 'react'
import { Calendar, Clock, Users, CheckCircle2, X, Plus, TrendingUp } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

export default function AdminSessionsPage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [user, setUser] = useState<{name: string, role: string} | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ doctorId: '', date: '', startTime: '', endTime: '', capacity: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [toast, setToast] = useState<string | null>(null)
  const [cancelId, setCancelId] = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [sessRes, docsRes] = await Promise.all([
        api.get('/admin/sessions'),
        api.get('/doctors')
      ])
      setSessions(sessRes.data)
      setDoctors(docsRes.data)
    } catch (err) {
      setError(errMsg(err))
    }
  }

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }))
    if (errors[e.target.name]) setErrors(p => { const n = { ...p }; delete n[e.target.name]; return n })
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.doctorId)                         e.doctorId  = 'Select a doctor.'
    if (!form.date)                             e.date      = 'Date is required.'
    if (!form.startTime)                        e.startTime = 'Start time required.'
    if (!form.endTime)                          e.endTime   = 'End time required.'
    if (form.startTime && form.endTime && form.endTime <= form.startTime) e.endTime = 'End time must be after start time.'
    if (!form.capacity || Number(form.capacity) < 1) e.capacity = 'Capacity must be ≥ 1.'
    return e
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    
    try {
      const details = {
        doctorId: Number(form.doctorId),
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        capacity: Number(form.capacity)
      }
      if (editId) await api.patch(`/admin/sessions/${editId}`, details)
      else await api.post('/admin/sessions', details)
      
      const doc = doctors.find(d => d.id === Number(form.doctorId))
      setToast(`Session ${editId ? 'updated' : 'created'} for ${doc?.name || 'Doctor'}`)
      setTimeout(() => setToast(null), 3000)
      
      setForm({ doctorId: '', date: '', startTime: '', endTime: '', capacity: '' })
      setEditId(null)
      setShowForm(false)
      loadData()
    } catch (err) {
      setError(errMsg(err))
    }
  }

  const startEdit = (session: any) => {
    setForm({ doctorId: String(session.doctorId), date: session.date, startTime: session.startTime, endTime: session.endTime, capacity: String(session.capacity) })
    setEditId(session.id)
    setErrors({})
    setShowForm(true)
  }

  const doCancel = async (id: number) => {
    try {
      await api.patch(`/admin/sessions/${id}/cancel`)
      setSessions(p => p.map(s => s.id === id ? { ...s, status: 'cancelled' } : s))
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setCancelId(null)
    }
  }

  return (
    <AppShell role="admin" userName={user?.name || 'Loading...'} pageTitle="Manage Sessions">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg bg-slate-900 text-white text-sm font-medium shadow-lg animate-in">
          <CheckCircle2 size={14} className="text-green-400" /> {toast}
        </div>
      )}

      <div className="p-6 max-w-6xl mx-auto">
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="page-title">Manage Sessions</h1>
            <p className="text-sm text-slate-500 mt-0.5">{sessions.filter(s => s.status === 'open').length} open sessions</p>
          </div>
          <button onClick={() => { setEditId(null); setForm({ doctorId: '', date: '', startTime: '', endTime: '', capacity: '' }); setShowForm(true) }} className="btn-primary">
            <Plus size={14} /> New Session
          </button>
        </div>

        {/* Create form */}
        {showForm && (
          <div className="card p-6 mb-6 animate-in border-t-4 border-sky-500">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-slate-800">{editId ? 'Edit Session' : 'Create New Session'}</h2>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
            </div>
            <form onSubmit={handleSave} noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
                {/* Doctor */}
                <div className="sm:col-span-2 lg:col-span-1">
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Doctor</label>
                  <select name="doctorId" value={form.doctorId} onChange={change} disabled={editId !== null} className={`field-input ${errors.doctorId ? 'error' : ''}`}>
                    <option value="">Select a doctor...</option>
                    {doctors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}
                  </select>
                  {errors.doctorId && <p className="text-xs text-red-500 mt-1">{errors.doctorId}</p>}
                </div>
                {/* Date */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Date</label>
                  <input type="date" name="date" value={form.date} onChange={change} className={`field-input ${errors.date ? 'error' : ''}`} />
                  {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}
                </div>
                {/* Start time */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Start Time</label>
                  <input type="time" name="startTime" value={form.startTime} onChange={change} className={`field-input ${errors.startTime ? 'error' : ''}`} />
                  {errors.startTime && <p className="text-xs text-red-500 mt-1">{errors.startTime}</p>}
                </div>
                {/* End time */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">End Time</label>
                  <input type="time" name="endTime" value={form.endTime} onChange={change} className={`field-input ${errors.endTime ? 'error' : ''}`} />
                  {errors.endTime && <p className="text-xs text-red-500 mt-1">{errors.endTime}</p>}
                </div>
                {/* Capacity */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Capacity</label>
                  <input type="number" name="capacity" value={form.capacity} onChange={change} placeholder="e.g. 12" min={1} className={`field-input ${errors.capacity ? 'error' : ''}`} />
                  {errors.capacity && <p className="text-xs text-red-500 mt-1">{errors.capacity}</p>}
                </div>
              </div>
              <button type="submit" className="btn-primary">{editId ? 'Save Changes' : 'Create Session'}</button>
            </form>
          </div>
        )}

        {/* Sessions table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  {['Doctor', 'Specialty', 'Date', 'Time', 'Capacity', 'Status', 'Fill rate', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessions.map((s, i) => {
                  const bookedCount = s.capacity - s.availableSlots
                  const pct = Math.round((bookedCount / s.capacity) * 100)
                  const barColor = pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-amber-400' : 'bg-sky-500'
                  return (
                    <tr key={s.id} className={`hover:bg-slate-50/70 transition-colors animate-in delay-${Math.min(i + 1, 5) as 1 | 2 | 3 | 4 | 5}`}>
                      <td className="px-4 py-3.5 font-medium text-slate-900 whitespace-nowrap">{s.doctor?.name || 'Unknown'}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap"><span className="text-xs text-sky-600 font-medium">{s.doctor?.specialty || 'Unknown'}</span></td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        <span className="flex items-center gap-1.5"><Calendar size={12} className="text-slate-400" />{s.date}</span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        <span className="flex items-center gap-1.5"><Clock size={12} className="text-slate-400" />{s.startTime}–{s.endTime}</span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        <span className="flex items-center gap-1.5"><Users size={12} className="text-slate-400" />{bookedCount}/{s.capacity}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`badge ${s.status === 'open' ? 'badge-blue' : 'badge-slate'}`}>
                          {s.status === 'open' ? 'Open' : 'Cancelled'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 min-w-[120px]">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs font-medium text-slate-500 w-8 text-right flex items-center gap-0.5">
                            <TrendingUp size={10} />{pct}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {s.status === 'open' && (
                          <div className="flex items-center gap-2">
                          <button onClick={() => startEdit(s)} className="btn-ghost text-xs py-1.5 px-2.5">Edit</button>
                          {cancelId === s.id ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-slate-500">Confirm?</span>
                              <button onClick={() => doCancel(s.id)} className="text-xs font-medium text-red-600 hover:underline">Yes</button>
                              <button onClick={() => setCancelId(null)} className="text-xs text-slate-400 hover:underline">No</button>
                            </div>
                          ) : (
                            <button onClick={() => setCancelId(s.id)} className="btn-danger text-xs py-1.5 px-2.5 whitespace-nowrap">
                              Cancel
                            </button>
                          )
                          }
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
