import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface Product {
  psCode: string;
  psName: string;
  psLogo: string;
}

interface ProductSelectorStore {
  selectedProduct: Product | null;
  selectedProductCode: string | null;

  setSelectedProduct: (product: Product | null) => void;
  clearProduct: () => void;
}

export const useProductSelectorStore = create<ProductSelectorStore>()(
  persist(
    (set) => ({
      selectedProduct: null,
      selectedProductCode: null,

      setSelectedProduct: (product) =>
        set({
          selectedProduct: product,
          selectedProductCode: product?.psCode ?? null,
        }),

      clearProduct: () =>
        set({
          selectedProduct: null,
          selectedProductCode: null,
        }),
    }),
    {
      name: "productSelector",
      storage: createJSONStorage(() => localStorage),
    }
  )
);