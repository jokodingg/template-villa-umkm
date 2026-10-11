import path from "node:path";
import { siteConfigSchema } from "@/config/schema";
import { siteConfig } from "@/config/site.config";
import { findMissingImages } from "./find-missing-images";

const problems: string[] = [];

const parsed = siteConfigSchema.safeParse(siteConfig);
if (!parsed.success) {
  for (const issue of parsed.error.issues) {
    problems.push(`config.${issue.path.join(".") || "(root)"}: ${issue.message}`);
  }
}

for (const image of findMissingImages(siteConfig, path.resolve("public"))) {
  problems.push(`Gambar tidak ditemukan di public/: ${image}`);
}

if (problems.length > 0) {
  console.error(`Config bermasalah (${problems.length}):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}

console.log("Config OK");
