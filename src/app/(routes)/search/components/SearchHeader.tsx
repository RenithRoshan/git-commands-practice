import CategoryDropdown from "@/app/ui/components/CategoryDropDown";
import { getBizTypeNameList } from "@/enums/BusinessType";
import { Building2,  Search } from "lucide-react";
import { useEffect, useState } from "react";

export default function SearchHeader({
  context,
  setContext,
  handleSearch,
}: any) {
  const [category, setcategoryValue] = useState("");
  const bizTypeList = getBizTypeNameList();
  const [bizType, setBizType] = useState(bizTypeList[0]);

  useEffect(() => {
    if (bizTypeList?.length && !category) {
      setcategoryValue(bizTypeList[0].label);
    }
    if (bizTypeList?.length) {
      setBizType(bizTypeList[0]);
    }
  }, [bizTypeList, category, bizType]);
  

  return (
    <form onSubmit={handleSearch} className="search-header">
      <input
        type="text"
        placeholder="What are you looking for?"
        className="search-bar-input-field-style"
        value={context}
        onChange={(e) => setContext(e.target.value)}
      />
      <div className="relative w-full md:w-1/4">
        {/* <CategoryDropdown
          businessTypes={bizTypeList}
          category={category} 
          setBizType={setBizType}
        /> */}
        <div className="absolute right-9 top-1/2 -translate-y-1/2 h-5 w-px bg-gray-300 pointer-events-none"></div>

        <Building2
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
          size={18}
        />
      </div>
      <button
        className="search-bar-button bg-primary hover:bg-primary-light
        text-white transition"
        onClick={handleSearch}
      >
        <Search className="w-4 h-4" />
        Search
      </button>
    </form>
  );
  // return (
  //   <div className="search-header mb-6">
  //     <div className="input-field">
  //       <p className="font-semibold text-black">Find</p>
  //       <form onSubmit={handleSearch}>
  //         <input
  //           type="text"
  //           placeholder="What are you looking for?"
  //           value={context}
  //           onChange={(e) => setContext(e.target.value)}
  //           className="input-field-style font-semibold"
  //         />
  //       </form>
  //     </div>

  //     <div className="hidden lg:block lg:h-8 lg:border-l lg:border-gray-300" />

  //     {/* <LocationDropdown
  //       location={location}
  //       setLocation={setLocation}
  //       uniqueCities={uniqueCities}
  //     /> */}

  //     <button onClick={handleSearch} className="button-style">
  //       <Search className="w-5 h-5 mr-2" />
  //       Search
  //     </button>
  //   </div>
  // );
}
