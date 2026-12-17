// 'use client';
// import { ReviewProps, BizInfo } from "@/types/BizInfo";
// import React, { useEffect, useState } from "react";
// import { UseDeviceOrientation } from "@/lib/config/UseDeviceOrientation";
// import Rating from "@mui/material/Rating";
// import { AiOutlineClose } from "react-icons/ai";
// import CustomDialog from "./CustomDialog";
// import { ReviewPage } from "./sections/ReviewsSection/ReviewPage";

// export const StarRatingButton = ({
//   bizData,
// }: {
//   bizData: BizInfo;
// }) => {
//   const [showModal, setShowModal] = useState(false);

//   const openModalHandler = () => {
//     setShowModal(true);
//   };
//   const closeModalHandler = () => {
//     setShowModal(false);
//   };

//   const { orientation } = UseDeviceOrientation();
//   const [isClient, setIsClient] = useState(false);

//   useEffect(() => {
//     setIsClient(true);
//   }, []);
//   return (
//     <>
//       {isClient && (
//         <CustomDialog
//           orientation={orientation}
//           title="Reviews"
//           isOpen={showModal}
//           onclose={closeModalHandler}
//           titleChildren={
//             <div
//               className="flex py-1 px-4  justify-between flex-row items-center"
//               style={{
//                 backgroundColor: `${bizData?.business.profile.colorScheme.primary}`,
//               }}
//             >
//               <div className="">
//                 <p
//                   className="text-xl"
//                   style={{
//                     color: `${bizData?.business.profile.colorScheme.onPrimaryColor}`,
//                   }}
//                 >
//                   Reviews
//                 </p>
//               </div>
//               <div className="justify-center">
//                 <button onClick={closeModalHandler}>
//                   <AiOutlineClose
//                     className="h-[32px] w-[24px] pt-2"
//                     style={{
//                       color: `${bizData?.business.profile.colorScheme.onPrimaryColor}`,
//                     }}
//                   />
//                 </button>
//               </div>
//             </div>
//           }
//           contentChildren={
//             <div className="list mx-0 py-4">
//               {bizData?.reviews.map((review: ReviewProps, index: number) => (
//                 <ReviewPage
//                   key={index}
//                   review={review}
//                   colorScheme={bizData?.business.profile.colorScheme}
//                 />
//               ))}
//             </div>
//           }
//         />
//       )}
//       {bizData?.business.ratingValue > 0 ? (
//         <div className="text-center">
//           <button onClick={openModalHandler}>
//             {isClient && (
//               <Rating
//                 suppressHydrationWarning={true}
//                 name="size-medium"
//                 value={bizData.business.ratingValue}
//                 readOnly
//                 className="flex justify-center items-center px-6 py-1"
//               />
//             )}
//             <p className="text-primaryBlue text-lg font-normal">
//               {bizData.business.ratingValue} / 5.0 (
//               <span className="underline">
//                 {bizData.business.ratingCount} Ratings
//               </span>
//               )
//             </p>
//           </button>
//         </div>
//       ) : null}
//     </>
//   );

//   return (
//     <>
//       {bizData.business.ratingValue > 0 ? (
//         <button onClick={openModalHandler}>
//           <Rating
//             suppressHydrationWarning={true}
//             name="size-medium"
//             value={bizData.business.ratingValue}
//             readOnly
//             className="flex justify-center items-center p-1"
//           />
//           <p className="text-primaryBlue pt-3 text-lg font-normal">
//             {bizData.business.ratingValue} / 5.0 (
//             <span className="underline">
//               {bizData.business.ratingCount} Ratings
//             </span>
//             )
//           </p>
//         </button>
//       ) : null}
//     </>
//   );
// };
