// import { ImgContainer } from "@/app/ui/components/ImgContainer";
// import { ColorScheme, ComboOfferProps } from "@/types/BizInfo";

// export const CombosCard = ({
//   combos,
//   colorScheme,
//   isSelected,
// }: {
//   combos: ComboOfferProps;
//   colorScheme: ColorScheme;
//   isSelected: boolean;
// }) => {
//   return (
//     <div
//       className="bg-clip-border rounded-lg lg:rounded-lg"
//       style={{
//         backgroundColor: `${colorScheme.backgroundColor}`,
//       }}
//     >
//       <div
//         className="border-[2.0px] hover:bg-gray-100 hover:ring-gray-100 relative h-[95px] md:h-[102px] 
//         flex bg-clip-border rounded-lg lg:rounded-lg justify-normal "
//         style={{
//           borderColor: `${colorScheme.primarySelected}`,
//           backgroundColor: isSelected
//             ? `${colorScheme.primaryBg}`
//             : `${colorScheme.backgroundColor}`,
//           boxShadow: isSelected
//             ? "0 4px 8px rgba(0, 0, 0, 0.2)"
//             : "0 1px 2px rgba(0, 0, 0, 0.2)",
//         }}
//       >
//         <div
//           className="h-[90px] md:h-[100px] p-2 w-full md:w-[450px] lg:w-[500px]
//         flex bg-clip-border rounded-lg lg:rounded-lg justify-normal "
//           style={{
//             borderColor: `${colorScheme.primarySelected}`,
//           }}
//         >
//           <ImgContainer
//             src={combos.image}
//             alt={combos.alt}
//             color={
//               isSelected
//                 ? `${colorScheme.primary}`
//                 : `${colorScheme.primarySelected}`
//             }
//             borderColor={colorScheme.primarySelected}
//             backgroundColor={
//               isSelected
//                 ? `${colorScheme.backgroundColor}`
//                 : `${colorScheme.primaryBg}`
//             }
//             imgClassName="h-full w-full rounded-lg lg:rounded-lg"
//             className="border-[1.0px] rounded-lg lg:rounded-lg h-full w-[100px] md:w-[110px] mr-2"
//             placeHolderStr={combos.qCode}
//           />

//           <div className="flex flex-col w-full h-full justify-between">
//             <div className="flex flex-col">
//               <h4
//                 className="card-header line-clamp-2"
//                 style={{
//                   color: `${colorScheme.onPrimary}`,
//                 }}
//               >
//                 {combos.name}
//               </h4>
//             </div>
//             <div
//               className="mt-1"
//               style={{
//                 color: `${colorScheme.primaryHighlightColor}`,
//               }}
//             >
//               <div className="flex flex-row justify-start content-start">
//                 <p className="flex justify-start card-details font-semibold">
//                   {combos.price}
//                 </p>
//                 {combos.duration != null && combos.duration > 0 ? (
//                   <div className="flex justify-center items-center">
//                     <div className="mx-2 inline-block h-[10px] min-h-[1em] w-0.5 self-stretch bg-gray-400 dark:bg-gray-400 items-center justify-center mt-[2.0px]"></div>
//                     <p
//                       className="card-details font-normal"
//                       style={{
//                         color: `${colorScheme.onPrimary}`,
//                         opacity: 0.8,
//                       }}
//                     >
//                       {combos.duration}
//                     </p>
//                     <p
//                       className="text-xs font-normal ml-1 justify-center items-center"
//                       style={{
//                         color: `${colorScheme.onPrimary}`,
//                         opacity: 0.8,
//                       }}
//                     >
//                       {"mins"}
//                     </p>
//                   </div>
//                 ) : null}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };
