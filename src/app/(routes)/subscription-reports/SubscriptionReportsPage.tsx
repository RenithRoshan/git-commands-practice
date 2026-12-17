"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import Spinner from "@/app/ui/components/Spinner";
import { useAuth } from "@/context/AuthContext";
import CollectionReportsClient from "./SubscriptionReportsClient";
import {
  AdminDashboardDto,
  AdminSubscriptionPageDto,
  RevenueReportDto,
} from "@/types/adminSubscription";

function getDefaultDateRange() {
  const to   = new Date();
  const from = new Date();
  from.setMonth(from.getMonth() - 3);
  return {
    from: from.toISOString().split("T")[0],
    to:   to.toISOString().split("T")[0],
  };
}

export default function CollectionReportsPage() {
  const [dashboard,     setDashboard]     = useState<AdminDashboardDto | null>(null);
  const [subscriptions, setSubscriptions] = useState<AdminSubscriptionPageDto | null>(null);
  const [revenue,       setRevenue]       = useState<RevenueReportDto | null>(null);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState<string | null>(null);

  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  const loadData = async (
    page        = 0,
    status      = "",
    planCode    = "",
    renewalMode = "",
    from        = getDefaultDateRange().from,
    to          = getDefaultDateRange().to,
    groupBy     = "MONTHLY"
  ) => {
    try {
      setLoading(true);

      const subsQuery = new URLSearchParams({ page: String(page), size: "20" });
      if (status)      subsQuery.set("status",      status);
      if (planCode)    subsQuery.set("planCode",    planCode);
      if (renewalMode) subsQuery.set("renewalMode", renewalMode);

      const revenueQuery = new URLSearchParams({ from, to, groupBy });

      const [dashRes, subsRes, revRes] = await Promise.all([
        fetch("/api/admin/subscriptions/dashboard"),
        fetch(`/api/admin/subscriptions?${subsQuery}`),
        fetch(`/api/admin/subscriptions/revenue?${revenueQuery}`),
      ]);

      if (!dashRes.ok) throw new Error("Failed to load dashboard");
      if (!subsRes.ok) throw new Error("Failed to load subscriptions");
      if (!revRes.ok)  throw new Error("Failed to load revenue report");

      const [dashData, subsData, revData] = await Promise.all([
        dashRes.json(),
        subsRes.json(),
        revRes.json(),
      ]);

      setDashboard(dashData.data);
      setSubscriptions(subsData.data);
      setRevenue(revData.data);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && !isAuthenticated && user === null) {
      router.back();
    } else {
      loadData();
    }
  }, [user, isAuthenticated]);

  if (loading && !dashboard) {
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

  return (
    <CollectionReportsClient
      dashboard={dashboard!}
      subscriptions={subscriptions!}
      revenue={revenue!}
      loading={loading}
      onFilterChange={loadData}
    />
  );
}
