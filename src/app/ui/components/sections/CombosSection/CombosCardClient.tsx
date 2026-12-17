// 'use client';

// import React, { useContext, useEffect, useState } from "react";
// import toast from "react-hot-toast";
// import { ColorScheme, ComboOfferProps } from "@/types/BizInfo";
// import { UserActionCode } from "@/types/UserAction";
// import { CombosCard } from "./CombosCard";
// import AppColor from "@/lib/config/AppColors";
// import AppString from "@/lib/config/AppString";
// import { storeUserAction } from "@/lib/utils/utils";
// import { useCart } from "@/context/cart_context";

// export const CombosCardClient = ({
//   combos,
//   colorScheme,
//   bizSlug                 
// }: {
//   combos: ComboOfferProps;
//   colorScheme: ColorScheme;
//   bizSlug: string;
// }) => {
//   const cartService = useCart();
//   const [isSelected, setIsSelected] = useState(false);

//   const successNotify = (name: string) =>
//     toast.success(AppString.ServiceAdded + " - " + name, {
//       className: "toastSuccess",
//       style: {
//         backgroundColor: AppColor.light_green,
//         boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
//       },
//     });

//   const removeNotify = (name: string) =>
//     toast.error(AppString.ServiceRemoved + " - " + name, {
//       className: "toastError",
//       style: {
//         backgroundColor: AppColor.light_red,
//         boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
//       },
//     });

//   const addItemToCart = (id: number, name: string, price: number, duration: number) => {
//     try {
//       cartService.addItem({ id: id, name: name, price: price, duration:duration },bizSlug);
//       setIsSelected(cartService.isSelected(combos.id));
//       storeUserAction(UserActionCode.COMBO_CC, combos.id);

//       isSelected ? removeNotify(name) : successNotify(name);
//     } catch (error) {
//       alert(error.message);
//     }
//   };

//   useEffect(() => {
//     setIsSelected(cartService.isSelected(combos.id));
//     const handleCartRemoveItem = (id: number) => {
//       if (id > 0 && combos.id === id) {
//         setIsSelected(false);
//       }
//     };

//     return () => {
//     };
//   }, [cartService, combos.id]);

//   return (
//     <div onClick={() => addItemToCart(combos.id, combos.name, combos.price, combos.duration)}>
//       {/* Pass the required props to the server-side component */}
//       <CombosCard
//         combos={combos}
//         colorScheme={colorScheme}
//         isSelected={isSelected}
//       />
//     </div>
//   );
// };
