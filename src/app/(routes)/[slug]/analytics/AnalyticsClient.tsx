// "use client";

// import { AnalyticsResponse, AnalyticsTotals } from "@/app/api/biz/[bizId]/analytics/route";
// import { WhatsappIcon } from "@/app/ui/components/icons/Icons";
// import { useEffect, useState } from "react";
// import { StatCard } from "./StatCard";
// import {
//   EyeIcon, PhoneIcon, LinkIcon, QrCodeIcon, CalendarIcon, CheckIcon, ClockIcon,
//   TagIcon, LayersIcon, BriefcaseIcon, UsersIcon, InfoIcon, ImageIcon, VideoIcon,
//   ShareIcon, FacebookIcon, InstagramIcon, GlobeIcon, LinkedinIcon, XIcon,
//   MapPinIcon, LockIcon, KeyIcon, CheckCircleIcon, SendIcon, AlertCircle, Star
// } from "lucide-react";
// import { BizInfo } from "@/types/BizInfo";
// import { BizNavBar } from "@/app/ui/components/sections/BizNavBarSection/BizNavBar";

// interface MyAnalyticsClientProps {
//   bizData: BizInfo;
// }

// export default function MyAnalyticsClient({ bizData }: MyAnalyticsClientProps) {
//   const [analytics, setAnalytics] = useState<AnalyticsResponse>();
//   const [bizInfo, setBizInfo] = useState<BizInfo>(bizData);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const loadAnalytics = async () => {
//     try {
//       const res = await fetch(`/api/biz/${bizData.bizId}/analytics`);
//       if (!res.ok) throw new Error("Failed to load analytics");
//       const data: AnalyticsResponse = await res.json();
//       console.log(JSON.stringify(data));
//       setAnalytics(data);
//     } catch (err: any) {
//       setError(err.message || "Something went wrong");
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadAnalytics();
//   }, []);

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-20">
//         <div className="text-lg text-gray-600">Loading your analytics...</div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-20">
//         <div className="text-red-600 text-center">
//           <AlertCircle className="w-12 h-12 mx-auto mb-4" />
//           <p className="text-lg font-medium">Oops! {error}</p>
//         </div>
//       </div>
//     );
//   }

//   const STAT_CONFIG: Record<keyof AnalyticsTotals, { label: string; icon: React.ReactNode }> = {
//     matched: { label: "Matched", icon: <Star /> },
//     matchVisit: { label: "Match Visit", icon: <EyeIcon /> },
//     matchCall: { label: "Match Call", icon: <PhoneIcon /> },
//     matchWhatsapp: { label: "Match WhatsApp", icon: <WhatsappIcon /> },
//     linkVisit: { label: "Link Visit", icon: <LinkIcon /> },
//     qrVisit: { label: "QR Visit", icon: <QrCodeIcon /> },
//     visit: { label: "Visits", icon: <EyeIcon /> },
//     bookcc: { label: "Book Clicks", icon: <CalendarIcon /> },
//     bookconfirmcc: { label: "Book Confirm", icon: <CheckIcon /> },
//     registration: { label: "Registrations", icon: <UsersIcon /> },
//     visitHrs: { label: "Visit Hours", icon: <ClockIcon /> },
//     offercc: { label: "Offer Clicks", icon: <TagIcon /> },
//     combocc: { label: "Combo Clicks", icon: <LayersIcon /> },
//     servicecc: { label: "Service Clicks", icon: <BriefcaseIcon /> },
//     groupcc: { label: "Group Clicks", icon: <UsersIcon /> },
//     servinfocc: { label: "Service Info", icon: <InfoIcon /> },
//     reviewcc: { label: "Review Clicks", icon: <Star /> },
//     reviewHrs: { label: "Review Hours", icon: <ClockIcon /> },
//     imagecc: { label: "Image Clicks", icon: <ImageIcon /> },
//     imageHrs: { label: "Image Hours", icon: <ClockIcon /> },
//     reelscc: { label: "Reels Clicks", icon: <VideoIcon /> },
//     reelsHrs: { label: "Reels Hours", icon: <ClockIcon /> },
//     sharecc: { label: "Shares", icon: <ShareIcon /> },
//     fbcc: { label: "Facebook", icon: <FacebookIcon /> },
//     instacc: { label: "Instagram", icon: <InstagramIcon /> },
//     webcc: { label: "Website", icon: <GlobeIcon /> },
//     lncc: { label: "LinkedIn", icon: <LinkedinIcon /> },
//     xcc: { label: "X", icon: <XIcon /> },
//     branchcc: { label: "Branch", icon: <MapPinIcon /> },
//     callcc: { label: "Calls", icon: <PhoneIcon /> },
//     whatsappcc: { label: "WhatsApp", icon: <WhatsappIcon /> },
//     loginPrompt: { label: "Login Prompt", icon: <LockIcon /> },
//     loginRequest: { label: "Login Request", icon: <KeyIcon /> },
//     loginSuccess: { label: "Login Success", icon: <CheckCircleIcon /> },
//     enqInit: { label: "Enquiry Init", icon: <ImageIcon /> },
//     enqSubmit: { label: "Enquiry Submit", icon: <SendIcon /> },
//     bookInit: { label: "Booking Init", icon: <CalendarIcon /> },
//     bookSubmit: { label: "Booking Submit", icon: <CheckCircleIcon /> },
//   };

//   const stats = Object.entries(analytics?.totals ?? {})
//     .map(([key, value]) => {
//       const config = STAT_CONFIG[key as keyof AnalyticsTotals];
//       if (!config) return null;

//       return {
//         key,
//         value,
//         label: config.label,
//         icon: config.icon,
//       };
//     })
//     .filter((item): item is NonNullable<typeof item> => Boolean(item));

//   return (
//     <>
//       <div className="fixed top-0 left-0 w-full z-50">
//         <BizNavBar bizData={bizData} initialSticky />
//       </div> 
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-2 md:px-16 py-8 mt-16">
//           {stats.map((item) => (
//             <StatCard
//               key={item.key}
//               label={item.label}
//               value={item.value}
//               icon={item.icon}
//               colorScheme={bizInfo.business.profile.colorScheme}
//             />
//           ))}
//         </div> 
//     </>
//   );
// }