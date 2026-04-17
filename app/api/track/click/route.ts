import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import EmailLog from '@/models/EmailLog'
import Campaign from '@/models/Campaign'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const trackingId = searchParams.get('id')
  const url = searchParams.get('url')

  // Always redirect even if tracking fails
  const redirectUrl = url ? decodeURIComponent(url) : '/'

  try {
    if (trackingId && url) {
      await connectDB()
      const log = await EmailLog.findOne({ trackingId })
      if (log) {
        const update: any = {
          $addToSet: { clickedLinks: decodeURIComponent(url) },
        }
        if (log.status === 'sent' || log.status === 'opened') {
          update.status = 'clicked'
          update.clickedAt = new Date()
        }
        await EmailLog.findByIdAndUpdate(log._id, update)
        if (log.status !== 'clicked') {
          await Campaign.findByIdAndUpdate(log.campaignId, { $inc: { 'stats.clicked': 1 } })
        }
      }
    }
  } catch (err) {
    console.error('Click tracking error:', err)
  }

  return NextResponse.redirect(redirectUrl)
}
