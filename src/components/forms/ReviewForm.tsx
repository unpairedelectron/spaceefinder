'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Star, Upload, X, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface ReviewFormProps {
  spaceId: string;
  spaceName: string;
}

export default function ReviewForm({ spaceId, spaceName }: ReviewFormProps) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [accessibilityRating, setAccessibilityRating] = useState(0);
  const [safetyRating, setSafetyRating] = useState(0);
  const [inclusivityRating, setInclusivityRating] = useState(0);
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Show message if not authenticated
  if (!loading && !user) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
        <p className="text-lg font-medium text-gray-900 mb-4">
          Sign in to leave a review
        </p>
        <button
          onClick={() => router.push('/auth/signin')}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors min-h-[48px]"
        >
          Sign In
        </button>
      </div>
    );
  }

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);

    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        // In production, upload to Cloudinary or your image service
        // For now, create a data URL
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      setPhotos([...photos, ...uploadedUrls].slice(0, 5)); // Max 5 photos
    } catch (err) {
      setError('Failed to upload photos. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    if (comment.trim().length < 10) {
      setError('Review must be at least 10 characters');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spaceId,
          rating,
          title: title.trim() || null,
          comment: comment.trim(),
          accessibilityRating: accessibilityRating || null,
          safetyRating: safetyRating || null,
          inclusivityRating: inclusivityRating || null,
          photos: photos.length > 0 ? photos : null,
          visitDate: new Date().toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit review');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(`/spaces/${spaceId}`);
        router.refresh();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8 text-green-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Review Submitted!
        </h3>
        <p className="text-lg text-gray-600 mb-4">
          Thank you for sharing your experience. Your review will be visible after moderation.
        </p>
        <p className="text-sm text-gray-900">Redirecting...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Write a Review for {spaceName}
        </h2>
        <p className="text-base text-gray-600">
          Share your experience to help others in the community
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-base">{error}</p>
        </div>
      )}

      {/* Overall Rating */}
      <div>
        <label className="block text-lg font-semibold text-gray-900 mb-2">
          Overall Rating <span className="text-red-500">*</span>
        </label>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="transition-colors min-h-[48px] min-w-[48px] flex items-center justify-center"
              aria-label={`Rate ${star} stars`}
            >
              <Star
                className={`w-10 h-10 ${
                  star <= (hoverRating || rating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-lg font-medium text-gray-700">
            {rating > 0 ? `${rating} / 5` : 'Select rating'}
          </span>
        </div>
      </div>

      {/* Review Title */}
      <div>
        <label htmlFor="title" className="block text-base font-medium text-gray-900 mb-2">
          Review Title (Optional)
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Sum up your experience"
          maxLength={100}
          className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent min-h-[48px]"
        />
      </div>

      {/* Review Comment */}
      <div>
        <label htmlFor="comment" className="block text-base font-medium text-gray-900 mb-2">
          Your Review <span className="text-red-500">*</span>
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience... (minimum 10 characters)"
          rows={6}
          required
          minLength={10}
          className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
        />
        <p className="text-sm text-gray-900 mt-1">
          {comment.length} / 500 characters
        </p>
      </div>

      {/* Category Ratings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-base font-medium text-gray-900 mb-2">
            Accessibility
          </label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setAccessibilityRating(star)}
                className="transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <Star
                  className={`w-6 h-6 ${
                    star <= accessibilityRating
                      ? 'fill-blue-400 text-blue-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-base font-medium text-gray-900 mb-2">
            Safety
          </label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setSafetyRating(star)}
                className="transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <Star
                  className={`w-6 h-6 ${
                    star <= safetyRating
                      ? 'fill-green-400 text-green-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-base font-medium text-gray-900 mb-2">
            Inclusivity
          </label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setInclusivityRating(star)}
                className="transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <Star
                  className={`w-6 h-6 ${
                    star <= inclusivityRating
                      ? 'fill-purple-400 text-purple-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Photo Upload */}
      <div>
        <label className="block text-base font-medium text-gray-900 mb-2">
          Add Photos (Optional)
        </label>
        <div className="flex flex-wrap gap-4">
          {photos.map((photo, index) => (
            <div key={index} className="relative">
              <img
                src={photo}
                alt={`Upload ${index + 1}`}
                className="w-24 h-24 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => removePhoto(index)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}

          {photos.length < 5 && (
            <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-indigo-500 transition-colors">
              {uploading ? (
                <Loader2 className="w-6 h-6 text-gray-900 animate-spin" />
              ) : (
                <Upload className="w-6 h-6 text-gray-900" />
              )}
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          )}
        </div>
        <p className="text-sm text-gray-900 mt-2">
          Upload up to 5 photos (JPG, PNG, max 5MB each)
        </p>
      </div>

      {/* Submit Button */}
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={submitting || rating === 0 || comment.trim().length < 10}
          className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors min-h-[48px] flex items-center justify-center gap-2 text-lg"
        >
          {submitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Submitting...
            </>
          ) : (
            'Submit Review'
          )}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          disabled={submitting}
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 transition-colors min-h-[48px]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
