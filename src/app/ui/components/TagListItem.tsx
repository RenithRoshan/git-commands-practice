import AppColor from "@/lib/config/AppColors";
import React from "react";

const TagListItem = ({ tags }: { tags: String[] }) => {
  return (
    <>
      {tags.length > 0? (
        <ul className="flex flex-nowrap mx-2 my-1.5 justify-center">
          { tags.length == 1 && tags[0]=== ""?null:tags.length > 2 ? (
            <div className="flex flex-row">
              <p className="mr-2 px-2  rounded-full border-[0.5px] line-clamp-1 text-sm" style={{
                  borderColor: AppColor.grey_light,
                  backgroundColor: AppColor.white,
                  color: AppColor.grey_dark
                }}>{tags[0]}</p>
                <p className="mr-2 px-1 rounded-full border-[0.5px]  line-clamp-1 text-sm" style={{
                  borderColor: AppColor.grey_light,
                  backgroundColor: AppColor.white,
                  color: AppColor.grey_dark
                }}>{tags[1]}</p>
                <p className="mr-2 px-1 rounded-full border-[0.5px] text-sm" style={{
                  borderColor: AppColor.grey_light,
                  backgroundColor: AppColor.white,
                  color: AppColor.grey_dark
                }}>{`+${tags.length - 2}`}</p>
            </div>
          ) : (
            <>
              {tags.map((tag, index) => {
                return  <div key={index} className="pt-1 mr-2 flex justify-center items-center text-gray-300">
                <p className="px-2 rounded-full border-[0.5px]" style={{
                  borderColor: AppColor.grey_light,
                  backgroundColor: AppColor.white,
                  color: AppColor.grey_dark
                }}>{tag}</p>
              </div>
              })}
            </>
          )}
        </ul>
      ) : (
        <div className=" p-2 flex justify-center items-center text-gray-300">
          <p className="px-2 rounded-full border-[0.5px]" style={{
                  borderColor: AppColor.white,
                  backgroundColor: AppColor.white,
                  color: AppColor.grey_dark
                }}>No Tags</p>
        </div>
      )}
    </>
  );
};

export default TagListItem;
