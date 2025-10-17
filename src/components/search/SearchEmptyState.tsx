'use client';

import { motion } from 'framer-motion';
import { Search, TrendingUp, MapPin, AlertCircle, Wifi, RefreshCw } from 'lucide-react';

interface EmptyStateProps {
  type: 'no-results' | 'error' | 'offline';
  query?: string;
  onRetry?: () => void;
  suggestions?: string[];
}

export function SearchEmptyState({ type, query, onRetry, suggestions = [] }: EmptyStateProps) {
  if (type === 'offline') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-16 px-4"
      >
        <div className="max-w-md mx-auto">
          <Wifi className="w-16 h-16 mx-auto mb-4 text-gray-900" />
          <h3 className="text-2xl font-semibold text-gray-900 mb-2">
            You're Offline
          </h3>
          <p className="text-gray-600 mb-6">
            Check your internet connection and try again.
          </p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  if (type === 'error') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-16 px-4"
      >
        <div className="max-w-md mx-auto">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
          <h3 className="text-2xl font-semibold text-gray-900 mb-2">
            Something Went Wrong
          </h3>
          <p className="text-gray-600 mb-6">
            We encountered an error while searching. Please try again.
          </p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  // No results
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-16 px-4"
    >
      <div className="max-w-2xl mx-auto">
        <Search className="w-16 h-16 mx-auto mb-4 text-gray-900" />
        <h3 className="text-2xl font-semibold text-gray-900 mb-2">
          No Results Found
        </h3>
        {query ? (
          <p className="text-gray-600 mb-6">
            We couldn't find any spaces matching <span className="font-semibold">"{query}"</span>
          </p>
        ) : (
          <p className="text-gray-600 mb-6">
            Try adjusting your search terms or filters
          </p>
        )}

        {/* Search Suggestions */}
        {suggestions.length > 0 && (
          <div className="mb-8">
            <div className="text-sm font-semibold text-gray-700 mb-3 flex items-center justify-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Try searching for:
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((suggestion) => (
                <a
                  key={suggestion}
                  href={`/search?q=${encodeURIComponent(suggestion)}`}
                  className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full hover:bg-blue-100 transition-colors text-sm font-medium"
                >
                  {suggestion}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/search"
            className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
          >
            Clear All Filters
          </a>
          <a
            href="/spaces"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
          >
            <MapPin className="w-4 h-4" />
            Browse All Spaces
          </a>
        </div>

        {/* Help Text */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-900 mb-4">Search tips:</p>
          <ul className="text-sm text-gray-600 space-y-2 text-left max-w-md mx-auto">
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-semibold">•</span>
              <span>Try using broader search terms</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-semibold">•</span>
              <span>Check your spelling</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-semibold">•</span>
              <span>Remove some filters to see more results</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-semibold">•</span>
              <span>Try searching by category instead of specific terms</span>
            </li>
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

// Did You Mean Component
interface DidYouMeanProps {
  suggestion: string;
  onSelect: (suggestion: string) => void;
}

export function DidYouMean({ suggestion, onSelect }: DidYouMeanProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4"
    >
      <div className="flex items-center gap-2">
        <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
        <div className="flex-1">
          <span className="text-sm text-yellow-800">
            Did you mean:{' '}
            <button
              onClick={() => onSelect(suggestion)}
              className="font-semibold underline hover:no-underline"
            >
              {suggestion}
            </button>
            ?
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// Loading State Component
export function SearchLoadingState() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
          <div className="flex gap-4">
            <div className="w-24 h-24 bg-gray-200 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-6 bg-gray-200 rounded w-2/3" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
              <div className="h-4 bg-gray-200 rounded w-full" />
              <div className="flex gap-2">
                <div className="h-6 w-20 bg-gray-200 rounded-full" />
                <div className="h-6 w-24 bg-gray-200 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
