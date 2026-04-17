'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { ArrowLeft, Play, Pause, Send, BarChart2, Users, Mail, MousePointer, AlertCircle, CheckCircle2 } from 'lucide-react'
import { cn, getStatusColor, formatPercent, calcPercent } from '@/lib/utils'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

export function CampaignDetail({ campaign, template, emailLogs }: { campaign: any; template: any; emailLogs: any[] }) {
  const router = useRouter()
  const [launching, setLaunching] = useState(false)
  const [stopping, setStopping] = useState(false)

  const { stats } = campaign
  const openRate = calcPercent(stats.opened, stats.sent)
  const clickRate = calcPercent(stats.clicked, stats.sent)
  const bounceRate = calcPercent(stats.bounced, stats.total)

  async function launchCampaign() {
    setLaunching(true)
    try {
      const res = await fetch(`/api/campaigns/${campaign._id}/send`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Campaign started! Emails are being sent.')
      router.refresh()
    } catch (e: any) { toast.error(e.message) } finally { setLaunching(false) }
  }

  async function toggleStatus(status: 'paused' | 'active') {
    setStopping(true)
    await fetch(`/api/campaigns/${campaign._id}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
    router.refresh()
    setStopping(false)
  }

  const pieData = [
    { name: 'Opened', value: stats.opened, color: '#10b981' },
    { name: 'Sent (not opened)', value: Math.max(0, stats.sent - stats.opened), color: '#6366f1' },
    { name: 'Failed', value: stats.failed, color: '#ef4444' },
  ].filter(d => d.value > 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link href="/dashboard/campaigns" className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground mt-0.5">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{campaign.name}</h1>
              <span className={cn('text-xs px-2 py-0.5 rounded-full border', getStatusColor(campaign.status))}>{campaign.status}</span>
            </div>
            {campaign.description && <p className="text-sm text-muted-foreground mt-1">{campaign.description}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {campaign.status === 'draft' && (
            <button onClick={launchCampaign} disabled={launching}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity">
              {launching ? <><Send className="w-4 h-4 animate-bounce" /> Sending...</> : <><Play className="w-4 h-4" /> Launch Campaign</>}
            </button>
          )}
          {campaign.status === 'active' && (
            <button onClick={() => toggleStatus('paused')} disabled={stopping}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border hover:bg-accent text-sm font-medium transition-colors">
              <Pause className="w-4 h-4" /> Pause
            </button>
          )}
          {campaign.status === 'paused' && (
            <button onClick={() => toggleStatus('active')} disabled={stopping}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity">
              <Play className="w-4 h-4" /> Resume
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Leads', value: stats.total, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Emails Sent', value: stats.sent, icon: Send, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Open Rate', value: `${openRate}%`, sub: `${stats.opened} opens`, icon: Mail, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
          { label: 'Click Rate', value: `${clickRate}%`, sub: `${stats.clicked} clicks`, icon: MousePointer, color: 'text-violet-400', bg: 'bg-violet-500/10' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            {s.sub && <p className="text-xs text-muted-foreground/70 mt-0.5">{s.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Email log */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold">Email Activity</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/20">
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">Recipient</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground hidden sm:table-cell">Subject</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground hidden md:table-cell">Sent</th>
                </tr>
              </thead>
              <tbody>
                {emailLogs.length === 0 && (
                  <tr><td colSpan={4} className="text-center py-10 text-muted-foreground text-sm">No emails sent yet</td></tr>
                )}
                {emailLogs.map(log => (
                  <tr key={log._id} className="data-table-row">
                    <td className="px-4 py-2.5 text-xs">{log.leadEmail}</td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground hidden sm:table-cell truncate max-w-[180px]">{log.subject}</td>
                    <td className="px-4 py-2.5">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full border', getStatusColor(log.status))}>{log.status}</span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground hidden md:table-cell">
                      {log.sentAt ? new Date(log.sentAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pie Chart + Info */}
        <div className="space-y-4">
          {pieData.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-4">
              <h3 className="font-semibold text-sm mb-3">Email Distribution</h3>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={60} innerRadius={35}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                      <span className="text-muted-foreground">{d.name}</span>
                    </div>
                    <span className="font-medium">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <h3 className="font-semibold text-sm">Campaign Settings</h3>
            {[
              { label: 'Template', value: template?.name || 'Unknown' },
              { label: 'Delay', value: `${campaign.settings?.delayBetweenEmails / 1000}s between emails` },
              { label: 'Daily limit', value: `${campaign.settings?.dailyLimit} emails/day` },
              { label: 'Track opens', value: campaign.settings?.trackOpens ? '✓ Enabled' : '✗ Disabled' },
              { label: 'Track clicks', value: campaign.settings?.trackClicks ? '✓ Enabled' : '✗ Disabled' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between text-xs">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium text-right max-w-[140px] truncate">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
