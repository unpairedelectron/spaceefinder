/**
 * Crisis Detection API
 * POST /api/crisis/detect - Analyze text for crisis indicators
 */

import { NextRequest, NextResponse } from 'next/server';
import { CrisisSupport } from '@/lib/crisis/CrisisSupport';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    // Get user session (optional - crisis detection works without auth)
    const {
      data: { session },
    } = await supabase.auth.getSession();

    // Parse request body
    const body = await request.json();
    const { text, context = 'message' } = body;

    // Validate input
    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text content is required' },
        { status: 400 }
      );
    }

    // Check if crisis detection is appropriate for this context
    if (!CrisisSupport.shouldCheckForCrisis(context)) {
      return NextResponse.json({
        detected: false,
        message: 'Crisis detection not applicable for this context',
      });
    }

    // Detect crisis
    const detection = CrisisSupport.detectCrisis(text);

    // If crisis detected, log event and get resources
    if (detection.detected) {
      // Log crisis event
      await CrisisSupport.logCrisisEvent({
        userId: session?.user?.id,
        severity: detection.severity,
        keywords: detection.keywords,
        resourcesProvided: [],
        immediateHelp: detection.severity === 'critical',
      });

      // Get appropriate resources based on severity
      const urgency =
        detection.severity === 'critical' ? 'immediate' :
        detection.severity === 'high' ? 'urgent' :
        detection.severity === 'medium' ? 'moderate' : 'planning';

      const resources = await CrisisSupport.getCrisisResources({
        urgency,
        country: 'US', // TODO: Get from user profile or IP
      });

      // Return detection with resources
      return NextResponse.json({
        ...detection,
        resources: resources.slice(0, 5), // Top 5 most relevant
        message:
          detection.severity === 'critical'
            ? '⚠️ Immediate help is available. Please reach out now.'
            : 'Support resources are available if you need them.',
      });
    }

    // No crisis detected
    return NextResponse.json({
      detected: false,
      message: 'No immediate crisis indicators detected',
    });
  } catch (error) {
    console.error('Crisis detection API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
