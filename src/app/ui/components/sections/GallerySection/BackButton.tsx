"use client"
import React from 'react'
import { BackArrowIcon } from '../../icons/Icons';

export const BackButton = ({ title, className }: { title?: string; className?: string }) => {

  const goBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "/";
    }
  };

  return (
    <div className="w-full sticky z-40 top-[54px] md:top-[66px] py-3">
      <div className="flex w-full items-center px-4 md:px-8 relative min-h-[32px]">
        <div
          className={`flex items-center gap-2 font-bold transition cursor-pointer hover:text-gray-600 active:scale-95 ${className}`}
          onClick={goBack}
        >
          <BackArrowIcon />
          <span className="text-sm md:text-base">Back</span>
        </div>

        {title && (
          <span className="absolute left-1/2 -translate-x-1/2 text-base md:text-lg text-gray-900 font-bold tracking-tight whitespace-nowrap pointer-events-none">
            {title}
          </span>
        )}
      </div>
    </div>
  );

  // return (
  //   <div className="flex flex-row justify-start items-center">
  //     <button
  //       className="flex flex-grow text-center item-center gap-2 mx-6 my-2"
  //       onClick={goBack}
  //     >
  //       <svg
  //         xmlns="http://www.w3.org/2000/svg"
  //         fill="none"
  //         viewBox="0 0 20 20"
  //         strokeWidth="2.0"
  //         stroke="white"
  //         className="size-6"
  //       >
  //         <path
  //           strokeLinecap="round"
  //           strokeLinejoin="round"
  //           d="M6.75 15.75 3 12m0 0 3.75-3.75M3 12h18"
  //         />
  //       </svg>
  //       <p className="text-white">Back to Home</p>
  //     </button>
  //     <span>Images</span>
  //   </div>
  // );
}
