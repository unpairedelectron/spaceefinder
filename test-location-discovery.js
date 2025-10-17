/**
 * Test Location-Based Business Discovery
 * Run with: node test-location-discovery.js
 */

const BASE_URL = 'http://localhost:3001';

// Test 1: Search for businesses in Pune
async function testSearchBusinesses() {
  console.log('\n🔍 TEST 1: Searching for cafes in Pune...\n');
  
  try {
    const response = await fetch(`${BASE_URL}/api/discovery/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        city: 'Pune',
        category: 'cafe',
        limit: 5
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ Found ${data.businesses.length} businesses:`);
      data.businesses.forEach((b, i) => {
        console.log(`\n${i + 1}. ${b.name}`);
        console.log(`   📍 ${b.address}`);
        console.log(`   ⭐ Rating: ${b.rating || 'N/A'}`);
        console.log(`   🛡️ Safety Score: ${b.safetyScore}/100`);
        console.log(`   ♿ Wheelchair: ${b.wheelchairAccessible ? 'Yes' : 'Unknown'}`);
      });
    } else {
      console.log('❌ Search failed:', data.error);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Test 2: Analyze a specific business
async function testAnalyzeBusiness() {
  console.log('\n\n🤖 TEST 2: Analyzing a business with AI...\n');
  
  // First search to get a place ID
  try {
    const searchResponse = await fetch(`${BASE_URL}/api/discovery/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        city: 'Pune',
        category: 'restaurant',
        limit: 1
      })
    });
    
    const searchData = await searchResponse.json();
    
    if (searchData.success && searchData.businesses.length > 0) {
      const business = searchData.businesses[0];
      console.log(`Analyzing: ${business.name}`);
      
      const analyzeResponse = await fetch(`${BASE_URL}/api/discovery/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          placeId: business.placeId,
          location: { lat: 18.5204, lng: 73.8567 }
        })
      });
      
      const analyzeData = await analyzeResponse.json();
      
      if (analyzeData.success) {
        console.log('\n✅ AI Analysis Complete:');
        console.log(`   Name: ${analyzeData.business.name}`);
        console.log(`   Safety Score: ${analyzeData.business.safetyScore}/100`);
        console.log(`   Accessibility: ${analyzeData.business.accessibilityFeatures?.length || 0} features`);
        console.log(`   LGBTQ+ Friendly: ${analyzeData.business.lgbtqFriendly ? 'Yes' : 'Not specified'}`);
        console.log(`   Quiet Space: ${analyzeData.business.quietSpaceAvailable ? 'Yes' : 'Not specified'}`);
      }
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Test 3: Location-based search (Near Me)
async function testNearbySearch() {
  console.log('\n\n📍 TEST 3: Finding places near a location...\n');
  
  const userLocation = { lat: 18.5204, lng: 73.8567 }; // Pune coordinates
  
  try {
    const response = await fetch(`${BASE_URL}/api/discovery/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        city: 'Pune',
        category: 'hospital',
        limit: 3,
        location: userLocation
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ Found ${data.businesses.length} hospitals near you:`);
      data.businesses.forEach((b, i) => {
        console.log(`\n${i + 1}. ${b.name}`);
        console.log(`   📍 ${b.address}`);
        console.log(`   📞 ${b.phone || 'No phone'}`);
        console.log(`   🕐 ${b.openNow ? 'Open Now ✅' : 'Closed'}`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run all tests
async function runTests() {
  console.log('═══════════════════════════════════════════════');
  console.log('🗺️  Location-Based Business Discovery Tests');
  console.log('═══════════════════════════════════════════════');
  
  await testSearchBusinesses();
  await testAnalyzeBusiness();
  await testNearbySearch();
  
  console.log('\n\n═══════════════════════════════════════════════');
  console.log('✅ All tests complete!');
  console.log('═══════════════════════════════════════════════\n');
}

// Run if called directly
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = { testSearchBusinesses, testAnalyzeBusiness, testNearbySearch };
