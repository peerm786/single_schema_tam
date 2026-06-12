"use clinet";
import { getCookie } from "./cookiemgmt";
import dayLight from "@/lib/theme/daylight.json";
import midnight from "@/lib/theme/midnight.json";
import sunrise from "@/lib/theme/sunrise.json";
import eclipse from "@/lib/theme/eclipse.json";
import { twMerge } from "tailwind-merge";
import clsx from "clsx";
import { RolePermissions } from "../types/settings.type";
import _ from "lodash";

export const getTheme = (theme: string) => {
  const light = dayLight;
  const dark = midnight;
  const sunriseTheme = sunrise;
  const eclipseTheme = eclipse;
  switch (theme) {
    case "midnight":
      return dark;
    case "sunrise":
      return sunriseTheme;
    case "eclipse":
      return eclipseTheme;
    default:
      return light;
  }
};

export function setStoredThemeVariables(theme?: string) {
  const requiredThemeName = theme ? theme : getCookie("cfg_tm");
  const themeObj = getTheme(requiredThemeName);

  const {
    bg,
    bgCard,
    border,
    borderLine,
    text,
    clipPathText,
    opacity,
    profileColor,
    name,
    ["textOpacity/15"]: textOpacity15,
    ["textOpacity/35"]: textOpacity35,
    ["textOpacity/50"]: textOpacity50,
  } = themeObj;

  document.documentElement.style.setProperty("--torus-bg", bg);
  document.documentElement.style.setProperty("--torus-bg-card", bgCard);
  document.documentElement.style.setProperty("--torus-text", text);
  document.documentElement.style.setProperty("--torus-border", border);
  document.documentElement.style.setProperty("--torus-border-line", borderLine);
  document.documentElement.style.setProperty(
    "--torus-clip-path-text",
    clipPathText,
  );
  document.documentElement.style.setProperty(
    "--torus-text-opacity-15",
    textOpacity15,
  );
  document.documentElement.style.setProperty(
    "--torus-text-opacity-35",
    textOpacity35,
  );
  document.documentElement.style.setProperty(
    "--torus-text-opacity-50",
    textOpacity50,
  );
  document.documentElement.style.setProperty("--torus-opacity", opacity);
  document.documentElement.style.setProperty(
    "--torus-profile-color",
    profileColor,
  );
}

export function getTextColorForBackground(hex: string) {
  if (hex.startsWith("#")) {
    hex = hex.slice(1);
  }

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  } else if (hex.length === 5) {
    hex = hex + "0";
  } else if (hex.length === 7) {
    hex = hex.slice(0, 6);
  }

  const r = parseInt(hex.substr(0, 2), 16) / 255;
  const g = parseInt(hex.substr(2, 2), 16) / 255;
  const b = parseInt(hex.substr(4, 2), 16) / 255;

  const gammaCorrect = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const R = gammaCorrect(r);
  const G = gammaCorrect(g);
  const B = gammaCorrect(b);

  const luminance = 0.2126 * R + 0.7152 * G + 0.0722 * B;
  return luminance > 0.25 ? "#000" : "#fff";
}

export const capitalize = (val: string) => {
  return val.charAt(0).toUpperCase() + val.slice(1);
};

export interface CatchErrorResponse {
  data: {
    error: boolean;
    errorDetails:
      | string
      | {
          message: string;
        };
    errorDetail: any;
    message: string;
  };
  status: number | string;
}

export function cn(...inputs: Parameters<typeof clsx>) {
  return twMerge(clsx(inputs));
}

export const acceptedImageFileTypes = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/bmp",
  "image/webp",
  "image/tiff",
  "image/x-icon",
  "image/heif",
  "image/heic",
  "image/avif",
  "image/jfif",
];

export function getRecentKeyStructure(
  val: string,
): Partial<
  Record<
    "CK" | "FNGK" | "FNK" | "CATK" | "AFGK" | "AFK" | "AFVK" | "AFSK",
    string
  >
> {
  const keys = ["CK", "FNGK", "FNK", "CATK", "AFGK", "AFK", "AFVK", "AFSK"];
  const result: Record<string, string> = {};

  keys.forEach((key) => {
    const regex = new RegExp(`${key}:([^:]+)`); // Extract value until the next colon (`:`)
    const match = val.match(regex);
    if (match) {
      result[key] = match[1]; // Capture the correct value
    }
  });

  // Ensure "AFSK" always gets the last segment
  result["AFSK"] = val.split(":").pop() || "";

  return result;
}

export const getAFNameandVersion = (val: string) => {
  const { AFK, AFVK } = getRecentKeyStructure(val);
  if (AFK && AFVK) {
    return `${AFK} ${AFVK}`;
  } else {
    return "";
  }
};

// export const getCdnImage = (imageUrl: string) => {
//   const cdnBase = process.env.NEXT_PUBLIC_FILE_CDN_URL || "";
//   if (!imageUrl) return "";

//   const cleanBase = cdnBase.replace(/\/$/, ""); // remove trailing slash

//   try {
//     // If full URL → extract the path
//     const urlObj = new URL(imageUrl);
//     return `${cleanBase}${urlObj.pathname}`;
//   } catch (err) {
//     // If already relative path → attach to CDN
//     return `${cleanBase}/${imageUrl.replace(/^\//, "")}`;
//   }
// };

export const getCdnImage = (imageUrl: string) => {
  const cdnBase = process.env.NEXT_PUBLIC_FILE_CDN_URL || "";
  if (!imageUrl) return "";

  const cleanBase = cdnBase.replace(/\/$/, ""); // remove trailing slash

  try {
    // If full URL → extract the path
    const urlObj = new URL(imageUrl);
    return `${cleanBase}${urlObj.pathname}`;
  } catch (err) {
    // If already relative path → attach to CDN
    return `${cleanBase}/${imageUrl.replace(/^\//, "")}`;
  }
};

export function hexWithOpacity(hex: string, opacity: number) {
  // Ensure opacity is between 0 and 1
  opacity = Math.round(opacity * 255);

  // Remove the hash if present
  hex = hex.replace("#", "");

  // Ensure the hex code is valid
  if (hex.length !== 6) {
    throw new Error("Invalid hex color");
  }

  // Convert the opacity to a 2-character hex string
  let alpha = opacity.toString(16).padStart(2, "0").toUpperCase();

  // Return the original hex color with appended alpha value
  return `#${hex}${alpha}`;
}

export const toPascalCase = (str: string) => {
  // 1. Split the string by common separators (spaces, hyphens, underscores, etc.)
  // and handle existing camelCase/PascalCase word boundaries.
  return str
    .replace(/([a-z])([A-Z])/g, "$1 $2") // Add space between camelCase words
    .replace(/[-_\s.]+/g, " ") // Replace separators with a single space
    .trim() // Trim leading/trailing spaces
    .split(" ") // Split into an array of words
    .map(
      (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(), // Capitalize first letter and lowercase the rest
    )
    .join(" "); // Join the words without spaces
};

export function findPath(obj: any, searchValue: any, path = "") {
  if (typeof obj === "object") {
    for (const key in obj) {
      if (JSON.stringify(obj[key]) === JSON.stringify(searchValue)) {
        return path + key;
      } else if (Array.isArray(obj[key])) {
        for (let i = 0; i < obj[key].length; i++) {
          const result: any = findPath(
            obj[key][i],
            searchValue,
            path + key + "." + i + ".",
          );
          if (result) {
            return result;
          }
        }
      } else if (typeof obj[key] === "object") {
        const result: any = findPath(obj[key], searchValue, path + key + ".");
        if (result) {
          return result;
        }
      }
    }
  }
  return null;
}

export const handleDelete = (
  data: any,
  selectedRows: any,
  setSelectedRows: any,
  onUpdate: any,
  saveFunction: (isDeletion: boolean, data?: any[]) => void,
  primaryColumn: string,
) => {
  const updatedData = new Set(data);
  if (selectedRows.has("all")) {
    updatedData.clear();
  } else {
    selectedRows.forEach((row: any) => {
      updatedData.forEach((item: any) => {
        if (item[primaryColumn] === row) {
          updatedData.delete(item);
        }
      });
    });
  }
  setSelectedRows(new Set([]));
  onUpdate(Array.from(updatedData));
  saveFunction(true, Array.from(updatedData));
};

export const defaultRolePermissions: RolePermissions[] = [
  {
    title: "RELEASE MANAGEMENT",
    code: "RM",
    permissions: { edit: false, view: false },
  },
  {
    title: "OPR MATRIX",
    code: "OPR",
    permissions: { edit: false, view: false },
  },
  {
    title: "SYSTEM SETUP",
    code: "SS",
    permissions: { edit: false, view: false },
  },
  {
    title: "PROCESS FLOW SETUP",
    code: "PFS",
    permissions: { edit: false, view: false },
  },
  {
    title: "RULE SETUP",
    code: "RS",
    permissions: { edit: false, view: false },
  },
  {
    title: "USER MANAGEMENT",
    code: "UM",
    permissions: { edit: false, view: false },
  },
  { title: "SCHEDULER", code: "SR", permissions: { edit: false, view: false } },
  {
    title: "COMMUNICATION",
    code: "COM",
    permissions: { edit: false, view: false },
  },
  {
    title: "CHANGE APPROVAL",
    code: "CA",
    permissions: { edit: false, view: false },
  },
  { title: "LOGS", code: "LOG", permissions: { edit: false, view: false } },
];

const fabricCodeMap: Record<string, string[]> = {
  DF: ["DF-DFD"],
  UF: ["UF-UFM", "UF-UFW"],
  PF: ["PF-PFD", "PF-CAFD", "PF-PAFD"],
  API: ["API-MSD", "API-ERD", "API-APIPD", "API-APICD"],
  AIF: ["AIF-AIFD"],
  CDF: ["CDF-DPD", "CDF-IFD"],
};

export const expandFabricCodes = (selectedFabrics: string[]) => {
  return selectedFabrics.flatMap((fabric) => fabricCodeMap[fabric] ?? []);
};

export const handleSelectGroupandMembers = (
  path: string,
  isParent: boolean,
  assetType: string,
  setSelectedItems: any,
  data: any,
) => {
  setSelectedItems((prev: any) => {
    const updatedItems = { ...prev };

    if (isParent) {
      const groupData = _.get(data, path);
      const isParentSelected = !!updatedItems[path];

      if (isParentSelected) {
        // If the parent is selected, remove the parent and all its children
        delete updatedItems[path];
        if (path.includes(assetType)) {
          delete updatedItems[path.replace(`.${assetType}`, "")];
        }
        Object.entries(groupData).forEach(([key, item]: any) => {
          if (typeof item === "object" && Array.isArray(item)) {
            delete updatedItems[`${path}.${key}`];
            item.forEach((_, index) => {
              delete updatedItems[`${path}.${key}.${index}`];
            });
          } else if (typeof item === "object") {
            delete updatedItems[`${path}.${key}`];
          }
        });
      } else {
        // If the parent is not selected, add the parent and all its children
        updatedItems[path] = true;
        Object.entries(groupData).forEach(([key, item]: any) => {
          if (typeof item === "object" && Array.isArray(item)) {
            updatedItems[`${path}.${key}`] = true;
            item.forEach((_, index) => {
              updatedItems[`${path}.${key}.${index}`] = true;
            });
          } else if (typeof item === "object") {
            updatedItems[`${path}.${key}`] = true;
          }
        });
      }
    } else {
      if (updatedItems[path]) {
        const segmentedPath = path.split(".");
        let parentPathArray: any[] = [];
        let currentPath = "";
        segmentedPath.forEach((segment, index) => {
          currentPath += (currentPath ? "." : "") + `${segment}`;
          parentPathArray.push(currentPath);
        });
        for (const parentPath of parentPathArray) {
          updatedItems[parentPath] = false; //As this parentPath array included path of selected item also
        }
      } else {
        updatedItems[path] = true;
      }
    }

    return updatedItems;
  });
};