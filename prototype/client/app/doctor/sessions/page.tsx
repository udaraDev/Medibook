'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Navbar from '@/components/navbar'
import { Stethoscope, Calendar, Clock, Users, ChevronRight } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

const STATUS_STYLES = {
  open: 'bg-teal/15 text-teal border-teal/20 shadow-[0_0_8px_rgba(20,184,166,0.2)]',
  cancelled: 'bg-slate-500/15 text-slate-400 border-slate-500/20',
}

export default function DoctorSessionsPage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<{name: string, role: string, specialty?: string} | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)

    api.get('/sessions/mine')
      .then(({ data }) => setSessions(data))
      .catch(err => setError(errMsg(err)))
  }, [])

  return (
    <div className="min-h-screen bg-navy">
      <Navbar role={user?.role || 'doctor'} userName={user?.name || 'Loading...'} />

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 animate-fade-in">
          <div className="w-10 h-10 rounded-xl gradient-teal flex items-center justify-center">
            <Stethoscope size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">My Sessions</h1>
            <p className="text-slate-400 text-sm">{sessions.filter(s => s.status === 'open').length} active sessions</p>
          </div>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm animate-fade-in">
            {error}
          </div>
        )}

        {sessions.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <Stethoscope size={48} className="mx-auto mb-4 opacity-30" />
            <p>No sessions scheduled yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {sessions.map((session, i) => {
              const booked = session.capacity - session.availableSlots
              const utilPct = Math.round((booked / session.capacity) * 100)
              return (
                <div
                  key={session.id}
                  className={`glass rounded-2xl p-6 border border-white/8 card-hover animate-fade-in-up stagger-${Math.min(i + 1, 5)}`}
                >
                  <div className="flex items-start justify-between mb-5">
                    <div>
                      <h3 className="font-semibold text-white">{user?.name || 'Doctor'}</h3>
                    </div>
                    <span className={`flex items-center px-2.5 py-1 rounded-full border text-xs font-semibold capitalize ${STATUS_STYLES[session.status as keyof typeof STATUS_STYLES] || STATUS_STYLES.cancelled}`}>
                      {session.status}
                    </span>
                  </div>

                  <div className="space-y-2.5 mb-5">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Calendar size={14} className="text-slate-500" />
                      <span>{session.date}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Clock size={14} className="text-slate-500" />
                      <span>{session.startTime} — {session.endTime}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Users size={14} className="text-slate-500" />
                      <span>{booked} / {session.capacity} slots booked</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-5">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                      <span>Capacity</span>
                      <span className="text-teal font-medium">{utilPct}%</span>
                    </div>
                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${utilPct}%`,
                          background: utilPct > 80 ? '#ef4444' : utilPct > 50 ? '#f59e0b' : 'linear-gradient(90deg, #14b8a6, #06b6d4)',
                        }}
                      />
                    </div>
                  </div>

                  {session.status === 'open' ? (
                    <Link
                      href={`/doctor/sessions/${session.id}`}
                      className="flex items-center justify-center gap-2 w-full gradient-teal text-white font-medium py-2.5 rounded-xl hover:scale-[1.02] transition-transform text-sm teal-glow-sm"
                    >
                      View Queue
                      <ChevronRight size={14} />
                    </Link>
                  ) : (
                    <div className="flex items-center justify-center py-2.5 rounded-xl bg-white/5 text-slate-500 text-sm">
                      Session Cancelled
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
