import useSWR, { SWRConfiguration } from 'swr';
import { useState, useCallback } from 'react';

interface SearchOptions {
  query?: string;
  filters?: Record<string, any>;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface UseSearchResult<T> {
  data: T | undefined;
  error: any;
  isLoading: boolean;
  isValidating: boolean;
  mutate: () => void;
  retry: () => void;
}

// Fetcher function for SWR
async function searchFetcher<T>(url: string, options: SearchOptions): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    throw new Error(`Search failed: ${response.statusText}`);
  }

  return response.json();
}

// Custom hook for search with SWR
export function useSearch<T = any>(
  options: SearchOptions,
  config?: SWRConfiguration
): UseSearchResult<T> {
  // Create a stable key for SWR
  const key = options.query ? ['/api/search', options] : null;

  const {
    data,
    error,
    isLoading,
    isValidating,
    mutate,
  } = useSWR(
    key,
    ([url, opts]: [string, SearchOptions]) => searchFetcher<T>(url, opts),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 2000, // Prevent duplicate requests within 2 seconds
      errorRetryCount: 3,
      errorRetryInterval: 5000,
      ...config,
    }
  );

  const retry = useCallback(() => {
    mutate();
  }, [mutate]);

  return {
    data,
    error,
    isLoading,
    isValidating,
    mutate,
    retry,
  };
}

// Hook for search suggestions with caching
export function useSearchSuggestions(query: string) {
  const key = query && query.length >= 2 ? `/api/search/suggestions?q=${encodeURIComponent(query)}` : null;

  const { data, error, isLoading } = useSWR(
    key,
    async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch suggestions');
      return response.json();
    },
    {
      revalidateOnFocus: false,
      dedupingInterval: 5000,
      errorRetryCount: 2,
    }
  );

  return {
    suggestions: data?.suggestions || [],
    isLoading,
    error,
  };
}

// Hook for trending searches with caching
export function useTrendingSearches() {
  const { data, error, isLoading } = useSWR(
    '/api/search/trending',
    async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch trending');
      return response.json();
    },
    {
      revalidateOnFocus: false,
      revalidateIfStale: false,
      dedupingInterval: 60000, // Cache for 1 minute
      refreshInterval: 300000, // Refresh every 5 minutes
    }
  );

  return {
    trending: data?.trending || [],
    isLoading,
    error,
  };
}

// Prefetch function for suggestions (use on hover)
export function prefetchSuggestions(query: string) {
  if (typeof window === 'undefined' || !query || query.length < 2) return;

  const url = `/api/search/suggestions?q=${encodeURIComponent(query)}`;
  
  // Use fetch with low priority
  fetch(url, { priority: 'low' as any }).catch(() => {
    // Silently fail for prefetch
  });
}

// Cache manager for offline support
export class SearchCache {
  private static CACHE_KEY = 'search_cache';
  private static MAX_CACHE_SIZE = 50;

  static save(query: string, results: any) {
    try {
      const cache = this.getAll();
      cache[query] = {
        results,
        timestamp: Date.now(),
      };

      // Limit cache size
      const entries = Object.entries(cache);
      if (entries.length > this.MAX_CACHE_SIZE) {
        // Remove oldest entries
        const sorted = entries.sort((a, b) => 
          (a[1] as any).timestamp - (b[1] as any).timestamp
        );
        const toKeep = sorted.slice(-this.MAX_CACHE_SIZE);
        const newCache = Object.fromEntries(toKeep);
        localStorage.setItem(this.CACHE_KEY, JSON.stringify(newCache));
      } else {
        localStorage.setItem(this.CACHE_KEY, JSON.stringify(cache));
      }
    } catch (error) {
      console.error('Failed to save to cache:', error);
    }
  }

  static get(query: string): any | null {
    try {
      const cache = this.getAll();
      const entry = cache[query];
      
      if (!entry) return null;
      
      // Check if cache is stale (older than 1 hour)
      const isStale = Date.now() - entry.timestamp > 3600000;
      if (isStale) {
        delete cache[query];
        localStorage.setItem(this.CACHE_KEY, JSON.stringify(cache));
        return null;
      }
      
      return entry.results;
    } catch (error) {
      console.error('Failed to read from cache:', error);
      return null;
    }
  }

  static getAll(): Record<string, any> {
    try {
      const cached = localStorage.getItem(this.CACHE_KEY);
      return cached ? JSON.parse(cached) : {};
    } catch (error) {
      return {};
    }
  }

  static clear() {
    try {
      localStorage.removeItem(this.CACHE_KEY);
    } catch (error) {
      console.error('Failed to clear cache:', error);
    }
  }
}

// Hook for offline-aware search
export function useOfflineSearch<T = any>(options: SearchOptions) {
  const [offlineData, setOfflineData] = useState<T | null>(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Monitor online status
  useState(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  });

  // Try to get cached data when offline
  if (!isOnline && options.query) {
    const cached = SearchCache.get(options.query);
    if (cached && !offlineData) {
      setOfflineData(cached);
    }
  }

  const searchResult = useSearch<T>(options, {
    onSuccess: (data) => {
      // Save successful results to cache
      if (options.query) {
        SearchCache.save(options.query, data);
      }
    },
    isPaused: () => !isOnline,
  });

  return {
    ...searchResult,
    data: isOnline ? searchResult.data : offlineData,
    isOffline: !isOnline,
  };
}
