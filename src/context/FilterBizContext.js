'use client';
import React from "react";
import { FilterBizService } from "@/lib/services/FilterBizService";


const FilterBizContext = React.createContext(FilterBizService);
export default FilterBizContext;

export const CacheFilterBizProvider = ({ children }) => (
    <FilterBizContext.Provider value={FilterBizService}>
      {children}
    </FilterBizContext.Provider>
);
