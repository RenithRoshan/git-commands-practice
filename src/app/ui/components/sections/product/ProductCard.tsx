import { BizInfo, ColorScheme, ProductProps } from "@/types/BizInfo";
import React, { useState } from "react";
import Rating from "@mui/material/Rating";
import { ShoppingBag, ShoppingBasket, ShoppingCart, Tag } from "lucide-react";
import Image from "@/app/ui/components/FallbackImage";
import AppImages from "@/lib/config/AppImages";
import AppColor from "@/lib/config/AppColors";
import { ShoppingCartCheckout } from "@mui/icons-material";

export const OurProductCard = ({
  bizData,
  product,
  colorScheme,
}: {
  bizData: BizInfo;
  product: ProductProps;
  colorScheme: ColorScheme;
}) => {
  const initials =
    typeof product.name === "string" && product.name.length > 0
      ? product.name
          .split(" ")
          .slice(0, 2)
          .map((w) => w[0])
          .join("")
          .toUpperCase()
      : "O";
  const [quantity, setQuantity] = useState(0);
  return (
    <div
      className="flex flex-col
        border border-opacity-50 bg-clip-border 
        bg-white rounded-lg  transition-all duration-300
        overflow-hidden select-none"
      style={{ borderColor: colorScheme.primaryLight }}
    >
      {/* Body */}
      <div className="flex flex-col items-center gap-2 p-2">
        {/* Product Image */}
        <div className="relative w-full h-[200px]">
          {product.image ? (
            <Image
              src={product.image}
              width={0}
              height={0}
              sizes="100vw"
              className="w-full h-full object-cover rounded-[8px]"
              alt={product.name}
              priority={true}
            />
          ) : (
            <div
              className="absolute inset-0 flex items-center justify-center rounded-lg"
              style={{ backgroundColor: colorScheme.primaryBgLight }}
            >
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-base font-semibold">
                  {initials}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Name */}
        <p className="text-sm font-semibold  text-center line-clamp-1 w-full px-1"
          style={{
            color: `${colorScheme.onCard}`,
          }}>
          {product.name}
        </p>

        {/* Price */}
        <div className="flex items-center gap-1">
          <span
            className="text-lg font-bold"
            style={{ color: colorScheme.primary }}
          >
            {bizData.business.priceCurrency ?? "$"}
            {product.rate}
          </span>
          {product.offerPrice && (
            <span className="text-sm text-gray-400 line-through ml-1">
              {bizData.business.priceCurrency ?? "$"}
              {product.offerPrice}
            </span>
          )}
        </div>

        {/* Add Button */} 
        {quantity > 0 && <div className="mt-1 w-full flex justify-center">
          <div
            className="flex items-center justify-between p-1.5  rounded-full w-[140px]"
            style={{
              backgroundColor: colorScheme.primaryLight,
            }}
          >
            {/* Minus Button */}
            <button
              onClick={() => setQuantity((prev) => Math.max(0, prev - 1))}
              className="w-6 h-6 flex items-center btn-border-remove justify-center rounded-full bg-white text-lg font-bold"
              style={{ color: colorScheme.primary }}
            >
              –
            </button>

            {/* Quantity Text */}
            <span className="text-base font-semibold text-gray-800">
              {quantity}
            </span>

            {/* Plus Button */}
            <button
              onClick={() => setQuantity((prev) => prev + 1)}
              className="w-6 h-6 flex items-center btn-border-remove justify-center rounded-full bg-white text-lg font-bold"
              style={{ color: colorScheme.primary }}
            >
              +
            </button>
          </div>
        </div>}
        {quantity==0 && <div className="flex items-center">
          <button 
            onClick={() => setQuantity((prev) => prev + 1)}
            className="flex flex-row items-center mt-1 w-auto px-2 py-1 rounded-lg text-gray-800 font-semibold
              transition-all duration-200 btn-border-remove bg-white border"
          >
            <ShoppingCart size={18} className="mr-2"/>
            Add To Cart
          </button>
        </div>}
      </div>
    </div>
  );
};
