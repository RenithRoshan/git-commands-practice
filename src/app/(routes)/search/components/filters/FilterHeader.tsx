import { CircleX } from "lucide-react";
import { Bs0Circle } from "react-icons/bs";

export default function FilterHeader({ setIsOpen }) {
  return (
    <div className="offcanvas-header border-b border-white/10 py-3 px-4 flex justify-between items-center">
      <h3 className="h5">Filters</h3>
      <button
        onClick={() => setIsOpen(false)}
        className="btn-closes text-sm lg:hidden"
        aria-label="Close"
      >
       <CircleX className="text-dark-subtle"/>
      </button>
    </div>
  );

  return (
    <div className="offcanvas-header border-b py-3" id="filterSliderLabel">
      <h3 className="h5">Filters</h3>
      <button
        type="button"
        className="text-sm lg:hidden"
        data-bs-dismiss="offcanvas"
        data-bs-target="#filterSidebar"
        aria-label="Close"
      ></button>
    </div>
  );
}
