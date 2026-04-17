import Link from 'next/link'
import { CheckCircle } from 'lucide-react'

export default function UnsubscribedPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-emerald-500" />
        </div>
        <h1 className="text-2xl font-bold mb-2">You've been unsubscribed</h1>
        <p className="text-muted-foreground text-sm">
          You have successfully unsubscribed from this email list. You will no longer receive emails from this sender.
        </p>
        <p className="text-xs text-muted-foreground mt-6">
          If this was a mistake, please contact the sender directly.
        </p>
      </div>
    </div>
  )
}
