import { getUserId } from '@/lib/session'
import connectDB from '@/lib/db'
import Campaign from '@/models/Campaign'
import EmailLog from '@/models/EmailLog'
import Template from '@/models/Template'
import { notFound } from 'next/navigation'
import { CampaignDetail } from '@/components/campaigns/campaign-detail'

export default async function CampaignDetailPage({ params }: { params: { id: string } }) {
  const userId = await getUserId()
  await connectDB()

  const [campaign, template, emailLogs] = await Promise.all([
    Campaign.findOne({ _id: params.id, userId }).lean(),
    Campaign.findOne({ _id: params.id, userId }).then(c => c ? Template.findById(c.templateId).lean() : null),
    EmailLog.find({ campaignId: params.id, userId }).sort({ createdAt: -1 }).limit(100).lean(),
  ])

  if (!campaign) notFound()

  return (
    <CampaignDetail
      campaign={JSON.parse(JSON.stringify(campaign))}
      template={template ? JSON.parse(JSON.stringify(template)) : null}
      emailLogs={JSON.parse(JSON.stringify(emailLogs))}
    />
  )
}
