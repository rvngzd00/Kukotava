import { cpSync } from "node:fs";
import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const API_TARGET = process.env.VITE_API_PROXY_TARGET || "http://127.0.0.1:3001";
const proxy = { "/api": { target: API_TARGET, changeOrigin: true } };

// Include only display media in the static proposal. The CMS keeps its full asset set.
function demoSite() {
  const publicDir = path.resolve("public");
  return {
    name: "kukotava-demo",
    transformIndexHtml(html) {
      const host = process.env.VERCEL_URL;
      return html
        .replace('<head>', '<head>\n    <meta name="robots" content="noindex, nofollow" />')
        .replace(/<link rel="canonical"[^>]*>/, "")
        .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "")
        .replace("https://www.kukotava.eu/media/brand/", host ? "https://" + host + "/media/brand/" : "/media/brand/");
    },
    writeBundle({ dir }) {
      for (const folder of ["fonts", "media/brand", "media/products", "media/table", "media/v2"]) {
        cpSync(path.join(publicDir, folder), path.join(dir, folder), {
          recursive: true,
          filter: file => !/(-angle-|-master\.png$|\.DS_Store$)/.test(path.basename(file)),
        });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const { VITE_DATA_MODE } = loadEnv(mode, process.cwd(), "VITE_");
  const source = VITE_DATA_MODE || (mode === "demo" ? "demo" : "live");
  if (!["demo", "live"].includes(source)) throw new Error("VITE_DATA_MODE must be demo or live");
  const demo = source === "demo";
  return {
    plugins: [react(), demo && demoSite()],
    define: { "import.meta.env.DEMO": demo },
    build: { copyPublicDir: !demo },
    server: { port: 5173, proxy: demo ? undefined : proxy },
    preview: { port: 4173, proxy: demo ? undefined : proxy },
  };
});
