import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import { motion } from "framer-motion";
import React from "react";
import { BizMediaProps } from "@/types/BizMediaProps";
import SharedMediaModal from "./SharedMediaModal";
import { ArrowDownTrayIcon, EllipsisHorizontalIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { ShareIcon } from "lucide-react";

export default function Modal({
  media,
  onClose,
  itemIndex,
  bizId,
}: {
  bizId: number
  media: BizMediaProps[];
  onClose: () => void;
  itemIndex: number;
}) {
  const [direction, setDirection] = React.useState(0);
  const [curIndex, setCurIndex] = React.useState(itemIndex);

  function changeMediaId(newIndex: number) {
    setDirection(newIndex > curIndex ? 1 : -1);
    setCurIndex(newIndex);
  }

  return (
    <Dialog
  open={true}
  onClose={onClose}
  className="fixed inset-0 z-50 flex items-center justify-center"
>
  {/* Cinematic backdrop with blur + deep vignette */}
  <DialogBackdrop
    as={motion.div}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="fixed inset-0 bg-black/90 backdrop-blur-xl"
  />

  <DialogPanel
    as={motion.div}
    initial={{ opacity: 0, scale: 0.97, y: 12 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.97 }}
     className="relative z-50 w-full h-full flex flex-col items-center justify-center"
  >
    {/* Close button — top-right, always visible */}
    <button
      onClick={onClose}
      className="absolute top-4 left-1/2 -translate-x-1/2 z-10 w-9 h-9 rounded-full
      bg-white/8 border border-white/15 text-white/70
      flex items-center justify-center
      hover:bg-white/16 hover:text-white
      transition-all duration-150"
      aria-label="Close">
      <XMarkIcon className="w-4.5 h-4.5" />
    </button>

    {/* Media stage */}
    <div className="relative w-full max-w-5xl">
      <SharedMediaModal
        bizId={bizId}
        index={curIndex}
        direction={direction}
        media={media}
        changeMediaId={changeMediaId}
        closeModal={onClose}
        navigation={true}
      />
    </div> 
  </DialogPanel>
</Dialog>
  );
}
