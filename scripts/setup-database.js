/**
 * Database Setup Script
 * Sets up the Supabase database schema and seeds initial data
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  console.error('   NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupDatabase() {
  console.log('\n🚀 Starting Database Setup...\n');

  try {
    // Check if we can connect
    console.log('1️⃣  Testing connection...');
    const { error: connectionError } = await supabase
      .from('spaces')
      .select('count')
      .limit(1);

    if (connectionError && connectionError.code === '42P01') {
      console.log('   ⚠️  Tables not found. Need to run schema.sql first.\n');
      console.log('   📋 To set up the database:');
      console.log('   1. Go to your Supabase project dashboard');
      console.log('   2. Navigate to SQL Editor');
      console.log('   3. Copy and paste the contents of supabase/schema.sql');
      console.log('   4. Click "Run" to execute');
      console.log('   5. Then run this script again\n');
      console.log('   💡 Or use Supabase CLI:');
      console.log('      supabase db push\n');
      process.exit(1);
    } else if (connectionError) {
      throw connectionError;
    }

    console.log('   ✅ Database connection successful!\n');

    // Check if data already exists
    console.log('2️⃣  Checking existing data...');
    const { count, error: countError } = await supabase
      .from('spaces')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      throw countError;
    }

    if (count && count > 0) {
      console.log(`   ℹ️  Database already has ${count} spaces`);
      console.log('   Do you want to add more seed data? (This will not delete existing data)');
      console.log('   You can run: node scripts/seed-spaces.js\n');
      return;
    }

    console.log('   ✅ Database is empty, ready for seeding\n');

    // Run seed file
    console.log('3️⃣  Running seed data...');
    console.log('   ⚠️  Note: Auto-seeding is not yet implemented');
    console.log('   📋 To seed the database:');
    console.log('   1. Go to your Supabase project dashboard');
    console.log('   2. Navigate to SQL Editor');
    console.log('   3. Copy and paste the contents of supabase/seed.sql');
    console.log('   4. Click "Run" to execute\n');
    console.log('   💡 Or create a custom seed script for your needs\n');

    console.log('✅ Database setup check complete!\n');

  } catch (error) {
    console.error('❌ Error during setup:', error.message);
    if (error.details) {
      console.error('   Details:', error.details);
    }
    if (error.hint) {
      console.error('   Hint:', error.hint);
    }
    process.exit(1);
  }
}

setupDatabase();
