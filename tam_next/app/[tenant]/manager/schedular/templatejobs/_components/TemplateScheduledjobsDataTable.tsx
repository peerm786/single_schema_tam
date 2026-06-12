"use client";

import TorusTable from "@/components/TorusTable_v2";
import { useEffect, useRef, useState } from "react";
import { TemplateJobColumns } from "./TemplateScheduledjobsColumns";

import { BsThreeDots } from "react-icons/bs";
import { MdEdit, MdDelete } from "react-icons/md";
import { Button } from "react-aria-components";

export default function TemplateScheduledJobsDataTable({
    data,
    loading,
    onEdit,
    onDelete,
}: {
    data: any[];
    loading: boolean;
    onEdit: (row: any) => void;
    onDelete: (row: any) => void;
}) {

    const [menuState, setMenuState] = useState<any>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const close = (e: MouseEvent) => {
            if (menuRef.current &&
                !menuRef.current.contains(e.target as Node)
            ) {
                setMenuState(null);
            }
        };

        document.addEventListener("mousedown", close);
        return () => document.removeEventListener("mousedown", close);
    }, []);

    return (
        <div className="table-wrapper w-full">

            <TorusTable
                data={data}
                columns={TemplateJobColumns as any[]}
                isLoading={loading}
                showSkeleton
                stickyHeader
                rowActions={[
                    {
                        label: "",
                        icon: (
                            <BsThreeDots className="rotate-90 text-torus-text" />
                        ),
                        onClick: (e: any, row: any) => {
                            e.stopPropagation();
                            setMenuState({
                                row,
                                x: e.clientX,
                                y: e.clientY,
                            });
                        },
                    },
                ]}
            />

            {/* MENU */}
            {menuState && (
                <div
                    ref={menuRef}
                    className="absolute z-999"
                    style={{
                        left: menuState.x,
                        top: menuState.y + 10,
                    }}
                >
                    <div className="w-40 bg-torus-bg-card border border-torus-border-line rounded shadow-lg">


                        <Button
                            onPress={() => {
                                onEdit(menuState.row);
                                setMenuState(null);
                            }}
                            className="w-full flex items-center gap-2 p-2 text-torus-md hover:bg-torus-bg"
                        >
                            <MdEdit className="w-4 h-4 text-torus-text" />
                            Edit
                        </Button>

                        <Button
                            onPress={() => {
                                onDelete(menuState.row);
                                setMenuState(null);
                            }}
                            className="w-full flex items-center gap-2 p-2 text-torus-md text-red-500 hover:bg-torus-bg"
                        >
                            <MdDelete className="w-4 h-4 text-red-500" />
                            Delete
                        </Button>

                    </div>
                </div>
            )}
        </div>
    );
}