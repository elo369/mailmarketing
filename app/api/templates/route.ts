import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Template from '@/models/Template'

async function uid(req?: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) throw new Error('Unauthorized')
  return session.user.id
}

export async function GET(req: NextRequest) {
  try {
    const userId = await uid()
    await connectDB()
    const templates = await Template.find({ userId }).sort({ updatedAt: -1 }).lean()
    return NextResponse.json({ templates })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await uid()
    const body = await req.json()
    if (!body.name || !body.subject || !body.body) {
      return NextResponse.json({ error: 'Name, subject and body are required' }, { status: 400 })
    }
    await connectDB()
    const template = await Template.create({ ...body, userId })
    return NextResponse.json(template, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 500 })
  }
}
