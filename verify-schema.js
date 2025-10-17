/**
 * Verify Supabase Database Schema
 * Run this after executing the schema.sql file
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('\n🔍 Verifying Supabase Database Schema...\n');

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing environment variables!');
  console.error('Make sure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function verifySchema() {
  const results = {
    tables: [],
    extensions: [],
    policies: [],
    indexes: [],
    functions: []
  };

  try {
    console.log('📊 Checking Tables...\n');

    // Expected tables
    const expectedTables = [
      'user_profiles',
      'mental_health_providers',
      'provider_reviews',
      'appointments',
      'user_favorites',
      'crisis_resources',
      'search_analytics',
      'forum_categories',
      'forum_posts',
      'post_replies',
      'content_likes',
      'support_groups',
      'group_members',
      'content_reports'
    ];

    for (const table of expectedTables) {
      try {
        const { count, error } = await supabase
          .from(table)
          .select('*', { count: 'exact', head: true });

        if (error) {
          console.log(`  ❌ ${table}: ${error.message}`);
          results.tables.push({ name: table, status: 'missing', error: error.message });
        } else {
          console.log(`  ✅ ${table} (${count || 0} records)`);
          results.tables.push({ name: table, status: 'exists', count: count || 0 });
        }
      } catch (err) {
        console.log(`  ❌ ${table}: ${err.message}`);
        results.tables.push({ name: table, status: 'error', error: err.message });
      }
    }

    // Check extensions
    console.log('\n🔌 Checking Extensions...\n');
    try {
      const { data: extensions } = await supabase.rpc('pg_available_extensions');
      const requiredExtensions = ['uuid-ossp', 'postgis', 'pg_trgm', 'fuzzystrmatch'];
      
      for (const ext of requiredExtensions) {
        const installed = extensions?.some(e => e.name === ext && e.installed_version);
        console.log(`  ${installed ? '✅' : '❌'} ${ext}`);
        results.extensions.push({ name: ext, installed });
      }
    } catch (err) {
      console.log('  ⚠️  Could not check extensions (requires admin access)');
    }

    // Summary
    console.log('\n📈 Summary:\n');
    const tablesExist = results.tables.filter(t => t.status === 'exists').length;
    const tablesMissing = results.tables.filter(t => t.status !== 'exists').length;
    
    console.log(`  Tables: ${tablesExist}/${expectedTables.length} exist`);
    
    if (tablesMissing === 0) {
      console.log('\n✅ Database schema is fully set up!');
      console.log('\n🎯 Next steps:');
      console.log('  1. (Optional) Seed sample data: npm run seed');
      console.log('  2. Start development: npm run dev');
      console.log('  3. Visit http://localhost:3000\n');
    } else {
      console.log('\n⚠️  Some tables are missing. Please run the schema.sql file in Supabase.');
      console.log('   See DATABASE_SETUP.md for instructions.\n');
      
      const missing = results.tables.filter(t => t.status !== 'exists');
      console.log('Missing tables:');
      missing.forEach(t => console.log(`  - ${t.name}`));
    }

    return {
      success: tablesMissing === 0,
      results
    };

  } catch (error) {
    console.error('\n❌ Error verifying schema:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Run verification
verifySchema()
  .then(result => {
    process.exit(result.success ? 0 : 1);
  })
  .catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
