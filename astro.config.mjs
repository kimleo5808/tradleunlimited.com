import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://tradleunlimited.com",
  integrations: [preact(), sitemap()],
  build: {
    inlineStylesheets: "auto",
  },
});
