'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  X, 
  MapPin, 
  Clock, 
  TrendingUp,
  Star,
  Mic,
  Loader2,
  Navigation,
  Filter,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SearchSuggestion {
  id: string;
  text: string;
  type: 'space' | 'category' | 'feature' | 'location' | 'recent' | 'trending';
  category?: string;
  rating?: number;
  distance?: number;
  verified?: boolean;
  metadata?: any;
}

interface EnhancedSearchBarProps {
  placeholder?: string;
  autoFocus?: boolean;
  onSearch?: (query: string) => void;
  className?: string;
}

export function EnhancedSearchBar({
  placeholder = 'Try: "coffee shop with wheelchair accessibility" or "LGBTQ+ friendly cafes"',
  autoFocus = false,
  onSearch,
  className = ""
}: EnhancedSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [trendingSearches, setTrendingSearches] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isListening, setIsListening] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse recent searches:', e);
      }
    }
  }, []);

  // Load trending searches
  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const response = await fetch('/api/search/trending');
        const data = await response.json();
        setTrendingSearches(data.trending || []);
      } catch (error) {
        console.error('Failed to fetch trending searches:', error);
      }
    };
    fetchTrending();
  }, []);

  // Debounced suggestions fetch
  useEffect(() => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    if (query.length >= 2) {
      const timer = setTimeout(async () => {
        setLoading(true);
        
        // Create new abort controller
        abortControllerRef.current = new AbortController();

        try {
          const response = await fetch(
            `/api/search/suggestions?q=${encodeURIComponent(query)}`,
            { signal: abortControllerRef.current.signal }
          );
          
          if (!response.ok) throw new Error('Failed to fetch suggestions');
          
          const data = await response.json();
          setSuggestions(data.suggestions || []);
          setShowSuggestions(true);
          setSelectedIndex(-1);
        } catch (error: any) {
          if (error.name !== 'AbortError') {
            console.error('Failed to fetch suggestions:', error);
          }
        } finally {
          setLoading(false);
        }
      }, 300); // 300ms debounce

      return () => {
        clearTimeout(timer);
      };
    } else {
      setSuggestions([]);
      if (query.length === 0) {
        setShowSuggestions(true); // Show recent/trending when empty
      }
    }
  }, [query]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Save to recent searches
  const saveRecentSearch = useCallback((searchQuery: string) => {
    const updated = [
      searchQuery,
      ...recentSearches.filter(s => s !== searchQuery)
    ].slice(0, 10); // Keep last 10
    
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  }, [recentSearches]);

  // Detect if query is natural language (needs AI discovery)
  const isNaturalLanguageQuery = (searchQuery: string): boolean => {
    const naturalLanguageKeywords = [
      'wheelchair', 'accessible', 'accessibility',
      'lgbtq', 'friendly', 'sensory',
      'quiet', 'safe', 'inclusive',
      'with', 'that has', 'near me',
      'family friendly', 'pet friendly',
      'gender neutral', 'bathroom', 'restroom',
      'cafe', 'coffee shop', 'restaurant',
      'park', 'library', 'hospital'
    ];
    
    const lowerQuery = searchQuery.toLowerCase();
    return naturalLanguageKeywords.some(keyword => lowerQuery.includes(keyword));
  };

  // Handle search submission with AI discovery integration
  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    saveRecentSearch(searchQuery.trim());
    setShowSuggestions(false);
    
    // Check if this is a natural language query
    if (isNaturalLanguageQuery(searchQuery)) {
      // Route to discovery search with AI
      router.push(`/search/discover?q=${encodeURIComponent(searchQuery.trim())}`);
    } else if (onSearch) {
      onSearch(searchQuery.trim());
    } else {
      // Standard provider search
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  }, [router, onSearch, saveRecentSearch]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions) return;

    const items = query.length === 0 
      ? [...recentSearches, ...trendingSearches]
      : suggestions;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < items.length - 1 ? prev + 1 : prev
        );
        break;
      
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > -1 ? prev - 1 : -1);
        break;
      
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          const item = query.length === 0 
            ? items[selectedIndex]
            : suggestions[selectedIndex];
          
          if (typeof item === 'string') {
            setQuery(item);
            handleSearch(item);
          } else {
            setQuery(item.text);
            handleSearch(item.text);
          }
        } else if (query.trim()) {
          handleSearch(query);
        }
        break;
      
      case 'Escape':
        e.preventDefault();
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  };

  // Voice search
  const startVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice search is not supported in your browser');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      handleSearch(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // Clear search
  const clearSearch = () => {
    setQuery('');
    setSuggestions([]);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  // Delete recent search
  const deleteRecentSearch = (searchQuery: string) => {
    const updated = recentSearches.filter(s => s !== searchQuery);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  // Get icon for suggestion type
  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'space':
        return <MapPin className="w-4 h-4 text-gray-800" />;
      case 'recent':
        return <Clock className="w-4 h-4 text-gray-800" />;
      case 'trending':
        return <TrendingUp className="w-4 h-4 text-orange-600" />;
      case 'location':
        return <Navigation className="w-4 h-4 text-gray-800" />;
      default:
        return <Search className="w-4 h-4 text-gray-800" />;
    }
  };

  return (
    <div className={`relative w-full ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-700">
          <Search className="w-5 h-5" />
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="w-full pl-12 pr-24 py-4 text-lg font-medium text-gray-900 placeholder:text-gray-900 bg-white border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 shadow-lg"
          style={{ color: '#111827' }}
          aria-label="Search"
          aria-autocomplete="list"
          aria-controls="search-suggestions"
          aria-expanded={showSuggestions}
        />

        {/* Action Buttons */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {/* Voice Search */}
          <button
            onClick={startVoiceSearch}
            disabled={isListening}
            className={`p-2 rounded-lg transition-colors ${
              isListening
                ? 'bg-red-100 text-red-600 animate-pulse'
                : 'hover:bg-gray-200 text-gray-700 hover:text-black'
            }`}
            aria-label="Voice search"
            title="Voice search"
          >
            <Mic className="w-5 h-5" />
          </button>

          {/* Clear Button */}
          {query && (
            <button
              onClick={clearSearch}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-700 hover:text-black"
              aria-label="Clear search"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {/* Loading Indicator */}
          {loading && (
            <div className="p-2">
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            </div>
          )}
        </div>
      </div>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            ref={dropdownRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute z-50 w-full mt-2 bg-white rounded-2xl shadow-2xl border-2 border-gray-300 overflow-hidden"
            id="search-suggestions"
            role="listbox"
          >
            {/* Suggestions Content */}
            <div className="max-h-96 overflow-y-auto">
              {query.length === 0 ? (
                // Show recent and trending when empty
                <div className="p-2">
                  {/* Recent Searches */}
                  {recentSearches.length > 0 && (
                    <div className="mb-2">
                      <div className="px-4 py-2 text-xs font-bold text-black uppercase tracking-wider">
                        Recent Searches
                      </div>
                      {recentSearches.map((search, index) => (
                        <button
                          key={`recent-${index}`}
                          onClick={() => {
                            setQuery(search);
                            handleSearch(search);
                          }}
                          className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-colors ${
                            selectedIndex === index
                              ? 'bg-blue-100 text-black'
                              : 'hover:bg-gray-100 text-black'
                          }`}
                          role="option"
                          aria-selected={selectedIndex === index}
                        >
                          <div className="flex items-center gap-3">
                            <Clock className="w-4 h-4 text-gray-700" />
                            <span className="text-sm font-semibold">{search}</span>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteRecentSearch(search);
                            }}
                            className="p-1 hover:bg-gray-300 rounded transition-colors"
                            aria-label="Delete"
                          >
                            <X className="w-3 h-3 text-black" />
                          </button>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Trending Searches */}
                  {trendingSearches.length > 0 && (
                    <div>
                      <div className="px-4 py-2 text-xs font-bold text-black uppercase tracking-wider">
                        Trending
                      </div>
                      {trendingSearches.map((search, index) => (
                        <button
                          key={`trending-${index}`}
                          onClick={() => {
                            setQuery(search);
                            handleSearch(search);
                          }}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                            selectedIndex === recentSearches.length + index
                              ? 'bg-blue-100 text-black'
                              : 'hover:bg-gray-100 text-black'
                          }`}
                          role="option"
                          aria-selected={selectedIndex === recentSearches.length + index}
                        >
                          <TrendingUp className="w-4 h-4 text-orange-600" />
                          <span className="text-sm font-semibold">{search}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {recentSearches.length === 0 && trendingSearches.length === 0 && (
                    <div className="px-4 py-8 text-center text-black">
                      <Search className="w-8 h-8 mx-auto mb-2 text-gray-700" />
                      <p className="text-sm font-bold">Start typing to search</p>
                    </div>
                  )}
                </div>
              ) : (
                // Show suggestions when typing
                <div className="p-2">
                  {suggestions.length > 0 ? (
                    suggestions.map((suggestion, index) => (
                      <button
                        key={suggestion.id}
                        onClick={() => {
                          setQuery(suggestion.text);
                          handleSearch(suggestion.text);
                        }}
                        className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-colors ${
                          selectedIndex === index
                            ? 'bg-blue-100 text-black'
                            : 'hover:bg-gray-100 text-black'
                        }`}
                        role="option"
                        aria-selected={selectedIndex === index}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {getSuggestionIcon(suggestion.type)}
                          <div className="flex-1 min-w-0 text-left">
                            <div className="text-sm font-bold truncate">
                              {suggestion.text}
                            </div>
                            {suggestion.category && (
                              <div className="text-xs text-black truncate font-medium">
                                {suggestion.category}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {suggestion.verified && (
                            <span className="text-xs bg-blue-200 text-black px-2 py-0.5 rounded-full font-bold">
                              Verified
                            </span>
                          )}
                          {suggestion.rating && (
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow-500 fill-current" />
                              <span className="text-xs text-black font-bold">{suggestion.rating}</span>
                            </div>
                          )}
                          {suggestion.distance !== undefined && (
                            <span className="text-xs text-black font-bold">
                              {suggestion.distance} mi
                            </span>
                          )}
                          <ChevronRight className="w-4 h-4 text-gray-700" />
                        </div>
                      </button>
                    ))
                  ) : !loading && (
                    <div className="px-4 py-8 text-center text-black">
                      <Search className="w-8 h-8 mx-auto mb-2 text-gray-700" />
                      <p className="text-sm font-bold">No suggestions found</p>
                      <p className="text-xs mt-1 text-black font-medium">Try a different search term</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick Actions Footer */}
            {query && (
              <div className="border-t border-gray-100 p-3 bg-gray-50">
                <div className="flex items-center justify-between text-xs text-gray-900">
                  <span>Press Enter to search</span>
                  <span>↑↓ to navigate • Esc to close</span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Search Hint */}
      <div className="mt-2 flex items-center gap-2 text-xs text-gray-600">
        <Sparkles className="w-3 h-3 text-purple-500" />
        <span>
          <strong className="text-purple-600">AI-powered:</strong> Try natural language like 
          "wheelchair accessible cafes" or "LGBTQ+ friendly restaurants"
        </span>
      </div>
    </div>
  );
}
