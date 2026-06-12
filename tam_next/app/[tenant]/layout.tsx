import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import ThemeProvider from "@/lib/utils/themeProvider";
import { ToastContainer } from "react-toastify";
import "./globals.css";
import { TenantProvider } from "./TenantProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Torus App Manager",
  description: "Torus App Manager",
  icons: "/app_logo.svg",
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ tenant: string }>
}>) {
  const { tenant } = await params;
  return (
    <html lang="en" suppressHydrationWarning >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <TenantProvider tenant={tenant}>
          <ThemeProvider>
            <ToastContainer
              newestOnTop
              icon={false}
              pauseOnHover={false}
              hideProgressBar={true}
              className={`z-999 flex min-h-11 min-w-[0%] max-w-[85%] flex-col items-center justify-end`}
            />
            {children}
          </ThemeProvider>
        </TenantProvider>
      </body>
    </html>
  );
}
