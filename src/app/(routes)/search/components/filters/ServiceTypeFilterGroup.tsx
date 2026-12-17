"use client"
import FilterBizContext from "@/context/FilterBizContext";
import { useContext, useEffect, useState } from "react";

export default function ServiceTypeFilterGroup({
    services,
    selectedServices,
    setselectedServices
  }) {
 
   const filterBizService = useContext(FilterBizContext);
   const [selectedServiceItems, setselectedServiceItems] = useState<string[]>([]);
    
  const handleServiceChange = (service: string) => {
    const newSelectedServices = selectedServices.includes(service)
      ? selectedServices.filter((srv: string) => srv !== service)
      : [...selectedServices, service];
  
    setselectedServices(newSelectedServices);
    filterBizService.updateFilterBizInfoService(newSelectedServices);
  }

  // useEffect - only run once on mount or when context changes
  useEffect(() => {
    const contextServices = filterBizService.getFilterBizProps().serviceType;
    if (contextServices && contextServices.length > 0) {
      setselectedServiceItems(contextServices);
      setselectedServices(contextServices);
    }
  }, []); // Add proper dependencies if needed

  return (
    <div className="mb-6">
      <span className="filter-label">Service Type</span>
      <div className="grid grid-cols-2 gap-2 mt-2">
        {services.map((item) => (
          <label 
            key={item}
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded-lg transition-colors"
          >
            <input 
              type="checkbox" 
              className="w-4 h-4 accent-primary cursor-pointer"
              checked={selectedServices.includes(item)}
              onChange={() => handleServiceChange(item)}
            />
            <span className="text-xs font-semibold select-none">{item}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
