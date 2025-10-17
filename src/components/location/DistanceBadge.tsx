'use client';

import { MapPin, Navigation } from 'lucide-react';

interface DistanceBadgeProps {
  distance?: number; // Distance in kilometers
  distanceText?: string; // Pre-formatted distance text
  variant?: 'compact' | 'full';
  showIcon?: boolean;
  showNavigation?: boolean;
  latitude?: number;
  longitude?: number;
  spaceName?: string;
}

export default function DistanceBadge({
  distance,
  distanceText,
  variant = 'compact',
  showIcon = true,
  showNavigation = false,
  latitude,
  longitude,
  spaceName,
}: DistanceBadgeProps) {
  if (!distance && !distanceText) return null;

  // Determine badge color based on distance
  const getColorClasses = () => {
    if (!distance) return 'bg-gray-100 text-gray-800 border-gray-300';

    if (distance < 2) {
      return 'bg-green-100 text-green-800 border-green-300';
    } else if (distance < 5) {
      return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    } else if (distance < 15) {
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    } else {
      return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  // Format distance if not provided
  const displayText = distanceText || formatDistance(distance!);

  // Open Google Maps directions
  const openDirections = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (latitude && longitude) {
      const destination = spaceName
        ? `${latitude},${longitude}+${encodeURIComponent(spaceName)}`
        : `${latitude},${longitude}`;
      window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${destination}`,
        '_blank'
      );
    }
  };

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${getColorClasses()}`}
        >
          {showIcon && <MapPin className="w-3.5 h-3.5" />}
          {displayText}
        </span>
        {showNavigation && latitude && longitude && (
          <button
            onClick={openDirections}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-300 hover:bg-blue-200 transition-colors"
            title="Get directions"
          >
            <Navigation className="w-3.5 h-3.5" />
            Navigate
          </button>
        )}
      </div>
    );
  }

  // Full variant with more details
  return (
    <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
      <div className="flex items-center gap-3">
        <div
          className={`flex items-center justify-center w-10 h-10 rounded-full ${getColorClasses()}`}
        >
          <MapPin className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">{displayText}</p>
          <p className="text-xs text-gray-700">
            {distance && distance < 2
              ? 'Very close to you'
              : distance && distance < 5
              ? 'Close by'
              : distance && distance < 15
              ? 'Within your area'
              : 'Further away'}
          </p>
        </div>
      </div>
      {showNavigation && latitude && longitude && (
        <button
          onClick={openDirections}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          <Navigation className="w-4 h-4" />
          Directions
        </button>
      )}
    </div>
  );
}

// Helper function to format distance
function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m away`;
  }
  if (distanceKm < 10) {
    return `${distanceKm.toFixed(1)}km away`;
  }
  return `${Math.round(distanceKm)}km away`;
}
