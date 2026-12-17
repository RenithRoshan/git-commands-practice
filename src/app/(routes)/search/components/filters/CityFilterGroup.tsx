export default function CityFilterGroup({ cities, selectedCity, setSelectedCity }) {
  const handleCityChange = (city: string) => {
    setSelectedCity((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
    );
  };

  return (
    <div className="mb-6">
      <span className="filter-label">Cities</span>
      <div className="flex flex-wrap gap-2 mt-2">
        {cities.map((city, i) => {
          const isSelected = selectedCity.includes(city.cityName);
          if(city.cityName.length == 0)return;
          return (
          <label key={i} 
          className={`filter-pannel-btn ux-hover-standard flex-auto text-center cursor-pointer ${
            isSelected ? "bg-primary text-white" : null
          }`}>
            <input
              type="checkbox"
              className="hidden"
              checked={isSelected}
              onChange={() => handleCityChange(city.cityName)}
            />
            {city.cityName}
          </label>);        
        })}
      </div>
    </div>
  );
}
