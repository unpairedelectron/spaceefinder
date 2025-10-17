'use client';

/**
 * Forum List Component
 * 
 * Features:
 * - Category cards with activity indicators
 * - Search and filter
 * - Trending topics
 * - Real-time post counts
 * - Skeleton loading states
 */

import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Users, 
  Clock, 
  TrendingUp,
  Search,
  Filter,
  Flame,
  Star,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SkeletonCard } from '@/components/ui/skeleton';
import { cn, formatRelativeTime } from '@/lib/utils';
import ForumCategoryCard from './ForumCategoryCard';

interface ForumCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  postCount: number;
  memberCount?: number;
  lastPostDate?: string;
  isHot?: boolean;
  isNew?: boolean;
}

const CATEGORIES: ForumCategory[] = [
  {
    id: 'mental-health',
    name: 'Mental Health Support',
    description: 'Share experiences and find support for mental health challenges',
    icon: '🧠',
    postCount: 0,
    memberCount: 1250,
    isHot: true,
  },
  {
    id: 'lgbtq-healthcare',
    name: 'LGBTQ+ Healthcare',
    description: 'Discussions about inclusive healthcare for LGBTQ+ individuals',
    icon: '🏳️‍🌈',
    postCount: 0,
    memberCount: 890,
    isHot: true,
  },
  {
    id: 'disability-access',
    name: 'Disability & Accessibility',
    description: 'Information and support for disability-related healthcare',
    icon: '♿',
    postCount: 0,
    memberCount: 670,
  },
  {
    id: 'general-wellness',
    name: 'General Wellness',
    description: 'Overall health, wellness, and self-care discussions',
    icon: '💚',
    postCount: 0,
    memberCount: 1540,
  },
  {
    id: 'provider-reviews',
    name: 'Provider Reviews',
    description: 'Share experiences with healthcare providers',
    icon: '⭐',
    postCount: 0,
    memberCount: 980,
    isNew: true,
  },
  {
    id: 'resources',
    name: 'Resources & Information',
    description: 'Share helpful resources and information',
    icon: '📚',
    postCount: 0,
    memberCount: 1120,
  },
];

export default function ForumList() {
  const [categories, setCategories] = useState<ForumCategory[]>(CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOption, setFilterOption] = useState<'all' | 'hot' | 'new'>('all');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/community/posts?limit=1000');
      if (!response.ok) throw new Error('Failed to fetch posts');
      
      const data = await response.json();
      
      // Count posts per category
      const categoryCounts: Record<string, number> = {};
      data.posts?.forEach((post: any) => {
        categoryCounts[post.category] = (categoryCounts[post.category] || 0) + 1;
      });

      // Update categories with counts
      const updatedCategories = CATEGORIES.map(cat => ({
        ...cat,
        postCount: categoryCounts[cat.id] || 0,
      }));

      setCategories(updatedCategories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = categories.filter(cat => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesName = cat.name.toLowerCase().includes(query);
      const matchesDesc = cat.description.toLowerCase().includes(query);
      if (!matchesName && !matchesDesc) return false;
    }
    
    // Type filter
    if (filterOption === 'hot' && !cat.isHot) return false;
    if (filterOption === 'new' && !cat.isNew) return false;
    
    return true;
  });

  const totalPosts = categories.reduce((sum, cat) => sum + cat.postCount, 0);
  const totalMembers = categories.reduce((sum, cat) => sum + (cat.memberCount || 0), 0);
  const totalCategories = categories.length;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="h-10 bg-gray-200 rounded w-64 mb-3 animate-pulse"></div>
          <div className="h-6 bg-gray-200 rounded w-96 animate-pulse"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white rounded-2xl shadow-md animate-pulse"></div>
          ))}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Header */}
      <div className="mb-8 text-center animate-in fade-in slide-in-from-top-4 duration-500">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
          Community Forums
        </h1>
        <p className="text-xl text-gray-600">
          Connect with others, share experiences, and find support
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl shadow-lg p-6 border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-700 mb-1">Total Posts</p>
              <p className="text-4xl font-bold text-blue-900">{totalPosts.toLocaleString()}</p>
              <p className="text-xs text-blue-600 mt-1">Across all forums</p>
            </div>
            <div className="p-4 bg-blue-500 rounded-xl shadow-md">
              <MessageSquare className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl shadow-lg p-6 border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-700 mb-1">Active Members</p>
              <p className="text-4xl font-bold text-purple-900">{totalMembers.toLocaleString()}</p>
              <p className="text-xs text-purple-600 mt-1">Community members</p>
            </div>
            <div className="p-4 bg-purple-500 rounded-xl shadow-md">
              <Users className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl shadow-lg p-6 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-700 mb-1">Categories</p>
              <p className="text-4xl font-bold text-green-900">{totalCategories}</p>
              <p className="text-xs text-green-600 mt-1">Topics to explore</p>
            </div>
            <div className="p-4 bg-green-500 rounded-xl shadow-md">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Search forums by name or topic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={Search}
                className="w-full"
              />
            </div>
            
            {/* Filter Buttons */}
            <div className="flex gap-2">
              <Button
                variant={filterOption === 'all' ? 'primary' : 'outline'}
                size="md"
                onClick={() => setFilterOption('all')}
              >
                All
              </Button>
              <Button
                variant={filterOption === 'hot' ? 'primary' : 'outline'}
                size="md"
                onClick={() => setFilterOption('hot')}
                icon={Flame}
              >
                Hot
              </Button>
              <Button
                variant={filterOption === 'new' ? 'primary' : 'outline'}
                size="md"
                onClick={() => setFilterOption('new')}
                icon={Star}
              >
                New
              </Button>
            </div>
          </div>
          
          {/* Active Filter Info */}
          {(searchQuery || filterOption !== 'all') && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                Showing <span className="font-semibold text-gray-900">{filteredCategories.length}</span> of {totalCategories} forums
                {searchQuery && ` matching "${searchQuery}"`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Categories Grid */}
      {filteredCategories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500 delay-500">
          {filteredCategories.map((category) => (
            <ForumCategoryCard key={category.id} category={category} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 animate-in fade-in zoom-in-95 duration-300">
          <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="w-16 h-16 text-gray-900" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">No Forums Found</h3>
          <p className="text-gray-600 mb-6">
            Try adjusting your search or filters
          </p>
          <Button
            variant="outline"
            size="lg"
            onClick={() => {
              setSearchQuery('');
              setFilterOption('all');
            }}
          >
            Clear Filters
          </Button>
        </div>
      )}

      {/* Help Section */}
      <div className="mt-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-xl p-8 text-white animate-in fade-in slide-in-from-bottom-4 duration-500 delay-700">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1">
            <h3 className="text-2xl font-bold mb-2">Need Help Getting Started?</h3>
            <p className="text-blue-100">
              Learn about our community guidelines and how to make the most of the forums
            </p>
          </div>
          <Button
            variant="secondary"
            size="lg"
            icon={ArrowRight}
            onClick={() => window.location.href = '/community/guidelines'}
          >
            View Guidelines
          </Button>
        </div>
      </div>
    </div>
  );
}
