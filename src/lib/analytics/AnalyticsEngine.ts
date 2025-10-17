/**
 * AnalyticsEngine
 * 
 * Comprehensive analytics and monitoring system with:
 * - Event tracking (searches, bookings, sessions)
 * - Performance metrics
 * - User behavior analytics
 * - Error tracking integration
 * - Real-time dashboard data
 * - Privacy-focused approach
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '@/types/supabase';

export type EventType =
  | 'search_performed'
  | 'provider_viewed'
  | 'booking_created'
  | 'booking_cancelled'
  | 'crisis_detected'
  | 'crisis_resource_accessed'
  | 'recommendation_clicked'
  | 'community_post_created'
  | 'support_group_joined'
  | 'telehealth_session_started'
  | 'telehealth_session_completed'
  | 'page_view'
  | 'user_signup'
  | 'user_login';

export interface AnalyticsEvent {
  eventType: EventType;
  userId?: string;
  sessionId?: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface MetricsSummary {
  totalUsers: number;
  activeUsers: number;
  totalSearches: number;
  totalBookings: number;
  totalSessions: number;
  crisisEventsDetected: number;
  communityPosts: number;
  supportGroupMembers: number;
  averageResponseTime: number;
  errorRate: number;
}

export interface UserBehaviorMetrics {
  searchToBookingConversion: number;
  averageSearchesPerUser: number;
  mostSearchedSpecialties: Array<{ specialty: string; count: number }>;
  peakUsageHours: Array<{ hour: number; count: number }>;
  popularFilters: Array<{ filter: string; count: number }>;
}

export interface PerformanceMetrics {
  averagePageLoadTime: number;
  apiResponseTimes: Array<{ endpoint: string; avgTime: number }>;
  databaseQueryTimes: Array<{ query: string; avgTime: number }>;
  errorRates: Array<{ endpoint: string; errorRate: number }>;
}

export class AnalyticsEngine {
  private plausibleApiKey?: string;
  private plausibleDomain?: string;

  constructor(private supabase: SupabaseClient<Database>) {
    this.plausibleApiKey = process.env.PLAUSIBLE_API_KEY;
    this.plausibleDomain = process.env.NEXT_PUBLIC_SITE_DOMAIN;
  }

  /**
   * Track an analytics event
   */
  async trackEvent(event: AnalyticsEvent): Promise<void> {
    try {
      // Store in database
      await this.supabase.from('analytics_events').insert({
        event_type: event.eventType,
        user_id: event.userId,
        session_id: event.sessionId,
        metadata: event.metadata || {},
        created_at: event.timestamp.toISOString(),
      });

      // Also send to Plausible if configured
      if (this.plausibleApiKey && this.plausibleDomain) {
        await this.sendToPlausible(event);
      }
    } catch (error) {
      console.error('Error tracking event:', error);
      // Don't throw - analytics should never break the app
    }
  }

  /**
   * Get comprehensive metrics summary
   */
  async getMetricsSummary(
    startDate: Date,
    endDate: Date
  ): Promise<MetricsSummary> {
    try {
      const [
        users,
        searches,
        bookings,
        sessions,
        crisisEvents,
        posts,
        groupMembers,
      ] = await Promise.all([
        this.getTotalUsers(startDate, endDate),
        this.getTotalSearches(startDate, endDate),
        this.getTotalBookings(startDate, endDate),
        this.getTotalTelehealthSessions(startDate, endDate),
        this.getCrisisEventsCount(startDate, endDate),
        this.getCommunityPostsCount(startDate, endDate),
        this.getSupportGroupMembersCount(),
      ]);

      const performanceMetrics = await this.getPerformanceMetrics(
        startDate,
        endDate
      );

      return {
        totalUsers: users.total,
        activeUsers: users.active,
        totalSearches: searches,
        totalBookings: bookings,
        totalSessions: sessions,
        crisisEventsDetected: crisisEvents,
        communityPosts: posts,
        supportGroupMembers: groupMembers,
        averageResponseTime: performanceMetrics.averagePageLoadTime,
        errorRate: this.calculateErrorRate(performanceMetrics.errorRates),
      };
    } catch (error) {
      console.error('Error getting metrics summary:', error);
      throw error;
    }
  }

  /**
   * Get user behavior metrics
   */
  async getUserBehaviorMetrics(
    startDate: Date,
    endDate: Date
  ): Promise<UserBehaviorMetrics> {
    try {
      const [
        conversion,
        avgSearches,
        specialties,
        peakHours,
        filters,
      ] = await Promise.all([
        this.getSearchToBookingConversion(startDate, endDate),
        this.getAverageSearchesPerUser(startDate, endDate),
        this.getMostSearchedSpecialties(startDate, endDate),
        this.getPeakUsageHours(startDate, endDate),
        this.getPopularFilters(startDate, endDate),
      ]);

      return {
        searchToBookingConversion: conversion,
        averageSearchesPerUser: avgSearches,
        mostSearchedSpecialties: specialties,
        peakUsageHours: peakHours,
        popularFilters: filters,
      };
    } catch (error) {
      console.error('Error getting user behavior metrics:', error);
      throw error;
    }
  }

  /**
   * Get performance metrics
   */
  async getPerformanceMetrics(
    startDate: Date,
    endDate: Date
  ): Promise<PerformanceMetrics> {
    try {
      const { data: performanceData } = await this.supabase
        .from('performance_logs')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (!performanceData || performanceData.length === 0) {
        return {
          averagePageLoadTime: 0,
          apiResponseTimes: [],
          databaseQueryTimes: [],
          errorRates: [],
        };
      }

      // Aggregate performance data
      const pageLoads = performanceData.filter(
        (d) => d.metric_type === 'page_load'
      );
      const apiCalls = performanceData.filter(
        (d) => d.metric_type === 'api_call'
      );
      const dbQueries = performanceData.filter(
        (d) => d.metric_type === 'db_query'
      );
      const errors = performanceData.filter((d) => d.metric_type === 'error');

      return {
        averagePageLoadTime: this.calculateAverage(
          pageLoads.map((p) => p.duration_ms)
        ),
        apiResponseTimes: this.aggregateByEndpoint(apiCalls),
        databaseQueryTimes: this.aggregateByQuery(dbQueries),
        errorRates: this.calculateErrorRatesByEndpoint(errors, apiCalls),
      };
    } catch (error) {
      console.error('Error getting performance metrics:', error);
      return {
        averagePageLoadTime: 0,
        apiResponseTimes: [],
        databaseQueryTimes: [],
        errorRates: [],
      };
    }
  }

  /**
   * Log performance metric
   */
  async logPerformance(params: {
    metricType: 'page_load' | 'api_call' | 'db_query' | 'error';
    endpoint?: string;
    duration?: number;
    errorMessage?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    try {
      await this.supabase.from('performance_logs').insert({
        metric_type: params.metricType,
        endpoint: params.endpoint,
        duration_ms: params.duration,
        error_message: params.errorMessage,
        metadata: params.metadata || {},
      });
    } catch (error) {
      console.error('Error logging performance:', error);
    }
  }

  /**
   * Get real-time dashboard data
   */
  async getDashboardData(): Promise<{
    todayMetrics: MetricsSummary;
    weekMetrics: MetricsSummary;
    monthMetrics: MetricsSummary;
    recentEvents: AnalyticsEvent[];
    systemHealth: {
      status: 'healthy' | 'degraded' | 'down';
      services: Array<{ name: string; status: string; responseTime: number }>;
    };
  }> {
    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [todayMetrics, weekMetrics, monthMetrics, recentEvents, health] =
      await Promise.all([
        this.getMetricsSummary(todayStart, now),
        this.getMetricsSummary(weekStart, now),
        this.getMetricsSummary(monthStart, now),
        this.getRecentEvents(20),
        this.checkSystemHealth(),
      ]);

    return {
      todayMetrics,
      weekMetrics,
      monthMetrics,
      recentEvents,
      systemHealth: health,
    };
  }

  /**
   * Check system health
   */
  async checkSystemHealth(): Promise<{
    status: 'healthy' | 'degraded' | 'down';
    services: Array<{ name: string; status: string; responseTime: number }>;
  }> {
    const services = [
      { name: 'Database', check: () => this.checkDatabase() },
      { name: 'Search', check: () => this.checkSearch() },
      { name: 'Booking', check: () => this.checkBooking() },
      { name: 'Telehealth', check: () => this.checkTelehealth() },
    ];

    const results = await Promise.all(
      services.map(async (service) => {
        const start = Date.now();
        try {
          const isHealthy = await service.check();
          const responseTime = Date.now() - start;
          return {
            name: service.name,
            status: isHealthy ? 'healthy' : 'degraded',
            responseTime,
          };
        } catch (error) {
          return {
            name: service.name,
            status: 'down',
            responseTime: Date.now() - start,
          };
        }
      })
    );

    const downServices = results.filter((r) => r.status === 'down').length;
    const degradedServices = results.filter((r) => r.status === 'degraded')
      .length;

    let overallStatus: 'healthy' | 'degraded' | 'down' = 'healthy';
    if (downServices > 0) {
      overallStatus = 'down';
    } else if (degradedServices > 0) {
      overallStatus = 'degraded';
    }

    return {
      status: overallStatus,
      services: results,
    };
  }

  // ==========================================
  // PRIVATE HELPER METHODS
  // ==========================================

  private async getTotalUsers(
    startDate: Date,
    endDate: Date
  ): Promise<{ total: number; active: number }> {
    const { count: total } = await this.supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true });

    const { count: active } = await this.supabase
      .from('analytics_events')
      .select('user_id', { count: 'exact', head: true })
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString())
      .not('user_id', 'is', null);

    return { total: total || 0, active: active || 0 };
  }

  private async getTotalSearches(
    startDate: Date,
    endDate: Date
  ): Promise<number> {
    const { count } = await this.supabase
      .from('search_analytics')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    return count || 0;
  }

  private async getTotalBookings(
    startDate: Date,
    endDate: Date
  ): Promise<number> {
    const { count } = await this.supabase
      .from('appointments')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    return count || 0;
  }

  private async getTotalTelehealthSessions(
    startDate: Date,
    endDate: Date
  ): Promise<number> {
    const { count } = await this.supabase
      .from('telehealth_sessions')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    return count || 0;
  }

  private async getCrisisEventsCount(
    startDate: Date,
    endDate: Date
  ): Promise<number> {
    const { count } = await this.supabase
      .from('crisis_events')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    return count || 0;
  }

  private async getCommunityPostsCount(
    startDate: Date,
    endDate: Date
  ): Promise<number> {
    const { count } = await this.supabase
      .from('forum_posts')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    return count || 0;
  }

  private async getSupportGroupMembersCount(): Promise<number> {
    const { count } = await this.supabase
      .from('group_members')
      .select('*', { count: 'exact', head: true });

    return count || 0;
  }

  private async getSearchToBookingConversion(
    startDate: Date,
    endDate: Date
  ): Promise<number> {
    const searches = await this.getTotalSearches(startDate, endDate);
    const bookings = await this.getTotalBookings(startDate, endDate);

    if (searches === 0) return 0;
    return (bookings / searches) * 100;
  }

  private async getAverageSearchesPerUser(
    startDate: Date,
    endDate: Date
  ): Promise<number> {
    const { data } = await this.supabase
      .from('search_analytics')
      .select('user_id')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    if (!data || data.length === 0) return 0;

    const uniqueUsers = new Set(data.map((d) => d.user_id).filter(Boolean));
    return data.length / uniqueUsers.size;
  }

  private async getMostSearchedSpecialties(
    startDate: Date,
    endDate: Date
  ): Promise<Array<{ specialty: string; count: number }>> {
    const { data } = await this.supabase
      .from('search_analytics')
      .select('filters')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    if (!data) return [];

    const specialtyCounts: Record<string, number> = {};
    data.forEach((search) => {
      const filters = search.filters as any;
      if (filters?.specialties) {
        filters.specialties.forEach((specialty: string) => {
          specialtyCounts[specialty] = (specialtyCounts[specialty] || 0) + 1;
        });
      }
    });

    return Object.entries(specialtyCounts)
      .map(([specialty, count]) => ({ specialty, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  private async getPeakUsageHours(
    startDate: Date,
    endDate: Date
  ): Promise<Array<{ hour: number; count: number }>> {
    const { data } = await this.supabase
      .from('analytics_events')
      .select('created_at')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    if (!data) return [];

    const hourCounts: Record<number, number> = {};
    data.forEach((event) => {
      const hour = new Date(event.created_at).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    return Object.entries(hourCounts)
      .map(([hour, count]) => ({ hour: parseInt(hour), count }))
      .sort((a, b) => a.hour - b.hour);
  }

  private async getPopularFilters(
    startDate: Date,
    endDate: Date
  ): Promise<Array<{ filter: string; count: number }>> {
    const { data } = await this.supabase
      .from('search_analytics')
      .select('filters')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    if (!data) return [];

    const filterCounts: Record<string, number> = {};
    data.forEach((search) => {
      const filters = search.filters as any;
      if (filters) {
        Object.keys(filters).forEach((filterKey) => {
          if (filters[filterKey]) {
            filterCounts[filterKey] = (filterCounts[filterKey] || 0) + 1;
          }
        });
      }
    });

    return Object.entries(filterCounts)
      .map(([filter, count]) => ({ filter, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  private async getRecentEvents(limit: number): Promise<AnalyticsEvent[]> {
    const { data } = await this.supabase
      .from('analytics_events')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (!data) return [];

    return data.map((event) => ({
      eventType: event.event_type as EventType,
      userId: event.user_id || undefined,
      sessionId: event.session_id || undefined,
      metadata: event.metadata as Record<string, any>,
      timestamp: new Date(event.created_at),
    }));
  }

  private calculateAverage(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return numbers.reduce((a, b) => a + b, 0) / numbers.length;
  }

  private aggregateByEndpoint(
    data: any[]
  ): Array<{ endpoint: string; avgTime: number }> {
    const grouped: Record<string, number[]> = {};
    data.forEach((d) => {
      const endpoint = d.endpoint || 'unknown';
      if (!grouped[endpoint]) grouped[endpoint] = [];
      grouped[endpoint].push(d.duration_ms);
    });

    return Object.entries(grouped).map(([endpoint, times]) => ({
      endpoint,
      avgTime: this.calculateAverage(times),
    }));
  }

  private aggregateByQuery(
    data: any[]
  ): Array<{ query: string; avgTime: number }> {
    const grouped: Record<string, number[]> = {};
    data.forEach((d) => {
      const query = d.metadata?.query || 'unknown';
      if (!grouped[query]) grouped[query] = [];
      grouped[query].push(d.duration_ms);
    });

    return Object.entries(grouped).map(([query, times]) => ({
      query,
      avgTime: this.calculateAverage(times),
    }));
  }

  private calculateErrorRatesByEndpoint(
    errors: any[],
    allCalls: any[]
  ): Array<{ endpoint: string; errorRate: number }> {
    const errorCounts: Record<string, number> = {};
    const totalCounts: Record<string, number> = {};

    errors.forEach((e) => {
      const endpoint = e.endpoint || 'unknown';
      errorCounts[endpoint] = (errorCounts[endpoint] || 0) + 1;
    });

    allCalls.forEach((c) => {
      const endpoint = c.endpoint || 'unknown';
      totalCounts[endpoint] = (totalCounts[endpoint] || 0) + 1;
    });

    return Object.keys(totalCounts).map((endpoint) => ({
      endpoint,
      errorRate:
        totalCounts[endpoint] > 0
          ? ((errorCounts[endpoint] || 0) / totalCounts[endpoint]) * 100
          : 0,
    }));
  }

  private calculateErrorRate(
    errorRates: Array<{ endpoint: string; errorRate: number }>
  ): number {
    if (errorRates.length === 0) return 0;
    return (
      errorRates.reduce((sum, r) => sum + r.errorRate, 0) / errorRates.length
    );
  }

  private async checkDatabase(): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('user_profiles')
        .select('id', { head: true, count: 'exact' })
        .limit(1);
      return !error;
    } catch {
      return false;
    }
  }

  private async checkSearch(): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('mental_health_providers')
        .select('id', { head: true })
        .limit(1);
      return !error;
    } catch {
      return false;
    }
  }

  private async checkBooking(): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('appointments')
        .select('id', { head: true })
        .limit(1);
      return !error;
    } catch {
      return false;
    }
  }

  private async checkTelehealth(): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('telehealth_sessions')
        .select('id', { head: true })
        .limit(1);
      return !error;
    } catch {
      return false;
    }
  }

  private async sendToPlausible(event: AnalyticsEvent): Promise<void> {
    try {
      if (!this.plausibleDomain) return;

      await fetch('https://plausible.io/api/event', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'SafeSpaceFinder/1.0',
        },
        body: JSON.stringify({
          name: event.eventType,
          url: `https://${this.plausibleDomain}`,
          domain: this.plausibleDomain,
          props: event.metadata,
        }),
      });
    } catch (error) {
      console.error('Error sending to Plausible:', error);
    }
  }
}
