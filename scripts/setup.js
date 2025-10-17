#!/usr/bin/env node

/**
 * Setup Script for Safe Space Finder
 * 
 * This script helps set up the development environment by:
 * 1. Checking for required dependencies
 * 2. Generating necessary secrets
 * 3. Creating .env.local if it doesn't exist
 * 4. Providing next steps
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🚀 Safe Space Finder - Setup Script\n');

// Check if .env.local exists
const envPath = path.join(__dirname, '..', '.env.local');
const envTemplatePath = path.join(__dirname, '..', '.env.local.template');
const envExists = fs.existsSync(envPath);

if (!envExists) {
  console.log('📝 Creating .env.local from template...');
  
  if (fs.existsSync(envTemplatePath)) {
    fs.copyFileSync(envTemplatePath, envPath);
    console.log('✅ Created .env.local\n');
  } else {
    console.log('❌ Error: .env.local.template not found\n');
    process.exit(1);
  }
} else {
  console.log('✅ .env.local already exists\n');
}

// Generate NEXTAUTH_SECRET
console.log('🔐 Generating NEXTAUTH_SECRET...');
const secret = crypto.randomBytes(32).toString('base64');
console.log(`Generated secret: ${secret}\n`);

// Read current .env.local
let envContent = fs.readFileSync(envPath, 'utf8');

// Update NEXTAUTH_SECRET if it's still the placeholder
if (envContent.includes('NEXTAUTH_SECRET="your-nextauth-secret-here"')) {
  envContent = envContent.replace(
    'NEXTAUTH_SECRET="your-nextauth-secret-here"',
    `NEXTAUTH_SECRET="${secret}"`
  );
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Updated NEXTAUTH_SECRET in .env.local\n');
} else {
  console.log('ℹ️  NEXTAUTH_SECRET already configured\n');
}

// Check for required dependencies
console.log('📦 Checking dependencies...');
const packageJsonPath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };

const requiredDeps = {
  'next': 'Next.js framework',
  'next-auth': 'Authentication',
  '@supabase/supabase-js': 'Database client',
  'cloudinary': 'Image uploads',
  'react': 'React library',
  'typescript': 'TypeScript'
};

let missingDeps = [];

for (const [dep, description] of Object.entries(requiredDeps)) {
  if (dependencies[dep]) {
    console.log(`✅ ${dep} - ${description}`);
  } else {
    console.log(`❌ ${dep} - ${description} (MISSING)`);
    missingDeps.push(dep);
  }
}

if (missingDeps.length > 0) {
  console.log(`\n⚠️  Missing dependencies detected. Install them with:`);
  console.log(`npm install ${missingDeps.join(' ')}\n`);
} else {
  console.log('\n✅ All required dependencies installed\n');
}

// Provide next steps
console.log('📋 Next Steps:\n');
console.log('1. Install missing dependencies (if any):');
console.log('   npm install cloudinary\n');

console.log('2. Configure your .env.local file with:');
console.log('   - Supabase credentials (get from https://supabase.com)');
console.log('   - Google OAuth credentials (get from https://console.cloud.google.com)');
console.log('   - GitHub OAuth credentials (get from https://github.com/settings/developers)');
console.log('   - Email server credentials (Gmail or SendGrid)');
console.log('   - Cloudinary credentials (get from https://cloudinary.com)');
console.log('   - Google Maps API key\n');

console.log('3. Set up your Supabase database:');
console.log('   - Run the schema: supabase/schema.sql');
console.log('   - Enable PostGIS extension');
console.log('   - Verify RLS policies are active\n');

console.log('4. Configure OAuth applications:');
console.log('   - Google: Add redirect URI http://localhost:3000/api/auth/callback/google');
console.log('   - GitHub: Add callback URL http://localhost:3000/api/auth/callback/github\n');

console.log('5. Start the development server:');
console.log('   npm run dev\n');

console.log('6. For deployment instructions, see:');
console.log('   docs/DEPLOYMENT.md\n');

console.log('7. For complete backend documentation, see:');
console.log('   docs/BACKEND-COMPLETE.md\n');

console.log('✨ Setup complete! Happy coding!\n');
