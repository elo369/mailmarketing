import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Campaign from '@/models/Campaign'

async function uid() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) throw new Error('Unauthorized')
  return session.user.id
}

export async function GET(req: NextRequest) {
  try {
    const userId = await uid()
    await connectDB()
    const campaigns = await Campaign.find({ userId }).sort({ updatedAt: -1 }).lean()
    return NextResponse.json({ campaigns })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await uid()
    const body = await req.json()
    if (!body.name || !body.templateId) {
      return NextResponse.json({ error: 'Name and template are required' }, { status: 400 })
    }
    await connectDB()
    const campaign = await Campaign.create({
      ...body,
      userId,
      stats: {
        total: body.leadIds?.length || 0,
        sent: 0, opened: 0, clicked: 0, bounced: 0, unsubscribed: 0, failed: 0,
      },
    })
    return NextResponse.json(campaign, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
