'use client';

import { useState } from 'react';
import { 
  Accessibility,
  Heart, 
  Eye, 
  Ear, 
  Volume2, 
  Brain, 
  Shield, 
  CheckCircle, 
  Globe, 
  Users,
  Sparkles,
  Camera,
  Bell,
  ChevronDown,
  ChevronUp,
  X
} from 'lucide-react';

export interface AdvancedFilterState {
  // Accessibility
  wheelchairAccessible: boolean;
  signLanguageFriendly: boolean;
  audioAssistance: boolean;
  visualAssistance: boolean;
  sensoryFriendly: boolean;
  
  // Identity & Community
  lgbtqFriendly: boolean;
  religiousInclusive: boolean;
  culturallyDiverse: boolean;
  genderNeutralFacilities: boolean;
  
  // Neurodiversity
  autismFriendly: boolean;
  quietEnvironment: boolean;
  sensoryAccommodations: boolean;
  clearNavigation: boolean;
  
  // Safety & Verification
  safetyScoreMin: number;
  verifiedPhotosOnly: boolean;
  communityVerifiedOnly: boolean;
  realTimeUpdates: boolean;
  
  // Business Features
  acceptingNewClients: boolean;
  offersVirtualSessions: boolean;
  slidingScaleFees: boolean;
}

interface AdvancedFiltersProps {
  filters: AdvancedFilterState;
  onChange: (filters: AdvancedFilterState) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export default function AdvancedFilters({ 
  filters, 
  onChange, 
  onClose,
  isModal = false 
}: AdvancedFiltersProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    accessibility: true,
    identity: true,
    neurodiversity: true,
    safety: true,
    business: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const updateFilter = (key: keyof AdvancedFilterState, value: any) => {
    onChange({ ...filters, [key]: value });
  };

  const clearAllFilters = () => {
    onChange({
      wheelchairAccessible: false,
      signLanguageFriendly: false,
      audioAssistance: false,
      visualAssistance: false,
      sensoryFriendly: false,
      lgbtqFriendly: false,
      religiousInclusive: false,
      culturallyDiverse: false,
      genderNeutralFacilities: false,
      autismFriendly: false,
      quietEnvironment: false,
      sensoryAccommodations: false,
      clearNavigation: false,
      safetyScoreMin: 0,
      verifiedPhotosOnly: false,
      communityVerifiedOnly: false,
      realTimeUpdates: false,
      acceptingNewClients: false,
      offersVirtualSessions: false,
      slidingScaleFees: false,
    });
  };

  const getActiveFilterCount = () => {
    return Object.entries(filters).filter(([key, value]) => {
      if (key === 'safetyScoreMin') return value > 0;
      return value === true;
    }).length;
  };

  const FilterCheckbox = ({ 
    label, 
    checked, 
    onChange, 
    icon: Icon,
    description 
  }: { 
    label: string; 
    checked: boolean; 
    onChange: (checked: boolean) => void;
    icon: any;
    description?: string;
  }) => (
    <label className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors group">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
      />
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${checked ? 'text-blue-600' : 'text-gray-900'} group-hover:text-blue-600 transition-colors`} />
          <span className={`text-sm font-medium ${checked ? 'text-gray-900' : 'text-gray-700'}`}>
            {label}
          </span>
        </div>
        {description && (
          <p className="text-xs text-gray-900 mt-1 ml-6">{description}</p>
        )}
      </div>
    </label>
  );

  const FilterSection = ({ 
    title, 
    icon: Icon, 
    sectionKey, 
    children,
    color = 'blue'
  }: { 
    title: string; 
    icon: any; 
    sectionKey: string; 
    children: React.ReactNode;
    color?: string;
  }) => {
    const isExpanded = expandedSections[sectionKey];
    const colorClasses: Record<string, string> = {
      blue: 'bg-blue-100 text-blue-600',
      purple: 'bg-purple-100 text-purple-600',
      green: 'bg-green-100 text-green-600',
      orange: 'bg-orange-100 text-orange-600',
      cyan: 'bg-cyan-100 text-cyan-600',
    };

    return (
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <button
          onClick={() => toggleSection(sectionKey)}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
              <Icon className="w-4 h-4" />
            </div>
            <span className="font-semibold text-gray-900">{title}</span>
          </div>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-gray-900" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-900" />
          )}
        </button>
        
        {isExpanded && (
          <div className="p-4 space-y-2 bg-white">
            {children}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`${isModal ? 'max-h-[80vh] overflow-y-auto' : ''} bg-white ${isModal ? 'rounded-2xl shadow-xl' : ''}`}>
      {/* Header */}
      <div className={`${isModal ? 'sticky top-0 bg-white z-10 p-4 sm:p-6 border-b' : 'mb-4'}`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              Advanced Filters
            </h2>
            {getActiveFilterCount() > 0 && (
              <span className="px-2 py-1 bg-blue-100 text-blue-600 text-xs font-semibold rounded-full">
                {getActiveFilterCount()}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={clearAllFilters}
              className="text-sm text-gray-600 hover:text-red-600 font-medium transition-colors"
            >
              Clear All
            </button>
            {isModal && onClose && (
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-900" />
              </button>
            )}
          </div>
        </div>
        
        <p className="text-sm text-gray-600">
          Find spaces that match your specific accessibility, identity, and safety needs
        </p>
      </div>

      {/* Filter Sections */}
      <div className={`space-y-4 ${isModal ? 'px-4 sm:px-6 pb-6' : ''}`}>
        {/* Accessibility Filters */}
        <FilterSection 
          title="Accessibility Features" 
          icon={Accessibility} 
          sectionKey="accessibility"
          color="blue"
        >
          <FilterCheckbox
            label="Wheelchair Accessible"
            icon={Accessibility}
            checked={filters.wheelchairAccessible}
            onChange={(checked) => updateFilter('wheelchairAccessible', checked)}
            description="Ramps, elevators, wide doorways"
          />
          <FilterCheckbox
            label="Sign Language Friendly"
            icon={Ear}
            checked={filters.signLanguageFriendly}
            onChange={(checked) => updateFilter('signLanguageFriendly', checked)}
            description="ASL interpreters available"
          />
          <FilterCheckbox
            label="Audio Assistance"
            icon={Volume2}
            checked={filters.audioAssistance}
            onChange={(checked) => updateFilter('audioAssistance', checked)}
            description="Audio descriptions, hearing loops"
          />
          <FilterCheckbox
            label="Visual Assistance"
            icon={Eye}
            checked={filters.visualAssistance}
            onChange={(checked) => updateFilter('visualAssistance', checked)}
            description="Braille, high contrast, screen readers"
          />
          <FilterCheckbox
            label="Sensory-Friendly"
            icon={Sparkles}
            checked={filters.sensoryFriendly}
            onChange={(checked) => updateFilter('sensoryFriendly', checked)}
            description="Low stimulation, quiet spaces"
          />
        </FilterSection>

        {/* Identity & Community Filters */}
        <FilterSection 
          title="Identity & Community" 
          icon={Heart} 
          sectionKey="identity"
          color="purple"
        >
          <FilterCheckbox
            label="LGBTQ+ Friendly"
            icon={Heart}
            checked={filters.lgbtqFriendly}
            onChange={(checked) => updateFilter('lgbtqFriendly', checked)}
            description="Affirming, inclusive environment"
          />
          <FilterCheckbox
            label="Religious Inclusive"
            icon={Globe}
            checked={filters.religiousInclusive}
            onChange={(checked) => updateFilter('religiousInclusive', checked)}
            description="Respects all faiths and beliefs"
          />
          <FilterCheckbox
            label="Culturally Diverse"
            icon={Users}
            checked={filters.culturallyDiverse}
            onChange={(checked) => updateFilter('culturallyDiverse', checked)}
            description="Multilingual, culturally competent"
          />
          <FilterCheckbox
            label="Gender-Neutral Facilities"
            icon={CheckCircle}
            checked={filters.genderNeutralFacilities}
            onChange={(checked) => updateFilter('genderNeutralFacilities', checked)}
            description="All-gender restrooms available"
          />
        </FilterSection>

        {/* Neurodiversity Filters */}
        <FilterSection 
          title="Neurodiversity Support" 
          icon={Brain} 
          sectionKey="neurodiversity"
          color="green"
        >
          <FilterCheckbox
            label="Autism Friendly"
            icon={Brain}
            checked={filters.autismFriendly}
            onChange={(checked) => updateFilter('autismFriendly', checked)}
            description="Understanding staff, flexible scheduling"
          />
          <FilterCheckbox
            label="Quiet Environment"
            icon={Volume2}
            checked={filters.quietEnvironment}
            onChange={(checked) => updateFilter('quietEnvironment', checked)}
            description="Low noise, minimal distractions"
          />
          <FilterCheckbox
            label="Sensory Accommodations"
            icon={Sparkles}
            checked={filters.sensoryAccommodations}
            onChange={(checked) => updateFilter('sensoryAccommodations', checked)}
            description="Dimmed lights, fidget tools available"
          />
          <FilterCheckbox
            label="Clear Navigation"
            icon={CheckCircle}
            checked={filters.clearNavigation}
            onChange={(checked) => updateFilter('clearNavigation', checked)}
            description="Visual schedules, clear signage"
          />
        </FilterSection>

        {/* Safety & Verification Filters */}
        <FilterSection 
          title="Safety & Verification" 
          icon={Shield} 
          sectionKey="safety"
          color="orange"
        >
          <div className="p-3 space-y-3">
            <div>
              <label className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Minimum Safety Score: {filters.safetyScoreMin}
                </span>
                <Shield className={`w-4 h-4 ${filters.safetyScoreMin > 0 ? 'text-orange-600' : 'text-gray-900'}`} />
              </label>
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                value={filters.safetyScoreMin}
                onChange={(e) => updateFilter('safetyScoreMin', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
              />
              <div className="flex justify-between text-xs text-gray-900 mt-1">
                <span>Any</span>
                <span>50</span>
                <span>100</span>
              </div>
            </div>
          </div>
          
          <FilterCheckbox
            label="Verified Photos Only"
            icon={Camera}
            checked={filters.verifiedPhotosOnly}
            onChange={(checked) => updateFilter('verifiedPhotosOnly', checked)}
            description="Photos verified by community members"
          />
          <FilterCheckbox
            label="Community Verified"
            icon={CheckCircle}
            checked={filters.communityVerifiedOnly}
            onChange={(checked) => updateFilter('communityVerifiedOnly', checked)}
            description="Verified by multiple users"
          />
          <FilterCheckbox
            label="Real-Time Updates"
            icon={Bell}
            checked={filters.realTimeUpdates}
            onChange={(checked) => updateFilter('realTimeUpdates', checked)}
            description="Recently updated information"
          />
        </FilterSection>

        {/* Business Features */}
        <FilterSection 
          title="Business Features" 
          icon={CheckCircle} 
          sectionKey="business"
          color="cyan"
        >
          <FilterCheckbox
            label="Accepting New Clients"
            icon={Users}
            checked={filters.acceptingNewClients}
            onChange={(checked) => updateFilter('acceptingNewClients', checked)}
          />
          <FilterCheckbox
            label="Offers Virtual Sessions"
            icon={Camera}
            checked={filters.offersVirtualSessions}
            onChange={(checked) => updateFilter('offersVirtualSessions', checked)}
          />
          <FilterCheckbox
            label="Sliding Scale Fees"
            icon={Heart}
            checked={filters.slidingScaleFees}
            onChange={(checked) => updateFilter('slidingScaleFees', checked)}
            description="Income-based pricing available"
          />
        </FilterSection>
      </div>

      {/* Mobile Apply Button */}
      {isModal && (
        <div className="sticky bottom-0 bg-white border-t p-4 sm:p-6">
          <button
            onClick={onClose}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-md"
          >
            Apply Filters {getActiveFilterCount() > 0 && `(${getActiveFilterCount()})`}
          </button>
        </div>
      )}
    </div>
  );
}

// Export default filter state
export const defaultFilters: AdvancedFilterState = {
  wheelchairAccessible: false,
  signLanguageFriendly: false,
  audioAssistance: false,
  visualAssistance: false,
  sensoryFriendly: false,
  lgbtqFriendly: false,
  religiousInclusive: false,
  culturallyDiverse: false,
  genderNeutralFacilities: false,
  autismFriendly: false,
  quietEnvironment: false,
  sensoryAccommodations: false,
  clearNavigation: false,
  safetyScoreMin: 0,
  verifiedPhotosOnly: false,
  communityVerifiedOnly: false,
  realTimeUpdates: false,
  acceptingNewClients: false,
  offersVirtualSessions: false,
  slidingScaleFees: false,
};
