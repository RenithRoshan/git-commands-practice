"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import Spinner from "@/app/ui/components/Spinner";
import StarterPlanClient from "./StarterPlanClient";
import { StarterPlanResponse } from "@/types/e-NACHStarterPlan";
import { useAuth } from "@/context/AuthContext";

export default function StarterPlanPage() {
  const [starterPlan, setStarterPlan] = useState<StarterPlanResponse>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  const searchParams = useSearchParams();
  const bizIdParam = searchParams.get("bizId");
  const codeParam = searchParams.get("code");
  // Present when changing a live subscription: a new bank mandate, maybe for another plan
  const subscIdParam = searchParams.get("subscId");

  const loadStarterPlan = async () => {
    try {
      const res = subscIdParam
        ? await fetch("/api/subscription/change", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              bizId: Number(bizIdParam),
              subscId: Number(subscIdParam),
              code: codeParam,
            }),
          })
        : await fetch("/api/e-nach/init", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              bizId: bizIdParam,
              code: codeParam,
            }),
          });
      if (!res.ok) {
        // Show the API's reason, e.g. "Plan already subscribed"
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to load Starter plan");
      }
      const data: StarterPlanResponse = await res.json();
      setStarterPlan(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && !isAuthenticated && user === null) {
      router.back();
    } else {
      loadStarterPlan();
    }
  }, [user, isAuthenticated]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-100">
        <div className="h-20 w-40 rounded-md shadow-md flex items-center justify-center bg-white">
          <Spinner height="2rem" width="2rem" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-20">
        <div className="text-red-600 text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4" />
          <p className="text-lg font-medium">Oops! {error}</p>
        </div>
      </div>
    );
  }

  if (!starterPlan) return null;

  return <StarterPlanClient data={starterPlan.data} isChange={!!subscIdParam} />;
}
