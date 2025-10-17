'use client';

import React, { useState } from 'react';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Monitor, 
  MonitorOff,
  Phone,
  Settings,
  Volume2,
  VolumeX,
  Camera,
  Circle
} from 'lucide-react';

interface SessionControlsProps {
  sessionId: string;
  isProvider?: boolean;
  isRecording?: boolean;
  onLeave: () => void;
  onToggleRecording?: () => void;
}

export default function SessionControls({ 
  sessionId, 
  isProvider = false,
  isRecording = false,
  onLeave,
  onToggleRecording
}: SessionControlsProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    // TODO: Call Daily.co API to toggle audio
  };

  const handleToggleVideo = () => {
    setIsVideoOff(!isVideoOff);
    // TODO: Call Daily.co API to toggle video
  };

  const handleToggleScreenShare = async () => {
    setIsScreenSharing(!isScreenSharing);
    // TODO: Call Daily.co API to toggle screen share
  };

  const handleToggleRecording = async () => {
    if (!isProvider) return;
    
    // Check consent before starting recording
    if (!isRecording) {
      const hasConsent = await checkRecordingConsent();
      if (!hasConsent) {
        alert('Both participants must consent to recording before starting.');
        return;
      }
    }
    
    if (onToggleRecording) {
      onToggleRecording();
    }
  };

  const checkRecordingConsent = async (): Promise<boolean> => {
    try {
      const response = await fetch(`/api/telehealth/session/${sessionId}/consent`);
      if (!response.ok) return false;
      
      const data = await response.json();
      return data.provider_consent && data.client_consent;
    } catch (error) {
      console.error('Error checking consent:', error);
      return false;
    }
  };

  return (
    <div className="relative">
      {/* Main Controls Bar */}
      <div className="flex items-center justify-center gap-3 px-6 py-4 bg-gray-800">
        {/* Microphone */}
        <button
          onClick={handleToggleMute}
          className={`p-4 rounded-full transition-colors ${
            isMuted 
              ? 'bg-red-600 hover:bg-red-700' 
              : 'bg-gray-700 hover:bg-gray-600'
          }`}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? (
            <MicOff className="w-6 h-6 text-white" />
          ) : (
            <Mic className="w-6 h-6 text-white" />
          )}
        </button>

        {/* Video */}
        <button
          onClick={handleToggleVideo}
          className={`p-4 rounded-full transition-colors ${
            isVideoOff 
              ? 'bg-red-600 hover:bg-red-700' 
              : 'bg-gray-700 hover:bg-gray-600'
          }`}
          title={isVideoOff ? 'Turn on camera' : 'Turn off camera'}
        >
          {isVideoOff ? (
            <VideoOff className="w-6 h-6 text-white" />
          ) : (
            <Video className="w-6 h-6 text-white" />
          )}
        </button>

        {/* Screen Share */}
        <button
          onClick={handleToggleScreenShare}
          className={`p-4 rounded-full transition-colors ${
            isScreenSharing 
              ? 'bg-blue-600 hover:bg-blue-700' 
              : 'bg-gray-700 hover:bg-gray-600'
          }`}
          title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
        >
          {isScreenSharing ? (
            <MonitorOff className="w-6 h-6 text-white" />
          ) : (
            <Monitor className="w-6 h-6 text-white" />
          )}
        </button>

        {/* Recording (Provider only) */}
        {isProvider && (
          <button
            onClick={handleToggleRecording}
            className={`p-4 rounded-full transition-colors ${
              isRecording 
                ? 'bg-red-600 hover:bg-red-700 animate-pulse' 
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title={isRecording ? 'Stop recording' : 'Start recording'}
          >
            <Circle 
              className={`w-6 h-6 text-white ${isRecording ? 'fill-current' : ''}`} 
            />
          </button>
        )}

        {/* Settings */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-4 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors"
          title="Settings"
        >
          <Settings className="w-6 h-6 text-white" />
        </button>

        {/* Leave Call */}
        <button
          onClick={onLeave}
          className="p-4 rounded-full bg-red-600 hover:bg-red-700 transition-colors ml-4"
          title="Leave session"
        >
          <Phone className="w-6 h-6 text-white transform rotate-135" />
        </button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-80 bg-gray-800 rounded-lg shadow-xl border border-gray-700 overflow-hidden">
          <div className="p-4 border-b border-gray-700">
            <h3 className="text-white font-semibold">Settings</h3>
          </div>
          
          <div className="p-4 space-y-4">
            {/* Audio Input */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Mic className="w-4 h-4 inline mr-2" />
                Microphone
              </label>
              <select className="w-full px-3 py-2 bg-gray-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Default - Built-in Microphone</option>
                <option>External Microphone</option>
              </select>
            </div>

            {/* Video Input */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Camera className="w-4 h-4 inline mr-2" />
                Camera
              </label>
              <select className="w-full px-3 py-2 bg-gray-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Default - Built-in Camera</option>
                <option>External Camera</option>
              </select>
            </div>

            {/* Audio Output */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Volume2 className="w-4 h-4 inline mr-2" />
                Speakers
              </label>
              <select className="w-full px-3 py-2 bg-gray-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Default - Built-in Speakers</option>
                <option>External Speakers</option>
              </select>
            </div>

            {/* Video Quality */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Video Quality
              </label>
              <select className="w-full px-3 py-2 bg-gray-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Auto</option>
                <option>High (720p)</option>
                <option>Standard (480p)</option>
                <option>Low (360p)</option>
              </select>
            </div>

            {/* Recording Notice (if recording) */}
            {isRecording && (
              <div className="bg-red-900/30 border border-red-700 rounded-md p-3">
                <p className="text-red-300 text-sm flex items-center gap-2">
                  <Circle className="w-3 h-3 fill-current animate-pulse" />
                  This session is being recorded
                </p>
              </div>
            )}

            {/* Test Audio/Video */}
            <div className="pt-2 border-t border-gray-700 space-y-2">
              <button className="w-full px-4 py-2 bg-gray-700 text-white text-sm rounded-md hover:bg-gray-600 transition-colors">
                Test Microphone
              </button>
              <button className="w-full px-4 py-2 bg-gray-700 text-white text-sm rounded-md hover:bg-gray-600 transition-colors">
                Test Speakers
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Indicators */}
      <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 flex gap-2">
        {isMuted && (
          <div className="px-3 py-1 bg-red-600 text-white text-xs rounded-full flex items-center gap-1">
            <MicOff className="w-3 h-3" />
            Muted
          </div>
        )}
        {isVideoOff && (
          <div className="px-3 py-1 bg-red-600 text-white text-xs rounded-full flex items-center gap-1">
            <VideoOff className="w-3 h-3" />
            Camera Off
          </div>
        )}
        {isScreenSharing && (
          <div className="px-3 py-1 bg-blue-600 text-white text-xs rounded-full flex items-center gap-1">
            <Monitor className="w-3 h-3" />
            Sharing Screen
          </div>
        )}
      </div>
    </div>
  );
}
