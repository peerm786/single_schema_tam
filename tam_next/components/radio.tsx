"use client";

import { Radio, RadioGroup } from "react-aria-components";
import React, { useId } from "react";
import {  RadioIcon } from "@/app/[tenant]/constants/SVGApplications";
import { cn } from "@/lib/utils/utility";

type RadioValue = string | number;

interface TorusRadioContentItem {
    value: RadioValue;
    label?: React.ReactNode;
}

interface TorusRadioProps {
    defaultValue?: RadioValue;
    value?: RadioValue;
    onChange?: (value: RadioValue) => void;

    content?: TorusRadioContentItem[];

    label?: React.ReactNode;

    valueColor?: string;
    labelColor?: string;

    radioGrpClassName?: string;
    radioClassName?: string;

    orientation?: "horizontal" | "vertical";

    isDisabled?: boolean;
}

export default function TorusRadio({
    defaultValue,
    value,
    onChange,
    content,
    label,
    valueColor,
    labelColor,
    radioGrpClassName,
    radioClassName,
    orientation = "vertical",
    isDisabled,
}: TorusRadioProps) {
    const id = useId();

    const handleOnChange = (val: RadioValue) => {
        onChange?.(val);
    };

    return (
        <RadioGroup
            aria-label={label ? String(label) : `${id}-label`}
            defaultValue={defaultValue as string}
            value={value as string}
            className={radioGrpClassName}
            onChange={handleOnChange}
            orientation={orientation}
            isDisabled={isDisabled}
        >
            {content?.map((item, index) => (
                <Radio
                    key={`${id}-${index}`}
                    aria-label={`${id}-${index}-label`}
                    id={`${id}-radio-${index}`}
                    value={item.value as string}
                    isDisabled={isDisabled}
                    className={cn(
                        "flex cursor-pointer flex-row items-center gap-2",
                        radioClassName ?? ""
                    )}
                >
                    {({ isSelected }) => (
                        <>
                            <RadioIcon
                                size="0.9vw"
                                isSelected={isSelected}
                                className="transition-all duration-200"
                            />

                            <span className="flex w-full flex-col gap-[0.25vh] overflow-hidden text-[0.72vw] font-medium">
                                {/* <span
                  className="whitespace-nowrap text-[0.72vw] font-medium"
                  style={{ color: valueColor }}
                >
                  {item.value}
                </span> */}

                                {item.label && (
                                    <span
                                        className="whitespace-nowrap text-[0.72vw] font-medium"
                                        style={{ color: labelColor }}
                                    >
                                        {item.label}
                                    </span>
                                )}
                            </span>
                        </>
                    )}
                </Radio>
            ))}
        </RadioGroup>
    );
}