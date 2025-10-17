#!/bin/bash

# Quick Setup Script for AI Integration
# Run this after pulling the AI integration code

echo "🤖 Safe Space Finder - AI Integration Setup"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js detected: $(node --version)"
echo ""

# Install AI dependencies
echo "📦 Installing AI dependencies..."
npm install openai @googlemaps/js-api-loader

echo ""
echo "✅ Dependencies installed!"
echo ""

# Check for .env.local
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local from template..."
    cp .env.local.template .env.local
    echo "✅ Created .env.local"
else
    echo "ℹ️  .env.local already exists"
fi

echo ""
echo "🔑 Required API Keys:"
echo "===================="
echo ""
echo "1. OpenAI API Key"
echo "   → Get from: https://platform.openai.com/api-keys"
echo "   → Add to .env.local as: OPENAI_API_KEY=sk-..."
echo ""
echo "2. Google Maps API Key (if not already set)"
echo "   → Get from: https://console.cloud.google.com"
echo "   → Enable these 7 APIs:"
echo "     - Maps JavaScript API"
echo "     - Places API"
echo "     - Directions API"
echo "     - Distance Matrix API"
echo "     - Geocoding API"
echo "     - Geolocation API"
echo "     - Roads API"
echo "   → Add to .env.local as: NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIza..."
echo ""
echo "📚 Documentation:"
echo "================"
echo "   → docs/AI-INTEGRATION-COMPLETE.md - Quick start guide"
echo "   → docs/AI-SYSTEM-DOCUMENTATION.md - Complete technical docs"
echo ""
echo "🧪 Test the AI system:"
echo "===================="
echo "   1. Add API keys to .env.local"
echo "   2. Run: npm run dev"
echo "   3. Test endpoint: curl -X POST http://localhost:3000/api/ai/search \\"
echo "      -H 'Content-Type: application/json' \\"
echo "      -d '{\"query\": \"quiet cafe near me\", \"location\": {\"lat\": 40.7128, \"lng\": -74.0060}}'"
echo ""
echo "✨ Setup complete! Add your API keys to get started."
