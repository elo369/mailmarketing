import { NextRequest, NextResponse } from 'next/server'

// In-memory rate limiter (swap for Redis-backed in production)
const requests = new Map<string, { count: number; resetAt: number }>()

interface RateLimitOptions {
  limit: number       // max requests
  windowMs: number    // window in ms
}

export function rateLimit(options: RateLimitOptions) {
  return function checkRateLimit(req: NextRequest): NextResponse | null {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown'

    const key = `${ip}:${req.nextUrl.pathname}`
    const now = Date.now()

    const record = requests.get(key)

    if (!record || now > record.resetAt) {
      requests.set(key, { count: 1, resetAt: now + options.windowMs })
      return null
    }

    if (record.count >= options.limit) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil((record.resetAt - now) / 1000)),
            'X-RateLimit-Limit': String(options.limit),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(record.resetAt),
          },
        }
      )
    }

    record.count++
    return null
  }
}

// Pre-configured limiters
export const aiRateLimit = rateLimit({ limit: 10, windowMs: 60_000 })       // 10 AI calls/min
export const authRateLimit = rateLimit({ limit: 5, windowMs: 60_000 })      // 5 auth attempts/min
export const sendRateLimit = rateLimit({ limit: 3, windowMs: 60_000 })      // 3 send triggers/min
export const apiRateLimit = rateLimit({ limit: 100, windowMs: 60_000 })     // 100 general API/min

// Cleanup old entries every 5 minutes to prevent memory leak
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    requests.forEach((record, key) => {
      if (now > record.resetAt) requests.delete(key)
    })
  }, 5 * 60_000)
}
