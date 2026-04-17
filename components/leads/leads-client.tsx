'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Plus, Upload, Search, Trash2, Edit, Filter, X, Tag, Download, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn, getStatusColor } from '@/lib/utils'

const STATUSES = ['new', 'contacted', 'replied', 'converted', 'unsubscribed', 'bounced']

interface Lead {
  _id: string
  firstName: string
  lastName: string
  email: string
  company?: string
  title?: string
  status: string
  tags: string[]
  createdAt: string
}

interface Props {
  leads: Lead[]
  total: number
  page: number
  allTags: string[]
  filters: { q?: string; status?: string; tag?: string }
}

export function LeadsClient({ leads, total, page, allTags, filters }: Props) {
  const router = useRouter()
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [showAddModal, setShowAddModal] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [search, setSearch] = useState(filters.q || '')
  const [deleting, setDeleting] = useState(false)

  const totalPages = Math.ceil(total / 50)

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams()
    if (filters.q) params.set('q', filters.q)
    if (filters.status) params.set('status', filters.status)
    if (filters.tag) params.set('tag', filters.tag)
    if (value) params.set(key, value)
    else params.delete(key)
    params.set('page', '1')
    router.push(`/dashboard/leads?${params.toString()}`)
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    updateFilter('q', search)
  }

  function toggleSelect(id: string) {
    setSelected(s => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  }

  function toggleSelectAll() {
    if (selected.size === leads.length) setSelected(new Set())
    else setSelected(new Set(leads.map(l => l._id)))
  }

  async function deleteSelected() {
    if (!selected.size) return
    if (!confirm(`Delete ${selected.size} lead(s)?`)) return
    setDeleting(true)
    try {
      await fetch('/api/leads/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selected) }),
      })
      toast.success(`Deleted ${selected.size} leads`)
      setSelected(new Set())
      router.refresh()
    } catch {
      toast.error('Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  async function deleteLead(id: string) {
    if (!confirm('Delete this lead?')) return
    await fetch(`/api/leads/${id}`, { method: 'DELETE' })
    toast.success('Lead deleted')
    router.refresh()
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Leads</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{total.toLocaleString()} total leads</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowImportModal(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-accent text-sm font-medium transition-colors">
            <Upload className="w-4 h-4" /> Import CSV
          </button>
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> Add Lead
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <form onSubmit={handleSearch} className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search leads..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </form>
        <select
          value={filters.status || ''}
          onChange={e => updateFilter('status', e.target.value)}
          className="px-3 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        {allTags.length > 0 && (
          <select
            value={filters.tag || ''}
            onChange={e => updateFilter('tag', e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="">All tags</option>
            {allTags.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        )}
        {(filters.q || filters.status || filters.tag) && (
          <button onClick={() => router.push('/dashboard/leads')} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <X className="w-3.5 h-3.5" /> Clear
          </button>
        )}

        {selected.size > 0 && (
          <button onClick={deleteSelected} disabled={deleting} className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-lg bg-destructive/10 text-red-400 hover:bg-destructive/20 text-sm font-medium transition-colors">
            <Trash2 className="w-4 h-4" /> Delete {selected.size}
          </button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="w-10 px-4 py-3">
                  <input type="checkbox" checked={selected.size === leads.length && leads.length > 0} onChange={toggleSelectAll} className="rounded" />
                </th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Name</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Email</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Company</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Tags</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="w-20 px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-muted-foreground">
                    No leads found.{' '}
                    <button onClick={() => setShowAddModal(true)} className="text-primary hover:underline">Add your first lead</button>
                  </td>
                </tr>
              )}
              {leads.map(lead => (
                <tr key={lead._id} className="data-table-row">
                  <td className="px-4 py-3">
                    <input type="checkbox" checked={selected.has(lead._id)} onChange={() => toggleSelect(lead._id)} className="rounded" />
                  </td>
                  <td className="px-4 py-3 font-medium">{lead.firstName} {lead.lastName}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{lead.email}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{lead.company || '—'}</td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {lead.tags.slice(0, 2).map(t => (
                        <span key={t} className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{t}</span>
                      ))}
                      {lead.tags.length > 2 && <span className="text-xs text-muted-foreground">+{lead.tags.length - 2}</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('text-xs px-2 py-0.5 rounded-full border', getStatusColor(lead.status))}>{lead.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setEditingLead(lead)} className="p-1.5 rounded hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => deleteLead(lead._id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-red-400">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => router.push(`/dashboard/leads?page=${page - 1}`)}
                className="p-1.5 rounded border border-border hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => router.push(`/dashboard/leads?page=${page + 1}`)}
                className="p-1.5 rounded border border-border hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || editingLead) && (
        <LeadModal
          lead={editingLead}
          onClose={() => { setShowAddModal(false); setEditingLead(null) }}
          onSave={() => { setShowAddModal(false); setEditingLead(null); router.refresh() }}
        />
      )}

      {/* Import Modal */}
      {showImportModal && (
        <ImportModal
          onClose={() => setShowImportModal(false)}
          onImport={() => { setShowImportModal(false); router.refresh() }}
        />
      )}
    </div>
  )
}

function LeadModal({ lead, onClose, onSave }: { lead: Lead | null; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    firstName: lead?.firstName || '',
    lastName: lead?.lastName || '',
    email: lead?.email || '',
    company: lead?.company || '',
    title: lead?.title || '',
    status: lead?.status || 'new',
    tags: lead?.tags?.join(', ') || '',
  })
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      const body = { ...form, tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [] }
      const res = await fetch(lead ? `/api/leads/${lead._id}` : '/api/leads', {
        method: lead ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed')
      }
      toast.success(lead ? 'Lead updated' : 'Lead added')
      onSave()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="font-semibold">{lead ? 'Edit Lead' : 'Add Lead'}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 grid grid-cols-2 gap-4">
          {[
            { key: 'firstName', label: 'First Name', required: true },
            { key: 'lastName', label: 'Last Name' },
            { key: 'email', label: 'Email', required: true, type: 'email', span: true },
            { key: 'company', label: 'Company' },
            { key: 'title', label: 'Job Title' },
            { key: 'tags', label: 'Tags (comma separated)', span: true },
          ].map(f => (
            <div key={f.key} className={f.span ? 'col-span-2' : ''}>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground">{f.label}</label>
              <input
                type={f.type || 'text'}
                required={f.required}
                value={(form as any)[f.key]}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium mb-1.5 text-muted-foreground">Status</label>
            <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 p-5 pt-0">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-accent transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="px-4 py-2 text-sm rounded-lg gradient-primary text-white hover:opacity-90 transition-opacity disabled:opacity-50">
            {saving ? 'Saving...' : 'Save Lead'}
          </button>
        </div>
      </div>
    </div>
  )
}

function ImportModal({ onClose, onImport }: { onClose: () => void; onImport: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState<any[]>([])

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    const text = await f.text()
    const lines = text.split('\n').slice(0, 4)
    setPreview(lines)
  }

  async function handleImport() {
    if (!file) return
    setLoading(true)
    try {
      const text = await file.text()
      const res = await fetch('/api/leads/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv: text }),
      })
      const data = await res.json()
      toast.success(`Imported ${data.imported} leads (${data.skipped} skipped)`)
      onImport()
    } catch {
      toast.error('Import failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="font-semibold">Import Leads from CSV</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="rounded-lg border border-dashed border-border p-6 text-center">
            <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-3">Upload a CSV file with your leads</p>
            <input type="file" accept=".csv" onChange={handleFileChange} className="hidden" id="csv-upload" />
            <label htmlFor="csv-upload" className="px-4 py-2 text-sm rounded-lg border border-border bg-background hover:bg-accent cursor-pointer transition-colors">
              Choose File
            </label>
            {file && <p className="text-xs text-primary mt-2">{file.name}</p>}
          </div>
          <div className="text-xs text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">Expected columns:</p>
            <p>first_name, last_name, email, company, title, tags (optional)</p>
          </div>
          {preview.length > 0 && (
            <div className="rounded-lg bg-muted/30 p-3 overflow-x-auto">
              <p className="text-xs font-medium mb-2">Preview:</p>
              {preview.map((l, i) => <p key={i} className="text-xs text-muted-foreground font-mono truncate">{l}</p>)}
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 p-5 pt-0">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-accent transition-colors">Cancel</button>
          <button onClick={handleImport} disabled={!file || loading} className="px-4 py-2 text-sm rounded-lg gradient-primary text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
            {loading ? 'Importing...' : 'Import Leads'}
          </button>
        </div>
      </div>
    </div>
  )
}
