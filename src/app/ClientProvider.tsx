"use client";
import { LocationProvider } from "@/context/LocationContext";
import { Toaster } from "react-hot-toast";
import QtickNavBarHeader from "./ui/components/QtickNavbar";
import Provider from "./ui/Provider";
import { HomeViewModel } from "@/types/HomeViewModel";
import { BizProviderContext } from "@/context/BizProviderContext";
import Footer from "./ui/Footer";
import { SnackbarProvider } from "@/context/SnackbarContext";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { getTodayPeriodId } from "@/lib/utils/timeUtils";
import { getAnalyticsStorage } from "@/lib/utils/helpers";

interface ClientProvidersProps {
  children: React.ReactNode;
}

export default function ClientProviders({ children }: ClientProvidersProps) {
  useEffect(() => {
    const today = getTodayPeriodId(330);

    const storage = getAnalyticsStorage();

    console.log(
      "storage.lastActionDate !== today",
      storage.lastActionDate !== today,
    );

    if (storage.lastActionDate !== today) {
      localStorage.setItem(
        "userActions",
        JSON.stringify({
          data: [],
          lastActionDate: today,
        }),
      );
    }
  }, []);
  const pathname = usePathname();
  const shouldVisible =
    ["/bills"].some((path) => pathname.startsWith(path)) ||
    ["/review", "/cart", "/enquiry"].some((path) => pathname.endsWith(path));

  const isHomeOrSearchPage = ["/", "/search"].some((path) => pathname.endsWith(path));

  return (
    <div className="overflow-x-hidden">
      <Provider>
        <LocationProvider>
          <BizProviderContext>
            <SnackbarProvider>
              {!shouldVisible && <QtickNavBarHeader showSearch={true} />}
              {children}
              <Toaster position="top-center" reverseOrder={false} />
              {!shouldVisible && <Footer isShowContent={isHomeOrSearchPage}/>}
            </SnackbarProvider>
          </BizProviderContext>
        </LocationProvider>
      </Provider>
    </div>
  );
}
