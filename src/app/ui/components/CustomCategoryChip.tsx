'use client';
import React from "react";
import { X } from "lucide-react";

interface FilterTagRowProps {
  activeFilters: string[];
  onRemoveFilter: (id: string) => void;
  onClearAll: () => void;
}

const DismissibleTag: React.FC<{ label: string; onRemove: () => void }> = ({
  label,
  onRemove,
}) => {
  return (
    <li className="inline-flex">
      <div
        className="flex items-center bg-white border border-gray-300 rounded-full py-1 px-3 text-sm 
        font-medium text-gray-700 shadow-sm transition duration-150"
      >
        <span>{label}</span>
        <button
          onClick={onRemove}
          className="ml-2 p-0.5 rounded-full text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition"
          aria-label={`Remove filter: ${label}`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </li>
  );
};

function CustomCategoryChip({
  activeFilters,
  onRemoveFilter,
  onClearAll,
}: FilterTagRowProps) {
  if (activeFilters.length === 0) return null;

  return (
    <nav 
      className="flex flex-wrap items-center gap-3 pb-6 bg-white"
      aria-label="Active search filters"
    >
      <ul className="flex flex-wrap gap-3">
        {activeFilters.map((filter, index) => (
          <DismissibleTag
            key={index}
            label={filter}
            onRemove={() => onRemoveFilter(filter)}
          />
        ))}
      </ul>

      <button
        onClick={onClearAll}
        className="text-red-600 hover:text-red-800 font-medium text-sm transition ml-2"
        aria-label="Clear all filters"
      >
        Clear All
      </button>
    </nav>
  );
}

export default CustomCategoryChip;