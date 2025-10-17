'use client';

/**
 * Geolocation Debug Panel
 * 
 * Add this component anywhere in your app to see detailed geolocation status
 * and troubleshoot location detection issues.
 * 
 * Usage:
 * import { GeolocationDebugPanel } from '@/components/debug/GeolocationDebugPanel';
 * 
 * <GeolocationDebugPanel />
 */

import { useGeolocation } from '@/hooks/useGeolocation';
import { useState } from 'react';
import { MapPin, RefreshCw, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export function GeolocationDebugPanel() {
  const { location, loading, error, refreshLocation, clearLocation } = useGeolocation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<string>('unknown');

  // Check browser permission status
  const checkPermissions = async () => {
    if ('permissions' in navigator) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        setPermissionStatus(result.state);
        console.log('🔐 Geolocation permission:', result.state);
      } catch (err) {
        console.error('Could not query permissions:', err);
        setPermissionStatus('error');
      }
    } else {
      setPermissionStatus('not-supported');
    }
  };

  // Test manual geolocation
  const testGeolocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    console.log('🧪 Testing geolocation manually...');
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log('✅ Manual test SUCCESS:', {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
        alert(`Success! Got location: ${position.coords.latitude}, ${position.coords.longitude}`);
      },
      (error) => {
        console.error('❌ Manual test FAILED:', error);
        alert(`Error: ${error.message} (code: ${error.code})`);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  if (!isExpanded) {
    return (
      <button
        onClick={() => {
          setIsExpanded(true);
          checkPermissions();
        }}
        className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700 transition-all z-50 flex items-center gap-2"
      >
        <MapPin className="w-4 h-4" />
        Location Debug
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-gray-300 rounded-lg shadow-2xl p-4 max-w-md w-full z-50">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 pb-2 border-b">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <MapPin className="w-5 h-5 text-blue-600" />
          Geolocation Debug
        </h3>
        <button
          onClick={() => setIsExpanded(false)}
          className="text-gray-900 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Status */}
      <div className="space-y-3">
        {/* Loading State */}
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm">Status:</span>
          {loading ? (
            <div className="flex items-center gap-1 text-blue-600">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Detecting...</span>
            </div>
          ) : error ? (
            <div className="flex items-center gap-1 text-red-600">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">Error</span>
            </div>
          ) : location ? (
            <div className="flex items-center gap-1 text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">Active</span>
            </div>
          ) : (
            <span className="text-sm text-gray-900">No location</span>
          )}
        </div>

        {/* Permission Status */}
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm">Permission:</span>
          <span className={`text-sm ${
            permissionStatus === 'granted' ? 'text-green-600' :
            permissionStatus === 'denied' ? 'text-red-600' :
            permissionStatus === 'prompt' ? 'text-yellow-600' :
            'text-gray-900'
          }`}>
            {permissionStatus}
          </span>
        </div>

        {/* Browser Support */}
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm">Browser:</span>
          <span className={`text-sm ${navigator.geolocation ? 'text-green-600' : 'text-red-600'}`}>
            {navigator.geolocation ? 'Supported ✓' : 'Not Supported ✗'}
          </span>
        </div>

        {/* Location Data */}
        {location && (
          <div className="bg-gray-50 p-3 rounded text-xs font-mono space-y-1">
            <div><strong>Lat:</strong> {location.latitude.toFixed(6)}</div>
            <div><strong>Lng:</strong> {location.longitude.toFixed(6)}</div>
            {location.city && <div><strong>City:</strong> {location.city}</div>}
            {location.state && <div><strong>State:</strong> {location.state}</div>}
            {location.accuracy && <div><strong>Accuracy:</strong> {Math.round(location.accuracy)}m</div>}
            <div><strong>Age:</strong> {Math.round((Date.now() - location.timestamp) / 1000 / 60)}min</div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-3 rounded text-sm">
            <div className="font-semibold text-red-800">Error Code: {error.code}</div>
            <div className="text-red-700 mt-1">{error.message}</div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2 border-t">
          <button
            onClick={() => {
              console.log('🔄 Manual refresh triggered');
              refreshLocation();
            }}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <button
            onClick={testGeolocation}
            className="flex-1 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
          >
            Test API
          </button>
          
          <button
            onClick={() => {
              console.log('🗑️ Clearing location');
              clearLocation();
            }}
            className="flex-1 px-3 py-2 bg-gray-200 text-gray-900 rounded hover:bg-gray-300 text-sm"
          >
            Clear
          </button>
        </div>

        {/* Help Text */}
        <div className="text-xs text-gray-900 bg-blue-50 p-2 rounded">
          <strong>💡 Tip:</strong> Check browser console (F12) for detailed logs
        </div>
      </div>
    </div>
  );
}
