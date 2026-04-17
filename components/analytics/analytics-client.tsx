'use client'

import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { TrendingUp, Send, Mail, MousePointer, AlertCircle, Users, Activity } from 'lucide-react'
import { calcPercent } from '@/lib/utils'

export function AnalyticsClient({ chartData, stats, campaignPerf }: {
  chartData: any[]; stats: any; campaignPerf: any[]
}) {
  const openRate = calcPercent(stats.totalOpened, stats.totalSent)
  const clickRate = calcPercent(stats.totalClicked, stats.totalSent)
  const bounceRate = calcPercent(stats.totalBounced, stats.totalSent)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Performance overview across all campaigns</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: 'Total Sent', value: stats.totalSent.toLocaleString(), icon: Send, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Total Opens', value: stats.totalOpened.toLocaleString(), icon: Mail, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Total Clicks', value: stats.totalClicked.toLocaleString(), icon: MousePointer, color: 'text-violet-400', bg: 'bg-violet-500/10' },
          { label: 'Open Rate', value: `${openRate}%`, icon: TrendingUp, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
          { label: 'Click Rate', value: `${clickRate}%`, icon: Activity, color: 'text-pink-400', bg: 'bg-pink-500/10' },
          { label: 'Bounce Rate', value: `${bounceRate}%`, icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* 30-day activity */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="font-semibold mb-4">30-Day Email Activity</h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false}
              tickFormatter={(v, i) => i % 5 === 0 ? v : ''} />
            <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: 12 }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="sent" stroke="#3b82f6" strokeWidth={2} dot={false} name="Sent" />
            <Line type="monotone" dataKey="opened" stroke="#10b981" strokeWidth={2} dot={false} name="Opened" />
            <Line type="monotone" dataKey="clicked" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Clicked" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Campaign performance table */}
      <div className="rounded-xl border border-border bg-card">
        <div className="p-5 border-b border-border">
          <h3 className="font-semibold">Campaign Performance</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                {['Campaign', 'Status', 'Sent', 'Opens', 'Clicks', 'Open Rate'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {campaignPerf.length === 0 && (
                <tr><td colSpan={6} className="text-center py-10 text-muted-foreground text-sm">No campaign data yet</td></tr>
              )}
              {campaignPerf.map((c, i) => (
                <tr key={i} className="data-table-row">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${
                      c.status === 'active' ? 'badge-active' :
                      c.status === 'completed' ? 'badge-completed' :
                      c.status === 'draft' ? 'badge-draft' : 'badge-paused'
                    }`}>{c.status}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{c.sent}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.opened}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.clicked}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden max-w-[80px]">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(c.openRate, 100)}%` }} />
                      </div>
                      <span className="text-xs font-medium">{c.openRate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
