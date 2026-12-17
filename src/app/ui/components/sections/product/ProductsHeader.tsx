// import { SectionHeaderV2 } from "@/app/ui/components/sectionHeader/SectionHeader";
// import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
// import { BizInfo } from "@/types/BizInfo";
// import Head from "next/head";

// export function ProductsHeader({ 
//   id,
//   bizData, 
//   colorScheme 
// }: { 
//   id: string,
//   bizData: BizInfo; 
//   colorScheme: any 
// }) {
//   const city = bizData.business.city || bizData.business.addressLocality || DEFAULT_LOCATION.city;
//   const businessName = bizData.name || bizData.ogTitle || "Business";

//   return (
//     <>
//       <Head>
//         <title>{`Products – ${businessName} in ${city} | QTick`}</title>
//         <meta 
//           name="description" 
//           content={`Products for ${businessName} –  in ${city}. See what people say about quality.`} 
//         />
//       </Head>

//       <SectionHeaderV2
//         primaryTitle="OUR PRODUCTS"
//         secondaryTitle={`Products of ${businessName} in ${city}`}
//       />
//     </>
//   );
// }
