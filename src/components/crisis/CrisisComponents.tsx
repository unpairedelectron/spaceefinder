/**
 * Crisis Support Components
 * UI components for emergency resources, crisis detection, and immediate help
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { CrisisResource, CrisisDetection } from '@/lib/crisis/CrisisSupport';

// ==================== Crisis Alert Banner ====================

interface CrisisAlertProps {
  detection: CrisisDetection;
  onDismiss?: () => void;
  onGetHelp?: () => void;
}

export function CrisisAlert({ detection, onDismiss, onGetHelp }: CrisisAlertProps) {
  if (!detection.detected) return null;

  const getBgColor = () => {
    switch (detection.severity) {
      case 'critical':
        return 'bg-red-50 border-red-500';
      case 'high':
        return 'bg-orange-50 border-orange-500';
      case 'medium':
        return 'bg-yellow-50 border-yellow-500';
      default:
        return 'bg-blue-50 border-blue-500';
    }
  };

  const getTextColor = () => {
    switch (detection.severity) {
      case 'critical':
        return 'text-red-900';
      case 'high':
        return 'text-orange-900';
      case 'medium':
        return 'text-yellow-900';
      default:
        return 'text-blue-900';
    }
  };

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 ${getBgColor()} border-b-4 p-4 shadow-lg`}
    >
      <div className="max-w-4xl mx-auto">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className="flex-shrink-0 text-3xl">
            {detection.severity === 'critical' ? '🚨' : '⚠️'}
          </div>

          {/* Content */}
          <div className="flex-1">
            <h3 className={`font-bold text-lg mb-2 ${getTextColor()}`}>
              {detection.severity === 'critical'
                ? 'Immediate Help Available'
                : 'Support Resources Available'}
            </h3>

            {detection.immediateAction && (
              <p className={`font-semibold mb-2 ${getTextColor()}`}>
                {detection.immediateAction}
              </p>
            )}

            {detection.recommendations.length > 0 && (
              <ul className={`text-sm space-y-1 mb-3 ${getTextColor()}`}>
                {detection.recommendations.slice(0, 3).map((rec, index) => (
                  <li key={index}>• {rec}</li>
                ))}
              </ul>
            )}

            <div className="flex gap-2">
              <button
                onClick={onGetHelp}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  detection.severity === 'critical'
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                Get Help Now
              </button>
              {onDismiss && (
                <button
                  onClick={onDismiss}
                  className="px-4 py-2 border rounded-lg hover:bg-white transition-colors"
                >
                  Dismiss
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== Crisis Resources List ====================

interface CrisisResourcesListProps {
  urgency?: 'immediate' | 'urgent' | 'moderate' | 'planning';
  concerns?: string[];
  country?: string;
}

export function CrisisResourcesList({
  urgency = 'moderate',
  concerns,
  country = 'US',
}: CrisisResourcesListProps) {
  const [resources, setResources] = useState<CrisisResource[]>([]);
  const [emergencyNumbers, setEmergencyNumbers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResources();
  }, [urgency, concerns, country]);

  const fetchResources = async () => {
    try {
      const params = new URLSearchParams({
        urgency,
        country,
      });

      if (concerns && concerns.length > 0) {
        params.append('concerns', concerns.join(','));
      }

      const response = await fetch(`/api/crisis/resources?${params}`);
      const data = await response.json();

      if (data.success) {
        setResources(data.resources);
        setEmergencyNumbers(data.emergencyNumbers);
      }
    } catch (error) {
      console.error('Error fetching crisis resources:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading resources...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Emergency Numbers */}
      {emergencyNumbers.length > 0 && (
        <div className="bg-red-50 border-2 border-red-500 rounded-lg p-4">
          <h3 className="font-bold text-lg text-red-900 mb-3">
            🚨 Emergency Numbers
          </h3>
          <div className="space-y-2">
            {emergencyNumbers.map((emergency, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-red-900">{emergency.description}</span>
                <a
                  href={`tel:${emergency.number}`}
                  className="text-2xl font-bold text-red-600 hover:underline"
                >
                  {emergency.number}
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Crisis Resources */}
      <div className="space-y-4">
        <h3 className="font-bold text-xl">24/7 Crisis Support</h3>
        {resources.map((resource) => (
          <CrisisResourceCard key={resource.id} resource={resource} />
        ))}
      </div>
    </div>
  );
}

// ==================== Crisis Resource Card ====================

interface CrisisResourceCardProps {
  resource: CrisisResource;
}

function CrisisResourceCard({ resource }: CrisisResourceCardProps) {
  const getAvailabilityBadge = () => {
    if (resource.availability === '24/7') {
      return (
        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
          24/7 Available
        </span>
      );
    }
    return (
      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">
        {resource.availability}
      </span>
    );
  };

  const getTypeIcon = () => {
    switch (resource.type) {
      case 'hotline':
        return '📞';
      case 'text_line':
        return '💬';
      case 'chat':
        return '💻';
      case 'emergency':
        return '🚨';
      case 'website':
        return '🌐';
      default:
        return '📋';
    }
  };

  return (
    <div className="bg-white border-2 rounded-lg p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getTypeIcon()}</span>
          <h4 className="font-bold text-lg">{resource.name}</h4>
        </div>
        {getAvailabilityBadge()}
      </div>

      <p className="text-gray-700 text-sm mb-3">{resource.description}</p>

      {/* Contact Methods */}
      <div className="space-y-2 mb-3">
        {resource.phone && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600">Phone:</span>
            <a
              href={`tel:${resource.phone}`}
              className="text-blue-600 hover:underline font-bold text-lg"
            >
              {resource.phone}
            </a>
          </div>
        )}

        {resource.sms && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600">Text:</span>
            <a
              href={`sms:${resource.sms}`}
              className="text-blue-600 hover:underline font-bold"
            >
              {resource.sms}
            </a>
          </div>
        )}

        {resource.website && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600">Website:</span>
            <a
              href={resource.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline text-sm"
            >
              Visit Website →
            </a>
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="flex flex-wrap gap-2 mb-2">
        {resource.is_free && (
          <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">
            Free
          </span>
        )}
        {resource.is_confidential && (
          <span className="px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded">
            Confidential
          </span>
        )}
        {resource.response_time && (
          <span className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded">
            {resource.response_time}
          </span>
        )}
      </div>

      {/* Specialties */}
      {resource.specialties.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {resource.specialties.map((specialty, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
            >
              {specialty}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== Coping Strategies ====================

export function CopingStrategies() {
  const strategies = [
    {
      title: 'Deep Breathing',
      icon: '🫁',
      description: '4-7-8 technique: Breathe in for 4, hold for 7, out for 8',
    },
    {
      title: 'Grounding',
      icon: '🌍',
      description: '5-4-3-2-1: Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste',
    },
    {
      title: 'Call Someone',
      icon: '📞',
      description: 'Reach out to a trusted friend, family member, or crisis line',
    },
    {
      title: 'Physical Activity',
      icon: '🚶',
      description: 'Go for a walk, stretch, or do light exercise',
    },
    {
      title: 'Cold Water',
      icon: '🧊',
      description: 'Hold ice cubes or splash cold water on your face',
    },
    {
      title: 'Music',
      icon: '🎵',
      description: 'Listen to calming or uplifting music',
    },
  ];

  return (
    <div className="bg-white rounded-lg p-6 shadow">
      <h3 className="font-bold text-xl mb-4">Immediate Coping Strategies</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {strategies.map((strategy, index) => (
          <div
            key={index}
            className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50"
          >
            <span className="text-2xl">{strategy.icon}</span>
            <div>
              <h4 className="font-semibold">{strategy.title}</h4>
              <p className="text-sm text-gray-600">{strategy.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== Crisis Help Button ====================

interface CrisisHelpButtonProps {
  variant?: 'floating' | 'inline' | 'header';
  label?: string;
}

export function CrisisHelpButton({
  variant = 'floating',
  label = 'Crisis Help',
}: CrisisHelpButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push('/crisis-support');
  };

  if (variant === 'floating') {
    return (
      <button
        onClick={handleClick}
        className="fixed bottom-6 right-6 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 z-40 transition-transform hover:scale-105"
        aria-label="Get crisis help"
      >
        <span className="text-xl">🆘</span>
        <span className="font-bold">{label}</span>
      </button>
    );
  }

  if (variant === 'header') {
    return (
      <button
        onClick={handleClick}
        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        aria-label="Get crisis help"
      >
        <span>🆘</span>
        <span className="font-medium">{label}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className="w-full bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 font-bold transition-colors"
      aria-label="Get crisis help"
    >
      <span className="text-xl">🆘</span>
      <span>{label}</span>
    </button>
  );
}

// ==================== Crisis Page Component ====================

export function CrisisPage() {
  const [urgency, setUrgency] = useState<'immediate' | 'urgent' | 'moderate'>('moderate');

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Crisis Support Resources
          </h1>
          <p className="text-gray-600">
            Immediate help is available 24/7. You are not alone.
          </p>
        </div>

        {/* Emergency Alert */}
        <div className="bg-red-50 border-2 border-red-500 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-red-900 mb-2 flex items-center gap-2">
            <span className="text-2xl">🚨</span>
            In Case of Emergency
          </h2>
          <p className="text-red-800 mb-4">
            If you or someone else is in immediate danger, please call emergency services:
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              href="tel:911"
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-bold text-xl transition-colors"
            >
              Call 911
            </a>
            <a
              href="tel:988"
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-bold text-xl transition-colors"
            >
              Call 988
            </a>
            <a
              href="sms:741741"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold transition-colors"
            >
              Text 741741
            </a>
          </div>
        </div>

        {/* Urgency Selection */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow">
          <h3 className="font-bold text-lg mb-3">How urgent is your situation?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => setUrgency('immediate')}
              className={`p-4 rounded-lg border-2 transition-colors ${
                urgency === 'immediate'
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300 hover:border-red-300'
              }`}
            >
              <div className="text-2xl mb-1">🚨</div>
              <div className="font-bold">Immediate</div>
              <div className="text-sm text-gray-600">Need help right now</div>
            </button>

            <button
              onClick={() => setUrgency('urgent')}
              className={`p-4 rounded-lg border-2 transition-colors ${
                urgency === 'urgent'
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-gray-300 hover:border-orange-300'
              }`}
            >
              <div className="text-2xl mb-1">⚠️</div>
              <div className="font-bold">Urgent</div>
              <div className="text-sm text-gray-600">Need help soon</div>
            </button>

            <button
              onClick={() => setUrgency('moderate')}
              className={`p-4 rounded-lg border-2 transition-colors ${
                urgency === 'moderate'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-blue-300'
              }`}
            >
              <div className="text-2xl mb-1">💙</div>
              <div className="font-bold">Planning</div>
              <div className="text-sm text-gray-600">Looking for resources</div>
            </button>
          </div>
        </div>

        {/* Coping Strategies */}
        <CopingStrategies />

        {/* Crisis Resources */}
        <div className="mt-6">
          <CrisisResourcesList urgency={urgency} />
        </div>
      </div>
    </div>
  );
}
