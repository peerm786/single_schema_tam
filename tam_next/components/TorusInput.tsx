"use client";

import React, { CSSProperties, useEffect, useState } from "react";
import { Input, Label, TextField } from "react-aria-components";
import { cn } from "@/lib/utils/utility";


export type TorusInputVariant = "bordered" | "fade" | "underline";
export type TorusInputSize = "sm" | "md" | "lg" | "xl";
export type TorusInputWidth = "sm" | "md" | "lg" | "xl" | "full";
export type TorusInputRadius = "sm" | "md" | "lg" | "full" | "none";

export interface TorusInputProps {
  value?: string;
  onChange?: (value: string) => void;

  label?: string;
  placeholder?: string;
  type?: "text" | "number" | "password";

  variant?: TorusInputVariant;
  height?: TorusInputSize;
  width?: TorusInputWidth;
  radius?: TorusInputRadius;

  isDisabled?: boolean;
  marginT?: string;

  startContent?: React.ReactNode;
  endContent?: React.ReactNode;

  labelColor?: string;
  bgColor?: string;
  hoverColor?: string;
  textColor?: string;
  outlineColor?: string;

  NoneRightRadius?: boolean;

  className?: string;
  style?: React.CSSProperties;
}


export default function TorusInput({
  value: propValue = "",
  onChange,
  label,
  placeholder,
  type = "text",
  variant = "bordered",
  height = "md",
  width = "full",
  radius = "md",
  isDisabled = false,
  marginT = "mt-1",
  startContent,
  endContent,
  labelColor,
  bgColor,
  hoverColor,
  textColor,
  outlineColor,
  NoneRightRadius,
  className,
  style,
}: TorusInputProps) {
  const [value, setValue] = useState<string>(propValue);
  const [clicked, setClicked] = useState<boolean>(false);


  useEffect(() => {
    setValue(propValue);
    setClicked(propValue.length > 0);
  }, [propValue]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    const sanitizedValue =
      type === "number"
        ? inputValue.replace(/[a-zA-Z]+/g, "")
        : inputValue;

    setValue(sanitizedValue);
    onChange?.(sanitizedValue);
    setClicked(sanitizedValue.length > 0);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedValue = e.clipboardData.getData("Text");

    const sanitizedValue =
      type === "number"
        ? pastedValue.replace(/[a-zA-Z]+/g, "")
        : pastedValue;

    setValue(sanitizedValue);
    onChange?.(sanitizedValue);
    setClicked(sanitizedValue.length > 0);

    e.preventDefault();
  };



  const sizeHeight =
    height === "sm"
      ? "h-6"
      : height === "md"
        ? "h-8"
        : height === "lg"
          ? "h-10"
          : "h-12";

  const sizeWidth =
    width === "sm"
      ? "w-[30%]"
      : width === "md"
        ? "w-[45%]"
        : width === "lg"
          ? "w-[60%]"
          : width === "xl"
            ? "w-[75%]"
            : "w-full";

  const radiusClass =
    radius === "sm"
      ? "rounded-sm"
      : radius === "md"
        ? "rounded-md"
        : radius === "lg"
          ? NoneRightRadius
            ? "rounded-l-lg rounded-r-none"
            : "rounded-lg"
          : radius === "full"
            ? "rounded-full"
            : "rounded-none";

  /* ===== Variant Styles ===== */

  const variants = {
    bordered: {
      wrapper: "relative",
      input: "border border-torus-border-line px-2",
      label: "absolute left-0 top-0 text-xs p-2",
    },
    fade: {
      wrapper: "",
      input: "border-b px-3",
      label: "",
    },
    underline: {
      wrapper: "relative",
      input: "border-b-2 border-torus-border-line px-2 bg-transparent",
      label: "absolute text-sm",
    },
  };

  const v = variants[variant];

  /* ===== Render ===== */

  return (
    <TextField
      isDisabled={isDisabled}
      className={cn(v.wrapper, marginT, className ?? "")}
    >
      {/* Label */}
      {label && (
        <Label
          className={cn(
            v.label,
            labelColor ? labelColor : "text-torus-text"
          )}
        >
          {label}
        </Label>
      )}

      {/* Input */}
      <Input
        value={value}
        onChange={handleInputChange}
        onPaste={handlePaste}
        onFocus={() => setClicked(true)}
        placeholder={clicked ? "" : placeholder}
        type={type === "number" ? "text" : type}
        className={cn(
          v.input,
          sizeHeight,
          sizeWidth,
          radiusClass,
          textColor ? textColor : "text-torus-text",
          bgColor ? bgColor : "bg-torus-bg",
          hoverColor ? hoverColor : "hover:bg-torus-bg-card",
          outlineColor
            ? `focus:ring-1 ${outlineColor}`
            : "focus:ring-1 focus:ring-torus-accent-color",
          startContent ? "pl-8" : "pl-2",
          "outline-none transition-all duration-150"
        )}
        style={(style ?? {}) as CSSProperties as any}

      />

      {/* Start Icon */}
      {startContent && (
        <div className="absolute left-2 top-1/2 -translate-y-1/2 text-torus-text">
          {startContent}
        </div>
      )}

      {/* End Icon */}
      {endContent && (
        <div className="absolute right-2 top-1/2 -translate-y-1/2 text-torus-text">
          {endContent}
        </div>
      )}
    </TextField>
  );
}