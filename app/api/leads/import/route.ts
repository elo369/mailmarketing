import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Lead from '@/models/Lead'
import { parseCSV, mapCSVToLead } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { csv } = await req.json()
    if (!csv) return NextResponse.json({ error: 'CSV content required' }, { status: 400 })

    await connectDB()
    const rows = parseCSV(csv)
    let imported = 0
    let skipped = 0

    for (const row of rows) {
      const lead = mapCSVToLead(row)
      if (!lead.email || !lead.firstName) { skipped++; continue }
      try {
        await Lead.create({ ...lead, userId: session.user.id })
        imported++
      } catch (e: any) {
        if (e.code === 11000) skipped++ // duplicate
        else skipped++
      }
    }

    return NextResponse.json({ imported, skipped, total: rows.length })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
