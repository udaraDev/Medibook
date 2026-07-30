'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import AppShell from '@/components/app-shell'
import { useState, useEffect, Suspense } from 'react'
import { ArrowLeft, User, Calendar, FileText, FileX, Pill, StickyNote } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

function PatientRecordsContent() {
  const searchParams = useSearchParams()
  const patientId = searchParams.get('id')

  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [patient, setPatient] = useState<any>(null)
  const [user, setUser] = useState<{name: string, role: string} | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    
    if (patientId) {
      api.get(`/records/patients/${patientId}`)
        .then(res => {
          setPatient(res.data.patient)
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
    }
  }, [patientId])

  return (
    <AppShell role="doctor" userName={user?.name || 'Loading...'} pageTitle="Patient Records" breadcrumb="Queue">
      <div className="p-6 max-w-4xl mx-auto">
        <button onClick={() => window.history.back()} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors mb-5">
          <ArrowLeft size={14} /> Back
        </button>
        
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}
        {!patientId && <div className="mb-4 p-3 bg-amber-50 text-amber-600 text-sm rounded-lg border border-amber-100">No patient ID provided.</div>}

        {/* Patient banner */}
        {patient && (
          <div className="card p-5 mb-7 border-l-4 border-sky-500 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-sky-100 border border-sky-200 flex items-center justify-center flex-shrink-0">
              <User size={20} className="text-sky-700" />
            </div>
            <div>
              <h1 className="font-semibold text-slate-900 text-lg">{patient.name}</h1>
              <div className="flex flex-wrap gap-4 mt-0.5">
                <span className="text-xs text-slate-500 flex items-center gap-1"><Calendar size={11} />DOB: {patient.dateOfBirth || 'Unknown'}</span>
                <span className="text-xs text-slate-500">{patient.phone}</span>
              </div>
            </div>
          </div>
        )}

        {/* History */}
        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <FileText size={15} className="text-slate-400" /> Prescription History
          </h2>

          {prescriptions.length === 0 && patientId ? (
            <div className="card p-10 text-center">
              <FileX size={32} className="mx-auto mb-2 text-slate-300" />
              <p className="text-slate-400 text-sm">No prescriptions on file.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {prescriptions.map((rx, i) => (
                <div key={rx.id} className={`card overflow-hidden animate-in delay-${Math.min(i + 1, 5) as 1 | 2 | 3 | 4 | 5}`}>
                  <div className="h-0.5 bg-sky-500 w-full" />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold text-slate-900 text-sm">{rx.diagnosis}</span>
                      <span className="text-xs text-slate-400 flex-shrink-0">{rx.dateIssued}</span>
                    </div>
                    <p className="text-xs text-sky-600 font-medium mb-2">{rx.doctorName}</p>

                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {rx.medications.map((med: string) => (
                        <span key={med} className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-600">
                          <Pill size={9} />{med}
                        </span>
                      ))}
                    </div>

                    {rx.notes && (
                      <div className="bg-amber-50 border border-amber-100 rounded-md px-3 py-2">
                        <p className="text-xs text-slate-600 italic flex items-start gap-1.5">
                          <StickyNote size={11} className="text-amber-500 mt-0.5 flex-shrink-0" />
                          {rx.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}

export default function PatientRecordsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-500">Loading records...</div>}>
      <PatientRecordsContent />
    </Suspense>
  )
}
