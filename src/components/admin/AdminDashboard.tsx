'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Activity,
  Users,
  Search,
  Calendar,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Clock,
  MessageSquare,
  Video,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';

// Note: Install lucide-react with: npm install lucide-react

interface MetricCard {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}

interface SystemHealth {
  name: string;
  status: 'healthy' | 'degraded' | 'down';
  responseTime: number;
  message?: string;
}

interface AnalyticsEvent {
  id: string;
  event_type: string;
  user_id?: string;
  session_id?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

interface DashboardData {
  today: {
    activeUsers: number;
    searches: number;
    bookings: number;
    sessions: number;
    crisisEvents: number;
    communityPosts: number;
  };
  week: {
    activeUsers: number;
    searches: number;
    bookings: number;
    sessions: number;
    crisisEvents: number;
    communityPosts: number;
  };
  month: {
    activeUsers: number;
    searches: number;
    bookings: number;
    sessions: number;
    crisisEvents: number;
    communityPosts: number;
  };
  recentEvents: AnalyticsEvent[];
  systemHealth: {
    status: 'healthy' | 'degraded' | 'down';
    services: SystemHealth[];
  };
}

interface PerformanceMetrics {
  avgPageLoadTime: number;
  avgApiResponseTime: number;
  avgDbQueryTime: number;
  errorRate: number;
  slowestEndpoints: Array<{
    endpoint: string;
    avgDuration: number;
    count: number;
  }>;
}

interface BehaviorMetrics {
  searchToBookingConversion: number;
  avgSearchesPerUser: number;
  mostSearchedSpecialties: Array<{
    specialty: string;
    count: number;
  }>;
  peakUsageHours: Array<{
    hour: number;
    count: number;
  }>;
  popularFilters: Record<string, number>;
}

export default function AdminDashboard() {
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month'>('week');
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [performanceData, setPerformanceData] = useState<PerformanceMetrics | null>(null);
  const [behaviorData, setBehaviorData] = useState<BehaviorMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
    fetchMetrics();
    
    // Refresh dashboard every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 30000);

    return () => clearInterval(interval);
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/analytics/dashboard');
      if (!response.ok) throw new Error('Failed to fetch dashboard data');
      const data = await response.json();
      setDashboardData(data.dashboard);
    } catch (err) {
      console.error('Error fetching dashboard:', err);
      setError('Failed to load dashboard data');
    }
  };

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/analytics/metrics?timeRange=${timeRange}`);
      if (!response.ok) throw new Error('Failed to fetch metrics');
      const data = await response.json();
      setPerformanceData(data.metrics.performance);
      setBehaviorData(data.metrics.behavior);
      setError(null);
    } catch (err) {
      console.error('Error fetching metrics:', err);
      setError('Failed to load metrics');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600 bg-green-100';
      case 'degraded':
        return 'text-yellow-600 bg-yellow-100';
      case 'down':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-4 h-4" />;
      case 'degraded':
        return <AlertCircle className="w-4 h-4" />;
      case 'down':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const formatEventType = (type: string) => {
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getMetricCards = (): MetricCard[] => {
    if (!dashboardData) return [];

    const data = timeRange === 'day' ? dashboardData.today : timeRange === 'week' ? dashboardData.week : dashboardData.month;
    const previousData = timeRange === 'day' ? dashboardData.week : dashboardData.month;

    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return 0;
      return ((current - previous) / previous) * 100;
    };

    return [
      {
        title: 'Active Users',
        value: data.activeUsers,
        change: calculateChange(data.activeUsers, previousData.activeUsers),
        changeLabel: `vs previous ${timeRange}`,
        icon: <Users className="w-6 h-6" />,
        trend: data.activeUsers > previousData.activeUsers ? 'up' : 'down',
      },
      {
        title: 'Searches',
        value: data.searches,
        change: calculateChange(data.searches, previousData.searches),
        changeLabel: `vs previous ${timeRange}`,
        icon: <Search className="w-6 h-6" />,
        trend: data.searches > previousData.searches ? 'up' : 'down',
      },
      {
        title: 'Bookings',
        value: data.bookings,
        change: calculateChange(data.bookings, previousData.bookings),
        changeLabel: `vs previous ${timeRange}`,
        icon: <Calendar className="w-6 h-6" />,
        trend: data.bookings > previousData.bookings ? 'up' : 'down',
      },
      {
        title: 'Telehealth Sessions',
        value: data.sessions,
        change: calculateChange(data.sessions, previousData.sessions),
        changeLabel: `vs previous ${timeRange}`,
        icon: <Video className="w-6 h-6" />,
        trend: data.sessions > previousData.sessions ? 'up' : 'down',
      },
      {
        title: 'Community Posts',
        value: data.communityPosts,
        change: calculateChange(data.communityPosts, previousData.communityPosts),
        changeLabel: `vs previous ${timeRange}`,
        icon: <MessageSquare className="w-6 h-6" />,
        trend: data.communityPosts > previousData.communityPosts ? 'up' : 'down',
      },
      {
        title: 'Crisis Events',
        value: data.crisisEvents,
        icon: <AlertTriangle className="w-6 h-6" />,
        trend: 'neutral',
      },
    ];
  };

  if (loading && !dashboardData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Activity className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-lg text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error && !dashboardData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-lg text-gray-900 mb-2">Error Loading Dashboard</p>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  const metricCards = getMetricCards();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
          <p className="text-gray-600">Monitor platform performance and user activity</p>
        </div>

        {/* Time Range Selector */}
        <Tabs value={timeRange} onValueChange={(v: string) => setTimeRange(v as 'day' | 'week' | 'month')} className="mb-6">
          <TabsList>
            <TabsTrigger value="day">Today</TabsTrigger>
            <TabsTrigger value="week">This Week</TabsTrigger>
            <TabsTrigger value="month">This Month</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* System Health */}
        {dashboardData?.systemHealth && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                System Health
              </CardTitle>
              <CardDescription>Real-time service status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 mb-4">
                <Badge className={getStatusColor(dashboardData.systemHealth.status)}>
                  {getStatusIcon(dashboardData.systemHealth.status)}
                  <span className="ml-1 capitalize">{dashboardData.systemHealth.status}</span>
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {dashboardData.systemHealth.services.map((service, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">{service.name}</span>
                      <Badge className={`text-xs ${getStatusColor(service.status)}`}>
                        {getStatusIcon(service.status)}
                      </Badge>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Clock className="w-3 h-3 mr-1" />
                      {service.responseTime}ms
                    </div>
                    {service.message && (
                      <p className="text-xs text-red-600 mt-1">{service.message}</p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {metricCards.map((metric, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                {metric.icon}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metric.value.toLocaleString()}</div>
                {metric.change !== undefined && (
                  <div className="flex items-center text-xs text-gray-600 mt-1">
                    {metric.trend === 'up' && <TrendingUp className="w-3 h-3 mr-1 text-green-600" />}
                    {metric.trend === 'down' && <TrendingDown className="w-3 h-3 mr-1 text-red-600" />}
                    <span className={metric.trend === 'up' ? 'text-green-600' : metric.trend === 'down' ? 'text-red-600' : ''}>
                      {metric.change > 0 ? '+' : ''}{metric.change.toFixed(1)}%
                    </span>
                    {metric.changeLabel && <span className="ml-1 text-gray-900">{metric.changeLabel}</span>}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Metrics */}
          {performanceData && (
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>Average response times and error rates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Avg Page Load Time</span>
                    <span className="font-semibold">{performanceData.avgPageLoadTime.toFixed(0)}ms</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Avg API Response Time</span>
                    <span className="font-semibold">{performanceData.avgApiResponseTime.toFixed(0)}ms</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Avg DB Query Time</span>
                    <span className="font-semibold">{performanceData.avgDbQueryTime.toFixed(0)}ms</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Error Rate</span>
                    <span className="font-semibold">{performanceData.errorRate.toFixed(2)}%</span>
                  </div>
                  {performanceData.slowestEndpoints.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm font-medium mb-2">Slowest Endpoints</p>
                      <div className="space-y-2">
                        {performanceData.slowestEndpoints.slice(0, 5).map((endpoint, index) => (
                          <div key={index} className="flex justify-between items-center text-xs">
                            <span className="text-gray-600 truncate max-w-[200px]">{endpoint.endpoint}</span>
                            <span className="font-medium">{endpoint.avgDuration.toFixed(0)}ms</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* User Behavior */}
          {behaviorData && (
            <Card>
              <CardHeader>
                <CardTitle>User Behavior</CardTitle>
                <CardDescription>Conversion rates and usage patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Search → Booking Conversion</span>
                    <span className="font-semibold">{behaviorData.searchToBookingConversion.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Avg Searches Per User</span>
                    <span className="font-semibold">{behaviorData.avgSearchesPerUser.toFixed(1)}</span>
                  </div>
                  {behaviorData.mostSearchedSpecialties.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm font-medium mb-2">Popular Specialties</p>
                      <div className="space-y-2">
                        {behaviorData.mostSearchedSpecialties.slice(0, 5).map((specialty, index) => (
                          <div key={index} className="flex justify-between items-center text-xs">
                            <span className="text-gray-600">{specialty.specialty}</span>
                            <span className="font-medium">{specialty.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Recent Events */}
        {dashboardData?.recentEvents && dashboardData.recentEvents.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest platform events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {dashboardData.recentEvents.slice(0, 10).map((event) => (
                  <div key={event.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-xs">
                        {formatEventType(event.event_type)}
                      </Badge>
                      {event.metadata && (
                        <span className="text-xs text-gray-900">
                          {JSON.stringify(event.metadata).substring(0, 50)}...
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-900">
                      {new Date(event.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
