import { create } from "zustand";
import { getCookie, setCookie } from "../utils/cookiemgmt";
import { getTextColorForBackground, getTheme, setStoredThemeVariables } from "../utils/utility";
import { getByUserId } from "../api/getByUserId";
import { updateUser } from "../api/updateUser";
import { toast } from "react-toastify";
import { Toast } from "@/components/Toast";
import { useTenant } from "@/app/[tenant]/TenantProvider";

export type FontSize = 0.9 | 1 | 1.2;

interface State {
  accentColor: string;
  theme: Record<string, string>;
  userInfo: Record<string, string | Record<string, string>>;
  fontSize: FontSize;
  userId: string | null;
  UserDetail: any;
}

type Actions = {
  setAccentColor: (accentColor: string) => void;
  setTheme: (theme: string) => void;
  setFontSize: (fontSize: FontSize) => void;
  setUserInfo: (
    userInfo: Record<string, string | Record<string, string>>
  ) => void;
  setUserId: (id: string) => void;
  // setUserDetail
  setUserDetail: (data: any) => void;
  fetchUser: () => Promise<void>;
  updateUser: () => Promise<void>;
};

const getThemeFromLocalConfig = () => {
  let cfg_tm = getCookie("cfg_tm") ? getCookie("cfg_tm") : "daylight";
  return getTheme(cfg_tm);
};

const getAccentColorFromLocalConfig = () => {
  let cfg_clr = getCookie("cfg_clr") ? getCookie("cfg_clr") : "#0736C4";
  // document.documentElement.style.setProperty("--torus-accent-color", cfg_clr);
  return cfg_clr;
}

const getInitialFontSize = (): FontSize => {
  let initialFontSize: FontSize = 1;

  const validFontSizes: FontSize[] = [0.9, 1, 1.2];

  if (getCookie("cfg_fs")) {
    const fontSizeInCookie = parseFloat(getCookie("cfg_fs"));

    // Check if fontSizeInCookie is a valid FontSize
    if (validFontSizes.includes(fontSizeInCookie as FontSize)) {
      initialFontSize = fontSizeInCookie as FontSize;
    }
  }
  return initialFontSize;
};

export const useAppearanceStore = create<State & Actions>((set, get) => ({
  theme: getThemeFromLocalConfig(),
  setTheme: (themeName: string) => {
    setCookie("cfg_tm", themeName);
    setStoredThemeVariables(themeName);
    set({ theme: getTheme(themeName) });
  },
  accentColor: getAccentColorFromLocalConfig(),
  setAccentColor: (color: string) => {
    setCookie("cfg_clr", color);
    document.documentElement.style.setProperty(
      "--torus-accent-color",
      color
    );
    document.documentElement.style.setProperty(
      "--torus-accent-text-color",
      getTextColorForBackground(color)
    );
    set({ accentColor: color });

  },
  fontSize: getInitialFontSize(),
  setFontSize: (fontSize: FontSize) => {
    setCookie("cfg_fs", fontSize.toString());
    set({ fontSize });
  },

  userInfo: {},
  setUserInfo: (
    userInfo: Record<string, string | Record<string, string>>
  ) => set({ userInfo }),

  userId: null,
  UserDetail: {},

  setUserId: (id: string) => set({ userId: id }),

  setUserDetail: (data: any) => set({ UserDetail: data }),
  fetchUser: async () => {
    const tenant = useTenant()
    const res = await getByUserId(tenant);
    set({ UserDetail: res });
  },

  // updateUser: async () => {
  //   try {
  //     const { UserDetail } = get();

  //     if (!UserDetail?.user_id) {
  //       return;
  //     }

  //     const token = getCookie("token");

  //     // ✅ Extra fields remove
  //     const { user_id, created_at, updated_at, role, ...safePayload } = UserDetail;

  //     const res = await updateUser({
  //       payload: safePayload,
  //       token: token as string
  //     });

  //     toast.success(res?.message || "User updated successfully");

  //   } catch (error: any) {
  //     toast.error(error?.response?.data?.message || "Error updating user");
  //   }
  // },

   updateUser: async () => {
      try {
        const { UserDetail } = get();
        const tenant = useTenant()

        if (!UserDetail?.user_id) return;

        const token = getCookie("token");
        const { user_id, created_at, updated_at, role, ...safePayload } = UserDetail;

        const res = await updateUser({
          tenant,
          payload: safePayload,
          token: token as string
        });
        Toast("success", res?.message || "User updated successfully");

      } catch (error: any) {
        Toast("error", "Error updating user", error); 
      }
    }

}));



