"use client";

import { cn } from "@/lib/utils/utility";
import React, { useId } from "react";
import { Input, Label } from "react-aria-components";

type CheckBoxValue = string;

/* ================= TYPES ================= */

type SingleProps = {
  type: "single";
  value?: boolean;
  onChange?: (value: boolean) => void;
};

type MultiProps = {
  type?: "multiple";
  value?: CheckBoxValue[];
  onChange?: (value: CheckBoxValue[]) => void;
  options: CheckBoxValue[];
};

type BaseProps = {
  label?: string;
  disabled?: boolean;
  className?: string;
};

type TorusCheckBoxProps = BaseProps & (SingleProps | MultiProps);

/* ================= COMPONENT ================= */

export default function TorusCheckBox(props: TorusCheckBoxProps) {
  const { label, disabled, className } = props;

  /* ================= SINGLE ================= */
  if (props.type === "single") {
    const id = useId();

    return (
      <div className={cn("flex items-center gap-2", className ?? "" )}>
        <Input
          id={id}
          type="checkbox"
          checked={Boolean(props.value)}
          disabled={disabled}
          onChange={(e) => props.onChange?.(e.target.checked)}
          className="h-4 w-4 border-torus-border-line bg-torus-bg text-torus-accent-color focus:ring-2 focus:ring-torus-accent-color"
        />

        {label && (
          <Label
            htmlFor={id}
            className="text-[0.75vw] text-torus-text cursor-pointer"
          >
            {label}
          </Label>
        )}
      </div>
    );
  }

  /* ================= MULTIPLE ================= */
  const { options, value = [], onChange } = props;

  const handleMultiChange = (val: string, checked: boolean) => {
    if (!onChange) return;

    if (checked) {
      onChange([...value, val]);
    } else {
      onChange(value.filter((item) => item !== val));
    }
  };

  return (
    <div className={cn("flex flex-col gap-2", className ?? "" )}>
      {label && (
        <Label className="text-[0.75vw] text-torus-text">
          {label}
        </Label>
      )}

      <div className="grid grid-cols-2 gap-2">
        {options.map((item) => {
          const id = useId();
          const isChecked = value.includes(item);

          return (
            <div key={item} className="flex items-center gap-2">
              <Input
                id={id}
                type="checkbox"
                checked={isChecked}
                disabled={disabled}
                onChange={(e) =>
                  handleMultiChange(item, e.target.checked)
                }
                className="h-4 w-4 border-torus-border-line bg-torus-bg text-torus-accent-color focus:ring-2 focus:ring-torus-accent-color"
              />

              <Label
                htmlFor={id}
                className="text-[0.75vw] text-torus-text cursor-pointer"
              >
                {item}
              </Label>
            </div>
          );
        })}
      </div>
    </div>
  );
}