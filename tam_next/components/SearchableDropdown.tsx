"use client";

import TorusButton from "@/components/button";
import { TorusDropDownProps } from "@/components/dropdown";
import { cn } from "@/lib/utils/utility";
import { Dispatch, SetStateAction, useState } from "react";
import {
    DialogTrigger,
    Popover,
    ListBox,
    ListBoxItem,
    Heading,
} from "react-aria-components";
import { IoIosArrowDown, IoIosCheckmark } from "react-icons/io";
import { IoSearchOutline } from "react-icons/io5";


interface SearchableDropdownProps extends Omit<TorusDropDownProps, "items"> {
    selected?: string[];
    data?: {
        key: string;
        label: string;
    }[];
    isLoading?: boolean;
    isDisabled?: boolean;
    label?: string;
    placeholder?: string;
    setSearch?: Dispatch<SetStateAction<string>>
    search?: string
}

export default function SearchableDropdown({
    selected,
    setSelected,
    selectionMode = "single",
    data,
    classNames,
    fontStyle,
    isLoading,
    isDisabled,
    label,
    placeholder,
    search = '',
    setSearch
}: SearchableDropdownProps) {

    const [open, setOpen] = useState(false);

    const selectedKey = selected?.[0];

    const selectedLabel =
        selectedKey
            ? data?.find((i: any) => i.key === selectedKey)?.label ?? placeholder
            : placeholder ?? 'Select Value';


    return (
        <div className="flex flex-col gap-1">
            {
                label &&
                <label className="text-[0.75vw] font-medium text-torus-text">
                    {label}
                </label>
            }
            <DialogTrigger isOpen={open} onOpenChange={(open) => {
                setSearch && setSearch('')
                setOpen(open)
            }}>
                <TorusButton
                    size="sm"
                    Children={
                        <div
                            className="flex justify-between items-center w-full"
                            style={{ fontSize: "var(--torus-text-md)" }}
                        >
                            <span
                                className="truncate"
                                style={{ color: "var(--torus-text)" }}
                            >
                                {String(selectedLabel)}
                            </span>
                            <IoIosArrowDown
                                size={16}
                                style={{ color: "var(--torus-text-opacity-50)", flexShrink: 0 }}
                            />
                        </div>
                    }
                    fontStyle={fontStyle}
                    isDisabled={isDisabled}
                    buttonClassName={cn(
                        "w-full flex items-center bg-[var(--torus-bg-card)] border border-[var(--torus-border-line)] rounded-md px-1.5 py-2 max-h-12",
                        classNames?.buttonClassName ?? ""
                    )}
                />

                <Popover
                    placement="bottom"
                    className={cn(
                        "w-[var(--trigger-width)] transition-opacity duration-200",
                        classNames?.popoverClassName ?? "mt-1"
                    )}
                    shouldCloseOnInteractOutside={() => true}
                >
                    <div
                        className="w-full rounded-md border p-2 flex flex-col gap-1.5"
                        style={{
                            backgroundColor: "var(--torus-bg-card)",
                            borderColor: "var(--torus-border)",
                        }}
                    >
                        {/* Search input */}
                        <div
                            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 border"
                            style={{
                                backgroundColor: "var(--torus-bg)",
                                borderColor: "var(--torus-border-line)",
                            }}
                        >
                            <IoSearchOutline
                                size={13}
                                style={{ color: "var(--torus-text-opacity-50)", flexShrink: 0 }}
                            />
                            {typeof setSearch === "function" && <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search..."
                                autoFocus
                                className="flex-1 bg-transparent outline-none border-none"
                                style={{
                                    fontSize: "var(--torus-text-sm)",
                                    color: "var(--torus-text)",
                                }}
                            />}
                            {search && typeof setSearch === "function" && (
                                <button
                                    onClick={() => setSearch("")}
                                    className="cursor-pointer"
                                    style={{
                                        fontSize: "var(--torus-text-xs)",
                                        color: "var(--torus-text-opacity-50)",
                                        lineHeight: 1,
                                    }}
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        {/* LIST */}
                        <ListBox
                            items={data as any}
                            selectedKeys={selectedKey ? [selectedKey] : []}
                            selectionMode="single"
                            onSelectionChange={(keys) => {
                                const arr = Array.from(keys) as string[];
                                setSelected?.(arr);

                                if (selectionMode === "single") {
                                    setOpen(false);
                                }
                            }}
                            className="max-h-[25vh] overflow-y-auto flex flex-col gap-1"
                            renderEmptyState={() => (
                                <div
                                    className="py-3 text-center"
                                    style={{
                                        fontSize: "var(--torus-text-sm)",
                                        color: "var(--torus-text-opacity-50)",
                                    }}
                                >
                                    {isLoading ? "Loading..." : search ? "No results" : "No data"}
                                </div>
                            )}
                        >
                            {(item: { listKey: string, label: string, key: string }) => (
                                <ListBoxItem
                                    key={item?.listKey as string}
                                    id={item.key}
                                    className="w-full rounded-md cursor-pointer outline-none"
                                    isDisabled={isLoading}
                                >
                                    {({ isSelected, isFocused }) => (
                                        <div
                                            className="flex w-full items-center justify-between gap-1 px-2 py-1 rounded-md"
                                            style={{
                                                backgroundColor: isFocused
                                                    ? "var(--torus-text-opacity-15)"
                                                    : "transparent",
                                            }}
                                        >
                                            <Heading
                                                className="font-normal tracking-normal truncate flex-1"
                                                style={{
                                                    fontSize: "var(--torus-text-md)",
                                                    color: "var(--torus-text)",
                                                }}
                                            >
                                                {item?.label ?? ""}
                                            </Heading>
                                            <span
                                                className={cn(
                                                    "transition-all duration-150 flex-shrink-0",
                                                    isSelected ? "opacity-100" : "opacity-0"
                                                )}
                                            >
                                                <IoIosCheckmark
                                                    size={18}
                                                    style={{ color: "var(--torus-accent-color)" }}
                                                />
                                            </span>
                                        </div>
                                    )}
                                </ListBoxItem>
                            )}
                        </ListBox>
                    </div>
                </Popover>
            </DialogTrigger>
        </div>
    );
}