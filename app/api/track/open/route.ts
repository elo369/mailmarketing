import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import EmailLog from '@/models/EmailLog'
import Campaign from '@/models/Campaign'

// 1x1 transparent GIF
const PIXEL = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64'
)

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const trackingId = searchParams.get('id')

    if (trackingId) {
      await connectDB()
      const log = await EmailLog.findOne({ trackingId })
      if (log && log.status === 'sent') {
        await EmailLog.findByIdAndUpdate(log._id, {
          status: 'opened',
          openedAt: new Date(),
          $inc: { openCount: 1 },
        })
        await Campaign.findByIdAndUpdate(log.campaignId, { $inc: { 'stats.opened': 1 } })
      } else if (log) {
        // Already opened - just increment count
        await EmailLog.findByIdAndUpdate(log._id, { $inc: { openCount: 1 } })
      }
    }
  } catch (err) {
    // Fail silently - tracking is non-critical
    console.error('Open tracking error:', err)
  }

  return new NextResponse(PIXEL, {
    status: 200,
    headers: {
      'Content-Type': 'image/gif',
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    },
  })
}
