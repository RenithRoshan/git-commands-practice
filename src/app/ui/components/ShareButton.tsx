'use client';
import React from "react";
import { ButtonWithIcon } from "./ButtonWithIcon";
import { BizInfo } from "@/types/BizInfo";

export const ShareButton = ({ bizData }: { bizData: BizInfo }) => {
  const handleClick = () => {
    window.open(bizData.seoSchema.url, '_blank', 'noopener,noreferrer');

  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Share',
          text: 'Share Biz Url',
          url: bizData.seoSchema.url,
        });
        console.log('Content shared successfully');
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      alert('Web Share API is not supported in your browser.');
    }
  };
  return (
    <ButtonWithIcon
      className="iconButton"
      colorScheme={bizData.business.profile.colorScheme}
      icon={<svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth="1.5"
        stroke="currentColor"
        className="size-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
      </svg>}
      label={"Share"}
      onClick={handleShare} labelColor={undefined}    />
  );
};
