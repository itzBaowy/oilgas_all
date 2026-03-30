/**
 * ============================================================
 * TEST: validate.helper.js (Backend)
 * Người viết: [Tên bạn]
 * Ngày: 29/03/2026
 *
 * Mô tả:
 *   Test tất cả validation functions trong validate.helper.js.
 *   Đây là các pure functions (hàm thuần túy), không cần
 *   kết nối database hay server — rất lý tưởng để unit test.
 *
 * Các nhóm function được test:
 *   1. Equipment Validation (validateEquipmentType, validateEquipmentStatus,
 *      validateInstallDate, validateEquipmentData, validateEquipmentUpdateData)
 *   2. Instrument Validation (getInstrumentTypes, getInstrumentStatuses,
 *      validateInstrumentType, validateInstrumentStatus,
 *      validateInstrumentData, validateInstrumentUpdateData)
 *
 * Lưu ý:
 *   - BadRequestException là custom Error class với thêm property .code
 *   - toThrow() kiểm tra message, instanceof kiểm tra loại error
 * ============================================================
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  // Equipment validators
  validateEquipmentType,
  validateEquipmentStatus,
  validateInstallDate,
  validateEquipmentData,
  validateEquipmentUpdateData,
  validateEquipmentRequiredFields,
  validateEquipmentModel,
  // Instrument validators & getters
  getInstrumentTypes,
  getInstrumentStatuses,
  validateInstrumentType,
  validateInstrumentStatus,
  validateInstrumentData,
  validateInstrumentUpdateData,
  validateInstrumentRequiredFields,
} from "../../common/helpers/validate.helper.js";
import { BadRequestException } from "../../common/helpers/exception.helper.js";

// ============================================================
// GROUP 1: EQUIPMENT VALIDATION
// ============================================================

describe("validateEquipmentType", () => {
  // Happy path — type hợp lệ
  it('trả về "Pump" khi input là "Pump"', () => {
    const result = validateEquipmentType("Pump");
    expect(result).toBe("Pump");
  });

  it('trả về "Valve" khi input là "Valve"', () => {
    const result = validateEquipmentType("Valve");
    expect(result).toBe("Valve");
  });

  it('trả về "Compressor" khi input là "Compressor"', () => {
    const result = validateEquipmentType("Compressor");
    expect(result).toBe("Compressor");
  });

  it('trả về "Sensor" khi input là "Sensor"', () => {
    const result = validateEquipmentType("Sensor");
    expect(result).toBe("Sensor");
  });

  it('trả về "Oil Pump" khi input là "Oil Pump"', () => {
    const result = validateEquipmentType("Oil Pump");
    expect(result).toBe("Oil Pump");
  });

  // Case-insensitive — normalize về đúng case
  it('case-insensitive: "pump" → trả về "Pump"', () => {
    const result = validateEquipmentType("pump");
    expect(result).toBe("Pump");
  });

  it('case-insensitive: "VALVE" → trả về "Valve"', () => {
    const result = validateEquipmentType("VALVE");
    expect(result).toBe("Valve");
  });

  it('case-insensitive: "OIL PUMP" → trả về "Oil Pump"', () => {
    const result = validateEquipmentType("OIL PUMP");
    expect(result).toBe("Oil Pump");
  });

  // Fallback về "Other"
  it('trả về "Other" khi type không nằm trong danh sách', () => {
    const result = validateEquipmentType("Robot");
    expect(result).toBe("Other");
  });

  it('trả về "Other" khi type là chuỗi lạ', () => {
    const result = validateEquipmentType("XYZ-Machine-9000");
    expect(result).toBe("Other");
  });

  // Lỗi validation
  it("throw BadRequestException khi type là undefined", () => {
    expect(() => validateEquipmentType(undefined)).toThrow(BadRequestException);
  });

  it("throw BadRequestException khi type là null", () => {
    expect(() => validateEquipmentType(null)).toThrow(BadRequestException);
  });

  it("throw BadRequestException khi type là chuỗi rỗng", () => {
    expect(() => validateEquipmentType("")).toThrow(BadRequestException);
  });

  it("message lỗi đúng khi type rỗng", () => {
    expect(() => validateEquipmentType("")).toThrow("Equipment type is required");
  });
});

// ------------------------------------------------------------

describe("validateEquipmentStatus", () => {
  // Happy path — status hợp lệ
  it('trả về true khi status là "Active"', () => {
    const result = validateEquipmentStatus("Active");
    expect(result).toBe(true);
  });

  it('trả về true khi status là "Inactive"', () => {
    const result = validateEquipmentStatus("Inactive");
    expect(result).toBe(true);
  });

  it('trả về true khi status là "Maintenance"', () => {
    const result = validateEquipmentStatus("Maintenance");
    expect(result).toBe(true);
  });

  // Status là optional — không bắt buộc
  it("trả về true khi không truyền status (status is optional)", () => {
    const result = validateEquipmentStatus(undefined);
    expect(result).toBe(true);
  });

  it("trả về true khi status là null", () => {
    const result = validateEquipmentStatus(null);
    expect(result).toBe(true);
  });

  // Lỗi validation
  it("throw BadRequestException khi status không hợp lệ", () => {
    expect(() => validateEquipmentStatus("Broken")).toThrow(BadRequestException);
  });

  it("throw BadRequestException khi status là 'active' (sai case)", () => {
    // Status là case-sensitive — phải đúng chính xác
    expect(() => validateEquipmentStatus("active")).toThrow(BadRequestException);
  });

  it("message lỗi đúng khi status không hợp lệ", () => {
    expect(() => validateEquipmentStatus("Unknown")).toThrow(
      "Invalid status. Must be one of: Active, Inactive, Maintenance"
    );
  });
});

// ------------------------------------------------------------

describe("validateInstallDate", () => {
  // Happy path — ngày hợp lệ
  it("trả về Date object khi ngày hợp lệ", () => {
    const result = validateInstallDate("2023-01-15");
    expect(result).toBeInstanceOf(Date);
  });

  it("ngày chuẩn xác khi parse từ string", () => {
    const result = validateInstallDate("2020-06-01");
    expect(result.getFullYear()).toBe(2020);
    expect(result.getMonth()).toBe(5); // Tháng 6 (0-indexed)
    expect(result.getDate()).toBe(1);
  });

  it("chấp nhận ngày hôm nay", () => {
    // Lấy ngày hôm nay, format thành ISO string (yyyy-mm-dd)
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];
    const result = validateInstallDate(todayStr);
    expect(result).toBeInstanceOf(Date);
  });

  // Lỗi validation
  it("throw BadRequestException khi không có installDate", () => {
    expect(() => validateInstallDate(undefined)).toThrow(BadRequestException);
  });

  it("throw BadRequestException khi installDate là null", () => {
    expect(() => validateInstallDate(null)).toThrow(BadRequestException);
  });

  it("throw BadRequestException khi format ngày sai (chuỗi không phải ngày)", () => {
    expect(() => validateInstallDate("không phải ngày")).toThrow(BadRequestException);
  });

  it("throw BadRequestException khi ngày trong tương lai", () => {
    expect(() => validateInstallDate("2099-12-31")).toThrow(BadRequestException);
  });

  it("message lỗi đúng khi ngày trong tương lai", () => {
    expect(() => validateInstallDate("2099-12-31")).toThrow(
      "Install date cannot be in the future"
    );
  });

  it("message lỗi đúng khi format sai", () => {
    expect(() => validateInstallDate("abc")).toThrow(
      "Invalid install date format"
    );
  });

  it("message lỗi đúng khi không có installDate", () => {
    expect(() => validateInstallDate(undefined)).toThrow(
      "Install date is required"
    );
  });
});

// ------------------------------------------------------------

describe("validateEquipmentRequiredFields", () => {
  // Helper: tạo data hợp lệ để dùng lại
  const validData = {
    name: "Oil Pump Alpha",
    serialNumber: "SN-001",
    type: "Pump",
    model: "FX-200",
    manufacturer: "Schlumberger",
    location: "Platform A",
    installDate: "2023-01-01",
  };

  it("trả về true khi đủ tất cả required fields", () => {
    const result = validateEquipmentRequiredFields(validData);
    expect(result).toBe(true);
  });

  it("throw BadRequestException khi thiếu name", () => {
    const data = { ...validData, name: "" };
    expect(() => validateEquipmentRequiredFields(data)).toThrow(BadRequestException);
    expect(() => validateEquipmentRequiredFields(data)).toThrow("Equipment name is required");
  });

  it("throw BadRequestException khi thiếu serialNumber", () => {
    const data = { ...validData, serialNumber: "" };
    expect(() => validateEquipmentRequiredFields(data)).toThrow("Serial number is required");
  });

  it("throw BadRequestException khi thiếu type", () => {
    const data = { ...validData, type: "" };
    expect(() => validateEquipmentRequiredFields(data)).toThrow("Equipment type is required");
  });

  it("throw BadRequestException khi thiếu model", () => {
    const data = { ...validData, model: "" };
    expect(() => validateEquipmentRequiredFields(data)).toThrow("Equipment model is required");
  });

  it("throw BadRequestException khi thiếu manufacturer", () => {
    const data = { ...validData, manufacturer: "" };
    expect(() => validateEquipmentRequiredFields(data)).toThrow("Manufacturer is required");
  });

  it("throw BadRequestException khi thiếu location", () => {
    const data = { ...validData, location: "" };
    expect(() => validateEquipmentRequiredFields(data)).toThrow("Location is required");
  });

  it("throw BadRequestException khi thiếu installDate", () => {
    const data = { ...validData, installDate: "" };
    expect(() => validateEquipmentRequiredFields(data)).toThrow("Install date is required");
  });
});

// ------------------------------------------------------------

describe("validateEquipmentData", () => {
  const validPayload = {
    name: "Oil Pump Alpha",
    serialNumber: "SN-001",
    type: "Pump",
    model: "FX-200",
    manufacturer: "Schlumberger",
    location: "Platform A",
    installDate: "2022-06-15",
  };

  it("trả về object với isValid=true khi data hợp lệ", () => {
    const result = validateEquipmentData(validPayload);
    expect(result.isValid).toBe(true);
  });

  it("trả về parsedInstallDate là Date object", () => {
    const result = validateEquipmentData(validPayload);
    expect(result.parsedInstallDate).toBeInstanceOf(Date);
  });

  it("trả về normalizedType đã được chuẩn hóa về đúng case", () => {
    const result = validateEquipmentData({ ...validPayload, type: "pump" });
    expect(result.normalizedType).toBe("Pump");
  });

  it("trả về normalizedType là 'Other' khi type không có trong danh sách", () => {
    const result = validateEquipmentData({ ...validPayload, type: "Máy lạ" });
    expect(result.normalizedType).toBe("Other");
  });

  it("throw lỗi khi thiếu required fields", () => {
    const invalidPayload = { ...validPayload, name: "" };
    expect(() => validateEquipmentData(invalidPayload)).toThrow(BadRequestException);
  });
});

// ------------------------------------------------------------

describe("validateEquipmentUpdateData", () => {
  it("trả về isValid=true với data rỗng (tất cả fields đều optional khi update)", () => {
    const result = validateEquipmentUpdateData({});
    expect(result.isValid).toBe(true);
  });

  it("trả về normalizedType khi có type hợp lệ", () => {
    const result = validateEquipmentUpdateData({ type: "valve" });
    expect(result.normalizedType).toBe("Valve");
  });

  it("trả về parsedInstallDate là Date object khi có installDate hợp lệ", () => {
    const result = validateEquipmentUpdateData({ installDate: "2021-05-10" });
    expect(result.parsedInstallDate).toBeInstanceOf(Date);
  });

  it("parsedInstallDate là null khi không truyền installDate", () => {
    const result = validateEquipmentUpdateData({ type: "Pump" });
    expect(result.parsedInstallDate).toBeNull();
  });

  it("throw BadRequestException khi installDate sai format", () => {
    expect(() => validateEquipmentUpdateData({ installDate: "abc-xyz" })).toThrow(
      BadRequestException
    );
  });

  it("throw BadRequestException khi status không hợp lệ", () => {
    expect(() => validateEquipmentUpdateData({ status: "Broken" })).toThrow(
      BadRequestException
    );
  });
});

// ============================================================
// GROUP 2: INSTRUMENT VALIDATION
// ============================================================

describe("getInstrumentTypes", () => {
  it("trả về array, không rỗng", () => {
    const result = getInstrumentTypes();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("mỗi phần tử có đủ 3 properties: id, value, label", () => {
    const result = getInstrumentTypes();
    result.forEach((item) => {
      expect(item).toHaveProperty("id");
      expect(item).toHaveProperty("value");
      expect(item).toHaveProperty("label");
    });
  });

  it('bao gồm type "Offshore Platform"', () => {
    const result = getInstrumentTypes();
    const values = result.map((item) => item.value);
    expect(values).toContain("Offshore Platform");
  });

  it('bao gồm type "Onshore Rig"', () => {
    const result = getInstrumentTypes();
    const values = result.map((item) => item.value);
    expect(values).toContain("Onshore Rig");
  });

  it('bao gồm type "FPSO"', () => {
    const result = getInstrumentTypes();
    const values = result.map((item) => item.value);
    expect(values).toContain("FPSO");
  });

  it("id có format đúng: type-1, type-2, ...", () => {
    const result = getInstrumentTypes();
    expect(result[0].id).toBe("type-1");
    expect(result[1].id).toBe("type-2");
  });

  it("value và label giống nhau (dùng làm dropdown)", () => {
    const result = getInstrumentTypes();
    result.forEach((item) => {
      expect(item.value).toBe(item.label);
    });
  });
});

// ------------------------------------------------------------

describe("getInstrumentStatuses", () => {
  it("trả về array, không rỗng", () => {
    const result = getInstrumentStatuses();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("mỗi phần tử có đủ 3 properties: id, value, label", () => {
    const result = getInstrumentStatuses();
    result.forEach((item) => {
      expect(item).toHaveProperty("id");
      expect(item).toHaveProperty("value");
      expect(item).toHaveProperty("label");
    });
  });

  it('bao gồm status "Active"', () => {
    const result = getInstrumentStatuses();
    const values = result.map((item) => item.value);
    expect(values).toContain("Active");
  });

  it('bao gồm status "Decommissioned"', () => {
    const result = getInstrumentStatuses();
    const values = result.map((item) => item.value);
    expect(values).toContain("Decommissioned");
  });

  it("trả về đúng 4 statuses", () => {
    const result = getInstrumentStatuses();
    expect(result).toHaveLength(4);
  });

  it("id có format đúng: status-1, status-2, ...", () => {
    const result = getInstrumentStatuses();
    expect(result[0].id).toBe("status-1");
  });
});

// ------------------------------------------------------------

describe("validateInstrumentType", () => {
  // Happy path — type hợp lệ
  it('trả về true khi type là "Offshore Platform"', () => {
    const result = validateInstrumentType("Offshore Platform");
    expect(result).toBe(true);
  });

  it('trả về true khi type là "Onshore Rig"', () => {
    const result = validateInstrumentType("Onshore Rig");
    expect(result).toBe(true);
  });

  it('trả về true khi type là "FPSO"', () => {
    const result = validateInstrumentType("FPSO");
    expect(result).toBe(true);
  });

  it('trả về true khi type là "Jack-up Rig"', () => {
    const result = validateInstrumentType("Jack-up Rig");
    expect(result).toBe(true);
  });

  it('trả về true khi type là "Semi-submersible"', () => {
    const result = validateInstrumentType("Semi-submersible");
    expect(result).toBe(true);
  });

  // Lỗi validation
  it("throw BadRequestException khi type không hợp lệ", () => {
    expect(() => validateInstrumentType("InvalidType")).toThrow(BadRequestException);
  });

  it("throw BadRequestException khi type rỗng", () => {
    expect(() => validateInstrumentType("")).toThrow(BadRequestException);
  });

  it("throw BadRequestException khi type là undefined", () => {
    expect(() => validateInstrumentType(undefined)).toThrow(BadRequestException);
  });

  it("throw BadRequestException khi type là null", () => {
    expect(() => validateInstrumentType(null)).toThrow(BadRequestException);
  });

  it("message lỗi đúng khi type rỗng", () => {
    expect(() => validateInstrumentType("")).toThrow("Instrument type is required");
  });

  it("message lỗi đúng khi type không nằm trong danh sách", () => {
    expect(() => validateInstrumentType("Submarine")).toThrow(
      "Invalid type. Must be one of:"
    );
  });

  it("instrument type là case-sensitive (không tự normalize như equipment)", () => {
    // Instrument type KHÔNG có case-insensitive, phải đúng chính xác
    expect(() => validateInstrumentType("offshore platform")).toThrow(BadRequestException);
  });
});

// ------------------------------------------------------------

describe("validateInstrumentStatus", () => {
  // Happy path — status hợp lệ
  it('trả về true khi status là "Active"', () => {
    expect(validateInstrumentStatus("Active")).toBe(true);
  });

  it('trả về true khi status là "Inactive"', () => {
    expect(validateInstrumentStatus("Inactive")).toBe(true);
  });

  it('trả về true khi status là "Maintenance"', () => {
    expect(validateInstrumentStatus("Maintenance")).toBe(true);
  });

  it('trả về true khi status là "Decommissioned"', () => {
    expect(validateInstrumentStatus("Decommissioned")).toBe(true);
  });

  // Optional — không bắt buộc
  it("trả về true khi không truyền status (status is optional)", () => {
    expect(validateInstrumentStatus(undefined)).toBe(true);
  });

  it("trả về true khi status là null", () => {
    expect(validateInstrumentStatus(null)).toBe(true);
  });

  // Lỗi validation
  it("throw BadRequestException khi status không hợp lệ", () => {
    expect(() => validateInstrumentStatus("Broken")).toThrow(BadRequestException);
  });

  it("message lỗi đúng khi status không hợp lệ", () => {
    expect(() => validateInstrumentStatus("dead")).toThrow(
      "Invalid status. Must be one of: Active, Inactive, Maintenance, Decommissioned"
    );
  });
});

// ------------------------------------------------------------

describe("validateInstrumentRequiredFields", () => {
  const validData = {
    name: "Rig Alpha",
    type: "Offshore Platform",
    location: "Block A",
  };

  it("trả về true khi đủ tất cả required fields", () => {
    expect(validateInstrumentRequiredFields(validData)).toBe(true);
  });

  it("throw BadRequestException khi thiếu name", () => {
    const data = { ...validData, name: "" };
    expect(() => validateInstrumentRequiredFields(data)).toThrow("Instrument name is required");
  });

  it("throw BadRequestException khi thiếu type", () => {
    const data = { ...validData, type: "" };
    expect(() => validateInstrumentRequiredFields(data)).toThrow("Instrument type is required");
  });

  it("throw BadRequestException khi thiếu location", () => {
    const data = { ...validData, location: "" };
    expect(() => validateInstrumentRequiredFields(data)).toThrow("Location is required");
  });
});

// ------------------------------------------------------------

describe("validateInstrumentData", () => {
  const validPayload = {
    name: "Rig Alpha",
    type: "Offshore Platform",
    location: "Block A",
    installDate: "2022-03-15",
  };

  it("trả về object với isValid=true khi data hợp lệ", () => {
    const result = validateInstrumentData(validPayload);
    expect(result.isValid).toBe(true);
  });

  it("trả về parsedInstallDate là Date object khi có installDate", () => {
    const result = validateInstrumentData(validPayload);
    expect(result.parsedInstallDate).toBeInstanceOf(Date);
  });

  it("parsedInstallDate là null khi không có installDate", () => {
    const payload = { name: "Rig Alpha", type: "Offshore Platform", location: "Block A" };
    const result = validateInstrumentData(payload);
    expect(result.parsedInstallDate).toBeNull();
  });

  it("throw lỗi khi thiếu required fields", () => {
    const invalidPayload = { ...validPayload, name: "" };
    expect(() => validateInstrumentData(invalidPayload)).toThrow(BadRequestException);
  });

  it("throw lỗi khi type không hợp lệ", () => {
    const invalidPayload = { ...validPayload, type: "InvalidType" };
    expect(() => validateInstrumentData(invalidPayload)).toThrow(BadRequestException);
  });

  it("throw lỗi khi installDate sai format", () => {
    const invalidPayload = { ...validPayload, installDate: "abc-xyz" };
    expect(() => validateInstrumentData(invalidPayload)).toThrow(BadRequestException);
  });
});

// ------------------------------------------------------------

describe("validateInstrumentUpdateData", () => {
  it("trả về isValid=true với data rỗng (tất cả fields đều optional khi update)", () => {
    const result = validateInstrumentUpdateData({});
    expect(result.isValid).toBe(true);
  });

  it("parsedInstallDate là null khi không truyền installDate", () => {
    const result = validateInstrumentUpdateData({ type: "Onshore Rig" });
    expect(result.parsedInstallDate).toBeNull();
  });

  it("trả về parsedInstallDate là Date object khi có installDate hợp lệ", () => {
    const result = validateInstrumentUpdateData({ installDate: "2021-08-20" });
    expect(result.parsedInstallDate).toBeInstanceOf(Date);
  });

  it("trả về parsedLastMaintenanceDate là Date object khi có lastMaintenanceDate", () => {
    const result = validateInstrumentUpdateData({ lastMaintenanceDate: "2025-01-10" });
    expect(result.parsedLastMaintenanceDate).toBeInstanceOf(Date);
  });

  it("trả về parsedNextMaintenanceDate là Date object khi có nextMaintenanceDate", () => {
    const result = validateInstrumentUpdateData({ nextMaintenanceDate: "2026-06-01" });
    expect(result.parsedNextMaintenanceDate).toBeInstanceOf(Date);
  });

  it("throw BadRequestException khi type không hợp lệ", () => {
    expect(() => validateInstrumentUpdateData({ type: "FlyingRig" })).toThrow(BadRequestException);
  });

  it("throw BadRequestException khi status không hợp lệ", () => {
    expect(() => validateInstrumentUpdateData({ status: "Unknown" })).toThrow(BadRequestException);
  });

  it("throw BadRequestException khi installDate sai format", () => {
    expect(() => validateInstrumentUpdateData({ installDate: "not-a-date" })).toThrow(
      BadRequestException
    );
  });

  it("throw BadRequestException khi lastMaintenanceDate sai format", () => {
    expect(() => validateInstrumentUpdateData({ lastMaintenanceDate: "xyz" })).toThrow(
      BadRequestException
    );
  });
});
