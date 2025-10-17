/**
 * Admin Dashboard - Business Discovery
 * 
 * UI for importing and managing AI-discovered businesses
 */

'use client';

import { useState } from 'react';
import { Search, MapPin, Brain, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface SearchResult {
  placeId: string;
  name: string;
  address: string;
  rating: number;
  totalReviews: number;
  dataQuality: number;
  confidenceScore: number;
  safetyScore?: number;
  features?: string[];
  status: 'analyzing' | 'complete' | 'error';
}

export default function AdminDiscoveryPage() {
  const [location, setLocation] = useState<'pune' | 'mumbai'>('pune');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Search and enrich businesses
  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResults([]);

    try {
      // Use FAST search to avoid wasting OpenAI tokens!
      const response = await fetch('/api/discovery/search-fast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, location, limit: 10 }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Search failed');
      }

      // Map to SearchResult format
      const mappedResults: SearchResult[] = data.businesses.map((biz: any) => ({
        placeId: biz.metadata?.sources?.includes('google_maps') ? 'found' : 'unknown',
        name: biz.name,
        address: biz.address,
        rating: biz.rating,
        totalReviews: biz.totalReviews,
        dataQuality: biz.metadata?.dataQuality || 0,
        confidenceScore: biz.metadata?.confidenceScore || 0,
        safetyScore: biz.safetyScore,
        features: biz.features,
        status: 'complete' as const,
      }));

      setResults(mappedResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  // Single place analysis
  const [analyzePlaceId, setAnalyzePlaceId] = useState('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    if (!analyzePlaceId.trim()) return;

    setAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const response = await fetch('/api/discovery/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ placeId: analyzePlaceId, location }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed');
      }

      setAnalysisResult(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div style={{ 
      padding: '32px', 
      maxWidth: '1400px', 
      margin: '0 auto',
      backgroundColor: '#f9fafb',
      minHeight: '100vh'
    }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ 
          fontSize: '32px', 
          fontWeight: 'bold', 
          color: '#000000',
          marginBottom: '8px'
        }}>
          AI Business Discovery Dashboard
        </h1>
        <p style={{ color: '#666666', fontSize: '16px' }}>
          Discover and enrich safe spaces in Pune & Mumbai using Google Maps + OpenAI
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{
          backgroundColor: '#fee2e2',
          border: '2px solid #dc2626',
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <AlertCircle size={24} color="#dc2626" />
          <div>
            <div style={{ fontWeight: 'bold', color: '#000000' }}>Error</div>
            <div style={{ color: '#000000' }}>{error}</div>
          </div>
        </div>
      )}

      {/* Search Section */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        marginBottom: '32px'
      }}>
        <h2 style={{ 
          fontSize: '20px', 
          fontWeight: 'bold', 
          color: '#000000',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Search size={24} />
          Discover Businesses
        </h2>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          {/* Location Selector */}
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value as 'pune' | 'mumbai')}
            style={{
              padding: '12px',
              borderRadius: '8px',
              border: '2px solid #000000',
              fontSize: '16px',
              fontWeight: '600',
              color: '#000000',
              backgroundColor: '#ffffff',
              cursor: 'pointer',
              minWidth: '150px'
            }}
          >
            <option value="pune" style={{ color: '#000000' }}>Pune</option>
            <option value="mumbai" style={{ color: '#000000' }}>Mumbai</option>
          </select>

          {/* Search Input */}
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., coffee shops with wheelchair access"
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '8px',
              border: '2px solid #000000',
              fontSize: '16px',
              fontWeight: '600',
              color: '#000000'
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />

          {/* Search Button */}
          <button
            onClick={handleSearch}
            disabled={loading || !query.trim()}
            style={{
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: loading ? '#9ca3af' : '#2563eb',
              color: '#ffffff',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
              minWidth: '120px'
            }}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        <div style={{ fontSize: '14px', color: '#666666' }}>
          <strong style={{ color: '#000000' }}>Example queries:</strong> "wheelchair accessible restaurants", 
          "LGBTQ+ friendly cafes", "sensory-friendly libraries"
        </div>
      </div>

      {/* Results Grid */}
      {results.length > 0 && (
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ 
            fontSize: '20px', 
            fontWeight: 'bold', 
            color: '#000000',
            marginBottom: '16px'
          }}>
            Found {results.length} Businesses
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '16px'
          }}>
            {results.map((result, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  border: '2px solid #e5e7eb'
                }}
              >
                {/* Name & Status */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'start',
                  marginBottom: '12px'
                }}>
                  <h3 style={{ 
                    fontSize: '18px', 
                    fontWeight: 'bold', 
                    color: '#000000',
                    flex: 1
                  }}>
                    {result.name}
                  </h3>
                  {result.status === 'complete' && (
                    <CheckCircle size={24} color="#10b981" />
                  )}
                  {result.status === 'error' && (
                    <XCircle size={24} color="#ef4444" />
                  )}
                </div>

                {/* Address */}
                <div style={{ 
                  display: 'flex', 
                  gap: '8px', 
                  marginBottom: '12px',
                  color: '#666666'
                }}>
                  <MapPin size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ fontSize: '14px' }}>{result.address}</div>
                </div>

                {/* Metrics */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '8px',
                  marginBottom: '12px'
                }}>
                  <MetricBadge label="Rating" value={`${result.rating.toFixed(1)} ⭐`} />
                  <MetricBadge label="Reviews" value={result.totalReviews.toString()} />
                  <MetricBadge label="Data Quality" value={`${result.dataQuality}%`} />
                  <MetricBadge label="AI Confidence" value={`${(result.confidenceScore * 100).toFixed(0)}%`} />
                </div>

                {/* Safety Score */}
                {result.safetyScore !== undefined && (
                  <div style={{
                    backgroundColor: result.safetyScore >= 70 ? '#d1fae5' : result.safetyScore >= 50 ? '#fef3c7' : '#fee2e2',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    marginBottom: '12px'
                  }}>
                    <div style={{ 
                      fontSize: '14px', 
                      fontWeight: 'bold',
                      color: '#000000'
                    }}>
                      Safety Score: {result.safetyScore}/100
                    </div>
                  </div>
                )}

                {/* Features */}
                {result.features && result.features.length > 0 && (
                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap', 
                    gap: '6px' 
                  }}>
                    {result.features.slice(0, 4).map((feature, i) => (
                      <span
                        key={i}
                        style={{
                          backgroundColor: '#dbeafe',
                          color: '#000000',
                          padding: '4px 8px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: '600'
                        }}
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Single Place Analysis */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ 
          fontSize: '20px', 
          fontWeight: 'bold', 
          color: '#000000',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Brain size={24} />
          Deep Analysis by Place ID
        </h2>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <input
            type="text"
            value={analyzePlaceId}
            onChange={(e) => setAnalyzePlaceId(e.target.value)}
            placeholder="Enter Google Place ID (e.g., ChIJ...)"
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '8px',
              border: '2px solid #000000',
              fontSize: '16px',
              fontWeight: '600',
              color: '#000000'
            }}
          />

          <button
            onClick={handleAnalyze}
            disabled={analyzing || !analyzePlaceId.trim()}
            style={{
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: analyzing ? '#9ca3af' : '#7c3aed',
              color: '#ffffff',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: analyzing ? 'not-allowed' : 'pointer',
              minWidth: '120px'
            }}
          >
            {analyzing ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>

        {/* Analysis Result */}
        {analysisResult && (
          <div style={{
            backgroundColor: '#f3f4f6',
            borderRadius: '8px',
            padding: '16px',
            marginTop: '16px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#000000', marginBottom: '12px' }}>
              {analysisResult.name}
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#666666' }}>Category</div>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#000000' }}>{analysisResult.category}</div>
              </div>
              <div>
                <div style={{ fontSize: '14px', color: '#666666' }}>Data Quality</div>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#000000' }}>{analysisResult.dataQuality}%</div>
              </div>
            </div>

            {analysisResult.aiProfile?.summary && (
              <div style={{ 
                backgroundColor: '#ffffff', 
                padding: '12px', 
                borderRadius: '8px',
                border: '2px solid #e5e7eb'
              }}>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#000000', marginBottom: '6px' }}>
                  AI Summary
                </div>
                <div style={{ fontSize: '14px', color: '#000000', lineHeight: '1.6' }}>
                  {analysisResult.aiProfile.summary}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Helper component for metric badges
function MetricBadge({ label, value }: { label: string; value: string }) {
  return (
    <div style={{
      backgroundColor: '#f3f4f6',
      padding: '8px',
      borderRadius: '6px'
    }}>
      <div style={{ fontSize: '12px', color: '#666666' }}>{label}</div>
      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#000000' }}>{value}</div>
    </div>
  );
}
