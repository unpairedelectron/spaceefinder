'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Star, MapPin, Heart, Loader2, TrendingUp } from 'lucide-react';
import { blurDataURLs } from '@/lib/image-blur';

interface Space {
  id: string;
  name: string;
  category: string;
  address: string;
  city: string;
  state: string;
  average_rating: number;
  review_count: number;
  photos: string[] | null;
  accessibility_features: string[] | null;
  inclusivity_features: string[] | null;
}

export default function FeaturedSpaces() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFeaturedSpaces();
  }, []);

  const fetchFeaturedSpaces = async () => {
    try {
      const response = await fetch('/api/spaces/featured?limit=6');
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch spaces');
      }

      setSpaces(data.spaces || []);
    } catch (err) {
      console.error('Error fetching featured spaces:', err);
      setError(err instanceof Error ? err.message : 'Failed to load spaces');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 sm:py-20 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <p className="text-lg text-gray-600">Loading featured spaces...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error || spaces.length === 0) {
    return (
      <section className="py-16 sm:py-20 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
              Featured Safe Spaces
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              {error || 'No featured spaces available yet. Check back soon!'}
            </p>
            <Link
              href="/spaces"
              className="inline-block bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors min-h-[56px]"
            >
              Browse All Spaces
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 sm:py-20 md:py-24 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full mb-4">
            <TrendingUp className="w-5 h-5" />
            <span className="font-semibold">Featured Spaces</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Top-Rated Safe Spaces
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
            Community-verified spaces that consistently provide welcoming and inclusive experiences
          </p>
        </div>

        {/* Spaces Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-7xl mx-auto">
          {spaces.map((space) => (
            <Link
              key={space.id}
              href={`/spaces/${space.id}`}
              className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden"
            >
              {/* Image */}
              <div className="relative h-48 sm:h-56 bg-gradient-to-br from-blue-100 to-purple-100 overflow-hidden">
                {space.photos && space.photos.length > 0 ? (
                  <Image
                    src={space.photos[0]}
                    alt={space.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                    placeholder="blur"
                    blurDataURL={blurDataURLs.space}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Heart className="w-16 h-16 text-blue-300" />
                  </div>
                )}
                
                {/* Rating Badge */}
                <div className="absolute top-4 right-4 bg-white rounded-lg px-3 py-1 shadow-lg flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold text-gray-900">
                    {space.average_rating?.toFixed(1) || '5.0'}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 sm:p-6">
                {/* Category Badge */}
                <span className="inline-block text-xs sm:text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full mb-3">
                  {space.category || 'Safe Space'}
                </span>

                {/* Name */}
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
                  {space.name}
                </h3>

                {/* Location */}
                <div className="flex items-start gap-2 text-sm sm:text-base text-gray-600 mb-4">
                  <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span className="line-clamp-2">
                    {space.address}, {space.city}, {space.state}
                  </span>
                </div>

                {/* Features */}
                {(space.accessibility_features || space.inclusivity_features) && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {space.accessibility_features?.slice(0, 2).map((feature, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded"
                      >
                        {feature}
                      </span>
                    ))}
                    {space.inclusivity_features?.slice(0, 2).map((feature, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                )}

                {/* Reviews Count */}
                <div className="text-sm text-gray-900 border-t pt-3">
                  {space.review_count || 0} {space.review_count === 1 ? 'review' : 'reviews'}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Link
            href="/spaces"
            className="inline-block bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors text-lg min-h-[56px] shadow-lg hover:shadow-xl"
          >
            View All Spaces
          </Link>
        </div>
      </div>
    </section>
  );
}
