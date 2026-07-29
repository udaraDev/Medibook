'use client'

import Link from 'next/link'
import Navbar from '@/components/navbar'
import { useState } from 'react'
import { ArrowLeft, User, Calendar, FileText, FileX, CheckCircle } from 'lucide-react'
import { DEMO_PRESCRIPTIONS, type Prescription } from '@/lib/mock-data'

const MOCK_PATIENT = {
  name: 'Emma Thompson',
  dob: '1978-11-22',
  phone: '+1 555 234 7890',
}

export default function PatientRecordsPage() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(DEMO_PRESCRIPTIONS)
  const [form, setForm] = useState({ diagnosis: '', medications: '', notes: '' })
  const [errors, setErrors] = useState<{ diagnosis?: string; medications?: string }>({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    if (errors[field as keyof typeof errors]) setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (!form.diagnosis.trim()) errs.diagnosis = 'Diagnosis is required.'
    if (!form.medications.trim()) errs.medications = 'At least one medication is required.'
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    const newRx: Prescription = {
      id: `rx-${Date.now()}`,
      doctorName: 'Dr. Sarah Chen',
      dateIssued: new Date().toISOString().slice(0, 10),
      diagnosis: form.diagnosis,
      medications: form.medications.split(',').map(m => m.trim()).filter(Boolean),
      notes: form.notes,
    }
    setPrescriptions(prev => [newRx, ...prev])
    setForm({ diagnosis: '', medications: '', notes: '' })
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  return (
    <div className="min-h-screen bg-navy">
      <Navbar role="doctor" userName="Dr. Sarah Chen" />

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/doctor/sessions" className="inline-flex items-center gap-2 text-slate-400 hover:text-teal transition-colors text-sm mb-6 animate-fade-in">
          <ArrowLeft size={14} />
          Back to Queue
        </Link>

        {/* Patient Info Banner */}
        <div className="glass rounded-2xl p-6 border border-teal/15 mb-8 animate-fade-in teal-glow-sm">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="w-14 h-14 rounded-2xl gradient-teal flex items-center justify-center">
              <User size={26} className="text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-white">{MOCK_PATIENT.name}</h1>
              <div className="flex flex-wrap gap-4 mt-1">
                <div className="flex items-center gap-1.5 text-sm text-slate-400">
                  <Calendar size={13} className="text-slate-500" />
                  <span>DOB: {MOCK_PATIENT.dob}</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-slate-400">
                  <span>Phone: {MOCK_PATIENT.phone}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Prescription History */}
          <div>
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FileText size={18} className="text-teal" />
              Prescription History
            </h2>

            {prescriptions.length === 0 ? (
              <div className="glass rounded-2xl p-8 text-center border border-white/8">
                <FileX size={40} className="mx-auto mb-3 text-slate-600" />
                <p className="text-slate-500 text-sm">No prescriptions on file.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {prescriptions.map((rx, i) => (
                  <div
                    key={rx.id}
                    className={`relative glass rounded-xl p-4 border border-white/8 overflow-hidden animate-fade-in-up stagger-${Math.min(i + 1, 5)}`}
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-teal to-cyan" />
                    <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                      <h3 className="font-semibold text-white text-sm">{rx.diagnosis}</h3>
                      <span className="text-xs text-slate-500">{rx.dateIssued}</span>
                    </div>
                    <p className="text-xs text-teal mb-2">{rx.doctorName}</p>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {rx.medications.map(med => (
                        <span key={med} className="px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-xs text-slate-300">{med}</span>
                      ))}
                    </div>
                    {rx.notes && <p className="text-xs text-slate-500 italic">{rx.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Issue New Prescription */}
          <div>
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FileText size={18} className="text-teal" />
              Issue New Prescription
            </h2>

            <div className="glass rounded-2xl p-5 border border-white/8">
              {submitted && (
                <div className="flex items-center gap-2 mb-4 px-4 py-3 rounded-xl bg-teal/15 border border-teal/20 text-teal text-sm animate-fade-in">
                  <CheckCircle size={15} />
                  Prescription submitted successfully!
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Diagnosis *</label>
                  <input
                    type="text"
                    value={form.diagnosis}
                    onChange={handleChange('diagnosis')}
                    placeholder="e.g. Hypertension Stage 1"
                    className={`input-field ${errors.diagnosis ? 'border-red-500/60' : ''}`}
                  />
                  {errors.diagnosis && <p className="text-xs text-red-400">{errors.diagnosis}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Medications * <span className="normal-case text-slate-600">(comma-separated)</span></label>
                  <textarea
                    value={form.medications}
                    onChange={handleChange('medications')}
                    placeholder="Lisinopril 10mg, Aspirin 75mg"
                    rows={3}
                    className={`input-field resize-none ${errors.medications ? 'border-red-500/60' : ''}`}
                  />
                  {errors.medications && <p className="text-xs text-red-400">{errors.medications}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Notes</label>
                  <textarea
                    value={form.notes}
                    onChange={handleChange('notes')}
                    placeholder="Additional instructions for the patient..."
                    rows={3}
                    className="input-field resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full gradient-teal text-white font-semibold py-3 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-transform teal-glow-sm text-sm"
                >
                  Submit Prescription
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
