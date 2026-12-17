import adapter from "@sveltejs/adapter-static";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** @type {import("@sveltejs/kit").Config} */
const config = {
  preprocess: vitePreprocess(),
  kit: {
    // Mode SPA: semua rute disajikan melalui satu index.html (juga yang dimuat Capacitor).
    adapter: adapter({ fallback: "index.html" }),
  },
};

export default config;
