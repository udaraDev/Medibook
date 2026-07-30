'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import AppShell from '@/components/app-shell'
import { Calendar, Clock, Users, ChevronRight, TrendingUp } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

export default function DoctorSessionsPage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [user, setUser] = useState<{name: string, role: string} | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    
    api.get('/sessions/mine')
      .then(res => setSessions(res.data))
      .catch(err => setError(errMsg(err)))
  }, [])

  const open = sessions.filter(s => s.status === 'open').length

  return (
    <AppShell role="doctor" userName={user?.name || 'Loading...'} pageTitle="My Sessions">
      <div className="p-6 max-w-5xl mx-auto">
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="page-title">My Sessions</h1>
            <p className="text-sm text-slate-500 mt-0.5">{open} active session{open !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* Summary strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7">
          {[
            { label: 'Total sessions',   value: String(sessions.length) },
            { label: 'Open',             value: String(open) },
            { label: 'Total booked',     value: String(sessions.reduce((s, c) => s + (c.capacity - c.availableSlots), 0)) },
            { label: 'Total capacity',   value: String(sessions.reduce((s, c) => s + c.capacity, 0)) },
          ].map(s => (
            <div key={s.label} className="card p-4">
              <p className="text-xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {sessions.length === 0 ? (
          <div className="card p-14 text-center">
            <Users size={36} className="mx-auto mb-3 text-slate-300" />
            <p className="text-slate-500 text-sm">No sessions scheduled yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session, i) => {
              const bookedCount = session.capacity - session.availableSlots
              const pct = Math.round((bookedCount / session.capacity) * 100)
              const barColor = pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-amber-400' : 'bg-sky-500'

              return (
                <div
                  key={session.id}
                  className={`card card-hover p-5 animate-in delay-${Math.min(i + 1, 5) as 1 | 2 | 3 | 4 | 5}`}
                >
                  <div className="flex items-start gap-4 flex-wrap">
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-semibold text-slate-900">{user?.name || 'Doctor'}</span>
                        <span className={`badge ${session.status === 'open' ? 'badge-blue' : 'badge-slate'}`}>
                          {session.status === 'open' ? 'Open' : 'Cancelled'}
                        </span>
                      </div>
                      <p className="text-xs text-sky-600 font-medium mb-3">Session #{session.id}</p>

                      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5"><Calendar size={12} />{session.date}</span>
                        <span className="flex items-center gap-1.5"><Clock size={12} />{session.startTime} — {session.endTime}</span>
                        <span className="flex items-center gap-1.5"><Users size={12} />{bookedCount} / {session.capacity} patients</span>
                      </div>
                    </div>

                    {/* Capacity */}
                    <div className="w-32 flex-shrink-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-slate-400 flex items-center gap-1"><TrendingUp size={10} />Fill rate</span>
                        <span className="text-xs font-semibold text-slate-700">{pct}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${barColor} transition-all`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    {/* Action */}
                    <div className="flex-shrink-0 self-center">
                      {session.status === 'open' ? (
                        <Link href={`/doctor/sessions/queue?id=${session.id}`} className="btn-primary text-xs py-1.5 px-3 whitespace-nowrap">
                          Manage Queue
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-400 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200">Cancelled</span>
                      )}
                    </div>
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
