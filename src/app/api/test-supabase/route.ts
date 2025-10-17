/**
 * Test Supabase Auth and Database via Next.js API
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(request: NextRequest) {
  const results = {
    timestamp: new Date().toISOString(),
    tests: [] as any[],
    summary: {
      passed: 0,
      failed: 0,
      warnings: 0
    }
  };

  // Test 1: Environment Variables
  const envTest = {
    name: 'Environment Variables',
    status: 'passed',
    details: {
      SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ? '✓ Set' : '✗ Missing',
      ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✓ Set' : '✗ Missing',
      SERVICE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? '✓ Set' : '✗ Missing'
    }
  };

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    envTest.status = 'failed';
    results.summary.failed++;
  } else {
    results.summary.passed++;
  }
  results.tests.push(envTest);

  // Initialize clients
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  // Test 2: Client Initialization
  const clientTest = {
    name: 'Supabase Client Initialization',
    status: supabase ? 'passed' : 'failed',
    details: {
      clientCreated: !!supabase,
      url: supabaseUrl
    }
  };
  results.tests.push(clientTest);
  results.summary[clientTest.status === 'passed' ? 'passed' : 'failed']++;

  // Test 3: Auth Service
  try {
    const { data, error } = await supabase.auth.getSession();
    
    const authTest = {
      name: 'Auth Service',
      status: error ? 'failed' : 'passed',
      details: {
        sessionActive: !!data.session,
        error: error?.message || null,
        message: 'Auth client accessible (no active session expected)'
      }
    };
    results.tests.push(authTest);
    results.summary[authTest.status === 'passed' ? 'passed' : 'failed']++;
  } catch (err: any) {
    results.tests.push({
      name: 'Auth Service',
      status: 'failed',
      details: {
        error: err.message
      }
    });
    results.summary.failed++;
  }

  // Test 4: Database Connection
  try {
    const { data, error, count } = await supabase
      .from('spaces')
      .select('*', { count: 'exact', head: true });

    if (error) {
      if (error.code === '42P01') {
        results.tests.push({
          name: 'Database Connection',
          status: 'warning',
          details: {
            message: 'Connected to database, but "spaces" table does not exist',
            recommendation: 'Run database migrations to create tables',
            error: error.message
          }
        });
        results.summary.warnings++;
      } else {
        results.tests.push({
          name: 'Database Connection',
          status: 'failed',
          details: {
            error: error.message,
            code: error.code
          }
        });
        results.summary.failed++;
      }
    } else {
      results.tests.push({
        name: 'Database Connection',
        status: 'passed',
        details: {
          message: 'Successfully connected to database',
          spaceCount: count || 0
        }
      });
      results.summary.passed++;
    }
  } catch (err: any) {
    results.tests.push({
      name: 'Database Connection',
      status: 'failed',
      details: {
        error: err.message
      }
    });
    results.summary.failed++;
  }

  // Test 5: Service Role (if available)
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const supabaseAdmin = createClient(
        supabaseUrl,
        process.env.SUPABASE_SERVICE_ROLE_KEY
      );

      const { error } = await supabaseAdmin
        .from('spaces')
        .select('count')
        .limit(1);

      if (error && error.code === '42P01') {
        results.tests.push({
          name: 'Service Role Access',
          status: 'warning',
          details: {
            message: 'Service role key is valid (table missing is expected)',
            authenticated: true
          }
        });
        results.summary.warnings++;
      } else if (error) {
        results.tests.push({
          name: 'Service Role Access',
          status: 'failed',
          details: {
            error: error.message
          }
        });
        results.summary.failed++;
      } else {
        results.tests.push({
          name: 'Service Role Access',
          status: 'passed',
          details: {
            message: 'Service role authentication successful',
            bypasses_rls: true
          }
        });
        results.summary.passed++;
      }
    } catch (err: any) {
      results.tests.push({
        name: 'Service Role Access',
        status: 'failed',
        details: {
          error: err.message
        }
      });
      results.summary.failed++;
    }
  }

  // Overall status
  const overallStatus = results.summary.failed === 0 
    ? (results.summary.warnings > 0 ? 'partial' : 'success')
    : 'error';

  return NextResponse.json({
    status: overallStatus,
    message: getStatusMessage(overallStatus, results.summary),
    ...results
  }, { status: overallStatus === 'error' ? 500 : 200 });
}

function getStatusMessage(status: string, summary: any): string {
  if (status === 'success') {
    return '✅ All Supabase tests passed! Your configuration is working correctly.';
  } else if (status === 'partial') {
    return '⚠️ Supabase is configured correctly, but some setup steps remain (e.g., database migrations).';
  } else {
    return '❌ Some Supabase tests failed. Please check the details below.';
  }
}
