'use client';

import { useEffect, useState } from 'react';
import { MapPin, Loader2, AlertCircle, RefreshCw, X } from 'lucide-react';
import { useGeolocation } from '@/hooks/useGeolocation';

interface LocationDetectorProps {
  onLocationDetected?: (city: string, lat: number, lng: number) => void;
  onLocationError?: (error: string) => void;
  autoDetect?: boolean;
  showPrompt?: boolean;
}

export default function LocationDetector({
  onLocationDetected,
  onLocationError,
  autoDetect = true,
  showPrompt = true,
}: LocationDetectorProps) {
  const { location, loading, error, refreshLocation, clearLocation } = useGeolocation();
  const [dismissed, setDismissed] = useState(false);
  const [manualCity, setManualCity] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);

  useEffect(() => {
    if (location && location.city && onLocationDetected) {
      onLocationDetected(location.city, location.latitude, location.longitude);
    }

    if (error && onLocationError) {
      onLocationError(error.message);
    }
  }, [location, error, onLocationDetected, onLocationError]);

  // Check if user dismissed the prompt
  useEffect(() => {
    const isDismissed = localStorage.getItem('location_prompt_dismissed') === 'true';
    setDismissed(isDismissed);
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('location_prompt_dismissed', 'true');
  };

  const handleEnableLocation = () => {
    refreshLocation();
  };

  const handleManualCity = () => {
    if (manualCity.trim() && onLocationDetected) {
      // Use a default coordinate for the city (you can enhance this with geocoding)
      onLocationDetected(manualCity.trim(), 0, 0);
      setShowManualInput(false);
      setDismissed(true);
    }
  };

  // Don't show if dismissed and we have location
  if (dismissed && location) return null;

  // Loading state
  if (loading) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
        <div className="flex items-center gap-4">
          <Loader2 className="w-6 h-6 text-blue-600 animate-spin flex-shrink-0" />
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Detecting your location...
            </h3>
            <p className="text-sm text-gray-800">
              This helps us show you safe spaces near you
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Success state - show detected location
  if (location && location.city) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
        <div className="flex items-start gap-4">
          <MapPin className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              📍 Location detected: {location.city}
              {location.state && `, ${location.state}`}
            </h3>
            <p className="text-sm text-gray-800 mb-3">
              Showing safe spaces near you within 50km radius
            </p>
            <button
              onClick={refreshLocation}
              className="text-sm text-green-700 hover:text-green-800 font-semibold flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Update location
            </button>
          </div>
          <button
            onClick={handleDismiss}
            className="text-gray-900 hover:text-gray-700"
            aria-label="Dismiss"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  // Error state or permission denied
  if (error || !location) {
    if (dismissed && !showPrompt) return null;

    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-6">
        <div className="flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {error ? 'Location access needed' : 'Enable location for better results'}
            </h3>
            <p className="text-sm text-gray-800 mb-4">
              {error
                ? error.message
                : 'Allow location access to find safe spaces near you in Pune, Mumbai, Bangalore and other cities.'}
            </p>

            {!showManualInput ? (
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleEnableLocation}
                  className="px-5 py-2.5 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-colors flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4" />
                  Enable Location
                </button>
                <button
                  onClick={() => setShowManualInput(true)}
                  className="px-5 py-2.5 bg-white border-2 border-yellow-600 text-yellow-700 rounded-lg font-semibold hover:bg-yellow-50 transition-colors"
                >
                  Enter City Manually
                </button>
                <button
                  onClick={handleDismiss}
                  className="px-5 py-2.5 text-gray-700 hover:text-gray-900 font-semibold"
                >
                  Maybe Later
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <input
                  type="text"
                  value={manualCity}
                  onChange={(e) => setManualCity(e.target.value)}
                  placeholder="Enter your city (e.g., Pune)"
                  className="flex-1 px-4 py-2.5 border-2 border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-gray-900"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleManualCity();
                    }
                  }}
                />
                <button
                  onClick={handleManualCity}
                  disabled={!manualCity.trim()}
                  className="px-5 py-2.5 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Set Location
                </button>
                <button
                  onClick={() => setShowManualInput(false)}
                  className="px-3 py-2.5 text-gray-700 hover:text-gray-900"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
          {!showManualInput && (
            <button
              onClick={handleDismiss}
              className="text-gray-900 hover:text-gray-700"
              aria-label="Dismiss"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return null;
}
