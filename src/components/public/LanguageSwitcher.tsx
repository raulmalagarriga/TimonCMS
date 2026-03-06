"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  function switchLocale() {
    const nextLocale = locale === "es" ? "en" : "es";
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <button
      onClick={switchLocale}
      className="rounded border border-gray-300 px-2 py-1 text-xs font-medium uppercase hover:bg-gray-100"
    >
      {locale === "es" ? "EN" : "ES"}
    </button>
  );
}
