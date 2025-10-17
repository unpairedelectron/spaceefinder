import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

// Simple in-memory rate limiter for Edge Runtime
// Note: This is per-instance, not distributed. For production, use Upstash Redis.
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

interface RateLimitConfig {
  windowMs: number
  max: number
}

const RATE_LIMIT_CONFIGS = {
  api: { windowMs: 60000, max: 100 },
  signup: { windowMs: 3600000, max: 3 },
  login: { windowMs: 900000, max: 5 },
  search: { windowMs: 60000, max: 30 },
  review: { windowMs: 3600000, max: 10 },
  booking: { windowMs: 3600000, max: 20 },
  passwordReset: { windowMs: 3600000, max: 3 }
};

function checkRateLimit(key: string, config: RateLimitConfig) {
  const now = Date.now();
  const record = rateLimitStore.get(key);
  
  if (!record || now > record.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + config.windowMs });
    return { success: true, remaining: config.max - 1, resetAt: new Date(now + config.windowMs) };
  }
  
  if (record.count >= config.max) {
    return { success: false, current: record.count, remaining: 0, resetAt: new Date(record.resetAt) };
  }
  
  record.count++;
  return { success: true, remaining: config.max - record.count, resetAt: new Date(record.resetAt) };
}

interface ThreatDetectionResult {
  score: number
  reasons: string[]
  shouldBlock: boolean
}

/**
 * Detect malicious activity based on request patterns
 */
export async function detectMaliciousActivity(request: {
  ip: string
  userAgent: string | null
  path: string
  headers: Record<string, string>
}): Promise<ThreatDetectionResult> {
  let score = 0
  const reasons: string[] = []

  // Suspicious user agents
  const suspiciousAgents = [
    'sqlmap', 'nikto', 'nmap', 'masscan', 'nessus',
    'burp', 'zap', 'acunetix', 'metasploit'
  ]
  
  if (request.userAgent) {
    const lowerAgent = request.userAgent.toLowerCase()
    if (suspiciousAgents.some(agent => lowerAgent.includes(agent))) {
      score += 0.5
      reasons.push('Suspicious user agent detected')
    }
  }

  // Missing or suspicious user agent
  if (!request.userAgent || request.userAgent === 'undefined') {
    score += 0.2
    reasons.push('Missing or invalid user agent')
  }

  // SQL injection patterns in path
  const sqlPatterns = [
    /union.*select/i,
    /drop.*table/i,
    /insert.*into/i,
    /delete.*from/i,
    /'; *drop/i,
    /1=1/,
    /or.*1=1/i
  ]
  
  if (sqlPatterns.some(pattern => pattern.test(request.path))) {
    score += 0.8
    reasons.push('Possible SQL injection attempt')
  }

  // XSS patterns
  const xssPatterns = [
    /<script/i,
    /javascript:/i,
    /onerror=/i,
    /onload=/i,
    /<iframe/i
  ]
  
  if (xssPatterns.some(pattern => pattern.test(request.path))) {
    score += 0.7
    reasons.push('Possible XSS attempt')
  }

  // Path traversal attempts
  if (request.path.includes('../') || request.path.includes('..\\')) {
    score += 0.6
    reasons.push('Path traversal attempt')
  }

  // Suspicious headers
  if (request.headers['x-forwarded-for'] && 
      request.headers['x-forwarded-for'].split(',').length > 5) {
    score += 0.3
    reasons.push('Suspicious proxy chain')
  }

  return {
    score: Math.min(1, score),
    reasons,
    shouldBlock: score >= 0.8
  }
}

/**
 * Log security events
 */
export async function logSecurityEvent(
  eventType: string,
  details: Record<string, unknown>
): Promise<void> {
  // In production, this would log to your security monitoring system
  console.warn(`[SECURITY] ${eventType}:`, details)
  
  // Could send to services like:
  // - Sentry for error tracking
  // - DataDog for monitoring
  // - CloudWatch for AWS
  // - Custom logging service
}

/**
 * Main security middleware
 */
export async function securityMiddleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  // CRITICAL: Crisis support page must ALWAYS be accessible
  // This is a life-critical resource that should never be blocked
  if (path === '/crisis-support' || path.startsWith('/crisis-support/')) {
    const response = NextResponse.next();
    
    // Add minimal security headers but skip rate limiting and auth
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    return response;
  }

  // Protected routes requiring authentication
  const protectedPaths = [
    '/profile',
    '/admin',
    '/dashboard',
    '/spaces/new', // Creating new spaces
    '/bookings', // User bookings
  ];

  // Check if path requires authentication
  const requiresAuth = protectedPaths.some(protectedPath => 
    path.startsWith(protectedPath)
  );

  if (requiresAuth) {
    // Check for authentication token
    const token = await getToken({ 
      req: request,
      secret: process.env.NEXTAUTH_SECRET 
    });

    if (!token) {
      // Redirect to sign in page with callback URL
      const signInUrl = new URL('/auth/signin', request.url);
      signInUrl.searchParams.set('callbackUrl', path);
      return NextResponse.redirect(signInUrl);
    }
  }
  
  const xForwardedFor = request.headers.get('x-forwarded-for');
  const ip = xForwardedFor?.split(',')[0]?.trim() || 
             request.headers.get('x-real-ip') || 
             '127.0.0.1';
  const userAgent = request.headers.get('user-agent') || '';
  const method = request.method;

  // Skip security checks for static assets
  if (
    path.startsWith('/_next/') ||
    path.startsWith('/static/') ||
    path.match(/\.(jpg|jpeg|png|gif|svg|ico|css|js|woff|woff2|ttf)$/)
  ) {
    return NextResponse.next()
  }

  try {
    // Rate limiting by IP and endpoint
    const rateLimitKey = `${ip}:${path}`
    
    // Determine rate limit config based on path
    let rateLimitConfig = RATE_LIMIT_CONFIGS.api
    
    if (path.includes('/auth/signup')) {
      rateLimitConfig = RATE_LIMIT_CONFIGS.signup
    } else if (path.includes('/auth/signin') || path.includes('/auth/login')) {
      rateLimitConfig = RATE_LIMIT_CONFIGS.login
    } else if (path.includes('/search')) {
      rateLimitConfig = RATE_LIMIT_CONFIGS.search
    } else if (path.includes('/reviews')) {
      rateLimitConfig = RATE_LIMIT_CONFIGS.review
    } else if (path.includes('/appointments')) {
      rateLimitConfig = RATE_LIMIT_CONFIGS.booking
    } else if (path.includes('/auth/reset-password')) {
      rateLimitConfig = RATE_LIMIT_CONFIGS.passwordReset
    }

    const rateLimitResult = checkRateLimit(rateLimitKey, rateLimitConfig)

    if (!rateLimitResult.success) {
      await logSecurityEvent('RATE_LIMIT_EXCEEDED', {
        ip,
        path,
        method,
        current: rateLimitResult.current,
        resetAt: rateLimitResult.resetAt
      })

      return new NextResponse(
        JSON.stringify({
          error: 'Too Many Requests',
          message: 'You have exceeded the rate limit. Please try again later.',
          retryAfter: rateLimitResult.resetAt
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': Math.ceil(
              (rateLimitResult.resetAt.getTime() - Date.now()) / 1000
            ).toString(),
            'X-RateLimit-Limit': rateLimitConfig.max.toString(),
            'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
            'X-RateLimit-Reset': rateLimitResult.resetAt.toISOString()
          }
        }
      )
    }

    // Threat detection
    const threatScore = await detectMaliciousActivity({
      ip,
      userAgent,
      path,
      headers: Object.fromEntries(request.headers)
    })

    if (threatScore.shouldBlock) {
      await logSecurityEvent('BLOCKED_THREAT', {
        ip,
        userAgent,
        path,
        method,
        threatScore: threatScore.score,
        reasons: threatScore.reasons
      })

      return new NextResponse(
        JSON.stringify({
          error: 'Access Denied',
          message: 'Your request has been blocked due to suspicious activity.'
        }),
        {
          status: 403,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      )
    }

    // Add security headers
    const response = NextResponse.next()
    
    // Content Security Policy
    response.headers.set(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://maps.googleapis.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "img-src 'self' data: https: blob:",
        "font-src 'self' data: https://fonts.gstatic.com",
        "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.mapbox.com",
        "frame-src 'self' https:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "upgrade-insecure-requests"
      ].join('; ')
    )

    // Other security headers
    response.headers.set('X-Frame-Options', 'DENY')
    response.headers.set('X-Content-Type-Options', 'nosniff')
    response.headers.set('X-XSS-Protection', '1; mode=block')
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    response.headers.set(
      'Permissions-Policy',
      'geolocation=(self), microphone=(), camera=()'
    )
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains'
    )

    // Add rate limit headers
    response.headers.set('X-RateLimit-Limit', rateLimitConfig.max.toString())
    response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString())
    response.headers.set('X-RateLimit-Reset', rateLimitResult.resetAt.toISOString())

    return response
  } catch (error) {
    console.error('Security middleware error:', error)
    // On error, allow request but log the issue
    await logSecurityEvent('MIDDLEWARE_ERROR', {
      error: error instanceof Error ? error.message : 'Unknown error',
      ip,
      path
    })
    return NextResponse.next()
  }
}

/**
 * Next.js middleware entry point
 */
export default async function middleware(request: NextRequest) {
  return await securityMiddleware(request)
}
