import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import EmailLog from '@/models/EmailLog'
import Campaign from '@/models/Campaign'
import Lead from '@/models/Lead'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const trackingId = searchParams.get('id')

  try {
    if (trackingId) {
      await connectDB()
      const log = await EmailLog.findOne({ trackingId })
      if (log) {
        await EmailLog.findByIdAndUpdate(log._id, { status: 'unsubscribed' })
        await Campaign.findByIdAndUpdate(log.campaignId, { $inc: { 'stats.unsubscribed': 1 } })
        await Lead.findByIdAndUpdate(log.leadId, { status: 'unsubscribed' })
      }
    }
  } catch (err) {
    console.error('Unsubscribe error:', err)
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  return NextResponse.redirect(`${appUrl}/unsubscribed`)
}
