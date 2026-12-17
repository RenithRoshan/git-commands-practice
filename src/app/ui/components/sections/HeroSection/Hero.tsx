// import Image from "next/image";
// import ContactLinkInfo from "@/app/ui/components/ContactLinkInfo";
// import { CarouselSlide } from "@/app/ui/components/CarouselSlide";
// import ImgContainerWithBlurLoader from "@/app/ui/components/ImgContainerWithBlurLoader";
// import { BizInfo } from "@/types/BizInfo";
// import AppColor from "@/lib/config/AppColors";
// import AppImages from "@/lib/config/AppImages";
// import addBlurredDataUrls from "@/lib/utils/getBase64";
// import { BizAddress, HHMMA } from "@/lib/utils/utils";
// import { BizMediaProps } from "@/types/BizMediaProps";

// interface HeroProps {
//   id: string;
//   bizData: BizInfo;
// }

// export default async function Hero({ id, bizData }: HeroProps) {
//   const bannerImagesWithBlur = await addBlurredDataUrls(
//     bizData?.banner?.images ?? []
//   );

//   const address: String = BizAddress(
//     bizData?.business.streetAddress,
//     bizData?.business.addressLocality,
//     bizData?.business.city,
//     bizData?.business.postalCode
//   );

//   return (
//     <section id={id} aria-labelledby="business-info" className="section-card">
//       <header
//         className="
//       col-hCenter justify-center 
//       md:flex-col 
//       lg:flex-row lg:items-center 
//       rounded-2xl 
//       transition-all duration-300
//     "
//       >
//         {/* Left — business Info */}
//         <div className="col-hCenter lg:w-1/2 lg:items-center text-center">
//           <div className="row-center lg:justify-center m-4">
//             <Image
//               src={
//                 bizData?.ogImage?.length > 0
//                   ? bizData.ogImage
//                   : AppImages.noBizLogo
//               }
//               alt={`Logo of ${bizData?.ogTitle}`}
//               width={138}
//               height={138}
//               className="border border-gray-200 p-1 rounded-2xl object-cover"
//               unoptimized
//               style={{
//                 borderColor:
//                   bizData?.business?.profile?.colorScheme.primarySelected,
//               }}
//             />
//           </div>

//           {/* business Title */}
//           <h1
//             id="business-info"
//             className="text-2xl md:text-3xl font-bold text-gray-900"
//           >
//             {bizData?.ogTitle}
//           </h1>

//           {/* branch Name */}
//           {(bizData?.business?.branchName ?? "").length > 0 && (
//             <div className="flex justify-center lg:justify-start my-1">
//               <p
//                 className="text-sm font-bold tracking-wide uppercase"
//                 style={{
//                   color:
//                     bizData?.business?.profile?.colorScheme?.primaryColor,
//                 }}
//               >
//                 {bizData?.business?.branchName ?? ""}
//               </p>
//             </div>
//           )}

//           {/* address */}
//           {bizData?.landmark && (
//             <div className="text-sm md:text-base leading-5 text-gray-800 mb-3">
//               <p>{bizData?.landmark}</p>
//               <p>{address.length > 0 ? address : bizData?.location}</p>
//             </div>
//           )}

//           {/* open hours */}
//           <p className="text-base font-semibold mt-4 mb-10 text-gray-900">
//             {HHMMA(bizData?.business.openTime)} -{" "}
//             {HHMMA(bizData?.business.closeTime)}
//           </p>

//           {/* contact buttons */}
//           <ContactLinkInfo bizData={bizData} />
//         </div>

//         {/* right — banner */}
//         {bizData?.banner.images.length > 0 && (
//           <article
//             className="w-full lg:w-1/2 h-auto rounded-lg"
//             aria-label="Business Banner"
//           >
//             <CarouselSlide
//               showDots={false}
//               renderItem={bannerImagesWithBlur.map(
//                 (image: BizMediaProps, index: number) => (
//                   <ImgContainerWithBlurLoader
//                     key={index}
//                     className="w-full h-[210px] md:h-[400px] rounded-lg"
//                     image={image}
//                     height={240}
//                     width={1020}
//                   />
//                 )
//               )}
//             />
//           </article>
//         )}
//       </header>
//     </section>
//   );
// }
