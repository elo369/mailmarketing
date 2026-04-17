import { getUser } from '@/lib/session'
import connectDB from '@/lib/db'
import Campaign from '@/models/Campaign'
import Lead from '@/models/Lead'
import EmailLog from '@/models/EmailLog'
import { DashboardStats } from '@/components/dashboard/stats'
import { RecentCampaigns } from '@/components/dashboard/recent-campaigns'
import { ActivityChart } from '@/components/dashboard/activity-chart'
import { QuickActions } from '@/components/dashboard/quick-actions'

async function getDashboardData(userId: string) {
  await connectDB()
  const [campaigns, totalLeads, emailLogs, recentCampaigns] = await Promise.all([
    Campaign.find({ userId }),
    Lead.countDocuments({ userId }),
    EmailLog.find({ userId }).sort({ createdAt: -1 }).limit(500),
    Campaign.find({ userId }).sort({ updatedAt: -1 }).limit(5).lean(),
  ])

  const totalSent = emailLogs.filter(l => l.status !== 'queued' && l.status !== 'failed').length
  const totalOpened = emailLogs.filter(l => ['opened', 'clicked'].includes(l.status)).length
  const totalClicked = emailLogs.filter(l => l.status === 'clicked').length

  // Last 7 days activity
  const now = new Date()
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now)
    date.setDate(date.getDate() - (6 - i))
    const dayStart = new Date(date.setHours(0, 0, 0, 0))
    const dayEnd = new Date(date.setHours(23, 59, 59, 999))
    const dayLogs = emailLogs.filter(l => l.createdAt >= dayStart && l.createdAt <= dayEnd)
    return {
      date: dayStart.toLocaleDateString('en-US', { weekday: 'short' }),
      sent: dayLogs.filter(l => l.status !== 'queued').length,
      opened: dayLogs.filter(l => ['opened', 'clicked'].includes(l.status)).length,
    }
  })

  return {
    stats: {
      totalLeads,
      totalCampaigns: campaigns.length,
      activeCampaigns: campaigns.filter(c => c.status === 'active').length,
      totalSent,
      totalOpened,
      totalClicked,
      openRate: totalSent > 0 ? Math.round((totalOpened / totalSent) * 100 * 10) / 10 : 0,
      clickRate: totalSent > 0 ? Math.round((totalClicked / totalSent) * 100 * 10) / 10 : 0,
    },
    chartData,
    recentCampaigns,
  }
}

export default async function DashboardPage() {
  const user = await getUser()
  const { stats, chartData, recentCampaigns } = await getDashboardData(user._id.toString())

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Good {getGreeting()},{' '}
          <span className="text-gradient">{user.name.split(' ')[0]}</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Here&apos;s what&apos;s happening with your campaigns</p>
      </div>

      <DashboardStats stats={stats} />
      <QuickActions />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ActivityChart data={chartData} />
        </div>
        <div>
          <RecentCampaigns campaigns={recentCampaigns} />
        </div>
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  return 'evening'
}
