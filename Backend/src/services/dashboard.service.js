import prisma from "../prisma/connect.prisma.js";

const toDisplayWarehouseStatus = (status) => {
  if (!status) return "Unknown";
  if (status.toUpperCase() === "ACTIVE") return "Active";
  if (status.toUpperCase() === "MAINTENANCE") return "Maintenance";
  return status;
};

const toUsageGradient = (percent) => {
  if (percent > 85) return "from-red-600 to-red-400";
  if (percent > 60) return "from-orange-600 to-orange-400";
  return "from-emerald-600 to-emerald-400";
};

const round1 = (value) => Math.round(value * 10) / 10;
const round2 = (value) => Math.round(value * 100) / 100;

const getDefaultThresholds = () => ({ pressureLimit: 120, tempLimit: 90 });

const parseIncidentThresholds = (rawValue) => {
  if (!rawValue) return getDefaultThresholds();

  try {
    const parsed = JSON.parse(rawValue);
    return {
      pressureLimit: Number(parsed.pressureLimit) || 120,
      tempLimit: Number(parsed.tempLimit) || 90,
    };
  } catch {
    return getDefaultThresholds();
  }
};

const percentageFromCount = (count, total) => {
  if (!total) return 0;
  return Math.round((count / total) * 100);
};

const getSeriesCutoffDate = (hours) => {
  const cutoff = new Date();
  cutoff.setHours(cutoff.getHours() - hours);
  return cutoff;
};

const toHourLabel = (date) => `${String(date.getHours()).padStart(2, "0")}:00`;

const buildOilFlowSeries = (transactions, points = 6, bucketHours = 2) => {
  const now = new Date();
  const bucketMs = bucketHours * 60 * 60 * 1000;
  const startTime = now.getTime() - (points - 1) * bucketMs;

  const buckets = Array.from({ length: points }, (_, idx) => {
    const bucketStart = new Date(startTime + idx * bucketMs);
    const bucketEnd = new Date(bucketStart.getTime() + bucketMs);
    return {
      label: toHourLabel(bucketStart),
      start: bucketStart,
      end: bucketEnd,
      liters: 0,
    };
  });

  transactions.forEach((tx) => {
    const txTime = new Date(tx.createdAt).getTime();
    for (const bucket of buckets) {
      if (txTime >= bucket.start.getTime() && txTime < bucket.end.getTime()) {
        bucket.liters += Number(tx.quantity || 0);
        break;
      }
    }
  });

  return buckets.map((bucket) => ({
    time: bucket.label,
    flow: round1(bucket.liters),
  }));
};

export const dashboardService = {
  async getAdminDashboard(req) {
    const thirtyDaysAgo = getSeriesCutoffDate(24 * 30);
    const twentyFourHoursAgo = getSeriesCutoffDate(24);
    const sevenDaysAgo = getSeriesCutoffDate(24 * 7);

    const [
      activeUsers,
      warehouses,
      inventories,
      criticalAlerts,
      criticalIncidents,
      maintenanceAgg,
      maintenanceInstruments,
      equipmentStatuses,
      inventoryLedgers,
      warehouseOilTransactions,
      recentInstruments,
      recentWarehouses,
      topIncidents,
      allInstruments,
      allOilTransactions,
      latestAuditLogs,
    ] = await Promise.all([
      prisma.user.count({ where: { status: "ACTIVE", isActive: true } }),
      prisma.warehouse.findMany({
        select: {
          id: true,
          warehouseId: true,
          name: true,
          location: true,
          status: true,
          capacity: true,
          currentOilVolume: true,
        },
      }),
      prisma.inventory.findMany({ 
        select: { warehouseId: true, equipmentId: true, quantity: true } 
      }),
      prisma.incident.count({
        where: {
          status: { not: "RESOLVED" },
        },
      }),
      prisma.incident.findMany({
        where: {
          status: { not: "RESOLVED" },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          incidentId: true,
          instrumentName: true,
          type: true,
          severity: true,
          status: true,
          description: true,
          createdAt: true,
        },
      }),
      prisma.maintenanceHistory.aggregate({
        _sum: { cost: true },
      }),
      prisma.maintenanceHistory.findMany({
        where: { instrumentId: { not: null } },
        select: { instrumentId: true },
        distinct: ["instrumentId"],
      }),
      prisma.equipment.findMany({
        where: { isDeleted: false },
        select: { status: true },
      }),
      prisma.inventoryLedger.findMany({
        where: {
          createdAt: { gte: thirtyDaysAgo },
        },
        select: {
          quantity: true,
          createdAt: true,
          inventory: { select: { warehouseId: true } },
        },
      }),
      prisma.oilTransaction.findMany({
        where: {
          status: "COMPLETED",
          toType: "WAREHOUSE",
          createdAt: { gte: thirtyDaysAgo },
        },
        select: { toId: true, quantity: true, createdAt: true },
      }),
      prisma.instrument.findMany({
        where: { isDeleted: false },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          instrumentId: true,
          name: true,
          type: true,
          status: true,
          location: true,
          createdAt: true,
        },
      }),
      prisma.warehouse.findMany({
        select: {
          id: true,
          warehouseId: true,
          name: true,
          location: true,
          status: true,
          capacity: true,
          currentOilVolume: true,
          createdAt: true,
        },
      }),
      prisma.incident.findMany({
        where: { status: { not: "RESOLVED" } },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: {
          id: true,
          incidentId: true,
          instrumentName: true,
          type: true,
          severity: true,
          status: true,
          description: true,
          createdAt: true,
        },
      }),
      prisma.instrument.findMany({
        where: { isDeleted: false },
        select: { currentOilVolume: true, tankCapacity: true },
      }),
      prisma.oilTransaction.findMany({
        where: { status: "COMPLETED" },
        select: { quantity: true },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 3,
        select: {
          id: true,
          action: true,
          description: true,
          userName: true,
          userEmail: true,
          entityType: true,
          entityName: true,
          createdAt: true,
        },
      }),
    ]);

    // Phân biệt: equipment quantity (sum quantity) vs oil (current oil volume)
    const inventoryQtyMap = new Map();
    
    inventories.forEach((item) => {
      // Sum quantities per warehouse (giống cách tính totalQuantity ở warehouse service)
      const currentQty = inventoryQtyMap.get(item.warehouseId) || 0;
      inventoryQtyMap.set(item.warehouseId, currentQty + Number(item.quantity || 0));
    });

    const warehouseCapacity = warehouses.map((warehouse) => {
      const inventoryQty = inventoryQtyMap.get(warehouse.id) || 0;
      const oil = Number(warehouse.currentOilVolume || 0);
      const equipmentCapacity = Number(warehouse.capacity || 0);
      const oilCapacity = Number(warehouse.oilCapacity || 30000);
      const used = inventoryQty + oil;
      const usagePercent = equipmentCapacity > 0 ? Math.round((used / equipmentCapacity) * 100) : 0;

      return {
        id: warehouse.id,
        warehouseId: warehouse.warehouseId || null,
        name: warehouse.name,
        status: toDisplayWarehouseStatus(warehouse.status),
        location: warehouse.location,
        totalCapacity: equipmentCapacity,
        used: round1(used),
        remaining: round1(Math.max(0, equipmentCapacity - used)),
        usagePercent,
        details: {
          equipment: {
            used: inventoryQty,
            capacity: equipmentCapacity,
            unit: "Units"
          },
          oil: {
            used: round1(oil),
            capacity: oilCapacity,
            unit: "Liters"
          }
        },
        color: toUsageGradient(usagePercent),
      };
    });

    const chartRanges = [
      { key: "24h", cutoff: twentyFourHoursAgo },
      { key: "7d", cutoff: sevenDaysAgo },
      { key: "30d", cutoff: thirtyDaysAgo },
    ];

    const warehouseUsedMap = new Map(
      warehouseCapacity.map((warehouse) => [warehouse.id, Number(warehouse.used || 0)])
    );

    const inventoryAnalysis = chartRanges.reduce((acc, range) => {
      const oilMovementByWarehouse = new Map();

      warehouseOilTransactions
        .filter((tx) => new Date(tx.createdAt) >= range.cutoff)
        .forEach((tx) => {
          if (!tx.toId) return;
          const current = oilMovementByWarehouse.get(tx.toId) || 0;
          oilMovementByWarehouse.set(tx.toId, current + Number(tx.quantity || 0));
        });

      acc[range.key] = warehouses.map((warehouse) => ({
        name: warehouse.name,
        equipment: Math.round(warehouseUsedMap.get(warehouse.id) || 0),
        oil: Math.round(oilMovementByWarehouse.get(warehouse.id) || 0),
      }));

      return acc;
    }, {});

    const totalEquipment = equipmentStatuses.length;
    const activeEquipment = equipmentStatuses.filter((item) => item.status === "Active").length;
    const maintenanceEquipment = equipmentStatuses.filter((item) => item.status === "Maintenance").length;
    const inactiveEquipment = equipmentStatuses.filter((item) => item.status === "Inactive").length;

    const equipmentStatus = [
      { name: "Active", value: percentageFromCount(activeEquipment, totalEquipment), color: "#16a34a" },
      { name: "Maintenance", value: percentageFromCount(maintenanceEquipment, totalEquipment), color: "#facc15" },
      { name: "Inactive", value: percentageFromCount(inactiveEquipment, totalEquipment), color: "#ef4444" },
    ];

    const maintenanceCost = Number(maintenanceAgg?._sum?.cost || 0);

    const totalOilInSystem = allInstruments.reduce(
      (sum, inst) => sum + (inst.currentOilVolume || 0),
      0
    ) + warehouses.reduce((sum, wh) => sum + (wh.currentOilVolume || 0), 0);

    const warehousesWithOil = warehouses.filter((w) => (w.currentOilVolume || 0) > 0).length;

    const pressureSensors = await prisma.incident.findMany({
      where: { type: "PRESSURE_ANOMALY" },
      distinct: ["instrumentId"],
      select: { instrumentId: true },
    });

    const temperatureSensors = await prisma.incident.findMany({
      where: { type: "TEMPERATURE_ANOMALY" },
      distinct: ["instrumentId"],
      select: { instrumentId: true },
    });

    const uniqueSensorInstruments = new Set([
      ...pressureSensors.map((s) => s.instrumentId),
      ...temperatureSensors.map((s) => s.instrumentId),
    ]);

    const environmentalSensors = uniqueSensorInstruments.size;

    const sensorsWithIncidents = new Set(
      (
        await prisma.incident.findMany({
          where: { status: { not: "RESOLVED" } },
          distinct: ["instrumentId"],
          select: { instrumentId: true },
        })
      ).map((s) => s.instrumentId)
    );

    const sensorsNormal = environmentalSensors - sensorsWithIncidents.size;

    const summary = {
      activeUsers,
      criticalAlerts,
      environmentalSensors,
      sensorsNormal,
      totalOilInSystem: Math.round(totalOilInSystem),
      warehousesWithOil,
      maintenanceInstruments: maintenanceInstruments.length,
      totalFacilities: warehouses.length,
    };

    return {
      summary,
      inventoryAnalysis,
      equipmentStatus,
      criticalIncidents: criticalIncidents.map((incident) => ({
        id: incident.id,
        incidentId: incident.incidentId,
        title: `${incident.type?.replace(/_/g, " ")} - ${incident.instrumentName}`,
        severity: incident.severity,
        status: incident.status,
        description: incident.description,
        createdAt: incident.createdAt,
      })),
      warehouseCapacity,
      recentInstruments,
      recentWarehouses: recentWarehouses.map((wh) => ({
        id: wh.id,
        warehouseId: wh.warehouseId || null,
        name: wh.name,
        location: wh.location,
        status: toDisplayWarehouseStatus(wh.status),
        capacity: Number(wh.capacity || 0),
        currentOilVolume: Number(wh.currentOilVolume || 0),
        createdAt: wh.createdAt,
      })),
      topIncidents: topIncidents.map((incident) => ({
        id: incident.id,
        incidentId: incident.incidentId,
        title: `${incident.type?.replace(/_/g, " ")} - ${incident.instrumentName}`,
        severity: incident.severity,
        status: incident.status,
        description: incident.description,
        createdAt: incident.createdAt,
      })),
      activeUsers: summary.activeUsers,
      criticalAlerts: summary.criticalAlerts,
      environmentalSensors: summary.environmentalSensors,
      sensorsNormal: summary.sensorsNormal,
      totalOilInSystem: summary.totalOilInSystem,
      warehousesWithOil: summary.warehousesWithOil,
      maintenanceInstruments: summary.maintenanceInstruments,
      totalFacilities: summary.totalFacilities,
      dataMap: inventoryAnalysis,
      assetHealthData: equipmentStatus,
      detailedWarehouseData: warehouseCapacity,
      latestAuditLogs: latestAuditLogs.map((log) => ({
        id: log.id,
        action: log.action,
        description: log.description,
        user: log.userName || log.userEmail || "System",
        entityType: log.entityType,
        entityName: log.entityName,
        createdAt: log.createdAt,
      })),
    };
  },

  async getSupervisorDashboard(req) {
    const [
      equipments,
      warehouses,
      instruments,
      recentIncidents,
      totalIncidents,
      resolvedIncidents,
      systemConfig,
      engineerRole,
      inventories,
      oilTransactions,
      latestAuditLogs,
    ] = await Promise.all([
      prisma.equipment.findMany({
        where: { isDeleted: false },
        select: { status: true },
      }),
      prisma.warehouse.findMany({
        select: { id: true, status: true, currentOilVolume: true, capacity: true },
      }),
      prisma.instrument.findMany({
        where: { isDeleted: false },
        select: { status: true },
      }),
      prisma.incident.findMany({
        where: { status: { not: "RESOLVED" } },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          incidentId: true,
          instrumentId: true,
          instrumentName: true,
          type: true,
          severity: true,
          status: true,
          description: true,
          createdAt: true,
        },
      }),
      prisma.incident.count(),
      prisma.incident.count({ where: { status: "RESOLVED" } }),
      prisma.systemConfig.findUnique({ where: { key: "INCIDENT_THRESHOLDS" } }),
      prisma.role.findFirst({ where: { name: { equals: "engineer", mode: "insensitive" } } }),
      prisma.inventory.findMany({
        orderBy: { lastUpdated: "desc" },
        take: 10,
        include: {
          warehouse: { select: { id: true, name: true, warehouseId: true } },
          equipment: { select: { id: true, name: true, equipmentId: true, type: true } },
        },
      }),
      prisma.oilTransaction.findMany({
        where: { status: "COMPLETED" },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          transactionId: true,
          transactionType: true,
          quantity: true,
          fromType: true,
          toType: true,
          fromId: true,
          toId: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 3,
        select: {
          id: true,
          action: true,
          description: true,
          userName: true,
          userEmail: true,
          entityType: true,
          entityName: true,
          createdAt: true,
        },
      }),
    ]);

    const equipmentStatus = { Active: 0, Inactive: 0, Maintenance: 0 };
    equipments.forEach((e) => {
      if (equipmentStatus[e.status] !== undefined) equipmentStatus[e.status]++;
    });

    const warehouseStatus = { ACTIVE: 0, MAINTENANCE: 0 };
    warehouses.forEach((w) => {
      if (warehouseStatus[w.status] !== undefined) warehouseStatus[w.status]++;
    });

    const instrumentStatus = { Active: 0, Inactive: 0, Maintenance: 0, Decommissioned: 0 };
    instruments.forEach((i) => {
      if (instrumentStatus[i.status] !== undefined) instrumentStatus[i.status]++;
    });

    let thresholds = { pressureLimit: 120, tempLimit: 90 };
    if (systemConfig?.value) {
      try {
        thresholds = JSON.parse(systemConfig.value);
      } catch {
      }
    }

    let totalEngineers = 0;
    let engineersOnRig = 0;
    let engineersOnIncident = 0;

    if (engineerRole) {
      totalEngineers = await prisma.user.count({
        where: { roleId: engineerRole.id, status: "ACTIVE" },
      });

      const assignedEngineerIds = await prisma.instrumentEngineer.findMany({
        where: {
          instrument: { isDeleted: false, status: { in: ["Active", "Maintenance"] } },
        },
        select: { engineerId: true },
        distinct: ["engineerId"],
      });
      engineersOnRig = assignedEngineerIds.length;

      const activeIncidentEngineerIds = await prisma.incident.findMany({
        where: {
          status: { in: ["ACKNOWLEDGED", "IN_PROGRESS"] },
          acknowledgedById: { not: null },
        },
        select: { acknowledgedById: true },
        distinct: ["acknowledgedById"],
      });
      if (activeIncidentEngineerIds.length > 0) {
        const incidentUserIds = activeIncidentEngineerIds.map((i) => i.acknowledgedById);
        engineersOnIncident = await prisma.user.count({
          where: {
            id: { in: incidentUserIds },
            roleId: engineerRole.id,
            status: "ACTIVE",
          },
        });
      }
    }

    const pressureIncidents = await prisma.incident.findMany({
      where: { type: "PRESSURE_ANOMALY", currentReading: { not: null } },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { currentReading: true },
    });
    const tempIncidents = await prisma.incident.findMany({
      where: { type: "TEMPERATURE_ANOMALY", currentReading: { not: null } },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { currentReading: true },
    });

    const avgPressure = pressureIncidents.length
      ? pressureIncidents.reduce((sum, i) => sum + (i.currentReading || 0), 0) / pressureIncidents.length
      : null;
    const avgTemperature = tempIncidents.length
      ? tempIncidents.reduce((sum, i) => sum + (i.currentReading || 0), 0) / tempIncidents.length
      : null;

    // Tính tổng inventory và oil
    const totalOilInSystem = warehouses.reduce((sum, w) => sum + (w.currentOilVolume || 0), 0);
    const warehousesWithOil = warehouses.filter((w) => (w.currentOilVolume || 0) > 0).length;

    // Tính tổng quantity inventory
    const totalInventoryQuantity = inventories.reduce((sum, inv) => sum + (inv.quantity || 0), 0);

    // Format inventory list cho Supervisor (top 4 items)
    const inventoryControlData = inventories.slice(0, 4).map((inv) => ({
      id: inv.id,
      inventoryId: inv.inventoryId,
      name: inv.equipment.name,
      description: `${inv.warehouse.name}`,
      quantity: inv.quantity,
      status: inv.stockStatus || 'Active',
      lastUpdated: inv.lastUpdated,
    }));

    // Format oil transactions list cho Supervisor (top 4 items)
    const oilTransactionData = oilTransactions.slice(0, 4).map((tx) => ({
      id: tx.id,
      transactionId: tx.transactionId,
      title: `${tx.transactionType} - ${tx.quantity}L`,
      date: new Date(tx.createdAt).toLocaleDateString('vi-VN'),
      volume: tx.quantity,
      type: tx.transactionType,
      status: tx.status,
      createdAt: tx.createdAt,
    }));

    return {
      avgPressure: avgPressure !== null ? Math.round(avgPressure * 10) / 10 : null,
      avgTemperature: avgTemperature !== null ? Math.round(avgTemperature * 10) / 10 : null,
      pressureThreshold: thresholds.pressureLimit,
      temperatureThreshold: thresholds.tempLimit,

      activeEquipment: equipmentStatus.Active,
      totalEquipment: equipments.length,

      activeWarehouse: warehouseStatus.ACTIVE,
      totalWarehouse: warehouses.length,

      activeInstrument: instrumentStatus.Active,
      totalInstrument: instruments.length,

      equipmentStatusBreakdown: [
        { name: "Active", value: equipmentStatus.Active, color: "#22c55e" },
        { name: "Inactive", value: equipmentStatus.Inactive, color: "#ef4444" },
        { name: "Maintenance", value: equipmentStatus.Maintenance, color: "#eab308" },
      ],
      warehouseStatusBreakdown: [
        { name: "Active", value: warehouseStatus.ACTIVE, color: "#22c55e" },
        { name: "Maintenance", value: warehouseStatus.MAINTENANCE, color: "#eab308" },
      ],
      instrumentStatusBreakdown: [
        { name: "Active", value: instrumentStatus.Active, color: "#22c55e" },
        { name: "Inactive", value: instrumentStatus.Inactive, color: "#ef4444" },
        { name: "Maintenance", value: instrumentStatus.Maintenance, color: "#eab308" },
        { name: "Decommissioned", value: instrumentStatus.Decommissioned, color: "#6b7280" },
      ],

      recentIncidents,
      totalIncidents,
      resolvedIncidents,
      openIncidents: totalIncidents - resolvedIncidents,

      totalEngineers,
      engineersOnRig,
      engineersOnIncident,

      // Thêm dữ liệu mới cho Supervisor
      totalOilInSystem: Math.round(totalOilInSystem),
      warehousesWithOil,
      totalInventoryQuantity,
      inventoryControlData,
      oilTransactionData,
      latestAuditLogs: latestAuditLogs.map((log) => ({
        id: log.id,
        action: log.action,
        description: log.description,
        user: log.userName || log.userEmail || "System",
        entityType: log.entityType,
        entityName: log.entityName,
        createdAt: log.createdAt,
      })),
    };
  },

  async getEngineerDashboard(req) {
    const now = new Date();
    const twentyFourHoursAgo = getSeriesCutoffDate(24);
    const fortyEightHoursAgo = getSeriesCutoffDate(48);

    const [
      systemConfig,
      pressureIncidents,
      tempIncidents,
      equipments,
      recentOilTransactions,
      previousOilTransactions,
      latestAlert,
      waterCutConfig,
    ] = await Promise.all([
      prisma.systemConfig.findUnique({ where: { key: "INCIDENT_THRESHOLDS" } }),
      prisma.incident.findMany({
        where: { type: "PRESSURE_ANOMALY", currentReading: { not: null } },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { currentReading: true },
      }),
      prisma.incident.findMany({
        where: { type: "TEMPERATURE_ANOMALY", currentReading: { not: null } },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { currentReading: true },
      }),
      prisma.equipment.findMany({
        where: { isDeleted: false },
        select: { status: true },
      }),
      prisma.oilTransaction.findMany({
        where: {
          transactionType: "EXTRACTION",
          status: "COMPLETED",
          createdAt: { gte: twentyFourHoursAgo },
        },
        orderBy: { createdAt: "asc" },
        select: { quantity: true, createdAt: true },
      }),
      prisma.oilTransaction.findMany({
        where: {
          transactionType: "EXTRACTION",
          status: "COMPLETED",
          createdAt: { gte: fortyEightHoursAgo, lt: twentyFourHoursAgo },
        },
        select: { quantity: true },
      }),
      prisma.incident.findMany({
        where: {
          status: { not: "RESOLVED" },
          severity: { in: ["CRITICAL", "FATAL", "WARNING"] },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          incidentId: true,
          instrumentName: true,
          description: true,
          severity: true,
          status: true,
          type: true,
          createdAt: true,
        },
      }),
      prisma.systemConfig.findUnique({ where: { key: "WATER_CUT_PERCENT" } }),
    ]);

    const thresholds = parseIncidentThresholds(systemConfig?.value);

    const avgPressure = pressureIncidents.length
      ? pressureIncidents.reduce((sum, item) => sum + Number(item.currentReading || 0), 0) / pressureIncidents.length
      : null;
    const avgTemperature = tempIncidents.length
      ? tempIncidents.reduce((sum, item) => sum + Number(item.currentReading || 0), 0) / tempIncidents.length
      : null;

    const extractionLiters = recentOilTransactions.reduce(
      (sum, tx) => sum + Number(tx.quantity || 0),
      0
    );
    const previousExtractionLiters = previousOilTransactions.reduce(
      (sum, tx) => sum + Number(tx.quantity || 0),
      0
    );

    const oilOutputBbl = extractionLiters;
    const oilTrendPercent = previousExtractionLiters > 0
      ? ((extractionLiters - previousExtractionLiters) / previousExtractionLiters) * 100
      : null;

    const totalEquipment = equipments.length;
    const activeEquipment = equipments.filter((item) => item.status === "Active").length;
    const maintenanceEquipment = equipments.filter((item) => item.status === "Maintenance").length;
    const offlineEquipment = equipments.filter((item) => item.status === "Inactive").length;

    const parsedWaterCut = waterCutConfig?.value ? Number(waterCutConfig.value) : null;
    const waterCut = Number.isFinite(parsedWaterCut) ? parsedWaterCut : null;

    const stats = {
        avgPressure: avgPressure !== null ? round1(avgPressure) : null,
        pressureThreshold: thresholds.pressureLimit,
        pressureStatus:
          avgPressure !== null && avgPressure > thresholds.pressureLimit ? "Warning" : "Normal",

        avgTemperature: avgTemperature !== null ? round1(avgTemperature) : null,
        temperatureThreshold: thresholds.tempLimit,
        temperatureStatus:
          avgTemperature !== null && avgTemperature > thresholds.tempLimit ? "Critical" : "Normal",

        oilOutputBbl: round1(oilOutputBbl),
        oilTrendPercent: oilTrendPercent !== null ? round1(oilTrendPercent) : null,

        waterCut,
        waterCutStatus:
          waterCut === null ? "Unknown" : waterCut > 3 ? "Warning" : "Stable",
      };

    return {
      stats,
      oilFlowData: buildOilFlowSeries(recentOilTransactions, 6, 2),
      equipmentStatus: [
        { name: "Active", value: percentageFromCount(activeEquipment, totalEquipment), color: "#22c55e" },
        {
          name: "Maintenance",
          value: percentageFromCount(maintenanceEquipment, totalEquipment),
          color: "#eab308",
        },
        { name: "Offline", value: percentageFromCount(offlineEquipment, totalEquipment), color: "#ef4444" },
      ],
      activeAlerts: latestAlert.map(alert => ({
        id: alert.id,
        incidentId: alert.incidentId,
        title: `${alert.instrumentName} - ${alert.type?.replace(/_/g, " ")}`,
        description: alert.description,
        severity: alert.severity,
        status: alert.status,
        createdAt: alert.createdAt,
      })),
      generatedAt: now.toISOString(),

      avgPressure: stats.avgPressure,
      pressureThreshold: stats.pressureThreshold,
      pressureStatus: stats.pressureStatus,
      avgTemperature: stats.avgTemperature,
      temperatureThreshold: stats.temperatureThreshold,
      temperatureStatus: stats.temperatureStatus,
      oilOutputBbl: stats.oilOutputBbl,
      oilTrendPercent: stats.oilTrendPercent,
      waterCut: stats.waterCut,
      waterCutStatus: stats.waterCutStatus,
    };
  },
};
