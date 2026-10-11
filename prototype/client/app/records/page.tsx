'use client'

import { useState, useEffect } from 'react'
import AppShell from '@/components/app-shell'
import { FileText, User, Calendar, Pill, FileX, StickyNote } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

export default function MedicalRecordsPage() {
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [user, setUser] = useState<{name: string, role: string} | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    
    api.get('/records/mine')
      .then(res => {
        const p = res.data.visits
          .filter((v: any) => v.Prescription)
          .map((v: any) => ({
            id: v.Prescription.id,
            diagnosis: v.Prescription.diagnosis,
            medications: JSON.parse(v.Prescription.medications || '[]'),
            notes: v.Prescription.notes,
            doctorName: v.session?.doctor?.name,
            dateIssued: new Date(v.Prescription.issuedAt).toLocaleDateString(),
          }))
        setPrescriptions(p)
      })
      .catch(err => setError(errMsg(err)))
  }, [])

  return (
    <AppShell role="patient" userName={user?.name || 'Loading...'} pageTitle="Medical Records">
      <div className="p-6 max-w-4xl mx-auto">
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}
        <div className="mb-6">
          <h1 className="page-title">Medical Records</h1>
          <p className="text-sm text-slate-500 mt-0.5">{prescriptions.length} prescription{prescriptions.length !== 1 ? 's' : ''} on file</p>
        </div>

        {prescriptions.length === 0 ? (
          <div className="card p-16 text-center">
            <FileX size={40} className="mx-auto mb-3 text-slate-300" />
            <p className="text-slate-600 font-medium mb-1">No records yet</p>
            <p className="text-slate-400 text-sm">Your prescriptions will appear here after doctor visits.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {prescriptions.map((rx, i) => (
              <div
                key={rx.id}
                className={`card card-hover overflow-hidden animate-in delay-${Math.min(i + 1, 5) as 1 | 2 | 3 | 4 | 5}`}
              >
                {/* Top accent strip */}
                <div className="h-1 bg-sky-500 w-full" />

                <div className="p-5">
                  {/* Header row */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center flex-shrink-0">
                        <FileText size={16} className="text-sky-600" />
                      </div>
                      <div>
                        <h2 className="font-semibold text-slate-900">{rx.diagnosis}</h2>
                        <div className="flex items-center gap-4 mt-0.5 flex-wrap">
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <User size={11} />{rx.doctorName}
                          </span>
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Calendar size={11} />{rx.dateIssued}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="badge badge-blue flex-shrink-0">Prescription</span>
                  </div>

                  {/* Medications */}
                  <div className="mb-3">
                    <p className="section-label mb-2 flex items-center gap-1.5">
                      <Pill size={11} />Medications
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {rx.medications.map((med: string) => (
                        <span key={med} className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
                          {med}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  {rx.notes && (
                    <div className="bg-amber-50 border border-amber-100 rounded-lg px-4 py-3">
                      <p className="section-label mb-1 flex items-center gap-1.5 text-amber-700">
                        <StickyNote size={11} />Doctor&apos;s Notes
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed italic">{rx.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
