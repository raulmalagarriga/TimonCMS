import { Schema, model, models } from "mongoose";

export interface BilingualField {
  en: string;
  es: string;
}

export interface NavItem {
  label: BilingualField;
  href: string;
  order: number;
}

export interface ISiteConfig {
  _id: string;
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

const BilingualFieldSchema = {
  en: { type: String, default: "" },
  es: { type: String, default: "" },
};

const SiteConfigSchema = new Schema<ISiteConfig>({
  businessName: BilingualFieldSchema,
  tagline: BilingualFieldSchema,
  logo: { type: String, default: "" },
  favicon: { type: String, default: "" },
  colors: {
    primary: { type: String, default: "#2563eb" },
    secondary: { type: String, default: "#1e293b" },
    accent: { type: String, default: "#f59e0b" },
    background: { type: String, default: "#ffffff" },
    text: { type: String, default: "#171717" },
  },
  fonts: {
    heading: { type: String, default: "" },
    body: { type: String, default: "" },
  },
  contact: {
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: BilingualFieldSchema,
    mapUrl: { type: String, default: "" },
  },
  socialLinks: {
    facebook: { type: String, default: "" },
    instagram: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    twitter: { type: String, default: "" },
    youtube: { type: String, default: "" },
  },
  seo: {
    title: BilingualFieldSchema,
    description: BilingualFieldSchema,
    ogImage: { type: String, default: "" },
  },
  navigation: [
    {
      label: BilingualFieldSchema,
      href: { type: String, default: "" },
      order: { type: Number, default: 0 },
    },
  ],
});

const SiteConfig =
  models.SiteConfig || model<ISiteConfig>("SiteConfig", SiteConfigSchema);
export default SiteConfig;
