import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Timon",
  description: "Business website platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
