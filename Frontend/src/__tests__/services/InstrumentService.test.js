/**
 * ============================================================
 * TEST: InstrumentService
 * Người viết: [Tên bạn]
 * Ngày: 29/03/2026
 *
 * Mô tả:
 *   Test toàn bộ các hàm trong InstrumentService.js.
 *   Đây là Service Layer chịu trách nhiệm gọi API — ta cần
 *   đảm bảo mỗi hàm gọi đúng endpoint, đúng method HTTP,
 *   và truyền đúng params/payload.
 *
 * Chiến lược:
 *   - Mock module axiosConfig (instance `api`) bằng vi.mock()
 *   - Không cần server thật, không cần internet
 *   - Test thuần túy logic gọi API (URL, method, params)
 * ============================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ============================================================
// BƯỚC 1: MOCK AXIOS INSTANCE
// Phải mock TRƯỚC khi import service để vi.mock hoạt động đúng.
// Tất cả method của axios (get, post...) đều là vi.fn() — hàm giả.
// ============================================================
vi.mock("../../configs/axiosConfig", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

// ============================================================
// BƯỚC 2: IMPORT SAU KHI ĐÃ MOCK
// ============================================================
import api from "../../configs/axiosConfig";
import {
  // READ OPERATIONS
  GetInstrumentsService,
  GetInstrumentByIdService,
  GetInstrumentTypesService,
  GetInstrumentStatusesService,
  GetLocationsService,
  GetEngineersService,
  // WRITE OPERATIONS
  CreateInstrumentService,
  UpdateInstrumentService,
  DecommissionInstrumentService,
  AssignEngineerService,
  RemoveEngineerAssignmentService,
  // MAINTENANCE HISTORY
  GetInstrumentMaintenanceHistoryService,
  GetInstrumentMaintenanceGroupedService,
  GetInstrumentMaintenanceByIdService,
  GetInstrumentMaintenanceTypesService,
  GetInstrumentMaintenanceStatusesService,
  GetEquipmentByInstrumentIdService,
} from "../../services/Instrument/InstrumentService";

// ============================================================
// BƯỚC 3: RESET MOCK TRƯỚC MỖI TEST
// Đảm bảo các test không "ô nhiễm" lẫn nhau (số lần gọi, args...)
// ============================================================
beforeEach(() => {
  vi.clearAllMocks();
});

// ============================================================
// GROUP 1: READ OPERATIONS
// ============================================================

describe("GetInstrumentsService", () => {
  it("gọi GET /api/instruments khi không có params", async () => {
    api.get.mockResolvedValue({ data: { items: [] } });

    await GetInstrumentsService();

    expect(api.get).toHaveBeenCalledWith("/api/instruments", { params: {} });
  });

  it("truyền đúng params vào API khi có filter", async () => {
    api.get.mockResolvedValue({ data: { items: [] } });
    const params = { page: 2, limit: 5, type: "Offshore Platform", status: "Active" };

    await GetInstrumentsService(params);

    expect(api.get).toHaveBeenCalledWith("/api/instruments", { params });
  });

  it("truyền search param vào API khi tìm kiếm", async () => {
    api.get.mockResolvedValue({ data: { items: [] } });
    const params = { search: "Oil Rig A" };

    await GetInstrumentsService(params);

    expect(api.get).toHaveBeenCalledWith("/api/instruments", { params });
  });

  it("trả về đúng response từ API", async () => {
    const mockResponse = { data: { items: [{ id: "1", name: "Rig Alpha" }], pagination: {} } };
    api.get.mockResolvedValue(mockResponse);

    const result = await GetInstrumentsService();

    expect(result).toEqual(mockResponse);
  });

  it("gọi API đúng 1 lần", async () => {
    api.get.mockResolvedValue({ data: {} });

    await GetInstrumentsService();

    expect(api.get).toHaveBeenCalledTimes(1);
  });
});

// ------------------------------------------------------------

describe("GetInstrumentByIdService", () => {
  it("gọi GET với đúng instrumentId trong URL", async () => {
    api.get.mockResolvedValue({ data: {} });

    await GetInstrumentByIdService("INS-001");

    expect(api.get).toHaveBeenCalledWith("/api/instruments/INS-001");
  });

  it("hoạt động với ObjectId (24 ký tự hex)", async () => {
    api.get.mockResolvedValue({ data: {} });
    const objectId = "507f1f77bcf86cd799439011";

    await GetInstrumentByIdService(objectId);

    expect(api.get).toHaveBeenCalledWith(`/api/instruments/${objectId}`);
  });

  it("trả về đúng response từ API", async () => {
    const mockInstrument = { data: { data: { id: "INS-001", name: "Rig Alpha", status: "Active" } } };
    api.get.mockResolvedValue(mockInstrument);

    const result = await GetInstrumentByIdService("INS-001");

    expect(result).toEqual(mockInstrument);
  });
});

// ------------------------------------------------------------

describe("GetInstrumentTypesService", () => {
  it("gọi GET /api/instruments/types", async () => {
    api.get.mockResolvedValue({ data: { data: [] } });

    await GetInstrumentTypesService();

    expect(api.get).toHaveBeenCalledWith("/api/instruments/types");
  });

  it("gọi API đúng 1 lần, không có params", async () => {
    api.get.mockResolvedValue({ data: { data: [] } });

    await GetInstrumentTypesService();

    expect(api.get).toHaveBeenCalledTimes(1);
    // Không có params nào được truyền vào
    expect(api.get).not.toHaveBeenCalledWith("/api/instruments/types", expect.anything());
  });
});

// ------------------------------------------------------------

describe("GetInstrumentStatusesService", () => {
  it("gọi GET /api/instruments/statuses", async () => {
    api.get.mockResolvedValue({ data: { data: [] } });

    await GetInstrumentStatusesService();

    expect(api.get).toHaveBeenCalledWith("/api/instruments/statuses");
  });

  it("trả về response chứa danh sách statuses", async () => {
    const mockStatuses = { data: { data: ["Active", "Inactive", "Maintenance", "Decommissioned"] } };
    api.get.mockResolvedValue(mockStatuses);

    const result = await GetInstrumentStatusesService();

    expect(result).toEqual(mockStatuses);
  });
});

// ------------------------------------------------------------

describe("GetLocationsService", () => {
  it("gọi GET /api/instruments/locations", async () => {
    api.get.mockResolvedValue({ data: { data: [] } });

    await GetLocationsService();

    expect(api.get).toHaveBeenCalledWith("/api/instruments/locations");
  });
});

// ------------------------------------------------------------

describe("GetEngineersService", () => {
  it("gọi GET /api/users với params role=Engineer", async () => {
    api.get.mockResolvedValue({ data: { data: [] } });

    await GetEngineersService();

    expect(api.get).toHaveBeenCalledWith("/api/users", {
      params: { role: "Engineer" },
    });
  });

  it("không truyền role khác ngoài Engineer", async () => {
    api.get.mockResolvedValue({ data: { data: [] } });

    await GetEngineersService();

    // Đảm bảo params chỉ có role: "Engineer"
    const callArgs = api.get.mock.calls[0];
    expect(callArgs[1].params.role).toBe("Engineer");
  });
});

// ============================================================
// GROUP 2: WRITE OPERATIONS
// ============================================================

describe("CreateInstrumentService", () => {
  it("gọi POST /api/instruments với đúng payload", async () => {
    api.post.mockResolvedValue({ data: { data: {} } });
    const payload = {
      name: "Rig Alpha",
      type: "Offshore Platform",
      location: "Block A",
      manufacturer: "Fugro",
      model: "FX-500",
      installDate: "2024-01-01",
    };

    await CreateInstrumentService(payload);

    expect(api.post).toHaveBeenCalledWith("/api/instruments", payload);
  });

  it("gọi POST đúng 1 lần", async () => {
    api.post.mockResolvedValue({ data: {} });

    await CreateInstrumentService({ name: "Test" });

    expect(api.post).toHaveBeenCalledTimes(1);
  });

  it("trả về response từ API sau khi tạo thành công", async () => {
    const mockResponse = { data: { data: { instrumentId: "INS-011", name: "Rig Alpha" } } };
    api.post.mockResolvedValue(mockResponse);

    const result = await CreateInstrumentService({ name: "Rig Alpha" });

    expect(result).toEqual(mockResponse);
  });
});

// ------------------------------------------------------------

describe("UpdateInstrumentService", () => {
  it("gọi PUT với đúng instrumentId trong URL", async () => {
    api.put.mockResolvedValue({ data: {} });
    const payload = { name: "Rig Alpha Updated", status: "Maintenance" };

    await UpdateInstrumentService("INS-001", payload);

    expect(api.put).toHaveBeenCalledWith("/api/instruments/INS-001", payload);
  });

  it("truyền đúng payload khi update", async () => {
    api.put.mockResolvedValue({ data: {} });
    const payload = { location: "Block B", manufacturer: "Baker Hughes" };

    await UpdateInstrumentService("INS-002", payload);

    // Kiểm tra payload được truyền nguyên vẹn
    expect(api.put).toHaveBeenCalledWith(
      expect.stringContaining("INS-002"),
      expect.objectContaining(payload)
    );
  });

  it("gọi PUT đúng 1 lần", async () => {
    api.put.mockResolvedValue({ data: {} });

    await UpdateInstrumentService("INS-001", {});

    expect(api.put).toHaveBeenCalledTimes(1);
  });
});

// ------------------------------------------------------------

describe("DecommissionInstrumentService", () => {
  it("gọi PATCH với đúng endpoint decommission", async () => {
    api.patch.mockResolvedValue({ data: {} });

    await DecommissionInstrumentService("INS-001", "Hết hạn sử dụng");

    expect(api.patch).toHaveBeenCalledWith(
      "/api/instruments/INS-001/decommission",
      { reason: "Hết hạn sử dụng" }
    );
  });

  it("gửi reason rỗng khi không truyền lý do", async () => {
    api.patch.mockResolvedValue({ data: {} });

    // Không truyền reason → mặc định là ""
    await DecommissionInstrumentService("INS-002");

    expect(api.patch).toHaveBeenCalledWith(
      "/api/instruments/INS-002/decommission",
      { reason: "" }
    );
  });

  it("gọi PATCH đúng 1 lần", async () => {
    api.patch.mockResolvedValue({ data: {} });

    await DecommissionInstrumentService("INS-001", "Lý do");

    expect(api.patch).toHaveBeenCalledTimes(1);
  });
});

// ------------------------------------------------------------

describe("AssignEngineerService", () => {
  it("gọi POST với đúng endpoint assign", async () => {
    api.post.mockResolvedValue({ data: {} });

    await AssignEngineerService("INS-001", "eng-id-123", "Primary");

    expect(api.post).toHaveBeenCalledWith(
      "/api/instruments/INS-001/assign",
      { engineerId: "eng-id-123", role: "Primary" }
    );
  });

  it("hoạt động đúng với role Support", async () => {
    api.post.mockResolvedValue({ data: {} });

    await AssignEngineerService("INS-002", "eng-id-456", "Support");

    expect(api.post).toHaveBeenCalledWith(
      "/api/instruments/INS-002/assign",
      { engineerId: "eng-id-456", role: "Support" }
    );
  });
});

// ------------------------------------------------------------

describe("RemoveEngineerAssignmentService", () => {
  it("gọi DELETE với đúng instrumentId và engineerId trong URL", async () => {
    api.delete.mockResolvedValue({ data: {} });

    await RemoveEngineerAssignmentService("INS-001", "eng-id-123");

    expect(api.delete).toHaveBeenCalledWith(
      "/api/instruments/INS-001/assign/eng-id-123"
    );
  });

  it("gọi DELETE đúng 1 lần", async () => {
    api.delete.mockResolvedValue({ data: {} });

    await RemoveEngineerAssignmentService("INS-001", "eng-id-456");

    expect(api.delete).toHaveBeenCalledTimes(1);
  });
});

// ============================================================
// GROUP 3: MAINTENANCE HISTORY
// ============================================================

describe("GetInstrumentMaintenanceHistoryService", () => {
  it("gọi GET /api/instruments/maintenance-history khi không có params", async () => {
    api.get.mockResolvedValue({ data: {} });

    await GetInstrumentMaintenanceHistoryService();

    expect(api.get).toHaveBeenCalledWith(
      "/api/instruments/maintenance-history",
      { params: {} }
    );
  });

  it("truyền đúng params filter vào API", async () => {
    api.get.mockResolvedValue({ data: {} });
    const params = {
      page: 1,
      pageSize: 10,
      instrumentId: "INS-001",
      type: "Preventive",
      status: "Completed",
    };

    await GetInstrumentMaintenanceHistoryService(params);

    expect(api.get).toHaveBeenCalledWith(
      "/api/instruments/maintenance-history",
      { params }
    );
  });

  it("truyền params tìm kiếm theo ngày", async () => {
    api.get.mockResolvedValue({ data: {} });
    const params = { startDate: "2025-01-01", endDate: "2025-12-31" };

    await GetInstrumentMaintenanceHistoryService(params);

    expect(api.get).toHaveBeenCalledWith(
      "/api/instruments/maintenance-history",
      { params }
    );
  });
});

// ------------------------------------------------------------

describe("GetInstrumentMaintenanceGroupedService", () => {
  it("gọi GET /api/instruments/maintenance-grouped", async () => {
    api.get.mockResolvedValue({ data: {} });

    await GetInstrumentMaintenanceGroupedService();

    expect(api.get).toHaveBeenCalledWith(
      "/api/instruments/maintenance-grouped",
      { params: {} }
    );
  });
});

// ------------------------------------------------------------

describe("GetInstrumentMaintenanceByIdService", () => {
  it("gọi GET với đúng instrumentId trong URL path", async () => {
    api.get.mockResolvedValue({ data: [] });

    await GetInstrumentMaintenanceByIdService("INS-001");

    expect(api.get).toHaveBeenCalledWith(
      "/api/instruments/INS-001/maintenance-history",
      { params: {} }
    );
  });

  it("truyền thêm params filter nếu có", async () => {
    api.get.mockResolvedValue({ data: [] });
    const params = { startDate: "2025-01-01" };

    await GetInstrumentMaintenanceByIdService("INS-003", params);

    expect(api.get).toHaveBeenCalledWith(
      "/api/instruments/INS-003/maintenance-history",
      { params }
    );
  });
});

// ------------------------------------------------------------

describe("GetInstrumentMaintenanceTypesService", () => {
  it("gọi GET /api/instruments/maintenance-history/types", async () => {
    api.get.mockResolvedValue({ data: [] });

    await GetInstrumentMaintenanceTypesService();

    expect(api.get).toHaveBeenCalledWith(
      "/api/instruments/maintenance-history/types"
    );
  });
});

// ------------------------------------------------------------

describe("GetInstrumentMaintenanceStatusesService", () => {
  it("gọi GET /api/instruments/maintenance-statuses", async () => {
    api.get.mockResolvedValue({ data: [] });

    await GetInstrumentMaintenanceStatusesService();

    expect(api.get).toHaveBeenCalledWith(
      "/api/instruments/maintenance-statuses"
    );
  });
});

// ------------------------------------------------------------

describe("GetEquipmentByInstrumentIdService (từ InstrumentService)", () => {
  it("gọi GET với đúng instrumentId để lấy danh sách equipment", async () => {
    api.get.mockResolvedValue({ data: [] });

    await GetEquipmentByInstrumentIdService("INS-001");

    expect(api.get).toHaveBeenCalledWith(
      "/api/instruments/INS-001/equipment"
    );
  });

  it("gọi GET đúng 1 lần", async () => {
    api.get.mockResolvedValue({ data: [] });

    await GetEquipmentByInstrumentIdService("INS-005");

    expect(api.get).toHaveBeenCalledTimes(1);
  });
});
