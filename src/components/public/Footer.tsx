import { getTranslations } from "next-intl/server";

export default async function Footer() {
  const t = await getTranslations("footer");

  return (
    <footer className="border-t border-gray-200 bg-white py-6">
      <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} Timon. {t("rights")}.
      </div>
    </footer>
  );
}
