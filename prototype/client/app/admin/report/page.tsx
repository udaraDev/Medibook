'use client'

import Navbar from '@/components/navbar'
import { useState, useEffect } from 'react'
import { BarChart3, Calendar, Ticket, TrendingUp, Download, AlertTriangle } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

function StatCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="glass rounded-2xl p-6 border border-teal/10 teal-glow relative overflow-hidden">
      <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-teal/5" />
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-teal/15 border border-teal/20 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <p className="text-4xl font-bold text-white mb-1">{value}</p>
      <p className="text-sm font-medium text-slate-300">{label}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  )
}

function UtilBar({ pct }: { pct: number }) {
  const color = pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444'
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs font-semibold w-9 text-right" style={{ color }}>{pct}%</span>
    </div>
  )
}

export default function AdminReportPage() {
  const [report, setReport] = useState<any>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  
  const [user, setUser] = useState<{name: string, role: string} | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    
    api.get('/admin/report')
      .then(({ data }) => setReport(data))
      .catch(err => setErrorMsg(errMsg(err)))
  }, [])

  const sessions = report?.sessions || []
  const totalSessions = sessions.length
  const totalBookings = sessions.reduce((s: number, c: any) => s + c.booked, 0)
  const totalCapacity = sessions.reduce((s: number, c: any) => s + c.capacity, 0)
  const avgUtil = totalCapacity > 0 ? Math.round((totalBookings / totalCapacity) * 100) : 0

  const handleDownload = () => {
    if (!report) return
    const headers = ['Doctor', 'Date', 'Time', 'Capacity', 'Booked', 'Utilisation %']
    const rows = sessions.map((s: any) => [
      s.doctor, s.date, s.startTime,
      s.capacity, s.booked,
      s.utilisation,
    ])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'medibook-report.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  if (!report && !errorMsg) return <div className="min-h-screen bg-navy flex items-center justify-center text-white">Loading...</div>

  return (
    <div className="min-h-screen bg-navy">
      <Navbar role={user?.role || 'admin'} userName={user?.name || 'Loading...'} />

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {errorMsg && (
          <div className="p-3 mb-6 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm animate-fade-in">
            {errorMsg}
          </div>
        )}
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-teal flex items-center justify-center">
              <BarChart3 size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Clinic Report</h1>
              <p className="text-slate-400 text-sm">Session utilisation overview</p>
            </div>
          </div>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-teal/30 text-teal hover:bg-teal/10 transition-colors text-sm font-medium"
          >
            <Download size={14} />
            Download CSV
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10 animate-fade-in">
          <StatCard
            icon={<Calendar size={18} className="text-teal" />}
            label="Total Sessions"
            value={String(totalSessions)}
            sub={`${sessions.filter(s => s.status === 'open').length} currently open`}
          />
          <StatCard
            icon={<Ticket size={18} className="text-teal" />}
            label="Total Bookings"
            value={String(totalBookings)}
            sub={`Across ${totalSessions} sessions`}
          />
          <StatCard
            icon={<TrendingUp size={18} className="text-teal" />}
            label="Avg. Utilisation Rate"
            value={`${avgUtil}%`}
            sub={`${totalCapacity} total capacity`}
          />
        </div>

        {/* Detailed Table */}
        <h2 className="text-lg font-semibold text-white mb-4 animate-fade-in">Session Details</h2>
        <div className="glass rounded-2xl border border-white/8 overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8 text-left">
                  {['Doctor', 'Date', 'Time', 'Capacity', 'Booked', 'Utilisation'].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sessions.map((session: any, i: number) => {
                  const util = session.utilisation
                  return (
                    <tr key={session.id} className={`hover:bg-white/3 transition-colors animate-fade-in-up stagger-${Math.min(i + 1, 5)}`}>
                      <td className="px-5 py-4 font-medium text-white whitespace-nowrap">{session.doctor}</td>
                      <td className="px-5 py-4 text-slate-400 whitespace-nowrap">{session.date}</td>
                      <td className="px-5 py-4 text-slate-400 whitespace-nowrap">{session.startTime}</td>
                      <td className="px-5 py-4 text-slate-400 text-center">{session.capacity}</td>
                      <td className="px-5 py-4 text-slate-400 text-center">{session.booked}</td>
                      <td className="px-5 py-4 min-w-36">
                        <UtilBar pct={util} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-5 mt-4 animate-fade-in">
          {[['#ef4444', 'Below 50%'], ['#f59e0b', '50–80%'], ['#22c55e', 'Above 80%']].map(([color, label]) => (
            <div key={label} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ background: color }} />
              <span className="text-xs text-slate-500">{label}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
