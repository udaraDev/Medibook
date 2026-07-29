'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Activity, Menu, X, LogOut, User, Stethoscope, Shield } from 'lucide-react'

interface NavbarProps {
  role?: 'patient' | 'doctor' | 'admin'
  userName?: string
}

const patientLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/appointments', label: 'My Appointments' },
  { href: '/records', label: 'My Records' },
]

const doctorLinks = [
  { href: '/doctor/sessions', label: 'My Sessions' },
]

const adminLinks = [
  { href: '/admin/sessions', label: 'Manage Sessions' },
  { href: '/admin/staff', label: 'Manage Staff' },
  { href: '/admin/report', label: 'Reports' },
]

const roleIcons = {
  patient: <User size={14} />,
  doctor: <Stethoscope size={14} />,
  admin: <Shield size={14} />,
}

export default function Navbar({ role = 'patient', userName = 'User' }: NavbarProps) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  const links = role === 'doctor' ? doctorLinks : role === 'admin' ? adminLinks : patientLinks

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/8">
      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-teal flex items-center justify-center">
              <Activity size={18} className="text-white" />
            </div>
            <span className="text-white font-semibold text-xl tracking-tight">MediBook</span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg text-base font-medium transition-all duration-150 ${
                  pathname === link.href
                    ? 'bg-teal/15 text-teal'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* User Info + Logout */}
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/8">
              <span className="text-teal">{roleIcons[role]}</span>
              <span className="text-base text-slate-300">{userName}</span>
              <span className="text-xs px-1.5 py-0.5 rounded bg-teal/15 text-teal capitalize font-medium">{role}</span>
            </div>
            <Link
              href="/"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-base text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/8 px-4 py-3 space-y-1 bg-navy/95 backdrop-blur-lg">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`block px-4 py-2.5 rounded-lg text-base font-medium transition-colors ${
                pathname === link.href
                  ? 'bg-teal/15 text-teal'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-white/8 flex items-center justify-between">
            <div className="flex items-center gap-2 text-base text-slate-400">
              <span>{userName}</span>
              <span className="text-xs px-1.5 py-0.5 rounded bg-teal/15 text-teal capitalize">{role}</span>
            </div>
            <Link href="/" className="text-base text-slate-400 hover:text-red-400 flex items-center gap-1.5">
              <LogOut size={16} /> Logout
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
