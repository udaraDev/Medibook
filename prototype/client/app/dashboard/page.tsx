'use client'

import { useState, useEffect } from 'react'
import AppShell from '@/components/app-shell'
import { Search, DollarSign, Clock, CheckCircle2, Users, CalendarCheck, Star } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

export default function PatientDashboard() {
  const [query, setQuery]       = useState('')
  const [sessions, setSessions] = useState<any[]>([])
  const [booked, setBooked]     = useState<string[]>([])
  const [toast, setToast]       = useState<string | null>(null)
  const [error, setError]       = useState<string | null>(null)
  const [user, setUser]         = useState<{name: string, role: string} | null>(null)

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    
    api.get('/sessions/upcoming')
      .then(res => setSessions(res.data))
      .catch(err => setError(errMsg(err)))
  }, [])

  const filtered = sessions.filter(s =>
    s.doctor?.name.toLowerCase().includes(query.toLowerCase()) ||
    s.doctor?.specialty.toLowerCase().includes(query.toLowerCase())
  )

  const handleBook = async (session: any) => {
    try {
      const { data } = await api.post('/appointments', { sessionId: session.id })
      setBooked(prev => [...prev, session.id])
      setToast(`Booked slot ${data.slotNumber} on ${session.date}`)
      
      // refresh sessions to update available slots
      const res = await api.get('/sessions/upcoming')
      setSessions(res.data)
      
      setTimeout(() => setToast(null), 4000)
    } catch (err) {
      setError(errMsg(err))
    }
  }

  return (
    <AppShell role="patient" userName={user?.name || 'Loading...'} pageTitle="Dashboard">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-lg bg-slate-900 text-white text-sm font-medium shadow-lg animate-in">
          <CheckCircle2 size={15} className="text-green-400 flex-shrink-0" />
          {toast}
        </div>
      )}

      {error && (
        <div className="p-4 mx-6 mt-6 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
          {error}
        </div>
      )}

      <div className="p-6 max-w-6xl mx-auto">
        {/* Welcome header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900 text-balance">Good morning, {user?.name ? user.name.split(' ')[0] : ''}</h1>
          <p className="text-slate-500 text-sm mt-0.5">{today}</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { icon: <CalendarCheck size={18} className="text-sky-600" />, label: 'Upcoming Appointments', value: '-', bg: 'bg-sky-50', border: 'border-sky-100' },
            { icon: <CheckCircle2 size={18} className="text-green-600" />, label: 'Completed Visits',      value: '-', bg: 'bg-green-50', border: 'border-green-100' },
            { icon: <Users size={18} className="text-violet-600" />,       label: 'Open Sessions',     value: String(sessions.length), bg: 'bg-violet-50', border: 'border-violet-100' },
          ].map(s => (
            <div key={s.label} className={`card p-5 flex items-center gap-4 animate-in`}>
              <div className={`w-10 h-10 rounded-lg ${s.bg} ${s.border} border flex items-center justify-center flex-shrink-0`}>
                {s.icon}
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 leading-none">{s.value}</p>
                <p className="text-xs text-slate-500 mt-1">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="text-base font-semibold text-slate-800">Available Sessions</h2>
          <div className="relative w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Doctor or specialty..."
              className="field-input pl-8"
            />
          </div>
        </div>

        {/* Doctor/Session grid */}
        {filtered.length === 0 ? (
          <div className="card p-12 text-center">
            <Search size={32} className="mx-auto mb-3 text-slate-300" />
            <p className="text-slate-500 text-sm">No sessions found for &ldquo;{query}&rdquo;</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((session, i) => {
              const slotPct = ((session.capacity - session.availableSlots) / session.capacity) * 100
              const isBooked = booked.includes(session.id)
              const isFull = session.availableSlots === 0
              const docName = session.doctor?.name || 'Unknown'
              return (
                <div key={session.id} className={`card card-hover p-5 flex flex-col animate-in delay-${Math.min(i + 1, 5) as 1 | 2 | 3 | 4 | 5}`}>
                  {/* Doctor header */}
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-sky-100 border border-sky-200 flex items-center justify-center flex-shrink-0">
                      <span className="text-sky-700 font-semibold text-sm">{docName.split(' ').pop()![0]}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 text-sm truncate">{docName}</h3>
                      <span className="text-xs text-sky-600 font-medium">{session.doctor?.specialty}</span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 flex items-center gap-1.5"><Clock size={12} />Time</span>
                      <span className="font-semibold text-slate-700">{session.date} {session.startTime}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 flex items-center gap-1.5"><Users size={12} />Available slots</span>
                      <span className="font-semibold text-slate-700">{session.availableSlots} / {session.capacity}</span>
                    </div>
                  </div>

                  {/* Slot bar */}
                  <div className="mb-4">
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-500 transition-all"
                        style={{ width: `${slotPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Action */}
                  <div className="mt-auto">
                    {isBooked ? (
                      <div className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-green-50 border border-green-200 text-green-700 text-xs font-semibold">
                        <CheckCircle2 size={13} /> Booked
                      </div>
                    ) : isFull ? (
                      <div className="py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-400 text-xs font-medium text-center">
                        Fully Booked
                      </div>
                    ) : (
                      <button
                        onClick={() => handleBook(session)}
                        className="btn-primary w-full text-xs py-2"
                      >
                        Book Appointment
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
