"use client";

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { AppTestUserUtils } from "@/enums/AppTestUser";
import {
  Eye,
  Phone,
  Calendar,
  Search,
  Share2,
  MessageSquare,
  ShoppingBag,
  Image,
  Star,
  Activity,
  RefreshCw,
  QrCode,
  Link2,
  Globe,
  GitBranch,
  UserCheck,
  LogIn,
  Users,
  Play,
  Layers,
  Package,
  Clock,
  Heart,
  Youtube,
  Mail,
  MapPin,
  Flame,
  Video,
  TrendingUp,
  ThumbsUp,
  Home,
  Building2,
  ChevronDown,
  ChevronUp,
  ChartBar,
  ChartPie,
  MousePointerClick,
} from "lucide-react";
import { LoginMode } from "@/enums/LoginMode";
import { StatCard } from "@/app/(routes)/[slug]/analytics/StatCard";
import { HorizontalBarChart } from "@/app/ui/components/HorizontalBarChart";
import { VerticalBarChart } from "@/app/ui/components/VerticalBarChart";
import { PieChart } from "@/app/ui/components/PieChart";
import { LabelValue } from "@/app/ui/components/LabelValue";
import { ColorScheme } from "@/types/BizInfo";

// The admin dashboard isn't scoped to one branded business, so these
// reused chart/card components (built for the business-owner analytics
// page, which colors itself from that business's own theme) get a fixed
// neutral palette instead of a real ColorScheme.
const ADMIN_COLOR_SCHEME: ColorScheme = {
  primary: "#4f46e5", // indigo-600
  onPrimary: "#ffffff",
  primaryLight: "#818cf8", // indigo-400
  primaryBg: "#e0e7ff", // indigo-100
  primaryBgLight: "#eef2ff", // indigo-50
  onPrimaryBg: "#3730a3", // indigo-800
};

function getTodayPeriodId(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yy}${mm}${dd}`;
}

type TabType = "home" | "business" | "searches";
type UserTypeTab = "total" | "B" | "C" | "T";

interface TodayAnalytics {
  [key: string]: number;
}

interface BizAnalyticsEntry {
  _id: number;
  bizInfo?: { bizId: number; name: string; logo?: string };
  total: TodayAnalytics;
  byType: Record<string, TodayAnalytics>;
}

interface HomeEntry {
  _id: 0;
  todayAnalytics: TodayAnalytics;
}

type MetricDef = { key: string; label: string; icon: any; tone: string };

function isHomeEntry(entry: any): entry is HomeEntry {
  return (
    entry !== null &&
    typeof entry === "object" &&
    entry._id === 0 &&
    typeof entry.todayAnalytics === "object" &&
    entry.todayAnalytics !== null
  );
}

function isBizEntry(entry: any): entry is BizAnalyticsEntry {
  return (
    entry !== null &&
    typeof entry === "object" &&
    typeof entry._id === "number" &&
    entry._id > 0 &&
    typeof entry.total === "object" &&
    entry.total !== null
  );
}

const HOME_METRICS: MetricDef[] = [
  { key: "hVisit", label: "Home Visits", icon: Eye, tone: "bg-sky-500" },
  { key: "hVisitSec", label: "Visit Seconds", icon: Clock, tone: "bg-sky-400" },
  {
    key: "hLoginPrompt",
    label: "Login Prompt",
    icon: LogIn,
    tone: "bg-sky-400",
  },
  { key: "hLoginRequest", label: "Login Req", icon: LogIn, tone: "bg-sky-400" },
  {
    key: "hLoginSuccess",
    label: "Login OK",
    icon: UserCheck,
    tone: "bg-sky-500",
  },
  { key: "addBiz", label: "Add Biz", icon: TrendingUp, tone: "bg-sky-500" },
  {
    key: "locationDropdown",
    label: "Loc Dropdown",
    icon: MapPin,
    tone: "bg-orange-300",
  },
  {
    key: "locationSearch",
    label: "Loc Search",
    icon: MapPin,
    tone: "bg-orange-400",
  },
  {
    key: "locationChange",
    label: "Loc Change",
    icon: MapPin,
    tone: "bg-orange-500",
  },
  {
    key: "hotCatcc",
    label: "Hot Categories",
    icon: Flame,
    tone: "bg-orange-500",
  },
  { key: "bizHVisit", label: "Home Biz Visit", icon: Eye, tone: "bg-sky-400" },
  { key: "bizHLike", label: "Home Biz Like", icon: Heart, tone: "bg-sky-400" },
  {
    key: "bizHShare",
    label: "Home Biz Share",
    icon: Share2,
    tone: "bg-sky-400",
  },
  {
    key: "offerHcc",
    label: "Home Offer Click",
    icon: ShoppingBag,
    tone: "bg-amber-400",
  },
  {
    key: "offerHLike",
    label: "Home Offer Like",
    icon: Heart,
    tone: "bg-amber-300",
  },
  {
    key: "offerHShare",
    label: "Home Offer Share",
    icon: Share2,
    tone: "bg-amber-300",
  },
  {
    key: "offerHBook",
    label: "Home Offer Book",
    icon: Calendar,
    tone: "bg-amber-400",
  },
  {
    key: "expCitiescc",
    label: "Explore Cities",
    icon: Globe,
    tone: "bg-sky-400",
  },
  { key: "mktVidcc", label: "Mkt Video", icon: Video, tone: "bg-sky-500" },
  { key: "htestimonial", label: "Testimonial", icon: Star, tone: "bg-sky-400" },
  { key: "search", label: "Searches", icon: Search, tone: "bg-violet-600" },
  { key: "matched", label: "Matches", icon: Search, tone: "bg-violet-500" },
  { key: "matchVisit", label: "Match Visit", icon: Eye, tone: "bg-violet-400" },
  { key: "matchCall", label: "Match Call", icon: Phone, tone: "bg-violet-400" },
  {
    key: "matchWhatsapp",
    label: "Match WA",
    icon: MessageSquare,
    tone: "bg-violet-400",
  },
  {
    key: "matchLike",
    label: "Match Like",
    icon: ThumbsUp,
    tone: "bg-violet-300",
  },
  {
    key: "matchShare",
    label: "Match Share",
    icon: Share2,
    tone: "bg-violet-300",
  },
  { key: "M", label: "Match Visit (Lite)", icon: Eye, tone: "bg-violet-300" },
];

const BIZ_METRICS: MetricDef[] = [
  {
    key: "matched",
    label: "Search Matches",
    icon: Search,
    tone: "bg-violet-500",
  },
  { key: "visit", label: "Profile Visits", icon: Eye, tone: "bg-indigo-500" },
  {
    key: "visitSec",
    label: "Visit Seconds",
    icon: Clock,
    tone: "bg-indigo-400",
  },
  { key: "linkVisit", label: "Link Visits", icon: Link2, tone: "bg-gray-500" },
  { key: "qrVisit", label: "QR Visits", icon: QrCode, tone: "bg-gray-500" },
  { key: "callcc", label: "Calls", icon: Phone, tone: "bg-emerald-500" },
  {
    key: "whatsappcc",
    label: "WhatsApp",
    icon: MessageSquare,
    tone: "bg-emerald-500",
  },
  {
    key: "enqInit",
    label: "Enquiry Init",
    icon: MessageSquare,
    tone: "bg-blue-400",
  },
  {
    key: "enqSubmit",
    label: "Enquiries Sent",
    icon: MessageSquare,
    tone: "bg-blue-500",
  },
  {
    key: "bookInit",
    label: "Booking Init",
    icon: Calendar,
    tone: "bg-rose-400",
  },
  { key: "bookSubmit", label: "Bookings", icon: Calendar, tone: "bg-rose-500" },
  {
    key: "offercc",
    label: "Offer Clicks",
    icon: ShoppingBag,
    tone: "bg-amber-500",
  },
  {
    key: "offerShare",
    label: "Offer Share",
    icon: Share2,
    tone: "bg-amber-400",
  },
  {
    key: "offerBookInit",
    label: "Offer Book Init",
    icon: Calendar,
    tone: "bg-amber-400",
  },
  {
    key: "offerBookSubmit",
    label: "Offer Book Submit",
    icon: Calendar,
    tone: "bg-amber-500",
  },
  {
    key: "offerEnqInit",
    label: "Offer Enq Init",
    icon: MessageSquare,
    tone: "bg-amber-400",
  },
  {
    key: "offerEnqSubmit",
    label: "Offer Enq Submit",
    icon: MessageSquare,
    tone: "bg-amber-500",
  },
  {
    key: "servicecc",
    label: "Service Views",
    icon: Layers,
    tone: "bg-teal-500",
  },
  {
    key: "servinfocc",
    label: "Service Info",
    icon: Layers,
    tone: "bg-teal-400",
  },
  { key: "groupcc", label: "Group Views", icon: Users, tone: "bg-teal-400" },
  { key: "combocc", label: "Combo Views", icon: Layers, tone: "bg-teal-300" },
  {
    key: "productcc",
    label: "Product Views",
    icon: Package,
    tone: "bg-teal-500",
  },
  { key: "imagecc", label: "Image Views", icon: Image, tone: "bg-pink-500" },
  { key: "imageSec", label: "Image Seconds", icon: Clock, tone: "bg-pink-400" },
  { key: "reelscc", label: "Reel Views", icon: Play, tone: "bg-pink-500" },
  { key: "reelsSec", label: "Reel Seconds", icon: Clock, tone: "bg-pink-400" },
  { key: "reviewcc", label: "Review Views", icon: Star, tone: "bg-yellow-500" },
  {
    key: "reviewSec",
    label: "Review Seconds",
    icon: Clock,
    tone: "bg-yellow-400",
  },
  {
    key: "faqcc",
    label: "FAQ Clicks",
    icon: MessageSquare,
    tone: "bg-blue-400",
  },
  { key: "sharecc", label: "Shares", icon: Share2, tone: "bg-gray-500" },
  { key: "likecc", label: "Likes", icon: Heart, tone: "bg-red-400" },
  { key: "fbcc", label: "Facebook", icon: Globe, tone: "bg-blue-600" },
  { key: "instacc", label: "Instagram", icon: Globe, tone: "bg-pink-600" },
  { key: "lncc", label: "LinkedIn", icon: Globe, tone: "bg-blue-700" },
  { key: "xcc", label: "X (Twitter)", icon: Globe, tone: "bg-gray-800" },
  { key: "youtubecc", label: "YouTube", icon: Youtube, tone: "bg-red-500" },
  { key: "mailcc", label: "Mail Clicks", icon: Mail, tone: "bg-indigo-400" },
  { key: "webcc", label: "Web Clicks", icon: Globe, tone: "bg-gray-500" },
  {
    key: "branchcc",
    label: "Branch Clicks",
    icon: GitBranch,
    tone: "bg-gray-500",
  },
  {
    key: "locationcc",
    label: "Location Clicks",
    icon: MapPin,
    tone: "bg-orange-400",
  },
  {
    key: "loginPrompt",
    label: "Login Prompt",
    icon: LogIn,
    tone: "bg-rose-400",
  },
  {
    key: "loginRequest",
    label: "Login Request",
    icon: LogIn,
    tone: "bg-rose-400",
  },
  {
    key: "loginSuccess",
    label: "Login Success",
    icon: UserCheck,
    tone: "bg-rose-500",
  },
  {
    key: "registration",
    label: "Registrations",
    icon: Users,
    tone: "bg-rose-500",
  },
  { key: "L", label: "Link Visit (Lite)", icon: Link2, tone: "bg-gray-400" },
  { key: "Q", label: "QR Visit (Lite)", icon: QrCode, tone: "bg-gray-400" },
];

const HOME_SECTIONS: { title: string; color: string; keys: string[] }[] = [
  {
    title: "Page Traffic",
    color: "text-sky-600",
    keys: ["hVisit", "hVisitSec"],
  },
  {
    title: "Auth",
    color: "text-rose-600",
    keys: ["hLoginPrompt", "hLoginRequest", "hLoginSuccess"],
  },
  {
    title: "Search & Match",
    color: "text-violet-600",
    keys: [
      "search",
      "matched",
      "matchVisit",
      "matchCall",
      "matchWhatsapp",
      "matchLike",
      "matchShare",
      "M",
    ],
  },
  {
    title: "Location",
    color: "text-orange-600",
    keys: ["locationDropdown", "locationSearch", "locationChange"],
  },
  {
    title: "Home Biz Cards",
    color: "text-sky-700",
    keys: ["bizHVisit", "bizHLike", "bizHShare", "hotCatcc"],
  },
  {
    title: "Home Offers",
    color: "text-amber-600",
    keys: ["offerHcc", "offerHLike", "offerHShare", "offerHBook"],
  },
  {
    title: "Engagement",
    color: "text-teal-600",
    keys: ["expCitiescc", "mktVidcc", "htestimonial", "addBiz"],
  },
];

function MetricCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: any;
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className="bg-white/70 backdrop-blur-sm border border-gray-100 rounded-2xl p-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <div className="flex items-center justify-between mb-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center ${tone}`}
        >
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div className="text-[10px] font-bold uppercase text-gray-500 tracking-wide text-right leading-snug max-w-[100px]">
          {label}
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900">
        {value.toLocaleString("en-IN")}
      </div>
    </div>
  );
}

function MetricGrid({
  analytics,
  metrics,
}: {
  analytics: TodayAnalytics;
  metrics: MetricDef[];
}) {
  const active = metrics.filter((m) => (analytics?.[m.key] ?? 0) > 0);
  if (active.length === 0)
    return <p className="text-sm text-gray-400 py-4 text-center">No data</p>;
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
      {active.map((m) => (
        <MetricCard
          key={m.key}
          icon={m.icon}
          label={m.label}
          value={analytics[m.key]}
          tone={m.tone}
        />
      ))}
    </div>
  );
}

const USER_TYPE_TABS: {
  id: UserTypeTab;
  label: string;
  color: string;
  activeColor: string;
}[] = [
  {
    id: "total",
    label: "Overall",
    color: "text-gray-600",
    activeColor: "bg-indigo-600 text-white",
  },
  {
    id: "C",
    label: "Customer",
    color: "text-emerald-600",
    activeColor: "bg-emerald-500 text-white",
  },
  {
    id: "B",
    label: "Business",
    color: "text-blue-600",
    activeColor: "bg-blue-500 text-white",
  },
  {
    id: "T",
    label: "Tech",
    color: "text-violet-600",
    activeColor: "bg-violet-500 text-white",
  },
];

function UserTypeTabs({
  active,
  available,
  onChange,
}: {
  active: UserTypeTab;
  available: string[];
  onChange: (t: UserTypeTab) => void;
}) {
  const showOverall = available.length > 1;

  const visible = USER_TYPE_TABS.filter((t) =>
    t.id === "total" ? showOverall : available.includes(t.id),
  );

  useEffect(() => {
    if (!showOverall && active === "total" && available.length === 1) {
      onChange(available[0] as UserTypeTab);
    }
  }, [showOverall, active, available, onChange]);

  return (
    <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit flex-wrap">
      {visible.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
            active === t.id ? t.activeColor : `${t.color} hover:bg-gray-200`
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function BizCard({ entry }: { entry: BizAnalyticsEntry }) {
  const [activeUserType, setActiveUserType] = useState<UserTypeTab>("total");
  const [expanded, setExpanded] = useState(true);

  const biz = entry.bizInfo;
  const available = Object.keys(entry.byType ?? {});

  const analytics: TodayAnalytics =
    activeUserType === "total"
      ? (entry.total ?? {})
      : (entry.byType?.[activeUserType] ?? {});

  const visits = entry.total?.visit ?? 0;
  const leads =
    (entry.total?.callcc ?? 0) +
    (entry.total?.whatsappcc ?? 0) +
    (entry.total?.enqSubmit ?? 0) +
    (entry.total?.bookSubmit ?? 0);
  const conv =
    visits > 0 && leads > 0 ? ((leads / visits) * 100).toFixed(1) : null;

  const hasData = BIZ_METRICS.some((m) => (entry.total?.[m.key] ?? 0) > 0);
  if (!hasData) return null;

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-[24px] shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      <div
        className="flex items-center justify-between px-7 py-5 cursor-pointer select-none"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-4">
          {biz?.logo ? (
            <img
              src={biz.logo}
              className="w-14 h-14 rounded-2xl object-cover shadow-sm flex-shrink-0"
              alt="logo"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-xl font-bold flex-shrink-0">
              {biz?.name?.charAt(0) ?? "#"}
            </div>
          )}
          <div>
            <div className="text-lg font-bold text-gray-900">
              {biz?.name ?? `Biz #${entry._id}`}
            </div>
            <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-500">
              {visits > 0 && (
                <span>
                  Visits{" "}
                  <strong className="text-gray-800">
                    {visits.toLocaleString("en-IN")}
                  </strong>
                </span>
              )}
              {leads > 0 && (
                <span>
                  Leads{" "}
                  <strong className="text-gray-800">
                    {leads.toLocaleString("en-IN")}
                  </strong>
                </span>
              )}
              {conv && (
                <span>
                  Conv <strong className="text-emerald-600">{conv}%</strong>
                </span>
              )}
              <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full font-mono text-gray-500">
                #{entry._id}
              </span>
            </div>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </div>

      {expanded && (
        <div className="px-7 pb-7 flex flex-col gap-5">
          <UserTypeTabs
            active={activeUserType}
            available={available}
            onChange={setActiveUserType}
          />
          <MetricGrid analytics={analytics} metrics={BIZ_METRICS} />
        </div>
      )}
    </div>
  );
}

function HomeAnalyticsPanel({ data }: { data: any[] }) {
  const raw = data[0];
  if (!isHomeEntry(raw)) {
    return <EmptyState label="No home analytics for this period." />;
  }

  const analytics = raw.todayAnalytics;
  const coveredKeys = new Set(HOME_SECTIONS.flatMap((s) => s.keys));
  const uncoveredMetrics = HOME_METRICS.filter(
    (m) => !coveredKeys.has(m.key) && (analytics?.[m.key] ?? 0) > 0,
  );

  return (
    <div className="flex flex-col gap-6">
      <Section title="Overview" icon={<Activity className="w-5 h-5" />}>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          {[
            {
              label: "Home Visits",
              value: analytics?.hVisit ?? 0,
              icon: <Eye />,
            },
            {
              label: "Searches",
              value: analytics?.search ?? 0,
              icon: <Search />,
            },
            {
              label: "Matched",
              value: analytics?.matched ?? 0,
              icon: <Search />,
            },
            {
              label: "Match Visits",
              value: analytics?.matchVisit ?? 0,
              icon: <Eye />,
            },
            {
              label: "Offer Clicks",
              value: analytics?.offerHcc ?? 0,
              icon: <ShoppingBag />,
            },
          ].map((item, idx) => (
            <StatCard key={idx} {...item} colorScheme={ADMIN_COLOR_SCHEME} />
          ))}
        </div>
        <FunnelBars
          color={ADMIN_COLOR_SCHEME.primary}
          steps={[
            { label: "Searches", value: analytics?.search ?? 0 },
            { label: "Matched", value: analytics?.matched ?? 0 },
            { label: "Visited", value: analytics?.matchVisit ?? 0 },
            { label: "Called", value: analytics?.matchCall ?? 0 },
            { label: "WhatsApp", value: analytics?.matchWhatsapp ?? 0 },
          ]}
        />
      </Section>

      <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-[28px] p-8 shadow-sm flex flex-col gap-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 flex items-center justify-center shadow-sm">
            <Home className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="text-xl font-bold text-gray-900">Home Page</div>
            <div className="text-sm text-gray-500">Global activity</div>
          </div>
        </div>

        {HOME_SECTIONS.map((s) => {
          const active = s.keys
            .map((k) => HOME_METRICS.find((m) => m.key === k))
            .filter(
              (m): m is MetricDef => !!m && (analytics?.[m.key] ?? 0) > 0,
            );

          if (active.length === 0) return null;

          return (
            <div key={s.title}>
              <h3
                className={`text-xs font-bold uppercase tracking-widest mb-3 ${s.color}`}
              >
                {s.title}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {active.map((m) => (
                  <MetricCard
                    key={m.key}
                    icon={m.icon}
                    label={m.label}
                    value={analytics?.[m.key] ?? 0}
                    tone={m.tone}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {uncoveredMetrics.length > 0 && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest mb-3 text-gray-400">
              Other
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {uncoveredMetrics.map((m) => (
                <MetricCard
                  key={m.key}
                  icon={m.icon}
                  label={m.label}
                  value={analytics?.[m.key] ?? 0}
                  tone={m.tone}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Mirrors SEARCH_METRIC_KEYS in /api/home/analytics/route.ts — keep in
// sync with whatever fields that endpoint sums per business.
const SEARCH_METRICS: MetricDef[] = [
  { key: "matched", label: "Matched", icon: Search, tone: "bg-violet-500" },
  { key: "visit", label: "Profile Visits", icon: Eye, tone: "bg-indigo-500" },
  { key: "callcc", label: "Calls", icon: Phone, tone: "bg-emerald-500" },
  {
    key: "whatsappcc",
    label: "WhatsApp",
    icon: MessageSquare,
    tone: "bg-emerald-500",
  },
  {
    key: "enqInit",
    label: "Enquiry Init",
    icon: MessageSquare,
    tone: "bg-blue-400",
  },
  {
    key: "enqSubmit",
    label: "Enquiries Sent",
    icon: MessageSquare,
    tone: "bg-blue-500",
  },
  {
    key: "bookInit",
    label: "Booking Init",
    icon: Calendar,
    tone: "bg-rose-400",
  },
  { key: "bookSubmit", label: "Bookings", icon: Calendar, tone: "bg-rose-500" },
  {
    key: "offercc",
    label: "Offer Clicks",
    icon: ShoppingBag,
    tone: "bg-amber-500",
  },
  {
    key: "servicecc",
    label: "Service Views",
    icon: Layers,
    tone: "bg-teal-500",
  },
  { key: "groupcc", label: "Group Views", icon: Users, tone: "bg-teal-400" },
  { key: "imagecc", label: "Image Views", icon: Image, tone: "bg-pink-500" },
  { key: "reviewcc", label: "Review Views", icon: Star, tone: "bg-yellow-500" },
  { key: "sharecc", label: "Shares", icon: Share2, tone: "bg-gray-500" },
  { key: "likecc", label: "Likes", icon: Heart, tone: "bg-red-400" },
];

function SearchJourneyCard({ entry }: { entry: any }) {
  const [expanded, setExpanded] = useState(false);

  const businesses: any[] = [...(entry.businesses ?? [])].sort((a, b) => {
    const totalA = SEARCH_METRICS.reduce((s, m) => s + (a[m.key] ?? 0), 0);
    const totalB = SEARCH_METRICS.reduce((s, m) => s + (b[m.key] ?? 0), 0);
    return totalB - totalA;
  });

  const searchedOnLabel = entry.searchedOn
    ? new Date(entry.searchedOn).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null;

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-[24px] shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      <div
        className="flex items-center justify-between px-7 py-5 cursor-pointer select-none"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-violet-600 text-white flex items-center justify-center flex-shrink-0">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <div className="inline-block text-lg font-bold text-violet-700 bg-violet-50 px-3 py-0.5 rounded-lg">
              {entry.searchText || "(empty query)"}
            </div>
            <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-500">
              {(entry.city || entry.area) && (
                <span>
                  {[entry.area, entry.city].filter(Boolean).join(", ")}
                </span>
              )}
              <span>
                Matched{" "}
                <strong className="text-gray-800">{entry.matchBizCount}</strong>
              </span>
              <span>
                Clicked{" "}
                <strong className="text-emerald-600">
                  {entry.clickedBizCount}
                </strong>
              </span>
              {searchedOnLabel && (
                <span className="text-xs text-gray-400">{searchedOnLabel}</span>
              )}
            </div>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </div>

      {expanded && (
        <div className="px-7 pb-7 flex flex-col gap-4">
          {businesses.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">
              No businesses matched.
            </p>
          ) : (
            businesses.map((b) => (
              <div
                key={b.bizId}
                className="border border-gray-100 rounded-2xl p-4"
              >
                <div className="flex items-center gap-3 mb-3">
                  {b.logo ? (
                    <img
                      src={b.logo}
                      className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                      alt="logo"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {b.name?.charAt(0) ?? "#"}
                    </div>
                  )}
                  <div className="font-semibold text-gray-800">
                    {b.name ?? `Biz #${b.bizId}`}
                  </div>
                  <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full font-mono text-gray-500 ml-auto">
                    #{b.bizId}
                  </span>
                </div>
                <MetricGrid analytics={b} metrics={SEARCH_METRICS} />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function SearchJourneysPanel({ data }: { data: any[] }) {
  if (data.length === 0) {
    return <EmptyState label="No searches for this period." />;
  }

  const totalMatched = data.reduce((sum, e) => sum + (e.matchBizCount ?? 0), 0);
  const totalClicked = data.reduce(
    (sum, e) => sum + (e.clickedBizCount ?? 0),
    0,
  );
  const clickThroughRate =
    totalMatched > 0 ? Math.round((totalClicked / totalMatched) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <Section title="Overview" icon={<Search className="w-5 h-5" />}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              label: "Searches",
              value: data.length,
              icon: <Search />,
            },
            {
              label: "Businesses Matched",
              value: totalMatched,
              icon: <Building2 />,
            },
            {
              label: "Businesses Clicked",
              value: totalClicked,
              icon: <MousePointerClick />,
            },
            {
              label: "Click-Through Rate",
              value: `${clickThroughRate}%`,
              icon: <ChartPie />,
            },
          ].map((item, idx) => (
            <StatCard key={idx} {...item} colorScheme={ADMIN_COLOR_SCHEME} />
          ))}
        </div>
      </Section>

      <div className="flex flex-col gap-5">
        {data.map((entry) => (
          <SearchJourneyCard key={entry.searchId} entry={entry} />
        ))}
      </div>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-16 text-center text-gray-400">
      {label}
    </div>
  );
}

// Same header pattern as the business-owner dashboard's Section: an icon
// + title over a card, used to group a summary chart/stat block above the
// existing detailed per-item lists.
function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-base font-bold text-gray-800 mb-5 flex items-center gap-2.5">
        {icon && (
          <span className="w-5 h-5 text-indigo-600 flex-shrink-0">{icon}</span>
        )}
        {title}
      </h2>
      {children}
    </div>
  );
}

// A generic step-funnel bar chart. The business-owner dashboard's
// HorizontalBarChart is hardcoded to that page's own field names
// (matched/visit/enqSubmit/bookSubmit), which don't exist on the Home
// aggregate (search/matched/matchVisit/matchCall/matchWhatsapp) — this
// takes arbitrary {label, value} steps instead, same visual language.
function FunnelBars({
  steps,
  color,
}: {
  steps: { label: string; value: number }[];
  color: string;
}) {
  const max = Math.max(1, ...steps.map((s) => s.value));
  return (
    <div className="flex flex-col gap-3">
      {steps.map((s, idx) => (
        <div key={s.label} className="flex items-center gap-3">
          <div className="w-28 text-xs font-semibold text-gray-600 text-right flex-shrink-0">
            {s.label}
          </div>
          <div className="flex-1 h-8 bg-gray-100 rounded-lg overflow-hidden">
            <div
              className="h-full rounded-lg flex items-center justify-end px-2 transition-all duration-500"
              style={{
                width: `${(s.value / max) * 100}%`,
                backgroundColor: color,
                opacity: 0.45 + (0.55 * (steps.length - idx)) / steps.length,
              }}
            >
              {s.value > 0 && (
                <span className="text-[11px] font-bold text-white">
                  {s.value.toLocaleString("en-IN")}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Tabs({
  active,
  onChange,
}: {
  active: TabType;
  onChange: (t: TabType) => void;
}) {
  return (
    <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
      {[
        { id: "home" as TabType, label: "Home", icon: Home },
        { id: "business" as TabType, label: "Business", icon: Building2 },
        { id: "searches" as TabType, label: "Searches", icon: Search },
      ].map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
            active === id
              ? "bg-white text-indigo-600 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Icon className="w-4 h-4" />
          {label}
        </button>
      ))}
    </div>
  );
}

export default function AdminAnalyticsClient() {
  const { user, loginMode } = useAuth();
  const router = useRouter();
  const todayId = getTodayPeriodId();

  const [homeData, setHomeData] = useState<any[]>([]);
  const [bizData, setBizData] = useState<any[]>([]);
  const [searchesData, setSearchesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [periodInput, setPeriodInput] = useState(todayId);
  const [activePeriodId, setActivePeriodId] = useState(todayId);
  const [activeTab, setActiveTab] = useState<TabType>("business");
  const hasRegenerated = useRef(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  // Bumped on every Fetch click so re-fetching the *same* periodId still
  // re-runs the load effect below — setActivePeriodId(samePeriodId) is a
  // no-op in React (no state change → no re-render → effect never
  // re-fires), which otherwise makes a second Fetch click for an
  // unchanged period do nothing at all.
  const [fetchNonce, setFetchNonce] = useState(0);

  useEffect(() => {
    if (
      loginMode !== LoginMode.STAFF ||
      !AppTestUserUtils.isAlphaOrBeta(user?.appTestUser)
    )
      router.replace("/");
  }, [loginMode, user]);

  useEffect(() => {
    if (hasRegenerated.current) return;
    hasRegenerated.current = true;

    const regenerate = async () => {
      try {
        await fetch(`/api/analytics/regenerate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bizId: 0 }),
        });
      } catch (err) {
        console.error(err);
      } finally {
        setHasGenerated(true);
      }
    };

    regenerate();
  }, []);

  useEffect(() => {
    if (!hasGenerated) return;

    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/home/analytics?periodId=${activePeriodId}&tab=${activeTab}`,
        );
        const json = await res.json();
        const arr = Array.isArray(json) ? json : [];

        if (activeTab === "home") setHomeData(arr);
        else if (activeTab === "searches") setSearchesData(arr);
        else setBizData(arr);
      } catch {
        if (activeTab === "home") setHomeData([]);
        else if (activeTab === "searches") setSearchesData([]);
        else setBizData([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [activePeriodId, activeTab, hasGenerated, fetchNonce]);

  const handleTabChange = (t: TabType) => {
    if (t === activeTab) return;
    setActiveTab(t);
    setSearch("");
  };

  const actionCount = (e: BizAnalyticsEntry) =>
    BIZ_METRICS.filter((m) => !m.key.endsWith("Sec")).reduce(
      (sum, m) => sum + (e.total?.[m.key] ?? 0),
      0,
    );

  const filteredBiz = useMemo(
    () =>
      bizData
        .filter(
          (e) =>
            isBizEntry(e) &&
            (search === "" ||
              e.bizInfo?.name?.toLowerCase().includes(search.toLowerCase())),
        )
        .sort((a, b) => actionCount(b) - actionCount(a)),
    [bizData, search],
  );

  const bizCount = useMemo(
    () =>
      filteredBiz.filter((e) =>
        BIZ_METRICS.some((m) => (e.total?.[m.key] ?? 0) > 0),
      ).length,
    [filteredBiz],
  );

  // Aggregate across every currently-filtered business — field names
  // match AnalyticsTotals exactly, since both ultimately sum the same
  // `analytics` collection, so the business-owner dashboard's chart
  // components can be reused directly here.
  const bizTotals = useMemo(() => {
    const sums: Record<string, number> = {};
    for (const entry of filteredBiz) {
      for (const key of Object.keys(entry.total ?? {})) {
        sums[key] = (sums[key] ?? 0) + (entry.total?.[key] ?? 0);
      }
    }
    return sums;
  }, [filteredBiz]);

  const handleFetch = () => {
    const t = periodInput.trim();
    if (!t) return;
    if (t === activePeriodId) {
      // Same period as already loaded — force the load effect to re-run
      // anyway, since the whole point of clicking Fetch again is to pick
      // up newer aggregated data for that period.
      setFetchNonce((n) => n + 1);
    } else {
      setActivePeriodId(t);
    }
  };
  const isToday = activePeriodId === todayId;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 p-4 pt-28">
      <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
        {/* Controls */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <h1 className="text-lg font-extrabold text-gray-800 whitespace-nowrap">
              Analytics
            </h1>
            <Tabs active={activeTab} onChange={handleTabChange} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shadow-sm">
              <span className="px-4 py-3 text-sm font-bold text-gray-700 uppercase tracking-wide border-r border-gray-200 bg-white">
                Period
              </span>
              <input
                type="text"
                value={periodInput}
                onChange={(e) => setPeriodInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleFetch()}
                placeholder="yyMMdd"
                maxLength={6}
                className="w-24 px-3 py-3 text-sm font-mono text-gray-900 focus:outline-none bg-transparent text-center"
              />
              <button
                onClick={handleFetch}
                disabled={loading}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold px-5 py-3 transition-colors"
              >
                <RefreshCw
                  className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                />
                Fetch
              </button>
            </div>

            {activeTab === "business" && (
              <input
                type="text"
                placeholder="Search business..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="px-4 py-3 rounded-xl border border-gray-200 text-sm w-52 focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
              />
            )}
            {activeTab === "business" && !loading && (
              <span className="text-sm font-semibold text-gray-600 bg-gray-100 px-4 py-3 rounded-xl">
                {bizCount} biz
              </span>
            )}
          </div>
        </div>

        {!isToday && (
          <div className="flex items-center justify-between px-1">
            <p className="text-sm text-gray-500">
              Period{" "}
              <span className="font-mono font-semibold text-indigo-600">
                {activePeriodId}
              </span>
            </p>
            <button
              onClick={() => {
                setPeriodInput(todayId);
                setActivePeriodId(todayId);
              }}
              className="text-xs text-indigo-500 hover:text-indigo-700 font-medium underline underline-offset-2"
            >
              Back to today
            </button>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Activity className="w-10 h-10 text-indigo-400 animate-pulse" />
          </div>
        ) : activeTab === "home" ? (
          <HomeAnalyticsPanel data={homeData} />
        ) : activeTab === "searches" ? (
          <SearchJourneysPanel data={searchesData} />
        ) : bizCount === 0 ? (
          <EmptyState
            label={`No business analytics for period ${activePeriodId}.`}
          />
        ) : (
          <div className="flex flex-col gap-6">
            <Section
              title={`Overview across ${bizCount} businesses`}
              icon={<ChartBar className="w-5 h-5" />}
            >
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
                {[
                  {
                    label: "Profile Views",
                    value: bizTotals.visit ?? 0,
                    icon: <Eye />,
                  },
                  {
                    label: "Calls & WhatsApp",
                    value:
                      (bizTotals.callcc ?? 0) + (bizTotals.whatsappcc ?? 0),
                    icon: <Phone />,
                  },
                  {
                    label: "Enquiries",
                    value: bizTotals.enqSubmit ?? 0,
                    icon: <MessageSquare />,
                  },
                  {
                    label: "Bookings",
                    value: bizTotals.bookSubmit ?? 0,
                    icon: <Calendar />,
                  },
                  {
                    label: "Search Matches",
                    value: bizTotals.matched ?? 0,
                    icon: <Search />,
                  },
                ].map((item, idx) => (
                  <StatCard
                    key={idx}
                    {...item}
                    colorScheme={ADMIN_COLOR_SCHEME}
                  />
                ))}
              </div>

              <div className="grid md:grid-cols-2 gap-8 items-center mb-8">
                <HorizontalBarChart
                  totals={bizTotals as any}
                  colorScheme={ADMIN_COLOR_SCHEME}
                />
                <PieChart
                  calls={bizTotals.callcc ?? 0}
                  whatsapp={bizTotals.whatsappcc ?? 0}
                  enquiries={bizTotals.enqSubmit ?? 0}
                  bookings={bizTotals.bookSubmit ?? 0}
                />
              </div>

              <VerticalBarChart
                totals={bizTotals as any}
                colorScheme={ADMIN_COLOR_SCHEME}
              />
            </Section>

            <div className="flex flex-col gap-5">
              {filteredBiz.map((entry) => (
                <BizCard key={entry._id} entry={entry} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
