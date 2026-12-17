// import React from 'react';
// import { ColorScheme, BizInfo } from '@/types/BizInfo';
// import AppColor from '@/lib/config/AppColors';

// export type PerformanceCardProps = {
//   perfValue: any;
//   perfName: string;
//   image: string;
//   imageAlt: string;
//   isRating?: boolean;
//   colorScheme: ColorScheme,
//   svgIcon: any,
//   bizData?:BizInfo
// };

// function isNumber(value) {
//   return typeof value === 'number';
// }

// export const PerfCard = ({
//   perfValue,
//   perfName,
//   isRating = false,
//   svgIcon,
//   bizData,
// }: PerformanceCardProps) => {
//   return (
//     <section className="perfCard ">
//       <div>{svgIcon}</div>
//       {isNumber(perfValue) ? (
//         <div className="flex flex-row items-center">
//           <div>
//             <header>
            
//             </header>
//             <p
//               className="perfName font-normal leading-[30.62px] text-center line-clamp-1"
//               style={{ color: AppColor.black }}
//             >
//               {perfName}
//             </p>
//           </div>
//         </div>
//       ) : (
//         <p className="perfValue" style={{ color: AppColor.black }}>
//           {perfValue}
//         </p>
//       )}
//     </section>
//   );
// };
