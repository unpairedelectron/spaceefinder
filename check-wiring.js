// Comprehensive wiring check for Safe Space Finder
const fs = require('fs');
const path = require('path');

console.log('\n═══════════════════════════════════════════════════════');
console.log('  🔍 Safe Space Finder - Wiring Check');
console.log('═══════════════════════════════════════════════════════\n');

let allGood = true;
const issues = [];
const warnings = [];

// Check 1: Environment Variables
console.log('📋 Checking Environment Variables...\n');
require('dotenv').config({ path: '.env.local' });

const requiredEnvVars = [
  { name: 'NEXT_PUBLIC_SUPABASE_URL', critical: true },
  { name: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', critical: true },
  { name: 'SUPABASE_SERVICE_ROLE_KEY', critical: true },
  { name: 'NEXTAUTH_URL', critical: true },
  { name: 'NEXTAUTH_SECRET', critical: true },
  { name: 'NEXT_PUBLIC_GOOGLE_MAPS_API_KEY', critical: true },
  { name: 'OPENAI_API_KEY', critical: true },
  { name: 'GOOGLE_CLIENT_ID', critical: false },
  { name: 'GOOGLE_CLIENT_SECRET', critical: false },
];

requiredEnvVars.forEach(({ name, critical }) => {
  const value = process.env[name];
  if (!value || value.includes('placeholder') || value.includes('your-')) {
    if (critical) {
      console.log(`   ❌ ${name}: Missing or invalid`);
      issues.push(`Missing critical environment variable: ${name}`);
      allGood = false;
    } else {
      console.log(`   ⚠️  ${name}: Not configured (optional)`);
      warnings.push(`Optional environment variable not configured: ${name}`);
    }
  } else {
    console.log(`   ✅ ${name}: Configured`);
  }
});

// Check 2: AI Module Files
console.log('\n📁 Checking AI Module Files...\n');

const aiModules = [
  'src/lib/ai/openai-config.ts',
  'src/lib/ai/context-analyzer.ts',
  'src/lib/ai/natural-language-search.ts',
  'src/lib/ai/location-ranker.ts',
  'src/lib/ai/routing-analyzer.ts',
];

aiModules.forEach(file => {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    
    // Check for proper imports
    const hasImports = content.includes('import') || content.includes('require');
    const hasExports = content.includes('export');
    
    if (hasImports && hasExports) {
      console.log(`   ✅ ${file}: Exists and properly structured`);
    } else {
      console.log(`   ⚠️  ${file}: Exists but may have structure issues`);
      warnings.push(`File may have issues: ${file}`);
    }
  } else {
    console.log(`   ❌ ${file}: Missing`);
    issues.push(`Missing AI module: ${file}`);
    allGood = false;
  }
});

// Check 3: Google Maps Config
console.log('\n🗺️  Checking Google Maps Configuration...\n');

const mapsConfigPath = path.join(__dirname, 'src/lib/maps/google-maps-config.ts');
if (fs.existsSync(mapsConfigPath)) {
  const content = fs.readFileSync(mapsConfigPath, 'utf8');
  
  const checks = [
    { pattern: /googleMapsConfig/, name: 'Google Maps config object' },
    { pattern: /mapStyles/, name: 'Map styles definition' },
    { pattern: /getOptimalZoomLevel/, name: 'Zoom level function' },
    { pattern: /placeTypeMapping/, name: 'Place type mapping' },
    { pattern: /accessibilityFeatureMapping/, name: 'Accessibility feature mapping' },
  ];
  
  checks.forEach(({ pattern, name }) => {
    if (pattern.test(content)) {
      console.log(`   ✅ ${name}: Found`);
    } else {
      console.log(`   ❌ ${name}: Missing`);
      issues.push(`Missing in google-maps-config.ts: ${name}`);
      allGood = false;
    }
  });
} else {
  console.log('   ❌ google-maps-config.ts: File missing');
  issues.push('Missing file: src/lib/maps/google-maps-config.ts');
  allGood = false;
}

// Check 4: API Endpoints
console.log('\n🌐 Checking API Endpoints...\n');

const apiEndpoints = [
  { path: 'src/app/api/ai/search/route.ts', name: 'AI Search API' },
  { path: 'src/app/api/spaces/route.ts', name: 'Spaces API' },
  { path: 'src/app/api/reviews/route.ts', name: 'Reviews API' },
  { path: 'src/app/api/users/[id]/route.ts', name: 'Users API' },
];

apiEndpoints.forEach(({ path: filePath, name }) => {
  const fullPath = path.join(__dirname, filePath);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const hasGET = content.includes('export async function GET');
    const hasPOST = content.includes('export async function POST');
    const hasPUT = content.includes('export async function PUT');
    const hasDELETE = content.includes('export async function DELETE');
    
    const methods = [];
    if (hasGET) methods.push('GET');
    if (hasPOST) methods.push('POST');
    if (hasPUT) methods.push('PUT');
    if (hasDELETE) methods.push('DELETE');
    
    console.log(`   ✅ ${name}: ${methods.join(', ') || 'No methods'}`);
  } else {
    console.log(`   ❌ ${name}: Missing`);
    warnings.push(`API endpoint missing: ${filePath}`);
  }
});

// Check 5: NPM Dependencies
console.log('\n📦 Checking NPM Dependencies...\n');

const packageJsonPath = path.join(__dirname, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

const requiredDeps = [
  { name: 'openai', critical: true, category: 'AI' },
  { name: '@googlemaps/js-api-loader', critical: true, category: 'Maps' },
  { name: 'next', critical: true, category: 'Core' },
  { name: '@supabase/supabase-js', critical: true, category: 'Database' },
  { name: 'next-auth', critical: true, category: 'Auth' },
];

requiredDeps.forEach(({ name, critical, category }) => {
  const inDeps = packageJson.dependencies?.[name];
  const inDevDeps = packageJson.devDependencies?.[name];
  
  if (inDeps || inDevDeps) {
    const version = inDeps || inDevDeps;
    console.log(`   ✅ ${name} (${category}): ${version}`);
  } else {
    if (critical) {
      console.log(`   ❌ ${name} (${category}): Not installed`);
      issues.push(`Missing critical dependency: ${name}`);
      allGood = false;
    } else {
      console.log(`   ⚠️  ${name} (${category}): Not installed (optional)`);
      warnings.push(`Optional dependency missing: ${name}`);
    }
  }
});

// Check 6: File Structure
console.log('\n📂 Checking Project Structure...\n');

const requiredDirs = [
  'src/app',
  'src/components',
  'src/lib',
  'src/lib/ai',
  'src/lib/maps',
  'src/app/api',
  'src/app/api/ai',
  'docs',
];

requiredDirs.forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  if (fs.existsSync(fullPath)) {
    console.log(`   ✅ ${dir}/`);
  } else {
    console.log(`   ❌ ${dir}/: Missing`);
    issues.push(`Missing directory: ${dir}`);
    allGood = false;
  }
});

// Check 7: Import Validation
console.log('\n🔗 Checking Import Statements...\n');

const filesToCheck = [
  {
    file: 'src/lib/ai/context-analyzer.ts',
    expectedImports: ['openai-config', 'optimizedOpenAIRequest', 'parseOpenAIResponse']
  },
  {
    file: 'src/lib/ai/natural-language-search.ts',
    expectedImports: ['openai-config', 'context-analyzer']
  },
  {
    file: 'src/lib/ai/location-ranker.ts',
    expectedImports: ['openai-config', 'context-analyzer']
  },
  {
    file: 'src/lib/ai/routing-analyzer.ts',
    expectedImports: ['openai-config']
  },
  {
    file: 'src/app/api/ai/search/route.ts',
    expectedImports: ['natural-language-search', 'context-analyzer', 'location-ranker']
  },
];

filesToCheck.forEach(({ file, expectedImports }) => {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const missingImports = expectedImports.filter(imp => !content.includes(imp));
    
    if (missingImports.length === 0) {
      console.log(`   ✅ ${file}: All imports present`);
    } else {
      console.log(`   ⚠️  ${file}: Missing imports - ${missingImports.join(', ')}`);
      warnings.push(`File ${file} may have missing imports`);
    }
  }
});

// Final Summary
console.log('\n═══════════════════════════════════════════════════════');
console.log('  📊 Summary');
console.log('═══════════════════════════════════════════════════════\n');

if (allGood && issues.length === 0) {
  console.log('✅ ALL SYSTEMS GO! Everything is wired correctly!\n');
  
  if (warnings.length > 0) {
    console.log('⚠️  Minor Warnings (non-critical):\n');
    warnings.forEach((warning, i) => {
      console.log(`   ${i + 1}. ${warning}`);
    });
    console.log('');
  }
  
  console.log('🎉 Your Safe Space Finder is ready for:');
  console.log('   • AI-powered natural language search');
  console.log('   • Context-aware recommendations');
  console.log('   • Intelligent location ranking');
  console.log('   • Accessibility-focused routing');
  console.log('   • Google Maps integration\n');
  
  console.log('📝 Next Steps:');
  console.log('   1. Run: npm run dev');
  console.log('   2. Test AI search: node test-api-keys.js');
  console.log('   3. Check Google Maps APIs are enabled in Cloud Console');
  console.log('   4. Test the frontend at http://localhost:3000\n');
  
} else {
  console.log('❌ Issues Found:\n');
  issues.forEach((issue, i) => {
    console.log(`   ${i + 1}. ${issue}`);
  });
  console.log('');
  
  if (warnings.length > 0) {
    console.log('⚠️  Warnings:\n');
    warnings.forEach((warning, i) => {
      console.log(`   ${i + 1}. ${warning}`);
    });
    console.log('');
  }
  
  console.log('🔧 Action Required:');
  console.log('   → Fix the critical issues above');
  console.log('   → Check docs/API-KEYS-SETUP-GUIDE.md for help');
  console.log('   → Run this script again after fixing\n');
}

console.log('═══════════════════════════════════════════════════════\n');

process.exit(allGood ? 0 : 1);
