"use client";
import { useEffect, useRef, useState } from "react";
import { BiChevronDown } from "react-icons/bi";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { TorusLogo_icon } from "@/app/[tenant]/constants/SVGApplications";
import UserPopup from "../Userpopup";
import ApplicationSelector from "./ApplicationSelector";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { useGetAppAgDetails } from "@/lib/query/appAgDetails.query";
import { cn, getCdnImage } from "@/lib/utils/utility";
import TorusAvatar from "@/components/avatar";
import { RiBankFill } from "react-icons/ri";
import { useProductSelectorStore } from "@/lib/store/product";
import { useGetOprMatrixProducts } from "@/lib/query/product.query";
import ProductSelector from "./ProductSelector";
import { useTenant } from "@/app/[tenant]/TenantProvider";
import { useGetTenantDetails } from "@/lib/query/tenantDetails.query";

const ManagerTopNav = () => {
  const tenant = useTenant();
  const [open, setOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const { data: tenantDetails } = useGetTenantDetails();
  const { selectedCategory, selectedApp } = useAppSelectorStore();
  const { selectedProduct } = useProductSelectorStore();
  const ref = useRef<HTMLDivElement>(null);

  const token = getCookie("token") ?? "";

  const key = `CK:TGA:FNGK:SETUP:FNK:SF:CATK:TENANT:AFGK:${tenant.toUpperCase()}:AFK:PROFILE:AFVK:v1:tpc`;

  const { data: appAgData } = useGetAppAgDetails({
    token,
    key,
    enabled: token && tenant ? true : false,
  });

  const ag_code = selectedCategory ?? "";
  const app_code = selectedApp?.code ?? "";
  const { data: productList, isLoading: productsLoading } =
    useGetOprMatrixProducts({
      token,
      ag_code,
      app_code,
      enabled: !!(ag_code && app_code), // only fetch once app is selected
    });

  const { setSelectedProduct } = useProductSelectorStore();
  useEffect(() => {
    setSelectedProduct(null);
    setProductOpen(false);
  }, [ag_code, app_code]);

  return (
    <div
      ref={ref}
      className="w-full h-16 flex items-center justify-between px-4 bg-torus-bg border-b border-torus-border-line"
    >
      {/* <div className="flex items-center gap-2">
        <TorusLogo_icon width="3vw" height="5.5vh" />
        <div className="flex flex-col">
          <span className="font-semibold text-torus-text text-[1vw]">
            TORUS
          </span>
          <span className="font-light text-torus-text text-[1vw]">
            APP MANAGER
          </span>
        </div>
      </div> */}

      <div className="flex items-center gap-2">
        <TorusLogo_icon width="2vw" height="2vw" />
        <div className="flex flex-col justify-center h-[2vw] gap-1">
          <span className="font-semibold text-torus-text text-[0.65vw] leading-none">
            TORUS
          </span>
          <span className="font-light text-torus-text text-[0.65vw] leading-none">
            APP MANAGER
          </span>
        </div>
      </div>

      {/* Center — Search Bar */}
      <>
        <div className="flex items-center gap-0.5 relative shrink-0">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={cn(
              "flex items-center gap-1 px-1.5 py-1 rounded-lg",
              "hover:bg-torus-bg hover:border-torus-accent-color",
              "transition-all duration-200 active:scale-95 outline-none",
              "group",
            )}
          >
            <div className="flex items-center gap-[0.5vw]">
              <div className="w-[1.8vw] h-[1.8vw] rounded-md bg-torus-accent-color flex items-center justify-center flex-shrink-0">
                <span className="text-torus-accent-text-color text-[0.65vw] font-bold leading-none">
                  {selectedApp?.name?.charAt(0)?.toUpperCase() ?? "+"}
                </span>
              </div>

              <div className="flex flex-col items-start">
                {selectedApp ? (
                  <>
                    <span className="text-[0.62vw] text-torus-text-opacity-50 leading-none">
                      Application
                    </span>
                    <span className="text-[0.75vw] text-torus-text font-semibold">
                      {selectedApp.name}
                    </span>
                  </>
                ) : (
                  <span className="text-[0.75vw] text-torus-text-opacity-50 font-medium">
                    Select App
                  </span>
                )}
              </div>
            </div>
            <BiChevronDown
              size={14}
              className={cn(
                "text-torus-text-opacity-50 ml-1",
                "group-hover:text-torus-text",
              )}
            />
          </button>
          <div className="w-px h-5 bg-torus-border-line mx-1" />
          <button
            type="button"
            onClick={() => {
              if (!selectedApp) return;
              setProductOpen((prev) => !prev);
            }}
            className={cn(
              "flex items-center gap-1.5 px-2 py-1.5 rounded-lg",
              "hover:bg-torus-bg-secondary transition-all duration-200",
              "active:scale-95 outline-none group",
              !selectedApp && "opacity-40 cursor-not-allowed",
            )}
          >
            <div className="w-[1.8vw] h-[1.8vw] rounded-md bg-torus-accent-color flex items-center justify-center shrink-0">
              <span className="text-torus-accent-text-color text-[1vw] font-bold leading-none">
                {selectedProduct?.psName?.charAt(0)?.toUpperCase() ?? "+"}
              </span>
            </div>
            <div className="flex flex-col items-start leading-tight">
              {selectedProduct ? (
                <>
                  <span className="text-[0.62vw] text-torus-text-opacity-50">
                    Product
                  </span>
                  <span className="text-[0.75vw] text-torus-text font-semibold">
                    {selectedProduct.psName}
                  </span>
                </>
              ) : (
                <span className="text-[0.75vw] text-torus-text-opacity-50 font-medium">
                  Select Product
                </span>
              )}
            </div>
            <BiChevronDown
              size={14}
              className="text-torus-text-opacity-50 ml-0.5 group-hover:text-torus-text transition-colors"
            />
          </button>
        </div>

        {open && (
          <ApplicationSelector
            setOpen={setOpen}
            agData={appAgData?.data?.AG ?? []}
          />
        )}

        {productOpen && (
          <ProductSelector
            setOpen={setProductOpen}
            products={productList ?? []}
            isLoading={productsLoading}
          />
        )}
      </>

      <div className="flex items-center gap-2 shrink-0">
        <TorusAvatar
          src={getCdnImage(tenantDetails?.Logo)}
          radius="lg"
          className="size-8"
          size="sm"
          fallbackIcon={RiBankFill}
        />
        <span className="text-[0.85vw] font-medium text-torus-text whitespace-nowrap">
          {tenantDetails?.Name || "Default Bank"}
        </span>
        <UserPopup />
      </div>
    </div>
  );
};

export default ManagerTopNav;
