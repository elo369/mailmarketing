import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { v4 as uuidv4 } from 'uuid'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateTrackingId(): string {
  return uuidv4().replace(/-/g, '')
}

export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return num.toString()
}

export function formatPercent(value: number, total: number): string {
  if (total === 0) return '0%'
  return `${((value / total) * 100).toFixed(1)}%`
}

export function calcPercent(value: number, total: number): number {
  if (total === 0) return 0
  return Math.round((value / total) * 1000) / 10
}

export function slugify(str: string): string {
  return str.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export function parseCSV(content: string): Record<string, string>[] {
  const lines = content.split('\n').filter(Boolean)
  if (lines.length < 2) return []

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '').toLowerCase())
  
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''))
    const row: Record<string, string> = {}
    headers.forEach((header, i) => {
      row[header] = values[i] || ''
    })
    return row
  })
}

export function mapCSVToLead(row: Record<string, string>) {
  return {
    firstName: row['first_name'] || row['firstname'] || row['first name'] || row['name']?.split(' ')[0] || '',
    lastName: row['last_name'] || row['lastname'] || row['last name'] || row['name']?.split(' ').slice(1).join(' ') || '',
    email: row['email'] || row['email address'] || '',
    company: row['company'] || row['company name'] || row['organization'] || '',
    title: row['title'] || row['job title'] || row['position'] || '',
    phone: row['phone'] || row['phone number'] || '',
    website: row['website'] || row['url'] || '',
    linkedIn: row['linkedin'] || row['linkedin url'] || '',
    niche: row['niche'] || row['industry'] || '',
    tags: row['tags'] ? row['tags'].split(';').map(t => t.trim()) : [],
  }
}

export function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    new: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    contacted: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    replied: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    converted: 'bg-green-500/10 text-green-400 border-green-500/20',
    unsubscribed: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    bounced: 'bg-red-500/10 text-red-400 border-red-500/20',
    draft: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    active: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    scheduled: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    paused: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    completed: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    failed: 'bg-red-500/10 text-red-400 border-red-500/20',
    sent: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    opened: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    clicked: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  }
  return colors[status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20'
}
