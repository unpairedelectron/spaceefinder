# AI Business Discovery System - Installation Script

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  AI Business Discovery System Setup" -ForegroundColor Cyan
Write-Host "  Safe Space Finder - Pune & Mumbai" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Install npm packages
Write-Host "Step 1: Installing required npm packages..." -ForegroundColor Yellow
Write-Host "  - openai (OpenAI API client)" -ForegroundColor Gray
Write-Host "  - @googlemaps/google-maps-services-js (Google Maps API client)" -ForegroundColor Gray
Write-Host ""

npm install openai @googlemaps/google-maps-services-js

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Packages installed successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Package installation failed. Please check npm output above." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Step 2: Check for .env.local
Write-Host "Step 2: Checking environment variables..." -ForegroundColor Yellow

if (Test-Path ".env.local") {
    Write-Host "✅ .env.local file found" -ForegroundColor Green
    
    $envContent = Get-Content ".env.local" -Raw
    
    if ($envContent -match "GOOGLE_MAPS_API_KEY=") {
        if ($envContent -match "GOOGLE_MAPS_API_KEY=\s*$") {
            Write-Host "⚠️  GOOGLE_MAPS_API_KEY is empty - please add your key" -ForegroundColor Yellow
        } else {
            Write-Host "✅ GOOGLE_MAPS_API_KEY is set" -ForegroundColor Green
        }
    } else {
        Write-Host "⚠️  GOOGLE_MAPS_API_KEY not found - please add it" -ForegroundColor Yellow
    }
    
    if ($envContent -match "OPENAI_API_KEY=") {
        if ($envContent -match "OPENAI_API_KEY=\s*$") {
            Write-Host "⚠️  OPENAI_API_KEY is empty - please add your key" -ForegroundColor Yellow
        } else {
            Write-Host "✅ OPENAI_API_KEY is set" -ForegroundColor Green
        }
    } else {
        Write-Host "⚠️  OPENAI_API_KEY not found - please add it" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️  .env.local file not found - creating template..." -ForegroundColor Yellow
    
    $envTemplate = @"
# AI Business Discovery System - API Keys

# Google Maps API Key (required)
# Get from: https://console.cloud.google.com/
# Enable: Places API, Maps JavaScript API
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# OpenAI API Key (required)
# Get from: https://platform.openai.com/
# Requires: GPT-4 access & billing setup
OPENAI_API_KEY=your_openai_api_key_here
"@
    
    Set-Content -Path ".env.local" -Value $envTemplate
    Write-Host "✅ Created .env.local template - please add your API keys" -ForegroundColor Green
}

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Step 3: Verify TypeScript compilation
Write-Host "Step 3: Checking TypeScript compilation..." -ForegroundColor Yellow
Write-Host "  (This may take a moment)" -ForegroundColor Gray
Write-Host ""

$tscOutput = npx tsc --noEmit 2>&1
$tscErrors = $tscOutput | Select-String "error TS"

if ($tscErrors) {
    Write-Host "⚠️  Found TypeScript errors (may be expected if API keys not set):" -ForegroundColor Yellow
    Write-Host $tscErrors.Count "errors found" -ForegroundColor Gray
} else {
    Write-Host "✅ TypeScript compilation successful!" -ForegroundColor Green
}

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Summary
Write-Host "🎉 Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Add your API keys to .env.local" -ForegroundColor White
Write-Host "  2. Run: npm run dev" -ForegroundColor White
Write-Host "  3. Visit: http://localhost:3000/admin/discovery" -ForegroundColor White
Write-Host ""
Write-Host "Documentation:" -ForegroundColor Cyan
Write-Host "  - Quick Setup: docs/QUICK-SETUP.md" -ForegroundColor White
Write-Host "  - Full Guide: docs/AI-BUSINESS-DISCOVERY.md" -ForegroundColor White
Write-Host "  - Summary: docs/IMPLEMENTATION-SUMMARY.md" -ForegroundColor White
Write-Host ""
Write-Host "Test Queries:" -ForegroundColor Cyan
Write-Host "  - 'wheelchair accessible restaurants'" -ForegroundColor White
Write-Host "  - 'LGBTQ+ friendly cafes'" -ForegroundColor White
Write-Host "  - 'sensory-friendly libraries'" -ForegroundColor White
Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Happy discovering! 🚀" -ForegroundColor Green
