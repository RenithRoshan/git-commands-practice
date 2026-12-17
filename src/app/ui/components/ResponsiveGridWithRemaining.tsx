// 'use client';

// import { GenericListProps } from "@/lib/utils/helpers";
// import { storeUserAction } from "@/lib/utils/utils";

// const ResponsiveGridWithRemaining = <T,>({
//   items,
//   renderItem,
//   initialRows = 2,
//   maxCols = 3,
//   className = "grid grid-rows-2 md:grid-rows-4 lg:grid-rows-2 grid-flow-row md:grid-flow-col gap-4",
//   onViewAll,
//   userActionCode,
//   showMoreItem,
// }: GenericListProps<T>) => {
//   const maxVisibleItems = initialRows * maxCols;
//   const visibleItems = items.slice(0, maxVisibleItems);

//   const remainingCount = items.length - maxVisibleItems;

//   const totalLength = items.length ;

//   const handleViewAll =
//     onViewAll != null
//       ? () => {
//           if (userActionCode != null) storeUserAction(userActionCode);

//           onViewAll();
//         }
//       : () => {};

//   return (
//     <div className={`${className}`}>
//       {visibleItems.map((item, index) =>
//       maxVisibleItems < totalLength && maxVisibleItems - 1 == index ? (
//           <div key={index} onClick={() => handleViewAll()} style={{ cursor: 'pointer' }}>
//             {showMoreItem}
//           </div>
//         ) : (
//           <div key={index}>{renderItem(item, index)}</div>
//         )
//       )}
//     </div>
//   );
// };



// export default ResponsiveGridWithRemaining;


