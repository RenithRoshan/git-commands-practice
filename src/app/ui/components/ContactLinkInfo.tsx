// 'use client';
// import { ColorScheme, BizInfo } from "@/types/BizInfo";
// import { ShareBy } from "@/types/ShareBy";
// import { UserActionCode } from "@/types/UserAction";
// import { RWebShare } from "react-web-share";
// import ShareIcon from "./alert/Share";
// import WhatsappIcon from "./alert/Whatsapp";
// import CallIcon from "./alert/Call";
// import { ButtonWithIcon } from "./ButtonWithIcon";
// import AppColor from "@/lib/config/AppColors";
// import { storeUserAction } from "@/lib/utils/utils";
// import { useAuth } from "@/context/AuthContext";
// import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";


// export default function ContactLinkInfo({bizData}: {bizData:BizInfo}) {     
//     const isMobile = useMediaQuery(breakpoints.mobile);

//   const {isAuthenticated, openLogin }= useAuth();


//     const onSocialIconClick = (v) => {
//         if (isAuthenticated) {
//             if(v == ShareBy.WHATSAPP){
//                 storeUserAction(UserActionCode.WHATSAPP_CC);
//                 if(isMobile){                    
//                     window.location.href = 'https://wa.me/'+(bizData?.business?.telephone??"");
//                 }else{
//                     window.open("https://web.whatsapp.com/send?phone="+`${bizData?.business?.telephone??""}`+"&text=Hi,Found your business on QTick Biz. Would like to know more about you.Thanks", '_blank');
//                 }
//             }
//             if(v == ShareBy.CALL){
//                 storeUserAction(UserActionCode.CALL_CC);
//                 if(isMobile){
//                     window.location.href = 'tel:'+(bizData?.business?.telephone??"");                    
//                 }else{
//                     window.open('tel:'+(bizData?.business?.telephone??""));
//                 }
//             }
//             if(v == ShareBy.SHARE){
//                 storeUserAction(UserActionCode.SHARE_CC);
//             }
//         } else {         
//           if(v == ShareBy.SHARE){
//             storeUserAction(UserActionCode.SHARE_CC);
//           }else{         
//             openLogin();
//           }
//         }
//     };

//     return (
//       <>
      

//         <div className="row-center space-x-4">
//           {renderIcon(ShareBy.WHATSAPP, () =>
//             onSocialIconClick(ShareBy.WHATSAPP), bizData?.business.profile.colorScheme
//           )}

//           {renderIcon(ShareBy.CALL, () => onSocialIconClick(ShareBy.CALL), bizData?.business.profile.colorScheme)}

//            <div 
//               onClick={() => onSocialIconClick(ShareBy.SHARE)}
//             >
//               <RWebShare
//                 data={{
//                   text: "",
//                   title: bizData?.ogTitle + "\n",
//                   url: bizData?.ogUrl,
//                 }}
//               >
//                {renderIcon(ShareBy.SHARE, () => onSocialIconClick(ShareBy.SHARE), bizData?.business.profile.colorScheme)}
//               </RWebShare>
//             </div>
//         </div>
//       </>
//     );
// }

// const renderIcon = (icon: string, onClickHandler: () => void, colorScheme: ColorScheme) => (
//   <div className="" onClick={onClickHandler}>
//     <ButtonWithIcon
//           className="iconButtonContact"
//           colorScheme={colorScheme}
//           icon= {icon === ShareBy.WHATSAPP ?
//             <WhatsappIcon iconColor={AppColor.white}/>:icon === ShareBy.CALL?
//             <CallIcon iconColor={AppColor.white}/>:
//             <ShareIcon iconColor={AppColor.white}/>}
//           label={icon === ShareBy.WHATSAPP?"WhatsApp":icon === ShareBy.SHARE?"Share":"Call"}
//           onClick={onClickHandler}
//           labelColor={undefined}
//         />
   
    
//   </div>
// );