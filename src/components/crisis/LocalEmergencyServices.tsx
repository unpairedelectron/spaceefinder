'use client';

import { useEffect, useState } from 'react';
import { MapPin, Phone, Navigation, Loader2 } from 'lucide-react';

interface EmergencyService {
  name: string;
  type: 'hospital' | 'crisis_center' | 'police' | 'mental_health';
  phone?: string;
  address: string;
  distance?: number;
  isOpen24Hours: boolean;
}

export default function LocalEmergencyServices() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [services, setServices] = useState<EmergencyService[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    // Request geolocation on component mount
    if ('geolocation' in navigator) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLoading(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setPermissionDenied(true);
          setLoading(false);
          
          // Load default national resources if location is denied
          loadNationalResources();
        },
        {
          enableHighAccuracy: false,
          timeout: 5000,
          maximumAge: 300000, // 5 minutes cache
        }
      );
    } else {
      setError('Geolocation is not supported by your browser');
      loadNationalResources();
    }
  }, []);

  useEffect(() => {
    if (location) {
      fetchNearbyServices();
    }
  }, [location]);

  const loadNationalResources = () => {
    // Fallback to national resources if geolocation fails
    setServices([
      {
        name: '988 Suicide & Crisis Lifeline',
        type: 'crisis_center',
        phone: '988',
        address: 'National Hotline - Call or Text',
        isOpen24Hours: true,
      },
      {
        name: 'Crisis Text Line',
        type: 'crisis_center',
        phone: '741741',
        address: 'Text HOME to 741741',
        isOpen24Hours: true,
      },
      {
        name: 'SAMHSA National Helpline',
        type: 'mental_health',
        phone: '1-800-662-4357',
        address: 'National Treatment Referral',
        isOpen24Hours: true,
      },
      {
        name: 'Emergency Services',
        type: 'hospital',
        phone: '911',
        address: 'Immediate Medical Emergency',
        isOpen24Hours: true,
      },
    ]);
  };

  const fetchNearbyServices = async () => {
    if (!location) return;

    setLoading(true);
    try {
      // In a real implementation, this would call your API that uses Google Places API
      // For now, we'll use a mock response and include national resources
      const response = await fetch(
        `/api/emergency-services?lat=${location.lat}&lng=${location.lng}`
      );

      if (response.ok) {
        const data = await response.json();
        setServices(data.services || []);
      } else {
        // Fallback to national resources if API fails
        loadNationalResources();
      }
    } catch (error) {
      console.error('Error fetching emergency services:', error);
      // Always show national resources as fallback
      loadNationalResources();
    } finally {
      setLoading(false);
    }
  };

  const requestLocation = () => {
    setPermissionDenied(false);
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLoading(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setPermissionDenied(true);
        setLoading(false);
        loadNationalResources();
      }
    );
  };

  const getTypeColor = (type: EmergencyService['type']) => {
    switch (type) {
      case 'hospital':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'crisis_center':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'mental_health':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'police':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getTypeLabel = (type: EmergencyService['type']) => {
    switch (type) {
      case 'hospital':
        return 'Emergency Room';
      case 'crisis_center':
        return 'Crisis Center';
      case 'mental_health':
        return 'Mental Health';
      case 'police':
        return 'Police';
      default:
        return 'Emergency Service';
    }
  };

  return (
    <section className="py-12 md:py-20 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {location ? 'Nearby Emergency Services' : 'Emergency Services'}
            </h2>
            <p className="text-lg text-gray-600">
              {permissionDenied
                ? 'National crisis resources available 24/7'
                : 'Find immediate help near you'}
            </p>
          </div>

          {/* Location Permission Request */}
          {permissionDenied && (
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-6 mb-8 max-w-2xl mx-auto">
              <div className="flex items-start gap-4">
                <MapPin className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Enable Location for Nearby Services
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Allow location access to find emergency services near you. National resources are shown below.
                  </p>
                  <button
                    onClick={requestLocation}
                    className="bg-yellow-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-yellow-700 transition-colors min-h-[48px] flex items-center gap-2"
                    aria-label="Enable location services"
                  >
                    <Navigation className="w-5 h-5" />
                    Enable Location
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
              <span className="ml-3 text-lg text-gray-600">Finding services near you...</span>
            </div>
          )}

          {/* Services List */}
          {!loading && services.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {services.map((service, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl border-2 border-gray-200 p-6 hover:border-red-300 transition-all hover:shadow-lg"
                >
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg md:text-xl font-semibold text-gray-900 flex-1 text-left">
                      {service.name}
                    </h3>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium border ${getTypeColor(
                        service.type
                      )}`}
                    >
                      {getTypeLabel(service.type)}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-start gap-2 text-gray-600">
                      <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <p className="text-base text-left">{service.address}</p>
                    </div>

                    {service.distance && (
                      <div className="text-sm text-gray-900">
                        {service.distance < 1
                          ? `${Math.round(service.distance * 1000)} meters away`
                          : `${service.distance.toFixed(1)} miles away`}
                      </div>
                    )}

                    {service.isOpen24Hours && (
                      <div className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                        Open 24/7
                      </div>
                    )}

                    {service.phone && (
                      <a
                        href={`tel:${service.phone.replace(/[^0-9]/g, '')}`}
                        className="block bg-red-600 text-white px-6 py-3 rounded-lg font-bold text-center hover:bg-red-700 transition-colors text-lg min-h-[48px] flex items-center justify-center gap-2 mt-4"
                        aria-label={`Call ${service.name} at ${service.phone}`}
                      >
                        <Phone className="w-5 h-5" />
                        {service.phone}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 max-w-2xl mx-auto">
              <p className="text-red-700 text-center text-lg">{error}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
