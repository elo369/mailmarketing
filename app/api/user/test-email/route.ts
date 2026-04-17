import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import User from '@/models/User'
import { sendEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { settings } = await req.json()
    await connectDB()

    const user = await User.findById(session.user.id)
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    // Temporarily override settings for the test
    const testUser = { ...user.toObject(), settings: { ...user.settings, ...settings } }

    const toEmail = settings.fromEmail || user.settings?.fromEmail || user.email
    if (!toEmail) return NextResponse.json({ error: 'No sender email configured' }, { status: 400 })

    const result = await sendEmail(
      {
        to: toEmail,
        subject: '✅ MailForge - Test Email Connection',
        html: `
          <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 40px 20px;">
            <h2 style="color: #10b981;">Your email connection is working!</h2>
            <p>This test was sent from <strong>MailForge</strong> to verify your email configuration.</p>
            <p style="color: #666; font-size: 14px;">Provider: <strong>${settings.emailProvider || user.settings?.emailProvider || 'resend'}</strong></p>
            <p style="color: #666; font-size: 14px;">Time: ${new Date().toISOString()}</p>
          </div>
        `,
      },
      testUser as any
    )

    if (!result.success) throw new Error(result.error)
    return NextResponse.json({ success: true, messageId: result.messageId })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
