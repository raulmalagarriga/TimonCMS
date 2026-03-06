import { getTranslations } from "next-intl/server";

export default async function HomePage() {
  const t = await getTranslations("home");

  return (
    <div className="flex flex-col items-center justify-center py-24 px-4">
      <h1 className="text-4xl font-bold text-brand-primary mb-4">
        {t("welcome")}
      </h1>
      <p className="text-lg text-gray-600">{t("description")}</p>
    </div>
  );
}
