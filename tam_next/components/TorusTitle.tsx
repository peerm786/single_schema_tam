/* eslint-disable */
"use client";

import React, { ReactNode, useState } from "react";
import clsx from "clsx";

type TooltipPosition = "top" | "bottom" | "left" | "right";

interface TorusTitleProps {
  text?: string;
  children: ReactNode;
  bgColor?: string;
  color?: string;
  borderColor?: string;
  position?: TooltipPosition;
  alignment?: string;
}

const TorusTitle: React.FC<TorusTitleProps> = ({
  text,
  children,
  bgColor,
  color,
  borderColor,
  position = "top",
  alignment = "",
}) => {
  const [showTooltip, setShowTooltip] = useState<boolean>(false);

  const getTooltipPositionStyles = (): string => {
    switch (position) {
      case "top":
        return "bottom-full mb-1 left-1/2 -translate-x-1/2";
      case "bottom":
        return "top-full mt-1 left-1/2 -translate-x-1/2";
      case "left":
        return "right-full mr-1 top-1/2 -translate-y-1/2";
      case "right":
        return "left-full ml-1 top-1/2 -translate-y-1/2";
      default:
        return "bottom-full mb-1 left-1/2 -translate-x-1/2";
    }
  };

  return (
    <div
      className="relative flex items-center"
      onMouseEnter={(e) => {
        e.stopPropagation();
        setShowTooltip(true);
      }}
      onMouseLeave={(e) => {
        e.stopPropagation();
        setShowTooltip(false);
      }}
    >
      {children}

      {showTooltip && text && (
        <div
          className={clsx(
            "absolute z-[9999]",
            "pointer-events-none",
            "whitespace-nowrap",
            "rounded-md px-2 py-1",
            "text-torus-xs text-torus-accent-text-color ",
            "shadow-lg",
            "transition-all duration-150",
            "opacity-100",
            getTooltipPositionStyles(),
            alignment
          )}
          style={{
            backgroundColor: bgColor,
            borderColor,
            color,
          }}
          onMouseEnter={(e) => e.stopPropagation()}
        >
          {text}
        </div>
      )}
    </div>
  );
};

export default TorusTitle;