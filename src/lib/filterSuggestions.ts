/**
 * Intelligent Filter Suggestions
 * Analyzes search queries and suggests relevant filter categories to expand
 * No AI API needed - uses pattern matching
 */

export type FilterCategory = 
  | 'geographic'
  | 'category'
  | 'accessibility'
  | 'inclusivity'
  | 'neurodiversity'
  | 'amenities'
  | 'rating'
  | 'timing'
  | 'price'
  | 'specialized'
  | 'community'
  | 'environmental';

interface FilterSuggestion {
  categories: FilterCategory[];
  reason: string;
}

/**
 * Analyzes a search query and returns suggested filter categories
 */
export function getSuggestedFilters(query: string): FilterSuggestion {
  const lowerQuery = query.toLowerCase().trim();
  
  if (!lowerQuery) {
    return {
      categories: ['geographic', 'category'],
      reason: 'Default view'
    };
  }

  // Fitness & Wellness keywords
  if (
    lowerQuery.includes('yoga') ||
    lowerQuery.includes('gym') ||
    lowerQuery.includes('fitness') ||
    lowerQuery.includes('wellness') ||
    lowerQuery.includes('meditation') ||
    lowerQuery.includes('exercise') ||
    lowerQuery.includes('workout')
  ) {
    return {
      categories: ['category', 'amenities', 'timing', 'price'],
      reason: 'Fitness & wellness search detected'
    };
  }

  // Food & Dining keywords
  if (
    lowerQuery.includes('cafe') ||
    lowerQuery.includes('restaurant') ||
    lowerQuery.includes('coffee') ||
    lowerQuery.includes('food') ||
    lowerQuery.includes('dining') ||
    lowerQuery.includes('bakery') ||
    lowerQuery.includes('eatery')
  ) {
    return {
      categories: ['category', 'price', 'amenities', 'environmental'],
      reason: 'Food & dining search detected'
    };
  }

  // Accessibility keywords
  if (
    lowerQuery.includes('accessible') ||
    lowerQuery.includes('wheelchair') ||
    lowerQuery.includes('disability') ||
    lowerQuery.includes('disabled') ||
    lowerQuery.includes('elevator') ||
    lowerQuery.includes('ramp') ||
    lowerQuery.includes('mobility')
  ) {
    return {
      categories: ['accessibility', 'amenities', 'specialized', 'inclusivity'],
      reason: 'Accessibility search detected'
    };
  }

  // LGBTQ+ & Inclusivity keywords
  if (
    lowerQuery.includes('lgbtq') ||
    lowerQuery.includes('pride') ||
    lowerQuery.includes('queer') ||
    lowerQuery.includes('trans') ||
    lowerQuery.includes('inclusive') ||
    lowerQuery.includes('safe space') ||
    lowerQuery.includes('gender neutral')
  ) {
    return {
      categories: ['inclusivity', 'community', 'specialized', 'category'],
      reason: 'Inclusivity & safety search detected'
    };
  }

  // Mental Health & Support keywords
  if (
    lowerQuery.includes('mental health') ||
    lowerQuery.includes('counseling') ||
    lowerQuery.includes('therapy') ||
    lowerQuery.includes('support group') ||
    lowerQuery.includes('healthcare') ||
    lowerQuery.includes('hospital') ||
    lowerQuery.includes('clinic')
  ) {
    return {
      categories: ['category', 'specialized', 'inclusivity', 'accessibility'],
      reason: 'Healthcare & support search detected'
    };
  }

  // Neurodiversity keywords
  if (
    lowerQuery.includes('autism') ||
    lowerQuery.includes('adhd') ||
    lowerQuery.includes('sensory') ||
    lowerQuery.includes('quiet') ||
    lowerQuery.includes('calm') ||
    lowerQuery.includes('neurodivergent')
  ) {
    return {
      categories: ['neurodiversity', 'accessibility', 'environmental', 'amenities'],
      reason: 'Neurodiversity support search detected'
    };
  }

  // Library & Education keywords
  if (
    lowerQuery.includes('library') ||
    lowerQuery.includes('study') ||
    lowerQuery.includes('reading') ||
    lowerQuery.includes('books') ||
    lowerQuery.includes('education')
  ) {
    return {
      categories: ['category', 'amenities', 'timing', 'environmental'],
      reason: 'Library & education search detected'
    };
  }

  // Parks & Outdoor keywords
  if (
    lowerQuery.includes('park') ||
    lowerQuery.includes('outdoor') ||
    lowerQuery.includes('garden') ||
    lowerQuery.includes('nature') ||
    lowerQuery.includes('green space') ||
    lowerQuery.includes('playground')
  ) {
    return {
      categories: ['category', 'environmental', 'accessibility', 'amenities'],
      reason: 'Parks & outdoor search detected'
    };
  }

  // Community & Events keywords
  if (
    lowerQuery.includes('community') ||
    lowerQuery.includes('event') ||
    lowerQuery.includes('meeting') ||
    lowerQuery.includes('group') ||
    lowerQuery.includes('social')
  ) {
    return {
      categories: ['community', 'category', 'timing', 'amenities'],
      reason: 'Community & events search detected'
    };
  }

  // Budget/Free keywords
  if (
    lowerQuery.includes('free') ||
    lowerQuery.includes('cheap') ||
    lowerQuery.includes('affordable') ||
    lowerQuery.includes('budget')
  ) {
    return {
      categories: ['price', 'category', 'amenities'],
      reason: 'Budget-conscious search detected'
    };
  }

  // Open now / Timing keywords
  if (
    lowerQuery.includes('open now') ||
    lowerQuery.includes('24 hour') ||
    lowerQuery.includes('late night') ||
    lowerQuery.includes('weekend')
  ) {
    return {
      categories: ['timing', 'category', 'geographic'],
      reason: 'Timing-specific search detected'
    };
  }

  // Verified/Quality keywords
  if (
    lowerQuery.includes('verified') ||
    lowerQuery.includes('trusted') ||
    lowerQuery.includes('rated') ||
    lowerQuery.includes('best') ||
    lowerQuery.includes('top')
  ) {
    return {
      categories: ['rating', 'category', 'geographic'],
      reason: 'Quality-focused search detected'
    };
  }

  // Pet-friendly keywords
  if (
    lowerQuery.includes('pet') ||
    lowerQuery.includes('dog') ||
    lowerQuery.includes('cat') ||
    lowerQuery.includes('animal')
  ) {
    return {
      categories: ['amenities', 'specialized', 'category', 'environmental'],
      reason: 'Pet-friendly search detected'
    };
  }

  // Default: Show most commonly used filters
  return {
    categories: ['geographic', 'category', 'rating'],
    reason: 'General search'
  };
}

/**
 * Get user-friendly explanation for suggested filters
 */
export function getFilterExplanation(query: string): string {
  const suggestion = getSuggestedFilters(query);
  
  if (!query.trim()) {
    return '';
  }

  const categoryNames: Record<FilterCategory, string> = {
    geographic: 'Location',
    category: 'Categories',
    accessibility: 'Accessibility',
    inclusivity: 'Inclusivity & Safety',
    neurodiversity: 'Neurodiversity Support',
    amenities: 'Amenities',
    rating: 'Rating & Reviews',
    timing: 'Hours & Timing',
    price: 'Price Range',
    specialized: 'Specialized Needs',
    community: 'Community Features',
    environmental: 'Environment'
  };

  const names = suggestion.categories.map(c => categoryNames[c]).join(', ');
  
  return `💡 Suggested filters for "${query}": ${names}`;
}

/**
 * Check if a category should be auto-expanded based on query
 */
export function shouldAutoExpand(query: string, category: FilterCategory): boolean {
  const suggested = getSuggestedFilters(query);
  return suggested.categories.includes(category);
}
