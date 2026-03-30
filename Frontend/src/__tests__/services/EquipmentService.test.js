/**
 * ============================================================
 * TEST: EquipmentService
 * Người viết: [Tên bạn]
 * Ngày: 29/03/2026
 *
 * Mô tả:
 *   Test toàn bộ các hàm trong EquipmentService.js.
 *   Đây là Service Layer chịu trách nhiệm gọi API Equipment —
 *   bao gồm CRUD, engineer assignment, maintenance schedule,
 *   và fault simulation.
 *
 * Chiến lược:
 *   - Mock module axiosConfig (instance `api`) bằng vi.mock()
 *   - Không cần server thật, không cần internet
 *   - Test thuần túy logic gọi API (URL, method, params/payload)
 * ============================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ============================================================
// BƯỚC 1: MOCK AXIOS INSTANCE
// Phải mock TRƯỚC khi import service để vi.mock hoạt động đúng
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
  GetEquipmentsService,
  GetEquipmentByIdService,
  GetEquipmentByInstrumentIdService,
  GetMaintenanceHistoryService,
  GetAllMaintenanceHistoryService,
  GetEquipmentTypesService,
  GetEquipmentStatusesService,
  // WRITE OPERATIONS
  CreateEquipmentService,
  UpdateEquipmentService,
  DeleteEquipmentService,
  // ENGINEER ASSIGNMENT
  GetEngineersService,
  AssignEngineerService,
  RemoveEngineerAssignmentService,
  // MAINTENANCE SCHEDULE
  ScheduleMaintenanceService,
  GetMaintenanceTypesService,
  UpdateMaintenanceStatusService,
  // FAULT SIMULATION
  SimulateFaultEquipmentService,
} from "../../services/Equipment/EquipmentService";

// ============================================================
// BƯỚC 3: RESET MOCK TRƯỚC MỖI TEST
// ============================================================
beforeEach(() => {
  vi.clearAllMocks();
});

// ============================================================
// GROUP 1: READ OPERATIONS
// ============================================================

describe("GetEquipmentsService", () => {
  it("gọi GET /api/equipments khi không có params", async () => {
    api.get.mockResolvedValue({ data: { items: [] } });

    await GetEquipmentsService();

    expect(api.get).toHaveBeenCalledWith("/api/equipments", { params: {} });
  });

  it("truyền đúng params filter vào API", async () => {
    api.get.mockResolvedValue({ data: { items: [] } });
    const params = { page: 1, limit: 10, type: "Pump", status: "Active" };

    await GetEquipmentsService(params);

    expect(api.get).toHaveBeenCalledWith("/api/equipments", { params });
  });

  it("truyền search param vào API khi tìm kiếm", async () => {
    api.get.mockResolvedValue({ data: { items: [] } });
    const params = { search: "Oil Pump EQ-001" };

    await GetEquipmentsService(params);

    expect(api.get).toHaveBeenCalledWith("/api/equipments", { params });
  });

  it("trả về đúng response từ API", async () => {
    const mockResponse = {
      data: {
        page: 1,
        pageSize: 10,
        totalItem: 1,
        items: [{ equipmentId: "EQ-001", name: "Oil Pump Alpha" }],
      },
    };
    api.get.mockResolvedValue(mockResponse);

    const result = await GetEquipmentsService();

    expect(result).toEqual(mockResponse);
  });

  it("gọi API đúng 1 lần", async () => {
    api.get.mockResolvedValue({ data: {} });

    await GetEquipmentsService();

    expect(api.get).toHaveBeenCalledTimes(1);
  });
});

// ------------------------------------------------------------

describe("GetEquipmentByIdService", () => {
  it("gọi GET với đúng equipmentId trong URL", async () => {
    api.get.mockResolvedValue({ data: {} });

    await GetEquipmentByIdService("EQ-001");

    expect(api.get).toHaveBeenCalledWith("/api/equipments/EQ-001");
  });

  it("hoạt động với nhiều equipmentId khác nhau", async () => {
    api.get.mockResolvedValue({ data: {} });

    await GetEquipmentByIdService("EQ-025");

    expect(api.get).toHaveBeenCalledWith("/api/equipments/EQ-025");
  });

  it("trả về đúng response từ API", async () => {
    const mockEquipment = {
      data: {
        data: { equipmentId: "EQ-001", name: "Oil Pump Alpha", status: "Active" },
      },
    };
    api.get.mockResolvedValue(mockEquipment);

    const result = await GetEquipmentByIdService("EQ-001");

    expect(result).toEqual(mockEquipment);
  });
});

// ------------------------------------------------------------

describe("GetEquipmentByInstrumentIdService (từ EquipmentService)", () => {
  it("gọi GET với đúng instrumentId để lấy equipment thuộc instrument đó", async () => {
    api.get.mockResolvedValue({ data: [] });

    await GetEquipmentByInstrumentIdService("INS-001");

    expect(api.get).toHaveBeenCalledWith("/api/instruments/INS-001/equipment");
  });

  it("gọi API đúng 1 lần", async () => {
    api.get.mockResolvedValue({ data: [] });

    await GetEquipmentByInstrumentIdService("INS-003");

    expect(api.get).toHaveBeenCalledTimes(1);
  });
});

// ------------------------------------------------------------

describe("GetMaintenanceHistoryService", () => {
  it("gọi GET với đúng equipmentId trong URL", async () => {
    api.get.mockResolvedValue({ data: [] });

    await GetMaintenanceHistoryService("EQ-001");

    expect(api.get).toHaveBeenCalledWith(
      "/api/equipments/EQ-001/maintenance-history"
    );
  });

  it("trả về danh sách maintenance history", async () => {
    const mockHistory = {
      data: [
        { id: "mh-001", type: "Preventive", status: "Completed" },
        { id: "mh-002", type: "Corrective", status: "Scheduled" },
      ],
    };
    api.get.mockResolvedValue(mockHistory);

    const result = await GetMaintenanceHistoryService("EQ-001");

    expect(result).toEqual(mockHistory);
  });
});

// ------------------------------------------------------------

describe("GetAllMaintenanceHistoryService", () => {
  it("gọi GET /api/equipments/maintenance-history khi không có params", async () => {
    api.get.mockResolvedValue({ data: {} });

    await GetAllMaintenanceHistoryService();

    expect(api.get).toHaveBeenCalledWith(
      "/api/equipments/maintenance-history",
      { params: {} }
    );
  });

  it("truyền đúng params filter", async () => {
    api.get.mockResolvedValue({ data: {} });
    const params = { page: 2, limit: 20, type: "Preventive" };

    await GetAllMaintenanceHistoryService(params);

    expect(api.get).toHaveBeenCalledWith(
      "/api/equipments/maintenance-history",
      { params }
    );
  });
});

// ------------------------------------------------------------

describe("GetEquipmentTypesService", () => {
  it("gọi GET /api/equipments/types", async () => {
    api.get.mockResolvedValue({ data: { data: [] } });

    await GetEquipmentTypesService();

    expect(api.get).toHaveBeenCalledWith("/api/equipments/types");
  });

  it("gọi GET đúng 1 lần, không có params", async () => {
    api.get.mockResolvedValue({ data: { data: [] } });

    await GetEquipmentTypesService();

    expect(api.get).toHaveBeenCalledTimes(1);
    // Không có tham số thứ 2
    expect(api.get.mock.calls[0]).toHaveLength(1);
  });
});

// ------------------------------------------------------------

describe("GetEquipmentStatusesService", () => {
  it("gọi GET /api/equipments/statuses", async () => {
    api.get.mockResolvedValue({ data: { data: [] } });

    await GetEquipmentStatusesService();

    expect(api.get).toHaveBeenCalledWith("/api/equipments/statuses");
  });

  it("trả về response chứa danh sách statuses", async () => {
    const mockStatuses = { data: { data: ["Active", "Inactive", "Maintenance"] } };
    api.get.mockResolvedValue(mockStatuses);

    const result = await GetEquipmentStatusesService();

    expect(result).toEqual(mockStatuses);
  });
});

// ============================================================
// GROUP 2: WRITE OPERATIONS
// ============================================================

describe("CreateEquipmentService", () => {
  it("gọi POST /api/equipments với đúng payload", async () => {
    api.post.mockResolvedValue({ data: {} });
    const payload = {
      name: "Oil Pump Alpha",
      serialNumber: "SN-12345",
      type: "Oil Pump",
      model: "FX-200",
      location: "Platform A",
      manufacturer: "Schlumberger",
      installDate: "2024-03-01",
    };

    await CreateEquipmentService(payload);

    expect(api.post).toHaveBeenCalledWith("/api/equipments", payload);
  });

  it("trả về response từ API sau khi tạo thành công", async () => {
    const mockResponse = {
      data: { data: { equipmentId: "EQ-010", name: "Oil Pump Alpha" } },
    };
    api.post.mockResolvedValue(mockResponse);

    const result = await CreateEquipmentService({ name: "Oil Pump Alpha" });

    expect(result).toEqual(mockResponse);
  });

  it("gọi POST đúng 1 lần", async () => {
    api.post.mockResolvedValue({ data: {} });

    await CreateEquipmentService({ name: "Test" });

    expect(api.post).toHaveBeenCalledTimes(1);
  });
});

// ------------------------------------------------------------

describe("UpdateEquipmentService", () => {
  it("gọi PUT với đúng equipmentId trong URL", async () => {
    api.put.mockResolvedValue({ data: {} });
    const payload = { name: "Oil Pump Alpha V2", status: "Maintenance" };

    await UpdateEquipmentService("EQ-001", payload);

    expect(api.put).toHaveBeenCalledWith("/api/equipments/EQ-001", payload);
  });

  it("truyền đúng payload khi update", async () => {
    api.put.mockResolvedValue({ data: {} });
    const payload = {
      location: "Platform B",
      manufacturer: "Halliburton",
      specifications: { pressure: 100, temperature: 80 },
    };

    await UpdateEquipmentService("EQ-002", payload);

    expect(api.put).toHaveBeenCalledWith(
      expect.stringContaining("EQ-002"),
      expect.objectContaining(payload)
    );
  });

  it("gọi PUT đúng 1 lần", async () => {
    api.put.mockResolvedValue({ data: {} });

    await UpdateEquipmentService("EQ-001", {});

    expect(api.put).toHaveBeenCalledTimes(1);
  });
});

// ------------------------------------------------------------

describe("DeleteEquipmentService", () => {
  it("gọi DELETE với đúng equipmentId trong URL", async () => {
    api.delete.mockResolvedValue({ data: {} });

    await DeleteEquipmentService("EQ-001");

    expect(api.delete).toHaveBeenCalledWith("/api/equipments/EQ-001");
  });

  it("gọi DELETE đúng 1 lần", async () => {
    api.delete.mockResolvedValue({ data: {} });

    await DeleteEquipmentService("EQ-005");

    expect(api.delete).toHaveBeenCalledTimes(1);
  });

  it("trả về response từ API sau khi xóa", async () => {
    const mockResponse = { data: { message: "Equipment deleted successfully" } };
    api.delete.mockResolvedValue(mockResponse);

    const result = await DeleteEquipmentService("EQ-001");

    expect(result).toEqual(mockResponse);
  });
});

// ============================================================
// GROUP 3: ENGINEER ASSIGNMENT
// ============================================================

describe("GetEngineersService (Equipment)", () => {
  it("gọi GET /api/users với params role=Engineer", async () => {
    api.get.mockResolvedValue({ data: { data: [] } });

    await GetEngineersService();

    expect(api.get).toHaveBeenCalledWith("/api/users", {
      params: { role: "Engineer" },
    });
  });

  it("chỉ truyền duy nhất role: Engineer vào params", async () => {
    api.get.mockResolvedValue({ data: { data: [] } });

    await GetEngineersService();

    const callArgs = api.get.mock.calls[0];
    expect(callArgs[1].params).toEqual({ role: "Engineer" });
  });
});

// ------------------------------------------------------------

describe("AssignEngineerService (Equipment)", () => {
  it("gọi POST với đúng endpoint assign-equipment", async () => {
    api.post.mockResolvedValue({ data: {} });

    await AssignEngineerService("EQ-001", "eng-id-123", "Primary");

    expect(api.post).toHaveBeenCalledWith(
      "/api/equipments/EQ-001/assign",
      { engineerId: "eng-id-123", role: "Primary" }
    );
  });

  it("hoạt động đúng với role Support", async () => {
    api.post.mockResolvedValue({ data: {} });

    await AssignEngineerService("EQ-002", "eng-id-456", "Support");

    expect(api.post).toHaveBeenCalledWith(
      "/api/equipments/EQ-002/assign",
      { engineerId: "eng-id-456", role: "Support" }
    );
  });

  it("gọi POST đúng 1 lần", async () => {
    api.post.mockResolvedValue({ data: {} });

    await AssignEngineerService("EQ-001", "eng-id-123", "Primary");

    expect(api.post).toHaveBeenCalledTimes(1);
  });
});

// ------------------------------------------------------------

describe("RemoveEngineerAssignmentService (Equipment)", () => {
  it("gọi DELETE với đúng equipmentId và engineerId trong URL", async () => {
    api.delete.mockResolvedValue({ data: {} });

    await RemoveEngineerAssignmentService("EQ-001", "eng-id-123");

    expect(api.delete).toHaveBeenCalledWith(
      "/api/equipments/EQ-001/assign/eng-id-123"
    );
  });

  it("gọi DELETE đúng 1 lần", async () => {
    api.delete.mockResolvedValue({ data: {} });

    await RemoveEngineerAssignmentService("EQ-001", "eng-id-456");

    expect(api.delete).toHaveBeenCalledTimes(1);
  });
});

// ============================================================
// GROUP 4: MAINTENANCE SCHEDULE
// ============================================================

describe("ScheduleMaintenanceService", () => {
  it("gọi POST với đúng endpoint maintenance", async () => {
    api.post.mockResolvedValue({ data: {} });
    const payload = {
      engineerId: "eng-id-123",
      type: "Preventive",
      date: "2026-04-15",
      description: "Kiểm tra định kỳ",
      cost: 5000,
    };

    await ScheduleMaintenanceService("EQ-001", payload);

    expect(api.post).toHaveBeenCalledWith(
      "/api/equipments/EQ-001/maintenance",
      payload
    );
  });

  it("gọi POST với payload không có cost (optional)", async () => {
    api.post.mockResolvedValue({ data: {} });
    const payload = {
      engineerId: "eng-id-123",
      type: "Inspection",
      date: "2026-04-20",
    };

    await ScheduleMaintenanceService("EQ-002", payload);

    expect(api.post).toHaveBeenCalledWith(
      "/api/equipments/EQ-002/maintenance",
      payload
    );
  });

  it("gọi POST đúng 1 lần", async () => {
    api.post.mockResolvedValue({ data: {} });

    await ScheduleMaintenanceService("EQ-001", { type: "Preventive", date: "2026-05-01" });

    expect(api.post).toHaveBeenCalledTimes(1);
  });
});

// ------------------------------------------------------------

describe("GetMaintenanceTypesService", () => {
  it("gọi GET /api/equipments/maintenance-history/types", async () => {
    api.get.mockResolvedValue({ data: [] });

    await GetMaintenanceTypesService();

    expect(api.get).toHaveBeenCalledWith(
      "/api/equipments/maintenance-history/types"
    );
  });

  it("gọi GET đúng 1 lần, không có params", async () => {
    api.get.mockResolvedValue({ data: [] });

    await GetMaintenanceTypesService();

    expect(api.get).toHaveBeenCalledTimes(1);
    expect(api.get.mock.calls[0]).toHaveLength(1);
  });
});

// ------------------------------------------------------------

describe("UpdateMaintenanceStatusService", () => {
  it("gọi PATCH với đúng maintenance record ID trong URL", async () => {
    api.patch.mockResolvedValue({ data: {} });
    const payload = { status: "In Progress" };

    await UpdateMaintenanceStatusService("mh-record-id-001", payload);

    expect(api.patch).toHaveBeenCalledWith(
      "/api/equipments/maintenance-history/mh-record-id-001/status",
      payload
    );
  });

  it("gọi PATCH với payload đầy đủ (status + cost + notes)", async () => {
    api.patch.mockResolvedValue({ data: {} });
    const payload = {
      status: "Completed",
      cost: 8500,
      notes: "Đã thay thế bộ phận hỏng",
    };

    await UpdateMaintenanceStatusService("mh-record-id-002", payload);

    expect(api.patch).toHaveBeenCalledWith(
      "/api/equipments/maintenance-history/mh-record-id-002/status",
      expect.objectContaining({ status: "Completed", cost: 8500 })
    );
  });

  it("gọi PATCH đúng 1 lần", async () => {
    api.patch.mockResolvedValue({ data: {} });

    await UpdateMaintenanceStatusService("mh-id", { status: "Cancelled" });

    expect(api.patch).toHaveBeenCalledTimes(1);
  });
});

// ============================================================
// GROUP 5: FAULT SIMULATION
// ============================================================

describe("SimulateFaultEquipmentService", () => {
  it("gọi POST với đúng endpoint simulate-fault", async () => {
    api.post.mockResolvedValue({ data: {} });
    const payload = { sensor_pressure: 150, sensor_temperature: 95 };

    await SimulateFaultEquipmentService("EQ-001", payload);

    expect(api.post).toHaveBeenCalledWith(
      "/api/equipments/EQ-001/simulate-fault",
      payload
    );
  });

  it("gọi POST chỉ với sensor_pressure (temperature là optional)", async () => {
    api.post.mockResolvedValue({ data: {} });
    const payload = { sensor_pressure: 180 };

    await SimulateFaultEquipmentService("EQ-002", payload);

    expect(api.post).toHaveBeenCalledWith(
      "/api/equipments/EQ-002/simulate-fault",
      payload
    );
  });

  it("gọi POST chỉ với sensor_temperature (pressure là optional)", async () => {
    api.post.mockResolvedValue({ data: {} });
    const payload = { sensor_temperature: 100 };

    await SimulateFaultEquipmentService("EQ-003", payload);

    expect(api.post).toHaveBeenCalledWith(
      "/api/equipments/EQ-003/simulate-fault",
      payload
    );
  });

  it("trả về response từ API sau khi simulate", async () => {
    const mockResponse = {
      data: {
        violations: [{ type: "PRESSURE_ANOMALY", reading: 150, limit: 120 }],
        incidents: [{ incidentId: "INC-001" }],
      },
    };
    api.post.mockResolvedValue(mockResponse);

    const result = await SimulateFaultEquipmentService("EQ-001", { sensor_pressure: 150 });

    expect(result).toEqual(mockResponse);
  });

  it("gọi POST đúng 1 lần", async () => {
    api.post.mockResolvedValue({ data: {} });

    await SimulateFaultEquipmentService("EQ-001", { sensor_pressure: 90 });

    expect(api.post).toHaveBeenCalledTimes(1);
  });
});
