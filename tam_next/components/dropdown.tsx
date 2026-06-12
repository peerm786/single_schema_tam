"use client";

import React, { type FocusEvent, type ReactNode, useId, useState, type JSX } from "react";
import type { Key } from "@react-types/shared";
import {
    DialogTrigger,
    Heading,
    Label,
    ListBox,
    ListBoxItem,
    Popover,
    type PopoverProps,
    type ListBoxProps,
} from "react-aria-components";
import { IoIosCheckmark } from "react-icons/io";
import TorusButton from "./button";
import { cn } from "@/lib/utils/utility";

export interface TorusDropDownItem {
    key: Key;
    label: ReactNode;
}

type SelectedKeys = "all" | Iterable<Key> | undefined;

export interface TorusDropDownClassNames {
    buttonClassName?: string;
    popoverClassName?: string;
    dialogClassName?: string;
    listBoxClassName?: string;
    listBoxItemClassName?: string;
    labelClassname?: string;
}

export interface TorusDropDownProps {
    items?: TorusDropDownItem[];
    title?: string | JSX.Element;
    label?: string | JSX.Element;
    selected?: SelectedKeys;
    setSelected?: ((keys: Key[]) => void) | undefined
    selectionMode?: "single" | "multiple";
    isDisabled?: boolean;
    classNames?: TorusDropDownClassNames;
    renderEmptyState?: JSX.Element | (() => JSX.Element);
    // ✅ Correct RAC types — not HTMLAttributes<div>
    popOverProps?: Omit<PopoverProps, "children" | "className" | "placement" | "style" | "shouldCloseOnInteractOutside">;
    listBoxProps?: Omit<ListBoxProps<TorusDropDownItem>, "children" | "items" | "selectionMode" | "selectedKeys" | "onSelectionChange" | "renderEmptyState" | "className" | "style" | "onFocus" | "onBlur">;
    startContent?: JSX.Element;
    endContent?: JSX.Element;
    color?: string;
    btncolor?: string;
    fontStyle?: string;
    radius?: string;
    outlineColor?: string;
    gap?: string;
    borderColor?: string;
    listBoxBackground?: string;
    listItemColor?: string;
    isDropDown?: boolean;
    onPress?: (e: unknown) => void;
    className?: string;
    secbuttonClassName?: string;
}

const defaultClasses: Required<TorusDropDownClassNames> = {
    buttonClassName: "text-[var(--torus-text)]",
    popoverClassName: "w-40 transition-opacity duration-300",
    dialogClassName: "outline-none w-full",
    listBoxClassName:
        "w-full p-2 rounded-md gap-1 flex flex-col items-center bg-[var(--torus-bg-card)] border border-[var(--torus-border)]",
    listBoxItemClassName:
        "p-1 w-full rounded-md cursor-pointer text-[var(--torus-text)] hover:bg-[var(--torus-text-opacity-15)]",
    labelClassname: "",
};

export default function TorusDropDown({
    isDisabled = false,
    label,
    title,
    classNames,
    setSelected,
    selected,
    endContent,
    renderEmptyState,
    items = [],
    popOverProps,
    listBoxProps,
    color,
    selectionMode = "multiple",
    fontStyle,
    btncolor,
    radius,
    outlineColor,
    gap,
    borderColor,
    startContent,
    isDropDown = false,
    onPress,
    secbuttonClassName,
    listBoxBackground,
    listItemColor,
}: TorusDropDownProps) {
    const [open, setOpen] = useState(false);
    const id = useId();

    return (
        <div className="flex flex-col gap-1 w-full">
            {label && (
                <Label
                    className={cn(
                        "text-sm font-medium text-torus-text",
                        classNames?.labelClassname ?? ""
                    )}
                >
                    <>{label}</>
                </Label>
            )}

            <DialogTrigger isOpen={open} onOpenChange={setOpen}>
                <TorusButton
                    key={id}
                    size="sm"
                    Children={<>{title}</>}
                    buttonClassName={cn(
                        defaultClasses.buttonClassName,
                        classNames?.buttonClassName ?? ""
                    )}
                    fontStyle={fontStyle}
                    btncolor={btncolor}
                    radius={radius as any}
                    outlineColor={outlineColor}
                    color={color}
                    gap={gap}
                    borderColor={borderColor}
                    startContent={startContent}
                    endContent={endContent}
                    isDropDown={isDropDown}
                    onPress={onPress}
                    isDisabled={isDisabled || items.length === 0}
                    secbuttonClassName={secbuttonClassName}
                />

                <Popover
                    placement="bottom"
                    className={cn(
                        defaultClasses.popoverClassName,
                        "w-[var(--trigger-width)]",
                        classNames?.popoverClassName ?? ""
                    )}
                    shouldCloseOnInteractOutside={() => true}
                    style={{
                        backgroundColor: "var(--torus-bg-card)",
                        borderColor: borderColor ?? undefined,
                    }}
                    {...popOverProps}
                >
                    <ListBox<TorusDropDownItem>
                        items={items}
                        selectionMode={selectionMode}
                        selectedKeys={selected}
                        onSelectionChange={(keys) => {
                            if (setSelected) setSelected(Array.from(keys) as Key[]);
                        }}
                        renderEmptyState={
                            typeof renderEmptyState === "function"
                                ? renderEmptyState
                                : () => <>{renderEmptyState}</>
                        }
                        className={cn(
                            defaultClasses.listBoxClassName,
                            items.length > 6
                                ? "max-h-[40vh] overflow-y-auto"
                                : items.length > 3
                                    ? "max-h-[25vh] overflow-y-auto"
                                    : "",
                            classNames?.listBoxClassName ?? ""
                        )}
                        style={{
                            backgroundColor: listBoxBackground ?? undefined,
                            borderColor: borderColor ?? undefined,
                        }}
                        onFocus={(e: FocusEvent<Element>) => e.stopPropagation()}
                        onBlur={(e: FocusEvent<Element>) => e.stopPropagation()}
                        {...listBoxProps}
                    >
                        {(item) => (
                            <ListBoxItem
                                key={item.key}
                                // ✅ onPress instead of onClick — RAC pattern, avoids type error
                                onPress={() => {
                                    if (selectionMode === "single") setOpen(false);
                                }}
                                className={cn(
                                    "hover:bg-torus-text-opacity-15",
                                    defaultClasses.listBoxItemClassName,
                                    classNames?.listBoxItemClassName ?? ""
                                )}
                                style={{ color: listItemColor ?? undefined }}
                            >
                                {({ isSelected }) => (
                                    <div className="flex w-full items-center justify-between gap-1">
                                        <div
                                            className="flex w-[80%] items-center"
                                            style={{ color: listItemColor ?? undefined }}
                                        >
                                            <Heading
                                                className={cn(
                                                    "text-[0.72vw] font-normal tracking-normal",
                                                    classNames?.labelClassname ?? ""
                                                )}
                                            >
                                                <>{item.label}</>
                                            </Heading>
                                        </div>

                                        <span
                                            className={cn(
                                                "transition-all duration-150",
                                                isSelected ? "opacity-100" : "opacity-0"
                                            )}
                                        >
                                            <IoIosCheckmark size={20} className={btncolor ?? ""} />
                                        </span>
                                    </div>
                                )}
                            </ListBoxItem>
                        )}
                    </ListBox>
                </Popover>
            </DialogTrigger>
        </div>
    );
}