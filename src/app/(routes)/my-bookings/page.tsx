"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Store } from "lucide-react";
import { MyBooking } from "@/app/api/user/my-bookings/route";
import MyBookingsClient from "./myBookingClient";
import { useAuth } from "@/context/AuthContext";
import { Router } from "next/router";
import { useRouter } from "next/navigation";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<MyBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, isAuthenticated } = useAuth();
    const router = useRouter();

  const loadBookings = async () => {
    
    try {
      const res = await fetch("/api/user/my-bookings");
      if (!res.ok) throw new Error("Failed to load bookings");
      const data: MyBooking[] = await res.json();
      setBookings(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if(!loading && !isAuthenticated && user === null) {
      router.back()
    }else{
      if(!isAuthenticated) {
        setBookings([])
        setLoading(false);
      }else{
        loadBookings();
      }
    }
  }, [user, isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-20">
        <div className="text-lg text-gray-600">Loading your bookings...</div>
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

  if (bookings.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 md:pt-24 px-4">
        <div className="max-w-4xl mx-auto text-center py-16">
          <div className="bg-white rounded-2xl shadow-lg p-12">
            <Store className="w-20 h-20 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-800">
              No bookings yet
            </h2>
            <p className="text-gray-600 mt-2">
              Your upcoming appointments will appear here
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MyBookingsClient myBookings={bookings} onBookingUpdated={loadBookings} />
  );
}
