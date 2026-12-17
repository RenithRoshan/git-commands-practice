import React from 'react'
import ShareIcon from "./alert/Share";
import WhatsappIcon from "./alert/Whatsapp";
import CallIcon from "./alert/Call";
import { ButtonWithIcon } from "./ButtonWithIcon";
import { ShareBy } from '@/types/ShareBy';
import { RWebShare } from "react-web-share";
import { ColorScheme, BizInfo } from '@/types/BizInfo';
import AppColor from '@/lib/config/AppColors';

interface BusinessNavBarContactUsIconProps {
   
    bizData: BizInfo
    onSocialIconClick: (string)=>void;
  }

export const BusinessNavBarContactUsIcon = ({bizData,onSocialIconClick}:BusinessNavBarContactUsIconProps) => {
  return (
    <>
    {renderIcon(ShareBy.WHATSAPP, () =>onSocialIconClick(ShareBy.WHATSAPP), bizData.business.profile.colorScheme)}
    {renderIcon(ShareBy.CALL, () =>onSocialIconClick(ShareBy.CALL), bizData.business.profile.colorScheme)}
    {<div
        className="w-[38px] h-[38px]"
        onClick={() => onSocialIconClick(ShareBy.SHARE)}
        >
        <RWebShare
          data={{
            text: "",
            title: bizData?.ogTitle + "\n",
            url: bizData?.ogUrl,
          }}
            >
          {renderIcon(ShareBy.SHARE, () => onSocialIconClick(ShareBy.SHARE), bizData?.business.profile.colorScheme)}
        </RWebShare>
      </div>
    }
  </>
  )
}

const renderIcon = (icon: string, onClickHandler: () => void, colorScheme: ColorScheme) => (
  <div className="pt-0.5" onClick={onClickHandler}>
    <ButtonWithIcon
      className="iconButtonContact"
      colorScheme={colorScheme}
      icon={icon === ShareBy.WHATSAPP ?
        <WhatsappIcon iconColor={AppColor.white} /> : icon === ShareBy.CALL ?
          <CallIcon iconColor={AppColor.white} /> :
          <ShareIcon iconColor={AppColor.white} />}
      label={""}
      onClick={onClickHandler}
      labelColor={undefined}
    />


  </div>
); 
