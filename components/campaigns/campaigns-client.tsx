'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { Plus, Play, Pause, Trash2, BarChart2, Send, Clock, CheckCircle, X } from 'lucide-react'
import { cn, getStatusColor, formatPercent } from '@/lib/utils'

interface Campaign {
  _id: string; name: string; status: string; leadIds: string[]
  stats: { total: number; sent: number; opened: number; clicked: number; failed: number }
  scheduledAt?: string; createdAt: string; templateId: string
}
interface Template { _id: string; name: string; subject: string }

export function CampaignsClient({ campaigns, templates }: { campaigns: Campaign[]; templates: Template[] }) {
  const router = useRouter()
  const [showNew, setShowNew] = useState(false)

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/campaigns/${id}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
    toast.success(`Campaign ${status}`)
    router.refresh()
  }

  async function deleteCampaign(id: string) {
    if (!confirm('Delete this campaign?')) return
    await fetch(`/api/campaigns/${id}`, { method: 'DELETE' })
    toast.success('Campaign deleted')
    router.refresh()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Campaigns</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{campaigns.length} campaigns</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90">
          <Plus className="w-4 h-4" /> New Campaign
        </button>
      </div>

      {campaigns.length === 0 ? (
        <div className="text-center py-20 rounded-xl border border-dashed border-border">
          <Send className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="text-muted-foreground">No campaigns yet</p>
          <button onClick={() => setShowNew(true)} className="text-primary text-sm hover:underline mt-1">Create your first campaign</button>
        </div>
      ) : (
        <div className="space-y-3">
          {campaigns.map(c => (
            <div key={c._id} className="rounded-xl border border-border bg-card p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Link href={`/dashboard/campaigns/${c._id}`} className="font-semibold hover:text-primary transition-colors">{c.name}</Link>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full border', getStatusColor(c.status))}>{c.status}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{c.leadIds.length} leads</span>
                  <span>{c.stats.sent} sent</span>
                  <span>{formatPercent(c.stats.opened, c.stats.sent)} opens</span>
                  <span>{formatPercent(c.stats.clicked, c.stats.sent)} clicks</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="hidden sm:block w-32">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>{c.stats.sent}/{c.stats.total}</span>
                  <span>{c.stats.total ? Math.round((c.stats.sent / c.stats.total) * 100) : 0}%</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: c.stats.total ? `${(c.stats.sent / c.stats.total) * 100}%` : '0%' }} />
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Link href={`/dashboard/campaigns/${c._id}`} className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground" title="View details">
                  <BarChart2 className="w-4 h-4" />
                </Link>
                {c.status === 'draft' && (
                  <button onClick={() => updateStatus(c._id, 'active')} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-xs font-medium transition-colors">
                    <Play className="w-3.5 h-3.5" /> Start
                  </button>
                )}
                {c.status === 'active' && (
                  <button onClick={() => updateStatus(c._id, 'paused')} className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                    <Pause className="w-4 h-4" />
                  </button>
                )}
                {c.status === 'paused' && (
                  <button onClick={() => updateStatus(c._id, 'active')} className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                    <Play className="w-4 h-4" />
                  </button>
                )}
                <button onClick={() => deleteCampaign(c._id)} className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-red-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showNew && <NewCampaignModal templates={templates} onClose={() => setShowNew(false)} onSave={() => { setShowNew(false); router.refresh() }} />}
    </div>
  )
}

function NewCampaignModal({ templates, onClose, onSave }: { templates: Template[]; onClose: () => void; onSave: () => void }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    name: '', description: '', templateId: '', leadFilter: 'all',
    delayBetweenEmails: '3000', dailyLimit: '100', trackOpens: true, trackClicks: true,
  })
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  async function handleCreate() {
    if (!form.name || !form.templateId) { toast.error('Fill in required fields'); return }
    setSaving(true)
    try {
      // First get leads
      const leadsRes = await fetch(`/api/leads?status=${form.leadFilter === 'new' ? 'new' : ''}&limit=1000`)
      const leadsData = await leadsRes.json()
      const leadIds = leadsData.leads.map((l: any) => l._id)

      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name, description: form.description, templateId: form.templateId,
          leadIds,
          settings: {
            delayBetweenEmails: parseInt(form.delayBetweenEmails),
            dailyLimit: parseInt(form.dailyLimit),
            trackOpens: form.trackOpens,
            trackClicks: form.trackClicks,
          },
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Campaign created!')
      router.push(`/dashboard/campaigns/${data._id}`)
      onSave()
    } catch (e: any) { toast.error(e.message) } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h3 className="font-semibold">New Campaign</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Step {step} of 2</p>
          </div>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-4">
          {step === 1 && (
            <>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Campaign Name *</label>
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Q3 SaaS Outreach"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Description</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email Template *</label>
                {templates.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No templates yet. <a href="/dashboard/ai-generator" className="text-primary hover:underline">Generate one</a></p>
                ) : (
                  <select value={form.templateId} onChange={e => setForm(p => ({ ...p, templateId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                    <option value="">Select template...</option>
                    {templates.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                  </select>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Lead Selection</label>
                <select value={form.leadFilter} onChange={e => setForm(p => ({ ...p, leadFilter: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                  <option value="all">All leads</option>
                  <option value="new">New leads only</option>
                </select>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Delay Between Emails (ms)</label>
                <select value={form.delayBetweenEmails} onChange={e => setForm(p => ({ ...p, delayBetweenEmails: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                  <option value="1000">1 second (fast)</option>
                  <option value="3000">3 seconds (recommended)</option>
                  <option value="5000">5 seconds (safe)</option>
                  <option value="10000">10 seconds (very safe)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Daily Send Limit</label>
                <input type="number" value={form.dailyLimit} onChange={e => setForm(p => ({ ...p, dailyLimit: e.target.value }))} min={1} max={500}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div className="space-y-3">
                {[{ key: 'trackOpens', label: 'Track email opens' }, { key: 'trackClicks', label: 'Track link clicks' }].map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={(form as any)[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.checked }))} className="w-4 h-4 rounded" />
                    <span className="text-sm">{label}</span>
                  </label>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex justify-between gap-2 p-5 pt-0">
          <button onClick={() => step === 1 ? onClose() : setStep(1)} className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-accent transition-colors">
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          {step === 1 ? (
            <button onClick={() => setStep(2)} disabled={!form.name || !form.templateId} className="px-4 py-2 text-sm rounded-lg gradient-primary text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
              Next →
            </button>
          ) : (
            <button onClick={handleCreate} disabled={saving} className="px-4 py-2 text-sm rounded-lg gradient-primary text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
              {saving ? 'Creating...' : 'Create Campaign'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
