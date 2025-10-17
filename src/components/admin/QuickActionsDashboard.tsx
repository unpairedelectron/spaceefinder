'use client'

import React from 'react'
import { 
  Users, 
  UserPlus, 
  Bell, 
  FileText, 
  RefreshCw, 
  Shield,
  Settings,
  Download,
  Mail,
  Database,
  Zap
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export interface QuickAction {
  id: string
  title: string
  description: string
  icon: 'users' | 'userPlus' | 'bell' | 'fileText' | 'refresh' | 'shield' | 'settings' | 'download' | 'mail' | 'database' | 'zap'
  color: string
  bgColor: string
  action: () => void | Promise<void>
  requiresConfirmation?: boolean
  confirmationMessage?: string
  disabled?: boolean
}

interface QuickActionsDashboardProps {
  actions?: QuickAction[]
  onActionClick?: (action: QuickAction) => void
  loading?: boolean
}

const ICON_MAP = {
  users: Users,
  userPlus: UserPlus,
  bell: Bell,
  fileText: FileText,
  refresh: RefreshCw,
  shield: Shield,
  settings: Settings,
  download: Download,
  mail: Mail,
  database: Database,
  zap: Zap,
}

const DEFAULT_ACTIONS: QuickAction[] = [
  {
    id: 'create-user',
    title: 'Create User',
    description: 'Add a new user to the platform',
    icon: 'userPlus',
    color: 'text-blue-600',
    bgColor: 'from-blue-600 to-cyan-600',
    action: () => console.log('Create user'),
  },
  {
    id: 'send-notification',
    title: 'Send Notification',
    description: 'Broadcast message to all users',
    icon: 'bell',
    color: 'text-purple-600',
    bgColor: 'from-purple-600 to-pink-600',
    action: () => console.log('Send notification'),
    requiresConfirmation: true,
    confirmationMessage: 'Send notification to all users?',
  },
  {
    id: 'generate-report',
    title: 'Generate Report',
    description: 'Create analytics report',
    icon: 'fileText',
    color: 'text-green-600',
    bgColor: 'from-green-600 to-emerald-600',
    action: () => console.log('Generate report'),
  },
  {
    id: 'refresh-cache',
    title: 'Refresh Cache',
    description: 'Clear and rebuild cache',
    icon: 'refresh',
    color: 'text-orange-600',
    bgColor: 'from-orange-600 to-red-600',
    action: () => console.log('Refresh cache'),
    requiresConfirmation: true,
    confirmationMessage: 'This will clear all cached data. Continue?',
  },
  {
    id: 'system-health',
    title: 'System Health Check',
    description: 'Run diagnostics on all services',
    icon: 'zap',
    color: 'text-yellow-600',
    bgColor: 'from-yellow-600 to-orange-600',
    action: () => console.log('Health check'),
  },
  {
    id: 'backup-database',
    title: 'Backup Database',
    description: 'Create manual database backup',
    icon: 'database',
    color: 'text-indigo-600',
    bgColor: 'from-indigo-600 to-purple-600',
    action: () => console.log('Backup database'),
    requiresConfirmation: true,
    confirmationMessage: 'Create a database backup now?',
  },
  {
    id: 'export-users',
    title: 'Export Users',
    description: 'Download user data as CSV',
    icon: 'download',
    color: 'text-teal-600',
    bgColor: 'from-teal-600 to-cyan-600',
    action: () => console.log('Export users'),
  },
  {
    id: 'email-campaign',
    title: 'Email Campaign',
    description: 'Send marketing email',
    icon: 'mail',
    color: 'text-pink-600',
    bgColor: 'from-pink-600 to-rose-600',
    action: () => console.log('Email campaign'),
  },
  {
    id: 'moderate-content',
    title: 'Content Moderation',
    description: 'Review flagged content',
    icon: 'shield',
    color: 'text-red-600',
    bgColor: 'from-red-600 to-rose-600',
    action: () => console.log('Moderate content'),
  },
  {
    id: 'system-settings',
    title: 'System Settings',
    description: 'Configure platform settings',
    icon: 'settings',
    color: 'text-gray-600',
    bgColor: 'from-gray-600 to-gray-800',
    action: () => console.log('Settings'),
  },
]

export const QuickActionsDashboard: React.FC<QuickActionsDashboardProps> = ({
  actions = DEFAULT_ACTIONS,
  onActionClick,
  loading = false,
}) => {
  const [executingAction, setExecutingAction] = React.useState<string | null>(null)
  const [confirmAction, setConfirmAction] = React.useState<QuickAction | null>(null)

  const handleActionClick = async (action: QuickAction) => {
    if (action.disabled) return

    if (action.requiresConfirmation) {
      setConfirmAction(action)
      return
    }

    await executeAction(action)
  }

  const executeAction = async (action: QuickAction) => {
    try {
      setExecutingAction(action.id)
      
      if (onActionClick) {
        onActionClick(action)
      } else {
        await action.action()
      }
      
      // Simulate action completion
      await new Promise(resolve => setTimeout(resolve, 1000))
    } catch (error) {
      console.error('Action failed:', error)
    } finally {
      setExecutingAction(null)
      setConfirmAction(null)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-5 w-32 bg-gray-200 rounded animate-pulse mb-2" />
          <div className="h-4 w-48 bg-gray-200 rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="aspect-square bg-gray-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader className="bg-gradient-to-r from-orange-600 to-red-600 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription className="text-white/80">
                Common administrative tasks
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {actions.map((action) => {
              const IconComponent = ICON_MAP[action.icon]
              const isExecuting = executingAction === action.id

              return (
                <button
                  key={action.id}
                  onClick={() => handleActionClick(action)}
                  disabled={action.disabled || isExecuting}
                  className={`group relative aspect-square rounded-2xl p-4 flex flex-col items-center justify-center gap-3 transition-all duration-300 overflow-hidden ${
                    action.disabled
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:shadow-2xl hover:-translate-y-2 cursor-pointer'
                  }`}
                >
                  {/* Gradient background */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${action.bgColor} opacity-10 group-hover:opacity-20 transition-opacity`} />
                  
                  {/* Border */}
                  <div className={`absolute inset-0 border-2 border-gray-200 rounded-2xl group-hover:border-transparent transition-all`} />
                  
                  {/* Icon */}
                  <div className={`relative w-12 h-12 bg-gradient-to-br ${action.bgColor} rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all`}>
                    {isExecuting ? (
                      <RefreshCw className="w-6 h-6 text-white animate-spin" />
                    ) : (
                      <IconComponent className="w-6 h-6 text-white" />
                    )}
                  </div>

                  {/* Text */}
                  <div className="relative text-center">
                    <h3 className="font-semibold text-sm text-gray-900 mb-1">
                      {action.title}
                    </h3>
                    <p className="text-xs text-gray-600 line-clamp-2">
                      {action.description}
                    </p>
                  </div>

                  {/* Hover indicator */}
                  <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${action.bgColor} transform scale-x-0 group-hover:scale-x-100 transition-transform`} />
                </button>
              )
            })}
          </div>

          {/* Action Categories */}
          <div className="mt-8 pt-6 border-t">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Action Categories</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'User Management', count: actions.filter(a => a.icon === 'users' || a.icon === 'userPlus').length, color: 'blue' },
                { label: 'Communication', count: actions.filter(a => a.icon === 'bell' || a.icon === 'mail').length, color: 'purple' },
                { label: 'System', count: actions.filter(a => a.icon === 'refresh' || a.icon === 'zap' || a.icon === 'database').length, color: 'orange' },
                { label: 'Reports', count: actions.filter(a => a.icon === 'fileText' || a.icon === 'download').length, color: 'green' },
              ].map((category) => (
                <div
                  key={category.label}
                  className={`p-3 bg-${category.color}-50 border-2 border-${category.color}-200 rounded-lg text-center`}
                >
                  <div className={`text-2xl font-bold text-${category.color}-600`}>
                    {category.count}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">{category.label}</div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in zoom-in slide-in-from-bottom-4 duration-300">
            <div className={`w-16 h-16 bg-gradient-to-br ${confirmAction.bgColor} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
              {React.createElement(ICON_MAP[confirmAction.icon], { className: 'w-8 h-8 text-white' })}
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
              {confirmAction.title}
            </h3>
            
            <p className="text-gray-600 text-center mb-6">
              {confirmAction.confirmationMessage || `Are you sure you want to ${confirmAction.title.toLowerCase()}?`}
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setConfirmAction(null)}
                className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => executeAction(confirmAction)}
                className={`flex-1 px-4 py-2 bg-gradient-to-r ${confirmAction.bgColor} text-white rounded-lg font-medium hover:shadow-lg transition-all`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// Helper to create custom actions
export const createQuickAction = (
  id: string,
  title: string,
  description: string,
  icon: QuickAction['icon'],
  action: () => void | Promise<void>,
  options?: Partial<Pick<QuickAction, 'requiresConfirmation' | 'confirmationMessage' | 'disabled' | 'color' | 'bgColor'>>
): QuickAction => {
  const colorMap: Record<QuickAction['icon'], { color: string; bgColor: string }> = {
    users: { color: 'text-blue-600', bgColor: 'from-blue-600 to-cyan-600' },
    userPlus: { color: 'text-blue-600', bgColor: 'from-blue-600 to-cyan-600' },
    bell: { color: 'text-purple-600', bgColor: 'from-purple-600 to-pink-600' },
    fileText: { color: 'text-green-600', bgColor: 'from-green-600 to-emerald-600' },
    refresh: { color: 'text-orange-600', bgColor: 'from-orange-600 to-red-600' },
    shield: { color: 'text-red-600', bgColor: 'from-red-600 to-rose-600' },
    settings: { color: 'text-gray-600', bgColor: 'from-gray-600 to-gray-800' },
    download: { color: 'text-teal-600', bgColor: 'from-teal-600 to-cyan-600' },
    mail: { color: 'text-pink-600', bgColor: 'from-pink-600 to-rose-600' },
    database: { color: 'text-indigo-600', bgColor: 'from-indigo-600 to-purple-600' },
    zap: { color: 'text-yellow-600', bgColor: 'from-yellow-600 to-orange-600' },
  }

  return {
    id,
    title,
    description,
    icon,
    action,
    color: options?.color || colorMap[icon].color,
    bgColor: options?.bgColor || colorMap[icon].bgColor,
    requiresConfirmation: options?.requiresConfirmation || false,
    confirmationMessage: options?.confirmationMessage,
    disabled: options?.disabled || false,
  }
}
