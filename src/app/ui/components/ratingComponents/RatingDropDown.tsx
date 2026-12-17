// 'use client';
// import React, { useState } from "react";
// import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
// import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
// import Menu from "@mui/material/Menu";
// import MenuItem from "@mui/material/MenuItem";
// import { RatingClient } from "../sections/ReviewsSection/RatingClient";
// import { BizInfo } from "@/types/BizInfo";
// import { PerformanceCardProps } from "../sections/AboutSection/PerfCard";
// import AppColor from "@/lib/config/AppColors";

// export const RatingDropDown =  ({
//   perfValue,
//   perfName,
//   svgIcon,
//   bizData,
// }: PerformanceCardProps) => {
//   const [anchorEl, setAnchorEl] = useState(null);

//   const handleClick = (event) => {
//     setAnchorEl(event.currentTarget);
//   };

//   const handleClose = () => {
//     setAnchorEl(null);
//   };

//   return (
//     <section className="perfCard ">
//       <div>{svgIcon}</div>
//       <button onClick={Boolean(anchorEl) ? handleClose : handleClick}>

//       <div className="flex flex-row items-center">
//         <div>
//           <header>
//             <p
//               className="perfValue"
//               style={{ color: AppColor.black }}
//               aria-label={`Rating value of ${perfName}`}
//             >
//               {perfValue}
//             </p>
//           </header>
//           <p
//             className="perfName font-normal leading-[30.62px] text-center line-clamp-1"
//             style={{ color: AppColor.black }}
//           >
//             {perfName}
//           </p>
//         </div>
//         <div>
//             {Boolean(anchorEl) ? (
//               <ArrowDropUpIcon  fontSize="medium" />
//             ) : (
//               <ArrowDropDownIcon  fontSize="medium" />
//             )}

//           <Menu
//             anchorEl={anchorEl}
//             open={Boolean(anchorEl)}
//             onClose={handleClose}
//           >
//             <RatingClient bizData={bizData!} isDetailedView={false} />
//           </Menu>
//         </div>
//       </div>
//       </button>

//     </section>
//   );
// };
