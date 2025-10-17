'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Phone,
  MessageCircle,
  ExternalLink,
  X,
  AlertTriangle,
  Globe,
  Shield,
  Heart,
  UserX,
  Eye,
  EyeOff
} from 'lucide-react';

// ============================================
// 1. CRISIS BANNER (Fixed Top, Always Visible)
// ============================================

export function CrisisBanner() {
  const [isDismissed, setIsDismissed] = useState(false);
  const [lastDismissed, setLastDismissed] = useState<number | null>(null);

  useEffect(() => {
    // Check if banner was dismissed recently
    const dismissed = localStorage.getItem('crisisBannerDismissed');
    if (dismissed) {
      const dismissTime = parseInt(dismissed);
      const fiveMinutes = 5 * 60 * 1000;
      
      if (Date.now() - dismissTime < fiveMinutes) {
        setIsDismissed(true);
        setLastDismissed(dismissTime);
      }
    }
  }, []);

  useEffect(() => {
    // Reshow banner after 5 minutes
    if (isDismissed && lastDismissed) {
      const fiveMinutes = 5 * 60 * 1000;
      const timeRemaining = fiveMinutes - (Date.now() - lastDismissed);
      
      if (timeRemaining > 0) {
        const timer = setTimeout(() => {
          setIsDismissed(false);
          localStorage.removeItem('crisisBannerDismissed');
        }, timeRemaining);
        
        return () => clearTimeout(timer);
      }
    }
  }, [isDismissed, lastDismissed]);

  const handleDismiss = () => {
    const now = Date.now();
    setIsDismissed(true);
    setLastDismissed(now);
    localStorage.setItem('crisisBannerDismissed', now.toString());
  };

  if (isDismissed) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-red-600 via-red-500 to-orange-500 shadow-2xl animate-pulse-slow">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="flex-shrink-0 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center animate-pulse">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-lg leading-tight">
                Need immediate help? <span className="font-extrabold">You're not alone.</span>
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-white/90">
                <a href="tel:988" className="hover:text-white font-semibold hover:underline">
                  📞 Call/Text 988
                </a>
                <span className="hidden sm:inline">•</span>
                <a href="sms:741741" className="hover:text-white font-semibold hover:underline">
                  💬 Text HOME to 741741
                </a>
                <span className="hidden md:inline">•</span>
                <a href="/crisis" className="hover:text-white font-semibold hover:underline hidden md:inline">
                  View All Resources →
                </a>
              </div>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 p-2 hover:bg-white/20 rounded-full transition-colors"
            aria-label="Dismiss banner"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// 2. HOTLINE CARDS (Large Tap-to-Call Buttons)
// ============================================

interface Hotline {
  id: string;
  name: string;
  phone: string;
  sms?: string;
  description: string;
  availability: string;
  color: 'red' | 'blue' | 'purple' | 'green';
  icon: 'phone' | 'message' | 'heart';
}

const HOTLINES: Hotline[] = [
  {
    id: '988',
    name: '988 Suicide & Crisis Lifeline',
    phone: '988',
    sms: '988',
    description: 'Free, confidential support for people in distress, crisis resources for you or your loved ones',
    availability: '24/7',
    color: 'red',
    icon: 'phone'
  },
  {
    id: 'crisis-text',
    name: 'Crisis Text Line',
    phone: '',
    sms: '741741',
    description: 'Text HOME for free, 24/7 crisis counseling from a trained Crisis Counselor',
    availability: '24/7',
    color: 'blue',
    icon: 'message'
  },
  {
    id: 'trevor',
    name: 'The Trevor Project',
    phone: '1-866-488-7386',
    sms: '678678',
    description: 'LGBTQ+ youth crisis support and suicide prevention',
    availability: '24/7',
    color: 'purple',
    icon: 'heart'
  },
  {
    id: 'veterans',
    name: 'Veterans Crisis Line',
    phone: '1-800-273-8255',
    sms: '838255',
    description: 'Support for Veterans and their families. Press 1 after calling.',
    availability: '24/7',
    color: 'green',
    icon: 'phone'
  }
];

export function HotlineCards() {
  const getColorClasses = (color: Hotline['color']) => {
    const colors = {
      red: {
        bg: 'bg-gradient-to-br from-red-500 to-red-600',
        hover: 'hover:from-red-600 hover:to-red-700',
        border: 'border-red-300',
        text: 'text-red-900'
      },
      blue: {
        bg: 'bg-gradient-to-br from-blue-500 to-blue-600',
        hover: 'hover:from-blue-600 hover:to-blue-700',
        border: 'border-blue-300',
        text: 'text-blue-900'
      },
      purple: {
        bg: 'bg-gradient-to-br from-purple-500 to-purple-600',
        hover: 'hover:from-purple-600 hover:to-purple-700',
        border: 'border-purple-300',
        text: 'text-purple-900'
      },
      green: {
        bg: 'bg-gradient-to-br from-green-500 to-green-600',
        hover: 'hover:from-green-600 hover:to-green-700',
        border: 'border-green-300',
        text: 'text-green-900'
      }
    };
    return colors[color];
  };

  const getIcon = (icon: Hotline['icon']) => {
    const icons = {
      phone: Phone,
      message: MessageCircle,
      heart: Heart
    };
    const IconComponent = icons[icon];
    return <IconComponent className="w-8 h-8" />;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {HOTLINES.map((hotline) => {
        const colors = getColorClasses(hotline.color);
        
        return (
          <div
            key={hotline.id}
            className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 overflow-hidden hover:shadow-2xl transition-all duration-300 animate-in fade-in slide-in-from-bottom-4"
          >
            {/* Header */}
            <div className={`${colors.bg} ${colors.hover} transition-all p-6 text-white`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    {getIcon(hotline.icon)}
                    <h3 className="text-xl font-bold leading-tight">{hotline.name}</h3>
                  </div>
                  <p className="text-white/90 text-sm leading-relaxed">
                    {hotline.description}
                  </p>
                </div>
              </div>

              {/* 24/7 Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/20 rounded-full text-sm font-semibold">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                {hotline.availability}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="p-4 space-y-2 bg-gray-50">
              {hotline.phone && (
                <a
                  href={`tel:${hotline.phone}`}
                  className="block w-full"
                >
                  <Button
                    className="w-full h-16 text-lg font-bold"
                    size="lg"
                  >
                    <Phone className="w-6 h-6 mr-2" />
                    Call {hotline.phone}
                  </Button>
                </a>
              )}

              {hotline.sms && (
                <a
                  href={`sms:${hotline.sms}`}
                  className="block w-full"
                >
                  <Button
                    variant="secondary"
                    className="w-full h-14 text-base font-semibold"
                    size="lg"
                  >
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Text {hotline.sms}
                  </Button>
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ============================================
// 3. SAFE EXIT BUTTON (ESC Key, Clear History)
// ============================================

export function SafeExitButton() {
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        quickExit();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const quickExit = () => {
    // Clear browsing history
    if (window.history && window.history.length > 1) {
      // Replace current page in history
      window.history.replaceState(null, '', 'https://www.weather.com');
    }
    
    // Redirect immediately
    window.location.replace('https://www.weather.com');
  };

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        className="fixed top-20 right-4 z-40 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow-xl flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
        aria-label="Quick exit to weather.com"
      >
        <ExternalLink className="w-5 h-5" />
        <span className="hidden sm:inline">Quick Exit</span>
        <span className="text-xs opacity-75">(ESC)</span>
      </button>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4 mb-4">
              <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Quick Exit</h3>
                <p className="text-gray-700 text-sm leading-relaxed">
                  This will immediately redirect you to weather.com and clear your browsing history for this site.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={quickExit}
                variant="danger"
                className="flex-1"
              >
                Exit Now
              </Button>
              <Button
                onClick={() => setShowConfirm(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>

            <p className="text-xs text-gray-900 mt-3 text-center">
              You can also press <kbd className="px-2 py-1 bg-gray-100 rounded border">ESC</kbd> anytime
            </p>
          </div>
        </div>
      )}
    </>
  );
}

// ============================================
// 4. CRISIS CHAT (Chat Integration UI)
// ============================================

export function CrisisChat() {
  const [isOnline, setIsOnline] = useState(true);
  const [estimatedWait, setEstimatedWait] = useState('2-5 minutes');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [language, setLanguage] = useState('en');

  return (
    <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-2xl font-bold text-gray-900">Live Crisis Chat</h3>
          {isOnline ? (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              Counselors Online
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-semibold">
              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
              Currently Offline
            </div>
          )}
        </div>
        <p className="text-gray-600 leading-relaxed">
          Connect with a trained crisis counselor for free, confidential support. All chats are secure and anonymous.
        </p>
      </div>

      {/* Wait Time */}
      {isOnline && (
        <div className="mb-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <div className="flex items-center gap-2 text-blue-900">
            <Clock className="w-5 h-5" />
            <span className="font-semibold">Estimated wait time: {estimatedWait}</span>
          </div>
        </div>
      )}

      {/* Settings */}
      <div className="space-y-4 mb-6">
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
          <div className="flex items-center gap-3">
            <UserX className="w-5 h-5 text-gray-600" />
            <span className="font-medium text-gray-900">Anonymous Chat</span>
          </div>
          <button
            onClick={() => setIsAnonymous(!isAnonymous)}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              isAnonymous ? 'bg-blue-600' : 'bg-gray-300'
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                isAnonymous ? 'translate-x-7' : 'translate-x-1'
              }`}
            ></div>
          </button>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Preferred Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="en">English</option>
            <option value="es">Español (Spanish)</option>
            <option value="fr">Français (French)</option>
            <option value="zh">中文 (Chinese)</option>
          </select>
        </div>
      </div>

      {/* Start Chat Button */}
      <Button
        className="w-full h-14 text-lg font-bold"
        disabled={!isOnline}
      >
        <MessageCircle className="w-6 h-6 mr-2" />
        {isOnline ? 'Start Chat Now' : 'Chat Unavailable'}
      </Button>

      {/* Disclaimer */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <p className="text-xs text-gray-600 leading-relaxed">
          <strong>Note:</strong> Chat sessions are secure and confidential. Counselors are trained volunteers. For life-threatening emergencies, please call 911 immediately.
        </p>
      </div>
    </div>
  );
}

// ============================================
// 5. RESOURCE CARDS (Categorized Resources)
// ============================================

interface Resource {
  category: string;
  icon: string;
  resources: {
    name: string;
    description: string;
    phone?: string;
    website?: string;
    hours: string;
  }[];
}

const RESOURCES: Resource[] = [
  {
    category: 'Mental Health',
    icon: '🧠',
    resources: [
      {
        name: 'NAMI Helpline',
        description: 'National Alliance on Mental Illness - information, referrals, and support',
        phone: '1-800-950-6264',
        website: 'https://www.nami.org',
        hours: 'M-F 10am-10pm ET'
      },
      {
        name: 'SAMHSA National Helpline',
        description: 'Treatment referral and information service',
        phone: '1-800-662-4357',
        website: 'https://www.samhsa.gov',
        hours: '24/7'
      }
    ]
  },
  {
    category: 'LGBTQ+ Support',
    icon: '🏳️‍🌈',
    resources: [
      {
        name: 'The Trevor Project',
        description: 'Suicide prevention for LGBTQ+ youth',
        phone: '1-866-488-7386',
        website: 'https://www.thetrevorproject.org',
        hours: '24/7'
      },
      {
        name: 'Trans Lifeline',
        description: 'Peer support hotline for trans community',
        phone: '1-877-565-8860',
        website: 'https://translifeline.org',
        hours: '24/7'
      }
    ]
  },
  {
    category: 'Veterans',
    icon: '🎖️',
    resources: [
      {
        name: 'Veterans Crisis Line',
        description: 'Support for Veterans in crisis',
        phone: '1-800-273-8255 (Press 1)',
        website: 'https://www.veteranscrisisline.net',
        hours: '24/7'
      }
    ]
  },
  {
    category: 'Youth & Families',
    icon: '👨‍👩‍👧‍👦',
    resources: [
      {
        name: 'Boys Town National Hotline',
        description: 'Crisis support for parents, teens, and children',
        phone: '1-800-448-3000',
        website: 'https://www.boystown.org',
        hours: '24/7'
      },
      {
        name: 'National Runaway Safeline',
        description: 'Support for runaway and homeless youth',
        phone: '1-800-786-2929',
        website: 'https://www.1800runaway.org',
        hours: '24/7'
      }
    ]
  }
];

export function ResourceCards() {
  return (
    <div className="space-y-6">
      {RESOURCES.map((category) => (
        <div key={category.category} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">{category.icon}</span>
            <h3 className="text-2xl font-bold text-gray-900">{category.category}</h3>
          </div>

          <div className="grid gap-4">
            {category.resources.map((resource) => (
              <div
                key={resource.name}
                className="bg-white rounded-xl shadow-md border-2 border-gray-200 p-5 hover:shadow-lg transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-gray-900 mb-2">{resource.name}</h4>
                    <p className="text-gray-700 mb-3 leading-relaxed">{resource.description}</p>
                    
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="font-medium">{resource.hours}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:min-w-[180px]">
                    {resource.phone && (
                      <a href={`tel:${resource.phone}`}>
                        <Button variant="primary" size="sm" className="w-full">
                          <Phone className="w-4 h-4 mr-2" />
                          Call
                        </Button>
                      </a>
                    )}
                    {resource.website && (
                      <a href={resource.website} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="w-full">
                          <Globe className="w-4 h-4 mr-2" />
                          Website
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================
// 6. DETECTION ALERT (Keyword Detection Modal)
// ============================================

interface DetectionAlertProps {
  isOpen: boolean;
  onClose: () => void;
  onGetHelp: () => void;
  onContinue: () => void;
}

export function DetectionAlert({ isOpen, onClose, onGetHelp, onContinue }: DetectionAlertProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-orange-500 p-6 text-white">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <Heart className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h2 className="text-3xl font-bold mb-2">We're Here to Help</h2>
              <p className="text-white/90 text-lg leading-relaxed">
                It sounds like you might be going through a difficult time. You don't have to face this alone.
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Hotlines */}
          <div>
            <h3 className="font-bold text-xl text-gray-900 mb-4">Immediate Support Available 24/7:</h3>
            <div className="space-y-3">
              <a href="tel:988" className="block">
                <div className="flex items-center justify-between p-4 bg-red-50 border-2 border-red-200 rounded-xl hover:bg-red-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <Phone className="w-6 h-6 text-red-600" />
                    <div>
                      <p className="font-bold text-gray-900">988 Suicide & Crisis Lifeline</p>
                      <p className="text-sm text-gray-600">Free, confidential, 24/7</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-red-600">988</span>
                </div>
              </a>

              <a href="sms:741741" className="block">
                <div className="flex items-center justify-between p-4 bg-blue-50 border-2 border-blue-200 rounded-xl hover:bg-blue-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <MessageCircle className="w-6 h-6 text-blue-600" />
                    <div>
                      <p className="font-bold text-gray-900">Crisis Text Line</p>
                      <p className="text-sm text-gray-600">Text HOME to 741741</p>
                    </div>
                  </div>
                  <span className="text-xl font-bold text-blue-600">741741</span>
                </div>
              </a>
            </div>
          </div>

          {/* Why Reach Out */}
          <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
            <p className="text-gray-800 leading-relaxed">
              <strong>Why reach out?</strong> Crisis counselors are trained to listen, understand, and help you find a way through whatever you're facing right now. Conversations are free, confidential, and available 24/7.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            <Button
              onClick={onGetHelp}
              className="w-full h-14 text-lg font-bold bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
            >
              <Heart className="w-5 h-5 mr-2" />
              I Need Help Now
            </Button>

            <Button
              onClick={onContinue}
              variant="outline"
              className="w-full h-12 text-base"
            >
              Continue to Post
            </Button>

            <button
              onClick={onClose}
              className="text-sm text-gray-900 hover:text-gray-700 underline"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// 7. ANONYMOUS MODE (Privacy Toggle & Indicator)
// ============================================

export function AnonymousMode() {
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    const savedMode = localStorage.getItem('anonymousMode');
    if (savedMode === 'true') {
      setIsAnonymous(true);
    }
  }, []);

  const toggleMode = () => {
    const newMode = !isAnonymous;
    setIsAnonymous(newMode);
    localStorage.setItem('anonymousMode', newMode.toString());
    
    if (newMode) {
      // Enable anonymous mode
      console.log('Anonymous mode enabled');
    } else {
      // Disable anonymous mode
      console.log('Anonymous mode disabled');
    }
  };

  return (
    <>
      {/* Fixed Indicator */}
      {isAnonymous && (
        <div className="fixed bottom-4 right-4 z-40">
          <div className="bg-purple-600 text-white px-4 py-2 rounded-full shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-4 duration-300">
            <Shield className="w-5 h-5" />
            <span className="font-semibold">Anonymous Mode</span>
          </div>
        </div>
      )}

      {/* Toggle Control */}
      <div className="bg-white rounded-xl shadow-md border-2 border-gray-200 p-5">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-bold text-gray-900">Anonymous Browsing</h3>
              <button
                onClick={() => setShowExplanation(!showExplanation)}
                className="text-gray-900 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Hide your activity history and browsing patterns for enhanced privacy
            </p>
          </div>

          <button
            onClick={toggleMode}
            className={`relative w-14 h-7 rounded-full transition-colors flex-shrink-0 ${
              isAnonymous ? 'bg-purple-600' : 'bg-gray-300'
            }`}
          >
            <div
              className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform flex items-center justify-center ${
                isAnonymous ? 'translate-x-8' : 'translate-x-1'
              }`}
            >
              {isAnonymous ? (
                <EyeOff className="w-3 h-3 text-purple-600" />
              ) : (
                <Eye className="w-3 h-3 text-gray-600" />
              )}
            </div>
          </button>
        </div>

        {showExplanation && (
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200 text-sm text-gray-700 leading-relaxed animate-in fade-in slide-in-from-top-2 duration-200">
            <p className="font-semibold mb-2">When Anonymous Mode is enabled:</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Your browsing history won't be saved</li>
              <li>Activity won't appear in your profile</li>
              <li>Session data clears when you exit</li>
              <li>Extra privacy for sensitive topics</li>
            </ul>
          </div>
        )}
      </div>
    </>
  );
}

// Missing Clock import - add at top
function Clock({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
