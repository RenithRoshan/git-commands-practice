"use client";

import { useState } from "react";
import { ChevronUp, ClipboardClock, Timer } from "lucide-react";
import { motion, AnimatePresence, hover } from "framer-motion";
import { useRouter } from "next/navigation";
import { CartItem, getCartItemPrice, useCart } from "@/context/cart_context";
import CartDialog from "./CartDialog";
import { useMediaQuery, breakpoints } from "@/lib/hooks/useMediaQuery";
import { BizInfo, ColorScheme } from "@/types/BizInfo";
import DeleteButton from "@/app/ui/components/shared/DeleteButton";
import { UserActionCode } from "@/types/UserAction";
import { storeUserAction } from "@/lib/utils/utils";
import AppColor from "@/lib/config/AppColors";
interface FloatingCartProps {
  replaceRouter?: boolean;
  bizData: BizInfo;
}

export default function FloatingCart({
  bizData,
  replaceRouter = false,
}: FloatingCartProps) {
  const { items, removeItem } = useCart();
  const isMobile = useMediaQuery(breakpoints.mobile);

  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [enqSpecific, setEnqSpecific] = useState(false);

  const itemCount = items.length;

  const handleBookSlot = () => {
    storeUserAction(bizData.bizId, UserActionCode.BOOKING_INIT);
    if (isMobile) {
      const path = `/${bizData.slug}/cart`;

      if (replaceRouter) {
        router.replace(path);
        return;
      }
      router.push(path);
    } else {
      setIsOpen(true);
      setEnqSpecific(false);
    }
  };

  const handleSendEnquiry = async () => {
    storeUserAction(bizData.bizId, UserActionCode.ENQ_INIT);

    if (isMobile) {
      const path = `/${bizData.slug}/enquiry`;

      if (replaceRouter) {
        router.replace(path);
        return;
      }

      router.push(path);
    } else {
      setIsOpen(true);
      setEnqSpecific(true);
    }
  };

  const totalPrice = items.reduce((sum, item) => {
    const numericPrice = Number(
      String(getCartItemPrice(item)).replace(/[^0-9.-]/g, ""),
    );
    return sum + numericPrice;
  }, 0);
  const totalDuration = items.reduce((sum, item) => sum + item.duration, 0);
  const [isExpanded, setIsExpanded] = useState(false);
  const itemCardBg = bizData.business.profile.colorScheme.cardBg;

  if (isMobile && itemCount > 0) {
    return (
      <MobileCartButton
        bizData={bizData}
        isExpanded={isExpanded}
        setIsExpanded={setIsExpanded}
        items={items}
        removeItem={removeItem}
        itemCount={itemCount}
        totalPrice={totalPrice}
        totalDuration={totalDuration}
        handleBookSlot={handleBookSlot}
        handleSendEnquiry={handleSendEnquiry}
        itemCardBg={itemCardBg}
      />
    );
  }

  return (
    <>
      <div
        className={`${itemCount === 0 ? "hidden" : "fixed"} bottom-8 right-16 z-50 pointer-events-none`}
      >
        <div className="pointer-events-auto">
          <CartButton
            bizData={bizData}
            handleBookSlot={handleBookSlot}
            handleSendEnquiry={handleSendEnquiry}
            colorScheme={bizData.business.profile.colorScheme}
            items={items}
            removeItem={removeItem}
            itemCount={itemCount}
            totalPrice={totalPrice}
            itemCardBg={itemCardBg}
          />
        </div>
      </div>

      {isOpen && (
        <CartDialog
          bizId={bizData.bizId}
          countryCode={bizData.business.addressCountry}
          open={isOpen}
          onClose={() => setIsOpen(false)}
          enqSpecific={enqSpecific}
          slugName={bizData.slugName || bizData.slug}
          colorScheme={bizData.business.profile.colorScheme}
          canBook={bizData.allowBooking}
          requiresPayment={bizData.features?.requiresPayment ?? true}
        />
      )}
    </>
  );
}

function MobileCartButton({
  bizData,
  isExpanded,
  setIsExpanded,
  items,
  removeItem,
  itemCount,
  totalPrice,
  totalDuration,
  handleBookSlot,
  handleSendEnquiry,
  itemCardBg,
}) {
  const onPrimaryBg = bizData.business.profile.colorScheme.onPrimaryBg;
  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-[60] shadow-[0_-6px_20px_-4px_rgba(0,0,0,0.50)] border-t border-gray-200 rounded-t-xl"
      style={
        {
          "--collapsed-bg": bizData.business.profile.colorScheme.primaryBgLight,
        } as React.CSSProperties
      }
    >
      {/* solid base */}
      <div className="absolute inset-0 bg-white rounded-t-xl" />

      {/* actual colored layer */}
      <div className="relative bg-[var(--collapsed-bg)] rounded-t-xl">
        <div className="px-2 md:px-4 py-3">
          {isExpanded && (
            <div
              onClick={() => setIsExpanded(false)}
              className="absolute -top-5 left-1/2 -translate-x-1/2 flex items-center justify-center 
              bg-black/50 rounded-full border border-gray-200 shadow-2xl p-1 cursor-pointer"
            >
              <ExpandIcon
                isExpanded={isExpanded}
                className="w-5 h-5 text-white"
              />
            </div>
          )}
          {/* EXPANDABLE ITEMS PANEL - Mobile*/}
          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                key="mobile-cart-items"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{
                  height: { duration: 0.35, ease: "easeInOut" },
                  opacity: { duration: 0.2 },
                }}
                className="rounded-xl overflow-hidden border border-gray-200 mb-2"
                style={{ backgroundColor: itemCardBg ?? AppColor.white }}
              >
                <div className="px-4">
                  <CartItemsList
                    isMobile
                    colorScheme={bizData.business.profile.colorScheme}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between">
            <div
              className="flex items-center gap-2"
              style={{ color: onPrimaryBg }}
            >
              <div className="relative">
                <ClipboardClock className="w-7 h-7" />
              </div>
              <div className="flex flex-col items-start gap-[3px]">
                <div
                  className="flex items-center gap-1 cursor-pointer select-none"
                  onClick={() => setIsExpanded((prev) => !prev)}
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={itemCount}
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -10, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="font-semibold text-sm "
                    >
                      {itemCount}
                    </motion.span>
                  </AnimatePresence>

                  <span className="font-semibold text-sm ">
                    {itemCount === 1 ? "item" : "items"}
                  </span>

                  <ExpandIcon isExpanded={isExpanded} className="w-4 h-4" />
                </div>

                <div className="flex gap-0.5 md:gap-2">
                  {totalPrice > 0 && (
                    <div className="flex text-xs md:text-sm items-center gap-2">
                      <div className="flex items-center justify-center gap-0.5">
                        <span>{bizData.business.priceCurrency}</span>
                        <span>{totalPrice}</span>
                      </div>
                      <span> | </span>
                    </div>
                  )}

                  <div className="flex items-center gap-0.5 md:gap-1 text-xs md:text-sm">
                    <Timer className="w-3 h-3 stroke-[2.5]" />
                    <span>{totalDuration} min</span>
                  </div>
                </div>
              </div>
            </div>

            <ActionButtons
              bizData={bizData}
              handleBookSlot={handleBookSlot}
              handleSendEnquiry={handleSendEnquiry}
              mainClass={"flex gap-2 md:gap-4 items-center"}
              buttonClass={
                "btn-border-remove font-bold px-6 py-2 rounded-lg text-xs md:text-base transition btn-shimmer"
              }
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

type CartButtonProps = {
  bizData: BizInfo;
  removeItem: (itemId: number) => void;
  handleBookSlot: () => void;
  handleSendEnquiry: () => Promise<void>;
  itemCount: number;
  items: CartItem[];
  totalPrice: number;
  colorScheme: ColorScheme;
  itemCardBg?: string;
};

export function CartButton({
  bizData,
  items,
  removeItem,
  handleBookSlot,
  handleSendEnquiry,
  itemCount,
  totalPrice,
  colorScheme,
  itemCardBg,
}: CartButtonProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const bgColor = colorScheme.primaryLight;
  const bgText = bizData.business.profile.colorScheme.onPrimary;
  return (
    <div className="bg-white rounded-xl">
      <motion.div
        className={`w-full 2xl:w-[390px] pt-2 ${"bg-[var(--collapsed-bg)]"} text-white font-semibold rounded-xl shadow-2xl select-none overflow-hidden transition duration-500`}
        style={
          {
            "--collapsed-bg": bgColor,
          } as React.CSSProperties
        }
      >
        <div
          onClick={() => setIsExpanded((prev) => !prev)}
          className={`flex justify-between items-center gap-3 ${"text-[var(--text-color)]"} cursor-pointer px-4`}
          style={
            {
              "--text-color": bgText,
            } as React.CSSProperties
          }
        >
          <div className="flex items-center gap-2">
            <ClipboardClock className="w-5 h-5" />
            <span className="text-lg">
              {itemCount} {itemCount === 1 ? "item" : "items"} in cart
            </span>
          </div>
          <div className="flex gap-1 items-center">
            {totalPrice > 0 && (
              <>
                <span className="font-semibold text-lg">
                  {bizData.business.priceCurrency}
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={totalPrice}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="font-semibold text-lg block"
                  >
                    {totalPrice}
                  </motion.span>
                </AnimatePresence>
              </>
            )}
            <ExpandIcon
              isExpanded={isExpanded}
              className={"w-5 h-5 z-10 ml-1"}
            />
          </div>
        </div>

        <motion.div
          animate={{
            opacity: isExpanded ? 1 : 0,
            scaleX: isExpanded ? 1 : 0,
            height: isExpanded ? 1 : 0,
            marginTop: isExpanded ? 8 : 0,
          }}
          transition={{ duration: 0.25 }}
          className="w-full bg-gray-300 rounded-xl origin-center px-4"
        />
        {/* expandable item pannel Web */}
        <motion.div
          initial={false}
          animate={{
            height: isExpanded ? "auto" : 0,
            opacity: isExpanded ? 1 : 0,
          }}
          transition={{
            height: { duration: 0.35, ease: "easeInOut" },
            opacity: { duration: 0.2 },
          }}
          className="overflow-hidden px-4"
          style={{ backgroundColor: itemCardBg ?? AppColor.white }}
        >
          <div className="p-2">
            <CartItemsList colorScheme={colorScheme} />
          </div>
        </motion.div>

        <ActionButtons
          bizData={bizData}
          handleBookSlot={handleBookSlot}
          handleSendEnquiry={handleSendEnquiry}
          mainClass={`flex gap-3 px-4 ${isExpanded && "bg-white"} transition duration-300 pb-2`}
          buttonClass={
            "btn-border-remove mt-4 w-full p-2 rounded-lg btn-primary-fill"
          }
        />
      </motion.div>
    </div>
  );
}

const ExpandIcon = ({ isExpanded, className }) => {
  return (
    <ChevronUp
      className={`transition-transform duration-500 ${className} ${
        isExpanded ? "rotate-180" : "rotate-0"
      }`}
    />
  );
};

const ActionButtons = ({
  bizData,
  handleSendEnquiry,
  handleBookSlot,
  mainClass,
  buttonClass,
}: {
  bizData: BizInfo;
  handleBookSlot: () => void;
  handleSendEnquiry: () => void;
  mainClass: string;
  buttonClass: string;
}) => {
  const isMobile = useMediaQuery(breakpoints.mobile);
  const colors = bizData.business.profile.colorScheme;

  const btnBg = colors.primary;
  const btnTextColor = colors.onPrimary;
  const btnHover = colors.primaryLight ?? AppColor.primaryBase;

  const baseStyle = { backgroundColor: btnBg, color: btnTextColor };

  return (
    <div className={mainClass}>
      <motion.button
        whileHover={{ scale: 1.03, backgroundColor: btnHover }}
        whileTap={{ scale: 0.95 }}
        onClick={handleSendEnquiry}
        className={buttonClass}
        style={baseStyle}
      >
        Enquiry
      </motion.button>

      {bizData.allowBooking && (
        <motion.button
          whileHover={{ scale: 1.03, backgroundColor: btnHover }}
          whileTap={{ scale: 0.95 }}
          onClick={handleBookSlot}
          className={buttonClass}
          style={baseStyle}
        >
          {isMobile ? "Book" : "Book Slot"}
        </motion.button>
      )}
    </div>
  );
};

interface CartItemsListProps {
  isMobile?: boolean;
  colorScheme: ColorScheme;
}

const CartItemsList = ({
  isMobile = false,
  colorScheme,
}: CartItemsListProps) => {
  const textColor = colorScheme.onCard;
  const { items, removeItem } = useCart();
  return (
    <div className="max-h-64 overflow-y-auto no-scrollbar">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item, index) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <div className="flex justify-between text-sm my-1">
              <div>
                <p
                  className={isMobile ? "font-semibold" : ""}
                  style={{ color: textColor }}
                >
                  {item.name}
                </p>
                <p
                  className={`text-xs ${isMobile ? "text-gray-400 font-medium" : ""}`}
                  style={!isMobile ? { color: textColor, opacity: 0.45 } : {}}
                >
                  {item.duration} mins
                </p>
              </div>

              <div className="flex items-center">
                <p
                  className={`mr-3 ${isMobile ? "font-semibold" : ""}`}
                  style={{ color: textColor }}
                >
                  {item.price}
                </p>
                <DeleteButton
                  onDelete={() => removeItem(item.id)}
                  color={textColor}
                />
              </div>
            </div>

            {/* Divider logic: Mobile only shows between items, Web always shows (per your original code) */}
            {index < items.length - 1 && (
              <motion.div
                layout
                className={`h-[0.5px] ${isMobile ? "bg-gray-100" : "bg-gray-200"}`}
              />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
