'use client';

import { useState, useEffect } from 'react';
import { Navigation, Loader2, MapPin, Crosshair } from 'lucide-react';

interface LocationContextProps {
  children: React.ReactNode;
}

interface UserLocation {
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
  country?: string;
  accuracy?: number;
}

export function useGeolocation() {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getCurrentLocation = async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        });
      });

      const { latitude, longitude, accuracy } = position.coords;

      // Reverse geocode to get city/state
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
        );
        const data = await response.json();

        const locationData: UserLocation = {
          latitude,
          longitude,
          accuracy,
          city: data.address?.city || data.address?.town || data.address?.village,
          state: data.address?.state,
          country: data.address?.country
        };

        setLocation(locationData);
        
        // Save to localStorage
        localStorage.setItem('userLocation', JSON.stringify(locationData));
        
        setLoading(false);
        return locationData;
      } catch (geocodeError) {
        console.error('Geocoding error:', geocodeError);
        
        const locationData: UserLocation = {
          latitude,
          longitude,
          accuracy
        };
        
        setLocation(locationData);
        setLoading(false);
        return locationData;
      }
    } catch (error: any) {
      let errorMessage = 'Failed to get location';
      
      if (error.code === 1) {
        errorMessage = 'Location permission denied';
      } else if (error.code === 2) {
        errorMessage = 'Location unavailable';
      } else if (error.code === 3) {
        errorMessage = 'Location request timed out';
      }
      
      setError(errorMessage);
      setLoading(false);
      return null;
    }
  };

  // Load cached location on mount
  useEffect(() => {
    const cached = localStorage.getItem('userLocation');
    if (cached) {
      try {
        setLocation(JSON.parse(cached));
      } catch (e) {
        console.error('Failed to parse cached location:', e);
      }
    }
  }, []);

  return {
    location,
    loading,
    error,
    getCurrentLocation
  };
}

// Calculate distance between two coordinates (Haversine formula)
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3959; // Earth's radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
    Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 10) / 10; // Round to 1 decimal
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

// Location Button Component
interface LocationButtonProps {
  onLocationSelect: (location: UserLocation) => void;
  className?: string;
}

export function LocationButton({ onLocationSelect, className = '' }: LocationButtonProps) {
  const { location, loading, error, getCurrentLocation } = useGeolocation();

  const handleClick = async () => {
    const loc = await getCurrentLocation();
    if (loc) {
      onLocationSelect(loc);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
        loading
          ? 'bg-gray-100 text-gray-900 cursor-not-allowed'
          : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
      } ${className}`}
      title={error || 'Use my current location'}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Getting location...</span>
        </>
      ) : (
        <>
          <Crosshair className="w-4 h-4" />
          <span>Near Me</span>
        </>
      )}
    </button>
  );
}

// Radius Slider Component
interface RadiusSliderProps {
  radius: number;
  onChange: (radius: number) => void;
  min?: number;
  max?: number;
  className?: string;
}

export function RadiusSlider({ 
  radius, 
  onChange, 
  min = 5, 
  max = 50,
  className = '' 
}: RadiusSliderProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          Search Radius
        </label>
        <span className="text-sm font-semibold text-blue-600">
          {radius} miles
        </span>
      </div>
      
      <input
        type="range"
        min={min}
        max={max}
        step={5}
        value={radius}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
      />
      
      <div className="flex justify-between text-xs text-gray-900">
        <span>{min} mi</span>
        <span>{max} mi</span>
      </div>
    </div>
  );
}
