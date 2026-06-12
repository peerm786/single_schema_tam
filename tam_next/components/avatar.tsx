import React from "react";
import { IconType } from "react-icons";
import { FaRegUser } from "react-icons/fa";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
type AvatarRadius = "none" | "sm" | "md" | "lg" | "full";

interface AvatarProps {
  src?: string;
  color?: string;
  borderColor?: string;
  size?: AvatarSize;
  radius?: AvatarRadius;
  className?: string;
  fallbackIcon?: IconType; // 👈 key change
}

const sizeStyles: Record<AvatarSize, string> = {
  xs: "w-6 h-6",
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-14 h-14",
  xl: "w-20 h-20",
};

const iconSizes: Record<AvatarSize, number> = {
  xs: 10,
  sm: 14,
  md: 18,
  lg: 22,
  xl: 28,
};

const radiusStyles: Record<AvatarRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

export default function TorusAvatar({
  src,
  borderColor = "transparent",
  size,
  radius = "full",
  className = "",
  fallbackIcon: Icon = FaRegUser, // 👈 default icon
}: AvatarProps) {
  const [error, setError] = React.useState(false);

  return (
    <div className="flex items-center">
      <div
        className={`
          flex items-center justify-center
          overflow-hidden
          bg-torus-bg-card
          border-2
          ${size ? sizeStyles[size] : ""}
          ${radiusStyles[radius]}
          ${className}
        `}
        style={{ borderColor }}
      >
        {src && !error ? (
          <img
            src={src}
            alt="avatar"
            crossOrigin="anonymous"
            className="w-full h-full object-cover"
            onError={() => setError(true)}
          />
        ) : (
          <Icon
            size={size ? iconSizes[size] : 18}
            className="text-torus-text"
          />
        )}
      </div>
    </div>
  );
}