import { Metadata } from "next";
import AdminAnalyticsClient from "./AdminAnalyticsClient";

export const metadata: Metadata = {
  title: "Admin Analytics - Today's Overview",
  robots: { index: false },
};

export default function AdminAnalyticsPage() {
  return <AdminAnalyticsClient />;
}
