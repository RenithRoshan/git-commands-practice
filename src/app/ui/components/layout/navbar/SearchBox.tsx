// 'use client';

// import { useRouter, useSearchParams } from "next/navigation";
// import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
// import AppColor from "@/lib/config/AppColors";
// import { createUrl } from "@/lib/utils/utils";
// import { useState, useEffect, FormEvent } from "react";

// export default function SearchBox() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const [searchValue, setSearchValue] = useState("");

//   useEffect(() => {
//     setSearchValue(searchParams?.get("q") || "");
//   }, [searchParams]);

//   function onSubmit(e: FormEvent<HTMLFormElement>) {
//     e.preventDefault();
//     const trimmed = searchValue.trim();
//     if (!trimmed) return;

//     const newParams = new URLSearchParams();
//     newParams.set("q", trimmed);
//     const url = createUrl("/search", newParams);
//     console.log(url);
//     router.push(url);
//   }

//   return (
//     <form onSubmit={onSubmit} className="relative w-full md:w-[300px]">
//       <label htmlFor="search" className="sr-only">
//         Search for Business
//       </label>
//       <input
//         id="search"
//         type="text"
//         name="search"
//         placeholder="Search for Business..."
//         autoComplete="off"
//         value={searchValue}
//         onChange={(e) => setSearchValue(e.target.value)}
//         className="w-full rounded-lg border-[0.5px] bg-white px-5 py-1 text-sm text-black placeholder:text-neutral-500"
//         style={{ borderColor: AppColor.primary }}
//       />
//       <div className="absolute right-0 top-0 mr-3 flex h-full items-center">
//         <MagnifyingGlassIcon className="h-4" aria-hidden="true" />
//       </div>
//     </form>
//   );
// }
