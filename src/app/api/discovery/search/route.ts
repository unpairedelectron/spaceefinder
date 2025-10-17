/**
 * Business Discovery API - Search (with AI - EXPENSIVE!)
 * 
 * POST /api/discovery/search
 * ⚠️  WARNING: This endpoint uses OpenAI for every business!
 * ⚠️  Cost: ~$0.50 per search (20 OpenAI API calls)
 * ⚠️  Speed: 30+ seconds
 * 
 * 🚀 USE /api/discovery/search-fast INSTEAD for 95% cost savings!
 * 
 * This endpoint is DISABLED by default to prevent accidental token waste.
 */

import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  // DISABLED to prevent token waste
  return NextResponse.json(
    { 
      error: 'This endpoint is disabled to prevent OpenAI token waste',
      message: 'Use /api/discovery/search-fast instead (95% faster, $0 OpenAI cost)',
      hint: 'If you need AI analysis, restore the original code from Git history',
      tokensSaved: '40,000+ tokens per search',
      costSavings: '$0.50 per search'
    },
    { status: 410 } // 410 Gone - Endpoint intentionally disabled
  );
}
