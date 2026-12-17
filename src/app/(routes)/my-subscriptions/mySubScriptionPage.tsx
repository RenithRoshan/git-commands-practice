"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Store } from "lucide-react";
import MySubscriptionssClient from "./mySubscriptionClient";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import MySubscriptionClient from "./mySubscriptionClient";
import { MySubscriptions } from "@/types/MySubscription";
import Spinner from "@/app/ui/components/Spinner";
import { CustomButton } from "@/app/ui/components/alert/CustomButton";
import toast from "react-hot-toast";
import { PlanCode, PlanLabel } from "@/enums/SubscribePlanCode";

interface MySubscriptionResponse {
  bizId: number;
  subscription: MySubscriptions[];
}

export default function MySubscriptionPage() {
  const [bizId, setbizId] = useState<number | undefined>(undefined);
  const [subscriptions, setSubscriptions] = useState<MySubscriptions[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  const searchParams = useSearchParams();
  const bizHashParam = searchParams.get("bizHash");

  const loadMySubscriptions = async () => {
    try {
      const res = await fetch(`/api/subscription/${bizHashParam}`);
      if (!res.ok) throw new Error("Failed to load subscriptions");
      const data: MySubscriptionResponse = await res.json();
      setSubscriptions(data.subscription);
      setbizId(data.bizId);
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
      if (!isAuthenticated) {
        setSubscriptions([]);
        setLoading(false);
      } else {
        loadMySubscriptions();
      }
    }
  }, [user, isAuthenticated]);

  function onSubscribeClick(code: string) {
    const path = `/starter-plan?bizId=${bizId}&code=${code}`;
    router.push(path);
  }

  const placeholderItems = Object.values(PlanCode).map((code) => ({
    code,
    label: PlanLabel[code],
  }));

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

  if (subscriptions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 md:pt-24 px-4">
        <div className="max-w-4xl mx-auto py-16">
          <div className="bg-white rounded-2xl shadow-lg p-12">
            <Store className="w-20 h-20 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-800 text-center">
              Subscribe To
            </h2>

            {/* 4 placeholder buttons in a grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-10">
              {placeholderItems.map((item, i) => (
                <CustomButton
                  key={i}
                  disabled={false}
                  onClick={() => {
                    onSubscribeClick(item.code);
                  }}
                  className={`btn-border-remove btn-primary-fill h-16
                  font-medium w-full p-2 rounded-lg transition-all duration-200 text-white cursor-pointer
                  flex items-center justify-center gap-2`}
                >
                  <span className=" text-base md:text-lg font-semibold">
                    {item.label}
                  </span>
                </CustomButton>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MySubscriptionClient
      bizId={bizId}
      bizHash={bizHashParam}
      mySubscriptions={subscriptions}
      onSubscriptionUpdated={loadMySubscriptions}
    />
  );
}
