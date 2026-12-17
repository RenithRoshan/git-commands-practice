import React, { useState, useRef, useEffect } from "react";
import AppColor from "@/lib/config/AppColors";
import { BizTypeIcon } from "@/enums";

interface DropdownProps {
  businessTypes: any[];
  category: string; 
  setBizType: (data: any) => void;
  selectedBizType:string
}

const CategoryDropdown: React.FC<DropdownProps> = ({
  businessTypes,
  category, 
  setBizType,
  selectedBizType,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null); 
  
  const currentLabel = category || "Select Category";

  const toggleDropdown = () => setIsOpen((prev) => !prev);

  const handleSelect = (value: any) => { 
    setBizType(value)
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left w-full" ref={dropdownRef}>
      {/* Dropdown Button */}
      <div
        onClick={toggleDropdown}
        className={`flex justify-start items-center w-full bg-white p-4 font-medium text-gray-900
        hover:bg-gray-200 transition cursor-pointer select-none border border-gray-200 rounded-md `}
        aria-expanded={isOpen}
      >
          <BizTypeIcon biztype={selectedBizType} className="w-6 h-6 mr-2 text-gray-500"/>
        <span className="font-semibold truncate">{currentLabel}</span>
      </div>

      {/* Dropdown Menu */}
      <div
        className={`search-drop-down-menu transition duration-200 ease-linear
        ${
          isOpen
            ? "opacity-100 scale-100"
            : "h-0 opacity-0 scale-95 overflow-hidden"
        }`}
      >
        <div className="flex max-h-96 overflow-y-auto flex-col w-full scrollbar-hide">
          {businessTypes.map((bizType) => {

            const isSelected = category === bizType.label;

            return (<div
              key={bizType.label}
              onClick={() => handleSelect(bizType)}
              className={`flex items-center justify-between px-2 py-2 text-sm cursor-pointer transition m-2 rounded-md
              ${
                isSelected
                  ? "bg-primary text-white font-semibold"
                  : "text-gray-700 hover:bg-blue-100 font-semibold"
              }`}
            >
              <span>{bizType.label}</span>
              <BizTypeIcon biztype={bizType.id} className={`w-8 h-8 ${isSelected ? "text-white" : "text-gray-500"}`}/>
            </div>);
            
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryDropdown;
