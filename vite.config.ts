import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Opened straight from a folder (file://), browsers refuse module scripts and web fonts.
// So the static copy is one classic script, with the fonts inlined into the stylesheet.
const classicScript = (): Plugin => ({
  name: "classic-script",
  enforce: "post",
  transformIndexHtml(html) {
    return html.replace(/<script type="module" crossorigin/g, "<script defer").replace(/ crossorigin/g, "");
  },
});

// `npm run build:static` makes a copy that works from any folder or static host
// (GitHub Pages, a USB stick, double-clicking index.html): relative paths and #/ routes.
export default defineConfig(({ mode }) => {
  const isStatic = mode === "static";
  return {
    plugins: [react(), ...(isStatic ? [classicScript()] : [])],
    base: isStatic ? "./" : "/",
    build: isStatic
      ? {
          outDir: "dist-static",
          assetsInlineLimit: 128 * 1024,
          modulePreload: false,
          rollupOptions: { output: { format: "iife", inlineDynamicImports: true } },
        }
      : undefined,
  };
});
