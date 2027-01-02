import { tijsSourcePlugin } from "@site0/tijs/vite-plugin.mjs";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  // 联调 tijs ；稳定后想直吃 dist 产物，可注释掉插件或传 { mode: "dist" }
  plugins: [vue(), tijsSourcePlugin()],
  resolve: {
    alias: {
      vue: "vue/dist/vue.esm-bundler.js",
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: "modern-compiler", // or "modern"
      },
    },
  },
  optimizeDeps: {
    exclude: ["vitest"],
  },
  build: {
    // 单位是 KB
    chunkSizeWarningLimit: 2000,
  },
});
