/**
 * Search Analytics - Track and analyze search behavior
 */

interface SearchQuery {
  query: string;
  filters?: Record<string, any>;
  timestamp: number;
  resultCount?: number;
  userId?: string;
}

export class SearchAnalytics {
  private static STORAGE_KEY = 'search_analytics';
  private static MAX_HISTORY = 100;

  /**
   * Track a search query
   */
  static trackSearch(query: string, filters?: Record<string, any>, resultCount?: number) {
    try {
      const searchQuery: SearchQuery = {
        query: query.trim(),
        filters,
        timestamp: Date.now(),
        resultCount,
      };

      // Save to localStorage
      const history = this.getHistory();
      history.unshift(searchQuery);
      
      // Limit history size
      const trimmed = history.slice(0, this.MAX_HISTORY);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(trimmed));

      // Send to backend if available
      this.sendToBackend(searchQuery);
    } catch (error) {
      console.error('Failed to track search:', error);
    }
  }

  /**
   * Get search history
   */
  static getHistory(): SearchQuery[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      return [];
    }
  }

  /**
   * Get recent searches (last 10)
   */
  static getRecentSearches(): string[] {
    const history = this.getHistory();
    const seen = new Set<string>();
    const recent: string[] = [];

    for (const item of history) {
      if (!seen.has(item.query) && item.query) {
        seen.add(item.query);
        recent.push(item.query);
        if (recent.length >= 10) break;
      }
    }

    return recent;
  }

  /**
   * Get popular searches from user history
   */
  static getPopularSearches(limit: number = 5): Array<{ query: string; count: number }> {
    const history = this.getHistory();
    const counts: Record<string, number> = {};

    for (const item of history) {
      if (item.query) {
        counts[item.query] = (counts[item.query] || 0) + 1;
      }
    }

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([query, count]) => ({ query, count }));
  }

  /**
   * Get search trends (queries with increasing frequency)
   */
  static getTrending(days: number = 7): string[] {
    const history = this.getHistory();
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    
    const recentHistory = history.filter(item => item.timestamp >= cutoff);
    const counts: Record<string, number> = {};

    for (const item of recentHistory) {
      if (item.query) {
        counts[item.query] = (counts[item.query] || 0) + 1;
      }
    }

    return Object.entries(counts)
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .map(([query]) => query)
      .slice(0, 10);
  }

  /**
   * Clear search history
   */
  static clearHistory() {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  }

  /**
   * Send analytics to backend
   */
  private static async sendToBackend(query: SearchQuery) {
    try {
      await fetch('/api/analytics/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(query),
      });
    } catch (error) {
      // Silently fail for analytics
    }
  }

  /**
   * Get related searches based on user history
   */
  static getRelatedSearches(currentQuery: string, limit: number = 5): string[] {
    const history = this.getHistory();
    const related = new Set<string>();

    // Find searches that happened near the current query
    for (let i = 0; i < history.length; i++) {
      if (history[i].query.toLowerCase().includes(currentQuery.toLowerCase())) {
        // Add next few searches as related
        for (let j = i + 1; j < Math.min(i + 4, history.length); j++) {
          if (history[j].query && history[j].query !== currentQuery) {
            related.add(history[j].query);
          }
        }
      }
    }

    return Array.from(related).slice(0, limit);
  }
}

/**
 * Saved Searches Manager
 */
interface SavedSearch {
  id: string;
  name: string;
  query: string;
  filters?: Record<string, any>;
  createdAt: number;
  notifications?: boolean;
}

export class SavedSearches {
  private static STORAGE_KEY = 'saved_searches';

  /**
   * Save a search
   */
  static save(name: string, query: string, filters?: Record<string, any>): SavedSearch {
    const saved: SavedSearch = {
      id: Date.now().toString(),
      name,
      query,
      filters,
      createdAt: Date.now(),
      notifications: false,
    };

    const searches = this.getAll();
    searches.push(saved);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(searches));

    return saved;
  }

  /**
   * Get all saved searches
   */
  static getAll(): SavedSearch[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      return [];
    }
  }

  /**
   * Delete a saved search
   */
  static delete(id: string) {
    const searches = this.getAll().filter(s => s.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(searches));
  }

  /**
   * Update a saved search
   */
  static update(id: string, updates: Partial<SavedSearch>) {
    const searches = this.getAll().map(s => 
      s.id === id ? { ...s, ...updates } : s
    );
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(searches));
  }
}

/**
 * Search Query Parser - Parse advanced search operators
 */
export class SearchQueryParser {
  /**
   * Parse search query with operators
   * 
   * Supported operators:
   * - AND: term1 AND term2
   * - OR: term1 OR term2
   * - NOT: -term
   * - Exact phrase: "exact phrase"
   * - Field search: category:restaurant
   */
  static parse(query: string): {
    terms: string[];
    phrases: string[];
    excluded: string[];
    fields: Record<string, string>;
    operator: 'AND' | 'OR';
  } {
    const result = {
      terms: [] as string[],
      phrases: [] as string[],
      excluded: [] as string[],
      fields: {} as Record<string, string>,
      operator: 'AND' as 'AND' | 'OR',
    };

    // Check for OR operator
    if (query.toUpperCase().includes(' OR ')) {
      result.operator = 'OR';
      query = query.replace(/\s+OR\s+/gi, ' ');
    }

    // Extract exact phrases
    const phraseRegex = /"([^"]+)"/g;
    let match;
    while ((match = phraseRegex.exec(query)) !== null) {
      result.phrases.push(match[1]);
      query = query.replace(match[0], '');
    }

    // Extract field searches
    const fieldRegex = /(\w+):(\S+)/g;
    while ((match = fieldRegex.exec(query)) !== null) {
      result.fields[match[1]] = match[2];
      query = query.replace(match[0], '');
    }

    // Extract excluded terms
    const excludedRegex = /-(\S+)/g;
    while ((match = excludedRegex.exec(query)) !== null) {
      result.excluded.push(match[1]);
      query = query.replace(match[0], '');
    }

    // Extract regular terms
    const terms = query
      .split(/\s+/)
      .map(t => t.trim())
      .filter(t => t && t.toUpperCase() !== 'AND' && t.toUpperCase() !== 'OR');
    
    result.terms = terms;

    return result;
  }

  /**
   * Build search URL with all parameters
   */
  static buildSearchUrl(
    query: string,
    filters?: Record<string, any>,
    page?: number
  ): string {
    const params = new URLSearchParams();
    
    if (query) params.set('q', query);
    if (page) params.set('page', page.toString());
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.set(key, String(value));
        }
      });
    }

    return `/search?${params.toString()}`;
  }

  /**
   * Export search results to CSV
   */
  static exportToCSV(results: any[], filename: string = 'search-results.csv') {
    if (!results.length) return;

    const headers = Object.keys(results[0]);
    const csvContent = [
      headers.join(','),
      ...results.map(row =>
        headers.map(header => {
          const value = row[header];
          return typeof value === 'string' && value.includes(',')
            ? `"${value}"`
            : value;
        }).join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Export search results to JSON
   */
  static exportToJSON(results: any[], filename: string = 'search-results.json') {
    const json = JSON.stringify(results, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
