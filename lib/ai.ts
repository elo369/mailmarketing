import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

interface GenerateEmailOptions {
  niche: string
  offer: string
  tone: 'professional' | 'casual' | 'friendly' | 'bold' | 'empathetic'
  firstName?: string
  company?: string
  title?: string
  customContext?: string
  variations?: number
}

interface GeneratedEmail {
  subject: string
  body: string
}

export async function generateColdEmail(options: GenerateEmailOptions): Promise<GeneratedEmail[]> {
  const {
    niche,
    offer,
    tone,
    firstName = '{{firstName}}',
    company = '{{company}}',
    title = '{{title}}',
    customContext,
    variations = 1,
  } = options

  const toneDescriptions = {
    professional: 'formal, business-like, authoritative',
    casual: 'relaxed, conversational, approachable',
    friendly: 'warm, personable, enthusiastic',
    bold: 'confident, direct, no-nonsense',
    empathetic: 'understanding, compassionate, solution-focused',
  }

  const prompt = `You are an expert cold email copywriter. Generate ${variations} variation(s) of a highly effective cold email.

Context:
- Target niche: ${niche}
- Your offer/service: ${offer}
- Tone: ${toneDescriptions[tone]} (${tone})
- Recipient name: ${firstName}
- Company: ${company}
- Title: ${title}
${customContext ? `- Additional context: ${customContext}` : ''}

Requirements:
- Use personalization tokens: {{firstName}}, {{company}}, {{title}} where natural
- Subject line must be compelling, under 60 chars, no spam words
- Body: 3-5 short paragraphs, under 200 words total
- Clear value proposition in first line
- One specific call to action at the end
- No buzzwords, no clichés, be specific and genuine
- Feel human, not AI-written

Respond ONLY with valid JSON in this exact format:
${variations === 1 
  ? '{"subject": "...", "body": "..."}'
  : `[${Array(variations).fill('{"subject": "...", "body": "..."}').join(', ')}]`
}

The body should use \\n for line breaks, not HTML tags.`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''
  
  try {
    const cleaned = text.replace(/```json\n?|\n?```/g, '').trim()
    const parsed = JSON.parse(cleaned)
    
    if (variations === 1) {
      return [parsed]
    }
    return Array.isArray(parsed) ? parsed : [parsed]
  } catch {
    throw new Error('Failed to parse AI response. Please try again.')
  }
}

export async function personalizeEmailForLead(
  subject: string,
  body: string,
  leadContext: {
    firstName: string
    lastName?: string
    company?: string
    title?: string
    niche?: string
    notes?: string
  }
): Promise<{ subject: string; body: string }> {
  const prompt = `You are personalizing a cold email for a specific lead. Make it feel genuinely personalized.

Original email:
Subject: ${subject}
Body: ${body}

Lead context:
- Name: ${leadContext.firstName} ${leadContext.lastName || ''}
- Company: ${leadContext.company || 'Unknown'}
- Title: ${leadContext.title || 'Unknown'}
- Niche: ${leadContext.niche || 'General'}
${leadContext.notes ? `- Notes: ${leadContext.notes}` : ''}

Instructions:
- Add 1-2 specific, natural personalization touches based on their context
- Keep the core message intact
- Make it feel like it was written specifically for them
- Do NOT be generic. Reference something specific about them or their company.
- Keep the same tone and length

Respond ONLY with valid JSON: {"subject": "...", "body": "..."}`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''
  const cleaned = text.replace(/```json\n?|\n?```/g, '').trim()
  return JSON.parse(cleaned)
}
