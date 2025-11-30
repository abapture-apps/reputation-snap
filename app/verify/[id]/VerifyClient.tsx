'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Testimonial {
  id: string;
  user_id: number;
  client_name: string;
  testimonial_text: string;
  status: string;
  created_at: string;
  verified_at: string | null;
}

interface VerifyClientProps {
  testimonial: Testimonial;
}

export default function VerifyClient({ testimonial }: VerifyClientProps) {
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(testimonial.status === 'verified');

  const handleVerify = async () => {
    setLoading(true);

    try {
      const res = await fetch(`/api/testimonials/verify/${testimonial.id}`, {
        method: 'POST',
      });

      if (res.ok) {
        setVerified(true);
      }
    } catch (error) {
      console.error('Verification error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <Link href="/" className="text-3xl font-bold text-primary-600">
            ReputationSnap
          </Link>
          <h2 className="mt-4 text-2xl font-semibold text-gray-900">
            Testimonial Verification
          </h2>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-lg">
          {verified ? (
            <div className="text-center">
              <div className="text-6xl mb-4">✓</div>
              <h3 className="text-2xl font-bold text-green-600 mb-2">
                Already Verified!
              </h3>
              <p className="text-gray-600 mb-6">
                This testimonial has already been verified and approved.
              </p>
              <div className="bg-gray-50 p-6 rounded-lg text-left">
                <p className="text-sm text-gray-500 mb-2">From:</p>
                <p className="font-semibold text-gray-900 mb-4">{testimonial.client_name}</p>
                <p className="text-sm text-gray-500 mb-2">Testimonial:</p>
                <p className="text-gray-700">{testimonial.testimonial_text}</p>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Please review and verify this testimonial
                </h3>
                <div className="bg-gray-50 p-6 rounded-lg">
                  <p className="text-sm text-gray-500 mb-2">Client Name:</p>
                  <p className="font-semibold text-gray-900 mb-4">{testimonial.client_name}</p>
                  <p className="text-sm text-gray-500 mb-2">Testimonial:</p>
                  <p className="text-gray-700">{testimonial.testimonial_text}</p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-800">
                  By clicking "Approve", you confirm that this testimonial is accurate
                  and that you authorize its use for display purposes.
                </p>
              </div>

              <button
                onClick={handleVerify}
                disabled={loading}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Verifying...' : 'Approve & Verify'}
              </button>
            </div>
          )}
        </div>

        <div className="text-center mt-6 text-sm text-gray-600">
          Powered by <Link href="/" className="text-primary-600 hover:text-primary-700 font-medium">ReputationSnap</Link>
        </div>
      </div>
    </div>
  );
}
