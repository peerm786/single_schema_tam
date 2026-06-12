import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AppSelectorState {
  selectedCategory: string | null;
  selectedApp: any | null;
  selectedAppCode: string | null;
  setSelectedCategory: (cat: string) => void;
  setSelectedApp: (app: any) => void;
  setSelectedAppCode: (code: string | null) => void;
  clearAppSelector: () => void;
}

export const useAppSelectorStore = create<AppSelectorState>()(
  persist(
    (set) => ({
      selectedCategory: null,
      selectedApp: null,
      selectedAppCode: null,


      setSelectedCategory: (cat) =>
        set({
          selectedCategory: cat,
          selectedApp: null,
          selectedAppCode: null,
        }),

      setSelectedApp: (app) =>
        set({
          selectedApp: app,
          selectedAppCode: app?.code ?? null,
        }),

      setSelectedAppCode: (code) => set({ selectedAppCode: code }),

      clearAppSelector: () =>
        set({
          selectedCategory: null,
          selectedApp: null,
          selectedAppCode: null,
        }),
    }),
    {
      name: "appSelector",
      storage: createJSONStorage(() => sessionStorage),
      skipHydration: true,
    },
  ),
);
