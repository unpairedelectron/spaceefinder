/**
 * Highlight matching search terms in text
 */
export function highlightText(text: string, query: string): React.ReactNode {
  if (!query || !text) return text;

  const terms = query.toLowerCase().split(' ').filter(Boolean);
  
  // Create a regex pattern for all terms
  const pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi');
  
  const parts = text.split(pattern);
  
  return parts.map((part, index) => {
    const isMatch = terms.some(term => 
      part.toLowerCase() === term.toLowerCase()
    );
    
    return isMatch ? (
      <mark key={index} className="bg-yellow-200 text-yellow-900 font-medium px-0.5 rounded">
        {part}
      </mark>
    ) : (
      <span key={index}>{part}</span>
    );
  });
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Format distance with proper units
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

/**
 * Format rating with stars
 */
export function formatRating(rating: number): string {
  return '⭐'.repeat(Math.round(rating));
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

/**
 * Format number with commas
 */
export function formatNumber(num: number): string {
  return num.toLocaleString();
}

/**
 * Get category color classes
 */
export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    restaurant_cafe: 'bg-orange-100 text-orange-800',
    library_education: 'bg-blue-100 text-blue-800',
    park_recreation: 'bg-green-100 text-green-800',
    fitness_wellness: 'bg-purple-100 text-purple-800',
    arts_culture: 'bg-pink-100 text-pink-800',
    community_center: 'bg-indigo-100 text-indigo-800',
    healthcare: 'bg-red-100 text-red-800',
    retail_shopping: 'bg-yellow-100 text-yellow-800',
    coworking: 'bg-gray-100 text-gray-800'
  };
  
  return colors[category] || 'bg-gray-100 text-gray-800';
}

/**
 * Format category name for display
 */
export function formatCategory(category: string): string {
  const labels: Record<string, string> = {
    restaurant_cafe: 'Restaurant & Café',
    library_education: 'Library & Education',
    park_recreation: 'Park & Recreation',
    fitness_wellness: 'Fitness & Wellness',
    arts_culture: 'Arts & Culture',
    community_center: 'Community Center',
    healthcare: 'Healthcare',
    retail_shopping: 'Retail & Shopping',
    coworking: 'Coworking Space'
  };
  
  return labels[category] || category.replace(/_/g, ' ');
}

/**
 * Check if space is open now
 */
export function isOpenNow(hours?: any): boolean {
  if (!hours) return false;
  
  const now = new Date();
  const dayIndex = now.getDay(); // 0 = Sunday, 6 = Saturday
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = days[dayIndex];
  
  const todayHours = hours[today];
  if (!todayHours || todayHours === 'Closed') return false;
  
  // Parse hours like "9:00 AM - 5:00 PM"
  const match = todayHours.match(/(\d+):(\d+)\s*(AM|PM)\s*-\s*(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return false;
  
  const [, openHour, openMin, openPeriod, closeHour, closeMin, closePeriod] = match;
  
  // Convert to 24-hour format
  let open24 = parseInt(openHour);
  if (openPeriod.toUpperCase() === 'PM' && open24 !== 12) open24 += 12;
  if (openPeriod.toUpperCase() === 'AM' && open24 === 12) open24 = 0;
  
  let close24 = parseInt(closeHour);
  if (closePeriod.toUpperCase() === 'PM' && close24 !== 12) close24 += 12;
  if (closePeriod.toUpperCase() === 'AM' && close24 === 12) close24 = 0;
  
  const openTime = open24 * 60 + parseInt(openMin);
  const closeTime = close24 * 60 + parseInt(closeMin);
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  return currentTime >= openTime && currentTime < closeTime;
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}
