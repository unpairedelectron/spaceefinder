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
  FileText,
  ChevronRight,
  Filter,
  Search
} from 'lucide-react';

interface TelehealthSession {
  id: string;
  provider_id: string;
  provider_name: string;
  provider_specialty?: string;
  client_id: string;
  scheduled_time: string;
  duration_minutes: number;
  session_type: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  room_url?: string;
  notes?: string;
  created_at: string;
}

const STATUS_COLORS = {
  scheduled: 'bg-blue-100 text-blue-800 border-blue-300',
  in_progress: 'bg-green-100 text-green-800 border-green-300',
  completed: 'bg-gray-100 text-gray-800 border-gray-300',
  cancelled: 'bg-red-100 text-red-800 border-red-300',
};

const STATUS_LABELS = {
  scheduled: 'Scheduled',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default function SessionHistory() {
  const [sessions, setSessions] = useState<TelehealthSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/telehealth/session');
      if (!response.ok) throw new Error('Failed to fetch sessions');
      
      const data = await response.json();
      setSessions(data.sessions || []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeUntilSession = (scheduledTime: string): string => {
    const now = new Date();
    const sessionTime = new Date(scheduledTime);
    const diff = sessionTime.getTime() - now.getTime();
    
    if (diff <= 0) return 'Now';
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    return `${minutes}m`;
  };

  const canJoinSession = (session: TelehealthSession): boolean => {
    if (session.status !== 'scheduled') return false;
    
    const now = new Date();
    const sessionTime = new Date(session.scheduled_time);
    const diff = sessionTime.getTime() - now.getTime();
    
    // Can join 5 minutes early
    return diff <= 5 * 60 * 1000 && diff >= -30 * 60 * 1000; // Up to 30 min late
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Filter sessions
  const now = new Date();
  const filteredSessions = sessions
    .filter(session => {
      const sessionTime = new Date(session.scheduled_time);
      const isPast = sessionTime < now || session.status === 'completed' || session.status === 'cancelled';
      
      if (filter === 'upcoming') return !isPast;
      if (filter === 'past') return isPast;
      return true;
    })
    .filter(session => {
      if (!searchQuery) return true;
      return session.provider_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             session.session_type.toLowerCase().includes(searchQuery.toLowerCase());
    });

  const upcomingSessions = filteredSessions.filter(s => 
    new Date(s.scheduled_time) >= now && s.status === 'scheduled'
  );
  const pastSessions = filteredSessions.filter(s => 
    new Date(s.scheduled_time) < now || s.status === 'completed' || s.status === 'cancelled'
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Video className="w-12 h-12 animate-pulse text-blue-500" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Telehealth Sessions</h1>
        <p className="text-gray-600">View and manage your video sessions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{sessions.length}</p>
              </div>
              <Video className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Upcoming</p>
                <p className="text-2xl font-bold text-green-600">{upcomingSessions.length}</p>
              </div>
              <Calendar className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-600">
                  {sessions.filter(s => s.status === 'completed').length}
                </p>
              </div>
              <FileText className="w-8 h-8 text-gray-900" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-900 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by provider or type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  filter === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('upcoming')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  filter === 'upcoming'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Upcoming
              </button>
              <button
                onClick={() => setFilter('past')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  filter === 'past'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Past
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Sessions */}
      {(filter === 'all' || filter === 'upcoming') && upcomingSessions.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Sessions</h2>
          <div className="space-y-4">
            {upcomingSessions.map(session => (
              <Card key={session.id} className="border-l-4 border-l-green-500 hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold">
                          {session.provider_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{session.provider_name}</h3>
                          {session.provider_specialty && (
                            <p className="text-sm text-gray-600">{session.provider_specialty}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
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

                      {canJoinSession(session) && (
                        <div className="mt-3">
                          <Badge className="bg-green-100 text-green-800 border-green-300">
                            Ready to join • {getTimeUntilSession(session.scheduled_time)}
                          </Badge>
                        </div>
                      )}
                    </div>

                    <div className="ml-4 flex flex-col gap-2">
                      {canJoinSession(session) ? (
                        <Link
                          href={`/telehealth/session/${session.id}/waiting`}
                          className="px-6 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors flex items-center gap-2"
                        >
                          <Video className="w-4 h-4" />
                          Join Now
                        </Link>
                      ) : (
                        <div className="text-center">
                          <p className="text-sm text-gray-600 mb-1">Starts in</p>
                          <p className="text-lg font-bold text-blue-600">
                            {getTimeUntilSession(session.scheduled_time)}
                          </p>
                        </div>
                      )}
                      <Link
                        href={`/telehealth/session/${session.id}`}
                        className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-200 transition-colors text-center"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Past Sessions */}
      {(filter === 'all' || filter === 'past') && pastSessions.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Past Sessions</h2>
          <div className="space-y-4">
            {pastSessions.map(session => (
              <Card key={session.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white font-semibold">
                          {session.provider_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{session.provider_name}</h3>
                          {session.provider_specialty && (
                            <p className="text-sm text-gray-600">{session.provider_specialty}</p>
                          )}
                        </div>
                        <Badge className={STATUS_COLORS[session.status]}>
                          {STATUS_LABELS[session.status]}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-gray-900" />
                          <span className="text-gray-600">{formatDate(session.scheduled_time)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-gray-900" />
                          <span className="text-gray-600">{formatTime(session.scheduled_time)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Video className="w-4 h-4 text-gray-900" />
                          <span className="text-gray-600">{session.session_type}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-gray-900" />
                          <span className="text-gray-600">{session.duration_minutes} min</span>
                        </div>
                      </div>
                    </div>

                    <div className="ml-4">
                      <Link
                        href={`/telehealth/session/${session.id}`}
                        className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-200 transition-colors flex items-center gap-2"
                      >
                        View Details
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredSessions.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Video className="w-12 h-12 text-gray-900 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions found</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery
                ? 'Try adjusting your search or filters'
                : 'You don\'t have any telehealth sessions yet'}
            </p>
            {!searchQuery && (
              <Link
                href="/providers"
                className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Find a Provider
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
