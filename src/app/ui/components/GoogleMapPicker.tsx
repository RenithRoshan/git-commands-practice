"use client";

import AppColor from "@/lib/config/AppColors";
import { getAddressFromLatLng, parseAddress } from "@/lib/maps/geocode";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { useCallback, useState } from "react";

const containerStyle = {
  width: "100%",
  height: "100%",
};

const INDIA_CENTER = {
  lat: 20.5937,
  lng: 78.9629,
};

type LatLng = {
  lat: number;
  lng: number;
};

type Props = {
  value?: LatLng | null;
  onLocationSelect: (location: LatLng) => void;
};

export default function GoogleMapPicker({ onLocationSelect, value }: Props) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const marker = value ?? null;
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isCurrentLocation, setIsCurrentLocation] = useState(false);

  const onMapClick = useCallback(
    async (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return;
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();

      const newLoc = { lat, lng };

      // marker(newLoc);
      setIsCurrentLocation(false);
      try {
        const result = await getAddressFromLatLng(lat, lng);
        const address = parseAddress(result);

        onLocationSelect({
          ...newLoc,
          ...address,
        });
      } catch (err) {
        console.error(err);
        onLocationSelect(newLoc);
      }
    },
    [onLocationSelect],
  );

  const handleCurrentLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const currentPos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          // setMarker(currentPos);
          setIsCurrentLocation(true);
          map?.panTo(currentPos);
          map?.setZoom(15);

          try {
            const result = await getAddressFromLatLng(
              currentPos.lat,
              currentPos.lng,
            );
            const address = parseAddress(result);

            onLocationSelect({
              ...currentPos,
              ...address,
            });
          } catch (err) {
            console.error(err);
            onLocationSelect(currentPos);
          }
        },
        (error) => {
          console.error("Error getting location:", error);
          alert(
            "Unable to get your location. Please enable location services.",
          );
        },
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  }, [map, onLocationSelect]);

  if (!isLoaded) return <div>Loading map...</div>;

  return (
    <div style={{ position: "relative" }} className="relative w-full h-full">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={marker ?? INDIA_CENTER}
        zoom={marker ? 15 : 5}
        options={{
          streetViewControl: false,
          mapTypeControl: true,
          fullscreenControl: false,
          keyboardShortcuts: false,
          clickableIcons: false,

          draggableCursor: "pointer",
          draggingCursor: "grabbing",
        }}
        onClick={onMapClick}
        onLoad={setMap}
      >
        {marker && <Marker position={marker} />}
      </GoogleMap>

      {/* Current Location Button */}
      <button
        onClick={handleCurrentLocation}
        className="current-location-btn"
        title="Show your location"
        aria-label="Show your location"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0013 3.06V1h-2v2.06A8.994 8.994 0 003.06 11H1v2h2.06A8.994 8.994 0 0011 20.94V23h2v-2.06A8.994 8.994 0 0020.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"
            fill={
              isCurrentLocation ? AppColor.primaryBase : AppColor.grey_very_dark
            }
          />
        </svg>
      </button>

      <style jsx>{`
        .current-location-btn {
          position: absolute;
          bottom: 80px;
          right: 10px;
          width: 40px;
          height: 40px;
          background-color: white;
          border: none;
          border-radius: 50px;
          box-shadow: rgba(0, 0, 0, 0.3) 0px 1px 4px -1px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          transition: background-color 0.2s;
        }

        .current-location-btn:hover {
          background-color: #f5f5f5;
        }

        .current-location-btn:active {
          background-color: #e8e8e8;
        }
      `}</style>
    </div>
  );
}
