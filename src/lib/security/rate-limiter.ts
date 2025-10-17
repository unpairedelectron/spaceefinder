import { Redis } from 'ioredis'

interface RateLimitResult {
  success: boolean
  current: number
  remaining: number
  resetAt: Date
}

interface RateLimitConfig {
  windowMs: number
  max: number
  message?: string
}

export class AdvancedRateLimiter {
  private redis: Redis | null = null
  private localStore: Map<string, { count: number; resetAt: number }>

  constructor() {
    // Try to connect to Redis if available
    const redisUrl = process.env.REDIS_URL || process.env.UPSTASH_REDIS_REST_URL || ''
    
    if (redisUrl && redisUrl.trim()) {
      try {
        this.redis = new Redis(redisUrl, {
          maxRetriesPerRequest: 3,
          enableOfflineQueue: false
        })
        
        this.redis.on('error', (err) => {
          console.warn('Redis connection error, falling back to memory store:', err.message)
          this.redis = null
        })
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error)
        console.warn('Failed to initialize Redis, using memory store:', reason)
      }
    }

    // Fallback to in-memory store
    this.localStore = new Map()
    
    // Clean up old entries every 5 minutes
    if (typeof setInterval !== 'undefined') {
      setInterval(() => this.cleanupLocalStore(), 5 * 60 * 1000)
    }
  }

  /**
   * Check rate limit for an identifier (IP, user ID, etc.)
   */
  async checkLimit(
    identifier: string,
    action: string,
    config: RateLimitConfig = { windowMs: 60000, max: 10 }
  ): Promise<RateLimitResult> {
    const key = `rate_limit:${identifier}:${action}`
    
    if (this.redis) {
      return this.checkLimitRedis(key, config)
    } else {
      return this.checkLimitMemory(key, config)
    }
  }

  /**
   * Check rate limit using Redis
   */
  private async checkLimitRedis(
    key: string,
    config: RateLimitConfig
  ): Promise<RateLimitResult> {
    if (!this.redis) {
      throw new Error('Redis not available')
    }

    const now = Date.now()
    const windowStart = now - config.windowMs
    
    // Remove old entries
    await this.redis.zremrangebyscore(key, 0, windowStart)
    
    // Count current requests
    const current = await this.redis.zcard(key)
    
    if (current >= config.max) {
      const oldestEntry = await this.redis.zrange(key, 0, 0, 'WITHSCORES')
      const resetAt = oldestEntry.length > 1 
        ? new Date(parseInt(oldestEntry[1]) + config.windowMs)
        : new Date(now + config.windowMs)
      
      return {
        success: false,
        current,
        remaining: 0,
        resetAt
      }
    }
    
    // Add current request
    await this.redis.zadd(key, now, `${now}-${Math.random()}`)
    await this.redis.expire(key, Math.ceil(config.windowMs / 1000))
    
    return {
      success: true,
      current: current + 1,
      remaining: config.max - current - 1,
      resetAt: new Date(now + config.windowMs)
    }
  }

  /**
   * Check rate limit using memory store (fallback)
   */
  private checkLimitMemory(
    key: string,
    config: RateLimitConfig
  ): RateLimitResult {
    const now = Date.now()
    const entry = this.localStore.get(key)
    
    if (!entry || now > entry.resetAt) {
      // Reset or create new entry
      this.localStore.set(key, {
        count: 1,
        resetAt: now + config.windowMs
      })
      
      return {
        success: true,
        current: 1,
        remaining: config.max - 1,
        resetAt: new Date(now + config.windowMs)
      }
    }
    
    if (entry.count >= config.max) {
      return {
        success: false,
        current: entry.count,
        remaining: 0,
        resetAt: new Date(entry.resetAt)
      }
    }
    
    entry.count++
    this.localStore.set(key, entry)
    
    return {
      success: true,
      current: entry.count,
      remaining: config.max - entry.count,
      resetAt: new Date(entry.resetAt)
    }
  }

  /**
   * Clean up expired entries from memory store
   */
  private cleanupLocalStore() {
    const now = Date.now()
    for (const [key, entry] of this.localStore.entries()) {
      if (now > entry.resetAt) {
        this.localStore.delete(key)
      }
    }
  }

  /**
   * Reset rate limit for an identifier
   */
  async resetLimit(identifier: string, action: string): Promise<void> {
    const key = `rate_limit:${identifier}:${action}`
    
    if (this.redis) {
      await this.redis.del(key)
    } else {
      this.localStore.delete(key)
    }
  }

  /**
   * Get current rate limit status without incrementing
   */
  async getStatus(
    identifier: string,
    action: string,
    config: RateLimitConfig = { windowMs: 60000, max: 10 }
  ): Promise<Omit<RateLimitResult, 'success'>> {
    const key = `rate_limit:${identifier}:${action}`
    
    if (this.redis) {
      const now = Date.now()
      const windowStart = now - config.windowMs
      await this.redis.zremrangebyscore(key, 0, windowStart)
      const current = await this.redis.zcard(key)
      
      const oldestEntry = await this.redis.zrange(key, 0, 0, 'WITHSCORES')
      const resetAt = oldestEntry.length > 1
        ? new Date(parseInt(oldestEntry[1]) + config.windowMs)
        : new Date(now + config.windowMs)
      
      return {
        current,
        remaining: Math.max(0, config.max - current),
        resetAt
      }
    } else {
      const entry = this.localStore.get(key)
      const now = Date.now()
      
      if (!entry || now > entry.resetAt) {
        return {
          current: 0,
          remaining: config.max,
          resetAt: new Date(now + config.windowMs)
        }
      }
      
      return {
        current: entry.count,
        remaining: Math.max(0, config.max - entry.count),
        resetAt: new Date(entry.resetAt)
      }
    }
  }

  /**
   * Close Redis connection
   */
  async close() {
    if (this.redis) {
      await this.redis.quit()
    }
  }
}

// Singleton instance
let rateLimiterInstance: AdvancedRateLimiter | null = null

export function getRateLimiter(): AdvancedRateLimiter {
  if (!rateLimiterInstance) {
    rateLimiterInstance = new AdvancedRateLimiter()
  }
  return rateLimiterInstance
}

// Rate limit configurations for different actions
export const RATE_LIMIT_CONFIGS = {
  signup: { windowMs: 60 * 60 * 1000, max: 3 }, // 3 signups per hour
  login: { windowMs: 15 * 60 * 1000, max: 5 }, // 5 login attempts per 15 minutes
  api: { windowMs: 60 * 1000, max: 60 }, // 60 API requests per minute
  search: { windowMs: 60 * 1000, max: 30 }, // 30 searches per minute
  review: { windowMs: 24 * 60 * 60 * 1000, max: 10 }, // 10 reviews per day
  booking: { windowMs: 60 * 60 * 1000, max: 10 }, // 10 bookings per hour
  passwordReset: { windowMs: 60 * 60 * 1000, max: 3 } // 3 password resets per hour
}
