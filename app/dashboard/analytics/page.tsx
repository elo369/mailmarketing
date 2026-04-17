import { getUserId } from '@/lib/session'
import connectDB from '@/lib/db'
import Campaign from '@/models/Campaign'
import EmailLog from '@/models/EmailLog'
import Lead from '@/models/Lead'
import { AnalyticsClient } from '@/components/analytics/analytics-client'

export default async function AnalyticsPage() {
  const userId = await getUserId()
  await connectDB()

  const [campaigns, emailLogs, totalLeads] = await Promise.all([
    Campaign.find({ userId }).lean(),
    EmailLog.find({ userId }).sort({ createdAt: -1 }).lean(),
    Lead.countDocuments({ userId }),
  ])

  // Last 30 days chart
  const now = new Date()
  const chartData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(now)
    date.setDate(date.getDate() - (29 - i))
    const dayStart = new Date(date.setHours(0, 0, 0, 0))
    const dayEnd = new Date(date.setHours(23, 59, 59, 999))
    const dayLogs = emailLogs.filter(l => l.createdAt >= dayStart && l.createdAt <= dayEnd)
    return {
      date: dayStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      sent: dayLogs.filter(l => ['sent', 'opened', 'clicked'].includes(l.status)).length,
      opened: dayLogs.filter(l => ['opened', 'clicked'].includes(l.status)).length,
      clicked: dayLogs.filter(l => l.status === 'clicked').length,
    }
  })

  const totalSent = emailLogs.filter(l => ['sent', 'opened', 'clicked', 'bounced'].includes(l.status)).length
  const totalOpened = emailLogs.filter(l => ['opened', 'clicked'].includes(l.status)).length
  const totalClicked = emailLogs.filter(l => l.status === 'clicked').length
  const totalBounced = emailLogs.filter(l => l.status === 'bounced').length

  const campaignPerf = campaigns.map(c => ({
    name: c.name,
    sent: c.stats.sent,
    opened: c.stats.opened,
    clicked: c.stats.clicked,
    openRate: c.stats.sent > 0 ? Math.round((c.stats.opened / c.stats.sent) * 100 * 10) / 10 : 0,
    status: c.status,
  })).sort((a, b) => b.openRate - a.openRate).slice(0, 10)

  return (
    <AnalyticsClient
      chartData={chartData}
      stats={{ totalSent, totalOpened, totalClicked, totalBounced, totalLeads, totalCampaigns: campaigns.length }}
      campaignPerf={JSON.parse(JSON.stringify(campaignPerf))}
    />
  )
}
