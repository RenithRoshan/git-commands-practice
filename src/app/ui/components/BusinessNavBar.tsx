// 'use client';
// import { BizInfo } from "@/types/BizInfo";
// import React, { useEffect, useRef, useState } from "react";
// import Image from "next/image";
// import { MenuItemList } from "./MenuItemList";
// import { BookAppointmentButton } from "../../(routes)/biz/[slug]/components/BookAppointmentButton";
// import { MenuDrawerButton } from "./MenuDrawerButton";
// import Link from "next/link";
// import AppColor from "@/lib/config/AppColors";
// import AppImages from "@/lib/config/AppImages";

// export const BusinessNavBar = ({ bizData }: { bizData: BizInfo }) => {
//   const {
//     business: { profile: { colorScheme } = {} } = {},
//     seoSchema,
//     ogImage,
//     ogImageAlt = "Business logo",
//     ogTitle,
//   } = bizData;

//   const [isSticky, setIsSticky] = useState(false);
//   const businessNavBarRef = useRef<HTMLDivElement>(null);

//     useEffect(() => {
//       const handleScroll = () => {
//         const headerHeight = 88;
//         if (businessNavBarRef.current) {
//           const navBarTop =
//             businessNavBarRef.current.getBoundingClientRect().top;
//           if (navBarTop <= headerHeight) {
//             setIsSticky(true);
//           } else {
//             setIsSticky(false);
//           }
//         }
//       };

//       window.addEventListener("scroll", handleScroll);

//       return () => {
//         window.removeEventListener("scroll", handleScroll);
//       };
//     }, []);

//   const [query, setQuery] = useState("");

//     const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//       setQuery(e.target.value);
//     };

//   return (
//       <header
//         ref={businessNavBarRef}
//         className={`business-nav-bar ${
//           isSticky
//             ? "sticky top-[88px] z-50 shadow-md"
//             : "relative mb-[48px] "
//         } `}
//         style={{
//           backgroundColor: colorScheme?.backgroundColor ?? AppColor.primary,
//           boxShadow: "0px 7px 14px 0px rgba(0, 0, 0, 0.25)",
//         }}
//       >
//       <div className="flex flex-row pt-1 md:pt-0 h-auto md:h-10 justify-between">
//         {/* Logo and Title */}
//         {isSticky && (
//           <div className="flex flex-row justify-center items-center">
//             <Link href={`/${seoSchema?.id}`}>
//               <Image
//                 className="w-[32px] md:w-[34px] rounded-md"
//                 src={ogImage?.length ? ogImage : AppImages.noBizLogo}
//                 alt={ogImageAlt}
//                 width={40}
//                 height={40}
//                 priority
//                 unoptimized
//               />
//             </Link>
//             <p className="leading-[1.2] line-clamp-1 text-[16px] md:text-[18px] font-semibold ml-2 mr-4 text-center text-black my-auto overflow-hidden">
//               {ogTitle}
//             </p>
//           </div>
//         )}

//         {/* Navigation */}
//         <nav
//           className={`flex flex-row justify-between items-center ${
//             isSticky ? "" : "w-full"
//           }`}
//         >
//           <MenuItemList
//             classNameUL={`hidden lg:flex flex-row justify-end font-bold text-black ${
//               isSticky ? "ml-auto" : ""
//             }`}
//             bizData={bizData}
//             isSticky
//           />
//           <div className="flex flex-row ml-auto justify-end items-center">
//             <BookAppointmentButton bizData={bizData} />
//             <MenuDrawerButton bizData={bizData} isSticky/>
//           </div>
//         </nav>
//       </div>
//     </header>
//   );
// };
