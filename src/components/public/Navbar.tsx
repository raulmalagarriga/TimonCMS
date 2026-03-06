import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import LanguageSwitcher from "./LanguageSwitcher";
import MobileNav from "./MobileNav";
import type { ISiteConfig } from "@/models/SiteConfig";

const fallbackNav = [
  { label: { en: "Home", es: "Inicio" }, href: "/", order: 0 },
  { label: { en: "Catalog", es: "Catálogo" }, href: "/catalog", order: 1 },
  { label: { en: "Careers", es: "Empleos" }, href: "/careers", order: 2 },
  { label: { en: "Contact", es: "Contacto" }, href: "/contact", order: 3 },
];

export default async function Navbar({
  siteConfig,
}: {
  siteConfig: ISiteConfig | null;
}) {
  const locale = (await getLocale()) as "en" | "es";

  const navigation =
    siteConfig?.navigation?.length
      ? [...siteConfig.navigation].sort((a, b) => a.order - b.order)
      : fallbackNav;

  const displayName = siteConfig?.businessName?.[locale] || "Timon";

  return (
    <header className="border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-brand-primary">
          {siteConfig?.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={siteConfig.logo} alt={displayName} className="h-8" />
          ) : (
            displayName
          )}
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm hover:text-brand-primary"
            >
              {item.label[locale]}
            </Link>
          ))}
          <LanguageSwitcher />
        </div>

        <MobileNav navigation={navigation} businessName={displayName} />
      </nav>
    </header>
  );
}
