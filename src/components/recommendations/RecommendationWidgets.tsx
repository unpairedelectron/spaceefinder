'use client';

/**
 * Recommendation Components
 * 
 * Display personalized provider recommendations
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Recommendation } from '@/lib/ai/RecommendationEngine';

interface RecommendationsWidgetProps {
  userId?: string;
  location?: { latitude: number; longitude: number };
  specialties?: string[];
  urgency?: 'low' | 'medium' | 'high' | 'crisis';
  limit?: number;
  title?: string;
  showExplanations?: boolean;
}

export function RecommendationsWidget({
  userId,
  location,
  specialties,
  urgency = 'medium',
  limit = 5,
  title = 'Recommended for You',
  showExplanations = true
}: RecommendationsWidgetProps) {
  const router = useRouter();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    async function fetchRecommendations() {
      try {
        setLoading(true);
        setError(null);
        
        // Build query params
        const params = new URLSearchParams();
        if (location) {
          params.set('lat', location.latitude.toString());
          params.set('lon', location.longitude.toString());
        }
        if (specialties && specialties.length > 0) {
          params.set('specialties', specialties.join(','));
        }
        params.set('urgency', urgency);
        params.set('limit', limit.toString());
        
        const response = await fetch(`/api/recommendations?${params.toString()}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch recommendations');
        }
        
        const data = await response.json();
        setRecommendations(data.recommendations || []);
      } catch (err) {
        console.error('Failed to fetch recommendations:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }
    
    fetchRecommendations();
  }, [userId, location, specialties, urgency, limit]);
  
  if (loading) {
    return <RecommendationsLoading count={limit} />;
  }
  
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600">Failed to load recommendations: {error}</p>
      </div>
    );
  }
  
  if (recommendations.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
        <p className="text-gray-600">No recommendations available at this time.</p>
        <button
          onClick={() => router.push('/search')}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Browse All Providers
        </button>
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        <span className="text-sm text-gray-900">
          {recommendations.length} recommendation{recommendations.length !== 1 ? 's' : ''}
        </span>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {recommendations.map((rec, index) => (
          <RecommendationCard
            key={rec.provider.id}
            recommendation={rec}
            rank={index + 1}
            showExplanation={showExplanations}
          />
        ))}
      </div>
    </div>
  );
}

function RecommendationCard({
  recommendation,
  rank,
  showExplanation
}: {
  recommendation: Recommendation;
  rank: number;
  showExplanation: boolean;
}) {
  const { provider, reasons, confidence, algorithm } = recommendation;
  const router = useRouter();
  
  const handleClick = () => {
    router.push(`/providers/${provider.id}`);
  };
  
  return (
    <div 
      className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer relative"
      onClick={handleClick}
    >
      {/* Rank Badge */}
      <div className="absolute top-4 right-4">
        <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
          #{rank}
        </div>
      </div>
      
      <div className="flex items-start space-x-4 pr-14">
        {/* Avatar */}
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
          {provider.name.charAt(0)}
        </div>
        
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="mb-2">
            <h3 className="text-xl font-semibold text-gray-900 mb-1">
              {provider.name}
            </h3>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="capitalize">{provider.type.replace(/_/g, ' ')}</span>
              {provider.verified && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                  ✓ Verified
                </span>
              )}
            </div>
          </div>
          
          {/* Confidence Bar */}
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
              <span>Match Confidence</span>
              <span>{Math.round(confidence * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  confidence >= 0.8 ? 'bg-green-500' :
                  confidence >= 0.6 ? 'bg-blue-500' :
                  'bg-yellow-500'
                }`}
                style={{ width: `${confidence * 100}%` }}
              />
            </div>
          </div>
          
          {/* Description */}
          <p className="text-gray-700 mb-4 line-clamp-2">
            {provider.description}
          </p>
          
          {/* Reasons */}
          {reasons.length > 0 && (
            <div className="mb-4">
              <div className="text-xs font-semibold text-gray-600 mb-2">
                Why we recommend this provider:
              </div>
              <div className="flex flex-wrap gap-2">
                {reasons.slice(0, 4).map((reason, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200"
                  >
                    ✓ {reason}
                  </span>
                ))}
                {reasons.length > 4 && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    +{reasons.length - 4} more
                  </span>
                )}
              </div>
            </div>
          )}
          
          {/* Specialties */}
          {provider.specialties && provider.specialties.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {provider.specialties.slice(0, 3).map((specialty) => (
                <span
                  key={specialty}
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                >
                  {specialty}
                </span>
              ))}
              {provider.specialties.length > 3 && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  +{provider.specialties.length - 3}
                </span>
              )}
            </div>
          )}
          
          {/* Distance */}
          {recommendation.provider.distance && (
            <div className="text-sm text-gray-600 mb-4">
              📍 {recommendation.provider.distance.toFixed(1)} km away
            </div>
          )}
          
          {/* Algorithm Badge (for debugging) */}
          {showExplanation && (
            <div className="text-xs text-gray-900 mt-2">
              Algorithm: {algorithm}
            </div>
          )}
          
          {/* Action Button */}
          <button
            onClick={handleClick}
            className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            View Profile & Book
          </button>
        </div>
      </div>
    </div>
  );
}

function RecommendationsLoading({ count }: { count: number }) {
  return (
    <div className="space-y-4">
      <div className="h-8 bg-gray-200 rounded w-1/3 animate-pulse mb-4"></div>
      {[...Array(count)].map((_, i) => (
        <div key={i} className="bg-white border border-gray-200 rounded-lg p-6 animate-pulse">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex-shrink-0"></div>
            <div className="flex-1 space-y-3">
              <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="flex gap-2">
                <div className="h-6 bg-gray-200 rounded-full w-20"></div>
                <div className="h-6 bg-gray-200 rounded-full w-24"></div>
                <div className="h-6 bg-gray-200 rounded-full w-20"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SimilarProvidersWidget({
  providerId,
  title = 'Similar Providers'
}: {
  providerId: string;
  title?: string;
}) {
  const router = useRouter();
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    async function fetchSimilar() {
      try {
        const response = await fetch(`/api/recommendations/similar/${providerId}`);
        const data = await response.json();
        setProviders(data.similar || []);
      } catch (error) {
        console.error('Failed to fetch similar providers:', error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchSimilar();
  }, [providerId]);
  
  if (loading) {
    return <div className="text-gray-600">Loading similar providers...</div>;
  }
  
  if (providers.length === 0) {
    return null;
  }
  
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-gray-900">{title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {providers.map((provider) => (
          <div
            key={provider.id}
            onClick={() => router.push(`/providers/${provider.id}`)}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer"
          >
            <h4 className="font-semibold text-gray-900 mb-2">{provider.name}</h4>
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{provider.description}</p>
            {provider.specialties && provider.specialties.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {provider.specialties.slice(0, 2).map((spec: string) => (
                  <span key={spec} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                    {spec}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrendingProvidersWidget({
  limit = 5,
  title = 'Trending Providers'
}: {
  limit?: number;
  title?: string;
}) {
  const router = useRouter();
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    async function fetchTrending() {
      try {
        const response = await fetch(`/api/recommendations/trending?limit=${limit}`);
        const data = await response.json();
        setProviders(data.trending || []);
      } catch (error) {
        console.error('Failed to fetch trending providers:', error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchTrending();
  }, [limit]);
  
  if (loading) {
    return <div className="text-gray-600">Loading trending providers...</div>;
  }
  
  if (providers.length === 0) {
    return null;
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <span className="text-2xl">🔥</span>
        <h3 className="text-xl font-bold text-gray-900">{title}</h3>
      </div>
      <div className="space-y-3">
        {providers.map((provider, index) => (
          <div
            key={provider.id}
            onClick={() => router.push(`/providers/${provider.id}`)}
            className="flex items-center space-x-4 bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-orange-400 to-red-500 text-white rounded-full flex items-center justify-center font-bold">
              {index + 1}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900">{provider.name}</h4>
              <p className="text-sm text-gray-600">{provider.type.replace(/_/g, ' ')}</p>
            </div>
            {provider.verified && (
              <span className="flex-shrink-0 text-blue-600">✓</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
