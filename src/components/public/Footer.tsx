import { getLocale, getTranslations } from "next-intl/server";
import type { ISiteConfig } from "@/models/SiteConfig";

const socialIcons: Record<string, { label: string; icon: string }> = {
  facebook: { label: "Facebook", icon: "M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" },
  instagram: { label: "Instagram", icon: "M16 4H8a4 4 0 00-4 4v8a4 4 0 004 4h8a4 4 0 004-4V8a4 4 0 00-4-4zm-4 11a3 3 0 110-6 3 3 0 010 6zm3.5-6.5a1 1 0 110-2 1 1 0 010 2z" },
  linkedin: { label: "LinkedIn", icon: "M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-4 0v7h-4v-7a6 6 0 016-6zM2 9h4v12H2zM4 2a2 2 0 110 4 2 2 0 010-4z" },
  twitter: { label: "X / Twitter", icon: "M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" },
  youtube: { label: "YouTube", icon: "M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2A29 29 0 001 12a29 29 0 00.46 5.58 2.78 2.78 0 001.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 001.94-2A29 29 0 0023 12a29 29 0 00-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" },
};

export default async function Footer({
  siteConfig,
}: {
  siteConfig: ISiteConfig | null;
}) {
  const locale = (await getLocale()) as "en" | "es";
  const t = await getTranslations("footer");

  const businessName = siteConfig?.businessName?.[locale] || "Timon";
  const contact = siteConfig?.contact;
  const socialLinks = siteConfig?.socialLinks;
  const activeSocials = socialLinks
    ? Object.entries(socialLinks).filter(([, url]) => url)
    : [];

  return (
    <footer className="border-t border-gray-200 bg-white py-8">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Business name */}
          <div>
            <h3 className="text-lg font-bold">{businessName}</h3>
            {siteConfig?.tagline?.[locale] && (
              <p className="mt-1 text-sm text-gray-500">
                {siteConfig.tagline[locale]}
              </p>
            )}
          </div>

          {/* Contact info */}
          {contact &&
            (contact.email ||
              contact.phone ||
              contact.address?.[locale]) && (
              <div>
                <h4 className="mb-2 font-semibold">{t("contact")}</h4>
                {contact.email && (
                  <p className="text-sm text-gray-600">{contact.email}</p>
                )}
                {contact.phone && (
                  <p className="text-sm text-gray-600">{contact.phone}</p>
                )}
                {contact.address?.[locale] && (
                  <p className="text-sm text-gray-600">
                    {contact.address[locale]}
                  </p>
                )}
              </div>
            )}

          {/* Social links */}
          {activeSocials.length > 0 && (
            <div>
              <h4 className="mb-2 font-semibold">{t("followUs")}</h4>
              <div className="flex gap-3">
                {activeSocials.map(([key, url]) => {
                  const social = socialIcons[key];
                  if (!social) return null;
                  return (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="text-gray-500 hover:text-brand-primary"
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d={social.icon}
                        />
                      </svg>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Copyright */}
        <div className="mt-8 border-t border-gray-100 pt-4 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} {businessName}. {t("rights")}.
        </div>
      </div>
    </footer>
  );
}
