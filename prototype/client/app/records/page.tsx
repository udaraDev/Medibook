'use client'

import { useState, useEffect } from 'react'
import Navbar from '@/components/navbar'
import { FileText, Calendar, User, FileX } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

export default function MedicalRecordsPage() {
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  
  const [user, setUser] = useState<{name: string, role: string} | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    
    api.get('/records/mine')
      .then(({ data }) => {
        const rxs = data.visits
          .filter((v: any) => v.Prescription)
          .map((v: any) => ({
            id: v.id,
            diagnosis: v.Prescription.diagnosis,
            doctorName: v.session?.doctor?.name || 'Unknown',
            dateIssued: new Date(v.Prescription.issuedAt).toLocaleDateString(),
            medications: v.Prescription.medications.split(',').map((m: string) => m.trim()).filter(Boolean),
            notes: v.Prescription.notes
          }))
        setPrescriptions(rxs)
      })
      .catch((err) => setError(errMsg(err)))
  }, [])

  return (
    <div className="min-h-screen bg-navy">
      <Navbar role={user?.role || 'patient'} userName={user?.name || 'Loading...'} />

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 animate-fade-in">
          <div className="w-10 h-10 rounded-xl gradient-teal flex items-center justify-center">
            <FileText size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">My Medical Records</h1>
            <p className="text-slate-400 text-sm">{prescriptions.length} prescription{prescriptions.length !== 1 ? 's' : ''} on file</p>
          </div>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm animate-fade-in">
            {error}
          </div>
        )}

        {prescriptions.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <FileX size={56} className="mx-auto mb-4 text-slate-600" />
            <h3 className="text-lg font-medium text-slate-300 mb-2">No records yet</h3>
            <p className="text-slate-500 text-sm">Your prescriptions will appear here after doctor visits.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {prescriptions.map((rx, i) => (
              <div
                key={rx.id}
                className={`relative glass rounded-2xl p-6 border border-white/8 card-hover animate-fade-in-up stagger-${Math.min(i + 1, 5)} overflow-hidden`}
              >
                {/* Teal left border accent */}
                <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl bg-gradient-to-b from-teal to-cyan" />

                <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white">{rx.diagnosis}</h2>
                    <div className="flex items-center gap-4 mt-1 flex-wrap">
                      <div className="flex items-center gap-1.5 text-sm text-slate-400">
                        <User size={13} className="text-slate-500" />
                        <span>{rx.doctorName}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-slate-400">
                        <Calendar size={13} className="text-slate-500" />
                        <span>{rx.dateIssued}</span>
                      </div>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-teal/10 border border-teal/20 text-teal text-xs font-medium">
                    Prescription
                  </span>
                </div>

                {/* Medications */}
                <div className="mb-4">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Medications</p>
                  <div className="flex flex-wrap gap-2">
                    {rx.medications.map((med) => (
                      <span key={med} className="px-3 py-1 rounded-full bg-white/5 border border-white/8 text-sm text-slate-200">
                        {med}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                {rx.notes && (
                  <div className="bg-white/3 rounded-xl p-3 border border-white/5">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Doctor&apos;s Notes</p>
                    <p className="text-sm text-slate-400 italic leading-relaxed">{rx.notes}</p>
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
