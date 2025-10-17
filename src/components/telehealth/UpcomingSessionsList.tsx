'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Video,
  Calendar,
  Clock,
  User,
  ChevronRight,
  AlertCircle,
  X
} from 'lucide-react';
import SessionStatusBadge from './SessionStatusBadge';

interface UpcomingSession {
  id: string;
  provider_id: string;
  provider_name: string;
  provider_specialty?: string;
  provider_avatar?: string;
  scheduled_time: string;
  duration_minutes: number;
  session_type: string;
  status: 'scheduled' | 'in_progress';
  room_url?: string;
}

interface UpcomingSessionsListProps {
  limit?: number;
  showCancelButton?: boolean;
}

export default function UpcomingSessionsList({ 
  limit = 5,
  showCancelButton = false 
}: UpcomingSessionsListProps) {
  const [sessions, setSessions] = useState<UpcomingSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    fetchUpcomingSessions();
    
    // Refresh every minute to update countdowns
    const interval = setInterval(fetchUpcomingSessions, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchUpcomingSessions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/telehealth/session?status=scheduled&limit=' + limit);
      if (!response.ok) throw new Error('Failed to fetch sessions');
      
      const data = await response.json();
      
      // Filter upcoming sessions (scheduled time in future or in progress)
      const now = new Date();
      const upcoming = (data.sessions || []).filter((s: UpcomingSession) => {
        const sessionTime = new Date(s.scheduled_time);
        return sessionTime >= now || s.status === 'in_progress';
      });
      
      setSessions(upcoming);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeUntilSession = (scheduledTime: string): { text: string; color: string; canJoin: boolean } => {
    const now = new Date();
    const sessionTime = new Date(scheduledTime);
    const diff = sessionTime.getTime() - now.getTime();
    
    if (diff <= 0) {
      return { text: 'Now', color: 'text-green-600', canJoin: true };
    }
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    // Can join 5 minutes early
    const canJoin = diff <= 5 * 60 * 1000;
    
    let text = '';
    let color = 'text-gray-600';
    
    if (days > 0) {
      text = `${days}d ${hours % 24}h`;
    } else if (hours > 0) {
      text = `${hours}h ${minutes % 60}m`;
      color = hours < 2 ? 'text-yellow-600' : 'text-gray-600';
    } else {
      text = `${minutes}m`;
      color = minutes < 30 ? 'text-green-600' : 'text-yellow-600';
    }
    
    return { text, color, canJoin };
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    }
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const handleCancelSession = async (sessionId: string) => {
    if (!confirm('Are you sure you want to cancel this session?')) return;
    
    try {
      setCancellingId(sessionId);
      
      const response = await fetch(`/api/telehealth/session/${sessionId}/cancel`, {
        method: 'POST',
      });
      
      if (!response.ok) throw new Error('Failed to cancel session');
      
      // Refresh sessions
      await fetchUpcomingSessions();
      
    } catch (error) {
      console.error('Error cancelling session:', error);
      alert('Failed to cancel session. Please try again.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Video className="w-8 h-8 animate-pulse text-blue-500" />
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Calendar className="w-12 h-12 text-gray-900 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming sessions</h3>
          <p className="text-gray-600 mb-4">
            You don't have any scheduled telehealth sessions
          </p>
          <Link
            href="/providers"
            className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Find a Provider
            <ChevronRight className="w-4 h-4" />
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {sessions.map(session => {
        const timeInfo = getTimeUntilSession(session.scheduled_time);
        
        return (
          <Card 
            key={session.id} 
            className={`hover:shadow-md transition-shadow ${
              timeInfo.canJoin ? 'border-l-4 border-l-green-500' : ''
            }`}
          >
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                {/* Provider Avatar */}
                <div className="flex-shrink-0">
                  {session.provider_avatar ? (
                    <img
                      src={session.provider_avatar}
                      alt={session.provider_name}
                      className="w-16 h-16 rounded-full"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xl font-semibold">
                      {session.provider_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Session Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {session.provider_name}
                      </h3>
                      {session.provider_specialty && (
                        <p className="text-sm text-gray-600">{session.provider_specialty}</p>
                      )}
                    </div>
                    <SessionStatusBadge status={session.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-900" />
                      <span className="text-gray-700">{formatDate(session.scheduled_time)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-gray-900" />
                      <span className="text-gray-700">{formatTime(session.scheduled_time)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Video className="w-4 h-4 text-gray-900" />
                      <span className="text-gray-700">{session.session_type}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-gray-900" />
                      <span className="text-gray-700">{session.duration_minutes} min</span>
                    </div>
                  </div>

                  {/* Time Until Session */}
                  <div className="mb-3">
                    <span className="text-sm text-gray-600">Starts in: </span>
                    <span className={`text-sm font-semibold ${timeInfo.color}`}>
                      {timeInfo.text}
                    </span>
                    {timeInfo.canJoin && (
                      <Badge className="ml-2 bg-green-100 text-green-800 border-green-300 text-xs">
                        Ready to join
                      </Badge>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {timeInfo.canJoin ? (
                      <Link
                        href={`/telehealth/session/${session.id}/waiting`}
                        className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors flex items-center gap-2"
                      >
                        <Video className="w-4 h-4" />
                        Join Session
                      </Link>
                    ) : (
                      <Link
                        href={`/telehealth/session/${session.id}`}
                        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                      >
                        View Details
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    )}
                    
                    {showCancelButton && (
                      <button
                        onClick={() => handleCancelSession(session.id)}
                        disabled={cancellingId === session.id}
                        className="px-4 py-2 bg-white border border-red-300 text-red-600 text-sm font-medium rounded-md hover:bg-red-50 transition-colors disabled:opacity-50 flex items-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* View All Link */}
      {sessions.length >= limit && (
        <div className="text-center">
          <Link
            href="/telehealth/sessions"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
          >
            View All Sessions
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
