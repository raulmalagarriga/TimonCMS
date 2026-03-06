"use client";

import { useState, useEffect } from "react";
import BilingualInput from "@/components/admin/BilingualInput";

interface BilingualField {
  en: string;
  es: string;
}

interface NavItem {
  label: BilingualField;
  href: string;
  order: number;
}

interface SiteConfigForm {
  businessName: BilingualField;
  tagline: BilingualField;
  logo: string;
  favicon: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  contact: {
    email: string;
    phone: string;
    address: BilingualField;
    mapUrl: string;
  };
  socialLinks: {
    facebook: string;
    instagram: string;
    linkedin: string;
    twitter: string;
    youtube: string;
  };
  seo: {
    title: BilingualField;
    description: BilingualField;
    ogImage: string;
  };
  navigation: NavItem[];
}

const defaultForm: SiteConfigForm = {
  businessName: { en: "", es: "" },
  tagline: { en: "", es: "" },
  logo: "",
  favicon: "",
  colors: {
    primary: "#2563eb",
    secondary: "#1e293b",
    accent: "#f59e0b",
    background: "#ffffff",
    text: "#171717",
  },
  fonts: { heading: "", body: "" },
  contact: { email: "", phone: "", address: { en: "", es: "" }, mapUrl: "" },
  socialLinks: {
    facebook: "",
    instagram: "",
    linkedin: "",
    twitter: "",
    youtube: "",
  },
  seo: {
    title: { en: "", es: "" },
    description: { en: "", es: "" },
    ogImage: "",
  },
  navigation: [],
};

function CollapsibleSection({
  title,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-gray-200">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between p-4 text-left hover:bg-gray-50"
      >
        <span className="font-medium text-gray-900">{title}</span>
        <svg
          className={`h-5 w-5 text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {isOpen && (
        <div className="border-t border-gray-200 p-4 space-y-4">
          {children}
        </div>
      )}
    </div>
  );
}

function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-10 cursor-pointer rounded border border-gray-300"
      />
      <div className="flex-1">
        <label className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </label>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm font-mono focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [form, setForm] = useState<SiteConfigForm>(defaultForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    general: true,
    colors: false,
    fonts: false,
    contact: false,
    social: false,
    seo: false,
    navigation: false,
  });

  useEffect(() => {
    fetch("/api/site-config")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setForm(mergeForm(defaultForm, data));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  function mergeForm(
    defaults: SiteConfigForm,
    data: Partial<SiteConfigForm>
  ): SiteConfigForm {
    return {
      businessName: { ...defaults.businessName, ...data.businessName },
      tagline: { ...defaults.tagline, ...data.tagline },
      logo: data.logo ?? defaults.logo,
      favicon: data.favicon ?? defaults.favicon,
      colors: { ...defaults.colors, ...data.colors },
      fonts: { ...defaults.fonts, ...data.fonts },
      contact: {
        ...defaults.contact,
        ...data.contact,
        address: {
          ...defaults.contact.address,
          ...data.contact?.address,
        },
      },
      socialLinks: { ...defaults.socialLinks, ...data.socialLinks },
      seo: {
        ...defaults.seo,
        ...data.seo,
        title: { ...defaults.seo.title, ...data.seo?.title },
        description: {
          ...defaults.seo.description,
          ...data.seo?.description,
        },
      },
      navigation: data.navigation ?? defaults.navigation,
    };
  }

  function toggleSection(key: string) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/site-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to save");
      setMessage({ type: "success", text: "Settings saved successfully!" });
    } catch {
      setMessage({
        type: "error",
        text: "Failed to save settings. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  function addNavItem() {
    setForm((prev) => ({
      ...prev,
      navigation: [
        ...prev.navigation,
        {
          label: { en: "", es: "" },
          href: "",
          order: prev.navigation.length,
        },
      ],
    }));
  }

  function removeNavItem(index: number) {
    setForm((prev) => ({
      ...prev,
      navigation: prev.navigation.filter((_, i) => i !== index),
    }));
  }

  function updateNavItem(index: number, field: string, value: unknown) {
    setForm((prev) => ({
      ...prev,
      navigation: prev.navigation.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-gray-500">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Site Settings</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {message && (
        <div
          className={`mb-4 rounded p-3 text-sm ${
            message.type === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="space-y-3">
        {/* General */}
        <CollapsibleSection
          title="General"
          isOpen={openSections.general}
          onToggle={() => toggleSection("general")}
        >
          <BilingualInput
            label="Business Name"
            value={form.businessName}
            onChange={(v) => setForm((f) => ({ ...f, businessName: v }))}
          />
          <BilingualInput
            label="Tagline"
            value={form.tagline}
            onChange={(v) => setForm((f) => ({ ...f, tagline: v }))}
          />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Logo URL
            </label>
            <input
              type="url"
              value={form.logo}
              onChange={(e) => setForm((f) => ({ ...f, logo: e.target.value }))}
              placeholder="https://example.com/logo.png"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Favicon URL
            </label>
            <input
              type="url"
              value={form.favicon}
              onChange={(e) =>
                setForm((f) => ({ ...f, favicon: e.target.value }))
              }
              placeholder="https://example.com/favicon.ico"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </CollapsibleSection>

        {/* Colors */}
        <CollapsibleSection
          title="Colors"
          isOpen={openSections.colors}
          onToggle={() => toggleSection("colors")}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ColorInput
              label="Primary"
              value={form.colors.primary}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  colors: { ...f.colors, primary: v },
                }))
              }
            />
            <ColorInput
              label="Secondary"
              value={form.colors.secondary}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  colors: { ...f.colors, secondary: v },
                }))
              }
            />
            <ColorInput
              label="Accent"
              value={form.colors.accent}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  colors: { ...f.colors, accent: v },
                }))
              }
            />
            <ColorInput
              label="Background"
              value={form.colors.background}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  colors: { ...f.colors, background: v },
                }))
              }
            />
            <ColorInput
              label="Text"
              value={form.colors.text}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  colors: { ...f.colors, text: v },
                }))
              }
            />
          </div>
        </CollapsibleSection>

        {/* Fonts */}
        <CollapsibleSection
          title="Fonts"
          isOpen={openSections.fonts}
          onToggle={() => toggleSection("fonts")}
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Heading Font
            </label>
            <input
              type="text"
              value={form.fonts.heading}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  fonts: { ...f.fonts, heading: e.target.value },
                }))
              }
              placeholder="Inter, sans-serif"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Body Font
            </label>
            <input
              type="text"
              value={form.fonts.body}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  fonts: { ...f.fonts, body: e.target.value },
                }))
              }
              placeholder="Inter, sans-serif"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </CollapsibleSection>

        {/* Contact */}
        <CollapsibleSection
          title="Contact Information"
          isOpen={openSections.contact}
          onToggle={() => toggleSection("contact")}
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              value={form.contact.email}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  contact: { ...f.contact, email: e.target.value },
                }))
              }
              placeholder="info@example.com"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Phone
            </label>
            <input
              type="tel"
              value={form.contact.phone}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  contact: { ...f.contact, phone: e.target.value },
                }))
              }
              placeholder="+1 234 567 890"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <BilingualInput
            label="Address"
            value={form.contact.address}
            onChange={(v) =>
              setForm((f) => ({
                ...f,
                contact: { ...f.contact, address: v },
              }))
            }
          />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Map URL
            </label>
            <input
              type="url"
              value={form.contact.mapUrl}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  contact: { ...f.contact, mapUrl: e.target.value },
                }))
              }
              placeholder="https://maps.google.com/..."
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </CollapsibleSection>

        {/* Social Links */}
        <CollapsibleSection
          title="Social Links"
          isOpen={openSections.social}
          onToggle={() => toggleSection("social")}
        >
          {(
            ["facebook", "instagram", "linkedin", "twitter", "youtube"] as const
          ).map((platform) => (
            <div key={platform}>
              <label className="mb-1 block text-sm font-medium capitalize text-gray-700">
                {platform}
              </label>
              <input
                type="url"
                value={form.socialLinks[platform]}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    socialLinks: {
                      ...f.socialLinks,
                      [platform]: e.target.value,
                    },
                  }))
                }
                placeholder={`https://${platform}.com/...`}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          ))}
        </CollapsibleSection>

        {/* SEO */}
        <CollapsibleSection
          title="SEO"
          isOpen={openSections.seo}
          onToggle={() => toggleSection("seo")}
        >
          <BilingualInput
            label="Page Title"
            value={form.seo.title}
            onChange={(v) =>
              setForm((f) => ({ ...f, seo: { ...f.seo, title: v } }))
            }
          />
          <BilingualInput
            label="Meta Description"
            value={form.seo.description}
            onChange={(v) =>
              setForm((f) => ({
                ...f,
                seo: { ...f.seo, description: v },
              }))
            }
            multiline
          />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              OG Image URL
            </label>
            <input
              type="url"
              value={form.seo.ogImage}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  seo: { ...f.seo, ogImage: e.target.value },
                }))
              }
              placeholder="https://example.com/og-image.jpg"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </CollapsibleSection>

        {/* Navigation */}
        <CollapsibleSection
          title="Navigation"
          isOpen={openSections.navigation}
          onToggle={() => toggleSection("navigation")}
        >
          <div className="space-y-4">
            {form.navigation.map((item, index) => (
              <div
                key={index}
                className="rounded border border-gray-200 bg-gray-50 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">
                    Item {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeNavItem(index)}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
                <div className="space-y-3">
                  <BilingualInput
                    label="Label"
                    value={item.label}
                    onChange={(v) => updateNavItem(index, "label", v)}
                  />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700">
                        URL (href)
                      </label>
                      <input
                        type="text"
                        value={item.href}
                        onChange={(e) =>
                          updateNavItem(index, "href", e.target.value)
                        }
                        placeholder="/about"
                        className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700">
                        Order
                      </label>
                      <input
                        type="number"
                        value={item.order}
                        onChange={(e) =>
                          updateNavItem(
                            index,
                            "order",
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addNavItem}
            className="mt-3 rounded border border-dashed border-gray-300 px-4 py-2 text-sm text-gray-600 hover:border-gray-400 hover:text-gray-700"
          >
            + Add Navigation Item
          </button>
        </CollapsibleSection>
      </div>

      {/* Bottom save button */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
