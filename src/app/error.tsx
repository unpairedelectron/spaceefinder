'use client';

/**
 * Root Error Boundary
 * Catches errors in page components and provides recovery options
 */

import { useEffect } from 'react';
import Link from 'next/link';
import { Home, RefreshCw, AlertCircle, ArrowLeft } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error to error reporting service
    console.error('Page error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        {/* Error Icon */}
        <div className="mb-8 flex justify-center">
          <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center animate-bounce">
            <AlertCircle className="w-10 h-10 text-amber-600" />
          </div>
        </div>

        {/* Error Message */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Oops! Something Broke
        </h1>
        <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-xl mx-auto">
          We ran into an issue loading this page. This is usually temporary and can be fixed by refreshing.
        </p>

        {/* Error Details (Development Only) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-gray-900 text-white rounded-lg p-4 mb-8 text-left max-w-xl mx-auto overflow-auto max-h-40">
            <p className="font-mono text-xs mb-2">
              <span className="text-amber-400">Error:</span> {error.message}
            </p>
            {error.stack && (
              <pre className="font-mono text-xs text-gray-900 overflow-auto">
                {error.stack.split('\n').slice(0, 5).join('\n')}
              </pre>
            )}
            {error.digest && (
              <p className="font-mono text-xs text-gray-900 mt-2">
                Digest: {error.digest}
              </p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
          <button
            onClick={reset}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-md hover:shadow-lg min-w-[200px] justify-center group"
          >
            <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
            <span>Refresh Page</span>
          </button>
          
          <Link
            href="/"
            className="flex items-center gap-2 px-6 py-3 bg-white text-blue-600 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium shadow-md hover:shadow-lg min-w-[200px] justify-center"
          >
            <Home className="w-5 h-5" />
            <span>Go Home</span>
          </Link>
        </div>

        {/* Helpful Tips */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            What You Can Try:
          </h2>
          <ul className="space-y-3 text-left">
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-600 font-bold text-sm">1</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Refresh the page</p>
                <p className="text-sm text-gray-600">Click the "Refresh Page" button above or press F5</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-purple-600 font-bold text-sm">2</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Clear your browser cache</p>
                <p className="text-sm text-gray-600">Sometimes old data causes conflicts</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-green-600 font-bold text-sm">3</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Try a different page</p>
                <p className="text-sm text-gray-600">Browse our safe spaces or learn more about us</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-amber-600 font-bold text-sm">4</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Contact support</p>
                <p className="text-sm text-gray-600">If the issue persists, let us know</p>
              </div>
            </li>
          </ul>
        </div>

        {/* Quick Links */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center">
          <Link
            href="/spaces"
            className="text-blue-600 hover:text-blue-700 font-medium hover:underline"
          >
            Browse Safe Spaces
          </Link>
          <span className="text-gray-300">•</span>
          <Link
            href="/search"
            className="text-blue-600 hover:text-blue-700 font-medium hover:underline"
          >
            Search Providers
          </Link>
          <span className="text-gray-300">•</span>
          <Link
            href="/about"
            className="text-blue-600 hover:text-blue-700 font-medium hover:underline"
          >
            About Us
          </Link>
        </div>

        {/* Back Button */}
        <button
          onClick={() => window.history.back()}
          className="mt-8 inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Go back to previous page</span>
        </button>
      </div>
    </div>
  );
}
