'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Activity, Eye, EyeOff, User, Stethoscope, Shield, ArrowRight } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

const DEMOS = [
  { role: 'Patient',  email: 'kamal@example.com',    password: 'Patient@123', icon: <User size={13} />,        href: '/dashboard',       color: 'text-sky-600  bg-sky-50   border-sky-200   hover:border-sky-400' },
  { role: 'Doctor',   email: 'dr.silva@medibook.lk', password: 'Doctor@123',  icon: <Stethoscope size={13} />, href: '/doctor/sessions', color: 'text-teal-600 bg-teal-50  border-teal-200  hover:border-teal-400' },
  { role: 'Admin',    email: 'admin@medibook.lk',    password: 'Admin@123',   icon: <Shield size={13} />,      href: '/admin/sessions',  color: 'text-violet-600 bg-violet-50 border-violet-200 hover:border-violet-400' },
]

export default function LoginPage() {
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [active, setActive]   = useState<string | null>(null)
  const [error, setError]     = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const fillDemo = (d: typeof DEMOS[0]) => {
    setEmail(d.email); setPassword(d.password); setActive(d.role)
    setError(null)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('medibook_auth', JSON.stringify(data))
      
      // Redirect based on role
      if (data.user.role === 'admin') router.push('/admin/sessions')
      else if (data.user.role === 'doctor') router.push('/doctor/sessions')
      else router.push('/dashboard')
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-bg flex min-h-screen">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[35rem] flex-shrink-0 p-12 lg:p-16">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-sky-500 flex items-center justify-center">
            <Activity size={16} className="text-white" />
          </div>
          <span className="text-white font-semibold text-lg tracking-tight">MediBook</span>
        </div>

        <div>
          <p className="text-white/30 text-xs uppercase tracking-widest font-semibold mb-4">Trusted by clinics everywhere</p>
          <h1 className="text-white text-4xl font-bold leading-tight mb-4 whitespace-nowrap">
            Modern care,<br />seamlessly managed.
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
            Book appointments, access records, and manage your clinic from a single platform built for patients, doctors, and administrators.
          </p>
        </div>

        <div className="flex items-center gap-6">
          {['10k+ Patients', '500+ Doctors', '98% Uptime'].map(s => (
            <div key={s} className="text-center">
              <p className="text-white font-semibold text-sm">{s.split(' ')[0]}</p>
              <p className="text-slate-500 text-xs">{s.split(' ').slice(1).join(' ')}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — card */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile brand */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center">
              <Activity size={14} className="text-white" />
            </div>
            <span className="text-white font-semibold tracking-tight">MediBook</span>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xl shadow-slate-900/20 p-8">
            <h2 className="text-xl font-semibold text-slate-900 mb-1">Sign in</h2>
            <p className="text-slate-500 text-sm mb-7">Enter your credentials to continue</p>

            {error && (
              <div className="p-3 mb-6 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@clinic.com"
                  className="field-input"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-600">Password</label>
                  <button type="button" className="text-xs text-sky-600 hover:text-sky-700 font-medium">Forgot?</button>
                </div>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="field-input pr-9"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label={showPass ? 'Hide' : 'Show'}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full mt-1 disabled:opacity-50"
              >
                {loading ? 'Signing in...' : 'Continue'}
                {!loading && <ArrowRight size={14} />}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-5">
              No account?{' '}
              <Link href="/register" className="text-sky-600 font-medium hover:text-sky-700">Register</Link>
            </p>

            {/* Demo access */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <p className="text-xs text-slate-400 text-center mb-3">Try a demo role</p>
              <div className="flex gap-2">
                {DEMOS.map(d => (
                  <button
                    key={d.role}
                    onClick={() => fillDemo(d)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-semibold transition-all ${d.color} ${active === d.role ? 'ring-2 ring-offset-1 ring-sky-400' : ''}`}
                  >
                    {d.icon}
                    {d.role}
                  </button>
                ))}
              </div>
              {active && (
                <p className="text-xs text-slate-400 text-center mt-2">
                  Ready as <strong className="text-slate-600">{active}</strong> — click Continue
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
