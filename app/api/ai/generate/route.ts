import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { generateColdEmail } from '@/lib/ai'
import { aiRateLimit } from '@/lib/rate-limit'

export async function POST(req: NextRequest) {
  const limited = aiRateLimit(req)
  if (limited) return limited

  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { niche, offer, tone, context, variations } = await req.json()
    if (!niche || !offer) return NextResponse.json({ error: 'Niche and offer are required' }, { status: 400 })

    const emails = await generateColdEmail({
      niche,
      offer,
      tone: tone || 'professional',
      customContext: context,
      variations: Math.min(parseInt(variations) || 1, 3),
    })

    return NextResponse.json({ emails })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'AI generation failed' }, { status: 500 })
  }
}
