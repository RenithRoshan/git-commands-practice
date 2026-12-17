import { useCallback, useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { removeFavourite, toggleFavourite } from "@/lib/services/clientApi";
import { useAuth } from "@/context/AuthContext";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import { confettiPresets } from "@/lib/utils/confetti";
import { usePathname } from "next/navigation";
import { hexToRgb } from "@/lib/utils/helpers";

type BookMarkButtonProps = {
  viewType?: "list" | "grid";
  count?: number;
  absolute?: boolean;
  slug: string;
  offerId?: number;
  textColor?: string; 
  favourite: boolean;
  onToggleFav: (slug: string, offerId?: number) => void;
  customButtonClass?: string;
  customContainerClass?: string;
  customheartClass?: string;
  bizId?: number;
  userAction?: any;
  styleVars?: React.CSSProperties
};

export function BookMarkButton({
  viewType,
  count,
  absolute = true,
  slug,
  offerId,
  textColor,
  favourite,
  onToggleFav,
  customButtonClass,
  customContainerClass,
  customheartClass,
  bizId = 0,
  userAction,
  styleVars
}: BookMarkButtonProps) {
  const { user, isAuthenticated, openLogin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [localFav, setLocalFav] = useState(favourite);
  const [localCount, setLocalCount] = useState(count);
  const hasCount = typeof localCount === "number" && localCount >= 0;
  const pathname = usePathname();

  useEffect(() => {
    setLocalFav(favourite);
  }, [favourite]);

  const applyFavChange = (isFav: boolean) => {
    setLocalFav(isFav);

    setLocalCount((prev) => {
      if (prev == null) return prev;
      return isFav ? prev + 1 : Math.max(prev - 1, 0);
    });
  };

  const rollbackFavChange = (wasFav: boolean) => {
    setLocalFav(wasFav);

    setLocalCount((prev) => {
      if (prev == null) return prev;
      return wasFav ? prev + 1 : Math.max(prev - 1, 0);
    });
  };

  const handleClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    // if (loading) return;

    if (!isAuthenticated) {
      openLogin();
      return;
    }

    if (userAction) {
      const targetId =
        pathname === "/" || pathname.startsWith("/search") ? 0 : bizId;

      storeUserAction(targetId, userAction);
    }

    const newFav = !localFav;

    // Trigger confetti only when adding to favorites
    if (newFav) {
      confettiPresets.heart(e.currentTarget);
    }

    applyFavChange(newFav);
    onToggleFav?.(slug, offerId);

    try {
      setLoading(true);
      const request = newFav
        ? toggleFavourite(slug, offerId)
        : removeFavourite(slug, offerId);

      const result = await request;
      console.log(result);
    } catch (err) {
      console.error("Favourite toggle failed:", err);
      rollbackFavChange(!newFav);
    } finally {
      setLoading(false);
    }
  };

  /* ---- Classnames ---- */
  const containerClass = `
    ${absolute && viewType !== "list" ? "absolute right-[54px] bottom-4" : "relative"} z-[2] ${customContainerClass}`;

  const buttonClass = `bg-[rgb(var(--bg-color)/0.3)]
    hover:bg-[var(--hover-color)]
    hover:text-[var(--text-color)]
    hover:text-[var(--bg-color)]
    group select-none row-center rounded-full cursor-pointer backdrop-blur-md
    ${hasCount ? "flex-row p-1.5" : "w-[34px] h-[34px]"}
    ${localFav ? "bg-red-600" : `${textColor}`} text-base
    font-semibold border transition-all duration-300
    ${hasCount && localCount !== 0 ? "gap-1" : ""} ${customButtonClass}`;

  const heartClass = `
    w-5 h-5 transition-colors duration-300
    ${localFav ? "fill-red-600 text-white" : textColor}
    ${!localFav ? "group-hover:fill-red-600 group-hover:text-red-600" : ""}
    ${customheartClass}`;

  return (
    <div onClick={handleClick} className={containerClass}>
      <div className={buttonClass} 
        style={styleVars}>
        <Heart className={heartClass} />
        {hasCount && (
          <span className={`${textColor} group-hover:text-white`}>
            {localCount || ""}
          </span>
        )}
      </div>
    </div>
  );
}
