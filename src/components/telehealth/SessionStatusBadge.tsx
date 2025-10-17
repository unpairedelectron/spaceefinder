'use client';

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  AlertCircle
} from 'lucide-react';

interface SessionStatusBadgeProps {
  status: 'scheduled' | 'waiting' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export default function SessionStatusBadge({ 
  status, 
  size = 'md',
  showIcon = true 
}: SessionStatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'scheduled':
        return {
          label: 'Scheduled',
          icon: Calendar,
          className: 'bg-blue-100 text-blue-800 border-blue-300',
          pulseClass: '',
        };
      case 'waiting':
        return {
          label: 'Waiting',
          icon: Clock,
          className: 'bg-yellow-100 text-yellow-800 border-yellow-300',
          pulseClass: '',
        };
      case 'in_progress':
        return {
          label: 'In Progress',
          icon: Loader2,
          className: 'bg-green-100 text-green-800 border-green-300',
          pulseClass: 'animate-pulse',
        };
      case 'completed':
        return {
          label: 'Completed',
          icon: CheckCircle,
          className: 'bg-gray-100 text-gray-800 border-gray-300',
          pulseClass: '',
        };
      case 'cancelled':
        return {
          label: 'Cancelled',
          icon: XCircle,
          className: 'bg-red-100 text-red-800 border-red-300',
          pulseClass: '',
        };
      case 'no_show':
        return {
          label: 'No Show',
          icon: AlertCircle,
          className: 'bg-orange-100 text-orange-800 border-orange-300',
          pulseClass: '',
        };
      default:
        return {
          label: 'Unknown',
          icon: AlertCircle,
          className: 'bg-gray-100 text-gray-800 border-gray-300',
          pulseClass: '',
        };
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'text-xs px-2 py-0.5';
      case 'lg':
        return 'text-base px-4 py-2';
      default:
        return 'text-sm px-3 py-1';
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'sm':
        return 'w-3 h-3';
      case 'lg':
        return 'w-5 h-5';
      default:
        return 'w-4 h-4';
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <Badge 
      className={`${config.className} ${getSizeClasses()} ${config.pulseClass} inline-flex items-center gap-1.5`}
    >
      {showIcon && (
        <Icon className={`${getIconSize()} ${status === 'in_progress' ? 'animate-spin' : ''}`} />
      )}
      <span>{config.label}</span>
    </Badge>
  );
}
