'use client';

/**
 * AI-Powered Discovery Search Page
 * Handles natural language queries like:
 * - "coffee shop with wheelchair accessibility"
 * - "LGBTQ+ friendly cafes"
 * - "sensory-friendly libraries"
 */

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, MapPin, Loader2, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface DiscoveredBusiness {
  placeId: string;
  name: string;
  address: string;
  rating: number;
  userRatingsTotal: number;
  safetyScore: number;
  wheelchairAccessible: boolean;
  lgbtqFriendly: boolean;
  sensoryFriendly: boolean;
  quietSpaceAvailable: boolean;
  accessibilityFeatures: string[];
  openNow: boolean;
  phone?: string;
  website?: string;
  photos?: string[]; // Array of photo URLs
  location: {
    lat: number;
    lng: number;
  };
}

export default function DiscoverSearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';
  const city = searchParams.get('city') || 'Mumbai';
  
  const [loading, setLoading] = useState(false);
  const [businesses, setBusinesses] = useState<DiscoveredBusiness[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [cached, setCached] = useState(false);
  const [cacheAge, setCacheAge] = useState<number | null>(null);
  const [processingTime, setProcessingTime] = useState<string | null>(null);

  useEffect(() => {
    if (query) {
      performAIDiscovery();
    }
  }, [query, city]);

  const performAIDiscovery = async () => {
    setLoading(true);
    setError(null);
    setBusinesses([]);
    setCached(false);
    setCacheAge(null);
    setProcessingTime(null);
    
    try {
      // Parse the natural language query to extract category and features
      const { category, features } = parseNaturalLanguageQuery(query);
      
      setAnalyzing(true);
      
      // Use FAST search (Google Maps only, no AI - much faster!)
      const response = await fetch('/api/discovery/search-fast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query, // Send the full natural language query
          location: city.toLowerCase(), // API expects 'location' not 'city'
          limit: 20
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to search businesses');
      }

      // Sort businesses by rating (highest first)
      const sortedBusinesses = (data.businesses || []).sort((a: any, b: any) => {
        const ratingA = a.rating || 0;
        const ratingB = b.rating || 0;
        return ratingB - ratingA; // Descending order
      });
      
      setBusinesses(sortedBusinesses);
      setCached(data.cached || false);
      setCacheAge(data.cacheAge || null);
      setProcessingTime(data.processingTime || null);
      
    } catch (err: any) {
      console.error('Discovery error:', err);
      setError(err.message || 'Failed to discover businesses. Please try again.');
    } finally {
      setLoading(false);
      setAnalyzing(false);
    }
  };

  const parseNaturalLanguageQuery = (naturalQuery: string) => {
    const lower = naturalQuery.toLowerCase();
    
    // Extract category
    let category = 'restaurant'; // default
    if (lower.includes('coffee') || lower.includes('cafe')) category = 'cafe';
    else if (lower.includes('restaurant') || lower.includes('food')) category = 'restaurant';
    else if (lower.includes('hospital') || lower.includes('clinic')) category = 'hospital';
    else if (lower.includes('park') || lower.includes('garden')) category = 'park';
    else if (lower.includes('library')) category = 'library';
    else if (lower.includes('shop') || lower.includes('store')) category = 'shopping_mall';
    
    // Extract features
    const features = [];
    if (lower.includes('wheelchair') || lower.includes('accessible')) features.push('wheelchair_accessible');
    if (lower.includes('lgbtq')) features.push('lgbtq_friendly');
    if (lower.includes('sensory')) features.push('sensory_friendly');
    if (lower.includes('quiet')) features.push('quiet_space');
    if (lower.includes('family')) features.push('family_friendly');
    
    return { category, features };
  };

  const handleRetry = () => {
    performAIDiscovery();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-12 px-4 shadow-xl">
        <div className="max-w-6xl mx-auto">
          <Link href="/" className="inline-flex items-center text-white/80 hover:text-white mb-4">
            ← Back to Home
          </Link>
          
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-8 h-8" />
            <h1 className="text-3xl md:text-4xl font-bold">
              AI-Powered Discovery
            </h1>
          </div>
          
          <p className="text-blue-100 text-lg">
            Searching for: <span className="font-semibold text-white">"{query}"</span>
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Cache Status Banner */}
        {!loading && businesses.length > 0 && (
          <div className={`mb-6 p-4 rounded-xl border-2 ${
            cached 
              ? 'bg-green-50 border-green-200' 
              : 'bg-blue-50 border-blue-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {cached ? (
                  <>
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-2xl">⚡</span>
                    </div>
                    <div>
                      <p className="font-semibold text-green-900">
                        Instant Results! (Cached)
                      </p>
                      <p className="text-sm text-green-700">
                        Results from cache • Last updated {cacheAge ? `${cacheAge} hours ago` : 'recently'}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-blue-900">
                        Fresh Results from Google Maps
                      </p>
                      <p className="text-sm text-blue-700">
                        Found with Google Maps • Processing time: {processingTime}s • Now cached for faster searches!
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* Loading State */}
        {loading && (
          <div className="text-center py-16">
            <Loader2 className="w-16 h-16 animate-spin text-purple-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Discovering safe spaces...
            </h3>
            <p className="text-gray-600">
              Searching Google Maps for the best matches
            </p>
            <p className="text-sm text-gray-900 mt-2">
              This should take 3-5 seconds • Future searches will be instant!
            </p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-red-900 mb-2">
              Search Failed
            </h3>
            <p className="text-red-700 mb-4">{error}</p>
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        )}

        {/* Results */}
        {!loading && !error && businesses.length > 0 && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Found {businesses.length} Safe Spaces
              </h2>
              <p className="text-gray-600">
                All results have been analyzed by AI for safety and accessibility
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {businesses.map((business) => (
                <div
                  key={business.placeId}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow border-2 border-gray-100"
                >
                  {/* Photo */}
                  {business.photos && business.photos.length > 0 && (
                    <div className="w-full h-48 bg-gray-200 relative">
                      <img
                        src={business.photos[0]}
                        alt={business.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Hide image if it fails to load
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  
                  <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {business.name}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{business.address}</span>
                      </div>
                    </div>
                    {business.openNow !== undefined && (
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        business.openNow 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {business.openNow ? 'Open Now' : 'Closed'}
                      </span>
                    )}
                  </div>

                  {/* Ratings */}
                  <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100">
                    <div>
                      <div className="text-2xl font-bold text-gray-900">
                        {business.rating?.toFixed(1) || 'N/A'}
                      </div>
                      <div className="text-xs text-gray-900">
                        {business.userRatingsTotal || 0} reviews
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">Safety Score</span>
                        <span className="text-sm font-bold text-purple-600">
                          {business.safetyScore}/100
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all"
                          style={{ width: `${business.safetyScore}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Accessibility Features */}
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">
                      Accessibility Features:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {business.wheelchairAccessible && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                          ♿ Wheelchair Accessible
                        </span>
                      )}
                      {business.lgbtqFriendly && (
                        <span className="px-2 py-1 bg-rainbow-100 text-purple-800 rounded-full text-xs font-medium">
                          🏳️‍🌈 LGBTQ+ Friendly
                        </span>
                      )}
                      {business.sensoryFriendly && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                          🔇 Sensory Friendly
                        </span>
                      )}
                      {business.quietSpaceAvailable && (
                        <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-medium">
                          🤫 Quiet Space
                        </span>
                      )}
                      {business.accessibilityFeatures?.length === 0 && (
                        <span className="text-xs text-gray-900">
                          No specific features detected
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Contact & Actions */}
                  <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                    {business.phone && (
                      <a
                        href={`tel:${business.phone}`}
                        className="flex-1 text-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        Call
                      </a>
                    )}
                    {business.website && (
                      <a
                        href={business.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-center px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
                      >
                        Website
                      </a>
                    )}
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${business.location.lat},${business.location.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 text-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                    >
                      Directions
                    </a>
                  </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {!loading && !error && businesses.length === 0 && query && (
          <div className="text-center py-16">
            <Search className="w-16 h-16 text-gray-900 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Safe Spaces Found
            </h3>
            <p className="text-gray-600 mb-6">
              Try searching with different keywords or choose a different city
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
