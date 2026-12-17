// 'use client';
// import { Building2,  Search } from "lucide-react";
// import { useRouter} from "next/navigation";
// import { FormEvent, useEffect, useState } from "react";
// import { createUrl } from "@/lib/utils/utils";
// import { useLocation } from "@/context/LocationContext";
// import CategoryDropdown from "../CategoryDropDown";
// import { getBizTypeNameList } from "@/enums";

// export default function SearchControl({
// }: {
// }) {
//   const router = useRouter();
//   const [context, setContextValue] = useState("");
//   const [category, setcategoryValue] = useState("");
//   const { location: selectedLocation } = useLocation();

//   const bizTypeList = getBizTypeNameList();

//   useEffect(() => {
//     if (bizTypeList?.length && !category) {
//       setcategoryValue(bizTypeList[0]);
//     }
// }, [bizTypeList, category]);

//   function onSubmit(e: FormEvent<HTMLButtonElement | HTMLFormElement>) {
//     e.preventDefault();

//     const newParams = new URLSearchParams();
//     newParams.set("q", context.trim() || "");
//     if (selectedLocation) newParams.set("loc", selectedLocation);
//     if (category.trim()) newParams.set("cat", category.trim());
//     const url = createUrl("/search", newParams);
//     console.log(url);
//     router.push(url);
//   }

//   return (
//     <form
//       onSubmit={onSubmit}
//       className="bg-white bg-opacity-20 rounded-lg shadow-lg col-start 
//       md:search-bar-body items-stretch p-3 space-y-2 w-full mx-auto "
//     >
//       <input
//         type="text"
//         placeholder="What are you looking for?"
//         className="search-bar-input-field-style"
//         value={context}
//         onChange={(e) => setContextValue(e.target.value)}
//       />
//       <div className="relative w-full md:w-1/4">
//         <CategoryDropdown
//           businessTypes={bizTypeList}
//           category={category}
//           setcategoryValue={setcategoryValue}
//         />     
//         <div className="absolute right-9 top-1/2 -translate-y-1/2 h-5 w-px bg-gray-300 pointer-events-none"></div>

//         <Building2
//           className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
//           size={18}
//         />
//       </div>
//       <button
//         className="search-bar-button bg-primary hover:bg-primary-light
//         text-white transition"
//         onClick={onSubmit}
//       >
//         <Search className="w-4 h-4" />
//         Search
//       </button>
//     </form>
//   );
// }
