'use client'

import AppShell from '@/components/app-shell'
import { useState, useEffect } from 'react'
import { Stethoscope, Shield, CheckCircle2, Plus, X } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

type NewStaff = { name: string; email: string; password: string; role: 'doctor' | 'admin' | ''; specialty: string; registrationNo: string; consultationFee: string }
type Errs     = Partial<Record<keyof NewStaff, string>>

const EMPTY: NewStaff = { name: '', email: '', password: '', role: '', specialty: '', registrationNo: '', consultationFee: '' }

export default function AdminStaffPage() {
  const [staff, setStaff]     = useState<any[]>([])
  const [form, setForm]       = useState<NewStaff>(EMPTY)
  const [errors, setErrors]   = useState<Errs>({})
  const [toast, setToast]     = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [user, setUser] = useState<{name: string, role: string} | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    loadStaff()
  }, [])

  const loadStaff = async () => {
    try {
      const { data } = await api.get('/admin/staff')
      setStaff(data)
    } catch (err) {
      setError(errMsg(err))
    }
  }

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const k = e.target.name as keyof NewStaff
    setForm(p => ({ ...p, [k]: e.target.value }))
    if (errors[k]) setErrors(p => { const n = { ...p }; delete n[k]; return n })
  }

  const validate = (): Errs => {
    const e: Errs = {}
    if (!form.name.trim())                              e.name     = 'Name is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email   = 'Valid email required.'
    if (form.password.length < 8)                       e.password = 'Min 8 characters.'
    if (!form.role)                                     e.role     = 'Select a role.'
    if (form.role === 'doctor' && !form.specialty.trim()) e.specialty = 'Specialty required.'
    if (form.role === 'doctor' && !form.registrationNo.trim())   e.registrationNo    = 'Reg. No. required.'
    return e
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    
    try {
      await api.post('/admin/staff', {
        ...form,
        consultationFee: form.role === 'doctor' && form.consultationFee ? Number(form.consultationFee) : undefined
      })
      setForm(EMPTY)
      setShowForm(false)
      setToast(`Account created for ${form.name}`)
      setTimeout(() => setToast(null), 3000)
      loadStaff()
    } catch (err) {
      setError(errMsg(err))
    }
  }

  const doDeactivate = async (id: number) => {
    try {
      await api.patch(`/admin/staff/${id}/deactivate`)
      setStaff(p => p.map(s => s.id === id ? { ...s, active: false } : s))
    } catch (err) {
      setError(errMsg(err))
    }
  }

  return (
    <AppShell role="admin" userName={user?.name || 'Loading...'} pageTitle="Manage Staff">
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg bg-slate-900 text-white text-sm font-medium shadow-lg animate-in">
          <CheckCircle2 size={14} className="text-green-400" /> {toast}
        </div>
      )}

      <div className="p-6 max-w-6xl mx-auto">
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="page-title">Manage Staff</h1>
            <p className="text-sm text-slate-500 mt-0.5">{staff.filter(s => s.active).length} active members</p>
          </div>
          <button onClick={() => setShowForm(v => !v)} className="btn-primary">
            <Plus size={14} /> Add Staff
          </button>
        </div>

        {/* Create form */}
        {showForm && (
          <div className="card p-6 mb-6 animate-in border-t-4 border-sky-500">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-slate-800">Create Staff Account</h2>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
            </div>

            <form onSubmit={handleCreate} noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
                {([['name', 'Full Name', 'text', 'Jane Doe'], ['email', 'Email', 'email', 'jane@clinic.com'], ['password', 'Password', 'password', 'Min 8 characters']] as const).map(([k, label, type, ph]) => (
                  <div key={k}>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">{label}</label>
                    <input type={type} name={k} value={form[k as keyof NewStaff]} onChange={change} placeholder={ph}
                      className={`field-input ${errors[k as keyof NewStaff] ? 'error' : ''}`} />
                    {errors[k as keyof NewStaff] && <p className="text-xs text-red-500 mt-1">{errors[k as keyof NewStaff]}</p>}
                  </div>
                ))}

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Role</label>
                  <select name="role" value={form.role} onChange={change} className={`field-input ${errors.role ? 'error' : ''}`}>
                    <option value="">Select role...</option>
                    <option value="doctor">Doctor</option>
                    <option value="admin">Admin</option>
                  </select>
                  {errors.role && <p className="text-xs text-red-500 mt-1">{errors.role}</p>}
                </div>

                {form.role === 'doctor' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">Specialty</label>
                      <input name="specialty" value={form.specialty} onChange={change} placeholder="e.g. Cardiology"
                        className={`field-input ${errors.specialty ? 'error' : ''}`} />
                      {errors.specialty && <p className="text-xs text-red-500 mt-1">{errors.specialty}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">Registration No.</label>
                      <input name="registrationNo" value={form.registrationNo} onChange={change} placeholder="e.g. MD-2099"
                        className={`field-input ${errors.registrationNo ? 'error' : ''}`} />
                      {errors.registrationNo && <p className="text-xs text-red-500 mt-1">{errors.registrationNo}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">Consultation Fee ($)</label>
                      <input type="number" name="consultationFee" value={form.consultationFee} onChange={change} placeholder="e.g. 150" min={0}
                        className="field-input" />
                    </div>
                  </>
                )}
              </div>
              <button type="submit" className="btn-primary">Create Account</button>
            </form>
          </div>
        )}

        {/* Staff table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  {['Name', 'Email', 'Role', 'Specialty', 'Reg No.', 'Status', 'Action'].map(h => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staff.map((m, i) => (
                  <tr key={m.id} className={`hover:bg-slate-50/70 transition-colors animate-in delay-${Math.min(i + 1, 5) as 1 | 2 | 3 | 4 | 5}`}>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${m.role === 'doctor' ? 'bg-sky-50 border border-sky-100' : 'bg-violet-50 border border-violet-100'}`}>
                          {m.role === 'doctor'
                            ? <Stethoscope size={14} className="text-sky-600" />
                            : <Shield size={14} className="text-violet-600" />
                          }
                        </div>
                        <span className="font-medium text-slate-900">{m.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">{m.email}</td>
                    <td className="px-4 py-3.5">
                      <span className={`badge ${m.role === 'doctor' ? 'badge-blue' : 'badge-slate'}`}>{m.role}</span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 text-xs">{m.specialty ?? '—'}</td>
                    <td className="px-4 py-3.5 text-slate-500 text-xs">{m.registrationNo ?? '—'}</td>
                    <td className="px-4 py-3.5">
                      <span className={`badge ${m.active ? 'badge-green' : 'badge-slate'}`}>
                        {m.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {m.active && m.role !== 'admin' && (
                        <button
                          onClick={() => doDeactivate(m.id)}
                          className="text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-colors text-red-600 bg-red-50 border-red-200 hover:bg-red-100"
                        >
                          Deactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
