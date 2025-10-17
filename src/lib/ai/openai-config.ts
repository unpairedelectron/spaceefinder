import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export default openai;

// Helper to estimate token count (rough approximation)
export function estimateTokenCount(text: string): number {
  // Rough estimate: 1 token ≈ 4 characters
  return Math.ceil(text.length / 4);
}

// Model selection based on task complexity
export function selectOptimalModel(complexity: 'low' | 'medium' | 'high'): string {
  switch (complexity) {
    case 'low':
      return 'gpt-3.5-turbo';
    case 'medium':
      return 'gpt-3.5-turbo-16k';
    case 'high':
      return 'gpt-4';
    default:
      return 'gpt-3.5-turbo';
  }
}

// Cache for OpenAI responses (in-memory, can be replaced with Redis)
class OpenAICache {
  private cache: Map<string, { data: any; timestamp: number }>;
  private ttl: number;

  constructor(ttlMinutes: number = 60) {
    this.cache = new Map();
    this.ttl = ttlMinutes * 60 * 1000;
  }

  set(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  get(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() - cached.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  clear(): void {
    this.cache.clear();
  }
}

export const openAICache = new OpenAICache(60);

// Optimized OpenAI request with caching
export async function optimizedOpenAIRequest(
  prompt: string,
  options: {
    cacheKey?: string;
    model?: string;
    temperature?: number;
    maxTokens?: number;
  } = {}
) {
  // Check cache if key provided
  if (options.cacheKey) {
    const cached = openAICache.get(options.cacheKey);
    if (cached) {
      return cached;
    }
  }

  const model = options.model || 'gpt-3.5-turbo';
  const maxTokens = options.maxTokens || 1000;

  const response = await openai.chat.completions.create({
    model,
    messages: [{ role: 'user', content: prompt }],
    temperature: options.temperature ?? 0.2,
    max_tokens: maxTokens,
  });

  const result = response.choices[0].message.content;

  // Cache result if key provided
  if (options.cacheKey && result) {
    openAICache.set(options.cacheKey, result);
  }

  return result;
}

// Parse JSON from OpenAI response safely
export function parseOpenAIResponse(response: string | null): any {
  if (!response) return null;
  
  try {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }
    
    // Try to parse directly
    return JSON.parse(response);
  } catch (error) {
    console.error('Failed to parse OpenAI response:', error);
    return null;
  }
}
