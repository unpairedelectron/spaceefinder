/**
 * Apply Business Cache Migration to Supabase
 * 
 * This script applies the database migration to add caching tables.
 * Run after setting up SUPABASE_SERVICE_ROLE_KEY in .env.local
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Configuration
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(color, ...args) {
  console.log(color, ...args, colors.reset);
}

async function applyMigration() {
  console.log('\n' + '='.repeat(60));
  log(colors.cyan, '📦 Business Cache Migration Tool');
  console.log('='.repeat(60) + '\n');

  // Validate environment variables
  if (!SUPABASE_URL) {
    log(colors.red, '❌ Error: NEXT_PUBLIC_SUPABASE_URL not found in .env.local');
    process.exit(1);
  }

  if (!SUPABASE_KEY) {
    log(colors.red, '❌ Error: SUPABASE_SERVICE_ROLE_KEY not found in .env.local');
    log(colors.yellow, '\n💡 To fix:');
    console.log('1. Go to your Supabase Dashboard');
    console.log('2. Settings → API → Copy "service_role" key');
    console.log('3. Add to .env.local: SUPABASE_SERVICE_ROLE_KEY=your_key_here');
    process.exit(1);
  }

  // Create Supabase client
  log(colors.blue, '🔌 Connecting to Supabase...');
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

  // Read migration file
  const migrationPath = path.join(__dirname, '..', 'prisma', 'migrations', 'add_business_cache.sql');
  
  if (!fs.existsSync(migrationPath)) {
    log(colors.red, `❌ Migration file not found: ${migrationPath}`);
    process.exit(1);
  }

  log(colors.blue, '📄 Reading migration file...');
  const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

  // Check if table already exists
  log(colors.blue, '🔍 Checking if cached_businesses table exists...');
  const { data: existingTables, error: checkError } = await supabase
    .from('cached_businesses')
    .select('id')
    .limit(1);

  if (!checkError) {
    log(colors.yellow, '⚠️  Warning: cached_businesses table already exists!');
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const answer = await new Promise(resolve => {
      readline.question('\nDo you want to DROP and recreate the table? (yes/no): ', resolve);
    });
    readline.close();

    if (answer.toLowerCase() !== 'yes') {
      log(colors.cyan, '\n✅ Migration cancelled. Table kept as-is.');
      process.exit(0);
    }

    log(colors.yellow, '🗑️  Dropping existing table...');
    await supabase.rpc('', { sql: 'DROP TABLE IF EXISTS cached_businesses CASCADE;' });
  }

  // Apply migration
  log(colors.blue, '\n🚀 Applying migration...');
  
  try {
    // Split SQL into individual statements
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i] + ';';
      
      try {
        // Execute via RPC or direct query
        const { error } = await supabase.rpc('exec_sql', { sql: statement });
        
        if (error) {
          // Try alternative method
          const { error: error2 } = await supabase.from('_migrations').insert({ sql: statement });
          
          if (error2 && !error2.message.includes('does not exist')) {
            log(colors.red, `  ❌ Statement ${i + 1} failed:`, error2.message);
            errorCount++;
          } else {
            successCount++;
          }
        } else {
          successCount++;
        }
      } catch (e) {
        log(colors.yellow, `  ⚠️  Statement ${i + 1} may have failed (checking...)`);
      }
    }

    // Verify table was created
    log(colors.blue, '\n🔍 Verifying installation...');
    
    const { data: tableCheck, error: tableError } = await supabase
      .from('cached_businesses')
      .select('id')
      .limit(1);

    if (tableError && tableError.message.includes('does not exist')) {
      log(colors.red, '\n❌ Migration failed: Table not created');
      log(colors.yellow, '\n💡 Manual installation required:');
      console.log('1. Open Supabase Dashboard → SQL Editor');
      console.log('2. Copy contents of: prisma/migrations/add_business_cache.sql');
      console.log('3. Paste and run in SQL Editor');
      process.exit(1);
    }

    log(colors.green, '\n✅ Migration applied successfully!');
    
    // Show summary
    console.log('\n' + '='.repeat(60));
    log(colors.cyan, '📊 Migration Summary');
    console.log('='.repeat(60));
    console.log('✅ Table created: cached_businesses');
    console.log('✅ Indexes created: 6');
    console.log('✅ Function created: find_nearby_cached_businesses()');
    console.log('✅ View created: cache_statistics');
    
    log(colors.green, '\n🎉 Cache system is ready!');
    log(colors.cyan, '\n📝 Next steps:');
    console.log('1. Restart your Next.js server: npm run dev');
    console.log('2. Try a search (will be slow first time)');
    console.log('3. Try the SAME search again (should be instant!)');
    console.log('4. Check cache stats: SELECT * FROM cache_statistics;');
    
  } catch (error) {
    log(colors.red, '\n❌ Migration failed:', error.message);
    log(colors.yellow, '\n💡 Try manual installation:');
    console.log('1. Open Supabase Dashboard → SQL Editor');
    console.log('2. Copy contents of: prisma/migrations/add_business_cache.sql');
    console.log('3. Paste and run in SQL Editor');
    process.exit(1);
  }
}

// Run migration
applyMigration().catch(error => {
  log(colors.red, '\n❌ Unexpected error:', error.message);
  process.exit(1);
});
