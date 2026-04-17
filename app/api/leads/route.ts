import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Lead from '@/models/Lead'

async function getUserId(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) throw new Error('Unauthorized')
  return session.user.id
}

export async function GET(req: NextRequest) {
  try {
    const userId = await getUserId(req)
    await connectDB()
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '1000')
    const query: any = { userId }
    if (status) query.status = status
    const leads = await Lead.find(query).sort({ createdAt: -1 }).limit(limit).lean()
    return NextResponse.json({ leads })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getUserId(req)
    const body = await req.json()
    if (!body.firstName || !body.email) {
      return NextResponse.json({ error: 'First name and email are required' }, { status: 400 })
    }
    await connectDB()
    const existing = await Lead.findOne({ userId, email: body.email.toLowerCase() })
    if (existing) {
      return NextResponse.json({ error: 'Lead with this email already exists' }, { status: 400 })
    }
    const lead = await Lead.create({ ...body, userId })
    return NextResponse.json(lead, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 500 })
  }
}
