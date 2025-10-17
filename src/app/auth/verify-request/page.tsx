'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';

export default function VerifyRequestPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        {/* Back Button */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back to Home</span>
        </Link>

        {/* Verification Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Account Created!
          </h1>

          <p className="text-gray-900 mb-6 text-lg">
            {email ? (
              <>
                We've sent a verification email to <strong className="text-blue-600">{email}</strong>. 
                Please check your inbox and click the confirmation link to activate your account.
              </>
            ) : (
              'Please check your email and click the confirmation link to activate your account.'
            )}
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 space-y-2">
            <div className="flex items-start gap-2 text-sm text-blue-800">
              <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <p className="text-left">
                <strong>Check your spam folder</strong> if you don't see the email in your inbox within a few minutes.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-gray-900 font-medium">
              After verifying your email, you can sign in to your account.
            </p>
            <Link
              href="/auth/signin"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Go to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
