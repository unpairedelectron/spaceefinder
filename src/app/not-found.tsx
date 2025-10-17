'use client';

/**
 * 404 Not Found Page
 * Custom error page for missing routes/pages
 */

import Link from 'next/link';
import { Home, Search, Map, ArrowLeft, HelpCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        {/* 404 Illustration */}
        <div className="mb-8 relative">
          <div className="text-[150px] sm:text-[200px] font-bold text-gray-200 leading-none select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <HelpCircle className="w-20 h-20 sm:w-24 sm:h-24 text-blue-400 animate-pulse" />
          </div>
        </div>

        {/* Error Message */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Page Not Found
        </h1>
        <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-xl mx-auto">
          We couldn't find the safe space you're looking for. It may have been moved, deleted, or never existed.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
          <Link
            href="/"
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-md hover:shadow-lg min-w-[200px] justify-center"
          >
            <Home className="w-5 h-5" />
            <span>Go Home</span>
          </Link>
          
          <Link
            href="/spaces"
            className="flex items-center gap-2 px-6 py-3 bg-white text-blue-600 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium shadow-md hover:shadow-lg min-w-[200px] justify-center"
          >
            <Search className="w-5 h-5" />
            <span>Browse Spaces</span>
          </Link>
        </div>

        {/* Helpful Links */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Looking for something specific?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/search"
              className="flex items-center gap-3 p-4 rounded-lg hover:bg-gray-50 transition-colors text-left group"
            >
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                <Search className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  Search Page
                </h3>
                <p className="text-sm text-gray-600">
                  Find spaces near you
                </p>
              </div>
            </Link>

            <Link
              href="/spaces"
              className="flex items-center gap-3 p-4 rounded-lg hover:bg-gray-50 transition-colors text-left group"
            >
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                <Map className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                  All Spaces
                </h3>
                <p className="text-sm text-gray-600">
                  View all safe spaces
                </p>
              </div>
            </Link>

            <Link
              href="/about"
              className="flex items-center gap-3 p-4 rounded-lg hover:bg-gray-50 transition-colors text-left group"
            >
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
                <HelpCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 group-hover:text-green-600 transition-colors">
                  About Us
                </h3>
                <p className="text-sm text-gray-600">
                  Learn about our mission
                </p>
              </div>
            </Link>

            <Link
              href="/features"
              className="flex items-center gap-3 p-4 rounded-lg hover:bg-gray-50 transition-colors text-left group"
            >
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center group-hover:bg-amber-200 transition-colors">
                <ArrowLeft className="w-5 h-5 text-amber-600 rotate-180" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 group-hover:text-amber-600 transition-colors">
                  Features
                </h3>
                <p className="text-sm text-gray-600">
                  See what we offer
                </p>
              </div>
            </Link>
          </div>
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
