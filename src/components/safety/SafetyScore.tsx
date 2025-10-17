'use client';

import { Shield, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { useState } from 'react';

export interface SafetyScoreData {
  overall: number; // 0-100
  breakdown: {
    accessibility: number;
    inclusivity: number;
    safety: number;
    responsiveness: number;
    verification: number;
  };
  totalReviews: number;
  lastUpdated: Date;
  trend: 'up' | 'down' | 'stable';
  badges: string[];
}

interface SafetyScoreProps {
  score: number;
  data?: SafetyScoreData;
  size?: 'small' | 'medium' | 'large';
  showBreakdown?: boolean;
  className?: string;
}

export default function SafetyScore({ 
  score, 
  data,
  size = 'medium', 
  showBreakdown = false,
  className = ''
}: SafetyScoreProps) {
  const [showDetails, setShowDetails] = useState(false);

  // Get color based on score
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100 border-green-200';
    if (score >= 75) return 'text-blue-600 bg-blue-100 border-blue-200';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100 border-yellow-200';
    if (score >= 40) return 'text-orange-600 bg-orange-100 border-orange-200';
    return 'text-red-600 bg-red-100 border-red-200';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Very Good';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 75) return CheckCircle;
    if (score >= 40) return AlertTriangle;
    return AlertTriangle;
  };

  const sizes = {
    small: {
      container: 'w-12 h-12',
      text: 'text-lg',
      icon: 'w-4 h-4',
      badge: 'text-xs',
    },
    medium: {
      container: 'w-16 h-16',
      text: 'text-2xl',
      icon: 'w-5 h-5',
      badge: 'text-sm',
    },
    large: {
      container: 'w-24 h-24',
      text: 'text-4xl',
      icon: 'w-6 h-6',
      badge: 'text-base',
    },
  };

  const sizeClasses = sizes[size];
  const colorClasses = getScoreColor(score);
  const Icon = getScoreIcon(score);

  return (
    <div className={`${className}`}>
      {/* Main Score Display */}
      <div className="flex items-center gap-3">
        <div className={`${sizeClasses.container} ${colorClasses} rounded-xl flex items-center justify-center border-2 font-bold ${sizeClasses.text} relative group cursor-pointer`}
          onClick={() => data && setShowDetails(!showDetails)}
        >
          {score}
          {data && (
            <Info className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          )}
        </div>
        
        {size !== 'small' && (
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Icon className={`${sizeClasses.icon} ${colorClasses.split(' ')[0]}`} />
              <span className={`font-semibold ${sizeClasses.badge} ${colorClasses.split(' ')[0]}`}>
                {getScoreLabel(score)}
              </span>
            </div>
            {data && (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-gray-900">
                  {data.totalReviews} reviews
                </span>
                {data.trend !== 'stable' && (
                  <div className={`flex items-center gap-1 text-xs ${
                    data.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {data.trend === 'up' ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span>Trending</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detailed Breakdown */}
      {showBreakdown && data && showDetails && (
        <div className="mt-4 p-4 bg-gray-50 rounded-xl space-y-3">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-gray-900">Safety Score Breakdown</h4>
            <span className="text-xs text-gray-900">
              Updated: {new Date(data.lastUpdated).toLocaleDateString()}
            </span>
          </div>

          {/* Score Breakdown Bars */}
          <ScoreBreakdownBar 
            label="Accessibility" 
            score={data.breakdown.accessibility} 
            icon={Shield}
          />
          <ScoreBreakdownBar 
            label="Inclusivity" 
            score={data.breakdown.inclusivity} 
            icon={Shield}
          />
          <ScoreBreakdownBar 
            label="Safety" 
            score={data.breakdown.safety} 
            icon={Shield}
          />
          <ScoreBreakdownBar 
            label="Responsiveness" 
            score={data.breakdown.responsiveness} 
            icon={Shield}
          />
          <ScoreBreakdownBar 
            label="Verification" 
            score={data.breakdown.verification} 
            icon={CheckCircle}
          />

          {/* Badges */}
          {data.badges.length > 0 && (
            <div className="pt-3 border-t border-gray-200">
              <p className="text-xs font-medium text-gray-700 mb-2">Earned Badges:</p>
              <div className="flex flex-wrap gap-2">
                {data.badges.map((badge, index) => (
                  <span 
                    key={index}
                    className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ScoreBreakdownBar({ label, score, icon: Icon }: { label: string; score: number; icon: any }) {
  const getBarColor = (score: number) => {
    if (score >= 90) return 'bg-green-500';
    if (score >= 75) return 'bg-blue-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <Icon className="w-3 h-3 text-gray-900" />
          <span className="text-xs font-medium text-gray-700">{label}</span>
        </div>
        <span className="text-xs font-semibold text-gray-900">{score}</span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className={`h-full ${getBarColor(score)} transition-all duration-300`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

// Utility function to calculate safety score
export function calculateSafetyScore(ratings: {
  accessibility: number[];
  inclusivity: number[];
  safety: number[];
  responsiveness: number[];
  verification: boolean;
}): SafetyScoreData {
  const average = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

  const breakdown = {
    accessibility: Math.round(average(ratings.accessibility) * 10),
    inclusivity: Math.round(average(ratings.inclusivity) * 10),
    safety: Math.round(average(ratings.safety) * 10),
    responsiveness: Math.round(average(ratings.responsiveness) * 10),
    verification: ratings.verification ? 100 : 50,
  };

  const overall = Math.round(
    (breakdown.accessibility * 0.25 +
    breakdown.inclusivity * 0.25 +
    breakdown.safety * 0.25 +
    breakdown.responsiveness * 0.15 +
    breakdown.verification * 0.10)
  );

  const totalReviews = Math.max(
    ratings.accessibility.length,
    ratings.inclusivity.length,
    ratings.safety.length,
    ratings.responsiveness.length
  );

  // Determine badges
  const badges: string[] = [];
  if (breakdown.accessibility >= 90) badges.push('Accessibility Champion');
  if (breakdown.inclusivity >= 90) badges.push('Inclusivity Leader');
  if (breakdown.safety >= 90) badges.push('Safety Certified');
  if (ratings.verification) badges.push('Community Verified');
  if (overall >= 90) badges.push('Excellence Award');

  return {
    overall,
    breakdown,
    totalReviews,
    lastUpdated: new Date(),
    trend: 'stable', // Would be calculated based on historical data
    badges,
  };
}
