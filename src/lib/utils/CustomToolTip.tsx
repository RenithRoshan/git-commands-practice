// components/Tooltip.tsx
import React, { useState, useRef, useEffect } from "react";

export type TooltipPosition = "top" | "bottom" | "left" | "right";

interface TooltipProps {
  content: string | React.ReactNode;
  children: React.ReactNode;
  position?: TooltipPosition;
  delay?: number;
  className?: string;
  width?: number; // width in pixels
  maxWidth?: number; // max width in pixels
}

export const CustomTooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = "top",
  delay = 200,
  className = "",
  width=250,
  maxWidth=400
}) => {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const updatePosition = () => {
      if (!triggerRef.current || !tooltipRef.current || !visible) return;

      const triggerRect = triggerRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const gap = 8;

      let x = 0,
        y = 0;

      switch (position) {
        case "top":
          x = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
          y = triggerRect.top - tooltipRect.height - gap;
          break;
        case "bottom":
          x = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
          y = triggerRect.bottom + gap;
          break;
        case "left":
          x = triggerRect.left - tooltipRect.width - gap;
          y = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2;
          break;
        case "right":
          x = triggerRect.right + gap;
          y = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2;
          break;
      }

      setCoords({ x, y });
    };

    if (visible) {
      updatePosition();
      window.addEventListener("scroll", updatePosition);
      window.addEventListener("resize", updatePosition);

      return () => {
        window.removeEventListener("scroll", updatePosition);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [visible, position]);

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => setVisible(true), delay);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setVisible(false);
  };

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="inline-block"
      >
        {children}
      </div>

      {visible && (
        <div
          ref={tooltipRef}
          className={`fixed z-50 px-3 py-2 text-sm font-medium text-black bg-white rounded-md shadow-lg pointer-events-none ${className}`}
          style={{
            left: `${coords.x}px`,
            top: `${coords.y}px`,
            animation: "fadeIn 0.2s ease-in",
            width: width ? `${width}px` : "auto",
            maxWidth: maxWidth ? `${maxWidth}px` : "300px",
            whiteSpace: "normal",
            wordWrap: "break-word",
          }}
        >
          {content}
      {/* Arrow */}
          <div
            className={`absolute w-2 h-2 bg-white transform rotate-45 ${getArrowClass(
              position
            )}`}
          />
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </>
  );
};

function getArrowClass(position: TooltipPosition): string {
  const baseClasses = "absolute w-2 h-2 bg-white";
  switch (position) {
    case "top":
      return "bottom-[-4px] left-1/2 -translate-x-1/2";
    case "bottom":
      return "top-[-4px] left-1/2 -translate-x-1/2";
    case "left":
      return "right-[-4px] top-1/2 -translate-y-1/2";
    case "right":
      return "left-[-4px] top-1/2 -translate-y-1/2";
  }
}