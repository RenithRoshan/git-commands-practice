import { ChevronDown } from "lucide-react";
import { useState } from "react";

export default function LocationDropdown({
  location,
  setLocation,
  uniqueCities,
}: any) {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen((p) => !p);
  const handleSelect = (city: string) => {
    setLocation(city);
    setIsOpen(false);
  };

  const currentLabel =
    uniqueCities.find((c: any) => c.cityName === location)?.cityName ??
    "Location";

  return (
    <div className="relative input-field">
      <span className="font-semibold text-gray-700">WHERE</span>
      <button
        onClick={toggle}
        type="button"
        className="row-vCenter-hBetween flex-1"
      >
        <span
          className={`text-base ${
            location ? "text-gray-900" : "text-gray-500"
          }`}
        >
          {currentLabel.toUpperCase()}
        </span>
        <ChevronDown
          className={`w-5 h-5 transition-transform duration-300 ${
            isOpen ? "rotate-180 text-primary" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="dropdown-menu-open">
          {uniqueCities.map((option: any) => (
            <div
              key={option.cityName}
              onClick={() => handleSelect(option.cityName)}
              className={`px-4 py-2 text-sm cursor-pointer transition ${
                location === option.cityName
                  ? "bg-primary text-white font-bold"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {option.cityName.toUpperCase()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
