'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Activity, Calendar, FileText, LayoutDashboard,
  Stethoscope, Users, BarChart3, CalendarPlus,
  LogOut, Menu, ChevronRight,
} from 'lucide-react'

type Role = 'patient' | 'doctor' | 'admin'

interface NavItem { label: string; href: string; icon: React.ReactNode }

const NAV: Record<Role, NavItem[]> = {
  patient: [
    { label: 'Dashboard',       href: '/dashboard',    icon: <LayoutDashboard size={16} /> },
    { label: 'My Appointments', href: '/appointments', icon: <Calendar size={16} /> },
    { label: 'Medical Records', href: '/records',      icon: <FileText size={16} /> },
  ],
  doctor: [
    { label: 'My Sessions', href: '/doctor/sessions', icon: <Stethoscope size={16} /> },
  ],
  admin: [
    { label: 'Sessions', href: '/admin/sessions', icon: <CalendarPlus size={16} /> },
    { label: 'Staff',    href: '/admin/staff',    icon: <Users size={16} /> },
    { label: 'Report',   href: '/admin/report',   icon: <BarChart3 size={16} /> },
  ],
}

const ROLE_LABEL: Record<Role, string> = {
  patient: 'Patient Portal',
  doctor:  'Doctor Portal',
  admin:   'Admin Portal',
}

const ROLE_COLOR: Record<Role, string> = {
  patient: 'bg-sky-500',
  doctor:  'bg-teal-500',
  admin:   'bg-violet-500',
}

interface AppShellProps {
  role: Role
  userName: string
  pageTitle: string
  breadcrumb?: string
  children: React.ReactNode
}

export default function AppShell({ role, userName, pageTitle, breadcrumb, children }: AppShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navItems = NAV[role]

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-white/8">
        <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center flex-shrink-0">
          <Activity size={16} className="text-white" />
        </div>
        <span className="font-semibold text-white text-lg tracking-tight">MediBook</span>
      </div>

      {/* Role badge */}
      <div className="px-4 pt-4 pb-2">
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest px-2.5 py-1 rounded-md text-white/70 ${ROLE_COLOR[role]}/20`}>
          {ROLE_LABEL[role]}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 pt-1 space-y-0.5" aria-label="Main navigation">
        {navItems.map(item => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                active
                  ? 'bg-sky-500 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/8'
              }`}
            >
              <span className={active ? 'text-white' : 'text-slate-500'}>{item.icon}</span>
              {item.label}
              {active && <ChevronRight size={12} className="ml-auto opacity-60" />}
            </Link>
          )
        })}
      </nav>

      {/* User */}
      <div className="p-3 mt-auto border-t border-white/8">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group">
          <div className={`w-8 h-8 rounded-full ${ROLE_COLOR[role]} flex items-center justify-center flex-shrink-0`}>
            <span className="text-white font-semibold text-xs">{userName.charAt(0)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-[15px] font-medium truncate">{userName}</p>
            <p className="text-slate-500 text-xs capitalize">{role}</p>
          </div>
          <button type="button" onClick={() => { localStorage.removeItem('medibook_auth'); router.replace('/') }} aria-label="Log out" className="text-slate-400 hover:text-red-400 transition-colors p-2">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 flex-shrink-0 bg-[#0f172a]">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="w-64 bg-[#0f172a] flex flex-col h-full shadow-2xl">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-4 px-6 h-14 bg-surface border-b border-border flex-shrink-0">
          <button
            className="md:hidden text-foreground-muted hover:text-foreground"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-foreground-subtle">{ROLE_LABEL[role]}</span>
            {breadcrumb && (
              <>
                <ChevronRight size={13} className="text-foreground-subtle" />
                <span className="text-foreground-subtle">{breadcrumb}</span>
              </>
            )}
            <ChevronRight size={13} className="text-foreground-subtle" />
            <span className="font-medium text-foreground">{pageTitle}</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
