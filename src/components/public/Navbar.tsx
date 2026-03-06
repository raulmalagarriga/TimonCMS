import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import LanguageSwitcher from "./LanguageSwitcher";

export default async function Navbar() {
  const t = await getTranslations("common");

  return (
    <header className="border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-brand-primary">
          Timon
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/" className="text-sm hover:text-brand-primary">
            {t("home")}
          </Link>
          <Link href="/catalog" className="text-sm hover:text-brand-primary">
            {t("catalog")}
          </Link>
          <Link href="/careers" className="text-sm hover:text-brand-primary">
            {t("careers")}
          </Link>
          <Link href="/contact" className="text-sm hover:text-brand-primary">
            {t("contact")}
          </Link>
          <LanguageSwitcher />
        </div>
      </nav>
    </header>
  );
}
