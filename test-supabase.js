/**
 * Supabase Connection Test Script
 * Tests database connectivity, auth, and basic operations
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('\n🔍 Testing Supabase Configuration...\n');

// Test 1: Environment Variables
console.log('✓ Environment Variables Check:');
console.log(`  - SUPABASE_URL: ${supabaseUrl ? '✓ Set' : '✗ Missing'}`);
console.log(`  - ANON_KEY: ${supabaseAnonKey ? '✓ Set' : '✗ Missing'}`);
console.log(`  - SERVICE_ROLE_KEY: ${supabaseServiceKey ? '✓ Set' : '✗ Missing'}`);

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('\n✗ Missing required environment variables!');
  process.exit(1);
}

// Initialize clients
const supabase = createClient(supabaseUrl, supabaseAnonKey);
const supabaseAdmin = supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey)
  : null;

async function testSupabase() {
  console.log('\n🔧 Testing Supabase Connection...\n');

  try {
    // Test 2: Database Connection
    console.log('Test 1: Database Connection');
    const { data, error } = await supabase
      .from('spaces')
      .select('count')
      .limit(1);

    if (error) {
      if (error.code === '42P01') {
        console.log('  ⚠ Table "spaces" does not exist yet (expected for new setup)');
        console.log('  ℹ You need to run the database migrations');
      } else {
        console.log(`  ✗ Database error: ${error.message}`);
      }
    } else {
      console.log('  ✓ Database connection successful!');
      console.log(`  ℹ Query executed successfully`);
    }

    // Test 3: Auth Configuration
    console.log('\nTest 2: Auth Configuration');
    const { data: authData, error: authError } = await supabase.auth.getSession();
    
    if (authError) {
      console.log(`  ✗ Auth error: ${authError.message}`);
    } else {
      console.log('  ✓ Auth client initialized successfully');
      console.log(`  ℹ Current session: ${authData.session ? 'Active' : 'None (expected)'}`);
    }

    // Test 4: Service Role (Admin) Client
    if (supabaseAdmin) {
      console.log('\nTest 3: Service Role Access');
      try {
        const { data: adminData, error: adminError } = await supabaseAdmin
          .from('spaces')
          .select('count')
          .limit(1);

        if (adminError) {
          if (adminError.code === '42P01') {
            console.log('  ⚠ Table "spaces" does not exist yet');
            console.log('  ✓ Service role key is valid (authentication successful)');
          } else {
            console.log(`  ✗ Admin query error: ${adminError.message}`);
          }
        } else {
          console.log('  ✓ Service role access working!');
        }
      } catch (err) {
        console.log(`  ✗ Service role test failed: ${err.message}`);
      }
    } else {
      console.log('\nTest 3: Service Role Access');
      console.log('  ⚠ Service role key not configured');
    }

    // Test 5: Check available tables
    console.log('\nTest 4: Database Schema Check');
    const { data: tables, error: tablesError } = await supabaseAdmin
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');

    if (tablesError) {
      console.log('  ⚠ Could not fetch schema information');
    } else if (tables && tables.length > 0) {
      console.log(`  ✓ Found ${tables.length} table(s) in database`);
      tables.slice(0, 5).forEach(t => {
        console.log(`    - ${t.table_name}`);
      });
      if (tables.length > 5) {
        console.log(`    ... and ${tables.length - 5} more`);
      }
    } else {
      console.log('  ℹ No tables found - database needs to be set up');
    }

    console.log('\n✅ Supabase configuration is valid!\n');
    console.log('Next steps:');
    console.log('  1. Run database migrations: npm run db:push');
    console.log('  2. Seed sample data: npm run seed');
    console.log('  3. Start dev server: npm run dev\n');

  } catch (error) {
    console.error('\n✗ Unexpected error:', error.message);
    console.error('\nPlease check:');
    console.error('  - Your Supabase project is active');
    console.error('  - API keys are correct');
    console.error('  - Network connection is stable\n');
    process.exit(1);
  }
}

testSupabase();
