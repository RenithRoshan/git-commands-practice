// 'use client';
// import AppColor from "@/lib/config/AppColors";
// import { UseDeviceOrientation } from "@/lib/config/UseDeviceOrientation";
// import { storeUserAction } from "@/lib/utils/utils";
// import { BizInfo } from "@/types/BizInfo";
// import { UserActionCode } from "@/types/UserAction";
// import { SocialIcon } from "react-social-icons";

// export default function SocialLinksClient({
//   bizData,
// }: {
//   bizData: BizInfo;
// }) {
//   const { orientation } = UseDeviceOrientation();
//   const iconSize = { height: '52px', width: '52px' };
//   const iconSizeForMobile = { height: '40px', width: '40px' };
//   return (
//     <div className="flex flex-row gap-x-4 md:gap-x-8 overflow-x-auto">
//       {bizData.socialMediaLinks.webUrl && (
//         <div>
//           <SocialIcon
//             url={bizData.socialMediaLinks.webUrl}
//             target="_blank"
//             network="dribbble" // Custom network name
//             bgColor={AppColor.primaryLight}
//             style={orientation=="portrait"?iconSizeForMobile:iconSize}
//           />
//         </div>
//       )}
//       {bizData.socialMediaLinks.fbUrl && (
//         <div>
//           <SocialIcon
//             url={bizData.socialMediaLinks.fbUrl}
//             network="facebook"
//             target="_blank"
//             onClick={() => storeUserAction(UserActionCode.FB_CC)}
//             style={orientation=="portrait"?iconSizeForMobile:iconSize}
//           />
//         </div>
//       )}
//       {bizData.socialMediaLinks.twUrl && (
//         <div>
//           <SocialIcon
//             url={bizData.socialMediaLinks.twUrl}
//             network="twitter"
//             target="_blank"
//             onClick={() => storeUserAction(UserActionCode.X_CC)}
//             style={orientation=="portrait"?iconSizeForMobile:iconSize}
//           />
//         </div>
//       )}
//       {bizData.socialMediaLinks.lnUrl && (
//         <div>
//           <SocialIcon
//             url={bizData.socialMediaLinks.lnUrl}
//             network="linkedin"
//             target="_blank"
//             onClick={() => storeUserAction(UserActionCode.LN_CC)}
//             style={orientation=="portrait"?iconSizeForMobile:iconSize}
//           />
//         </div>
//       )}
//       {bizData.socialMediaLinks.instaUrl && (
//         <div>
//           <SocialIcon
//             url={bizData.socialMediaLinks.instaUrl}
//             network="instagram"
//             target="_blank"
//             onClick={() => storeUserAction(UserActionCode.INSTA_CC)}
//             style={orientation=="portrait"?iconSizeForMobile:iconSize}
//           />
//         </div>
//       )}
//       {bizData.socialMediaLinks.ytUrl && (
//         <div>
//           <SocialIcon
//             url={bizData.socialMediaLinks.ytUrl}
//             network="youtube"
//             target="_blank"
//             onClick={() => storeUserAction(UserActionCode.YT_CC)}
//             style={orientation=="portrait"?iconSizeForMobile:iconSize}
//           />
//         </div>
//       )}
//     </div>
//   );
// }
