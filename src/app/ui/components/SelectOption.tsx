// 1. Custom Dropdown Component
// components/CustomSelect.tsx

"use client";

import { useState } from "react";
import { ChevronDown, X } from "lucide-react";

interface SelectOption {
  label: string;
  value: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Select an option",
  label,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedLabel = options.find((opt) => opt.value === value)?.label;

  return (
    <div className="relative w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}

      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-1 md:py-2 border border-gray-300 rounded-lg bg-white 
          text-sm font-medium text-left
          focus:outline-none btn-border-remove
          transition flex items-center justify-between"
      >
        <span className={selectedLabel ? "text-gray-900" : "text-gray-500"}>
          {selectedLabel || placeholder}
        </span>
        <ChevronDown
          size={20}
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* Dropdown Menu - Large on Mobile */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-30"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown */}
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 
            rounded-lg shadow-lg z-40 max-h-60 overflow-y-auto
            md:max-h-48"
          >
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-3 md:py-2.5 
                  text-sm font-medium
                  border-b border-gray-100 last:border-b-0
                  transition
                  ${
                    value === option.value
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
              >
                {value === option.value && "✓ "}
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
} 

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

export function CustomDialog({
  open,
  onClose,
  title,
  children,
  actions,
}: DialogProps) {
  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 md:p-0">
        <div className="bg-white rounded-t-2xl md:rounded-2xl w-full md:max-w-md 
          max-h-[90vh] overflow-y-auto shadow-xl">
          
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 
            px-4 py-4 md:py-3 flex items-center justify-between">
            <h2 className="text-xl md:text-lg font-bold text-gray-900">
              {title}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content - Large font on mobile */}
          <div className="px-4 py-4 md:py-3 text-base md:text-sm text-gray-700 space-y-4">
            {children}
          </div>

          {/* Actions */}
          {actions && (
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 
              px-4 py-4 md:py-3">
              {actions}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// 3. Material-UI Improved Select
// components/MobileOptimizedSelect.tsx

import {
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  SelectChangeEvent,
} from "@mui/material";
import { useTheme, useMediaQuery } from "@mui/material";

interface MobileSelectProps {
  value: string;
  onChange: (e: SelectChangeEvent<string>) => void;
  options: { label: string; value: string }[];
  label: string;
}

export function MobileOptimizedSelect({
  value,
  onChange,
  options,
  label,
}: MobileSelectProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <FormControl fullWidth>
      <InputLabel>{label}</InputLabel>
      <Select
        value={value}
        onChange={onChange}
        label={label}
        // slotProps={{
        //   paper: {
        //     sx: {
        //       "& .MuiMenuItem-root": {
        //         fontSize: isMobile ? "16px !important" : "14px",
        //         padding: isMobile ? "12px 16px" : "8px 16px",
        //       },
        //     },
        //   },
        // }}
        sx={{
          fontSize: isMobile ? "16px" : "14px",
          padding: isMobile ? "12px 16px" : "8px 16px",
        }}
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}