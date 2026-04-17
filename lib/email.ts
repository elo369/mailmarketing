import nodemailer from 'nodemailer'
import { Resend } from 'resend'
import { IUser } from '@/models/User'

interface SendEmailOptions {
  to: string
  subject: string
  html: string
  from?: string
  fromName?: string
  replyTo?: string
  trackingId?: string
  headers?: Record<string, string>
}

interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

export async function sendEmail(
  options: SendEmailOptions,
  user: IUser
): Promise<EmailResult> {
  const { settings } = user
  const provider = settings?.emailProvider || 'resend'

  const fromEmail = options.from || settings?.fromEmail || process.env.DEFAULT_FROM_EMAIL || ''
  const fromName = options.fromName || settings?.fromName || process.env.DEFAULT_FROM_NAME || 'MailForge'
  const from = `${fromName} <${fromEmail}>`

  try {
    if (provider === 'resend') {
      const apiKey = settings?.resendApiKey || process.env.RESEND_API_KEY
      if (!apiKey) throw new Error('Resend API key not configured')

      const resend = new Resend(apiKey)
      const result = await resend.emails.send({
        from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        reply_to: options.replyTo || settings?.replyTo,
        headers: options.headers,
      })

      if (result.error) throw new Error(result.error.message)
      return { success: true, messageId: result.data?.id }
    } else {
      // SMTP via Nodemailer
      const smtpConfig = {
        host: settings?.smtpHost || process.env.SMTP_HOST,
        port: settings?.smtpPort || parseInt(process.env.SMTP_PORT || '587'),
        secure: (settings?.smtpPort || 587) === 465,
        auth: {
          user: settings?.smtpUser || process.env.SMTP_USER,
          pass: settings?.smtpPass || process.env.SMTP_PASS,
        },
      }

      if (!smtpConfig.host || !smtpConfig.auth.user) {
        throw new Error('SMTP not configured')
      }

      const transporter = nodemailer.createTransport(smtpConfig)
      const result = await transporter.sendMail({
        from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        replyTo: options.replyTo || settings?.replyTo,
        headers: options.headers,
      })

      return { success: true, messageId: result.messageId }
    }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export function buildEmailHtml(body: string, trackingId?: string, appUrl?: string): string {
  const baseUrl = appUrl || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  let processedBody = body.replace(/\n/g, '<br>')

  // Wrap links for click tracking
  if (trackingId) {
    processedBody = processedBody.replace(
      /href="([^"]+)"/g,
      (match, url) => {
        if (url.startsWith(`${baseUrl}/track`)) return match
        const trackUrl = `${baseUrl}/api/track/click?id=${trackingId}&url=${encodeURIComponent(url)}`
        return `href="${trackUrl}"`
      }
    )
  }

  const trackingPixel = trackingId
    ? `<img src="${baseUrl}/api/track/open?id=${trackingId}" width="1" height="1" style="display:none;" />`
    : ''

  const unsubscribeLink = trackingId
    ? `${baseUrl}/api/track/unsubscribe?id=${trackingId}`
    : '#'

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 15px; line-height: 1.6; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    a { color: #10b981; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #999; }
  </style>
</head>
<body>
  <div class="container">
    ${processedBody}
    <div class="footer">
      <p>You received this email because you opted in. <a href="${unsubscribeLink}">Unsubscribe</a></p>
    </div>
  </div>
  ${trackingPixel}
</body>
</html>`
}

export function personalizeEmail(
  template: string,
  lead: Record<string, any>
): string {
  return template
    .replace(/\{\{firstName\}\}/g, lead.firstName || '')
    .replace(/\{\{lastName\}\}/g, lead.lastName || '')
    .replace(/\{\{fullName\}\}/g, `${lead.firstName} ${lead.lastName}`.trim())
    .replace(/\{\{email\}\}/g, lead.email || '')
    .replace(/\{\{company\}\}/g, lead.company || '')
    .replace(/\{\{title\}\}/g, lead.title || '')
    .replace(/\{\{website\}\}/g, lead.website || '')
    .replace(/\{\{niche\}\}/g, lead.niche || '')
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
