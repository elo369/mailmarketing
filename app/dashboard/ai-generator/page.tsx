'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Zap, Copy, Save, RefreshCw, ChevronDown, ChevronUp, Sparkles } from 'lucide-react'

const TONES = ['professional', 'casual', 'friendly', 'bold', 'empathetic'] as const
const NICHES = ['SaaS', 'E-commerce', 'Real Estate', 'Marketing Agency', 'Recruiting', 'Consulting', 'Healthcare', 'Finance', 'Education', 'Other']

export default function AIGeneratorPage() {
  const [form, setForm] = useState({ niche: '', offer: '', tone: 'professional' as typeof TONES[number], context: '', variations: '2' })
  const [results, setResults] = useState<{ subject: string; body: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [expanded, setExpanded] = useState<number>(0)
  const [savingIdx, setSavingIdx] = useState<number | null>(null)

  async function generate() {
    if (!form.niche || !form.offer) { toast.error('Fill in niche and offer'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, variations: parseInt(form.variations) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResults(data.emails)
      setExpanded(0)
      toast.success(`Generated ${data.emails.length} email variation(s)`)
    } catch (e: any) {
      toast.error(e.message || 'Generation failed')
    } finally {
      setLoading(false)
    }
  }

  async function saveTemplate(idx: number) {
    setSavingIdx(idx)
    try {
      const email = results[idx]
      const name = `${form.niche} - ${form.tone} - ${new Date().toLocaleDateString()}`
      const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          subject: email.subject,
          body: email.body,
          niche: form.niche,
          tone: form.tone,
          offer: form.offer,
          isAIGenerated: true,
        }),
      })
      if (!res.ok) throw new Error('Save failed')
      toast.success('Template saved!')
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSavingIdx(null)
    }
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Zap className="w-6 h-6 text-primary" /> AI Email Generator
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Generate personalized cold emails using AI in seconds</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            <h3 className="font-semibold text-sm">Campaign Details</h3>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Target Niche *</label>
              <select value={form.niche} onChange={e => setForm(p => ({ ...p, niche: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                <option value="">Select niche...</option>
                {NICHES.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              {form.niche === 'Other' && (
                <input placeholder="Specify niche" value={form.niche === 'Other' ? '' : form.niche}
                  onChange={e => setForm(p => ({ ...p, niche: e.target.value }))}
                  className="mt-2 w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Your Offer / Service *</label>
              <textarea value={form.offer} onChange={e => setForm(p => ({ ...p, offer: e.target.value }))}
                placeholder="e.g. We help SaaS companies increase trial-to-paid conversion by 30% using personalized onboarding sequences"
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none" />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-2">Tone</label>
              <div className="grid grid-cols-3 gap-1.5">
                {TONES.map(t => (
                  <button key={t} onClick={() => setForm(p => ({ ...p, tone: t }))}
                    className={`px-2 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${
                      form.tone === t ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'
                    }`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Extra Context (optional)</label>
              <textarea value={form.context} onChange={e => setForm(p => ({ ...p, context: e.target.value }))}
                placeholder="Any specific pain points, recent industry news, or unique angles..."
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none" />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Variations</label>
              <select value={form.variations} onChange={e => setForm(p => ({ ...p, variations: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                {[1, 2, 3].map(n => <option key={n} value={n}>{n} variation{n > 1 ? 's' : ''}</option>)}
              </select>
            </div>

            <button onClick={generate} disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Generating...' : 'Generate Emails'}
            </button>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">💡 Tips for better results</p>
            <ul className="text-xs text-muted-foreground space-y-1.5">
              <li>• Be specific about your offer and target audience</li>
              <li>• Mention a specific pain point your service solves</li>
              <li>• Use {"{{firstName}}"} and {"{{company}}"} for personalization</li>
            </ul>
          </div>
        </div><li>• Use {"{{firstName}}"} and {"{{company}}"} for personalization</li>


        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {results.length === 0 && !loading && (
            <div className="rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
              <Zap className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">Generated emails will appear here</p>
              <p className="text-xs text-muted-foreground/70 mt-1">Fill in the form and click Generate</p>
            </div>
          )}

          {loading && (
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <RefreshCw className="w-8 h-8 text-primary mx-auto mb-3 animate-spin" />
              <p className="text-sm text-muted-foreground">AI is crafting your emails...</p>
            </div>
          )}

          {results.map((email, idx) => (
            <div key={idx} className="rounded-xl border border-border bg-card overflow-hidden">
              <button className="w-full flex items-center justify-between p-4 hover:bg-accent/30 transition-colors"
                onClick={() => setExpanded(expanded === idx ? -1 : idx)}>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">{idx + 1}</span>
                  <span className="text-sm font-medium truncate">{email.subject}</span>
                </div>
                {expanded === idx ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
              </button>

              {expanded === idx && (
                <div className="border-t border-border p-4 space-y-3">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Subject</p>
                    <p className="text-sm font-medium">{email.subject}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Body</p>
                    <div className="bg-muted/30 rounded-lg p-3  whitespace-pre-wrap font-mono text-xs leading-relaxed">
                      {email.body}
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button onClick={() => { navigator.clipboard.writeText(`Subject: ${email.subject}\n\n${email.body}`); toast.success('Copied!') }}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-border hover:bg-accent transition-colors">
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                    <button onClick={() => saveTemplate(idx)} disabled={savingIdx === idx}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg gradient-primary text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
                      <Save className="w-3.5 h-3.5" /> {savingIdx === idx ? 'Saving...' : 'Save as Template'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
