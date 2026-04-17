'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Save, Eye, EyeOff, TestTube, User, Mail, Shield } from 'lucide-react'

const TABS = ['Profile', 'Email Sending', 'Security']

export function SettingsClient({ user }: { user: any }) {
  const [tab, setTab] = useState('Profile')
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const [profile, setProfile] = useState({ name: user.name || '', email: user.email || '' })
  const [emailSettings, setEmailSettings] = useState({
    emailProvider: user.settings?.emailProvider || 'resend',
    resendApiKey: user.settings?.resendApiKey || '',
    smtpHost: user.settings?.smtpHost || '',
    smtpPort: user.settings?.smtpPort || 587,
    smtpUser: user.settings?.smtpUser || '',
    smtpPass: user.settings?.smtpPass || '',
    fromEmail: user.settings?.fromEmail || '',
    fromName: user.settings?.fromName || '',
    replyTo: user.settings?.replyTo || '',
    signature: user.settings?.signature || '',
  })
  const [security, setSecurity] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })

  async function saveProfile() {
    setSaving(true)
    try {
      const res = await fetch('/api/user/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) })
      if (!res.ok) throw new Error((await res.json()).error)
      toast.success('Profile updated')
    } catch (e: any) { toast.error(e.message) } finally { setSaving(false) }
  }

  async function saveEmailSettings() {
    setSaving(true)
    try {
      const res = await fetch('/api/user/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ settings: emailSettings }) })
      if (!res.ok) throw new Error((await res.json()).error)
      toast.success('Email settings saved')
    } catch (e: any) { toast.error(e.message) } finally { setSaving(false) }
  }

  async function testEmailConnection() {
    setTesting(true)
    try {
      const res = await fetch('/api/user/test-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ settings: emailSettings }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Test email sent successfully!')
    } catch (e: any) { toast.error(`Connection failed: ${e.message}`) } finally { setTesting(false) }
  }

  async function changePassword() {
    if (security.newPassword !== security.confirmPassword) { toast.error('Passwords do not match'); return }
    if (security.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/user/password', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(security) })
      if (!res.ok) throw new Error((await res.json()).error)
      toast.success('Password updated')
      setSecurity({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (e: any) { toast.error(e.message) } finally { setSaving(false) }
  }

  const inputCls = "w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your account and email configuration</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg bg-muted/50 border border-border w-fit">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${tab === t ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === 'Profile' && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-border">
            <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-white text-lg font-bold">
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-medium">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 mt-1 inline-block capitalize">{user.plan} plan</span>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Full Name</label>
              <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email Address</label>
              <input value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} type="email" className={inputCls} />
            </div>
          </div>
          <button onClick={saveProfile} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity">
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      )}

      {/* Email Sending Tab */}
      {tab === 'Email Sending' && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-5">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email Provider</label>
            <div className="grid grid-cols-2 gap-2">
              {['resend', 'smtp'].map(p => (
                <button key={p} onClick={() => setEmailSettings(s => ({ ...s, emailProvider: p }))}
                  className={`px-4 py-2.5 rounded-lg border text-sm font-medium transition-all capitalize ${emailSettings.emailProvider === p ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'}`}>
                  {p === 'resend' ? '⚡ Resend (recommended)' : '📧 SMTP'}
                </button>
              ))}
            </div>
          </div>

          {emailSettings.emailProvider === 'resend' ? (
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Resend API Key</label>
              <input value={emailSettings.resendApiKey} onChange={e => setEmailSettings(s => ({ ...s, resendApiKey: e.target.value }))}
                placeholder="re_..." type="password" className={inputCls} />
              <p className="text-xs text-muted-foreground mt-1.5">Get your API key at <a href="https://resend.com" target="_blank" className="text-primary hover:underline">resend.com</a></p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">SMTP Host</label>
                <input value={emailSettings.smtpHost} onChange={e => setEmailSettings(s => ({ ...s, smtpHost: e.target.value }))} placeholder="smtp.gmail.com" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Port</label>
                <input type="number" value={emailSettings.smtpPort} onChange={e => setEmailSettings(s => ({ ...s, smtpPort: parseInt(e.target.value) }))} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Username</label>
                <input value={emailSettings.smtpUser} onChange={e => setEmailSettings(s => ({ ...s, smtpUser: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} value={emailSettings.smtpPass} onChange={e => setEmailSettings(s => ({ ...s, smtpPass: e.target.value }))} className={`${inputCls} pr-10`} />
                  <button onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="border-t border-border pt-5 space-y-4">
            <h4 className="font-medium text-sm">Sender Information</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">From Name</label>
                <input value={emailSettings.fromName} onChange={e => setEmailSettings(s => ({ ...s, fromName: e.target.value }))} placeholder="Your Name" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">From Email</label>
                <input value={emailSettings.fromEmail} onChange={e => setEmailSettings(s => ({ ...s, fromEmail: e.target.value }))} placeholder="hello@yourdomain.com" type="email" className={inputCls} />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Reply-To Email</label>
                <input value={emailSettings.replyTo} onChange={e => setEmailSettings(s => ({ ...s, replyTo: e.target.value }))} placeholder="replies@yourdomain.com" type="email" className={inputCls} />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email Signature</label>
                <textarea value={emailSettings.signature} onChange={e => setEmailSettings(s => ({ ...s, signature: e.target.value }))} rows={3}
                  placeholder="Best regards,&#10;Your Name" className={`${inputCls} resize-none`} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={testEmailConnection} disabled={testing} className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border hover:bg-accent text-sm font-medium transition-colors disabled:opacity-50">
              <TestTube className="w-4 h-4" /> {testing ? 'Testing...' : 'Send Test Email'}
            </button>
            <button onClick={saveEmailSettings} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity">
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {tab === 'Security' && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <h3 className="font-medium">Change Password</h3>
          {[
            { key: 'currentPassword', label: 'Current Password' },
            { key: 'newPassword', label: 'New Password' },
            { key: 'confirmPassword', label: 'Confirm New Password' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</label>
              <input type="password" value={(security as any)[key]} onChange={e => setSecurity(p => ({ ...p, [key]: e.target.value }))} className={inputCls} />
            </div>
          ))}
          <button onClick={changePassword} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity">
            <Shield className="w-4 h-4" /> {saving ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      )}
    </div>
  )
}
