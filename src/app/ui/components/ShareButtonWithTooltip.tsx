import { getDeviceInfo } from "@/lib/utils/userDeviceInfo";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import { Share2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function ShareButtonWithTooltip({
  bizId = 0,
  title,
  message,
  shareUrl,
  isSharing,
  iconSize,
  className,
  userAction,
}: {
  title: string;
  message: string;
  shareUrl: string;
  isSharing?: boolean;
  iconSize?: number;
  className?: string;
  userAction: any;
  bizId?: number;
}) {
  const [showTooltip, setShowTooltip] = useState(false);

  const handleShare = async (e) => {
    e.stopPropagation();
    e.preventDefault();

    const isMobile = ["Android", "iOS"].includes(getDeviceInfo().osName);

    const shareData = {
      title: title,
      text: message,
      url: shareUrl.trim(),
    };

    storeUserAction(bizId, userAction);

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch (err) {
      console.warn("Share failed or canceled:", err);
    }
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      {/* Share Button with Tooltip */}
      <div className="relative inline-block">
        <button
          onClick={handleShare}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          onTouchStart={() => setShowTooltip(true)}
          onTouchEnd={() => setShowTooltip(false)}
          disabled={isSharing ?? false}
          className="action-btn"
        >
          <Share2 className={`w-${iconSize ?? 4} h-${iconSize ?? 4}`} />
        </button>

        {/* Tooltip */}
        {showTooltip && (
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-white text-black text-xs rounded-md whitespace-nowrap pointer-events-none">
            Share
          </div>
        )}
      </div>
    </div>
  );
}
