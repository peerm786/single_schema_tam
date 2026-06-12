"use client";
import { cn } from "@/lib/utils/utility";
/* eslint-disable */

import React, { useEffect, useId, useState } from "react";
import { Input, Label, TextField } from "react-aria-components";
import { IoIosCloseCircle } from "react-icons/io";

type TextInputType = "text" | "email" | "password" | "search" | "url" | "tel";

export interface TorusTextInputProps {
  label?: React.ReactNode;
  placeholder?: string;

  value?: string;
  defaultValue?: string;
  onChange?: (value: string | any) => void;

  type?: TextInputType;

  isRequired?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;

  isClearable?: boolean;

  startContent?: React.ReactNode;
  endContent?: React.ReactNode;

  wrapperClass?: string;
  inputClassName?: string;
  labelClass?: string;

  description?: string;

  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  isNumberOnlyField?: boolean;
}

export default function TorusTextInput({
  label,
  placeholder,

  value: controlledValue,
  defaultValue = "",
  onChange,

  type = "text",

  isRequired = false,
  isDisabled = false,
  isReadOnly = false,

  isClearable = false,

  startContent,
  endContent,

  wrapperClass,
  inputClassName,
  labelClass,

  description,

  onBlur,
  onKeyDown,
  isNumberOnlyField = false,
}: TorusTextInputProps) {
  const id = useId();

  const [value, setValue] = useState<string | number>(defaultValue);
  const [error, setError] = useState<string | null>(null);

  // Controlled support
  useEffect(() => {
    if (controlledValue !== undefined) {
      setValue(controlledValue);
    }
  }, [controlledValue]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isNumberOnlyField && e.target.value && !/^\d+$/.test(e.target.value)) return;
    const val = isNumberOnlyField ? e.target.value ? Number(e.target.value) : '' : e.target.value;
    setValue(val);
    onChange?.(val);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (isRequired && !value) {
      setError("This field is required");
    } else {
      setError(null);
    }

    onBlur?.(e);
  };

  const handleClear = () => {
    setValue("");
    setError(null);
    onChange?.("");
  };

  return (
    <div className={cn("w-full flex flex-col gap-1", wrapperClass ?? "")}>
      {/* {label && (
        <Label
          htmlFor={id}
          className={cn("text-sm font-medium text-torus-text", labelClass ?? "")}
        >
          <>{label} </>
        </Label>
      )} */}

      <TextField
        isDisabled={isDisabled}
        isReadOnly={isReadOnly}
        isRequired={isRequired}
        // className="flex items-center border border-torus-border-line rounded-md px-2 focus-within:ring-1 ring-torus-accent-color focus-within:ring-torus-accent"
        className="flex items-center ring-[0.5px] ring-torus-border-line rounded-md px-2 focus-within:ring-1 focus-within:ring-torus-accent"
      >
        {startContent && (
          <div className="flex items-center pr-2">{startContent}</div>
        )}

        <Input
          id={id}
          value={value}
          type={type}
          placeholder={placeholder}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={onKeyDown}
          className={cn(
            "flex-1 bg-transparent outline-none py-2 text-torus-text placeholder:text-torus-text-opacity-35",
            inputClassName ?? ""
          )}
        />

        {isClearable && value && !isDisabled && (
          <button
            type="button"
            onClick={handleClear}
            className="pl-2 text-torus-text hover:text-torus-text-opacity-50"
          >
            <IoIosCloseCircle size={18} />
          </button>
        )}

        {endContent && (
          <div className="flex items-center pl-2">{endContent}</div>
        )}
      </TextField>

      {error && <p className="text-xs text-red-500">{error}</p>}

      {!error && description && (
        <p className="text-xs text-torus-text-opacity-50 text-[0.75vw]">{description}</p>
      )}
    </div>
  );
}