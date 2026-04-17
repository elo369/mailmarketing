import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Campaign from '@/models/Campaign'
import Lead from '@/models/Lead'
import Template from '@/models/Template'
import EmailLog from '@/models/EmailLog'
import User from '@/models/User'
import { sendEmail, buildEmailHtml, personalizeEmail } from '@/lib/email'
import { generateTrackingId } from '@/lib/utils'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const userId = session.user.id

    await connectDB()

    const [campaign, user] = await Promise.all([
      Campaign.findOne({ _id: params.id, userId }),
      User.findById(userId),
    ])

    if (!campaign) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    if (campaign.status === 'active') return NextResponse.json({ error: 'Campaign is already running' }, { status: 400 })
    if (campaign.status === 'completed') return NextResponse.json({ error: 'Campaign is already completed' }, { status: 400 })

    const template = await Template.findById(campaign.templateId)
    if (!template) return NextResponse.json({ error: 'Template not found' }, { status: 404 })

    // Mark campaign as active immediately
    await Campaign.findByIdAndUpdate(campaign._id, { status: 'active', startedAt: new Date() })

    // Run sending in background (don't await - return 200 immediately)
    runCampaignSend(campaign, template, user).catch(console.error)

    return NextResponse.json({ message: 'Campaign started', campaignId: campaign._id })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

async function runCampaignSend(campaign: any, template: any, user: any) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const delay = campaign.settings?.delayBetweenEmails || 3000
  const dailyLimit = campaign.settings?.dailyLimit || 100
  const trackOpens = campaign.settings?.trackOpens !== false
  const trackClicks = campaign.settings?.trackClicks !== false

  let sentToday = 0
  let totalSent = 0
  let totalFailed = 0

  try {
    const leads = await Lead.find({
      _id: { $in: campaign.leadIds },
      status: { $nin: ['unsubscribed', 'bounced'] },
    })

    // Get already-sent emails in this campaign to avoid re-sending
    const alreadySent = await EmailLog.distinct('leadId', { campaignId: campaign._id, status: { $ne: 'failed' } })
    const alreadySentSet = new Set(alreadySent.map(String))

    const pendingLeads = leads.filter(l => !alreadySentSet.has(l._id.toString()))

    for (const lead of pendingLeads) {
      // Re-check campaign status in case it was paused
      const fresh = await Campaign.findById(campaign._id)
      if (!fresh || fresh.status === 'paused' || fresh.status === 'completed') break

      if (sentToday >= dailyLimit) {
        // We've hit daily limit — pause and stop
        await Campaign.findByIdAndUpdate(campaign._id, { status: 'paused' })
        break
      }

      const trackingId = generateTrackingId()
      const leadObj = lead.toObject()

      // Personalize subject and body
      const personalizedSubject = personalizeEmail(template.subject, leadObj)
      const personalizedBody = personalizeEmail(template.body, leadObj)

      // Add signature if set
      const bodyWithSig = user.settings?.signature
        ? `${personalizedBody}\n\n${user.settings.signature}`
        : personalizedBody

      const html = buildEmailHtml(
        bodyWithSig,
        trackOpens || trackClicks ? trackingId : undefined,
        appUrl
      )

      // Create log entry
      const logEntry = await EmailLog.create({
        userId: campaign.userId,
        campaignId: campaign._id,
        leadId: lead._id,
        leadEmail: lead.email,
        subject: personalizedSubject,
        status: 'queued',
        trackingId,
      })

      // Send email
      const result = await sendEmail(
        {
          to: lead.email,
          subject: personalizedSubject,
          html,
          from: campaign.settings?.fromEmail,
          fromName: campaign.settings?.fromName,
          replyTo: campaign.settings?.replyTo,
          headers: { 'X-Campaign-ID': campaign._id.toString() },
        },
        user
      )

      if (result.success) {
        await EmailLog.findByIdAndUpdate(logEntry._id, { status: 'sent', sentAt: new Date() })
        await Lead.findByIdAndUpdate(lead._id, { status: 'contacted', lastContactedAt: new Date() })
        await Campaign.findByIdAndUpdate(campaign._id, { $inc: { 'stats.sent': 1 } })
        sentToday++
        totalSent++
      } else {
        await EmailLog.findByIdAndUpdate(logEntry._id, { status: 'failed', errorMessage: result.error })
        await Campaign.findByIdAndUpdate(campaign._id, { $inc: { 'stats.failed': 1 } })
        totalFailed++
      }

      // Delay between sends to avoid spam detection
      await sleep(delay)
    }

    // Check if all leads have been processed
    const sentCount = await EmailLog.countDocuments({
      campaignId: campaign._id,
      status: { $nin: ['queued', 'failed'] },
    })

    const stillActive = await Campaign.findById(campaign._id)
    if (stillActive?.status === 'active') {
      const isComplete = sentCount >= campaign.leadIds.length
      await Campaign.findByIdAndUpdate(campaign._id, {
        status: isComplete ? 'completed' : 'paused',
        ...(isComplete ? { completedAt: new Date() } : {}),
      })
    }
  } catch (err) {
    console.error('Campaign send error:', err)
    await Campaign.findByIdAndUpdate(campaign._id, { status: 'failed' })
  }
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
