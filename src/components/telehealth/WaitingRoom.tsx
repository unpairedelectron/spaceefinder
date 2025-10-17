'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Video,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Mic,
  Camera,
  Volume2,
  Loader2,
  Monitor
} from 'lucide-react';

interface WaitingRoomProps {
  sessionId: string;
  scheduledTime: Date;
  providerName: string;
  sessionType: string;
  duration: number;
  onJoin: (roomUrl: string) => void;
  onCancel: () => void;
}

interface TechCheckStatus {
  camera: 'checking' | 'available' | 'unavailable';
  microphone: 'checking' | 'available' | 'unavailable';
  speakers: 'checking' | 'available' | 'unavailable';
}

export default function WaitingRoom({
  sessionId,
  scheduledTime,
  providerName,
  sessionType,
  duration,
  onJoin,
  onCancel
}: WaitingRoomProps) {
  const [timeUntilSession, setTimeUntilSession] = useState<string>('');
  const [canJoin, setCanJoin] = useState(false);
  const [techCheck, setTechCheck] = useState<TechCheckStatus>({
    camera: 'checking',
    microphone: 'checking',
    speakers: 'checking',
  });
  const [hasConsented, setHasConsented] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    // Update countdown timer
    const interval = setInterval(() => {
      const now = new Date();
      const diff = scheduledTime.getTime() - now.getTime();
      
      if (diff <= 0) {
        setTimeUntilSession('Session time reached');
        setCanJoin(true);
      } else if (diff <= 5 * 60 * 1000) {
        // Can join 5 minutes early
        setCanJoin(true);
        const minutes = Math.floor(diff / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        setTimeUntilSession(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      } else {
        const hours = Math.floor(diff / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        setTimeUntilSession(`${hours}h ${minutes}m`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [scheduledTime]);

  useEffect(() => {
    // Perform tech checks
    performTechCheck();
  }, []);

  const performTechCheck = async () => {
    try {
      // Check camera
      setTechCheck(prev => ({ ...prev, camera: 'checking' }));
      const cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
      cameraStream.getTracks().forEach(track => track.stop());
      setTechCheck(prev => ({ ...prev, camera: 'available' }));
    } catch (error) {
      setTechCheck(prev => ({ ...prev, camera: 'unavailable' }));
    }

    try {
      // Check microphone
      setTechCheck(prev => ({ ...prev, microphone: 'checking' }));
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStream.getTracks().forEach(track => track.stop());
      setTechCheck(prev => ({ ...prev, microphone: 'available' }));
    } catch (error) {
      setTechCheck(prev => ({ ...prev, microphone: 'unavailable' }));
    }

    // Check speakers (assume available if no errors)
    setTechCheck(prev => ({ ...prev, speakers: 'available' }));
  };

  const handleJoinSession = async () => {
    if (!hasConsented) {
      alert('Please review and accept the session consent before joining.');
      return;
    }

    try {
      setIsJoining(true);
      
      // Get room URL from API
      const response = await fetch(`/api/telehealth/session/${sessionId}`);
      if (!response.ok) throw new Error('Failed to get session details');
      
      const data = await response.json();
      
      if (!data.session?.room_url) {
        throw new Error('Room URL not available');
      }
      
      onJoin(data.session.room_url);
      
    } catch (error) {
      console.error('Error joining session:', error);
      alert('Failed to join session. Please try again or contact support.');
      setIsJoining(false);
    }
  };

  const getTechStatusIcon = (status: string) => {
    switch (status) {
      case 'checking':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'available':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'unavailable':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getTechStatusText = (status: string) => {
    switch (status) {
      case 'checking':
        return 'Checking...';
      case 'available':
        return 'Ready';
      case 'unavailable':
        return 'Not available';
      default:
        return 'Unknown';
    }
  };

  const allTechReady = 
    techCheck.camera === 'available' && 
    techCheck.microphone === 'available' && 
    techCheck.speakers === 'available';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full">
        <CardContent className="pt-8 pb-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Video className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Telehealth Waiting Room</h1>
            <p className="text-gray-600">Please wait for your session to begin</p>
          </div>

          {/* Session Details */}
          <Card className="mb-6 border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Provider</span>
                  <span className="font-medium text-gray-900">{providerName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Session Type</span>
                  <Badge variant="outline">{sessionType}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Duration</span>
                  <span className="font-medium text-gray-900">{duration} minutes</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Scheduled Time</span>
                  <span className="font-medium text-gray-900">
                    {scheduledTime.toLocaleString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Countdown */}
          <Card className={`mb-6 ${canJoin ? 'border-l-4 border-l-green-500' : ''}`}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <Clock className={`w-8 h-8 ${canJoin ? 'text-green-500' : 'text-blue-500'}`} />
                <div className="flex-1">
                  <p className="text-sm text-gray-600">
                    {canJoin ? 'Ready to join' : 'Time until session'}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">{timeUntilSession}</p>
                </div>
                {canJoin && (
                  <Badge className="bg-green-100 text-green-800 border-green-300">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Ready
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Tech Check */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <h3 className="font-semibold text-gray-900 mb-4">System Check</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Camera className="w-5 h-5 text-gray-900" />
                    <span className="text-sm text-gray-700">Camera</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getTechStatusIcon(techCheck.camera)}
                    <span className="text-sm font-medium">
                      {getTechStatusText(techCheck.camera)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Mic className="w-5 h-5 text-gray-900" />
                    <span className="text-sm text-gray-700">Microphone</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getTechStatusIcon(techCheck.microphone)}
                    <span className="text-sm font-medium">
                      {getTechStatusText(techCheck.microphone)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Volume2 className="w-5 h-5 text-gray-900" />
                    <span className="text-sm text-gray-700">Speakers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getTechStatusIcon(techCheck.speakers)}
                    <span className="text-sm font-medium">
                      {getTechStatusText(techCheck.speakers)}
                    </span>
                  </div>
                </div>
              </div>

              {!allTechReady && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm text-yellow-800 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Please check your camera and microphone permissions in browser settings
                  </p>
                </div>
              )}

              <button
                onClick={performTechCheck}
                className="mt-4 w-full px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-md hover:bg-gray-200 transition-colors"
              >
                Re-test Devices
              </button>
            </CardContent>
          </Card>

          {/* Consent */}
          <Card className="mb-6 border-l-4 border-l-purple-500">
            <CardContent className="pt-6">
              <h3 className="font-semibold text-gray-900 mb-3">Session Consent</h3>
              <div className="space-y-3 text-sm text-gray-600">
                <p>By joining this session, you acknowledge and agree to:</p>
                <ul className="list-disc list-inside space-y-2 ml-2">
                  <li>This is a secure, HIPAA-compliant telehealth session</li>
                  <li>Session may be recorded with mutual consent</li>
                  <li>All medical information shared is confidential</li>
                  <li>You are in a private, secure location</li>
                  <li>Emergency services (911) should be contacted for emergencies</li>
                </ul>
              </div>

              <label className="flex items-center gap-3 mt-4 p-3 bg-gray-50 rounded-md cursor-pointer hover:bg-gray-100 transition-colors">
                <input
                  type="checkbox"
                  checked={hasConsented}
                  onChange={(e) => setHasConsented(e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-900">
                  I have read and agree to the session terms
                </span>
              </label>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-md hover:bg-gray-200 transition-colors"
            >
              Cancel Session
            </button>
            <button
              onClick={handleJoinSession}
              disabled={!canJoin || !hasConsented || !allTechReady || isJoining}
              className="flex-1 px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isJoining ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Joining...
                </>
              ) : (
                <>
                  <Video className="w-5 h-5" />
                  Join Session
                </>
              )}
            </button>
          </div>

          {/* Help Text */}
          <p className="text-xs text-center text-gray-900 mt-4">
            You can join up to 5 minutes before your scheduled time. Having issues?{' '}
            <a href="/support" className="text-blue-600 hover:underline">
              Contact Support
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
