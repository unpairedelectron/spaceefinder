'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Monitor, 
  MonitorOff,
  Phone,
  MessageCircle,
  Users,
  Settings,
  AlertCircle,
  Loader2
} from 'lucide-react';
import SessionControls from './SessionControls';

interface VideoRoomProps {
  sessionId: string;
  roomUrl: string;
  isProvider?: boolean;
  participantName: string;
  onLeave: () => void;
}

interface Participant {
  user_id: string;
  user_name: string;
  local: boolean;
  audio: boolean;
  video: boolean;
  screen?: boolean;
}

interface ChatMessage {
  id: string;
  sender_id: string;
  sender_name: string;
  message: string;
  timestamp: Date;
}

export default function VideoRoom({ 
  sessionId, 
  roomUrl, 
  isProvider = false,
  participantName,
  onLeave 
}: VideoRoomProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [callStartTime, setCallStartTime] = useState<Date | null>(null);
  const [duration, setDuration] = useState('00:00');
  
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    initializeCall();
    return () => {
      // Cleanup on unmount
      endCall();
    };
  }, []);

  useEffect(() => {
    // Update duration every second
    if (callStartTime) {
      const interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - callStartTime.getTime()) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        setDuration(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [callStartTime]);

  const initializeCall = async () => {
    try {
      setLoading(true);
      
      // Join the session via API
      const response = await fetch(`/api/telehealth/session/${sessionId}/join`, {
        method: 'POST',
      });
      
      if (!response.ok) throw new Error('Failed to join session');
      
      const data = await response.json();
      
      // Track session start
      await fetch('/api/analytics/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'telehealth_session_started',
          metadata: { session_id: sessionId },
        }),
      });
      
      setCallStartTime(new Date());
      setLoading(false);
      
      // Add local participant
      setParticipants([{
        user_id: 'local',
        user_name: participantName,
        local: true,
        audio: true,
        video: true,
      }]);
      
    } catch (error) {
      console.error('Error initializing call:', error);
      setError('Failed to join video session. Please try again.');
      setLoading(false);
    }
  };

  const endCall = async () => {
    try {
      // Track session end
      await fetch('/api/analytics/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'telehealth_session_completed',
          metadata: { 
            session_id: sessionId,
            duration_seconds: callStartTime ? Math.floor((Date.now() - callStartTime.getTime()) / 1000) : 0,
          },
        }),
      });
      
      // End session via API
      await fetch(`/api/telehealth/session/${sessionId}/end`, {
        method: 'POST',
      });
      
    } catch (error) {
      console.error('Error ending call:', error);
    }
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      sender_id: 'local',
      sender_name: participantName,
      message: chatInput,
      timestamp: new Date(),
    };
    
    setChatMessages(prev => [...prev, newMessage]);
    setChatInput('');
    
    // TODO: Send message via Daily.co API
  };

  const handleLeave = async () => {
    if (confirm('Are you sure you want to leave the session?')) {
      await endCall();
      onLeave();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-white mx-auto mb-4" />
          <p className="text-white text-lg">Joining session...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Connection Error</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={onLeave}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Return to Dashboard
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-gray-800">
        <div className="flex items-center gap-4">
          <Badge className="bg-red-500 text-white px-3 py-1 animate-pulse">
            🔴 Live
          </Badge>
          <span className="text-white font-medium">{duration}</span>
          {isProvider && (
            <Badge className="bg-blue-500 text-white">Provider</Badge>
          )}
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowChat(!showChat)}
            className="relative p-2 text-white hover:bg-gray-700 rounded-md transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            {chatMessages.length > 0 && !showChat && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center">
                {chatMessages.length}
              </span>
            )}
          </button>
          
          <div className="flex items-center gap-2 text-white">
            <Users className="w-5 h-5" />
            <span>{participants.length}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video Area */}
        <div className="flex-1 relative">
          {/* Daily.co iframe */}
          <iframe
            ref={iframeRef}
            src={roomUrl}
            allow="camera; microphone; fullscreen; display-capture; autoplay"
            className="w-full h-full"
            style={{ border: 'none' }}
          />
          
          {/* Participants Overlay */}
          <div className="absolute top-4 right-4 space-y-2">
            {participants.map(participant => (
              <Card key={participant.user_id} className="bg-gray-800/90 border-gray-700">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                      {participant.user_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">
                        {participant.user_name}
                        {participant.local && ' (You)'}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {participant.audio ? (
                          <Mic className="w-3 h-3 text-green-400" />
                        ) : (
                          <MicOff className="w-3 h-3 text-red-400" />
                        )}
                        {participant.video ? (
                          <Video className="w-3 h-3 text-green-400" />
                        ) : (
                          <VideoOff className="w-3 h-3 text-red-400" />
                        )}
                        {participant.screen && (
                          <Monitor className="w-3 h-3 text-blue-400" />
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Chat Panel */}
        {showChat && (
          <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
            <div className="p-4 border-b border-gray-700">
              <h3 className="text-white font-semibold">Chat</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.length === 0 ? (
                <p className="text-gray-900 text-sm text-center py-8">
                  No messages yet. Start the conversation!
                </p>
              ) : (
                chatMessages.map(message => (
                  <div key={message.id} className="space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-blue-400 text-sm font-medium">
                        {message.sender_name}
                      </span>
                      <span className="text-gray-900 text-xs">
                        {message.timestamp.toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    </div>
                    <p className="text-white text-sm">{message.message}</p>
                  </div>
                ))
              )}
            </div>
            
            <div className="p-4 border-t border-gray-700">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 px-3 py-2 bg-gray-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!chatInput.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <SessionControls
        sessionId={sessionId}
        isProvider={isProvider}
        onLeave={handleLeave}
      />

      {/* HIPAA Notice */}
      <div className="px-6 py-2 bg-gray-800 border-t border-gray-700">
        <p className="text-xs text-gray-900 text-center">
          🔒 This session is encrypted and HIPAA compliant. All data is secured and protected.
        </p>
      </div>
    </div>
  );
}
