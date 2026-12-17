"use client";
import React, { useState } from "react";
import DrawerView from "./MenuDrawer";
import { BizInfo } from "@/types/BizInfo";
import { MenuItemList } from "./MenuItemList";
import ExitIcon from "./alert/ExitIcon";


export const MenuDrawerButton = ({
  bizData,
  isSticky,
}: {
  bizData: BizInfo;
  isSticky: boolean;
}) => {
  const [openDrawer, setDrawerState] = useState<boolean>(false);

  const colorSchemeData = bizData.business.profile.colorScheme;

  const changeDrawerState = (e) => {
    setDrawerState(e);
  };

  return (
    <div className="lg:hidden my-auto ml-2 mr-2 flex justify-center">
      <DrawerView
        isOpen={openDrawer}
        callback={changeDrawerState}
        bizData={bizData}
        headerChildren={
          <div className="flex justify-between items-center px-2 py-3">
            <p className="text-white text-xl">Menu</p>
            <button onClick={() => changeDrawerState(false)}>
              <ExitIcon iconColor="#fff" />
            </button>
          </div>
        }
        contentChildren={
          <div className="flex flex-col justify-between h-full">
            {/* Navigation Items */}
            <nav className="flex flex-col">
              <MenuItemList
                classNameUL="flex-col space-y-3 font-semibold p-2"
                closeDrawer={() => changeDrawerState(false)}
                bizData={bizData}
                isSticky={isSticky}
              />
            </nav>
            {/* Divider */}
            <hr className="border-gray-200" />
          </div>
        }
      />

      {/* Menu Button */}
      <button
        onClick={() => changeDrawerState(true)} style={{color: colorSchemeData.onPrimaryBg}}
        className="text-gray-700 hover:text-[#184a8c] transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
          className="w-7 h-7"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
          />
        </svg>
      </button>
    </div>
  );

  // return (
  //   <div className="lg:hidden my-auto ml-2 mr-2 flex justify-center">
  //     <DrawerView
  //       isOpen={openDrawer}
  //       callback={changeDrawerState}
  //       bizData={bizData}
  //       headerChildren={
  //         <div className="flex justify-between items-center">
  //           <div className="flex justify-start font-semibold">Menu</div>
  //           <div className="flex justify-end" style={{ color: AppColor.white }}>
  //             <ExitIcon iconColor={AppColor.white} />
  //           </div>
  //         </div>
  //       }
  //       contentChildren={
  //         <MenuItemList
  //           classNameUL={"flex-col font-bold"}
  //           closeDrawer={() => changeDrawerState(false)}
  //           bizData={bizData}
  //         />
  //       }
  //     />
  //     <button onClick={() => changeDrawerState(true)}>
  //       <svg
  //         xmlns="http://www.w3.org/2000/svg"
  //         fill="none"
  //         viewBox="0 0 24 24"
  //         strokeWidth="1.5"
  //         stroke="currentColor"
  //         className="size-6"
  //       >
  //         <path
  //           strokeLinecap="round"
  //           strokeLinejoin="round"
  //           d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
  //         />
  //       </svg>
  //     </button>
  //   </div>
  // );
};
