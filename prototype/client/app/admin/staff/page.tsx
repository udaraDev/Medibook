'use client'

import Navbar from '@/components/navbar'
import { useState, useEffect } from 'react'
import { Users, Stethoscope, Shield, CheckCircle } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

type NewStaff = {
  name: string; email: string; password: string; role: 'doctor' | 'admin' | '';
  specialty: string; regNo: string; fee: string;
}

type StaffErrors = Partial<Record<keyof NewStaff, string>>

export default function AdminStaffPage() {
  const [form, setForm] = useState<NewStaff>({ name: '', email: '', password: '', role: '', specialty: '', regNo: '', fee: '' })
  const [errors, setErrors] = useState<StaffErrors>({})
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  
  const [user, setUser] = useState<{name: string, role: string} | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (errors[e.target.name as keyof NewStaff]) setErrors(prev => { const n = { ...prev }; delete n[e.target.name as keyof NewStaff]; return n })
  }

  const validate = (): StaffErrors => {
    const e: StaffErrors = {}
    if (!form.name.trim()) e.name = 'Name is required.'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email.'
    if (form.password.length < 8) e.password = 'Min 8 characters.'
    if (!form.role) e.role = 'Select a role.'
    if (form.role === 'doctor' && !form.specialty.trim()) e.specialty = 'Specialty is required for doctors.'
    if (form.role === 'doctor' && !form.regNo.trim()) e.regNo = 'Registration number required.'
    return e
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setErrorMsg(null)
    setSuccessMsg(null)
    try {
      const payload: any = { ...form }
      if (payload.role !== 'doctor') {
        delete payload.specialty
        delete payload.regNo
        delete payload.fee
      } else {
        payload.registrationNo = payload.regNo
        payload.consultationFee = payload.fee ? Number(payload.fee) : 0
      }
      
      const { data } = await api.post('/admin/staff', payload)
      setSuccessMsg(`${data.role === 'doctor' ? 'Doctor' : 'Admin'} account created for ${data.name}.`)
      setForm({ name: '', email: '', password: '', role: '', specialty: '', regNo: '', fee: '' })
      setTimeout(() => setSuccessMsg(null), 4000)
    } catch (err) {
      setErrorMsg(errMsg(err))
    }
  }

  return (
    <div className="min-h-screen bg-navy">
      <Navbar role={user?.role || 'admin'} userName={user?.name || 'Loading...'} />

      {successMsg && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-teal/90 text-white text-sm font-medium shadow-lg animate-fade-in">
          <CheckCircle size={16} />
          {successMsg}
        </div>
      )}
      
      {errorMsg && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/90 text-white text-sm font-medium shadow-lg animate-fade-in">
          {errorMsg}
        </div>
      )}

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-8 animate-fade-in">
          <div className="w-10 h-10 rounded-xl gradient-teal flex items-center justify-center">
            <Users size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Manage Staff</h1>
            <p className="text-slate-400 text-sm">Create staff accounts for the clinic</p>
          </div>
        </div>

        {/* Create Form */}
        <div className="glass rounded-2xl p-6 border border-white/8 mb-8 animate-fade-in">
          <h2 className="text-lg font-semibold text-white mb-5">Create Staff Account</h2>
          <form onSubmit={handleCreate} noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              {([['name', 'Full Name', 'text', 'Jane Doe'], ['email', 'Email', 'email', 'jane@clinic.com'], ['password', 'Password', 'password', 'Min 8 characters']] as const).map(([name, label, type, placeholder]) => (
                <div key={name} className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</label>
                  <input type={type} name={name} value={form[name]} onChange={handleChange} placeholder={placeholder}
                    className={`input-field ${errors[name] ? 'border-red-500/60' : ''}`} />
                  {errors[name] && <p className="text-xs text-red-400">{errors[name]}</p>}
                </div>
              ))}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Role</label>
                <select name="role" value={form.role} onChange={handleChange}
                  className={`input-field ${errors.role ? 'border-red-500/60' : ''}`}>
                  <option value="">Select role...</option>
                  <option value="doctor">Doctor</option>
                  <option value="admin">Admin</option>
                </select>
                {errors.role && <p className="text-xs text-red-400">{errors.role}</p>}
              </div>

              {/* Doctor-specific fields */}
              {form.role === 'doctor' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Specialty</label>
                    <input type="text" name="specialty" value={form.specialty} onChange={handleChange} placeholder="e.g. Cardiology"
                      className={`input-field ${errors.specialty ? 'border-red-500/60' : ''}`} />
                    {errors.specialty && <p className="text-xs text-red-400">{errors.specialty}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Registration No.</label>
                    <input type="text" name="regNo" value={form.regNo} onChange={handleChange} placeholder="e.g. MD-2099"
                      className={`input-field ${errors.regNo ? 'border-red-500/60' : ''}`} />
                    {errors.regNo && <p className="text-xs text-red-400">{errors.regNo}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Consultation Fee ($)</label>
                    <input type="number" name="fee" value={form.fee} onChange={handleChange} placeholder="e.g. 150" min={0}
                      className="input-field" />
                  </div>
                </>
              )}
            </div>

            <button type="submit" className="gradient-teal text-white font-semibold px-6 py-2.5 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-transform teal-glow-sm text-sm">
              Create Account
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
