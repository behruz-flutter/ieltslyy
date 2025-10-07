"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { Suspense } from "react";

function PremiumSuccessContent() {
  const [status, setStatus] = useState<"loading" | "success" | "error" | "pending">("loading");
  const [message, setMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  
  const orderId = searchParams.get("order_id");

  useEffect(() => {
    const activatePremium = async () => {
      if (!session?.user) {
        toast.error("Please login to activate premium");
        router.push("/login?redirect=/premium/success");
        return;
      }

      if (!orderId) {
        setStatus("error");
        setMessage("Missing order information. Please contact support.");
        return;
      }

      try {
        const token = localStorage.getItem("bearer_token");
        
        // First, check if there's a completed transaction for this order
        const checkRes = await fetch(`/api/payme/check-order?order_id=${orderId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!checkRes.ok) {
          throw new Error("Failed to check order status");
        }

        const checkData = await checkRes.json();

        // If no transaction found or not completed, show pending state
        if (!checkData.transaction || checkData.transaction.state !== 2) {
          setStatus("pending");
          setMessage("Waiting for payment confirmation from Payme...");
          
          // Retry after 3 seconds (max 10 retries = 30 seconds)
          if (retryCount < 10) {
            setTimeout(() => {
              setRetryCount(prev => prev + 1);
            }, 3000);
          } else {
            setStatus("error");
            setMessage("Payment confirmation is taking longer than expected. Please check your email or contact support.");
          }
          return;
        }

        // Transaction is completed, activate premium
        const activateRes = await fetch("/api/premium/activate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            userId: session.user.id,
            transactionId: checkData.transaction.paymeTransactionId,
            amount: checkData.transaction.amount,
            durationMonths: 1,
          }),
        });

        const activateData = await activateRes.json();

        if (activateRes.ok && activateData.success) {
          setStatus("success");
          setMessage(activateData.message);
          toast.success("Premium activated successfully! 🎉");
          
          // Redirect to tests page after 3 seconds
          setTimeout(() => {
            router.push("/tests");
          }, 3000);
        } else {
          throw new Error(activateData.error || "Failed to activate premium");
        }
      } catch (error: any) {
        console.error("Premium activation error:", error);
        setStatus("error");
        setMessage(error.message || "Failed to activate premium. Please contact support.");
        toast.error("Premium activation failed");
      }
    };

    if (session?.user) {
      activatePremium();
    }
  }, [session, orderId, router, retryCount]);

  if (!session) {
    return (
      <div className="min-h-screen bg-[var(--background-light)] flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <Loader2 className="w-12 h-12 text-[var(--brand-primary)] animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (status === "loading" || status === "pending") {
    return (
      <div className="min-h-screen bg-[var(--background-light)] flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <Loader2 className="w-12 h-12 text-[var(--brand-primary)] animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">
            {status === "pending" ? "Confirming Payment..." : "Activating Premium..."}
          </h2>
          <p className="text-gray-600 mb-4">
            {message || "Please wait while we process your payment"}
          </p>
          {status === "pending" && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                This usually takes just a few seconds. Don't close this page.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="min-h-screen bg-[var(--background-light)] flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
          
          <h1 className="text-3xl font-bold mb-3">Welcome to Premium! 🎉</h1>
          <p className="text-gray-600 mb-6">{message}</p>
          
          <div className="bg-gradient-to-br from-[var(--brand-primary)] to-purple-600 text-white rounded-lg p-6 mb-6">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="w-6 h-6" />
              <h3 className="text-xl font-bold">You Now Have Access To:</h3>
            </div>
            <ul className="text-left space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-1">✓</span>
                <span>All 3 parts of Listening, Reading, Writing, and Speaking tests</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1">✓</span>
                <span>Unlimited practice for 1 month</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1">✓</span>
                <span>AI-powered instant feedback</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1">✓</span>
                <span>Detailed performance tracking</span>
              </li>
            </ul>
          </div>

          <p className="text-sm text-gray-500 mb-4">
            Redirecting to tests page in 3 seconds...
          </p>

          <button
            onClick={() => router.push("/tests")}
            className="btn-primary w-full"
          >
            Start Practicing Now
          </button>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-[var(--background-light)] flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6">
            <XCircle className="w-12 h-12 text-red-600" />
          </div>
          
          <h1 className="text-3xl font-bold mb-3">Activation Failed</h1>
          <p className="text-gray-600 mb-6">{message}</p>
          
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-amber-800">
              If you've already paid, your premium will be activated automatically. Please check back in a few minutes or contact our support team with your order ID: 
              <strong className="block mt-2">{orderId}</strong>
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => window.location.reload()}
              className="btn-primary w-full"
            >
              Try Again
            </button>
            <button
              onClick={() => router.push("/tests")}
              className="btn-secondary w-full"
            >
              Go to Tests
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default function PremiumSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[var(--background-light)] flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <Loader2 className="w-12 h-12 text-[var(--brand-primary)] animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <PremiumSuccessContent />
    </Suspense>
  );
}