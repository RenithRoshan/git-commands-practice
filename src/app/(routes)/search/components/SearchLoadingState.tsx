'use client';

import React from "react";

type Props = {
  viewType: "grid" | "list";
  count?: number;
};

export default function SearchLoadingState({ viewType, count = 6 }: Props) {
  return (
    <section className="pt-0">
      {viewType === "list" ? (
         <div className="animate-pulse flex flex-col gap-4 ">
         {[...Array(3)].map((_, i) => (
           <div
             key={i}
             className="flex flex-row gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
           >
             {/* Image Placeholder */}             
             <div className="relative bg-white">
               <div className="w-56 h-56  simmer-effect rounded-2xl opacity-60" >
                 <div className="overlay-gradient" />
               </div>
             </div>
   
             {/* Content Section */}
             <div className="flex flex-col justify-center flex-1 gap-3">
               {/* Top Badges */} 
   
               {/* Title & Location */}
               <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <div className="h-4 w-1/4 simmer-color rounded" />
                    <div className="h-4 w-4 simmer-color rounded-full" />
                 </div>
                 <div className="h-3 w-1/3 simmer-color rounded" />
               </div>
   
               {/* Description */}
               <div className="flex flex-col gap-2">
                 <div className="h-3 w-3/4 simmer-color rounded" />
                 <div className="h-3 w-2/3 simmer-color rounded" />
               </div>
   
               {/* Divider */}
               <div className="border-t border-gray-100 my-2" />
   
               {/* Bottom Info (Category, Rating, Reviews) */}
               <div className="flex justify-between items-center">
                 <div className="flex items-center gap-2">
                   <div className="h-4 w-4 simmer-color rounded-full" />
                   <div className="h-4 w-24 simmer-color rounded" />
                 </div>
   
                 <div className="flex items-center gap-2">
                   <div className="h-4 w-10 simmer-color rounded" />
                   <div className="h-4 w-20 simmer-color rounded" />
                 </div>
               </div>
             </div>
           </div>
         ))}
       </div>
      ) : (
        <div className="search-grid auto-rows-fr">
          {Array.from({ length: count }).map((_, i) => (
            <div key={i} className="w-full animate-pulse ">
              <div className="grid-card">
                <div className="rounded-md">
                  <div className="relative block min-h-[250px]">
                    <div className="block w-full h-full">
                      <div className="absolute left-0 top-0 ml-3 mt-3 z-[2] flex gap-2">
                        <div className="badge badge-light w-[70px] simmer-color"> </div>
                        <div className="badge badge-light w-[40px] simmer-color"> </div>
                        <div className="badge badge-light w-[70px] simmer-color"> </div>
                      </div>
                      <div className="overlay-gradient" />
                    </div>
 
                  </div>

                  <div className="relative pt-[2.6rem] px-4 pb-[1.8rem] block w-full bg-white ">
                    <div className="grid-avatar top-[-28px] left-[15px] simmer-color">
                      <div className="block h-full w-full rounded-full  object-fill"></div>
                    </div>

                    <div className="w-full flex flex-col gap-4 ">
                      <div className="w-1/2 flex flex-row justify-center items-center gap-4">
                        <div className="w-full h-3 simmer-effect" /> 
                        <div className="rounded-full h-[20px] w-[25px] simmer-effect" />
                      </div>
                      <div className="w-1/2 flex flex-row justify-center items-center gap-4">
                        <div className="rounded-full h-[20px] w-[25px] simmer-effect" />
                        <div className="w-full h-3 simmer-effect" /> 
                      </div>
                    </div>

                    <div className="w-full flex flex-row gap-4 my-4">
                      <div className="w-1/2 flex flex-row justify-center items-center gap-4"> 
                        <div className="w-[50px] h-3 simmer-effect" />
                        <p className="font-light">{"|"}</p>
                        <div className="w-[50px] h-3 simmer-effect" />
                        <p className="font-light">{"|"}</p>
                        <div className="w-[50px] h-3 simmer-effect" />
                      </div>
                    </div>

                    {/* <Divider />  Add Later @pradeep*/}

                    <div className="w-full flex flex-row gap-4 justify-between items-center mt-4">
                      <div className="w-1/2 flex flex-row justify-center items-center gap-4">
                        <div className="rounded-full h-[30px] w-[40px] simmer-effect" />
                        <div className="w-full h-3 simmer-effect" /> 
                      </div>

                      <div className="w-1/2 flex flex-row justify-center items-center gap-4">
                        <div className="rounded-sm h-[20px] w-[50px] simmer-effect" />
                        <div className="w-1/2 h-3 simmer-effect" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
