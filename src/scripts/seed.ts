import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/timon";

async function seed() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGODB_URI);

  const AdminSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["owner", "editor"], default: "owner" },
    createdAt: { type: Date, default: Date.now },
    lastLogin: { type: Date },
  });

  const Admin =
    mongoose.models.Admin || mongoose.model("Admin", AdminSchema);

  const passwordHash = await bcrypt.hash("admin123", 12);

  await Admin.updateOne(
    { email: "admin@timon.com" },
    {
      $set: {
        name: "Admin",
        email: "admin@timon.com",
        passwordHash,
        role: "owner",
      },
      $setOnInsert: {
        createdAt: new Date(),
      },
    },
    { upsert: true }
  );

  console.log("Default admin created: admin@timon.com / admin123");

  // Seed default siteConfig
  const BilingualField = {
    en: { type: String, default: "" },
    es: { type: String, default: "" },
  };

  const SiteConfigSchema = new mongoose.Schema(
    {
      businessName: BilingualField,
      tagline: BilingualField,
      logo: String,
      favicon: String,
      colors: {
        primary: String,
        secondary: String,
        accent: String,
        background: String,
        text: String,
      },
      fonts: { heading: String, body: String },
      contact: {
        email: String,
        phone: String,
        address: BilingualField,
        mapUrl: String,
      },
      socialLinks: {
        facebook: String,
        instagram: String,
        linkedin: String,
        twitter: String,
        youtube: String,
      },
      seo: {
        title: BilingualField,
        description: BilingualField,
        ogImage: String,
      },
      navigation: [
        {
          label: BilingualField,
          href: String,
          order: Number,
        },
      ],
    },
    { strict: false }
  );

  const SiteConfig =
    mongoose.models.SiteConfig ||
    mongoose.model("SiteConfig", SiteConfigSchema);

  await SiteConfig.updateOne(
    {},
    {
      $setOnInsert: {
        businessName: { en: "My Business", es: "Mi Negocio" },
        tagline: {
          en: "Welcome to our business",
          es: "Bienvenido a nuestro negocio",
        },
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
        contact: {
          email: "info@mybusiness.com",
          phone: "",
          address: { en: "", es: "" },
          mapUrl: "",
        },
        socialLinks: {
          facebook: "",
          instagram: "",
          linkedin: "",
          twitter: "",
          youtube: "",
        },
        seo: {
          title: { en: "My Business", es: "Mi Negocio" },
          description: {
            en: "Welcome to our business website",
            es: "Bienvenido al sitio web de nuestro negocio",
          },
          ogImage: "",
        },
        navigation: [
          { label: { en: "Home", es: "Inicio" }, href: "/", order: 0 },
          {
            label: { en: "Catalog", es: "Catálogo" },
            href: "/catalog",
            order: 1,
          },
          {
            label: { en: "Careers", es: "Empleos" },
            href: "/careers",
            order: 2,
          },
          {
            label: { en: "Contact", es: "Contacto" },
            href: "/contact",
            order: 3,
          },
        ],
      },
    },
    { upsert: true }
  );

  console.log("Default siteConfig created.");
  await mongoose.disconnect();
  console.log("Done.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
