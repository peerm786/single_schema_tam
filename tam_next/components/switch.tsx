"use client";

import React from "react";

interface SwitchProps {
  isSelected: boolean;
  onChange: () => void;
  isDisabled?: boolean;
  className?: string;
}

const SwitchComponent: React.FC<SwitchProps> = ({
  isSelected,
  onChange,
  isDisabled = false,
  className = "",
}) => {
  return (
    <label
      className={`flex items-center ${
        isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      } ${className}`}
    >
      <div
        role="switch"
        aria-checked={isSelected}
        tabIndex={0}
        onClick={() => !isDisabled && onChange()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isDisabled) {
            e.preventDefault();
            onChange();
          }
        }}
        className={`
          w-[2.3vw] h-[1.5vw] rounded-full flex items-center
          transition-colors duration-300 outline-none
        `}
        style={{
          background: isSelected
            ? "var(--torus-accent-color)"
            : "#d1d5db",
        }}
      >
        <div
          className={`
            w-[1vw] h-[1vw] rounded-full shadow-md
            transition-all duration-300
          `}
          style={{
            background: isSelected
              ? "var(--torus-accent-text-color)"
              : "var(--torus-text-opacity-50)",
            transform: isSelected
              ? "translateX(1.1vw)"
              : "translateX(0.2vw)",
          }}
        />
      </div>
    </label>
  );
};

export default SwitchComponent;