import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import { Share2, Mail } from "lucide-react";

type ShareButtonProps = {
  title: string;
  message: string;
  shareUrl: string;
  iconClass?: string;
  className?: string;
  strokeWidth?: number;
  bizId?: number;
  userAction: any;
  styleName?: React.CSSProperties
};

type IconProps = {
  iconClass?: string;
  className?: string;
  styleName: React.CSSProperties
  onClick: () => void;
};

export function ShareButton({
  title,
  message,
  shareUrl,
  iconClass,
  className = "",
  styleName,
  strokeWidth = 2,
  bizId = 0,
  userAction,
}: ShareButtonProps) {
  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const data = {
      title,
      text: message,
      url: shareUrl,
    };
    storeUserAction(bizId, userAction);

    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch (err) {
      console.log("Error sharing", err);
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className={`${className} btn-border-remove`}
      style={styleName}
    >
      <Share2 className={iconClass ?? "w-4 h-4"} strokeWidth={strokeWidth} />
    </button>
  );
}

export function MailIconButton({
  iconClass,
  className = "",
  styleName,
  onClick,
}: IconProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${className} btn-border-remove`}
      style={styleName}
    >
      <Mail className={`${iconClass ?? "w-5 h-5"}`} />
    </button>
  );
}
