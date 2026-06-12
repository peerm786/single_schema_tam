"use client";

import TorusButton from "@/components/button";
import { TorusDropDownProps } from "@/components/dropdown";
import { cn } from "@/lib/utils/utility";
import { useEffect, useRef, useState } from "react";
import { DialogTrigger, Heading, ListBox, ListBoxItem, Popover } from "react-aria-components";
import { IoIosArrowDown, IoIosCheckmark } from "react-icons/io";
import { IoSearchOutline } from "react-icons/io5";

interface SetupCodeDropDownProps extends Omit<TorusDropDownProps, "items"> {
    rule_id?: number;
    data?: any;
    fetchNextPage?: any;
    hasNextPage?: any;
    isFetchingNextPage?: any;
    isLoading?: any;
    isError?: boolean;
    setupCodeError?: any
}

export function SetupCodeDropDown({
    rule_id,
    selected,
    setSelected,
    selectionMode = "single",
    isDisabled = false,
    classNames,
    fontStyle,
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    setupCodeError
}: SetupCodeDropDownProps) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const isInitialMount = useRef(true);

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }
        if (rule_id) {
            setSelected?.([]);
            setSearch("");
        }
    }, [rule_id]);

    const allItems = data?.items ?? [];

    const filteredItems = search.trim()
        ? allItems.filter((i: any) =>
            String(i.label).toLowerCase().includes(search.toLowerCase())
        )
        : allItems;

    const selectedKey =
        Array.isArray(selected) ? (selected[0] as string | undefined) : (selected as string | undefined);

    // In SetupCodeDropDown
    const selectedLabel =
        selectedKey
            ? (allItems.find((i: any) => String(i.key) === String(selectedKey))?.label ?? "Select")
            : "Select";

    return (
        <div className="flex flex-col gap-1 w-full">
            <DialogTrigger isOpen={open} onOpenChange={setOpen}>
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
                        "w-full flex items-center bg-[var(--torus-bg-card)] border border-[var(--torus-border-line)] rounded-md px-1.5 py-2",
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
                            <input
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
                            />
                            {search && (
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




                        {/* List */}
                        <ListBox
                            items={filteredItems}
                            selectionMode={selectionMode}
                            selectedKeys={selectedKey ? [selectedKey] : []}
                            onSelectionChange={(keys) => {
                                const arr = Array.from(keys) as string[];
                                setSelected?.(arr);

                                if (selectionMode === "single") {
                                    setOpen(false);
                                }
                            }}

                            renderEmptyState={() => (
                                <div className="py-3 text-center flex flex-col items-center gap-1">
                                    {isLoading ? (
                                        <span
                                            style={{
                                                fontSize: "var(--torus-text-sm)",
                                                color: "var(--torus-text-opacity-50)",
                                            }}
                                        >
                                            Loading...
                                        </span>
                                    ) : isError ? (
                                        <>

                                            <span
                                                style={{
                                                    fontSize: "var(--torus-text-sm)",
                                                    color: "var(--torus-error, #ef4444)",
                                                    fontWeight: 500,
                                                }}
                                            >
                                                Failed to load
                                            </span>
                                            <span
                                                style={{
                                                    fontSize: "var(--torus-text-xs)",
                                                    color: "var(--torus-text-opacity-50)",
                                                }}
                                            >
                                                Please try again later
                                            </span>
                                        </>
                                    ) : search ? (
                                        <>
                                            <span style={{ fontSize: "18px" }}> <IoSearchOutline className="text-torus-text-opacity-50 shrink-0 size-[0.9vw]" /></span>
                                            <span
                                                style={{
                                                    fontSize: "var(--torus-text-sm)",
                                                    color: "var(--torus-text-opacity-50)",
                                                }}
                                            >
                                                No results for "{search}"
                                            </span>
                                        </>
                                    ) : (
                                        <span
                                            style={{
                                                fontSize: "var(--torus-text-sm)",
                                                color: "var(--torus-text-opacity-50)",
                                            }}
                                        >
                                            No data available
                                        </span>
                                    )}
                                </div>
                            )}
                            className="w-full flex flex-col gap-0.5 max-h-[25vh] overflow-y-auto outline-none"
                            onScroll={(e) => {
                                const el = e.currentTarget as HTMLElement;
                                const nearBottom =
                                    el.scrollHeight - el.scrollTop - el.clientHeight < 50;
                                if (nearBottom && hasNextPage && !isFetchingNextPage) {
                                    fetchNextPage();
                                }
                            }}
                        >
                            {(item: { listKey: string, label: string, key: string }) => (
                                <ListBoxItem
                                    key={item?.listKey as string}
                                    className="w-full rounded-md cursor-pointer outline-none"
                                    isDisabled={isLoading || isFetchingNextPage}
                                    id={item.key}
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

                        {/* Infinite scroll loading indicator */}
                        {isFetchingNextPage && (
                            <div
                                className="text-center py-1"
                                style={{
                                    fontSize: "var(--torus-text-sm)",
                                    color: "var(--torus-text-opacity-50)",
                                }}
                            >
                                Loading more...
                            </div>
                        )}



                    </div>
                </Popover>
            </DialogTrigger>
        </div>
    );
}
