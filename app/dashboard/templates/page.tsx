import { getUserId } from '@/lib/session'
import connectDB from '@/lib/db'
import Template from '@/models/Template'
import { TemplatesClient } from '@/components/templates/templates-client'

export default async function TemplatesPage() {
  const userId = await getUserId()
  await connectDB()
  const templates = await Template.find({ userId }).sort({ updatedAt: -1 }).lean()
  return <TemplatesClient templates={JSON.parse(JSON.stringify(templates))} />
}
