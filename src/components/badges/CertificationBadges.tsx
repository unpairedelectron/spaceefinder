'use client';

import { 
  Shield, 
  Heart, 
  Accessibility, 
  Brain, 
  Globe, 
  Award, 
  CheckCircle, 
  Star,
  Users,
  Sparkles
} from 'lucide-react';

export type BadgeType = 
  | 'verified_accessible'
  | 'lgbtq_affirming'
  | 'neurodiversity_champion'
  | 'cultural_competency'
  | 'community_verified'
  | 'excellence_award'
  | 'safety_certified'
  | 'inclusivity_leader'
  | 'accessibility_champion'
  | 'top_rated';

export interface Badge {
  id: BadgeType;
  name: string;
  description: string;
  icon: any;
  color: string;
  bgColor: string;
  borderColor: string;
  criteria: string[];
  verified: boolean;
  earnedDate?: Date;
}

export const availableBadges: Record<BadgeType, Omit<Badge, 'verified' | 'earnedDate'>> = {
  verified_accessible: {
    id: 'verified_accessible',
    name: 'Verified Accessible',
    description: 'Verified by community as fully wheelchair accessible with appropriate accommodations',
    icon: Accessibility,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    borderColor: 'border-blue-300',
    criteria: [
      'Wheelchair ramps and elevators',
      'Wide doorways (min 32")',
      'Accessible restrooms',
      'Verified by 10+ community members',
    ],
  },
  lgbtq_affirming: {
    id: 'lgbtq_affirming',
    name: 'LGBTQ+ Affirming',
    description: 'Proudly affirming and inclusive of all LGBTQ+ identities',
    icon: Heart,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    borderColor: 'border-purple-300',
    criteria: [
      'LGBTQ+ trained staff',
      'Inclusive intake forms',
      'Gender-affirming care',
      '10+ positive reviews from LGBTQ+ community',
    ],
  },
  neurodiversity_champion: {
    id: 'neurodiversity_champion',
    name: 'Neurodiversity Champion',
    description: 'Exceptional support for autistic and neurodivergent individuals',
    icon: Brain,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    borderColor: 'border-green-300',
    criteria: [
      'Sensory-friendly environment',
      'Flexible scheduling',
      'Clear communication protocols',
      'Neurodiversity training certification',
    ],
  },
  cultural_competency: {
    id: 'cultural_competency',
    name: 'Cultural Competency',
    description: 'Demonstrates excellence in culturally competent care',
    icon: Globe,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-100',
    borderColor: 'border-cyan-300',
    criteria: [
      'Multilingual services',
      'Cultural sensitivity training',
      'Diverse staff representation',
      'Positive reviews across cultures',
    ],
  },
  community_verified: {
    id: 'community_verified',
    name: 'Community Verified',
    description: 'Verified safe space by multiple community members',
    icon: Users,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
    borderColor: 'border-indigo-300',
    criteria: [
      '25+ verified reviews',
      'Consistent positive feedback',
      'Active community engagement',
      'Regular updates to information',
    ],
  },
  excellence_award: {
    id: 'excellence_award',
    name: 'Excellence Award',
    description: 'Top-tier provider with outstanding service across all categories',
    icon: Award,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    borderColor: 'border-yellow-300',
    criteria: [
      'Overall safety score 90+',
      'All subcategories above 85',
      '50+ positive reviews',
      'Active for 1+ year',
    ],
  },
  safety_certified: {
    id: 'safety_certified',
    name: 'Safety Certified',
    description: 'Meets highest safety and security standards',
    icon: Shield,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    borderColor: 'border-orange-300',
    criteria: [
      'Safety score 85+',
      'Background-checked staff',
      'Privacy protocols verified',
      'Emergency procedures in place',
    ],
  },
  inclusivity_leader: {
    id: 'inclusivity_leader',
    name: 'Inclusivity Leader',
    description: 'Recognized leader in inclusive practices',
    icon: Sparkles,
    color: 'text-pink-600',
    bgColor: 'bg-pink-100',
    borderColor: 'border-pink-300',
    criteria: [
      'Inclusivity score 90+',
      'Diverse staff team',
      'Inclusive policies published',
      'Community feedback excellent',
    ],
  },
  accessibility_champion: {
    id: 'accessibility_champion',
    name: 'Accessibility Champion',
    description: 'Goes above and beyond for accessibility',
    icon: Accessibility,
    color: 'text-teal-600',
    bgColor: 'bg-teal-100',
    borderColor: 'border-teal-300',
    criteria: [
      'Accessibility score 95+',
      'Multiple accessibility features',
      'Regular accessibility audits',
      'Accessibility advocate',
    ],
  },
  top_rated: {
    id: 'top_rated',
    name: 'Top Rated',
    description: 'Consistently top-rated by the community',
    icon: Star,
    color: 'text-amber-600',
    bgColor: 'bg-amber-100',
    borderColor: 'border-amber-300',
    criteria: [
      'Average rating 4.8+',
      '100+ reviews',
      'Less than 5% negative feedback',
      'Top 10% in region',
    ],
  },
};

interface CertificationBadgeProps {
  badge: Badge;
  size?: 'small' | 'medium' | 'large';
  showTooltip?: boolean;
  onClick?: () => void;
}

export function CertificationBadge({ 
  badge, 
  size = 'medium',
  showTooltip = true,
  onClick 
}: CertificationBadgeProps) {
  const Icon = badge.icon;

  const sizes = {
    small: {
      container: 'px-2 py-1',
      icon: 'w-3 h-3',
      text: 'text-xs',
    },
    medium: {
      container: 'px-3 py-1.5',
      icon: 'w-4 h-4',
      text: 'text-sm',
    },
    large: {
      container: 'px-4 py-2',
      icon: 'w-5 h-5',
      text: 'text-base',
    },
  };

  const sizeClasses = sizes[size];

  return (
    <div className="relative group inline-block">
      <button
        onClick={onClick}
        className={`
          ${sizeClasses.container} 
          ${badge.bgColor} 
          ${badge.color}
          border-2 ${badge.borderColor}
          rounded-full font-semibold 
          flex items-center gap-1.5
          hover:shadow-md transition-all
          ${onClick ? 'cursor-pointer' : ''}
        `}
      >
        <Icon className={sizeClasses.icon} />
        <span className={sizeClasses.text}>{badge.name}</span>
        {badge.verified && (
          <CheckCircle className={`${sizeClasses.icon} ${badge.color}`} fill="currentColor" />
        )}
      </button>

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 bg-gray-900 text-white text-xs rounded-lg p-3 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
          <div className="font-semibold mb-1">{badge.name}</div>
          <div className="text-gray-300 mb-2">{badge.description}</div>
          <div className="text-gray-900 text-xs">
            <div className="font-semibold mb-1">Criteria:</div>
            <ul className="space-y-0.5">
              {badge.criteria.map((criterion, index) => (
                <li key={index}>• {criterion}</li>
              ))}
            </ul>
          </div>
          {badge.earnedDate && (
            <div className="text-gray-900 text-xs mt-2 pt-2 border-t border-gray-700">
              Earned: {new Date(badge.earnedDate).toLocaleDateString()}
            </div>
          )}
          {/* Arrow */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
            <div className="w-2 h-2 bg-gray-900 rotate-45"></div>
          </div>
        </div>
      )}
    </div>
  );
}

interface BadgeGridProps {
  badges: Badge[];
  size?: 'small' | 'medium' | 'large';
  maxDisplay?: number;
  onBadgeClick?: (badge: Badge) => void;
}

export function BadgeGrid({ 
  badges, 
  size = 'medium',
  maxDisplay,
  onBadgeClick 
}: BadgeGridProps) {
  const displayBadges = maxDisplay ? badges.slice(0, maxDisplay) : badges;
  const remaining = maxDisplay && badges.length > maxDisplay ? badges.length - maxDisplay : 0;

  return (
    <div className="flex flex-wrap gap-2">
      {displayBadges.map((badge) => (
        <CertificationBadge
          key={badge.id}
          badge={badge}
          size={size}
          onClick={() => onBadgeClick?.(badge)}
        />
      ))}
      {remaining > 0 && (
        <span className={`
          px-3 py-1.5 bg-gray-100 text-gray-600 border-2 border-gray-200
          rounded-full font-semibold text-sm
        `}>
          +{remaining} more
        </span>
      )}
    </div>
  );
}

// Badge Modal Component
interface BadgeModalProps {
  badge: Badge;
  onClose: () => void;
}

export function BadgeModal({ badge, onClose }: BadgeModalProps) {
  const Icon = badge.icon;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className={`${badge.bgColor} p-6 rounded-t-2xl border-b-4 ${badge.borderColor}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-16 h-16 ${badge.bgColor} border-4 ${badge.borderColor} rounded-2xl flex items-center justify-center`}>
                <Icon className={`w-8 h-8 ${badge.color}`} />
              </div>
              <div>
                <h3 className={`text-2xl font-bold ${badge.color}`}>
                  {badge.name}
                </h3>
                {badge.verified && (
                  <div className="flex items-center gap-1 mt-1">
                    <CheckCircle className={`w-4 h-4 ${badge.color}`} fill="currentColor" />
                    <span className={`text-sm ${badge.color} font-medium`}>Verified Badge</span>
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-900 hover:text-gray-700 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">About This Badge</h4>
            <p className="text-gray-700">{badge.description}</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Criteria to Earn</h4>
            <ul className="space-y-2">
              {badge.criteria.map((criterion, index) => (
                <li key={index} className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{criterion}</span>
                </li>
              ))}
            </ul>
          </div>

          {badge.earnedDate && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Earned Date:</span>
                <span className="text-sm text-gray-600">
                  {new Date(badge.earnedDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 rounded-b-2xl">
          <button
            onClick={onClose}
            className="w-full py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// Utility function to check if provider meets badge criteria
export function checkBadgeEligibility(
  badgeId: BadgeType,
  providerData: {
    safetyScore?: number;
    accessibilityScore?: number;
    inclusivityScore?: number;
    totalReviews?: number;
    averageRating?: number;
    verificationCount?: number;
    activeMonths?: number;
  }
): boolean {
  switch (badgeId) {
    case 'verified_accessible':
      return (providerData.accessibilityScore ?? 0) >= 90 && (providerData.verificationCount ?? 0) >= 10;
    case 'lgbtq_affirming':
      return (providerData.inclusivityScore ?? 0) >= 85 && (providerData.totalReviews ?? 0) >= 10;
    case 'neurodiversity_champion':
      return (providerData.accessibilityScore ?? 0) >= 85 && (providerData.totalReviews ?? 0) >= 15;
    case 'cultural_competency':
      return (providerData.inclusivityScore ?? 0) >= 85 && (providerData.totalReviews ?? 0) >= 20;
    case 'community_verified':
      return (providerData.verificationCount ?? 0) >= 25;
    case 'excellence_award':
      return (providerData.safetyScore ?? 0) >= 90 && (providerData.totalReviews ?? 0) >= 50;
    case 'safety_certified':
      return (providerData.safetyScore ?? 0) >= 85;
    case 'inclusivity_leader':
      return (providerData.inclusivityScore ?? 0) >= 90;
    case 'accessibility_champion':
      return (providerData.accessibilityScore ?? 0) >= 95;
    case 'top_rated':
      return (providerData.averageRating ?? 0) >= 4.8 && (providerData.totalReviews ?? 0) >= 100;
    default:
      return false;
  }
}
