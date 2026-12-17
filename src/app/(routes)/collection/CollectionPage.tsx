"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import Spinner from "@/app/ui/components/Spinner";
import CollectionClient from "./CollectionClient";
import { useAuth } from "@/context/AuthContext";
import { PendingMandateDto, CollectionBatchDto } from "@/types/collection";

export default function CollectionPage() {
  const [pendingMandates, setPendingMandates] = useState<PendingMandateDto[]>([]);
  const [batches, setBatches] = useState<CollectionBatchDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const loadData = async () => {
    try {
      const [pendingRes, batchesRes] = await Promise.all([
        fetch(`/api/collection/pending`),
        fetch("/api/collection/batches"),
      ]);

      if (!pendingRes.ok) throw new Error("Failed to load pending mandates");
      if (!batchesRes.ok) throw new Error("Failed to load batches");

      const pendingData = await pendingRes.json();
      const batchesData = await batchesRes.json();

      setPendingMandates(pendingData.data ?? []);
      setBatches(batchesData.data ?? []);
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
      loadData();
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

  return (
    <CollectionClient
      initialPendingMandates={pendingMandates}
      initialBatches={batches}
      onRefresh={loadData}
    />
  );
}
