import { getUserId } from '@/lib/session'
import connectDB from '@/lib/db'
import Campaign from '@/models/Campaign'
import Template from '@/models/Template'
import { CampaignsClient } from '@/components/campaigns/campaigns-client'

export default async function CampaignsPage() {
  const userId = await getUserId()
  await connectDB()
  const [campaigns, templates] = await Promise.all([
    Campaign.find({ userId }).sort({ updatedAt: -1 }).lean(),
    Template.find({ userId }).select('name subject').lean(),
  ])
  return <CampaignsClient campaigns={JSON.parse(JSON.stringify(campaigns))} templates={JSON.parse(JSON.stringify(templates))} />
}
