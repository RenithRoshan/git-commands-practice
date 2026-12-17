// import { SectionHeaderV2 } from "@/app/ui/components/sectionHeader/SectionHeader";
// import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
// import { BizInfo } from "@/types/BizInfo";
// import Head from "next/head";

// export function ReviewsHeader({ 
//   bizData, 
// }: { 
//   bizData: BizInfo; 
// }) {
//   const city = bizData.business.city || bizData.business.addressLocality || DEFAULT_LOCATION.city;;
//   const businessName = bizData.name || bizData.ogTitle || "Business";
//   const category = bizData.bizType || "Business";

//   return (
//     <>
//       <Head>
//         <title>{`Ratings & Reviews – ${businessName} in ${city} | QTick`}</title>
//         <meta 
//           name="description" 
//           content={`Read verified customer reviews & ratings for ${businessName} – ${category} in ${city}. See what people say about services, experience & quality.`} 
//         />
//       </Head>

//       <SectionHeaderV2
//         primaryTitle="OUR REVIEWS"
//         secondaryTitle={`Ratings & Reviews of ${businessName} in ${city}`}
//       />
//     </>
//   );
// }
