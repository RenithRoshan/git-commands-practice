import { GenericListProps } from "@/lib/utils/helpers";
import React from "react";

const HorizontalScrollFlexView = <T,>({
  items,
  renderItem,
  className = "flex flex-nowrap flex-row gap-4 justify-start",
}: GenericListProps<T>) => {
  return items.length > 0 ? (
    <div className="overflow-x-auto justify-center">
      <div className={`${className} mb-4`}>
        {items.map((item, index) => (
          <div key={index}>{renderItem(item, index)}</div>
        ))}
      </div>
    </div>
  ) : null;
};
export default HorizontalScrollFlexView;
