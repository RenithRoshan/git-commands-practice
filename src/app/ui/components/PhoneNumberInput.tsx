import { useState, useEffect, useRef } from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

interface PhoneNumberInputProps {
  onPhoneChange: (data: {
    phoneNumber: string;
    countryCode: string;
    fullPhoneNumber: string;
  }) => void;
  defaultPhoneNo?: string;
  disabled?: boolean;
}

const PhoneNumberInput = ({
  onPhoneChange,
  defaultPhoneNo = "",
  disabled = false,
}: PhoneNumberInputProps) => {
  const [fullPhoneNumber, setFullPhoneNumber] = useState("");
  const [dialCode, setDialCode] = useState("91");
  const inputRef = useRef<HTMLInputElement | null>(null);

  const phoneLengthLimit: Record<string, number> = {
    in: 10,
    sg: 8,
  };

  useEffect(() => {
    if (defaultPhoneNo) {
      setFullPhoneNumber(
        defaultPhoneNo.startsWith("+")
          ? defaultPhoneNo.slice(1)
          : defaultPhoneNo
      );
    } else {
      setFullPhoneNumber("");
    }
  }, [defaultPhoneNo]);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    const protectedLength = dialCode.length + 1;

    const enforceCursor = () => {
      const cursor = input.selectionStart ?? 0;
      if (cursor < protectedLength) {
        input.setSelectionRange(protectedLength, protectedLength);
      }
    };

    // Monitor every selection change
    input.addEventListener("select", enforceCursor);
    input.addEventListener("click", enforceCursor);

    return () => {
      input.removeEventListener("select", enforceCursor);
      input.removeEventListener("click", enforceCursor);
    };
  }, [dialCode]);

  const handlePhoneChange = (value: string, country: any) => {
    const countryCodeLower = country.countryCode?.toLowerCase() || "in";
    const maxLength = phoneLengthLimit[countryCodeLower] || 10;

    // Extract national number (digits after dial code)
    let nationalNumber = "";
    if (value.startsWith(country.dialCode)) {
      nationalNumber = value.slice(country.dialCode.length);
    } else {
      nationalNumber = value.replace(/\D/g, "").slice(country.dialCode.length);
    }

    // Block if national number exceeds limit
    if (nationalNumber.length > maxLength) {
      return;
    }

    // Update internal state (without +)
    setFullPhoneNumber(value);
    setDialCode(country.dialCode);

    // Send clean data to parent
    onPhoneChange({
      phoneNumber: nationalNumber,
      countryCode: country.dialCode.replace("+", ""),
      fullPhoneNumber: value ? `+${value}` : "",
    });
  };

  // Prevent cursor from entering country code area
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const input = inputRef.current;
    if (!input) return;

    const cursor = input.selectionStart ?? 0;

    // Protected length includes the dial code (e.g., "91" = 2 chars)
    const protectedLength = dialCode.length + 1;

    // Prevent backspace/delete if cursor is in protected zone
    if (
      (e.key === "Backspace" || e.key === "Delete") &&
      cursor <= protectedLength
    ) {
      e.preventDefault();
      return;
    }

    // Prevent left arrow from going into protected zone
    if (e.key === "ArrowLeft" && cursor <= protectedLength) {
      e.preventDefault();
      return;
    }

    // Prevent Home key from going to start
    if (e.key === "Home") {
      e.preventDefault();
      input.setSelectionRange(protectedLength, protectedLength);
      return;
    }

    // Prevent selecting into protected zone with Shift+Arrow
    if (e.shiftKey && e.key === "ArrowLeft" && cursor <= protectedLength) {
      e.preventDefault();
      return;
    }
  };

  // Enforce cursor position on click/focus
  const handleClick = (e: React.MouseEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const cursor = input.selectionStart ?? 0;
    const protectedLength = dialCode.length + 1;

    if (cursor < protectedLength) {
      setTimeout(() => {
        input.setSelectionRange(protectedLength, protectedLength);
      }, 0);
    }
  };

  // Enforce cursor position on focus
  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const protectedLength = dialCode.length + 1;

    setTimeout(() => {
      const cursor = input.selectionStart ?? 0;
      if (cursor < protectedLength) {
        input.setSelectionRange(protectedLength, protectedLength);
      }
    }, 0);
  };

  // Monitor cursor position continuously
  const handleSelect = (e: React.SyntheticEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const cursor = input.selectionStart ?? 0;
    const protectedLength = dialCode.length + 1;

    if (cursor < protectedLength) {
      setTimeout(() => {
        input.setSelectionRange(protectedLength, protectedLength);
      }, 0);
    }
  };

  return (
    <div className="w-auto">
    <PhoneInput
      country="in"
      onlyCountries={["in", "sg"]} 
      value={fullPhoneNumber}
      onChange={handlePhoneChange}
      onKeyDown={handleKeyDown}
      placeholder="Enter phone number"
      disabled={disabled}
      inputProps={{
        ref: inputRef,
        autoFocus: true,
        onClick: handleClick,
        onFocus: handleFocus,
        onSelect: handleSelect,
      }}
      inputStyle={{
        fontSize: "20px",
        letterSpacing: "1.5px",
        height: "48px",
        width: "100%",
      }}
      buttonStyle={{
        borderRadius: "4px 0 0 4px",
        border: "0.5px solid text-primary",
        backgroundColor: "#ffffff",
      }} 
      dropdownStyle={{
        borderRadius: "12px",
        border: "1px solid #d1d5db",
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
        backgroundColor: "#ffffff",
        padding: "0px",
        width: "260px",
        overflow: "auto",
          zIndex: 10, 
          maxHeight: "280px",
      }}
      containerClass="font-semibold"
    />
  </div>
  );
};

export default PhoneNumberInput;