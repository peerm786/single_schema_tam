import { cn } from "@/lib/utils/utility";
import React from "react";

interface SkeletonProps {
    width?: string | number;
    height?: string | number;
    rounded?: boolean;
    circle?: boolean;
    color?: string;
    animate?: boolean;
    className?: string;
    style?: React.CSSProperties;
}

interface SkeletonRowProps {
    count?: number;
    height?: number;
}

export function Skeleton({
    width = "100%",
    height = 20,
    rounded = true,
    circle = false,
    color = "bg-gray-200",
    animate = true,
    className,
    style
}: SkeletonProps) {
    return (
        <div
            className={cn(
                animate ? "animate-pulse" : "",
                color,
                circle ? "rounded-full" : rounded ? "rounded-md" : "",
                className ?? ""
            )}
            style={{
                width,
                height,
                ...style
            }}
        />
    );
}

export function SkeletonRow({ count = 5, height = 40 }: SkeletonRowProps) {
    return (
        <div className="space-y-3">
            {Array.from({ length: count }).map((_, i) => (
                <Skeleton key={i} height={height} />
            ))}
        </div>
    );
}

export function SkeletonCard() {
    return (
        <div className="p-4 border rounded-xl space-y-3">
            <Skeleton height={20} width="40%" />
            <Skeleton height={14} width="60%" />
            <Skeleton height={120} />
        </div>
    );
}

export function SkeletonTable({
    rows = 6,
    cols = 5
}: {
    rows?: number;
    cols?: number;
}) {
    return (
        <div className="flex flex-col gap-2 w-full">
            {Array.from({ length: rows }).map((_, row) => (
                <div
                    key={row}
                    className="grid gap-2"
                    style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
                >
                    {Array.from({ length: cols }).map((_, col) => (
                        <Skeleton
                            key={col}
                            height={20}
                            animate
                            color="bg-torus-bg-card"
                            className="w-full"
                        />
                    ))}
                </div>
            ))}
        </div>
    );
}