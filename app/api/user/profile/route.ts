import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import User from '@/models/User'

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { name, email } = await req.json()
    await connectDB()

    // Check email uniqueness if changed
    if (email !== session.user.email) {
      const existing = await User.findOne({ email: email.toLowerCase(), _id: { $ne: session.user.id } })
      if (existing) return NextResponse.json({ error: 'Email already in use' }, { status: 400 })
    }

    const user = await User.findByIdAndUpdate(session.user.id, { name, email: email.toLowerCase() }, { new: true })
    return NextResponse.json({ name: user?.name, email: user?.email })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
