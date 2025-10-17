'use client'

import React from 'react'
import { Activity, CheckCircle, AlertCircle, XCircle, Clock, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export interface SystemHealth {
  name: string
  status: 'healthy' | 'degraded' | 'down'
  responseTime: number
  message?: string
  lastChecked?: Date | string
}

interface SystemHealthMonitorProps {
  overallStatus: 'healthy' | 'degraded' | 'down'
  services: SystemHealth[]
  onRefresh?: () => void
  loading?: boolean
}

export const SystemHealthMonitor: React.FC<SystemHealthMonitorProps> = ({
  overallStatus,
  services,
  onRefresh,
  loading = false,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-700 border-green-300'
      case 'degraded':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300'
      case 'down':
        return 'bg-red-100 text-red-700 border-red-300'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-4 h-4" />
      case 'degraded':
        return <AlertCircle className="w-4 h-4" />
      case 'down':
        return <XCircle className="w-4 h-4" />
      default:
        return <Activity className="w-4 h-4" />
    }
  }

  const getResponseTimeColor = (responseTime: number) => {
    if (responseTime < 100) return 'text-green-600'
    if (responseTime < 300) return 'text-yellow-600'
    if (responseTime < 1000) return 'text-orange-600'
    return 'text-red-600'
  }

  const getOverallStatusGradient = () => {
    switch (overallStatus) {
      case 'healthy':
        return 'from-green-600 to-emerald-600'
      case 'degraded':
        return 'from-yellow-600 to-orange-600'
      case 'down':
        return 'from-red-600 to-rose-600'
      default:
        return 'from-gray-600 to-gray-800'
    }
  }

  return (
    <Card className="overflow-hidden">
      {/* Header with gradient */}
      <div className={`bg-gradient-to-r ${getOverallStatusGradient()} p-6 text-white`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold">System Health</h3>
              <p className="text-white/80 text-sm">Real-time service status</p>
            </div>
          </div>
          {onRefresh && (
            <Button
              onClick={onRefresh}
              disabled={loading}
              variant="outline"
              size="sm"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          )}
        </div>

        {/* Overall Status Badge */}
        <div className="mt-4 flex items-center gap-2">
          <Badge className={`${getStatusColor(overallStatus)} border px-3 py-1.5`}>
            {getStatusIcon(overallStatus)}
            <span className="ml-2 font-semibold capitalize">{overallStatus}</span>
          </Badge>
          {overallStatus === 'degraded' && (
            <span className="text-white/80 text-sm">Some services experiencing issues</span>
          )}
          {overallStatus === 'down' && (
            <span className="text-white/80 text-sm">Critical systems offline</span>
          )}
        </div>
      </div>

      <CardContent className="p-6">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="border rounded-lg p-4 animate-pulse">
                <div className="h-4 w-24 bg-gray-200 rounded mb-3" />
                <div className="h-3 w-16 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-8">
            <Activity className="w-12 h-12 text-gray-900 mx-auto mb-3" />
            <p className="text-gray-600">No services to monitor</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {services.map((service, index) => {
              const lastChecked = service.lastChecked 
                ? new Date(service.lastChecked)
                : null

              return (
                <div
                  key={index}
                  className="border-2 rounded-xl p-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                  style={{
                    borderColor: service.status === 'healthy' 
                      ? '#10b981' 
                      : service.status === 'degraded' 
                      ? '#f59e0b' 
                      : '#ef4444'
                  }}
                >
                  {/* Service Name & Status */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-semibold text-sm text-gray-900">{service.name}</span>
                    <Badge className={`text-xs ${getStatusColor(service.status)}`}>
                      {getStatusIcon(service.status)}
                    </Badge>
                  </div>

                  {/* Response Time */}
                  <div className="flex items-center text-sm mb-2">
                    <Clock className="w-4 h-4 text-gray-900 mr-2" />
                    <span className={`font-bold ${getResponseTimeColor(service.responseTime)}`}>
                      {service.responseTime}ms
                    </span>
                  </div>

                  {/* Response Time Bar */}
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full transition-all duration-500 ${
                        service.responseTime < 100
                          ? 'bg-green-500'
                          : service.responseTime < 300
                          ? 'bg-yellow-500'
                          : service.responseTime < 1000
                          ? 'bg-orange-500'
                          : 'bg-red-500'
                      }`}
                      style={{
                        width: `${Math.min((service.responseTime / 1000) * 100, 100)}%`,
                      }}
                    />
                  </div>

                  {/* Last Checked */}
                  {lastChecked && (
                    <div className="text-xs text-gray-900">
                      Last checked:{' '}
                      {lastChecked.toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </div>
                  )}

                  {/* Error Message */}
                  {service.message && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-800">
                      {service.message}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Summary Stats */}
        {services.length > 0 && (
          <div className="mt-6 pt-6 border-t grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {services.filter(s => s.status === 'healthy').length}
              </div>
              <div className="text-xs text-gray-600 mt-1">Healthy</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {services.filter(s => s.status === 'degraded').length}
              </div>
              <div className="text-xs text-gray-600 mt-1">Degraded</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {services.filter(s => s.status === 'down').length}
              </div>
              <div className="text-xs text-gray-600 mt-1">Down</div>
            </div>
          </div>
        )}

        {/* Average Response Time */}
        {services.length > 0 && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Average Response Time</span>
              <span className={`font-bold ${getResponseTimeColor(
                services.reduce((sum, s) => sum + s.responseTime, 0) / services.length
              )}`}>
                {(services.reduce((sum, s) => sum + s.responseTime, 0) / services.length).toFixed(0)}ms
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Helper function to check service health
export const checkServiceHealth = async (
  serviceName: string,
  endpoint: string
): Promise<SystemHealth> => {
  const startTime = Date.now()
  
  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    })
    
    const responseTime = Date.now() - startTime
    
    if (response.ok) {
      return {
        name: serviceName,
        status: responseTime < 300 ? 'healthy' : 'degraded',
        responseTime,
        lastChecked: new Date(),
      }
    } else {
      return {
        name: serviceName,
        status: 'down',
        responseTime,
        message: `HTTP ${response.status}: ${response.statusText}`,
        lastChecked: new Date(),
      }
    }
  } catch (error) {
    return {
      name: serviceName,
      status: 'down',
      responseTime: Date.now() - startTime,
      message: error instanceof Error ? error.message : 'Service unreachable',
      lastChecked: new Date(),
    }
  }
}

// Helper to determine overall status from services
export const calculateOverallStatus = (
  services: SystemHealth[]
): 'healthy' | 'degraded' | 'down' => {
  if (services.length === 0) return 'healthy'
  
  const downCount = services.filter(s => s.status === 'down').length
  const degradedCount = services.filter(s => s.status === 'degraded').length
  
  if (downCount > 0) return 'down'
  if (degradedCount > 0) return 'degraded'
  return 'healthy'
}
