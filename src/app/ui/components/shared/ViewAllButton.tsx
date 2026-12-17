import { storeUserAction } from "@/lib/utils/utils";
import { ColorScheme } from "@/types/BizInfo";
import { useRouter } from "next/navigation";

interface ViewAllButtonProps {
  remainingCount?: number;
  routePath: string;
  colorScheme?: ColorScheme;
  ariaLabel?: string;
  customClass?: string;
  userAction: any;
  bizId: number;
  buttonText: string;
}

export const ViewAllButton = ({
  buttonText,
  remainingCount,
  routePath,
  colorScheme,
  ariaLabel,
  customClass,
  userAction,
  bizId,
}: ViewAllButtonProps) => {
  if (!routePath) return null;
  const router = useRouter();

  const handleRoute = () => {
    storeUserAction(bizId, userAction);
    router.push(routePath);
  };

  return (
    <div
      onClick={handleRoute}
      aria-label={ariaLabel}
      style={
        {
          borderColor: colorScheme?.primary,
          color: colorScheme?.primary,
          "--hover-bg": colorScheme?.primaryBgVeryLight,
        } as React.CSSProperties
      }
      // href={routePath}
      className={`supportButton mx-4 hover:bg-[var(--hover-bg)] cursor-pointer ${customClass}`}
    >
      {buttonText}
      {typeof remainingCount === "number" && remainingCount > 0 && (
        <>
          <span className="border-l border-gray-400 h-5 ml-2"></span>
          <span>{remainingCount}</span>
        </>
      )}
    </div>
  );
};
