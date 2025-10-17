/**
 * User Contribution UI Component
 * 
 * Allow users to verify features, submit reviews, and contribute to consensus
 */

'use client';

import { useState } from 'react';
import { ThumbsUp, ThumbsDown, HelpCircle, Star, Send } from 'lucide-react';

interface FeatureVerificationProps {
  businessId: string;
  businessName: string;
  features: string[];
  userId: string;
  onVerificationSubmit?: (feature: string, confirmation: 'confirmed' | 'denied' | 'unsure') => void;
}

export function FeatureVerificationPanel({
  businessId,
  businessName,
  features,
  userId,
  onVerificationSubmit,
}: FeatureVerificationProps) {
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<Set<string>>(new Set());

  const handleVerify = async (feature: string, confirmation: 'confirmed' | 'denied' | 'unsure') => {
    setSubmitting(feature);

    try {
      const response = await fetch('/api/contributions/verify-feature', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          businessId,
          feature,
          confirmation,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSubmitted(prev => new Set([...prev, feature]));
        if (onVerificationSubmit) {
          onVerificationSubmit(feature, confirmation);
        }
      }
    } catch (error) {
      console.error('Verification error:', error);
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div style={{
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      border: '2px solid #e5e7eb'
    }}>
      <h3 style={{
        fontSize: '20px',
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: '16px'
      }}>
        Help Verify Features for {businessName}
      </h3>

      <p style={{
        color: '#666666',
        marginBottom: '20px',
        fontSize: '14px'
      }}>
        Your input helps others! Confirm or deny these AI-detected features:
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {features.map(feature => (
          <div
            key={feature}
            style={{
              backgroundColor: submitted.has(feature) ? '#d1fae5' : '#f9fafb',
              borderRadius: '8px',
              padding: '16px',
              border: '2px solid',
              borderColor: submitted.has(feature) ? '#10b981' : '#e5e7eb'
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#000000'
              }}>
                {feature}
              </span>

              {submitted.has(feature) ? (
                <span style={{
                  color: '#10b981',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  ✓ Verified
                </span>
              ) : (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => handleVerify(feature, 'confirmed')}
                    disabled={submitting === feature}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: '#10b981',
                      color: '#ffffff',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      cursor: submitting === feature ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      opacity: submitting === feature ? 0.6 : 1
                    }}
                  >
                    <ThumbsUp size={16} />
                    Confirm
                  </button>

                  <button
                    onClick={() => handleVerify(feature, 'denied')}
                    disabled={submitting === feature}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: '#ef4444',
                      color: '#ffffff',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      cursor: submitting === feature ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      opacity: submitting === feature ? 0.6 : 1
                    }}
                  >
                    <ThumbsDown size={16} />
                    Deny
                  </button>

                  <button
                    onClick={() => handleVerify(feature, 'unsure')}
                    disabled={submitting === feature}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: '2px solid #9ca3af',
                      backgroundColor: '#ffffff',
                      color: '#000000',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      cursor: submitting === feature ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      opacity: submitting === feature ? 0.6 : 1
                    }}
                  >
                    <HelpCircle size={16} />
                    Unsure
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface SafetyReviewFormProps {
  businessId: string;
  businessName: string;
  userId: string;
  onReviewSubmit?: () => void;
}

export function SafetyReviewForm({
  businessId,
  businessName,
  userId,
  onReviewSubmit,
}: SafetyReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [safetyRatings, setSafetyRatings] = useState({
    physical: 3,
    sensory: 3,
    inclusion: 3,
    security: 3,
  });
  const [wouldRecommend, setWouldRecommend] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0 || !reviewText.trim()) {
      alert('Please provide a rating and review text');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/contributions/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          businessId,
          rating,
          reviewText,
          language: 'en',
          safetyAspects: safetyRatings,
          wouldRecommend,
          visitDate: new Date().toISOString(),
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSubmitted(true);
        if (onReviewSubmit) {
          onReviewSubmit();
        }
      }
    } catch (error) {
      console.error('Review submission error:', error);
      alert('Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div style={{
        backgroundColor: '#d1fae5',
        borderRadius: '12px',
        padding: '32px',
        textAlign: 'center',
        border: '2px solid #10b981'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>✓</div>
        <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#000000', marginBottom: '8px' }}>
          Thank You!
        </h3>
        <p style={{ color: '#666666', fontSize: '16px' }}>
          Your safety review has been submitted and will help others make informed decisions.
        </p>
      </div>
    );
  }

  return (
    <div style={{
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      border: '2px solid #e5e7eb'
    }}>
      <h3 style={{
        fontSize: '20px',
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: '16px'
      }}>
        Submit a Safety Review for {businessName}
      </h3>

      {/* Overall Rating */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', color: '#000000', fontWeight: 'bold', marginBottom: '8px' }}>
          Overall Rating *
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              onClick={() => setRating(star)}
              style={{
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                padding: '4px'
              }}
            >
              <Star
                size={32}
                fill={star <= rating ? '#fbbf24' : 'none'}
                stroke={star <= rating ? '#fbbf24' : '#9ca3af'}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Review Text */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', color: '#000000', fontWeight: 'bold', marginBottom: '8px' }}>
          Your Experience *
        </label>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          placeholder="Share your experience about accessibility, safety, and inclusivity..."
          style={{
            width: '100%',
            minHeight: '120px',
            padding: '12px',
            borderRadius: '8px',
            border: '2px solid #000000',
            fontSize: '14px',
            color: '#000000',
            fontFamily: 'inherit',
            resize: 'vertical'
          }}
        />
      </div>

      {/* Safety Aspect Ratings */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', color: '#000000', fontWeight: 'bold', marginBottom: '12px' }}>
          Safety Aspects (1-5)
        </label>
        
        {Object.entries(safetyRatings).map(([aspect, value]) => (
          <div key={aspect} style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ color: '#000000', fontSize: '14px', fontWeight: '600' }}>
                {aspect.charAt(0).toUpperCase() + aspect.slice(1)}
              </span>
              <span style={{ color: '#000000', fontSize: '14px', fontWeight: 'bold' }}>
                {value}/5
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={value}
              onChange={(e) => setSafetyRatings(prev => ({
                ...prev,
                [aspect]: parseInt(e.target.value)
              }))}
              style={{ width: '100%' }}
            />
          </div>
        ))}
      </div>

      {/* Would Recommend */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer'
        }}>
          <input
            type="checkbox"
            checked={wouldRecommend}
            onChange={(e) => setWouldRecommend(e.target.checked)}
            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
          />
          <span style={{ color: '#000000', fontSize: '14px', fontWeight: '600' }}>
            I would recommend this place to others
          </span>
        </label>
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={submitting || rating === 0 || !reviewText.trim()}
        style={{
          width: '100%',
          padding: '14px',
          borderRadius: '8px',
          border: 'none',
          backgroundColor: submitting ? '#9ca3af' : '#2563eb',
          color: '#ffffff',
          fontSize: '16px',
          fontWeight: 'bold',
          cursor: submitting ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px'
        }}
      >
        <Send size={20} />
        {submitting ? 'Submitting...' : 'Submit Review'}
      </button>
    </div>
  );
}
