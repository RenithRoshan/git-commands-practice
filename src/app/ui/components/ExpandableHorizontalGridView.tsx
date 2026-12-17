"use client";
import { GenericListProps } from "@/lib/utils/helpers";
import { storeUserAction } from "@/lib/utils/utils";
import React from "react";
import { ViewAllButton } from "./shared/ViewAllButton";
import { UserActionCode } from "@/types/UserAction";

const ExpandableHorizontalGridView = <T,>({
  seoSchemaId,
  items,
  renderItem,
  initialRows = 2,
  maxCols = 3,
  className = "",
  showFilterInBottom = false,
  onViewAll,
  showShowMoreButton = true,
  userActionCode,
  colorScheme,
  bizId,
}: GenericListProps<T>) => {
  const [rows, setRows] = React.useState(initialRows);

  React.useEffect(() => {
  setRows(initialRows);
}, [initialRows]);

  const handleExpandDouble = () => {
    if (userActionCode != null) storeUserAction(bizId, userActionCode);

    setRows((prevRows) =>
      Math.min(prevRows * 2, Math.ceil(items.length / maxCols)),
    );
  };

  const handleViewAll =
    onViewAll != null
      ? () => {
          if (userActionCode != null) storeUserAction(bizId, userActionCode);

          onViewAll();
        }
      : () => {
          if (userActionCode != null) storeUserAction(bizId, userActionCode);

          setRows(Math.ceil(items.length / maxCols));
        };

  const handleShowLess = () => {
    setRows(initialRows);
  };

  const itemsToShow = items.slice(0, rows * maxCols);
  const remainingItems = items.length - itemsToShow.length;

  return (
    <div className="flex flex-col">
      <div className={`${className}`}>
        {itemsToShow.map((item, index) => (
          <div key={index}>{renderItem(item, index)}</div>
        ))}
      </div>
      {supportButton()}
    </div>
  );

  function supportButton() {
    return (
      <div className="grid-item m-auto">
        {/* {showShowMoreButton &&
          rows * maxCols < items.length &&
          rows * maxCols < remainingItems && (
            <button
              type="button"
              onClick={handleExpandDouble}
              className="supportButton"
            >
              Show More
              <span className="border-l border-gray h-5 ml-2"></span>
              <span>{Math.min(remainingItems, rows * maxCols)}</span>
            </button>
          )} */}
        {/* {(rows * maxCols < items.length) && (
          <button
            type="button"
            onClick={  handleViewAll}
            className="supportButton mx-4"
          >
            View All
            <span className="border-l border-gray h-5 ml-2"></span>
            <span>{remainingItems}</span>
          </button>
        )} */}
        {/* {remainingItems > 0 && seoSchemaId && (
          <a
            type="button"
            href={`${seoSchemaId}/services`}
            className="supportButton mx-4"
          >
            View All
            <span className="border-l border-gray-400 h-5 ml-2"></span>
            <span>{remainingItems}</span>
          </a>
        )} */}

        <ViewAllButton
          customClass="mt-8"
          buttonText={"View All"}
          userAction={UserActionCode.SERVICE_CC}
          remainingCount={remainingItems}
          routePath={`${seoSchemaId}/services`}
          colorScheme={colorScheme}
          bizId={bizId}
        />
        {/* {rows > initialRows && (
          <button
            type="button"
            onClick={handleShowLess}
            className="supportButton"
          >
            Show Less
          </button>
        )} */}
      </div>
    );
  }
};

export default ExpandableHorizontalGridView;
