import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { getSiteConfig } from "@/lib/getSiteConfig";
import "./globals.css";

export const metadata: Metadata = {
  title: "Timon",
  description: "Business website platform",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const siteConfig = await getSiteConfig();

  const cssVars: Record<string, string> = {};
  if (siteConfig?.colors) {
    if (siteConfig.colors.primary)
      cssVars["--color-primary"] = siteConfig.colors.primary;
    if (siteConfig.colors.secondary)
      cssVars["--color-secondary"] = siteConfig.colors.secondary;
    if (siteConfig.colors.accent)
      cssVars["--color-accent"] = siteConfig.colors.accent;
    if (siteConfig.colors.background)
      cssVars["--background"] = siteConfig.colors.background;
    if (siteConfig.colors.text)
      cssVars["--foreground"] = siteConfig.colors.text;
  }

  return (
    <html lang={locale} style={cssVars}>
      <body>{children}</body>
    </html>
  );
}
