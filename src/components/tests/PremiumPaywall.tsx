"use client";

import { Lock, Zap, CheckCircle2, CreditCard } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";

interface PremiumPaywallProps {
  partNumber: number;
  testType: "listening" | "reading" | "writing" | "speaking";
}

export function PremiumPaywall({ partNumber, testType }: PremiumPaywallProps) {
  const router = useRouter();
  const { data: session } = useSession();

  const handlePayment = () => {
    // Check authentication
    if (!session) {
      toast.error("Please login to purchase premium");
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    // Direct link to Payme checkout
    const paymentUrl = "https://checkout.paycom.uz/bT02OGE0NDAzNjc1NmQ0NDMzOGI2OGE1NGQ7YWMub3JkZXJJZD02OGUzYzkzYjViNjExZDVhZWQxMDZlMDc7YT00OTkwMDAwOw==";
    
    const isInIframe = window.self !== window.top;
    if (isInIframe) {
      window.parent.postMessage(
        { type: "OPEN_EXTERNAL_URL", data: { url: paymentUrl } },
        "*"
      );
    } else {
      window.open(paymentUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background-light)] py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Lock Icon */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full">
              <Lock className="w-10 h-10 text-amber-600" />
            </div>
          </div>

          {/* Heading */}
          <h2 className="text-3xl font-bold text-center mb-3">
            Unlock Part {partNumber}
          </h2>
          <p className="text-center text-gray-600 mb-8">
            Get premium access to complete all parts of {testType} tests
          </p>

          {/* What's Included */}
          <div className="bg-gradient-to-br from-[var(--brand-primary)] to-purple-600 text-white rounded-lg p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-6 h-6" />
              <h3 className="text-xl font-bold">Premium Features</h3>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>Access to all 3 parts of every test section</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>Unlimited practice for Listening, Reading, Writing, and Speaking</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>Get instant AI feedback and detailed scores</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>Track your progress and improvement over time</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>Full access for 1 month from purchase date</span>
              </li>
            </ul>
          </div>

          {/* Pricing */}
          <div className="bg-[var(--background-light)] rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-lg font-bold text-gray-900">1 Month Premium</h4>
                <p className="text-sm text-gray-600">Full access to all test parts</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-[var(--brand-primary)]">49,900</div>
                <div className="text-sm text-gray-600">UZS / month</div>
              </div>
            </div>
            <div className="border-t border-gray-300 pt-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span>Automatically expires after 1 month</span>
              </div>
            </div>
          </div>

          {/* Payment Button */}
          <button
            onClick={handlePayment}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-[var(--brand-primary)] to-purple-600 text-white font-bold py-4 px-6 rounded-full hover:opacity-90 transition-opacity text-lg"
          >
            <CreditCard className="w-6 h-6" />
            <span>Pay with Payme</span>
          </button>

          {/* Info Text */}
          <p className="text-center text-sm text-gray-500 mt-4">
            Secure payment powered by Payme. You'll be redirected to complete your purchase.
          </p>

          {/* Free Part Notice */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800 text-center">
              💡 <strong>Part 1 is free!</strong> You can practice Part 1 of all tests without payment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}