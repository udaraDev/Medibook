'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Activity, Eye, EyeOff, CheckCircle } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

interface FormData {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  phone: string
  dob: string
}

interface FormErrors {
  fullName?: string
  email?: string
  password?: string
  confirmPassword?: string
  phone?: string
  dob?: string
}

export default function RegisterPage() {
  const [form, setForm] = useState<FormData>({
    fullName: '', email: '', password: '', confirmPassword: '', phone: '', dob: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  const validate = (): FormErrors => {
    const e: FormErrors = {}
    if (!form.fullName.trim()) e.fullName = 'Full name is required.'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email address.'
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters.'
    if (form.confirmPassword !== form.password) e.confirmPassword = 'Passwords do not match.'
    if (!form.phone.match(/^\+?[\d\s\-()]{7,15}$/)) e.phone = 'Enter a valid phone number.'
    if (!form.dob) e.dob = 'Date of birth is required.'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length === 0) {
      setApiError('')
      setLoading(true)
      try {
        await api.post('/auth/register', {
          name: form.fullName,
          email: form.email,
          password: form.password,
          phone: form.phone,
          dob: form.dob
        })
        setSubmitted(true)
      } catch (err) {
        setApiError(errMsg(err))
      } finally {
        setLoading(false)
      }
    }
  }

  const handleChange = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  const fields = [
    { key: 'fullName' as const, label: 'Full Name', type: 'text', placeholder: 'Jane Doe' },
    { key: 'email' as const, label: 'Email Address', type: 'email', placeholder: 'jane@example.com' },
    { key: 'phone' as const, label: 'Phone Number', type: 'tel', placeholder: '+1 555 000 0000' },
    { key: 'dob' as const, label: 'Date of Birth', type: 'date', placeholder: '' },
  ]

  if (submitted) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center px-4">
        <div className="glass-strong rounded-2xl p-10 max-w-sm w-full text-center animate-fade-in">
          <CheckCircle size={48} className="text-teal mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Account Created!</h2>
          <p className="text-slate-400 text-sm mb-6">Welcome to MediBook, {form.fullName}. You can now log in.</p>
          <Link href="/" className="block w-full gradient-teal text-white font-semibold py-3 rounded-xl text-center hover:scale-[1.02] transition-transform">
            Go to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-navy relative overflow-hidden flex items-center justify-center px-4 py-12">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-64 bg-teal/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md glass-strong rounded-2xl p-8 animate-fade-in">
        {/* Brand */}
        <div className="text-center mb-7">
          <Link href="/" className="inline-flex items-center justify-center w-12 h-12 rounded-xl gradient-teal mb-3 teal-glow">
            <Activity size={22} className="text-white" />
          </Link>
          <h1 className="text-xl font-bold text-white">MediBook</h1>
          <p className="text-slate-400 text-sm mt-1">Create your patient account</p>
        </div>

        {/* Progress hint */}
        <div className="flex items-center gap-2 mb-6">
          <div className="flex-1 h-1 rounded-full bg-teal" />
          <span className="text-xs text-teal font-medium">Personal Details</span>
          <div className="flex-1 h-1 rounded-full bg-white/10" />
          <span className="text-xs text-slate-500">Verification</span>
          <div className="flex-1 h-1 rounded-full bg-white/10" />
          <span className="text-xs text-slate-500">Done</span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {fields.map(({ key, label, type, placeholder }) => (
            <div key={key} className="space-y-1.5">
              <label htmlFor={key} className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</label>
              <input
                id={key}
                type={type}
                value={form[key]}
                onChange={handleChange(key)}
                placeholder={placeholder}
                className={`input-field ${errors[key] ? 'border-red-500/60 focus:border-red-500/80' : ''}`}
              />
              {errors[key] && <p className="text-xs text-red-400 mt-1">{errors[key]}</p>}
            </div>
          ))}

          {/* Password */}
          <div className="space-y-1.5">
            <label htmlFor="password" className="text-xs font-medium text-slate-400 uppercase tracking-wider">Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange('password')}
                placeholder="Min. 8 characters"
                className={`input-field pr-11 ${errors.password ? 'border-red-500/60' : ''}`}
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-400">{errors.password}</p>}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label htmlFor="confirmPassword" className="text-xs font-medium text-slate-400 uppercase tracking-wider">Confirm Password</label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={handleChange('confirmPassword')}
                placeholder="Repeat your password"
                className={`input-field pr-11 ${errors.confirmPassword ? 'border-red-500/60' : ''}`}
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.confirmPassword && <p className="text-xs text-red-400">{errors.confirmPassword}</p>}
          </div>

          {apiError && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm text-center">{apiError}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full gradient-teal text-white font-semibold py-3 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-transform duration-150 teal-glow-sm mt-2 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-5">
          Already have an account?{' '}
          <Link href="/" className="text-teal hover:text-teal-400 font-medium transition-colors">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
