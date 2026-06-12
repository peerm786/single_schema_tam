"use client";
import {
  Export_icon,
  Import_icon,
  ViewBatchIcon
} from "@/app/[tenant]/constants/SVGApplications";
import TorusButton from "@/components/button";
import { cn } from "@/lib/utils/utility";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "react-aria-components";
import { useTenant } from "../../TenantProvider";

const menuItem: { key: string; name: string; icon: typeof ViewBatchIcon; href: Route }[] = [
  { key: "templatejobs", name: "Template Jobs", icon: ViewBatchIcon, href: "/manager/schedular/templatejobs" },
  { key: "scheduledjobs", name: "Scheduled Jobs", icon: ViewBatchIcon, href: "/manager/schedular/scheduledjobs" },
  { key: "viewjobs", name: "View Jobs", icon: ViewBatchIcon, href: "/manager/schedular/viewjobs" },
  // { key: "viewbatch", name: "View Batch", icon: ViewBatchIcon, href: "/manager/schedular/viewbatch" },
];
const SchedularLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const result = pathname.replace(/^\/[^/]+/, "");
  const tenant = useTenant();

  return (
    <div className="flex flex-col w-full h-full">

      {/* HEADER */}
      <div className="flex justify-between items-center px-3 py-2.5 border-b border-torus-border-line">

        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <h1 className="text-[1vw] text-torus-text font-bold truncate">
            Schedular
          </h1>
          {/* <span className="text-torus-md text-torus-text-opacity-50 truncate">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit
          </span> */}
        </div>

        {/* <div className="flex items-center gap-[0.5vw] flex-shrink-0">
          <TorusButton
            startContent={
              <Import_icon
                className="w-[0.8vw] h-[0.8vw]"
                fill="var(--torus-text)"
                stroke="var(--torus-text)"
              />
            }
            fontStyle="text-torus-text text-torus-md"
            buttonClassName="bg-torus-bg-card border border-torus-border-line"
            Children="Import"
          />

          <TorusButton
            startContent={
              <Export_icon
                className="w-[0.8vw] h-[0.8vw]"
                fill="var(--torus-text)"
                stroke="var(--torus-text)"
              />
            }
            fontStyle="text-torus-text text-torus-md"
            buttonClassName="bg-torus-bg-card border border-torus-border-line"
            Children="Export"
          />
        </div> */}

      </div>

      {/* BODY */}
      <div className="flex flex-1 min-h-0">

        {/* SIDEBAR */}
        <div className="flex flex-col gap-[.5vh] px-[.5vw] pt-[1vh] w-[10vw] flex-shrink-0 border-r border-torus-border-line ">
          {menuItem.map((item, index) => {
            const Icon = item.icon;
            const isActive = result.endsWith(item.key);

            return (
              <Button
                key={index}
                className="flex text-torus-md gap-[.3vw] items-center outline-none"
              >
                <Link
                  href={`/${tenant}/${item.href}`}
                  className="flex gap-[.3vw] items-center"
                >
                  <Icon
                    stroke={
                      isActive
                        ? "var(--torus-accent-color)"
                        : "var(--torus-text)"
                    }
                  />
                  <span
                    className={cn(
                      isActive
                        ? "text-torus-accent-color"
                        : "text-torus-text"
                    )}
                  >
                    {item.name}
                  </span>
                </Link>
              </Button>
            );
          })}
        </div>



        {/* CONTENT */}
        <div className="flex-1 min-w-0 overflow-auto pt-[1.5vh] px-[1vw]">
          {children}
        </div>

      </div>
    </div>
  );
};

export default SchedularLayout;
