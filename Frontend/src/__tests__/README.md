# 📁 Hướng Dẫn Viết Unit Test - OilRig Project

> **Dành cho toàn bộ thành viên nhóm.** Mỗi thành viên tự viết test cho chức năng mình phụ trách.

---

## 🗂️ Cấu Trúc Thư Mục

```
src/__tests__/
│
├── setup.js                        ← File setup global (KHÔNG sửa)
├── README.md                       ← File này
│
├── services/                       ← Test cho Service Layer (API calls)
│   ├── InstrumentService.test.js   ← [Thành viên: Equipment/Instrument]
│   ├── EquipmentService.test.js    ← [Thành viên: Equipment/Instrument]
│   └── [TênChứcNăng]Service.test.js ← Thêm file mới tương tự
│
└── hooks/                          ← Test cho React Hooks (nếu cần)
    └── [TênChứcNăng]Hook.test.js
```

---

## ⚡ Chạy Test

```bash
# Chạy tất cả test files (1 lần)
npm test

# Chạy ở chế độ watch — tự reload khi lưu file (dùng khi đang code)
npm run test:watch

# Mở giao diện đẹp trên trình duyệt để xem kết quả
npm run test:ui
```

---

## 📝 Quy Tắc Đặt Tên File

| Loại file gốc | Tên file test |
|---|---|
| `src/services/Auth/AuthService.js` | `src/__tests__/services/AuthService.test.js` |
| `src/services/Inventory/InventoryService.js` | `src/__tests__/services/InventoryService.test.js` |
| `src/hooks/AuthHooks/useAuth.js` | `src/__tests__/hooks/useAuth.test.js` |

---

## 🧩 Template Cơ Bản Để Bắt Đầu

Copy và điền vào khi viết test mới:

```js
/**
 * TEST: [TênChứcNăng]Service
 * Người viết: [Tên thành viên]
 * Ngày: [Ngày viết]
 *
 * Mô tả: Test các API call functions của [TênChứcNăng] module.
 * Chiến lược: Mock axios instance (api), kiểm tra đúng endpoint & params.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// 1. Mock module api (axios instance)
vi.mock("../../configs/axiosConfig", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

// 2. Import API mock và service cần test (import SAU khi đã mock)
import api from "../../configs/axiosConfig";
import {
  // Thêm các hàm cần test ở đây
} from "../../services/[TênModule]/[TênFile]Service";

// 3. Reset mock trước mỗi test để tránh "ô nhiễm" giữa các test
beforeEach(() => {
  vi.clearAllMocks();
});

// 4. Nhóm test theo tên function
describe("[TênFunction]", () => {
  it("gọi đúng endpoint", async () => {
    api.get.mockResolvedValue({ data: { success: true } });

    await [TênFunction]();

    expect(api.get).toHaveBeenCalledWith("/api/[endpoint]", expect.anything());
  });

  it("trả về response từ API", async () => {
    const mockResponse = { data: { data: [] } };
    api.get.mockResolvedValue(mockResponse);

    const result = await [TênFunction]();

    expect(result).toEqual(mockResponse);
  });
});
```

---

## ✅ Checklist Trước Khi Submit

- [ ] Mỗi hàm service có ÍT NHẤT 2 test cases (happy path + edge case)
- [ ] Có `beforeEach(() => vi.clearAllMocks())` để reset mock
- [ ] Tên test case bằng tiếng Việt, mô tả rõ hành vi
- [ ] Tất cả test đều PASS (`npm test` không báo lỗi)
- [ ] Không để lại `console.log` trong test file

---

## 💡 Các Matchers Hay Dùng

```js
// Kiểm tra function được gọi với đúng arguments
expect(api.get).toHaveBeenCalledWith("/api/instruments", { params: { page: 1 } });

// Kiểm tra function được gọi bao nhiêu lần
expect(api.post).toHaveBeenCalledTimes(1);

// Kiểm tra giá trị trả về
expect(result).toEqual({ data: [] });
expect(result).toBeDefined();

// Kiểm tra lỗi
await expect(fn()).rejects.toThrow("Error message");

// Kiểm tra điều kiện
expect(value).toBe(true);
expect(array).toHaveLength(3);
```
