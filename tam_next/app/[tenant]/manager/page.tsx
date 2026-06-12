"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useManager } from "./managerContext";
import { useTenant } from "../TenantProvider";

export default function Page() {

  const { sidebarTabs, setActiveTab } = useManager();
  const tenant = useTenant();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {

    if (!sidebarTabs) return;

    let matchedTab: string | null = null;

    Object.values(sidebarTabs).forEach((section: any) => {
      section.forEach((item: any) => {
        if (pathname.startsWith('/' + tenant + item.route)) {
          matchedTab = item.key;
        }
      });
    });


    if (matchedTab) {
      setActiveTab(matchedTab);
      return;
    }

    const firstSection = Object.values(sidebarTabs)[0];
    const firstItem: any = (firstSection as { [key: number]: any })?.[0];

    if (firstItem) {
      setActiveTab(firstItem.key);
      router.push('/' + tenant + firstItem.route);
    }

  }, [sidebarTabs, pathname]);

  return null;
}