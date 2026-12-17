"use client";

import { AnalyticsResponse } from "@/app/api/biz/[bizId]/analytics/route";
import { useEffect, useState, useRef } from "react";
import { StatCard } from "./StatCard";
import {
  EyeIcon,
  PhoneIcon,
  LinkIcon,
  QrCodeIcon,
  CalendarIcon,
  CheckIcon,
  ImageIcon,
  ShareIcon,
  CheckCircleIcon,
  SendIcon,
  AlertCircle,
  Star,
  TrendingUp,
  Activity,
  ChartBar,
  ChartPie,
  ChartLine,
} from "lucide-react";
import { BizInfo } from "@/types/BizInfo";
import { BizNavBar } from "@/app/ui/components/sections/BizNavBarSection/BizNavBar";
import { SocialDistance } from "@mui/icons-material";
import { WhatsappIcon } from "@/app/ui/components/icons/Icons";
import { HorizontalBarChart } from "@/app/ui/components/HorizontalBarChart";
import { LabelValue } from "@/app/ui/components/LabelValue";
import { VerticalBarChart } from "@/app/ui/components/VerticalBarChart";
import { PieChart } from "@/app/ui/components/PieChart";
import { useAuth } from "@/context/AuthContext";
import { AppTestUserUtils } from "@/enums/AppTestUser";
import { UserType } from "@/enums/UserType";
import { getUserType } from "@/lib/utils/authUtils";
import { UserTypeSwitch } from "@/app/ui/components/UserTypeSwitchButton";

interface MyAnalyticsClientProps {
  bizData: BizInfo;
}

export default function MyAnalyticsClientV1({
  bizData,
}: MyAnalyticsClientProps) {
  const [analytics, setAnalytics] = useState<AnalyticsResponse>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasRegenerated = useRef(false); // ← track one-time regeneration
  const [hasGenerated, setHasGenerated] = useState(false);
  const userType = getUserType({ bizId: bizData.bizId });
  const [selectedUserType, setUserType] = useState<UserType>(UserType.CUSTOMER);

  // Regenerate ONCE on mount
  useEffect(() => {
    if (hasRegenerated.current) return;
    hasRegenerated.current = true;

    const regenerate = async () => {
      try {
        await fetch(`/api/analytics/regenerate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bizId: bizData?.bizId }),
        });
      } catch (err) {
        console.error(err);
      } finally {
        setHasGenerated(true);
      }
    };

    regenerate();
  }, [bizData.bizId]);

  // Fetch analytics separately
  useEffect(() => {
    if (!hasGenerated) return;

    const loadAnalytics = async () => {
      try {
        const res = await fetch(
          `/api/biz/${bizData.bizId}/analytics?userType=${selectedUserType}`,
        );
        if (!res.ok) throw new Error("Failed to load analytics");
        const data: AnalyticsResponse = await res.json();
        setAnalytics(data);
      } catch (err: any) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, [bizData.bizId, selectedUserType, hasGenerated]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-20">
        <div className="text-lg text-gray-600">Loading your analytics...</div>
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

  const totals = analytics?.totals!;
  const colorScheme = bizData.business.profile.colorScheme;
  const { priceCurrency } = bizData.business;

  // Calculated metrics
  const profileViews = totals.visit || 0;
  const likesFollowers = totals.likecc || 0;
  const bookings = totals.bookSubmit || 0;
  const enquiries = totals.enqSubmit || 0;
  const calls = totals.callcc || 0;
  const whatsapp = totals.whatsappcc || 0;
  const estimatedRevenue = totals.revenueValue || 0;
  const actualRevenue = totals.actualValue || 0;

  const options = [
    { key: UserType.CUSTOMER, label: "Customer" },
    { key: UserType.BIZ, label: "Business" },
    { key: UserType.TECH_SUPPORT, label: "Tech Support" },
  ];

  return (
    <>
      <div className="fixed top-0 left-0 w-full z-50">
        <BizNavBar bizData={bizData} initialSticky />
      </div>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-row justify-between items-center">
            <h1 className="text-3xl md:text-4xl font-bold my-16">
              Performance Dashboard
            </h1>
            {userType == UserType.TECH_SUPPORT && (
              <UserTypeSwitch
                options={options}
                selected={selectedUserType}
                setSelected={setUserType}
              />
            )}
          </div>

          <div className="space-y-8">
            {/* Top Metrics */}
            <Section title="">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
                {[
                  {
                    label: "Total Profile Views",
                    value: profileViews,
                    icon: <EyeIcon />,
                  },
                  {
                    label: "Likes & Followers",
                    value: likesFollowers,
                    icon: <Star />,
                  },
                  {
                    label: "Bookings",
                    value: bookings,
                    icon: <CalendarIcon />,
                  },
                  {
                    label: "Enquiries Received",
                    value: enquiries,
                    icon: <SendIcon />,
                  },
                  {
                    label: "Calls & WhatsApp Leads",
                    value: calls + whatsapp,
                    icon: <PhoneIcon />,
                  },
                ].map((item, idx) => (
                  <StatCard key={idx} {...item} colorScheme={colorScheme} />
                ))}
              </div>
            </Section>

            {/* Revenue Cards */}
            <Section
              title="Estimated Business Opportunity"
              icon={<TrendingUp />}
              colorScheme={colorScheme}
            >
              <div className="flex flex-col md:flex-row gap-4">
                <RevenueCard
                  title="Potential Revenue"
                  amount={estimatedRevenue}
                  currency={priceCurrency}
                  colorScheme={colorScheme}
                />
                <RevenueCard
                  title="Actual Revenue"
                  amount={actualRevenue}
                  currency={priceCurrency}
                  colorScheme={colorScheme}
                />
              </div>
            </Section>

            {/* Visibility & Reach */}
            <Section
              title="Visibility & Reach"
              icon={<Activity />}
              colorScheme={colorScheme}
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  {
                    label: "Search Appearances",
                    value: totals.matched || 0,
                    icon: <Star />,
                  },
                  {
                    label: "Search Visit",
                    value: totals.matchVisit || 0,
                    icon: <EyeIcon />,
                  },
                  {
                    label: "Profile Shares",
                    value: totals.sharecc || 0,
                    icon: <ShareIcon />,
                  },
                  {
                    label: "QR Visits",
                    value: totals.qrVisit || 0,
                    icon: <QrCodeIcon />,
                  },
                  {
                    label: "Link Visits",
                    value: totals.linkVisit || 0,
                    icon: <LinkIcon />,
                  },
                  {
                    label: "Calls",
                    value: totals.callcc || 0,
                    icon: <PhoneIcon />,
                  },
                  {
                    label: "WhatsApp",
                    value: totals.whatsappcc || 0,
                    icon: <WhatsappIcon />,
                  },
                ].map((item, idx) => (
                  <StatCard key={idx} {...item} colorScheme={colorScheme} />
                ))}
              </div>
            </Section>

            {/* Conversion Funnel */}
            <Section
              title="Conversion Funnel"
              icon={<ChartBar />}
              colorScheme={colorScheme}
            >
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <HorizontalBarChart totals={totals} colorScheme={colorScheme} />
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Profile Views", value: totals.visit || 0 },
                    { label: "Cart Additions", value: totals.visit || 0 },
                    { label: "Enquiries Trigger", value: totals.enqInit || 0 },
                    { label: "Enquiries Sent", value: totals.enqSubmit || 0 },
                    { label: "Booking Trigger", value: totals.bookInit || 0 },
                    { label: "Booked", value: totals.bookSubmit || 0 },
                  ].map((item, idx) => (
                    <StatBox
                      key={idx}
                      label={item.label}
                      value={item.value}
                      colorScheme={colorScheme}
                    />
                  ))}
                </div>
              </div>
            </Section>

            {/* Leads Breakdown */}
            <Section
              title="Leads Breakdown"
              icon={<ChartPie />}
              colorScheme={colorScheme}
            >
              <div className="grid md:grid-cols-2 gap-8">
                <PieChart
                  calls={calls}
                  whatsapp={whatsapp}
                  enquiries={enquiries}
                  bookings={bookings}
                />
                <div className="grid grid-cols-2 gap-4 content-center">
                  {[
                    { label: "Calls", value: calls, color: "bg-indigo-300" },
                    {
                      label: "WhatsApp",
                      value: whatsapp,
                      color: "bg-green-300",
                    },
                    {
                      label: "Enquiries",
                      value: enquiries,
                      color: "bg-amber-300",
                    },
                    { label: "Bookings", value: bookings, color: "bg-red-300" },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 rounded-xl p-4"
                      style={{ backgroundColor: colorScheme.primaryBgLight }}
                    >
                      <div
                        className={`w-8 h-8 ${item.color} rounded flex-shrink-0`}
                      />
                      <LabelValue
                        label={item.label}
                        value={item.value}
                        colorScheme={colorScheme}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </Section>

            {/* Customer Engagement */}
            <Section
              title="Customer Engagement"
              icon={<ChartLine />}
              colorScheme={colorScheme}
            >
              <div className="grid md:grid-cols-2 gap-8">
                <VerticalBarChart totals={totals} colorScheme={colorScheme} />
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Offer Views", value: totals.offercc || 0 },
                    {
                      label: "Review Page Visits",
                      value: totals.reviewcc || 0,
                    },
                    { label: "Group Views", value: totals.groupcc || 0 },
                    { label: "Service Views", value: totals.servicecc || 0 },
                    { label: "Image Views", value: totals.imagecc || 0 },
                    { label: "Reel Views", value: totals.reelscc || 0 },
                  ].map((item, idx) => (
                    <StatBox
                      key={idx}
                      label={item.label}
                      value={item.value}
                      colorScheme={colorScheme}
                    />
                  ))}
                </div>
              </div>
            </Section>

            {/* Social Traffic */}
            <Section
              title="Social Traffic"
              icon={<SocialDistance />}
              colorScheme={colorScheme}
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  {
                    label: "Facebook",
                    value: totals.fbcc || 0,
                    bg: "bg-blue-50",
                  },
                  {
                    label: "Instagram",
                    value: totals.instacc || 0,
                    bg: "bg-pink-50",
                  },
                  {
                    label: "LinkedIn",
                    value: totals.lncc || 0,
                    bg: "bg-blue-50",
                  },
                  { label: "X", value: totals.xcc || 0, bg: "bg-slate-50" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className={`${item.bg} rounded-xl p-6 text-center`}
                  >
                    <LabelValue
                      label={item.label}
                      value={item.value}
                      colorScheme={colorScheme}
                    />
                  </div>
                ))}
              </div>
            </Section>
          </div>
        </div>
      </div>
    </>
  );
}

// Helper Components
const Section = ({ title, icon, children, colorScheme }: any) => (
  <div className="analytics-section-card">
    {title && (
      <h2 className="text-xl font-bold mb-6 flex items-center gap-4">
        {icon && (
          <span
            className="w-5 h-5 pb-6"
            style={{ color: colorScheme?.primary }}
          >
            {icon}
          </span>
        )}
        {title}
      </h2>
    )}
    {children}
  </div>
);

const RevenueCard = ({ title, amount, currency, colorScheme }: any) => (
  <div className="flex-1 w-full">
    <div
      className="rounded-xl p-4 text-white"
      style={{
        background: `linear-gradient(to right, ${colorScheme.primary}, ${colorScheme.primaryLight})`,
      }}
    >
      <div className="text-4xl font-bold stat-number">
        {currency}
        {amount.toLocaleString()}
      </div>
      <div className="text-sm opacity-90 mt-1">{title}</div>
    </div>
  </div>
);

const StatBox = ({ label, value, colorScheme }: any) => (
  <div
    className="flex rounded-xl p-4 items-center"
    style={{ backgroundColor: colorScheme.primaryBgLight }}
  >
    <LabelValue label={label} value={value} colorScheme={colorScheme} />
  </div>
);
