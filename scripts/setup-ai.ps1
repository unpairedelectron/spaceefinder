# Quick Setup Script for AI Integration (Windows PowerShell)
# Run this after pulling the AI integration code

Write-Host "🤖 Safe Space Finder - AI Integration Setup" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js detected: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Install AI dependencies
Write-Host "📦 Installing AI dependencies..." -ForegroundColor Yellow
npm install openai @googlemaps/js-api-loader

Write-Host ""
Write-Host "✅ Dependencies installed!" -ForegroundColor Green
Write-Host ""

# Check for .env.local
if (!(Test-Path .env.local)) {
    Write-Host "📝 Creating .env.local from template..." -ForegroundColor Yellow
    Copy-Item .env.local.template .env.local
    Write-Host "✅ Created .env.local" -ForegroundColor Green
} else {
    Write-Host "ℹ️  .env.local already exists" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "🔑 Required API Keys:" -ForegroundColor Cyan
Write-Host "====================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. OpenAI API Key"
Write-Host "   → Get from: https://platform.openai.com/api-keys"
Write-Host "   → Add to .env.local as: OPENAI_API_KEY=sk-..."
Write-Host ""
Write-Host "2. Google Maps API Key (if not already set)"
Write-Host "   → Get from: https://console.cloud.google.com"
Write-Host "   → Enable these 7 APIs:"
Write-Host "     - Maps JavaScript API"
Write-Host "     - Places API"
Write-Host "     - Directions API"
Write-Host "     - Distance Matrix API"
Write-Host "     - Geocoding API"
Write-Host "     - Geolocation API"
Write-Host "     - Roads API"
Write-Host "   → Add to .env.local as: NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIza..."
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "================"
Write-Host "   → docs\AI-INTEGRATION-COMPLETE.md - Quick start guide"
Write-Host "   → docs\AI-SYSTEM-DOCUMENTATION.md - Complete technical docs"
Write-Host ""
Write-Host "🧪 Test the AI system:" -ForegroundColor Cyan
Write-Host "===================="
Write-Host "   1. Add API keys to .env.local"
Write-Host "   2. Run: npm run dev"
Write-Host "   3. Test endpoint with PowerShell:"
Write-Host ""
Write-Host '   $body = @{' -ForegroundColor Gray
Write-Host '       query = "quiet cafe near me"' -ForegroundColor Gray
Write-Host '       location = @{ lat = 40.7128; lng = -74.0060 }' -ForegroundColor Gray
Write-Host '   } | ConvertTo-Json' -ForegroundColor Gray
Write-Host ""
Write-Host '   Invoke-RestMethod -Uri "http://localhost:3000/api/ai/search" `' -ForegroundColor Gray
Write-Host '       -Method POST -Body $body -ContentType "application/json"' -ForegroundColor Gray
Write-Host ""
Write-Host "✨ Setup complete! Add your API keys to get started." -ForegroundColor Green
