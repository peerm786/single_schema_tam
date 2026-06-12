"use client";

import { usePathname, useRouter } from "next/navigation";
import { useManager } from "../managerContext";
import { SidebarSection } from "./managersidebar.config";
import { useTenant } from "../../TenantProvider";

export default function Sidebar() {

    const normalColor = "var(--torus-text-opacity-50)";
    const strokeColor = "var(--torus-accent-color)";
    const tenant = useTenant()
    const { sidebarTabs } = useManager();
    const router = useRouter();
    const pathname = usePathname();
    const result = pathname.replace(/^\/[^/]+/, "");

    return (
        <div className="w-full h-full bg-torus-bg flex flex-col gap-1.5 py-2 border-r border-torus-border-line">

            {Object.entries(sidebarTabs)
                .filter(([, items]) => items.length > 0)
                .map(([section, items]) => (

                    <div key={section} className="flex flex-col">

                        <p className="text-torus-md font-semibold text-torus-text mb-2 pl-2 mt-2 capitalize">
                            {section}
                        </p>

                        <div className="flex flex-col gap-1">

                            {items.map((item: any, index: number) => {

                                const Icon = item.icon;
                                const isActive = result.startsWith(item.route);

                                return (
                                    <div
                                        key={item.key}
                                        onClick={() => router.push('/' + tenant + item.route)}
                                        className={`w-full flex items-center gap-2 px-2 py-2 rounded-md
                                        text-torus-md font-medium transition-colors duration-150
                                        outline-none cursor-pointer
                                        ${index === items.length - 1 ? "border-b border-torus-border-line" : ""}
                                        ${isActive
                                                ? "text-torus-accent-color"
                                                : "text-torus-text-opacity-50 hover:bg-torus-bg-card hover:text-torus-text"
                                            }`}
                                    >
                                        <Icon strokeColor={isActive ? strokeColor : normalColor} />

                                        <span className="text-torus-md whitespace-nowrap font-medium">
                                            {item.name}
                                        </span>
                                    </div>
                                );
                            })}

                        </div>

                    </div>
                ))}

        </div>
    );
}