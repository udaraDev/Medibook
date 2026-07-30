'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Activity, Eye, EyeOff, User, Stethoscope, Shield } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  size: 2 + Math.random() * 4,
  duration: 8 + Math.random() * 12,
  delay: Math.random() * 10,
}))

const DEMO_ROLES = [
  { role: 'Patient', email: 'patient@medibook.com', password: 'patient123', icon: <User size={12} />, color: 'bg-blue-500/15 text-blue-300 border-blue-500/20', href: '/dashboard' },
  { role: 'Doctor', email: 'doctor@medibook.com', password: 'doctor123', icon: <Stethoscope size={12} />, color: 'bg-teal/15 text-teal border-teal/20', href: '/doctor/sessions' },
  { role: 'Admin', email: 'admin@medibook.com', password: 'admin123', icon: <Shield size={12} />, color: 'bg-purple-500/15 text-purple-300 border-purple-500/20', href: '/admin/sessions' },
]

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [activeRole, setActiveRole] = useState<string | null>(null)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => { setMounted(true) }, [])

  const handleRoleFill = (roleData: typeof DEMO_ROLES[0]) => {
    setEmail(roleData.email)
    setPassword(roleData.password)
    setActiveRole(roleData.role)
    setError('')
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('medibook_auth', JSON.stringify({ token: data.token, user: data.user }))
      
      if (data.user.role === 'patient') router.push('/dashboard')
      else if (data.user.role === 'doctor') router.push('/doctor/sessions')
      else if (data.user.role === 'admin') router.push('/admin/sessions')
      else router.push('/')
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy relative overflow-hidden flex items-center justify-center px-4">
      {/* Particle Background */}
      {mounted && PARTICLES.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full bg-teal/30 pointer-events-none"
          style={{
            left: p.left,
            bottom: '-10px',
            width: p.size,
            height: p.size,
            animation: `float-up ${p.duration}s ${p.delay}s infinite linear`,
          }}
        />
      ))}

      {/* Background glows */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-teal/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-cyan/5 blur-3xl pointer-events-none" />

      {/* Card */}
      <div className="relative w-full max-w-md glass-strong rounded-2xl p-8 animate-fade-in">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-teal mb-4 teal-glow">
            <Activity size={26} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">MediBook</h1>
          <p className="text-slate-400 text-sm mt-1">Your health, beautifully managed</p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm text-center">{error}</div>}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field pr-11"
                required
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <button type="button" className="text-xs text-teal hover:text-teal-400 transition-colors">
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="block w-full gradient-teal text-white font-semibold py-3 rounded-xl text-center hover:scale-[1.02] active:scale-[0.98] transition-transform duration-150 teal-glow-sm disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-5">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-teal hover:text-teal-400 font-medium transition-colors">
            Create one
          </Link>
        </p>

        {/* Demo Role Badges */}
        <div className="mt-6 pt-5 border-t border-white/8">
          <p className="text-xs text-slate-500 text-center mb-3">Quick demo access</p>
          <div className="flex gap-2 justify-center flex-wrap">
            {DEMO_ROLES.map((r) => (
              <button
                key={r.role}
                onClick={() => handleRoleFill(r)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-150 hover:scale-105 ${r.color} ${activeRole === r.role ? 'ring-1 ring-offset-1 ring-offset-transparent ring-current' : ''}`}
              >
                {r.icon}
                {r.role}
              </button>
            ))}
          </div>
          {activeRole && (
            <p className="text-xs text-slate-500 text-center mt-2">
              Credentials filled for <span className="text-teal">{activeRole}</span> — click Login
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
