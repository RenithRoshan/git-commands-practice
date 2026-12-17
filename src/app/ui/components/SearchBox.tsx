"use client";
import React from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

export const SearchBox = ({ handleChange, placeholder }: { 
  handleChange?: React.ChangeEventHandler<HTMLInputElement>;
  placeholder?: string;
}) => {
  return (
    <div className="relative my-auto max-w-screen-sm">
      <label htmlFor="search-box-basic" className="sr-only">
        Search businesses, services or locations
      </label>

      <span className="search-box-search-icon-circle" aria-hidden="true">
        <MagnifyingGlassIcon className="search-box-search-icon" />
      </span>

      <input
        id="search-box-basic"
        type="search"
        name="search"
        onChange={handleChange}
        placeholder={placeholder || "Search salons, plumbers, AC repair near you..."}
        className="search-box"
        aria-label="Search for local businesses and services"
        autoComplete="off"
      />
    </div>
  );
};

export const SearchBoxV2 = ({
  handleChange,
  placeholder,
  value,
}: {
  handleChange?: React.ChangeEventHandler<HTMLInputElement>;
  placeholder?: string;
  value?: string;
}) => {
  return (
    <div className="relative w-full">
      <label htmlFor="search-box-v2" className="sr-only">
        Search for services, businesses or professionals in your city
      </label>

      <MagnifyingGlassIcon
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none transition-colors"
        aria-hidden="true"
      />

      <input
        id="search-box-v2"
        type="search"
        name="search"
        value={value}
        onChange={handleChange}
        placeholder={placeholder || "Search salons, turfs, hospitals, and others"}
        aria-label="Search for local services, businesses or professionals"
        className="w-full h-11 pl-11 pr-4 rounded-xl border border-gray-400 bg-white text-sm text-gray-900 placeholder:text-gray-400
          transition-all duration-200 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none hover:border-gray-300"
        autoComplete="off"
      />
    </div>
  );
};