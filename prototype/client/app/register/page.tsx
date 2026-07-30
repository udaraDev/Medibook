'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Activity, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

type FormData = { name: string; email: string; password: string; confirm: string; role: string }
type Errors   = Partial<Record<keyof FormData, string>>

export default function RegisterPage() {
  const [form, setForm]     = useState<FormData>({ name: '', email: '', password: '', confirm: '', role: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone]     = useState(false)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const set = (k: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(p => ({ ...p, [k]: e.target.value }))
    if (errors[k]) setErrors(p => { const n = { ...p }; delete n[k]; return n })
  }

  const validate = (): Errors => {
    const e: Errors = {}
    if (!form.name.trim())                                     e.name     = 'Full name is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))      e.email    = 'Enter a valid email.'
    if (form.password.length < 8)                              e.password = 'Minimum 8 characters.'
    if (form.password !== form.confirm)                        e.confirm  = 'Passwords do not match.'
    if (!form.role)                                            e.role     = 'Please select a role.'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setApiError(null)
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length === 0) {
      setLoading(true)
      try {
        await api.post('/auth/register', {
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
        })
        setDone(true)
      } catch (err) {
        setApiError(errMsg(err))
      } finally {
        setLoading(false)
      }
    }
  }

  if (done) return (
    <div className="auth-bg min-h-screen flex items-center justify-center p-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl shadow-slate-900/20 p-10 max-w-sm w-full text-center">
        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={24} className="text-green-600" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Account created!</h2>
        <p className="text-slate-500 text-sm mb-6">
          Your <span className="font-medium text-slate-700 capitalize">{form.role}</span> account is ready.
        </p>
        <Link href="/" className="btn-primary w-full">
          Go to Login <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  )

  return (
    <div className="auth-bg min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex items-center gap-2 mb-7">
          <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center">
            <Activity size={14} className="text-white" />
          </div>
          <span className="text-white font-semibold tracking-tight">MediBook</span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xl shadow-slate-900/20 p-8">
          <h2 className="text-xl font-semibold text-slate-900 mb-1">Create an account</h2>
          <p className="text-slate-500 text-sm mb-7">Join MediBook to get started</p>

          {apiError && (
            <div className="p-3 mb-6 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Full Name</label>
              <input
                value={form.name}
                onChange={set('name')}
                placeholder="Jane Doe"
                className={`field-input ${errors.name ? 'error' : ''}`}
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="you@clinic.com"
                className={`field-input ${errors.email ? 'error' : ''}`}
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">I am a</label>
              <select
                value={form.role}
                onChange={set('role')}
                className={`field-input ${errors.role ? 'error' : ''}`}
              >
                <option value="">Select role...</option>
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </select>
              {errors.role && <p className="text-xs text-red-500 mt-1">{errors.role}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={set('password')}
                placeholder="Minimum 8 characters"
                className={`field-input ${errors.password ? 'error' : ''}`}
              />
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Confirm Password</label>
              <input
                type="password"
                value={form.confirm}
                onChange={set('confirm')}
                placeholder="Re-enter password"
                className={`field-input ${errors.confirm ? 'error' : ''}`}
              />
              {errors.confirm && <p className="text-xs text-red-500 mt-1">{errors.confirm}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-1 disabled:opacity-50">
              {loading ? 'Creating...' : 'Create Account'} 
              {!loading && <ArrowRight size={14} />}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            Already have an account?{' '}
            <Link href="/" className="text-sky-600 font-medium hover:text-sky-700 inline-flex items-center gap-1">
              <ArrowLeft size={12} /> Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
