'use client'

import { useState, useEffect } from 'react'
import Navbar from '@/components/navbar'
import { Calendar, Clock, Hash, Stethoscope, AlertCircle, CalendarDays } from 'lucide-react'
import Link from 'next/link'
import api, { errMsg } from '@/lib/api'

const STATUS_STYLES = {
  booked: 'bg-teal/15 text-teal border-teal/20',
  completed: 'bg-green-500/15 text-green-400 border-green-500/20',
  cancelled: 'bg-slate-500/15 text-slate-400 border-slate-500/20',
}

function ConfirmCancel({ name, onConfirm, onClose }: { name: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-strong rounded-2xl p-6 max-w-sm w-full mx-4 animate-fade-in border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center">
            <AlertCircle size={20} className="text-red-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white">Cancel Appointment?</h3>
            <p className="text-sm text-slate-400">with {name}</p>
          </div>
        </div>
        <p className="text-sm text-slate-400 mb-5">This action cannot be undone. The slot will be released.</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition-colors text-sm font-medium">
            Keep It
          </button>
          <button onClick={onConfirm} className="flex-1 py-2.5 rounded-xl bg-red-500/80 hover:bg-red-500 text-white text-sm font-medium transition-colors">
            Yes, Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([])
  const [cancelTarget, setCancelTarget] = useState<any | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  const [user, setUser] = useState<{name: string, role: string} | null>(null)

  const load = async () => {
    try {
      const { data } = await api.get('/appointments/mine')
      setAppointments(data)
    } catch (err) {
      setError(errMsg(err))
    }
  }

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    load()
  }, [])

  const handleCancel = async () => {
    if (!cancelTarget) return
    setError(null)
    try {
      await api.delete(`/appointments/${cancelTarget.id}`)
      load()
      setCancelTarget(null)
    } catch (err) {
      setError(errMsg(err))
      setCancelTarget(null)
    }
  }

  return (
    <div className="min-h-screen bg-navy">
      <Navbar role={user?.role || 'patient'} userName={user?.name || 'Loading...'} />

      {cancelTarget && (
        <ConfirmCancel
          name={cancelTarget.session?.doctor?.name || 'Unknown'}
          onConfirm={handleCancel}
          onClose={() => setCancelTarget(null)}
        />
      )}

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 animate-fade-in">
          <div className="w-10 h-10 rounded-xl gradient-teal flex items-center justify-center">
            <Calendar size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">My Appointments</h1>
            <p className="text-slate-400 text-sm">{appointments.filter(a => a.status === 'booked').length} upcoming</p>
          </div>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm animate-fade-in">
            {error}
          </div>
        )}

        {appointments.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <CalendarDays size={56} className="mx-auto mb-4 text-slate-600" />
            <h3 className="text-lg font-medium text-slate-300 mb-2">No appointments yet</h3>
            <p className="text-slate-500 text-sm mb-6">Book one from the dashboard to get started.</p>
            <Link href="/dashboard" className="gradient-teal text-white px-6 py-2.5 rounded-xl font-medium text-sm hover:scale-105 transition-transform teal-glow-sm">
              Find a Doctor
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appt, i) => (
              <div
                key={appt.id}
                className={`glass rounded-2xl p-5 border border-white/8 card-hover animate-fade-in-up stagger-${Math.min(i + 1, 5)}`}
              >
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl gradient-teal flex items-center justify-center flex-shrink-0">
                      <Stethoscope size={20} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{appt.session?.doctor?.name}</h3>
                      <p className="text-teal text-sm">{appt.session?.doctor?.specialty}</p>
                    </div>
                  </div>
                  <span className={`flex items-center px-3 py-1 rounded-full border text-xs font-semibold capitalize ${STATUS_STYLES[appt.status as keyof typeof STATUS_STYLES] || 'bg-slate-500/15 text-slate-400 border-slate-500/20'}`}>
                    {appt.status}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Calendar size={14} className="text-slate-500 flex-shrink-0" />
                    <span>{appt.session?.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Clock size={14} className="text-slate-500 flex-shrink-0" />
                    <span>{appt.session?.startTime}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Hash size={14} className="text-slate-500 flex-shrink-0" />
                    <span>Slot #{appt.slotNumber ?? '—'}</span>
                  </div>
                </div>

                {appt.status === 'booked' && (
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => setCancelTarget(appt)}
                      className="px-4 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors text-sm font-medium"
                    >
                      Cancel Appointment
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
