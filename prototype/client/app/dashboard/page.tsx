'use client'

import { useState, useEffect } from 'react'
import Navbar from '@/components/navbar'
import { Search, Calendar, DollarSign, Clock, CheckCircle } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

export default function PatientDashboard() {
  const [query, setQuery] = useState('')
  const [doctors, setDoctors] = useState<any[]>([])
  const [selectedDoctor, setSelectedDoctor] = useState<any | null>(null)
  const [sessions, setSessions] = useState<any[]>([])
  
  const [bookedMsg, setBookedMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const [user, setUser] = useState<{name: string, role: string} | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    loadDoctors()
  }, [])

  const loadDoctors = async (searchQuery = '') => {
    try {
      const { data } = await api.get('/doctors', { params: searchQuery ? { specialty: searchQuery } : {} })
      setDoctors(data)
    } catch (err) {
      setError(errMsg(err))
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    loadDoctors(query)
  }

  const openDoctor = async (doc: any) => {
    setSelectedDoctor(doc)
    setError(null)
    setSessions([])
    try {
      const { data } = await api.get(`/doctors/${doc.id}/sessions`)
      setSessions(data)
    } catch (err) {
      setError(errMsg(err))
    }
  }

  const handleBook = async (session: any) => {
    try {
      const { data } = await api.post('/appointments', { sessionId: session.id })
      setBookedMsg(`Booked! Slot ${data.slotNumber} on ${session.date}. Email sent.`)
      setTimeout(() => setBookedMsg(null), 5000)
      openDoctor(selectedDoctor) // refresh slots
    } catch (err) {
      setError(errMsg(err))
    }
  }

  return (
    <div className="min-h-screen bg-navy">
      <Navbar role={user?.role || 'patient'} userName={user?.name || 'Loading...'} />

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        <div className="glass rounded-2xl p-6 mb-8 animate-fade-in border border-teal/10">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name ? user.name.split(' ')[0] : ''}!</h1>
              <p className="text-slate-400 text-sm mt-1">{today}</p>
            </div>
            <div className="flex gap-3">
              <div className="glass rounded-xl px-4 py-2 text-center border border-white/8">
                <p className="text-2xl font-bold text-teal">2</p>
                <p className="text-xs text-slate-400">Upcoming</p>
              </div>
              <div className="glass rounded-xl px-4 py-2 text-center border border-white/8">
                <p className="text-2xl font-bold text-green-400">4</p>
                <p className="text-xs text-slate-400">Completed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Success Toast */}
        {bookedMsg && (
          <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-teal/90 text-white text-sm font-medium shadow-lg animate-fade-in">
            <CheckCircle size={16} />
            {bookedMsg}
          </div>
        )}

        {error && (
          <div className="p-3 mb-6 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm animate-fade-in">
            {error}
          </div>
        )}

        {/* Search Section */}
        <div className="mb-6 animate-fade-in stagger-1">
          <h2 className="text-lg font-semibold text-white mb-3">Find a Doctor by Specialty</h2>
          <form onSubmit={handleSearch} className="flex gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Cardiology"
                className="input-field pl-10"
              />
            </div>
            <button type="submit" className="gradient-teal text-white font-medium px-5 py-2.5 rounded-lg hover:scale-105 transition-transform teal-glow-sm text-sm">
              Search
            </button>
          </form>
        </div>

        {/* Doctor Cards Grid */}
        {doctors.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <Search size={40} className="mx-auto mb-3 opacity-30" />
            <p>No doctors found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {doctors.map((doc, i) => (
              <div key={doc.id} className={`glass rounded-2xl p-5 border border-white/8 card-hover animate-fade-in-up stagger-${Math.min(i + 1, 5)}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-full gradient-teal flex items-center justify-center text-white font-semibold text-sm">
                    {doc.name.split(' ').slice(-1)[0][0]}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">{doc.name}</h3>
                    <span className="text-xs text-teal">{doc.specialty}</span>
                  </div>
                </div>
                
                {doc.consultationFee && (
                  <div className="flex items-center gap-2 text-sm text-slate-400 mb-4">
                    <DollarSign size={14} className="text-slate-500" />
                    <span>Consultation: <span className="text-slate-200 font-medium">Rs. {Number(doc.consultationFee).toFixed(2)}</span></span>
                  </div>
                )}

                <button onClick={() => openDoctor(doc)} className="w-full bg-white/5 text-white font-medium py-2.5 rounded-xl hover:bg-white/10 transition-colors text-sm">
                  View Sessions
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Selected Doctor Sessions */}
        {selectedDoctor && (
          <div className="mt-8 glass rounded-2xl p-6 border border-white/8 animate-fade-in-up">
            <h2 className="text-lg font-semibold text-white mb-4">Upcoming Sessions — {selectedDoctor.name}</h2>
            
            {sessions.length === 0 ? (
              <p className="text-sm text-slate-400">No upcoming sessions available.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Time</th>
                      <th className="py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Availability</th>
                      <th className="py-3 px-4"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((s) => (
                      <tr key={s.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                        <td className="py-4 px-4 text-sm text-white">{s.date}</td>
                        <td className="py-4 px-4 text-sm text-slate-300">{s.startTime} - {s.endTime}</td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="h-1.5 w-24 bg-white/10 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-teal to-cyan"
                                style={{ width: `${((s.capacity - s.availableSlots) / s.capacity) * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-400">{s.availableSlots} slots left</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            onClick={() => handleBook(s)}
                            disabled={s.availableSlots === 0}
                            className="gradient-teal text-white font-medium px-4 py-2 rounded-lg text-sm disabled:opacity-50 disabled:pointer-events-none hover:scale-105 transition-transform"
                          >
                            {s.availableSlots === 0 ? 'Full' : 'Book'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
