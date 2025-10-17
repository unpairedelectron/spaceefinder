const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

/**
 * Generate secure random secrets for NextAuth
 */
function generateSecrets() {
  const nextAuthSecret = crypto.randomBytes(32).toString('base64');
  
  console.log('\n=== Generated Secrets ===\n');
  console.log('Add these to your .env.local file:\n');
  console.log(`NEXTAUTH_SECRET="${nextAuthSecret}"`);
  console.log('\n========================\n');
  
  // Optionally update .env.local if it exists
  const envPath = path.join(__dirname, '..', '.env.local');
  
  if (fs.existsSync(envPath)) {
    let envContent = fs.readFileSync(envPath, 'utf8');
    
    if (envContent.includes('NEXTAUTH_SECRET=')) {
      envContent = envContent.replace(
        /NEXTAUTH_SECRET="[^"]*"/,
        `NEXTAUTH_SECRET="${nextAuthSecret}"`
      );
    } else {
      envContent += `\nNEXTAUTH_SECRET="${nextAuthSecret}"\n`;
    }
    
    fs.writeFileSync(envPath, envContent);
    console.log('✓ Updated .env.local with new NEXTAUTH_SECRET\n');
  } else {
    console.log('⚠ .env.local not found. Please create it from .env.local.template\n');
  }
}

generateSecrets();
