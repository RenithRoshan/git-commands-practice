import type { Metadata } from "next";
import NotificationsClient from "./NotificationsClient";

export const metadata: Metadata = {
  title: "Notifications | QTick",
  description: "Real-time notifications from QTick",
};

export default function NotificationsPage() {
  return <NotificationsClient />;
}
