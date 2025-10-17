'use client';

import { EnhancedSearchBar } from '@/components/search/EnhancedSearchBar';

export default function HomeSearch() {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Enhanced Search Bar */}
      <div className="bg-white rounded-2xl shadow-2xl p-4 sm:p-6 mb-6 border-2 border-gray-300">
        <EnhancedSearchBar
          placeholder='Try: "coffee shop with wheelchair accessibility" or "LGBTQ+ friendly cafes"'
          autoFocus={false}
        />
      </div>

      {/* Stats Row */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-sm sm:text-base text-blue-100 font-medium">
        <div className="flex items-center gap-2">
          <span className="text-2xl">✓</span>
          <span>10,000+ Verified Providers</span>
        </div>
        <div className="hidden sm:block text-blue-300">|</div>
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏥</span>
          <span>50+ Specialties</span>
        </div>
        <div className="hidden sm:block text-blue-300">|</div>
        <div className="flex items-center gap-2">
          <span className="text-2xl">🚨</span>
          <span>24/7 Crisis Support</span>
        </div>
      </div>

      {/* Quick Access Chips */}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <span className="text-sm text-blue-100 font-medium self-center mr-2">Quick Access:</span>
        {[
          { label: 'Mental Health', emoji: '🧠' },
          { label: 'LGBTQ+ Friendly', emoji: '🏳️‍🌈' },
          { label: 'Wheelchair Accessible', emoji: '♿' },
          { label: 'Crisis Support', emoji: '🚨' },
          { label: 'Near Me', emoji: '📍' }
        ].map((chip) => (
          <button
            key={chip.label}
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/20 backdrop-blur-sm text-white rounded-full hover:bg-white/30 transition-all text-sm font-medium border border-white/20"
          >
            <span>{chip.emoji}</span>
            <span>{chip.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
