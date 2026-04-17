'use client'

import { Users, Send, Mail, TrendingUp, MousePointer, Activity } from 'lucide-react'

interface Stats {
  totalLeads: number
  totalCampaigns: number
  activeCampaigns: number
  totalSent: number
  totalOpened: number
  totalClicked: number
  openRate: number
  clickRate: number
}

export function DashboardStats({ stats }: { stats: Stats }) {
  const cards = [
    { label: 'Total Leads', value: stats.totalLeads.toLocaleString(), icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Emails Sent', value: stats.totalSent.toLocaleString(), icon: Send, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Open Rate', value: `${stats.openRate}%`, icon: Mail, color: 'text-yellow-400', bg: 'bg-yellow-500/10', sub: `${stats.totalOpened} opens` },
    { label: 'Click Rate', value: `${stats.clickRate}%`, icon: MousePointer, color: 'text-violet-400', bg: 'bg-violet-500/10', sub: `${stats.totalClicked} clicks` },
    { label: 'Campaigns', value: stats.totalCampaigns.toString(), icon: Activity, color: 'text-orange-400', bg: 'bg-orange-500/10', sub: `${stats.activeCampaigns} active` },
    { label: 'Conversion', value: stats.totalSent > 0 ? `${((stats.totalClicked / stats.totalSent) * 100).toFixed(1)}%` : '0%', icon: TrendingUp, color: 'text-pink-400', bg: 'bg-pink-500/10' },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map(card => (
        <div key={card.label} className="stat-card">
          <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center mb-3`}>
            <card.icon className={`w-4 h-4 ${card.color}`} />
          </div>
          <p className="text-2xl font-bold">{card.value}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{card.label}</p>
          {card.sub && <p className="text-xs text-muted-foreground/70 mt-0.5">{card.sub}</p>}
        </div>
      ))}
    </div>
  )
}
