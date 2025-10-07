"use client";

import { Lock, Crown, Check, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

interface PremiumPaywallProps {
  partNumber: number;
  testType: string;
}

export function PremiumPaywall({ partNumber, testType }: PremiumPaywallProps) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[var(--background-light)] py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header with gradient */}
          <div className="bg-gradient-to-r from-[var(--brand-primary)] to-purple-600 px-8 py-12 text-center text-white">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur">
              <Lock className="h-10 w-10" />
            </div>
            <h1 className="text-4xl font-bold mb-3">Part {partNumber} is Locked</h1>
            <p className="text-xl opacity-90">
              Upgrade to Premium to unlock all {testType} test parts
            </p>
          </div>

          <div className="p-8">
            {/* Current Status */}
            <div className="mb-8 rounded-xl border-2 border-gray-200 bg-gray-50 p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900">Free Plan</h3>
                <span className="rounded-full bg-gray-200 px-3 py-1 text-sm font-medium text-gray-700">
                  Current
                </span>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Access to Part 1 of all test sections</span>
                </li>
                <li className="flex items-start gap-3">
                  <Lock className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-400 line-through">Parts 2 and 3 locked</span>
                </li>
                <li className="flex items-start gap-3">
                  <Lock className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-400 line-through">Complete IELTS practice</span>
                </li>
              </ul>
            </div>

            {/* Premium Plan */}
            <div className="mb-8 rounded-xl border-2 border-[var(--brand-primary)] bg-gradient-to-br from-purple-50 to-blue-50 p-6 relative overflow-hidden">
              {/* Badge */}
              <div className="absolute -right-8 top-4 rotate-45 bg-[var(--brand-primary)] px-10 py-1 text-xs font-bold text-white">
                PREMIUM
              </div>
              
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Crown className="h-6 w-6 text-[var(--brand-primary)]" />
                  1 Month Award
                </h3>
                <div className="text-right">
                  <div className="text-3xl font-bold text-[var(--brand-primary)]">49 900.00</div>
                  <div className="text-sm text-gray-600 font-medium">UZS / month</div>
                </div>
              </div>

              <p className="text-sm font-semibold text-gray-700 mb-4">
                Full access to all test components
              </p>
              
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-[var(--brand-primary)] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-800 font-medium">Unlock all parts (1, 2, and 3) for all test types</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-[var(--brand-primary)] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-800">Complete Listening, Reading, Writing & Speaking tests</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-[var(--brand-primary)] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-800">Unlimited practice and retakes</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-[var(--brand-primary)] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-800">Detailed performance reports and feedback</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-[var(--brand-primary)] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-800">AI-powered scoring (60 seconds)</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-[var(--brand-primary)] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-800">Priority support</span>
                </li>
              </ul>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-4">
              <a
                href="https://checkout.paycom.uz/bT02OGE0NDAzNjc1NmQ0NDMzOGI2OGE1NGQ7YWMub3JkZXJJZD02OGUzYzkzYjViNjExZDVhZWQxMDZlMDc7YT00OTkwMDAwOw=="
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full rounded-full bg-green-600 px-8 py-5 text-lg font-bold text-white text-center shadow-lg hover:bg-green-700 transition-colors"
              >
                Pay with Payme - 49 900 UZS
              </a>

              <button
                onClick={() => router.back()}
                type="button"
                className="w-full rounded-full border-2 border-gray-300 px-8 py-4 text-base font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                ← Back to Part 1
              </button>
            </div>

            {/* Payment Info */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500 mb-2">
                🔒 Secure payment powered by Payme
              </p>
              <p className="text-xs text-gray-400">
                After payment, your premium access will be activated immediately
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}