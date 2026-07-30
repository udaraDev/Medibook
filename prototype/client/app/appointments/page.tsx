'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import AppShell from '@/components/app-shell'
import { Calendar, Clock, Hash, Stethoscope, AlertTriangle, CalendarDays, X } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

const STATUS: Record<string, { label: string; cls: string }> = {
  booked:    { label: 'Confirmed',  cls: 'badge-blue'  },
  completed: { label: 'Completed',  cls: 'badge-green' },
  cancelled: { label: 'Cancelled',  cls: 'badge-slate' },
}

function CancelModal({ name, onConfirm, onClose }: { name: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl p-6 max-w-sm w-full animate-in">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center">
              <AlertTriangle size={17} className="text-red-500" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">Cancel appointment?</h3>
              <p className="text-xs text-slate-500 mt-0.5">with {name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={16} />
          </button>
        </div>
        <p className="text-sm text-slate-500 mb-5">This cannot be undone. The slot will be released back to the schedule.</p>
        <div className="flex gap-2.5">
          <button onClick={onClose} className="btn-ghost flex-1 justify-center">Keep it</button>
          <button
            onClick={onConfirm}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
          >
            Yes, cancel
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([])
  const [cancelTarget, setCancelTarget] = useState<any | null>(null)
  const [user, setUser] = useState<{name: string, role: string} | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    loadAppointments()
  }, [])

  const loadAppointments = async () => {
    try {
      const { data } = await api.get('/appointments/mine')
      setAppointments(data)
    } catch (err) {
      setError(errMsg(err))
    }
  }

  const handleCancel = async () => {
    if (!cancelTarget) return
    try {
      await api.delete(`/appointments/${cancelTarget.id}`)
      setAppointments(prev => prev.map(a => a.id === cancelTarget.id ? { ...a, status: 'cancelled' } : a))
      setCancelTarget(null)
    } catch (err) {
      setError(errMsg(err))
    }
  }

  const upcoming  = appointments.filter(a => a.status === 'booked')
  const past      = appointments.filter(a => a.status !== 'booked')

  return (
    <AppShell role="patient" userName={user?.name || 'Loading...'} pageTitle="My Appointments">
      {cancelTarget && <CancelModal name={cancelTarget.session?.doctor?.name || 'Doctor'} onConfirm={handleCancel} onClose={() => setCancelTarget(null)} />}


      <div className="p-6 max-w-4xl mx-auto">
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="page-title">My Appointments</h1>
            <p className="text-sm text-slate-500 mt-0.5">{upcoming.length} upcoming</p>
          </div>
          <Link href="/dashboard" className="btn-primary text-xs py-2">
            Book New
          </Link>
        </div>

        {appointments.length === 0 ? (
          <div className="card p-16 text-center">
            <CalendarDays size={40} className="mx-auto mb-3 text-slate-300" />
            <p className="text-slate-600 font-medium mb-1">No appointments yet</p>
            <p className="text-slate-400 text-sm mb-5">Book one from the dashboard to get started.</p>
            <Link href="/dashboard" className="btn-primary inline-flex">Find a Doctor</Link>
          </div>
        ) : (
          <div className="space-y-6">
            {upcoming.length > 0 && (
              <section>
                <h2 className="section-label mb-3">Upcoming</h2>
                <div className="space-y-3">
                  {upcoming.map((appt, i) => (
                    <AppointmentRow key={appt.id} appt={appt} i={i} onCancel={() => setCancelTarget(appt)} />
                  ))}
                </div>
              </section>
            )}
            {past.length > 0 && (
              <section>
                <h2 className="section-label mb-3">Past</h2>
                <div className="space-y-3">
                  {past.map((appt, i) => (
                    <AppointmentRow key={appt.id} appt={appt} i={i} onCancel={() => setCancelTarget(appt)} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </AppShell>
  )
}

function AppointmentRow({ appt, i, onCancel }: { appt: any; i: number; onCancel: () => void }) {
  const s = STATUS[appt.status] || STATUS.cancelled
  return (
    <div className={`card card-hover p-4 flex items-center gap-4 animate-in delay-${Math.min(i + 1, 5) as 1 | 2 | 3 | 4 | 5}`}>
      <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center flex-shrink-0">
        <Stethoscope size={17} className="text-sky-600" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-slate-900 text-sm">{appt.session?.doctor?.name}</span>
          <span className={`badge ${s.cls}`}>{s.label}</span>
        </div>
        <p className="text-xs text-sky-600 font-medium mt-0.5">{appt.session?.doctor?.specialty}</p>
      </div>

      <div className="hidden sm:flex items-center gap-5 text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><Calendar size={12} />{appt.session?.date}</span>
        <span className="flex items-center gap-1.5"><Clock size={12} />{appt.session?.startTime}</span>
        <span className="flex items-center gap-1.5"><Hash size={12} />Slot {appt.slotNumber}</span>
      </div>

      {appt.status === 'booked' && (
        <button onClick={onCancel} className="btn-danger ml-2 text-xs py-1.5">
          Cancel
        </button>
      )}
    </div>
  )
}
