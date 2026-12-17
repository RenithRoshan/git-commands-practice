// "use client"

// import React, { Suspense } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { useRouter, useSearchParams } from 'next/navigation';
// import Head from "next/head";
// import AppColor from "@/lib/config/AppColors";
// import AppImages from "@/lib/config/AppImages";
// import { createUrl } from "@/lib/utils/utils";
// import AlarmIcon from "../../icons/AlarmIcon";
// import MapIcon from "../../icons/MapIcon";

// export default function HomePage() {

//     const router = useRouter();
//     const searchParams = useSearchParams(); 
    
  
//     function onSubmit(e: React.FormEvent<HTMLFormElement>) {
//       e.preventDefault();
  
//       const val = e.target as HTMLFormElement;
//       const search = val.search as HTMLInputElement;
//       const newParams = new URLSearchParams(searchParams!.toString());
  
//       if (search.value) {
//         newParams.set('q', search.value);
//       } else {
//         newParams.delete('q');
//       }
  
//       router.push(createUrl('/search', newParams));
//     }
  
//     return (
//       <>
//         {" "}
//         <Head>
//           <title>India&apos;s Finest Local Information Service</title>
//           <meta
//             name="description"
//             content="Discover the best local services and businesses in Coimbatore. Search for businesses, services, and more."
//           />
//           <meta
//             name="keywords"
//             content="QTick, QTick Suite, Token , Appointment , Coimbatore , local services, business directory, India"
//           />
//           <meta
//             property="og:title"
//             content="India's Finest Local Information Service"
//           />
//           <meta
//             property="og:description"
//             content="Discover the best local services and businesses in Coimbatore. Search for businesses, services, and more."
//           />
//           <meta property="og:image" content={AppImages.qtick_logo} />
//           <meta property="og:url" content="https://qa.qtick.biz/" />
//         </Head>
//         <Suspense fallback={<div>Loading...</div>}>
//           <section
//             className="hero container max-w-full items-start"
//             style={{
//               backgroundColor: AppColor.primary,
//               boxShadow: "0px 7px 14px 0px rgba(0, 0, 0, 0.25)",
//             }}
//           >
//             <main
//               className="fixed mx-auto text-black text-lg leading-relaxed w-full max-w-screen-2xl"
//               style={{
//                 boxShadow: "0px 7px 14px 0px rgba(0, 0, 0, 0.25)",
//               }}
//             >
//               <nav className="item-center content-center bg-white border-gray-200  pb-2.5 dark:bg-white">
//                 <div className="flex flex-wrap justify-between items-center">
//                   <Link
//                     href="https://qa.qtick.biz/"
//                     className="flex items-center pl-2 pt-2"
//                   >
//                     <Image
//                       className="w-[32px] md:w-[34px] rounded-md justify-center items-center"
//                       src={AppImages.noBizLogo}
//                       alt={"test"}
//                       width={40}
//                       height={40}
//                       unoptimized
//                     />
//                   </Link>
//                   <div className="flex items-end lg:order-2">
//                     <a
//                       href="#"
//                       className="text-gray-800 dark:text-white hover:bg-gray-50 focus:ring-4 focus:ring-gray-300 font-medium rounded-lg text-sm px-4 py-2 lg:px-5 lg:py-2.5 mr-2 dark:hover:bg-gray-700 focus:outline-none dark:focus:ring-gray-800"
//                     >
//                       <AlarmIcon iconColor={""} />
//                     </a>
//                     <a
//                       href="#"
//                       className="text-white  hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-4 py-2 lg:px-5 lg:py-2.5 mr-2  focus:outline-none dark:focus:ring-blue-800"
//                       style={{ backgroundColor: AppColor.primary }}
//                     >
//                       Login / Signup
//                     </a>
//                     <button
//                       data-collapse-toggle="mega-menu"
//                       type="button"
//                       className="inline-flex items-center p-2 ml-1 text-sm text-gray-500 rounded-lg lg:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600"
//                       aria-controls="mega-menu"
//                       aria-expanded="false"
//                     >
//                       <span className="sr-only">Open main menu</span>
//                       <svg
//                         aria-hidden="true"
//                         className="w-6 h-6"
//                         fill="currentColor"
//                         viewBox="0 0 20 20"
//                         xmlns="http://www.w3.org/2000/svg"
//                       >
//                         <path
//                           fillRule="evenodd"
//                           d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
//                           clipRule="evenodd"
//                         ></path>
//                       </svg>
//                     </button>
//                   </div>
//                   <div
//                     id="mega-menu"
//                     className="hidden justify-between items-center w-full text-sm lg:flex lg:w-auto lg:order-1  pt-2"
//                   >
//                     <ul className="flex flex-col mt-4 font-medium lg:flex-row lg:space-x-8 lg:mt-0">
//                       <li>
//                         <a
//                           href="#"
//                           className="block py-2 pr-4 pl-3 text-black border-b border-gray-100 hover:bg-gray-50 lg:hover:bg-transparent lg:border-0 lg:hover:text-blue-600 lg:p-0 dark:text-black lg:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-blue-500 lg:dark:hover:bg-transparent dark:border-gray-700"
//                           aria-current="page"
//                         >
//                           Dashboard
//                         </a>
//                       </li>
//                       <li>
//                         <button
//                           id="mega-menu-dropdown-button"
//                           data-dropdown-toggle="mega-menu-dropdown"
//                           className="flex justify-between items-center py-2 pr-4 pl-3 w-full font-medium text-gray-700 border-b border-gray-100 lg:w-auto hover:bg-gray-50 lg:hover:bg-transparent lg:border-0 lg:hover:text-blue-600 lg:p-0 dark:text-black lg:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-blue-500 lg:dark:hover:bg-transparent dark:border-gray-700"
//                         >
//                           Services{" "}
//                           <svg
//                             aria-hidden="true"
//                             className="ml-1 w-5 h-5 lg:w-4 lg:h-4"
//                             fill="currentColor"
//                             viewBox="0 0 20 20"
//                             xmlns="http://www.w3.org/2000/svg"
//                           >
//                             <path
//                               fillRule="evenodd"
//                               d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
//                               clipRule="evenodd"
//                             ></path>
//                           </svg>
//                         </button>
//                       </li>
//                     </ul>
//                   </div>
//                 </div>
//               </nav>
//             </main>
//             <div
//               className="flex flex-col h-screen w-full items-center"
//               style={{ backgroundColor: AppColor.white }}
//             >
//               <span className="flex justify-center text-center text-[32px] md:text-[48px] pt-28 pb-12 line-clamp-4">
//                 India&apos;s Finest Local Information Service
//               </span>

//               <div className="flex flex-row">
//                 <div className="flex flex-row justify-center rounded-full border-[1.0px] bg-white mr-8">
//                   <div className="flex rounded-l-full bg-gray-200 px-4 py-1 justify-center items-center ">
//                     <MapIcon iconColor={AppColor.black} />
//                   </div>
//                   <div
//                     className="flex bg-white rounded-r-full px-12 py-1 justify-center items-center"
//                     style={{ backgroundColor: AppColor.primary }}
//                   >
//                     <span style={{ color: AppColor.white }}>Coimbatore</span>
//                   </div>
//                 </div>

//                 <form onSubmit={onSubmit} className="w-full md:w-[400px]">
//                   <div className="relative">
//                     <label htmlFor="search" className="sr-only">
//                       Search for Business
//                     </label>
//                     <input
//                       type="text"
//                       id="search"
//                       name="search"
//                       placeholder="Search for Business..."
//                       autoComplete="off"
//                       defaultValue=""
//                       className="w-full md:w-[400px] px-4 py-2 text-sm text-black placeholder:text-neutral-500 border h-12 shadow p-4 rounded-full dark:text-gray-800 dark:border-gray-700"
//                     />
//                     <button type="submit">
//                       <svg
//                         className="text-teal-400 h-5 w-5 absolute top-3.5 right-3 fill-current dark:text-teal-300"
//                         xmlns="http://www.w3.org/2000/svg"
//                         version="1.1"
//                         x="0px"
//                         y="0px"
//                         viewBox="0 0 56.966 56.966"
//                       >
//                         <path d="M55.146,51.887L41.588,37.786c3.486-4.144,5.396-9.358,5.396-14.786c0-12.682-10.318-23-23-23s-23,10.318-23,23  s10.318,23,23,23c4.761,0,9.298-1.436,13.177-4.162l13.661,14.208c0.571,0.593,1.339,0.92,2.162,0.92  c0.779,0,1.518-0.297,2.079-0.837C56.255,54.982,56.293,53.08,55.146,51.887z M23.984,6c9.374,0,17,7.626,17,17s-7.626,17-17,17  s-17-7.626-17-17S14.61,6,23.984,6z"></path>
//                       </svg>
//                     </button>
//                   </div>
//                 </form>
//               </div>
//             </div>
//             {/* <Image 
//             src={AppImages.chat}
//             alt="Queue Management Illustration"
//             height={500}
//             width={500}
//             className="w-24 h-24 object-center pt-12"     
//           /> */}
//           </section>
//         </Suspense>
//       </>
//     );
//   }