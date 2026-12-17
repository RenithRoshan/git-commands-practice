// 'use client';
// import { useState } from "react";
// import { ComboOfferProps, BizInfo } from "@/types/BizInfo";
// import ExpandableHorizontalGridView from "@/app/ui/components/ExpandableHorizontalGridView";
// import { CombosCardClient } from "./CombosCardClient";
// import { SectionHeader } from "@/app/ui/components/sectionHeader/SectionHeader";
// import EmptyResult from "@/app/ui/components/EmptyResult";

// export default function CombosClient({
//   filteredCombos,
//   colorScheme,
//   bizData
// }: {
//   filteredCombos: ComboOfferProps[];
//   colorScheme: any;
//   bizData: BizInfo
// }) {
//   const [query, setQuery] = useState("");

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setQuery(e.target.value);
//   };

//   const filtered = filteredCombos.filter((combo) =>
//     combo.name.toLowerCase().includes(query.toLowerCase())
//   );

//   return (
//     <>      
//         <SectionHeader
//           id={"our-combos"}
//           primaryTitle={`Combos in ${bizData.ogTitle}`}
//           secondaryTitle={"OUR COMBOS"}
//           colorScheme={bizData.business.profile.colorScheme}
//           highlightWord={"Combos"}
//           handleChange={handleChange}
//           searchPlaceHolder="Search..."
//           showSearch={true}
//           />

        
//       {filtered.length > 0? (
//         <ExpandableHorizontalGridView
//           items={filtered}
//           initialRows={3}
//           showFilterInBottom={true}
//           renderItem={(item: ComboOfferProps) => (
//             <CombosCardClient key={item.id} combos={item} colorScheme={colorScheme} bizSlug={bizData.slugName} />
//           )}
//           className="grid grid-cols-1 lg:grid-cols-3 md:grid-cols-2 grid-flow-row gap-4"
//         />
//       ):<EmptyResult />}
//     </>
//   );
// }
