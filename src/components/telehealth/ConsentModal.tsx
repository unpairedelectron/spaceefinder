'use client';

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  AlertTriangle,
  CheckCircle,
  FileText,
  Lock,
  Users,
  Clock,
  X
} from 'lucide-react';

interface ConsentModalProps {
  sessionId: string;
  isProvider: boolean;
  participantName: string;
  providerName: string;
  clientName: string;
  onConsent: () => void;
  onCancel: () => void;
}

interface ConsentStatus {
  provider_consent: boolean;
  provider_timestamp?: string;
  client_consent: boolean;
  client_timestamp?: string;
}

export default function ConsentModal({
  sessionId,
  isProvider,
  participantName,
  providerName,
  clientName,
  onConsent,
  onCancel
}: ConsentModalProps) {
  const [hasAgreed, setHasAgreed] = useState(false);
  const [signature, setSignature] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [consentStatus, setConsentStatus] = useState<ConsentStatus | null>(null);

  React.useEffect(() => {
    fetchConsentStatus();
  }, [sessionId]);

  const fetchConsentStatus = async () => {
    try {
      const response = await fetch(`/api/telehealth/session/${sessionId}/consent`);
      if (response.ok) {
        const data = await response.json();
        setConsentStatus(data);
      }
    } catch (error) {
      console.error('Error fetching consent status:', error);
    }
  };

  const handleSubmitConsent = async () => {
    if (!hasAgreed || !signature.trim()) {
      alert('Please check the consent box and provide your signature');
      return;
    }

    if (signature.trim().toLowerCase() !== participantName.toLowerCase()) {
      alert('Signature must match your name');
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`/api/telehealth/session/${sessionId}/consent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: isProvider ? 'provider' : 'client',
          signature: signature.trim(),
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) throw new Error('Failed to submit consent');

      // Track consent in analytics
      await fetch('/api/analytics/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'consent_provided',
          metadata: { 
            session_id: sessionId,
            role: isProvider ? 'provider' : 'client',
          },
        }),
      });

      onConsent();
    } catch (error) {
      console.error('Error submitting consent:', error);
      alert('Failed to submit consent. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const bothConsented = consentStatus?.provider_consent && consentStatus?.client_consent;
  const currentUserConsented = isProvider ? consentStatus?.provider_consent : consentStatus?.client_consent;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <CardContent className="pt-6 pb-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Recording Consent</h2>
              <p className="text-gray-600">Both participants must consent before recording can begin</p>
            </div>
            <button
              onClick={onCancel}
              className="p-2 text-gray-900 hover:text-gray-600 rounded-md hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Consent Status */}
          <Card className="mb-6 border-l-4 border-l-blue-500">
            <CardContent className="pt-4 pb-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Consent Status
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-700">Provider: {providerName}</span>
                  </div>
                  {consentStatus?.provider_consent ? (
                    <Badge className="bg-green-100 text-green-800 border-green-300">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Consented
                    </Badge>
                  ) : (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                      <Clock className="w-3 h-3 mr-1" />
                      Pending
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-700">Client: {clientName}</span>
                  </div>
                  {consentStatus?.client_consent ? (
                    <Badge className="bg-green-100 text-green-800 border-green-300">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Consented
                    </Badge>
                  ) : (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                      <Clock className="w-3 h-3 mr-1" />
                      Pending
                    </Badge>
                  )}
                </div>
              </div>
              {bothConsented && (
                <div className="mt-3 p-2 bg-green-50 rounded-md">
                  <p className="text-sm text-green-800 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Both parties have consented. Recording can begin.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Already Consented */}
          {currentUserConsented ? (
            <Card className="border-l-4 border-l-green-500 mb-6">
              <CardContent className="pt-6 pb-6 text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">You have already consented</h3>
                <p className="text-gray-600 mb-1">
                  Consent provided on {new Date(isProvider ? consentStatus!.provider_timestamp! : consentStatus!.client_timestamp!).toLocaleString()}
                </p>
                {!bothConsented && (
                  <p className="text-sm text-gray-900 mt-3">
                    Waiting for the other participant to consent...
                  </p>
                )}
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Legal Text */}
              <div className="mb-6 p-6 bg-gray-50 rounded-lg border border-gray-200 max-h-64 overflow-y-auto">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Recording Consent Agreement
                </h3>
                <div className="space-y-3 text-sm text-gray-700">
                  <p>
                    By providing consent below, I acknowledge and agree to the following:
                  </p>
                  <ol className="list-decimal list-inside space-y-2 ml-2">
                    <li>
                      <strong>Recording Authorization:</strong> I authorize the recording of this telehealth session, 
                      including audio and video content.
                    </li>
                    <li>
                      <strong>Purpose of Recording:</strong> Recordings are used for medical documentation, quality 
                      assurance, and continuity of care purposes only.
                    </li>
                    <li>
                      <strong>HIPAA Compliance:</strong> All recordings are encrypted, stored securely, and protected 
                      under HIPAA regulations.
                    </li>
                    <li>
                      <strong>Access and Storage:</strong> Recordings are accessible only to authorized healthcare 
                      providers involved in my care and will be retained according to medical record retention policies.
                    </li>
                    <li>
                      <strong>Data Security:</strong> Recordings are encrypted using AES-256-GCM encryption and stored 
                      in HIPAA-compliant systems with multi-factor authentication.
                    </li>
                    <li>
                      <strong>Withdrawal of Consent:</strong> I may withdraw consent to recording at any time during 
                      the session. If I withdraw consent, the recording will stop immediately and any recorded content 
                      will be securely deleted upon request.
                    </li>
                    <li>
                      <strong>Retention Period:</strong> Session recordings will be retained for a minimum of 7 years 
                      as required by medical record regulations, then securely deleted.
                    </li>
                    <li>
                      <strong>Electronic Signature:</strong> My electronic signature below constitutes a legally binding 
                      consent equivalent to a handwritten signature.
                    </li>
                    <li>
                      <strong>Dual Consent Requirement:</strong> Recording will only commence when both the provider 
                      and client have provided explicit consent.
                    </li>
                  </ol>
                  <div className="pt-3 border-t border-gray-300 mt-4">
                    <p className="text-xs text-gray-600">
                      <strong>Privacy Rights:</strong> Under HIPAA, you have the right to access, amend, and receive 
                      an accounting of disclosures of your health information, including recordings. For questions 
                      about your privacy rights, contact our Privacy Officer.
                    </p>
                  </div>
                </div>
              </div>

              {/* Important Notice */}
              <Card className="mb-6 border-l-4 border-l-yellow-500">
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">Important Notice</h4>
                      <ul className="text-sm text-gray-700 space-y-1">
                        <li>• Both participants must consent before recording begins</li>
                        <li>• You can stop recording at any time during the session</li>
                        <li>• All recordings are encrypted and HIPAA-compliant</li>
                        <li>• Your consent is documented with a timestamp and electronic signature</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Consent Checkbox */}
              <label className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200 cursor-pointer hover:bg-blue-100 transition-colors mb-4">
                <input
                  type="checkbox"
                  checked={hasAgreed}
                  onChange={(e) => setHasAgreed(e.target.checked)}
                  className="w-5 h-5 mt-0.5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <span className="font-medium text-gray-900">
                    I have read, understood, and agree to the recording consent terms above
                  </span>
                  <p className="text-sm text-gray-600 mt-1">
                    By checking this box and providing your electronic signature, you give explicit consent 
                    to record this telehealth session.
                  </p>
                </div>
              </label>

              {/* Electronic Signature */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Lock className="w-4 h-4 inline mr-2" />
                  Electronic Signature
                </label>
                <input
                  type="text"
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder={`Type your full name: ${participantName}`}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-900 mt-1">
                  Your signature must match your name exactly: <strong>{participantName}</strong>
                </p>
              </div>

              {/* Timestamp Notice */}
              <div className="mb-6 p-3 bg-gray-100 rounded-md">
                <p className="text-sm text-gray-600 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Consent timestamp: {new Date().toLocaleString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    timeZoneName: 'short'
                  })}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={onCancel}
                  className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-md hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitConsent}
                  disabled={!hasAgreed || !signature.trim() || submitting}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      I Consent to Recording
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
