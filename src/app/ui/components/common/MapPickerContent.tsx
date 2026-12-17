import { useEffect, useState } from "react";
import { PickedLocationProps } from "./MapPickerDialog";
import useMediaQuery from "@mui/material/useMediaQuery";
import { breakpoints } from "@/lib/hooks/useMediaQuery";
import { getAddressFromLatLng, parseAddress } from "@/lib/maps/geocode";
import { ArrowLeft, CheckCheck, Search, X } from "lucide-react";
import GoogleMapPicker from "../GoogleMapPicker";
import { CustomButton } from "../alert/CustomButton";

type LatLng = {
  lat: number;
  lng: number;
};

type Props = {
  isFullPage: boolean;
  onClose: () => void;
  setPickedLocation?: (loc: PickedLocationProps) => void;
  initialLocation?: LatLng | null;
  initialInputValue?: string;
};

async function getSuggestions(text: string) {
  const res = await fetch(`/api/location/autocomplete?input=${text}`);
  return res.json();
}

async function getPlaceDetails(placeId: string) {
  const res = await fetch(`/api/location/place-details?placeId=${placeId}`);
  return res.json();
}

const renderLocationGrid = (loc?: PickedLocationProps) => {
  if (!loc) return null;

  const rows = [
    { label: "Area", value: loc.area },
    { label: "City", value: loc.city },
    { label: "State", value: loc.state },
    { label: "Pincode", value: loc.pincode },
  ].filter((r) => r.value);

  return (
    <div className="flex flex-col md:grid md:grid-cols-2 md:gap-x-6 gap-y-1 text-sm">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex gap-1">
          <span className="text-gray-400 font-medium">{label}:</span>
          <span className="text-gray-700 font-medium">{value}</span>
        </div>
      ))}
    </div>
  );
};

export const MapPickerContent = ({
  isFullPage,
  onClose,
  setPickedLocation,
  initialLocation,
  initialInputValue = "",
}: Props) => {
  const [inputValue, setInputValue] = useState(initialInputValue);
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [localPickedLocation, setLocalPickedLocation] =
    useState<PickedLocationProps>();
  const isMobile = useMediaQuery(breakpoints.mobile);

  const handleConfirm = () => {
    if (!localPickedLocation) return;

    setPickedLocation?.(localPickedLocation);
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setSearchTerm(e.target.value);
  };

  async function handleSelectSuggestion(item: any) {
    setInputValue(item.description);
    setSearchTerm("");
    setSuggestions([]);

    const data = await getPlaceDetails(item.place_id);
    const loc = data?.result?.geometry?.location;
    if (!loc) return;

    try {
      const result = await getAddressFromLatLng(loc.lat, loc.lng);
      const address = parseAddress(result);

      setLocalPickedLocation({
        lat: loc.lat,
        lng: loc.lng,
        ...address,
      });
    } catch {
      setLocalPickedLocation({
        lat: loc.lat,
        lng: loc.lng,
      });
    }
  }

  useEffect(() => {
    const delay = setTimeout(async () => {
      if (searchTerm.length < 3) {
        setSuggestions([]);
        return;
      }

      const data = await getSuggestions(searchTerm);
      setSuggestions(data?.predictions ?? []);
    }, 300);

    return () => clearTimeout(delay);
  }, [searchTerm]);

  return (
    <div className="flex flex-col h-full w-full bg-white overflow-hidden overscroll-none">
      {/* 🔹 Header */}
      <div className="flex items-center gap-4 px-4 py-3 border-b flex-shrink-0">
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-gray-100 rounded-lg btn-border-remove"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        <div className="relative flex-1">
          <div className="flex items-center gap-3 bg-gray-100 rounded-lg px-3 py-2 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-400">
            <Search className="w-5 h-5 text-gray-500" />
            <input
              value={inputValue}
              onChange={handleChange}
              placeholder="Search area, street name..."
              className="w-full outline-none bg-transparent font-medium tracking-wide text-base"
            />
            {inputValue && (
              <button
                onClick={() => {
                  setInputValue("");
                  setSearchTerm("");
                }}
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>

          {suggestions.length > 0 && (
            <div className="absolute z-50 w-full bg-white border rounded-md shadow-lg max-h-72 overflow-y-auto mt-1">
              {suggestions.map((item) => (
                <button
                  key={item.place_id}
                  onClick={() => handleSelectSuggestion(item)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-100 text-sm font-medium"
                >
                  {item.description}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 🔹 Map Section */}
      <div className="flex-1 relative min-h-0">
        <div className="absolute inset-0">
          <GoogleMapPicker
            onLocationSelect={(loc) => {
              setSuggestions([]);
              setSearchTerm("");
              setLocalPickedLocation(loc);
            }}
            value={localPickedLocation ?? initialLocation ?? null}
          />
        </div>
      </div>

      {/* 🔹 Footer */}
      <div className="flex items-center gap-3 p-4 py-5 border-t">
        <div className="flex-1 min-w-0 max-h-[64px] overflow-y-auto">
          {renderLocationGrid(localPickedLocation)}
        </div>
        <CustomButton
          disabled={!localPickedLocation}
          onClick={handleConfirm}
          className="btn-primary-fill font-medium px-6 py-4 md:py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 flex-shrink-0"
        >
          {isMobile ? (
            <>
              <CheckCheck className="w-6 h-6" />
            </>
          ) : (
            "Confirm Location"
          )}
        </CustomButton>
      </div>
      {/* <div className="flex items-center justify-end gap-3 p-4 border-t flex-shrink-0">
        <CustomButton
          disabled={!localPickedLocation}
          onClick={handleConfirm}
          className="btn-primary-fill px-6 py-3 rounded-lg shadow-md disabled:bg-gray-400"
        >
          {isMobile ? <CheckCheck className="w-6 h-6" /> : "Confirm Location"}
        </CustomButton>
      </div> */}
    </div>
  );
};
