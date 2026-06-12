"use client";
import { useProductSelectorStore } from "@/lib/store/product";
import { cn, getCdnImage } from "@/lib/utils/utility";
import { useMemo, useState } from "react";
import { IoSearch } from "react-icons/io5";
import { HiCheck } from "react-icons/hi";
import { BiX } from "react-icons/bi";
import { ImageOrFallback } from "@/components/imageFallBack";

interface Product {
  psCode: string;
  psName: string;
  psLogo: string;
  psCategory?: string;
}

interface ProductSelectorProps {
  setOpen: (open: boolean) => void;
  products: Product[];
  isLoading?: boolean;
}

const ProductSelector = ({ setOpen, products, isLoading }: ProductSelectorProps) => {
  const [search, setSearch] = useState("");
  const { setSelectedProduct, selectedProduct, clearProduct } = useProductSelectorStore();
  const [localProduct, setLocalProduct] = useState<Product | null>(selectedProduct);

  const categories = useMemo(() => {
    const map: Record<string, Product[]> = {};
    for (const p of products) {
      const key = p.psCategory ?? "All Products";
      if (!map[key]) map[key] = [];
      map[key].push(p);
    }
    return map;
  }, [products]);

  const catKeys = Object.keys(categories);
  const [activeCat, setActiveCat] = useState<string>(() => catKeys[0] ?? "All Products");

  const resolvedCat = catKeys.includes(activeCat) ? activeCat : catKeys[0] ?? "";

  const filtered = (categories[resolvedCat] ?? []).filter(
    (p) =>
      p.psName.toLowerCase().includes(search.toLowerCase()) ||
      p.psCode.toLowerCase().includes(search.toLowerCase()),
  );

  // const handleConfirm = () => {
  //   if (!localProduct) return;
  //   setSelectedProduct(localProduct);
  //   setOpen(false);
  // };

  const handleConfirm = () => {
  if (localProduct) {
    setSelectedProduct(localProduct);
    setLocalProduct(null)
  } else {
      setSelectedProduct(null);
      setLocalProduct(null)
  }
  setOpen(false);
};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div className="w-[52vw] h-[72vh] flex flex-col rounded-xl overflow-hidden bg-torus-bg border border-torus-border-line shadow-2xl">

        {/* HEADER */}
        <div className="px-[1.25vw] py-[0.95vw] border-b border-torus-border-line flex justify-between items-center shrink-0 bg-torus-bg">
          <div className="flex flex-col gap-0.5">
            <span className="text-[0.9vw] font-semibold text-torus-text">
              Product Selector
            </span>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="flex items-center justify-center size-7 rounded-full text-[0.85vw] text-torus-text-opacity-50 hover:border hover:border-torus-border-line transition-all duration-150"
          >
            ✕
          </button>
        </div>

        {/* BODY */}
        <div className="flex flex-1 overflow-hidden">


          {/* Search + List */}
          <div className="flex-1 p-[0.85vw] flex flex-col gap-3 overflow-hidden bg-torus-bg">

            {/* Search */}
            <div className="flex items-center gap-2 px-[0.65vw] py-[0.55vw] rounded-lg bg-torus-bg-card border border-torus-border-line transition-all duration-200 focus-within:border-torus-accent-color focus-within:ring-1 focus-within:ring-torus-accent-color">
              <IoSearch size={14} className="text-torus-text-opacity-50 shrink-0" />
              <input
                autoFocus
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent outline-none border-none text-[0.75vw] text-torus-text placeholder:text-torus-text-opacity-50"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-torus-text-opacity-50 hover:text-torus-text transition-colors duration-150"
                >
                  <BiX size={14} />
                </button>
              )}
            </div>

            {/* Product List */}
            <div className="flex-1 overflow-auto scrollbar-hide">
              {isLoading ? (
                <div className="flex flex-col gap-[0.5vw]">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-[3.2vw] rounded-[0.6vw] bg-torus-bg-secondary animate-pulse" />
                  ))}
                </div>
              ) : !resolvedCat ? (
                <div className="flex flex-col items-center justify-center h-full gap-[0.6vw] text-center">
                  <p className="text-[0.75vw] text-torus-text-opacity-50">
                    Select a category to get started
                  </p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-[0.6vw] text-center">
                  <p className="text-[0.75vw] text-torus-text-opacity-50">
                    No products found{search ? ` for "${search}"` : ""}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-[0.5vw]">
                  {filtered.map((product) => {
                    const isSelected = localProduct?.psCode === product.psCode;
                    return (
                      <div
                        key={product.psCode}
                        // onClick={() => setLocalProduct(product)}
                        onClick={() => setLocalProduct(prev => prev?.psCode === product.psCode ? null : product)}
                        className={cn(
                          "cursor-pointer rounded-[0.6vw] flex items-center gap-[0.65vw]",
                          "px-[0.7vw] py-[0.6vw] transition-all duration-200 ease-out border select-none",
                          isSelected
                            ? "border-torus-accent-color bg-torus-bg-card text-torus-accent-color shadow-sm"
                            : "border-torus-border-line bg-torus-bg-card text-torus-text hover:border-torus-accent-color hover:bg-torus-bg hover:translate-x-[0.08vw]",
                        )}
                      >
                        {/* Avatar */}
                        <div
                          className={cn(
                            "size-8 rounded-lg flex items-center justify-center shrink-0",
                            isSelected
                              ? "bg-torus-accent-color/10 border border-torus-accent-color"
                              : "bg-torus-bg border border-torus-border-line",
                          )}
                        >
                          <ImageOrFallback
                            src={product.psLogo}
                            isCDNURL
                            className="size-5 object-contain"
                            alt={product.psName}
                            htmlElement={
                              <span
                                className={cn(
                                  "text-[0.65vw] font-bold uppercase",
                                  isSelected
                                    ? "text-torus-accent-color"
                                    : "text-torus-text"
                                )}
                              >
                                {product.psName?.charAt(0)}
                              </span>
                            }
                          />
                        </div>

                        {/* Name + Code */}
                        <div className="flex justify-start items-center gap-[0.25vw] leading-tight flex-1 min-w-0">
                          <span className="text-torus-md font-semibold truncate">
                            {product.psName}
                          </span>
                        </div>

                        {isSelected && (
                          <HiCheck size={14} className="text-torus-accent-color shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-[1.25vw] py-[0.95vw] border-t border-torus-border-line shrink-0 flex justify-between items-center bg-torus-bg">
          <div className="flex items-center gap-2">
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOpen(false)}
              className="px-4 py-1.5 rounded-lg text-[0.75vw] font-medium bg-torus-bg border border-torus-border-line text-torus-text hover:bg-torus-bg-card transition-all duration-150 active:scale-95"
            >
              Cancel
            </button>
            <button
              // disabled={!localProduct}
              onClick={handleConfirm}
              className={cn(
                "px-4 py-1.5 rounded-lg text-[0.75vw] font-medium transition-all duration-150 active:scale-95 bg-torus-accent-color text-torus-accent-text-color hover:opacity-90",
            
              )}
            >
              Select
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProductSelector;