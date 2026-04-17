'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Copy, Zap, X, FileText, Search } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Template { _id: string; name: string; subject: string; body: string; niche?: string; tone?: string; isAIGenerated: boolean; usageCount: number; updatedAt: string }

export function TemplatesClient({ templates }: { templates: Template[] }) {
  const router = useRouter()
  const [editing, setEditing] = useState<Template | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [search, setSearch] = useState('')
  const [preview, setPreview] = useState<Template | null>(null)

  const filtered = templates.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.subject.toLowerCase().includes(search.toLowerCase()) ||
    (t.niche || '').toLowerCase().includes(search.toLowerCase())
  )

  async function deleteTemplate(id: string) {
    if (!confirm('Delete this template?')) return
    await fetch(`/api/templates/${id}`, { method: 'DELETE' })
    toast.success('Template deleted')
    router.refresh()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Templates</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{templates.length} email templates</p>
        </div>
        <div className="flex gap-2">
          <a href="/dashboard/ai-generator" className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-accent text-sm font-medium transition-colors">
            <Zap className="w-4 h-4 text-primary" /> Generate with AI
          </a>
          <button onClick={() => setShowNew(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90">
            <Plus className="w-4 h-4" /> New Template
          </button>
        </div>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search templates..."
          className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 rounded-xl border border-dashed border-border">
          <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="text-muted-foreground">No templates yet</p>
          <button onClick={() => setShowNew(true)} className="text-primary text-sm hover:underline mt-1">Create your first template</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(t => (
            <div key={t._id} className="rounded-xl border border-border bg-card p-4 flex flex-col gap-3 hover:shadow-md hover:shadow-primary/5 transition-all">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <h3 className="font-medium text-sm truncate">{t.name}</h3>
                    {t.isAIGenerated && (
                      <span className="text-xs px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 shrink-0">AI</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{t.subject}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">{t.body}</p>
              <div className="flex items-center justify-between pt-1 border-t border-border/50">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {t.niche && <span className="px-1.5 py-0.5 rounded bg-muted">{t.niche}</span>}
                  <span>{t.usageCount} uses</span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setPreview(t)} className="p-1.5 rounded hover:bg-accent transition-colors text-muted-foreground hover:text-foreground" title="Preview">
                    <FileText className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => { navigator.clipboard.writeText(`Subject: ${t.subject}\n\n${t.body}`); toast.success('Copied!') }}
                    className="p-1.5 rounded hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setEditing(t)} className="p-1.5 rounded hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteTemplate(t._id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {(showNew || editing) && (
        <TemplateModal template={editing} onClose={() => { setShowNew(false); setEditing(null) }} onSave={() => { setShowNew(false); setEditing(null); router.refresh() }} />
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-xl w-full max-w-xl shadow-2xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="font-semibold">{preview.name}</h3>
              <button onClick={() => setPreview(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3">
              <div><p className="text-xs text-muted-foreground font-medium mb-1">Subject</p><p className="text-sm font-medium">{preview.subject}</p></div>
              <div><p className="text-xs text-muted-foreground font-medium mb-1">Body</p><pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed">{preview.body}</pre></div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function TemplateModal({ template, onClose, onSave }: { template: Template | null; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({ name: template?.name || '', subject: template?.subject || '', body: template?.body || '', niche: template?.niche || '' })
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!form.name || !form.subject || !form.body) { toast.error('Fill in all required fields'); return }
    setSaving(true)
    try {
      await fetch(template ? `/api/templates/${template._id}` : '/api/templates', {
        method: template ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      toast.success(template ? 'Template updated' : 'Template created')
      onSave()
    } catch { toast.error('Failed') } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-xl w-full max-w-2xl shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="font-semibold">{template ? 'Edit Template' : 'New Template'}</h3>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Template Name *</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. SaaS Outreach v1"
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Subject Line *</label>
              <input value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} placeholder="Quick question about {{company}}"
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Niche</label>
              <input value={form.niche} onChange={e => setForm(p => ({ ...p, niche: e.target.value }))} placeholder="SaaS, E-commerce..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Body *</label>
            <p className="text-xs text-muted-foreground/70 mb-2">Use: {`{{firstName}}, {{company}}, {{title}}, {{niche}}`}</p>
            <textarea value={form.body} onChange={e => setForm(p => ({ ...p, body: e.target.value }))} rows={10} placeholder="Hi {{firstName}},..."
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none font-mono" />
          </div>
        </div>
        <div className="flex justify-end gap-2 p-5 pt-0">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-accent transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="px-4 py-2 text-sm rounded-lg gradient-primary text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
            {saving ? 'Saving...' : 'Save Template'}
          </button>
        </div>
      </div>
    </div>
  )
}
