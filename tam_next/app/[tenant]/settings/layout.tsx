import type { Metadata } from "next";
import Settings from "./_components/Settings";

export const metadata: Metadata = {
  title: "Torus App Manager",
  description: "Torus App Manager",
  icons: "/app_logo.svg",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <Settings>{children}</Settings>;
}
