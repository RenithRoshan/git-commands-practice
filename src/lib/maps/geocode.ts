export const getAddressFromLatLng = (lat: number, lng: number) => {
  const geocoder = new google.maps.Geocoder();

  return new Promise<google.maps.GeocoderResult>((resolve, reject) => {
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === "OK" && results && results.length > 0) {
        resolve(results[0]);
      } else {
        reject("Geocoder failed: " + status);
      }
    });
  });
};

export const parseAddress = (result: google.maps.GeocoderResult) => {
  const components = result.address_components;

  const get = (types: string[]) =>
    components.find((c) => types.some((t) => c.types.includes(t)))?.long_name ||
    "";

  const city = get(["locality"]) || get(["administrative_area_level_2"]);

  const state = get(["administrative_area_level_1"]);
  const pincode = get(["postal_code"]);
  const country = get(["country"]);

  const neighborhood = get(["neighborhood"]);
  const subLocality = get(["sublocality"]);
  const subLocality2 = get(["sublocality_level_2"]);
  const subLocality1 = get(["sublocality_level_1"]);
  // const locality = get(["locality"])

  const landmark =
    get(["point_of_interest"]) ||
    get(["establishment"]) ||
    get(["premise"]) ||
    get(["subpremise"]) ||
    get(["route"]) ||
    get(["neighborhood"]) ||
    get(["sublocality_level_2"]) ||
    get(["sublocality_level_1"]) ||
    "";

  // Build area parts cleanly
  const areaParts = [
    neighborhood,
    subLocality,
    subLocality2,
    subLocality1,
  ].filter(Boolean);

  const area = Array.from(new Set(areaParts)).join(", ");

  // ⭐ Get plus code like "R43V+CH Thoothukudi, Tamil Nadu"
  const plusCode =
    (result as any).plus_code?.compound_code ||
    (result as any).plus_code?.global_code ||
    "";

  // Use plus code if available
  const rawFullAddress = plusCode || result.formatted_address;

  const fullAddress = result.formatted_address
    .replace(/^[A-Z0-9]+\+[A-Z0-9]+[, ]*/, "")
    .trim();

  return {
    fullAddress,
    rawFullAddress,
    area,
    city,
    state,
    pincode,
    landmark,
    country,
  };
};
