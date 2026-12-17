"use client";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import Image from "@/app/ui/components/FallbackImage";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSwipeable } from "react-swipeable";
import { variants } from "@/lib/utils/animationVariants";
import { range } from "@/lib/utils/range";
import { SharedModalProps } from "@/lib/utils/types";
import { X } from "lucide-react";
import { isVideoUrl, storeUserAction } from "@/lib/utils/utils";
import { BizMediaProps } from "@/types/BizMediaProps";
import { CircularLoader } from "../../../icons/Icons";
import FloatingCloseButton from "../../../shared/FloatingCloseButton";
import {
  LeftArrowButton,
  RightArrowButton,
} from "../../../shared/CarouselCustomArrows";
import { UserActionCode } from "@/types/UserAction";

export default function SharedMediaModal({
  bizId,
  index,
  media,
  changeMediaId,
  closeModal,
  navigation,
  currentMedia,
  direction,
}: SharedModalProps) {
  const [isLoading, setIsLoading] = useState(true);
  const modalRef = useRef<HTMLDivElement>(null);
  const viewStartTimeRef = useRef<number | null>(null);

  const currentItem = media ? media[index] : currentMedia;
  const isVideo = isVideoUrl(currentItem!.url);

  useEffect(() => {
    if (!currentItem?.url) return;

    setIsLoading(true);

    let cancelled = false;

    const preload = () => {
      if (isVideo) {
        const video = document.createElement("video");
        video.src = currentItem.url;
        video.onloadeddata = () => !cancelled && setIsLoading(false);
      } else {
        const img = new window.Image();
        img.src = currentItem.url;
        img.onload = () => !cancelled && setIsLoading(false);
      }
    };

    preload();

    return () => {
      cancelled = true;
    };
  }, [currentItem?.url, isVideo]);

  const filteredMedia = media?.filter((_: BizMediaProps, filterIndex: number) =>
    range(index - (isVideo ? 10 : 15), index + (isVideo ? 10 : 15)).includes(
      filterIndex,
    ),
  );

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (index < media.length - 1) changeMediaId(index + 1);
    },
    onSwipedRight: () => {
      if (index > 0) changeMediaId(index - 1);
    },
    trackMouse: true,
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        closeModal();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [closeModal]);

  const clickAnalytics = () => {
    if (isVideo) {
      console.log(`ReelIndex === > ${index}`);
      storeUserAction(bizId, UserActionCode.REELS_CC, { id: index });
    } else {
      //store image click count
      console.log(`ImgIndex === > ${index}`);
      storeUserAction(bizId, UserActionCode.IMAGE_CC, { id: index });
    }
  };

  useEffect(() => {
    if (!currentItem?.url) return;

    clickAnalytics();

    // Stop previous timer before starting new
    if (viewStartTimeRef.current) {
      const durationMs = Date.now() - viewStartTimeRef.current;
      sendViewDuration(durationMs);
    }

    // Start new timer
    viewStartTimeRef.current = Date.now();

    return () => {
      // Cleanup when unmount
      if (viewStartTimeRef.current) {
        const durationMs = Date.now() - viewStartTimeRef.current;
        sendViewDuration(durationMs);
      }
    };
  }, [index]);

  const sendViewDuration = (durationMs: number) => {
    const durationHours = durationMs / (1000 * 60 * 60);

    const actionCode = isVideo
      ? UserActionCode.REELS_SEC
      : UserActionCode.IMAGE_SEC;

    const durationSeconds = Math.floor(durationMs / 1000);

    if (isVideo) {
      storeUserAction(bizId, UserActionCode.REELS_SEC, {value: durationSeconds});
    } else {
      storeUserAction(bizId, UserActionCode.IMAGE_SEC, {value: durationSeconds});
    }

    viewStartTimeRef.current = null;
  };

  const handleClose = () => {
    if (viewStartTimeRef.current) {
      const durationMs = Date.now() - viewStartTimeRef.current;
      sendViewDuration(durationMs);
    }
    closeModal();
  };

  return (
    <MotionConfig
      transition={{
        x: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 },
      }}
    >
      <div
        onClick={handleClose}
        className={`relative flex p-4 w-full items-center justify-center`}
        {...handlers}
        ref={modalRef}
      >
        {/* Main Media Content */}
        <div className="w-full">
          <div className={`relative flex lg:mt-20 items-center justify-center`}>
            {isLoading ? (
              <CircularLoader
                className={"text-white w-12 h-12 md:w-24 md:h-24"}
              />
            ) : (
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={index}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute flex justify-center items-center"
                >
                  {isVideo ? (
                    <video
                      key={currentItem?.url}
                      src={currentItem?.url}
                      controls
                      autoPlay
                      playsInline
                      loop={false}
                      className="aspect-auto max-h-[50vh] lg:max-h-[70vh] lg:h-[70vh] rounded-lg shadow-xl"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-8">
                      <Image
                        src={currentItem!.url}
                        width={navigation ? 1280 : 1920}
                        height={navigation ? 400 : 1280}
                        priority
                        alt={currentItem!.alt}
                        className="h-auto max-h-[70vh] w-fit"
                        onClick={(e) => e.stopPropagation()}
                      />
                      {/* Tags — Only for Images */}
                      {currentItem!.tags?.length > 0 && (
                        <div
                          className="flex flex-wrap justify-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {currentItem!.tags.map(
                            (tag, i) =>
                              tag && (
                                <span
                                  key={i}
                                  className="feature-badge text-sm md:text-base bg-white/30"
                                >
                                  #{tag}
                                </span>
                              ),
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Navigation Buttons */}
        {navigation && (
          <>
            {index > 0 && (
              <LeftArrowButton
                onClick={(e) => {
                  e.stopPropagation();
                  changeMediaId(index - 1);
                }}
                ArrowBase={
                  "absolute top-[calc(50%-20px)] rounded-full bg-black/30 p-1 md:p-3 text-white/75 transition hover:bg-black/50 hover:text-white btn-border-remove"
                }
              />
            )}
            {index + 1 < media.length && (
              <RightArrowButton
                onClick={(e) => {
                  e.stopPropagation();
                  changeMediaId(index + 1);
                }}
                ArrowBase={
                  "absolute top-[calc(50%-20px)] rounded-full bg-black/30 p-1 md:p-3 text-white/75 transition hover:bg-black/50 hover:text-white btn-border-remove"
                }
              />
            )}
          </>
        )}

        {/* Bottom Thumbnail Strip */}
        {/* {!isVideo && navigation && (
          <div
            className={`fixed inset-x-0 bottom-0 z-40 overflow-hidden bg-gradient-to-b from-black/0 ${
              isVideo ? "to-black/70" : "to-black/60"
            }`}
          >
            <motion.div
              initial={false}
              className={`mx-auto mt-6 ${
                isVideo ? "mb-4 aspect-video h-16" : "mb-6 aspect-[3/2] h-14"
              } flex`}
            >
              <AnimatePresence initial={false}>
                {filteredMedia.map(
                  (media: BizMediaProps, filterIndex: number) => {
                    const isActive = filterIndex === index;
                    const mediaIsVideo = isVideoUrl(media?.url);
                    return (
                      <motion.button
                        key={filterIndex}
                        initial={{
                          width: "0%",
                          x: `${Math.max(
                            (index - 1) * -100,
                            (isVideo ? 10 : 15) * -100
                          )}%`,
                        }}
                        animate={{
                          scale: isActive ? 1.25 : 1,
                          width: "100%",
                          x: `${Math.max(
                            index * -100,
                            (isVideo ? 10 : 15) * -100
                          )}%`,
                        }}
                        exit={{ width: "0%" }}
                        onClick={() => changeMediaId(filterIndex)}
                        className={`${
                          isActive
                            ? "z-20 rounded-md shadow shadow-black/50"
                            : "z-10"
                        } relative inline-block w-full shrink-0 overflow-hidden focus:outline-none`}
                      >
                        {mediaIsVideo ? (
                          <video
                            src={media.url}
                            muted
                            className={`${
                              isActive
                                ? "brightness-110 hover:brightness-110"
                                : "brightness-50 contrast-125 hover:brightness-75"
                            } h-full w-full object-cover transition`}
                          />
                        ) : (
                          <Image
                            alt="thumbnail"
                            width={180}
                            height={120}
                            className={`${
                              isActive
                                ? "brightness-110 hover:brightness-110"
                                : "brightness-50 contrast-125 hover:brightness-75"
                            } h-full object-cover transition`}
                            src={media.url}
                          />
                        )}
                      </motion.button>
                    );
                  }
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )} */}
      </div>
    </MotionConfig>
  );
}
