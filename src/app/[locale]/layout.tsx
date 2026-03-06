import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { getSiteConfig } from "@/lib/getSiteConfig";
import Navbar from "@/components/public/Navbar";
import Footer from "@/components/public/Footer";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale as "en" | "es";
  const siteConfig = await getSiteConfig();

  const title =
    siteConfig?.seo?.title?.[lang] ||
    siteConfig?.businessName?.[lang] ||
    "Timon";
  const description = siteConfig?.seo?.description?.[lang] || "";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: siteConfig?.seo?.ogImage ? [siteConfig.seo.ogImage] : [],
    },
    alternates: {
      languages: {
        en: "/en",
        es: "/es",
      },
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();
  const siteConfig = await getSiteConfig();

  // Serialize for safe prop passing (handles ObjectId, Date, etc.)
  const serializedConfig = siteConfig
    ? JSON.parse(JSON.stringify(siteConfig))
    : null;

  return (
    <NextIntlClientProvider messages={messages}>
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Navbar siteConfig={serializedConfig} />
        <main className="flex-1">{children}</main>
        <Footer siteConfig={serializedConfig} />
      </div>
    </NextIntlClientProvider>
  );
}
