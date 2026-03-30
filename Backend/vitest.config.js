// ============================================================
// VITEST CONFIG - BACKEND
// Cấu hình riêng cho Backend (Node.js environment, không cần DOM)
// ============================================================
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Backend chạy trong môi trường Node.js (không cần jsdom)
    environment: "node",

    // Cho phép dùng describe/it/expect... mà không cần import
    globals: true,

    // Chỉ quét test files trong thư mục __tests__
    include: ["src/__tests__/**/*.test.js"],

    // Loại trừ node_modules
    exclude: ["node_modules"],

    // Coverage report
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/common/helpers/**"],
      exclude: ["node_modules", "src/__tests__"],
    },
  },
});
