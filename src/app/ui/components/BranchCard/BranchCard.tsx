// 'use client';
// import React from "react";
// import { BranchProps, ColorScheme } from "@/types/BizInfo";
// import { RatingCard } from "../ratingComponents/RatingCard";
// import { ImgContainer } from "../ImgContainer";
// import { UserActionCode } from "@/types/UserAction";
// import { useRouter } from 'next/navigation';
// import { BranchNavigateArrow } from "./BranchNavigateArrow";
// import { BranchAddress, storeUserAction } from "@/lib/utils/utils";

// export const BranchCard = ({
//   branch,
//   logo,
//   name,
//   landmark,
//   colorScheme,
// }: {
//   branch: BranchProps;
//   logo: any;
//   name: string;
//   landmark: string;
//   colorScheme: ColorScheme;
// }) => {
//   const address: string = BranchAddress(branch.addr_area, branch.addr_city);
//   const nameFirstLetter: string = name.length > 0 ? name.substring(0, 2).toUpperCase() : "-";

//   const router = useRouter();

//   const handleNavigation = () => {
//     storeUserAction(UserActionCode.BRANCH_CC);
//     router.push(`/${branch.slug}`); 
//   };

//   return (
//     <div
//       className="flex mr-4 md:mr-4 lg:mr-4
//           pr-2 md:pr-2 lg:pr-3 
//           border-[0.9px] bg-clip-border rounded-lg justify-normal items-center
//           hover:bg-gray-100 hover:ring-gray-100 relative 
//           h-[120px] md:h-[130px] lg:h-[155px] w-auto"
//       style={{
//         borderColor: `${colorScheme.primarySelected}`,
//         backgroundColor: `${colorScheme.background}`,
//       }}
//     >
//       <ImgContainer
//         className="h-full overflow-hidden rounded-l-lg w-[205px] md:w-[180px] lg:w-[240px] bg-clip-border"
//         imgClassName="h-full w-full rounded-l-lg border-[0.0px] "
//         src={logo}
//         alt={name}
//         color={`${colorScheme.primarySelected}`}
//         borderColor={colorScheme.primarySelected}
//         backgroundColor={colorScheme.primaryBg}
//         placeHolderStr={nameFirstLetter}
//       />

//       <div className="flex flex-col w-full h-full justify-between items-center pl-3.5 py-3.5 ">
//         <div className="flex flex-col items-center">
//           <p
//             className="branch-card-header"
//             style={{
//               color: `${colorScheme.onPrimary}`,
//             }}
//           >
//             {name}
//           </p>
//           <p
//             className="branch-card-sub-header"
//             style={{
//               color: `${colorScheme.onPrimary}`,
//             }}
//           >
//            {landmark}
//           </p>
//         </div>

//         <div className="flex flex-row w-full justify-between">
//           <RatingCard rating={branch.rating} colorScheme={colorScheme} />
//           <div className="mr-1" onClick={()=>handleNavigation()}><BranchNavigateArrow colorScheme={colorScheme} /></div>
//         </div>
//       </div>
//     </div>
//   );
// };
