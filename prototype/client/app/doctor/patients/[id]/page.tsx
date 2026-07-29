'use client'

import Link from 'next/link'
import Navbar from '@/components/navbar'
import { useState, useEffect, use } from 'react'
import { ArrowLeft, User, Calendar, FileText, FileX } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

export default function PatientRecordsPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params)
  const id = unwrappedParams.id
  
  const [records, setRecords] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<{name: string, role: string} | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    
    api.get(`/records/patients/${id}`)
      .then(({ data }) => setRecords(data))
      .catch(err => setError(errMsg(err)))
  }, [id])

  if (!records && !error) return <div className="min-h-screen bg-navy flex items-center justify-center text-white">Loading...</div>

  return (
    <div className="min-h-screen bg-navy">
      <Navbar role={user?.role || 'doctor'} userName={user?.name || 'Loading...'} />

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/doctor/sessions" className="inline-flex items-center gap-2 text-slate-400 hover:text-teal transition-colors text-sm mb-6 animate-fade-in">
          <ArrowLeft size={14} />
          Back to Queue
        </Link>

        {error && (
          <div className="p-3 mb-6 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm animate-fade-in">
            {error}
          </div>
        )}

        {/* Patient Info Banner */}
        {records && (
          <div className="glass rounded-2xl p-6 border border-teal/15 mb-8 animate-fade-in teal-glow-sm">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="w-14 h-14 rounded-2xl gradient-teal flex items-center justify-center">
                <User size={26} className="text-white" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-white">{records.patient.name}</h1>
                <div className="flex flex-wrap gap-4 mt-1">
                  <div className="flex items-center gap-1.5 text-sm text-slate-400">
                    <Calendar size={13} className="text-slate-500" />
                    <span>DOB: {records.patient.dateOfBirth}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-slate-400">
                    <span>Phone: {records.patient.phone || '—'}</span>
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500 opacity-60">This access is recorded in the audit log.</p>
          </div>
        )}

        <div className="w-full">
          {/* Prescription History */}
          <div>
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FileText size={18} className="text-teal" />
              Medical History
            </h2>

            {records && records.visits.length === 0 ? (
              <div className="glass rounded-2xl p-8 text-center border border-white/8">
                <FileX size={40} className="mx-auto mb-3 text-slate-600" />
                <p className="text-slate-500 text-sm">No visit history.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {records?.visits.map((v: any, i: number) => (
                  <div
                    key={v.id}
                    className={`relative glass rounded-xl p-4 border border-white/8 overflow-hidden animate-fade-in-up stagger-${Math.min(i + 1, 5)}`}
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-teal to-cyan" />
                    <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                      <h3 className="font-semibold text-white text-sm">
                        {v.session?.date} — {v.session?.doctor?.name}
                      </h3>
                      <span className="text-xs px-2 py-0.5 rounded-full border bg-slate-500/10 text-slate-400 border-slate-500/20 capitalize">{v.status}</span>
                    </div>
                    
                    {v.Prescription ? (
                      <>
                        <p className="text-sm text-teal mb-2 font-medium">{v.Prescription.diagnosis}</p>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {v.Prescription.medications.split(',').map((med: string) => (
                            <span key={med} className="px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-xs text-slate-300">{med.trim()}</span>
                          ))}
                        </div>
                        {v.Prescription.notes && <p className="text-xs text-slate-500 italic mt-2">Notes: {v.Prescription.notes}</p>}
                      </>
                    ) : (
                      <p className="text-sm text-slate-500 italic">No prescription recorded for this visit.</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>


      </main>
    </div>
  )
}
