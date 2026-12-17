"use client";

import React, { useEffect, useRef, useState } from "react";
import { DropdownIcon } from "./icons/Icons";
import { ArrowDownUp } from "lucide-react";

interface SortDropItem {
  value: string;
  label: string;
  isDetected?: boolean;
}

interface SortDropdownProps {
  data: SortDropItem[];
  selectedSort: string;
  handleSortChange: (value: string) => void;
  showLabel?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

const CustomSortDropdown: React.FC<SortDropdownProps> = ({
  data,
  selectedSort,
  handleSortChange,
  showLabel = true,
  className,
  icon,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = () => setIsOpen((prev) => !prev);

  const selectedOption = data.find(
    (option) => option.value.toLowerCase() === selectedSort.toLowerCase(),
  );

  const currentLabel = selectedOption ? selectedOption.label : "Select Option";

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <div
        onClick={toggleDropdown}
        className={`
          inline-flex justify-center items-center w-full
          bg-gray-100 p-2 text-sm font-semibold text-gray-700 
          rounded-md hover:bg-gray-200 transition cursor-pointer select-none ${className}
        `}
        aria-expanded={isOpen}
      >
        {icon && icon}
        {showLabel && <span className="md:tracking-wider font-medium">{currentLabel}</span>}
        <DropdownIcon
          iconClass={`ml-0.5 w-3 h-3 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </div>

      {isOpen && (
        <div
          className="
      absolute top-full right-0 mt-2
      min-w-full w-max
      bg-white rounded-md shadow-lg z-50
      border border-gray-200
      max-h-96 overflow-y-auto
      origin-top animate-in fade-in slide-in-from-top-2 duration-200
    "
          role="menu"
        >
          <div className="py-1">
            {data.map((option) => (
              <div
                key={option.value}
                onClick={() => {
                  handleSortChange(option.value);
                  setIsOpen(false);
                }}
                className={`
                  block px-4 py-3 text-xs cursor-pointer transition-colors text-center
                  ${
                    selectedSort.toLowerCase() === option.value.toLowerCase()
                      ? "bg-primary text-white font-bold"
                      : "text-gray-700 hover:bg-blue-50"
                  }
                  ${option.isDetected ? "italic" : ""}
                `}
                role="menuitem"
              >
                <span className="font-medium text-sm">{option.label}</span>
                {option.isDetected && (
                  <span className="block text-xs normal-case opacity-90">
                    (Your Location)
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomSortDropdown;
