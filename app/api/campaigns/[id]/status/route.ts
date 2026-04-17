import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Campaign from '@/models/Campaign'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { status } = await req.json()
    const allowed = ['draft', 'active', 'paused', 'completed']
    if (!allowed.includes(status)) return NextResponse.json({ error: 'Invalid status' }, { status: 400 })

    await connectDB()
    const campaign = await Campaign.findOneAndUpdate(
      { _id: params.id, userId: session.user.id },
      { status, ...(status === 'active' ? { startedAt: new Date() } : {}) },
      { new: true }
    )
    if (!campaign) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(campaign)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
