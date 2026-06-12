"use server";

import { cookies } from "next/headers";


//   GET COOKIE
export const getServerCookie = async (cookieName: string): Promise<string> => {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(cookieName);
  return cookie?.value ?? "";
};

//   SET COOKIE
export const setServerCookie = async (
  cookieName: string,
  cookieValue: string,
  options?: {
    expires?: Date;
    maxAge?: number;
    path?: string;
  },
) => {
  const cookieStore = await cookies();

  cookieStore.set({
    name: cookieName,
    value: cookieValue,
    path: options?.path ?? "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    ...(options?.expires && { expires: options.expires }),
    ...(options?.maxAge && { maxAge: options.maxAge }),
  });
};

//   DELETE COOKIE
export const deleteServerCookie = async (cookieName: string) => {
  const cookieStore = await cookies();

  cookieStore.set({
    name: cookieName,
    value: "",
    path: "/",
    expires: new Date(0),
  });
};

//   GET ALL COOKIES (OPTIONAL HELPER)
export const getAllServerCookies = async () => {
  const cookieStore = await cookies();
  return cookieStore.getAll();
};
