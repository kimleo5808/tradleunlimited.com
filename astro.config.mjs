import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://tradleunlimited.com",
  // 注：默认的 compressHTML 会吃掉行尾换行导致内联元素文字粘连（"like coffee"→"likecoffee"）
  compressHTML: false,
  integrations: [preact(), sitemap()],
  build: {
    inlineStylesheets: "auto",
  },
});
