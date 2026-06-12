"use client";

import { usegetUsersPermission } from "@/lib/query/userList.query";
import { decodeToken, getCookie } from "@/lib/utils/cookiemgmt";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { SidebarSection, sideBarTabs } from "./_components/managersidebar.config";
import ManagerTopNav from "./_components/ManagerTopNav";
import Sidebar from "./_components/manageSiderbar";
import { useManager } from "./managerContext";
import { Skeleton, SkeletonRow } from "@/components/Skeleton"; // import your skeletons
import { useTenant } from "../TenantProvider";

export default function LayoutContent({ children }: { children: React.ReactNode }) {
    const { setSidebarTabs } = useManager();
    const router = useRouter();
    const token = getCookie("token");
    const decodedUser = decodeToken(token);
    const roleId = decodedUser?.role ?? null;
    const tenant = useTenant();

    const { data, isLoading, isError } = usegetUsersPermission();

    const [sidebarReady, setSidebarReady] = useState(false);

    // Filter sidebar based on permissions
    const filteredSidebar = useMemo(() => {
        if (!data?.permissions || isError) return sideBarTabs; // fallback if API fails
        const allowedKeys = new Set<string>();
        Object.values(data.permissions).forEach((section: any) => {
            section.forEach((perm: any) => {
                if (perm.permissions.view || perm.permissions.edit) {
                    allowedKeys.add(perm.code);
                }
            });
        });

        const filtered: SidebarSection = {
            configuration: [],
            monitoring: [],
        };

        Object.entries(sideBarTabs).forEach(([section, items]) => {
            filtered[section as keyof SidebarSection] = items.filter((item: any) => allowedKeys.has(item.key));
        });

        return sideBarTabs;
    }, [data, isError]);

    // Update sidebar tabs when ready
    useEffect(() => {
        if (!token) {
            router.push(`/${tenant}`);
            return;
        }
        if (!isLoading) {
            setSidebarTabs(filteredSidebar);
            setSidebarReady(true);
        }
    }, [filteredSidebar, isLoading, token]);

    return (
        <div className="w-full h-screen flex flex-col">

            <div className="h-16 shrink-0">
                <ManagerTopNav />
            </div>

            <div className="flex flex-1 overflow-hidden">

                <div className="w-56 shrink-0 h-full overflow-y-auto">
                    {isLoading ? (
                        <div className="flex flex-col gap-4 p-2">
                            {/* First heading skeleton */}
                            <div>
                                <Skeleton height={20} width="60%" className="mb-2" />
                                <SkeletonRow count={8} height={32} />
                            </div>

                            {/* Second heading skeleton */}
                            <div className="mt-4">
                                <Skeleton height={20} width="60%" className="mb-2" />
                                <SkeletonRow count={2} height={32} />
                            </div>
                        </div>
                    ) : (
                        <Sidebar />
                    )}
                </div>

                <main className="flex-1 h-full overflow-y-auto bg-torus-bg text-torus-text">
                    {children}
                </main>

            </div>

        </div>
    );
}