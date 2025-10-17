// Test script to verify OpenAI and Google Maps API keys
require('dotenv').config({ path: '.env.local' });

async function testOpenAI() {
  console.log('\n🤖 Testing OpenAI API Key...\n');
  
  try {
    const OpenAI = require('openai');
    const openai = new OpenAI({ 
      apiKey: process.env.OPENAI_API_KEY 
    });

    console.log('   ✓ OpenAI package loaded');
    console.log('   ✓ API key found:', process.env.OPENAI_API_KEY.substring(0, 20) + '...');

    // Test with a simple completion
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ 
        role: "user", 
        content: "Say 'API key is working!' in exactly 4 words." 
      }],
      max_tokens: 10,
      temperature: 0.1,
    });

    const result = response.choices[0].message.content;
    console.log('   ✓ API call successful!');
    console.log('   ✓ Response:', result);
    console.log('\n✅ OpenAI API is working correctly!\n');
    return true;
  } catch (error) {
    console.error('\n❌ OpenAI API Error:');
    if (error.status === 401) {
      console.error('   → Invalid API key. Please check your OPENAI_API_KEY in .env.local');
      console.error('   → Get a valid key from: https://platform.openai.com/api-keys');
    } else if (error.status === 429) {
      console.error('   → Rate limit exceeded or quota exhausted');
      console.error('   → Check usage: https://platform.openai.com/usage');
    } else if (error.code === 'ENOTFOUND') {
      console.error('   → Network error. Check your internet connection.');
    } else {
      console.error('   → Error:', error.message);
    }
    console.error('\n');
    return false;
  }
}

async function testGoogleMaps() {
  console.log('\n🗺️  Testing Google Maps API Key...\n');
  
  try {
    const fetch = require('node-fetch');
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
    
    if (!apiKey || apiKey === 'placeholder-google-maps-api-key') {
      console.error('❌ Google Maps API key not found in .env.local');
      console.error('   → Add: GOOGLE_MAPS_API_KEY=your-actual-key');
      return false;
    }

    console.log('   ✓ API key found:', apiKey.substring(0, 20) + '...');

    // Test with Geocoding API (simple and doesn't require billing)
    const testUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=1600+Amphitheatre+Parkway,+Mountain+View,+CA&key=${apiKey}`;
    
    console.log('   ⏳ Testing Geocoding API...');
    const response = await fetch(testUrl);
    const data = await response.json();

    if (data.status === 'OK') {
      console.log('   ✓ Geocoding API: Working ✓');
      console.log('   ✓ Test location:', data.results[0].formatted_address);
    } else if (data.status === 'REQUEST_DENIED') {
      console.error('   ✗ Geocoding API: REQUEST_DENIED');
      console.error('   → Error:', data.error_message || 'API key is invalid or restricted');
      console.error('   → Check: https://console.cloud.google.com/apis/credentials');
      return false;
    } else {
      console.error('   ✗ Geocoding API:', data.status);
      return false;
    }

    // Check which APIs are enabled
    console.log('\n   📋 Checking required APIs...\n');
    
    const requiredAPIs = [
      { name: 'Geocoding API', tested: true, status: '✓ Working' },
      { name: 'Maps JavaScript API', tested: false, status: '? Not tested (requires browser)' },
      { name: 'Places API', tested: false, status: '? Needs testing' },
      { name: 'Directions API', tested: false, status: '? Needs testing' },
      { name: 'Distance Matrix API', tested: false, status: '? Needs testing' },
      { name: 'Geolocation API', tested: false, status: '? Needs testing' },
      { name: 'Roads API', tested: false, status: '? Needs testing' },
    ];

    // Test Places API
    try {
      const placesUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=cafe&location=40.7128,-74.0060&radius=1000&key=${apiKey}`;
      const placesResponse = await fetch(placesUrl);
      const placesData = await placesResponse.json();
      
      if (placesData.status === 'OK' || placesData.status === 'ZERO_RESULTS') {
        requiredAPIs[2].status = '✓ Working';
        console.log('   ✓ Places API: Working ✓');
      } else {
        requiredAPIs[2].status = '✗ Not enabled - ' + placesData.status;
        console.log('   ✗ Places API:', placesData.status);
      }
    } catch (e) {
      requiredAPIs[2].status = '✗ Error';
    }

    // Test Directions API
    try {
      const directionsUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=New+York,NY&destination=Boston,MA&key=${apiKey}`;
      const directionsResponse = await fetch(directionsUrl);
      const directionsData = await directionsResponse.json();
      
      if (directionsData.status === 'OK' || directionsData.status === 'ZERO_RESULTS') {
        requiredAPIs[3].status = '✓ Working';
        console.log('   ✓ Directions API: Working ✓');
      } else {
        requiredAPIs[3].status = '✗ Not enabled - ' + directionsData.status;
        console.log('   ✗ Directions API:', directionsData.status);
      }
    } catch (e) {
      requiredAPIs[3].status = '✗ Error';
    }

    // Test Distance Matrix API
    try {
      const distanceUrl = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=New+York,NY&destinations=Boston,MA&key=${apiKey}`;
      const distanceResponse = await fetch(distanceUrl);
      const distanceData = await distanceResponse.json();
      
      if (distanceData.status === 'OK') {
        requiredAPIs[4].status = '✓ Working';
        console.log('   ✓ Distance Matrix API: Working ✓');
      } else {
        requiredAPIs[4].status = '✗ Not enabled - ' + distanceData.status;
        console.log('   ✗ Distance Matrix API:', distanceData.status);
      }
    } catch (e) {
      requiredAPIs[4].status = '✗ Error';
    }

    console.log('\n   📊 API Status Summary:\n');
    requiredAPIs.forEach(api => {
      console.log(`   ${api.status.startsWith('✓') ? '✅' : api.status.startsWith('✗') ? '❌' : '⚠️ '} ${api.name}: ${api.status}`);
    });

    const workingAPIs = requiredAPIs.filter(api => api.status.startsWith('✓')).length;
    const totalAPIs = requiredAPIs.length;

    console.log(`\n   Total: ${workingAPIs}/${totalAPIs} APIs working\n`);

    if (workingAPIs >= 4) {
      console.log('✅ Google Maps API is working correctly!\n');
      if (workingAPIs < totalAPIs) {
        console.log('⚠️  Some APIs need to be enabled in Google Cloud Console:');
        console.log('   → https://console.cloud.google.com/apis/library\n');
      }
      return true;
    } else {
      console.log('⚠️  Google Maps API partially working, but some required APIs are not enabled.\n');
      return false;
    }

  } catch (error) {
    console.error('\n❌ Google Maps API Error:');
    console.error('   → Error:', error.message);
    console.error('\n');
    return false;
  }
}

async function runTests() {
  console.log('═══════════════════════════════════════════════════════');
  console.log('  🔍 API Keys Testing Suite');
  console.log('  Safe Space Finder');
  console.log('═══════════════════════════════════════════════════════');

  const openAIResult = await testOpenAI();
  const googleMapsResult = await testGoogleMaps();

  console.log('═══════════════════════════════════════════════════════');
  console.log('  📊 Final Results');
  console.log('═══════════════════════════════════════════════════════\n');
  
  console.log(`  OpenAI API:      ${openAIResult ? '✅ Working' : '❌ Not Working'}`);
  console.log(`  Google Maps API: ${googleMapsResult ? '✅ Working' : '❌ Not Working'}`);
  
  console.log('\n═══════════════════════════════════════════════════════\n');

  if (openAIResult && googleMapsResult) {
    console.log('🎉 All APIs are working! Your Safe Space Finder is ready!\n');
    console.log('Next steps:');
    console.log('1. Run: npm run dev');
    console.log('2. Test the AI search endpoint');
    console.log('3. Check the frontend integration\n');
  } else {
    console.log('⚠️  Some APIs need attention. Please fix the issues above.\n');
    if (!openAIResult) {
      console.log('OpenAI Setup: https://platform.openai.com/api-keys');
    }
    if (!googleMapsResult) {
      console.log('Google Maps Setup: https://console.cloud.google.com/apis/library');
    }
    console.log('\n');
  }

  process.exit(openAIResult && googleMapsResult ? 0 : 1);
}

// Run the tests
runTests();
