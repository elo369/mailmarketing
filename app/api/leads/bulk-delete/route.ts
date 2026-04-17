import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Lead from '@/models/Lead'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { ids } = await req.json()
    if (!ids?.length) return NextResponse.json({ error: 'No IDs provided' }, { status: 400 })
    await connectDB()
    const result = await Lead.deleteMany({ _id: { $in: ids }, userId: session.user.id })
    return NextResponse.json({ deleted: result.deletedCount })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
