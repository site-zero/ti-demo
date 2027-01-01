import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { tijsSourcePlugin } from "@site0/tijs/vite-plugin.mjs";
import { tiWalnutSourcePlugin } from "@site0/ti-walnut/vite-plugin.mjs";

// https://vitejs.dev/config/
export default defineConfig({
  // 联调 tijs / ti-walnut 源码用；稳定后想直吃 dist 产物，可注释掉这两个插件或传 { mode: "dist" }
  plugins: [vue(), tijsSourcePlugin(), tiWalnutSourcePlugin()],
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
