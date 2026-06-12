"use client";

import { ManagerProvider } from "./managerContext";
import LayoutContent from "./layoutContent";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ManagerProvider>
      <LayoutContent>
        {children}
      </LayoutContent>
    </ManagerProvider>
  );
}