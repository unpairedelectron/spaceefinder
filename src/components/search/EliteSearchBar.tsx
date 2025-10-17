'use client';

/**
 * ELITE SEARCH BAR - Production-Grade Implementation
 * The ultimate search experience with every feature imaginable
 */

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Search, 
  MapPin, 
  X, 
  Loader2,
  Mic,
  MicOff,
  TrendingUp,
  Clock,
  Star,
  Sparkles,
  Heart,
  Users,
  CheckCircle2,
  Target,
  Zap,
  Filter,
  ArrowRight,
  MapPinned,
  Navigation
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchSuggestion {
  id: string;
  text: string;
  type: 'space' | 'category' | 'feature' | 'location' | 'recent';
  category?: string;
  rating?: number;
  verified?: boolean;
  distance?: number;
  metadata?: any;
}

interface VoiceRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

export function EliteSearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Core state
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  // Advanced features
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [trendingSearches, setTrendingSearches] = useState<string[]>([]);
  const [voiceListening, setVoiceListening] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [locationName, setLocationName] = useState<string>('');
  
  // Performance optimization
  const [requestController, setRequestController] = useState<AbortController | null>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  
  // Refs
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Load saved data on mount
  useEffect(() => {
    // Load recent searches
    try {
      const saved = localStorage.getItem('safeSpaceRecentSearches');
      if (saved) setRecentSearches(JSON.parse(saved));
    } catch (e) {
      console.error('Failed to load recent searches:', e);
    }

    // Load user location
    try {
      const savedLocation = localStorage.getItem('safeSpaceUserLocation');
      if (savedLocation) {
        const loc = JSON.parse(savedLocation);
        setUserLocation(loc);
        reverseGeocode(loc.lat, loc.lon);
      }
    } catch (e) {
      console.error('Failed to load location:', e);
    }

    // Fetch trending searches
    fetchTrendingSearches();
  }, []);

  // Fetch trending searches
  const fetchTrendingSearches = async () => {
    try {
      const response = await fetch('/api/search/trending');
      if (response.ok) {
        const data = await response.json();
        setTrendingSearches(data.trending || []);
      }
    } catch (e) {
      console.error('Failed to fetch trending:', e);
    }
  };

  // Reverse geocode coordinates to location name
  const reverseGeocode = async (lat: number, lon: number) => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      
      if (!apiKey) {
        setLocationName('Your location');
        return;
      }

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${apiKey}`
      );
      
      if (!response.ok) {
        console.warn('Geocoding API failed:', response.status);
        setLocationName('Your location');
        return;
      }

      const data = await response.json();
      
      if (data.results && data.results[0]) {
        const addressComponents = data.results[0].address_components;
        const city = addressComponents.find((c: any) => c.types.includes('locality'))?.long_name;
        const state = addressComponents.find((c: any) => c.types.includes('administrative_area_level_1'))?.short_name;
        setLocationName(city && state ? `${city}, ${state}` : 'Your location');
      } else {
        setLocationName('Your location');
      }
    } catch (e) {
      console.error('Geocoding error:', e);
      setLocationName('Your location');
    }
  };

  // Enhanced search with fuzzy matching and typo tolerance
  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    // Cancel previous request
    if (requestController) {
      requestController.abort();
    }

    const controller = new AbortController();
    setRequestController(controller);
    setLoading(true);

    try {
      const params = new URLSearchParams({
        q: searchQuery,
        fuzzy: 'true',
        limit: '8'
      });

      if (userLocation) {
        params.set('lat', userLocation.lat.toString());
        params.set('lon', userLocation.lon.toString());
      }

      const response = await fetch(`/api/search/suggestions?${params.toString()}`, {
        signal: controller.signal
      });

      if (response.ok) {
        const data = await response.json();
        const enhancedSuggestions: SearchSuggestion[] = data.suggestions || [];
        
        // Add recent searches if query is short
        if (searchQuery.length < 4 && recentSearches.length > 0) {
          const recentMatches = recentSearches
            .filter(r => r.toLowerCase().includes(searchQuery.toLowerCase()))
            .slice(0, 3)
            .map((text, idx) => ({
              id: `recent-${idx}`,
              text,
              type: 'recent' as const,
            }));
          
          enhancedSuggestions.push(...recentMatches);
        }

        setSuggestions(enhancedSuggestions);
        setShowSuggestions(true);
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Suggestion fetch error:', error);
      }
    } finally {
      setLoading(false);
      setRequestController(null);
    }
  }, [requestController, userLocation, recentSearches]);

  // Debounced search
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (query.trim()) {
      debounceTimer.current = setTimeout(() => {
        fetchSuggestions(query);
      }, 150); // Fast debounce for instant feel
    } else {
      setSuggestions([]);
      if (recentSearches.length > 0 || trendingSearches.length > 0) {
        setShowSuggestions(true);
      }
    }

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [query, fetchSuggestions]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
        setSelectedIndex(-1);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!showSuggestions) return;

    const totalSuggestions = suggestions.length + 
      (query ? 0 : recentSearches.length + trendingSearches.length);

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < totalSuggestions - 1 ? prev + 1 : prev
        );
        break;
      
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          const allItems = [
            ...suggestions,
            ...(!query ? recentSearches.map(text => ({ id: text, text, type: 'recent' as const })) : []),
            ...(!query ? trendingSearches.map(text => ({ id: text, text, type: 'recent' as const })) : [])
          ];
          const selected = allItems[selectedIndex];
          if (selected) {
            handleSuggestionClick(selected);
          }
        } else if (query.trim()) {
          handleSubmit(e as any);
        }
        break;
      
      case 'Escape':
        e.preventDefault();
        setShowSuggestions(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  }, [showSuggestions, suggestions, selectedIndex, recentSearches, trendingSearches, query]);

  // Voice search setup
  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        
        setQuery(transcript);
        
        if (event.results[0].isFinal) {
          setVoiceListening(false);
          if (transcript.trim()) {
            handleSearch(transcript.trim());
          }
        }
      };

      recognitionRef.current.onerror = () => {
        setVoiceListening(false);
      };

      recognitionRef.current.onend = () => {
        setVoiceListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Voice search toggle
  const toggleVoiceSearch = useCallback(() => {
    if (!recognitionRef.current) {
      alert('Voice search is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (voiceListening) {
      recognitionRef.current.stop();
      setVoiceListening(false);
    } else {
      recognitionRef.current.start();
      setVoiceListening(true);
    }
  }, [voiceListening]);

  // Get user location
  const requestLocation = useCallback(() => {
    if ('geolocation' in navigator) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lon: position.coords.longitude
          };
          setUserLocation(location);
          localStorage.setItem('safeSpaceUserLocation', JSON.stringify(location));
          reverseGeocode(location.lat, location.lon);
          setLoading(false);
          
          // Trigger search with location
          if (query.trim()) {
            handleSearch(query.trim());
          }
        },
        (error) => {
          console.error('Location error:', error);
          setLoading(false);
          alert('Unable to get your location. Please check your browser settings.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  }, [query]);

  // Save search to history
  const saveSearch = useCallback((searchQuery: string) => {
    if (!searchQuery.trim()) return;
    
    const updated = [
      searchQuery,
      ...recentSearches.filter(s => s.toLowerCase() !== searchQuery.toLowerCase())
    ].slice(0, 10);
    
    setRecentSearches(updated);
    localStorage.setItem('safeSpaceRecentSearches', JSON.stringify(updated));
  }, [recentSearches]);

  // Handle search submission
  const handleSearch = useCallback((searchQuery: string) => {
    if (!searchQuery.trim()) return;

    saveSearch(searchQuery);
    setLoading(true);
    
    const params = new URLSearchParams(searchParams);
    params.set('q', searchQuery);
    params.set('page', '1');
    
    if (userLocation) {
      params.set('lat', userLocation.lat.toString());
      params.set('lon', userLocation.lon.toString());
      params.set('radius', '25');
    }
    
    router.push(`/search?${params.toString()}`);
    setShowSuggestions(false);
    setSelectedIndex(-1);
  }, [saveSearch, userLocation, searchParams, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      handleSearch(query.trim());
    }
  };

  const handleSuggestionClick = (suggestion: any) => {
    const searchText = suggestion.text || suggestion;
    setQuery(searchText);
    handleSearch(searchText);
  };

  const clearSearch = () => {
    setQuery('');
    setSuggestions([]);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  const deleteRecentSearch = (searchText: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = recentSearches.filter(s => s !== searchText);
    setRecentSearches(updated);
    localStorage.setItem('safeSpaceRecentSearches', JSON.stringify(updated));
  };

  const clearAllRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem('safeSpaceRecentSearches');
  };

  // Get icon for suggestion type
  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'space': return <MapPin className="w-4 h-4 text-blue-500" />;
      case 'category': return <Sparkles className="w-4 h-4 text-purple-500" />;
      case 'feature': return <Star className="w-4 h-4 text-yellow-500" />;
      case 'location': return <MapPinned className="w-4 h-4 text-green-500" />;
      case 'recent': return <Clock className="w-4 h-4 text-gray-900" />;
      default: return <Search className="w-4 h-4 text-gray-900" />;
    }
  };

  return (
    <div className="relative w-full max-w-5xl">
      <form onSubmit={handleSubmit} className="relative">
        {/* Main Search Container */}
        <div className={cn(
          "relative flex items-center group transition-all duration-300",
          showSuggestions && "ring-4 ring-blue-100 rounded-2xl"
        )}>
          {/* Search Icon */}
          <Search className={cn(
            "absolute left-6 w-6 h-6 transition-all duration-200 z-10",
            loading ? "text-blue-600 animate-pulse" : "text-gray-900",
            "group-focus-within:text-blue-600"
          )} />
          
          {/* Main Input */}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search by specialty, condition, or provider name..."
            className={cn(
              "w-full pl-16 pr-52 py-6 text-lg font-medium",
              "border-2 border-gray-300 rounded-2xl",
              "focus:outline-none focus:border-blue-500",
              "transition-all duration-200",
              "bg-white shadow-lg hover:shadow-xl",
              "placeholder:text-gray-900 placeholder:font-normal"
            )}
            aria-label="Search for safe spaces"
            aria-autocomplete="list"
            aria-controls="search-suggestions"
            aria-expanded={showSuggestions}
          />
          
          {/* Action Buttons */}
          <div className="absolute right-3 flex items-center gap-2">
            {/* Clear Button */}
            {query && (
              <button
                type="button"
                onClick={clearSearch}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Clear search"
              >
                <X className="w-5 h-5 text-gray-900" />
              </button>
            )}

            {/* Voice Search */}
            {typeof window !== 'undefined' && 'webkitSpeechRecognition' in window && (
              <button
                type="button"
                onClick={toggleVoiceSearch}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  voiceListening 
                    ? "bg-red-100 text-red-600 animate-pulse" 
                    : "hover:bg-gray-100 text-gray-900"
                )}
                aria-label={voiceListening ? "Stop voice search" : "Start voice search"}
              >
                {voiceListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            )}

            {/* Location Button */}
            <button
              type="button"
              onClick={requestLocation}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-sm font-medium",
                userLocation
                  ? "bg-green-100 text-green-700 hover:bg-green-200"
                  : "hover:bg-gray-100 text-gray-600"
              )}
              aria-label="Use current location"
              title={locationName || "Get my location"}
            >
              <Navigation className={cn(
                "w-4 h-4",
                userLocation && "text-green-600"
              )} />
              {locationName && <span className="hidden sm:inline">{locationName}</span>}
            </button>

            {/* Search Button */}
            <button
              type="submit"
              disabled={!query.trim()}
              className={cn(
                "px-6 py-2.5 rounded-xl font-semibold transition-all",
                "bg-gradient-to-r from-blue-600 to-purple-600",
                "text-white shadow-lg hover:shadow-xl",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "hover:scale-105 active:scale-95",
                "flex items-center gap-2"
              )}
              aria-label="Search"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="hidden sm:inline">Searching...</span>
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  <span className="hidden sm:inline">Search</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Suggestions Dropdown */}
        {showSuggestions && (
          <div
            ref={suggestionsRef}
            id="search-suggestions"
            role="listbox"
            className="absolute z-50 w-full mt-2 bg-white rounded-2xl shadow-2xl border border-gray-200 max-h-[600px] overflow-y-auto"
          >
            {/* Loading State */}
            {loading && suggestions.length === 0 && (
              <div className="p-8 text-center">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
                <p className="text-gray-600">Searching...</p>
              </div>
            )}

            {/* Search Suggestions */}
            {suggestions.length > 0 && (
              <div className="p-2">
                <div className="px-4 py-2 text-xs font-semibold text-gray-900 uppercase tracking-wide">
                  Suggestions
                </div>
                {suggestions.map((suggestion, index) => (
                  <button
                    key={suggestion.id}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                      "hover:bg-blue-50 text-left",
                      selectedIndex === index && "bg-blue-100 ring-2 ring-blue-500"
                    )}
                    role="option"
                    aria-selected={selectedIndex === index}
                  >
                    {getSuggestionIcon(suggestion.type)}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">
                        {suggestion.text}
                      </div>
                      {suggestion.category && (
                        <div className="text-xs text-gray-900 truncate">
                          {suggestion.category}
                        </div>
                      )}
                    </div>
                    {suggestion.verified && (
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                    )}
                    {suggestion.rating && (
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium">{suggestion.rating.toFixed(1)}</span>
                      </div>
                    )}
                    {suggestion.distance !== undefined && (
                      <div className="text-xs text-gray-900 flex-shrink-0">
                        {suggestion.distance.toFixed(1)} mi
                      </div>
                    )}
                    <ArrowRight className="w-4 h-4 text-gray-900 flex-shrink-0" />
                  </button>
                ))}
              </div>
            )}

            {/* Recent Searches */}
            {!query && recentSearches.length > 0 && (
              <div className="p-2 border-t border-gray-200">
                <div className="flex items-center justify-between px-4 py-2">
                  <div className="text-xs font-semibold text-gray-900 uppercase tracking-wide">
                    Recent Searches
                  </div>
                  <button
                    onClick={clearAllRecent}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Clear all
                  </button>
                </div>
                {recentSearches.map((search, index) => (
                  <button
                    key={`recent-${index}`}
                    onClick={() => handleSuggestionClick(search)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                      "hover:bg-gray-50 text-left group",
                      selectedIndex === suggestions.length + index && "bg-blue-100 ring-2 ring-blue-500"
                    )}
                  >
                    <Clock className="w-4 h-4 text-gray-900" />
                    <div className="flex-1 text-gray-700">{search}</div>
                    <button
                      onClick={(e) => deleteRecentSearch(search, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition-all"
                      aria-label="Delete"
                    >
                      <X className="w-4 h-4 text-gray-900" />
                    </button>
                  </button>
                ))}
              </div>
            )}

            {/* Trending Searches */}
            {!query && trendingSearches.length > 0 && (
              <div className="p-2 border-t border-gray-200">
                <div className="px-4 py-2 text-xs font-semibold text-gray-900 uppercase tracking-wide flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Trending Searches
                </div>
                {trendingSearches.slice(0, 5).map((search, index) => (
                  <button
                    key={`trending-${index}`}
                    onClick={() => handleSuggestionClick(search)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                      "hover:bg-gray-50 text-left",
                      selectedIndex === suggestions.length + recentSearches.length + index && 
                        "bg-blue-100 ring-2 ring-blue-500"
                    )}
                  >
                    <Zap className="w-4 h-4 text-orange-500" />
                    <div className="flex-1 text-gray-700">{search}</div>
                    <ArrowRight className="w-4 h-4 text-gray-900" />
                  </button>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!loading && query && suggestions.length === 0 && (
              <div className="p-8 text-center">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600 font-medium mb-1">No suggestions found</p>
                <p className="text-sm text-gray-900">Try a different search term</p>
              </div>
            )}

            {/* No History State */}
            {!query && suggestions.length === 0 && recentSearches.length === 0 && trendingSearches.length === 0 && (
              <div className="p-8 text-center">
                <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600 font-medium mb-1">Start searching</p>
                <p className="text-sm text-gray-900">Find safe spaces near you</p>
              </div>
            )}
          </div>
        )}
      </form>

      {/* Voice Listening Indicator */}
      {voiceListening && (
        <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-full shadow-lg animate-pulse flex items-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full animate-ping" />
          <span className="font-medium">Listening...</span>
          <Mic className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
