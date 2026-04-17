'use client'

import { useSession, signOut } from 'next-auth/react'
import { Bell, LogOut, User, Settings, ChevronDown } from 'lucide-react'
import { useState } from 'react'

export function Topbar() {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)

  return (
    <header className="h-14 border-b border-border bg-card/50 backdrop-blur-sm flex items-center px-6 gap-4 shrink-0">
      <div className="flex-1" />

      <button className="relative w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
        <Bell className="w-4 h-4" />
      </button>

      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 hover:bg-accent rounded-lg px-2 py-1.5 transition-colors"
        >
          <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
            {session?.user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-medium leading-none">{session?.user?.name}</p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-[140px]">{session?.user?.email}</p>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div className="absolute right-0 top-full mt-2 w-48 bg-popover border border-border rounded-lg shadow-lg z-20 overflow-hidden">
              <a href="/dashboard/settings" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent transition-colors">
                <Settings className="w-4 h-4 text-muted-foreground" />
                Settings
              </a>
              <div className="border-t border-border" />
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent transition-colors text-red-400"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  )
}
