"use client";
//   SET COOKIE
export function setCookie(
  cname: string,
  cvalue: string,
  exdays: number = 10
) {
  const d = new Date();
  d.setTime(d.getTime() + exdays * 24 * 60 * 60 * 1000);

  const expires = "expires=" + d.toUTCString();

  document.cookie = `${
    cname
  }=${encodeURIComponent(cvalue)};${expires};path=/`;
}



//   GET COOKIE
export function getCookie(cname: string) {
  if (typeof window === "undefined") return "";

  const name = cname + "=";

  const cookies = document.cookie.split(";");

  for (let cookie of cookies) {
    cookie = cookie.trim();

    if (cookie.startsWith(name)) {
      return decodeURIComponent(cookie.substring(name.length));
    }
  }

  return "";
}



//   DELETE COOKIE
export function deleteCookie(cname: string) {
  document.cookie = `${
    cname
  }=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}



//   JWT DECODE
export const decodeToken = (token: string) => {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;

    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");

    const decoded = JSON.parse(window.atob(base64));

    return decoded;
  } catch (error) {
    console.error("Token decode failed", error);
    return null;
  }
};