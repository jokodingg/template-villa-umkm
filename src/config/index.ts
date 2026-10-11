import { siteConfigSchema } from "./schema";
import { siteConfig } from "./site.config";

/** Parsed once at import, so an invalid config fails the build instead of rendering. */
export const config = siteConfigSchema.parse(siteConfig);
