import { getUserId } from '@/lib/session'
import connectDB from '@/lib/db'
import Lead from '@/models/Lead'
import { LeadsClient } from '@/components/leads/leads-client'

export default async function LeadsPage({ searchParams }: { searchParams: { q?: string; status?: string; tag?: string; page?: string } }) {
  const userId = await getUserId()
  await connectDB()

  const page = parseInt(searchParams.page || '1')
  const limit = 50
  const skip = (page - 1) * limit

  const query: any = { userId }
  if (searchParams.q) {
    query.$or = [
      { firstName: { $regex: searchParams.q, $options: 'i' } },
      { lastName: { $regex: searchParams.q, $options: 'i' } },
      { email: { $regex: searchParams.q, $options: 'i' } },
      { company: { $regex: searchParams.q, $options: 'i' } },
    ]
  }
  if (searchParams.status) query.status = searchParams.status
  if (searchParams.tag) query.tags = searchParams.tag

  const [leads, total, allTags] = await Promise.all([
    Lead.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Lead.countDocuments(query),
    Lead.distinct('tags', { userId }),
  ])

  return (
    <LeadsClient
      leads={JSON.parse(JSON.stringify(leads))}
      total={total}
      page={page}
      allTags={allTags}
      filters={{ q: searchParams.q, status: searchParams.status, tag: searchParams.tag }}
    />
  )
}
