'use client';

import { useState } from 'react';
import { Star, Upload, X, Camera, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ACCESSIBILITY_FEATURES,
  INCLUSION_FEATURES,
  NEURODIVERSITY_FEATURES,
  SAFETY_FEATURES,
  RATING_CATEGORIES
} from '@/lib/constants/safeSpaces';
import type { AccessibilityFeature, InclusionFeature, NeurodiversityFeature, SafetyFeature } from '@/types/safeSpace';

export default function WriteReviewPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [overallRating, setOverallRating] = useState(0);
  const [categoryRatings, setCategoryRatings] = useState({
    accessibility: 0,
    staffBehavior: 0,
    cleanliness: 0,
    safetyFeeling: 0,
    inclusivity: 0,
    sensoryComfort: 0
  });

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitWith, setVisitWith] = useState<'solo' | 'family' | 'friends' | 'date' | 'business'>('solo');
  const [visitPurpose, setVisitPurpose] = useState<'meal' | 'work' | 'social' | 'quiet_time' | 'other'>('meal');
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Feature Confirmations
  const [confirmedAccessibility, setConfirmedAccessibility] = useState<AccessibilityFeature[]>([]);
  const [confirmedInclusion, setConfirmedInclusion] = useState<InclusionFeature[]>([]);
  const [confirmedNeurodiversity, setConfirmedNeurodiversity] = useState<NeurodiversityFeature[]>([]);
  const [confirmedSafety, setConfirmedSafety] = useState<SafetyFeature[]>([]);

  // Photo Upload
  const [photos, setPhotos] = useState<File[]>([]);

  const handleCategoryRating = (category: keyof typeof categoryRatings, rating: number) => {
    setCategoryRatings(prev => ({ ...prev, [category]: rating }));
  };

  const toggleFeature = <T extends string>(
    feature: T,
    currentList: T[],
    setList: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    if (currentList.includes(feature)) {
      setList(currentList.filter(f => f !== feature));
    } else {
      setList([...currentList, feature]);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setPhotos(prev => [...prev, ...files].slice(0, 5)); // Max 5 photos
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validation
      if (overallRating === 0) {
        alert('Please provide an overall rating');
        setIsSubmitting(false);
        return;
      }

      if (Object.values(categoryRatings).some(rating => rating === 0)) {
        alert('Please rate all categories');
        setIsSubmitting(false);
        return;
      }

      if (!visitDate) {
        alert('Please select your visit date');
        setIsSubmitting(false);
        return;
      }

      // Prepare review data
      const reviewData = {
        space_id: params.id,
        rating: overallRating,
        category_ratings: categoryRatings,
        title: title || 'Review',
        comment: content,
        visit_date: visitDate,
        visit_with: visitWith,
        visit_purpose: visitPurpose,
        is_anonymous: isAnonymous,
        confirmed_features: {
          accessibility: confirmedAccessibility,
          inclusion: confirmedInclusion,
          neurodiversity: confirmedNeurodiversity,
          safety: confirmedSafety
        }
      };

      // TODO: Handle photo upload to Cloudinary if photos exist
      // For now, we'll submit without photos
      if (photos.length > 0) {
        console.log(`${photos.length} photos ready for upload to Cloudinary`);
        // Cloudinary upload would go here
      }

      // Submit review to API
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to submit review');
      }

      const result = await response.json();
      console.log('Review submitted:', result);

      alert('Review submitted successfully! Thank you for your feedback.');
      router.push(`/spaces/${params.id}`);
    } catch (error) {
      console.error('Error submitting review:', error);
      alert(error instanceof Error ? error.message : 'Failed to submit review. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href={`/spaces/${params.id}`}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Space</span>
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Share Your Experience
          </h1>
          <p className="text-lg text-gray-600">
            Help others know what to expect at this space
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Overall Rating */}
          <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Overall Rating <span className="text-red-600">*</span>
            </h2>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setOverallRating(rating)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-12 h-12 ${
                      rating <= overallRating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
              {overallRating > 0 && (
                <span className="ml-4 text-2xl font-bold text-gray-900">
                  {overallRating}.0
                </span>
              )}
            </div>
          </div>

          {/* Category Ratings */}
          <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Category Ratings <span className="text-red-600">*</span>
            </h2>
            <div className="space-y-6">
              {Object.entries(RATING_CATEGORIES).map(([key, category]) => (
                <div key={key}>
                  <div className="flex items-center justify-between mb-2">
                    <label className="font-medium text-gray-900">
                      {category.label}
                    </label>
                    {categoryRatings[key as keyof typeof categoryRatings] > 0 && (
                      <span className="text-lg font-bold text-gray-900">
                        {categoryRatings[key as keyof typeof categoryRatings]}.0
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{category.question}</p>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => handleCategoryRating(key as keyof typeof categoryRatings, rating)}
                        className="transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            rating <= categoryRatings[key as keyof typeof categoryRatings]
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Visit Details */}
          <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Visit Details <span className="text-red-600">*</span>
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  When did you visit?
                </label>
                <input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Who were you with?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(['solo', 'family', 'friends', 'date', 'business'] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setVisitWith(option)}
                      className={`px-4 py-2 rounded-lg font-medium text-sm capitalize transition-colors ${
                        visitWith === option
                          ? 'bg-primary-blue text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  What was your purpose?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(['meal', 'work', 'social', 'quiet_time', 'other'] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setVisitPurpose(option)}
                      className={`px-4 py-2 rounded-lg font-medium text-sm capitalize transition-colors ${
                        visitPurpose === option
                          ? 'bg-primary-blue text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {option.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Feature Confirmations */}
          <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Feature Confirmation
            </h2>
            <p className="text-gray-600 mb-6">
              Which features did you experience? (Select all that apply)
            </p>

            <div className="space-y-6">
              {/* Accessibility */}
              <FeatureCheckboxGroup
                title="Accessibility"
                color="text-primary-blue"
                bgColor="bg-blue-50"
                features={ACCESSIBILITY_FEATURES}
                selectedFeatures={confirmedAccessibility}
                onToggle={(feature) => toggleFeature(feature as AccessibilityFeature, confirmedAccessibility, setConfirmedAccessibility)}
              />

              {/* Inclusion */}
              <FeatureCheckboxGroup
                title="Identity & Inclusion"
                color="text-primary-purple"
                bgColor="bg-purple-50"
                features={INCLUSION_FEATURES}
                selectedFeatures={confirmedInclusion}
                onToggle={(feature) => toggleFeature(feature as InclusionFeature, confirmedInclusion, setConfirmedInclusion)}
              />

              {/* Neurodiversity */}
              <FeatureCheckboxGroup
                title="Neurodiversity Support"
                color="text-primary-green"
                bgColor="bg-green-50"
                features={NEURODIVERSITY_FEATURES}
                selectedFeatures={confirmedNeurodiversity}
                onToggle={(feature) => toggleFeature(feature as NeurodiversityFeature, confirmedNeurodiversity, setConfirmedNeurodiversity)}
              />

              {/* Safety */}
              <FeatureCheckboxGroup
                title="Safety & Comfort"
                color="text-caution-orange"
                bgColor="bg-orange-50"
                features={SAFETY_FEATURES}
                selectedFeatures={confirmedSafety}
                onToggle={(feature) => toggleFeature(feature as SafetyFeature, confirmedSafety, setConfirmedSafety)}
              />
            </div>
          </div>

          {/* Written Review */}
          <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Write Your Review
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What stood out most?"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue"
                  maxLength={100}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Detailed review (optional but helpful)
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Share specific experiences... What worked well? What could be improved? Would you recommend to others?"
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue resize-none"
                  maxLength={1000}
                />
                <p className="text-sm text-gray-500 mt-1">
                  {content.length}/1000 characters
                </p>
              </div>
            </div>
          </div>

          {/* Photo Upload */}
          <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Upload Photos (Optional)
            </h2>
            <p className="text-gray-600 mb-4">
              Show the space's features (Max 5 photos)
            </p>

            <div className="space-y-4">
              {photos.length < 5 && (
                <label className="flex items-center justify-center gap-3 border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:border-primary-blue hover:bg-blue-50 transition-colors">
                  <Camera className="w-6 h-6 text-gray-400" />
                  <span className="font-medium text-gray-600">
                    Click to upload photos
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              )}

              {photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={URL.createObjectURL(photo)}
                        alt={`Upload ${index + 1}`}
                        className="w-full h-40 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Privacy Options */}
          <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
            <div className="space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="mt-1 w-4 h-4 text-primary-blue border-gray-300 rounded focus:ring-primary-blue"
                />
                <div>
                  <span className="font-medium text-gray-900">Post anonymously</span>
                  <p className="text-sm text-gray-600">
                    Your review will be attributed to "Anonymous User"
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-primary-blue text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
            <Link
              href={`/spaces/${params.id}`}
              className="flex-1 sm:flex-none border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-lg font-semibold hover:bg-gray-50 transition-colors text-center"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

// Feature Checkbox Group Component
interface FeatureCheckboxGroupProps {
  title: string;
  color: string;
  bgColor: string;
  features: Record<string, any>;
  selectedFeatures: string[];
  onToggle: (feature: string) => void;
}

function FeatureCheckboxGroup({
  title,
  color,
  bgColor,
  features,
  selectedFeatures,
  onToggle
}: FeatureCheckboxGroupProps) {
  return (
    <div>
      <h3 className={`font-semibold ${color} mb-3`}>{title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {Object.values(features).map((feature: any) => (
          <label
            key={feature.id}
            className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
              selectedFeatures.includes(feature.id)
                ? `${bgColor} border-2 ${color.replace('text-', 'border-')}`
                : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
            }`}
          >
            <input
              type="checkbox"
              checked={selectedFeatures.includes(feature.id)}
              onChange={() => onToggle(feature.id)}
              className={`mt-0.5 w-4 h-4 border-gray-300 rounded focus:ring-2`}
            />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-gray-900 text-sm">{feature.label}</div>
              <div className="text-xs text-gray-600 mt-0.5">{feature.description}</div>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
