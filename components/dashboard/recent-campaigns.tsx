'use client'

import Link from 'next/link'
import { cn, getStatusColor } from '@/lib/utils'
import { ArrowRight, Plus, Upload, Zap, Send } from 'lucide-react'

export function RecentCampaigns({ campaigns }: { campaigns: any[] }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Recent Campaigns</h3>
        <Link href="/dashboard/campaigns" className="text-xs text-primary hover:underline flex items-center gap-1">
          View all <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
      {campaigns.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-muted-foreground">No campaigns yet</p>
          <Link href="/dashboard/campaigns/new" className="text-xs text-primary hover:underline mt-1 inline-block">
            Create your first
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {campaigns.map((c: any) => (
            <Link key={c._id} href={`/dashboard/campaigns/${c._id}`} className="block">
              <div className="flex items-center justify-between hover:bg-accent/50 rounded-lg p-2 -mx-2 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{c.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.stats?.sent || 0} sent</p>
                </div>
                <span className={cn('text-xs px-2 py-0.5 rounded-full border shrink-0 ml-2', getStatusColor(c.status))}>
                  {c.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export function QuickActions() {
  const actions = [
    { label: 'New Campaign', href: '/dashboard/campaigns/new', icon: Send, color: 'text-emerald-400', bg: 'bg-emerald-500/10 hover:bg-emerald-500/20' },
    { label: 'Add Leads', href: '/dashboard/leads?action=add', icon: Plus, color: 'text-blue-400', bg: 'bg-blue-500/10 hover:bg-blue-500/20' },
    { label: 'Import CSV', href: '/dashboard/leads?action=import', icon: Upload, color: 'text-yellow-400', bg: 'bg-yellow-500/10 hover:bg-yellow-500/20' },
    { label: 'Generate Email', href: '/dashboard/ai-generator', icon: Zap, color: 'text-violet-400', bg: 'bg-violet-500/10 hover:bg-violet-500/20' },
  ]
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {actions.map(a => (
        <Link key={a.label} href={a.href} className={cn('flex items-center gap-3 p-3 rounded-xl border border-border transition-all hover:shadow-sm cursor-pointer', a.bg)}>
          <div className={cn('w-8 h-8 rounded-lg bg-background/50 flex items-center justify-center shrink-0')}>
            <a.icon className={cn('w-4 h-4', a.color)} />
          </div>
          <span className="text-sm font-medium">{a.label}</span>
        </Link>
      ))}
    </div>
  )
}
