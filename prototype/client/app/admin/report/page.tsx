'use client'

import AppShell from '@/components/app-shell'
import { useState, useEffect } from 'react'
import { Calendar, Ticket, TrendingUp, Download, Activity } from 'lucide-react'
import api, { errMsg } from '@/lib/api'

function UtilBar({ pct }: { pct: number }) {
  const color = pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-amber-400' : 'bg-red-400'
  const text  = pct >= 80 ? 'text-green-700' : pct >= 50 ? 'text-amber-700' : 'text-red-600'
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs font-semibold w-8 text-right ${text}`}>{pct}%</span>
    </div>
  )
}

export default function AdminReportPage() {
  const [reportData, setReportData] = useState<any>(null)
  const [user, setUser] = useState<{name: string, role: string} | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const auth = localStorage.getItem('medibook_auth')
    if (auth) setUser(JSON.parse(auth).user)
    
    api.get('/admin/report')
      .then(res => setReportData(res.data))
      .catch(err => setError(errMsg(err)))
  }, [])

  const sessions = reportData?.sessions || []
  const appointments = reportData?.appointments || {}
  
  const total = sessions.length
  const totalBooked = sessions.reduce((a: number, s: any) => a + s.booked, 0)
  const totalCapacity = sessions.reduce((a: number, s: any) => a + s.capacity, 0)
  const avgUtil = totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 0
  
  // Note: the backend report currently only returns open sessions in its array,
  // but total open sessions matches sessions.length.
  const openCount = sessions.length

  const handleDownload = () => {
    const headers = ['Doctor', 'Date', 'Time', 'Capacity', 'Booked', 'Utilisation %']
    const rows = sessions.map((s: any) => [
      s.doctor || 'Unknown',
      s.date,
      s.startTime,
      s.capacity,
      s.booked,
      s.utilisation
    ])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })),
      download: 'medibook-report.csv',
    })
    a.click(); URL.revokeObjectURL(a.href)
  }

  return (
    <AppShell role="admin" userName={user?.name || 'Loading...'} pageTitle="Clinic Report">
      <div className="p-6 max-w-6xl mx-auto">
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="page-title">Clinic Report</h1>
            <p className="text-sm text-slate-500 mt-0.5">Session utilisation overview</p>
          </div>
          <button onClick={handleDownload} className="btn-ghost text-sm disabled:opacity-50" disabled={!reportData}>
            <Download size={14} /> Download CSV
          </button>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: <Calendar size={17} className="text-sky-600" />,     label: 'Open Sessions',   value: String(openCount),    sub: `out of ${openCount} tracked`, bg: 'bg-sky-50 border-sky-100' },
            { icon: <Activity size={17} className="text-green-600" />,   label: 'Completed Appts', value: String(appointments.completed || 0), sub: `${appointments.booked || 0} pending`, bg: 'bg-green-50 border-green-100' },
            { icon: <Ticket size={17} className="text-violet-600" />,    label: 'Total Bookings',  value: String(totalBooked),  sub: `${totalCapacity} total capacity`, bg: 'bg-violet-50 border-violet-100' },
            { icon: <TrendingUp size={17} className="text-amber-600" />, label: 'Avg. Utilisation', value: `${avgUtil}%`,       sub: 'across all sessions', bg: 'bg-amber-50 border-amber-100' },
          ].map(k => (
            <div key={k.label} className="card p-5 animate-in">
              <div className={`w-9 h-9 rounded-lg border flex items-center justify-center mb-3 ${k.bg}`}>
                {k.icon}
              </div>
              <p className="text-2xl font-bold text-slate-900 leading-none">{k.value}</p>
              <p className="text-xs font-medium text-slate-600 mt-1">{k.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{k.sub}</p>
            </div>
          ))}
        </div>

        {/* Detailed table */}
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">Session Breakdown</h2>
          <div className="flex items-center gap-4">
            {[['bg-red-400', 'Below 50%'], ['bg-amber-400', '50–80%'], ['bg-green-500', 'Above 80%']].map(([c, l]) => (
              <div key={l} className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${c}`} />
                <span className="text-xs text-slate-500">{l}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  {['Doctor', 'Date', 'Time', 'Booked', 'Capacity', 'Utilisation'].map(h => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessions.map((s: any, i: number) => {
                  return (
                    <tr key={s.id} className={`hover:bg-slate-50/70 transition-colors animate-in delay-${Math.min(i + 1, 5) as 1 | 2 | 3 | 4 | 5}`}>
                      <td className="px-4 py-3.5 font-medium text-slate-900 whitespace-nowrap">{s.doctor || 'Unknown'}</td>
                      <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">{s.date}</td>
                      <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">{s.startTime}</td>
                      <td className="px-4 py-3.5 text-slate-700 font-medium text-center">{s.booked}</td>
                      <td className="px-4 py-3.5 text-slate-500 text-center">{s.capacity}</td>
                      <td className="px-4 py-3.5 min-w-[140px]">
                        <UtilBar pct={s.utilisation} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
