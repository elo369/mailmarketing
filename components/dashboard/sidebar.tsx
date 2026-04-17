'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, Users, Send, FileText, BarChart2,
  Settings, Zap, ChevronRight, Mail
} from 'lucide-react'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Leads', href: '/dashboard/leads', icon: Users },
  { label: 'Campaigns', href: '/dashboard/campaigns', icon: Send },
  { label: 'Templates', href: '/dashboard/templates', icon: FileText },
  { label: 'AI Generator', href: '/dashboard/ai-generator', icon: Zap },
  { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart2 },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex flex-col w-[var(--sidebar-width)] bg-card border-r border-border h-full shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-border">
        <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center shrink-0">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-base tracking-tight">MailForge</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'sidebar-item',
                active && 'active'
              )}
            >
              <item.icon className={cn('w-4 h-4 shrink-0', active ? 'text-primary' : 'text-muted-foreground')} />
              <span className={active ? 'text-primary' : 'text-foreground/80'}>{item.label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 ml-auto text-primary/50" />}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-border">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/10">
          <Mail className="w-4 h-4 text-primary shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-primary">Free Plan</p>
            <p className="text-xs text-muted-foreground truncate">500 emails/mo</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
