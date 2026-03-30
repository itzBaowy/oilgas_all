import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  // ============================================================
  // VITEST CONFIGURATION
  // Cấu hình chạy Unit Test với môi trường giả lập browser (jsdom)
  // ============================================================
  test: {
    // Dùng jsdom để giả lập DOM của browser (cần thiết cho React)
    environment: "jsdom",

    // Tự động import setup file trước MỌI test file
    setupFiles: ["./src/__tests__/setup.js"],

    // Cho phép dùng describe/it/expect... mà không cần import
    globals: true,

    // Chỉ quét test files trong thư mục __tests__
    include: ["src/__tests__/**/*.test.{js,jsx}"],

    // Loại trừ node_modules
    exclude: ["node_modules"],

    // Cấu hình coverage report (chạy: npm test -- --coverage)
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/services/**", "src/hooks/**"],
      exclude: ["node_modules", "src/__tests__"],
    },
  },
});
