'use client';

import { useState, useEffect, useCallback } from 'react';

export interface UserLocation {
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  accuracy?: number;
  timestamp: number;
}

export interface LocationError {
  code: number;
  message: string;
}

export function useGeolocation() {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<LocationError | null>(null);

  // Reverse geocoding using Google Maps API
  const reverseGeocode = async (lat: number, lng: number): Promise<Partial<UserLocation>> => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      
      if (!apiKey) {
        console.warn('🚫 Google Maps API key not found - using fallback city name');
        return { city: 'Your Location' };
      }

      console.log('🏙️ Attempting reverse geocoding...');
      
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        }
      ).catch((fetchError) => {
        console.warn('🚫 Google Maps API fetch failed:', fetchError.message);
        return null;
      });

      if (!response) {
        console.warn('🚫 Google Maps API not accessible - using fallback');
        return { city: 'Your Location' };
      }

      if (!response.ok) {
        console.warn('🚫 Google Maps API request failed:', response.status);
        return { city: 'Your Location' };
      }

      const data = await response.json().catch((jsonError) => {
        console.warn('🚫 Failed to parse Google Maps response:', jsonError.message);
        return null;
      });

      if (!data) {
        console.warn('🚫 Invalid response from Google Maps - using fallback');
        return { city: 'Your Location' };
      }

      if (data.status === 'OK' && data.results.length > 0) {
        const result = data.results[0];
        const addressComponents = result.address_components;

        let city = '';
        let state = '';
        let country = '';
        let postalCode = '';

        for (const component of addressComponents) {
          const types = component.types;

          if (types.includes('locality')) {
            city = component.long_name;
          } else if (types.includes('administrative_area_level_2') && !city) {
            city = component.long_name;
          } else if (types.includes('administrative_area_level_1')) {
            state = component.long_name;
          } else if (types.includes('country')) {
            country = component.long_name;
          } else if (types.includes('postal_code')) {
            postalCode = component.long_name;
          }
        }

        return { city, state, country, postalCode };
      }

      // If Google Maps API fails but we have coordinates, use fallback
      console.warn('🚫 Google Maps API returned no results - using fallback');
      return { city: 'Your Location' };
    } catch (err) {
      console.error('🚫 Reverse geocoding error (caught in outer try-catch):', err);
      // Return fallback instead of empty object - this ensures the app never crashes
      return { city: 'Your Location' };
    }
  };

  // Get user's location
  const detectLocation = useCallback(async () => {
    console.log('🌍 Starting geolocation detection...');
    setLoading(true);
    setError(null);

    // Check if geolocation is supported
    if (!navigator.geolocation) {
      console.error('❌ Geolocation not supported by browser');
      setError({
        code: 0,
        message: 'Geolocation is not supported by your browser',
      });
      setLoading(false);
      return;
    }

    console.log('✅ Geolocation API available, requesting position...');

    // Request location
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        console.log(`📍 Got coordinates: ${latitude}, ${longitude} (accuracy: ${accuracy}m)`);

        // Get city name from coordinates
        console.log('🏙️ Attempting reverse geocoding...');
        const addressInfo = await reverseGeocode(latitude, longitude);
        console.log('🏙️ Geocoding result:', addressInfo);

        const userLocation: UserLocation = {
          latitude,
          longitude,
          accuracy,
          timestamp: Date.now(),
          ...addressInfo,
        };

        console.log('✅ Location detected successfully:', userLocation);
        setLocation(userLocation);
        setLoading(false);

        // Save to localStorage for persistence
        try {
          localStorage.setItem('user_location', JSON.stringify(userLocation));
          console.log('💾 Location saved to localStorage');
        } catch (storageErr) {
          console.warn('⚠️ Could not save to localStorage:', storageErr);
        }
      },
      (err) => {
        let message = 'Unable to retrieve your location';

        switch (err.code) {
          case err.PERMISSION_DENIED:
            message = 'Location permission denied. Please enable location access in your browser settings.';
            console.error('❌ Location permission DENIED by user');
            break;
          case err.POSITION_UNAVAILABLE:
            message = 'Location information is unavailable. Please check your device GPS settings.';
            console.error('❌ Location position UNAVAILABLE');
            break;
          case err.TIMEOUT:
            message = 'Location request timed out. Please try again.';
            console.error('❌ Location request TIMEOUT');
            break;
          default:
            console.error('❌ Unknown geolocation error:', err);
        }

        console.error('Geolocation error details:', {
          code: err.code,
          message: err.message,
          ourMessage: message
        });

        setError({
          code: err.code,
          message,
        });
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000, // Increased to 15 seconds
        maximumAge: 300000, // 5 minutes
      }
    );
  }, []);

  // Load saved location on mount
  useEffect(() => {
    console.log('🔄 useGeolocation hook initialized');
    
    const savedLocation = localStorage.getItem('user_location');
    
    if (savedLocation) {
      try {
        const parsed = JSON.parse(savedLocation);
        const age = Date.now() - parsed.timestamp;
        
        console.log(`📦 Found saved location (age: ${Math.round(age / 1000 / 60)} minutes)`);
        
        // Use cached location if less than 1 hour old
        if (age < 3600000) {
          console.log('✅ Using cached location (still fresh)');
          setLocation(parsed);
          setLoading(false);
          return;
        } else {
          console.log('⏰ Cached location is stale, detecting fresh location...');
        }
      } catch (err) {
        console.error('❌ Error parsing saved location:', err);
        localStorage.removeItem('user_location');
      }
    } else {
      console.log('📍 No saved location found');
    }

    // Auto-detect location on mount
    console.log('🎯 Auto-detecting location...');
    detectLocation();
  }, [detectLocation]);

  // Refresh location
  const refreshLocation = () => {
    detectLocation();
  };

  // Clear location
  const clearLocation = () => {
    setLocation(null);
    setError(null);
    localStorage.removeItem('user_location');
  };

  return {
    location,
    loading,
    error,
    refreshLocation,
    clearLocation,
  };
}
