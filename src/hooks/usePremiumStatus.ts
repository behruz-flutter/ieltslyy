"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";

interface PremiumStatus {
  hasPremium: boolean;
  expiresAt: number | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function usePremiumStatus(): PremiumStatus {
  const { data: session, isPending: isSessionLoading } = useSession();
  const [hasPremium, setHasPremium] = useState(false);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPremiumStatus = async () => {
    if (!session?.user) {
      setHasPremium(false);
      setExpiresAt(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const token = localStorage.getItem("bearer_token");
      const response = await fetch("/api/premium/status", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch premium status");
      }

      const data = await response.json();
      setHasPremium(data.isPremium);
      setExpiresAt(data.expiresAt);
    } catch (err) {
      console.error("Error fetching premium status:", err);
      setError(err instanceof Error ? err.message : "Unknown error");
      setHasPremium(false);
      setExpiresAt(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isSessionLoading) {
      fetchPremiumStatus();
    }
  }, [session?.user, isSessionLoading]);

  return {
    hasPremium,
    expiresAt,
    isLoading: isLoading || isSessionLoading,
    error,
    refetch: fetchPremiumStatus,
  };
}