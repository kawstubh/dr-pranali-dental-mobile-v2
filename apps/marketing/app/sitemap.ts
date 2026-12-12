import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.oralyn.co.in";
  return ["", "/patient.html", "/doctor.html", "/assistant.html", "/founders.html"].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date("2026-12-13"),
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.6,
  }));
}
