import { cache } from "react";
import dbConnect from "./db";
import SiteConfig from "@/models/SiteConfig";
import type { ISiteConfig } from "@/models/SiteConfig";

export const getSiteConfig = cache(async (): Promise<ISiteConfig | null> => {
  try {
    await dbConnect();
    const config = await SiteConfig.findOne().lean<ISiteConfig>();
    if (!config) return null;

    // Convert _id to string for serialization
    return { ...config, _id: String(config._id) };
  } catch {
    return null;
  }
});
