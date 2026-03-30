import prisma from "../prisma/connect.prisma.js";
import { buildQueryPrisma } from "../common/helpers/build_query_prisma.js";
import { BadRequestException, NotFoundException } from "../common/helpers/exception.helper.js";
import { notificationService } from "./notification.service.js";
import { getIO } from "../common/socket/init.socket.js";

// ── Constants ────────────────────────────────────────────────────────────────
const VALID_TYPES = [
    "PRESSURE_ANOMALY",
    "TEMPERATURE_ANOMALY",
    "LEAKAGE",
    "EQUIPMENT_FAILURE",
    "SENSOR_MALFUNCTION",
];

const VALID_SEVERITIES = ["WARNING", "CRITICAL", "FATAL"];
const ACTIVE_INCIDENT_STATUSES = ["OPEN", "ACKNOWLEDGED", "PENDING_VERIFICATION", "IN_PROGRESS"];
const SUPERVISOR_RESPONSE_STATUSES = ["PENDING_VERIFICATION", "IN_PROGRESS", "RESOLVED"];
const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

// Severity order for sorting active alerts (higher = more severe)
const SEVERITY_ORDER = { FATAL: 3, CRITICAL: 2, WARNING: 1 };

const parseNumericValue = (val) => {
  if (val == null) return null;
  if (typeof val === 'number') return val;
  const num = parseFloat(String(val).replace(/[^0-9.\-]/g, ''));
  return isNaN(num) ? null : num;
};

const CONFIG_KEY = 'INCIDENT_THRESHOLDS';

const DEFAULT_THRESHOLDS = {
  pressureLimit: 120,
  tempLimit: 90,
};

const calculateStockStatus = (quantity) => {
    if (quantity >= 100) return "IN_STOCK";
    if (quantity >= 10) return "LOW";
    return "OUT_OF_STOCK";
};

const findWarehouseByIdentifier = async (identifier) => {
    if (!identifier) return null;
    const value = String(identifier).trim();
    if (!value) return null;

    if (/^WH-\d{3}$/i.test(value)) {
        return prisma.warehouse.findUnique({ where: { warehouseId: value.toUpperCase() } });
    }

    if (OBJECT_ID_REGEX.test(value)) {
        const byId = await prisma.warehouse.findUnique({ where: { id: value } });
        if (byId) return byId;
    }

    return prisma.warehouse.findUnique({ where: { warehouseId: value } });
};

const findEquipmentByIdentifier = async (identifier) => {
    if (!identifier) return null;
    const value = String(identifier).trim();
    if (!value) return null;

    if (/^EQ-\d{3}$/i.test(value)) {
        return prisma.equipment.findUnique({ where: { equipmentId: value.toUpperCase() } });
    }

    if (OBJECT_ID_REGEX.test(value)) {
        const byId = await prisma.equipment.findUnique({ where: { id: value } });
        if (byId) return byId;
    }

    return prisma.equipment.findUnique({ where: { equipmentId: value } });
};

export const incidentService = {
        //0. Engineer - My assigned tasks
        async getMyTasks(req, user) {
            const { page, pageSize, where, index } = buildQueryPrisma(req.query);

            where.acknowledgedById = user.id;

            if (req.query.status) {
                where.status = req.query.status;
            } else {
                where.status = { in: ["ACKNOWLEDGED", "PENDING_VERIFICATION", "IN_PROGRESS", "RESOLVED"] };
            }

            if (req.query.severity) {
                where.severity = req.query.severity;
            }

            const [items, totalItems] = await Promise.all([
                prisma.incident.findMany({
                    where,
                    orderBy: { createdAt: "desc" },
                    skip: index,
                    take: pageSize,
                }),
                prisma.incident.count({ where }),
            ]);

            return {
                items,
                pagination: {
                    page,
                    pageSize,
                    totalItems,
                    totalPages: Math.ceil(totalItems / pageSize),
                },
            };
        },

    //ID Generator
    async generateIncidentId() {
        const updated = await prisma.sequence.upsert({
            where: { name: "incident" },
            update: { value: { increment: 1 } },
            create: { name: "incident", value: 1 },
        });
        return `INC-${String(updated.value).padStart(3, "0")}`;
    },

    //1. Get All Incidents (with filters + pagination)
    async getAllIncidents(req) {
        const { page, pageSize, where, index } = buildQueryPrisma(req.query);

        // Override string fields for exact match (not contains)
        // buildQueryPrisma wraps strings with { contains }, but these need exact match
        if (req.query.status) {
            where.status = req.query.status;
        }
        if (req.query.severity) {
            where.severity = req.query.severity;
        }
        if (req.query.type) {
            where.type = req.query.type;
        }

        // incidentId and instrumentId: case-insensitive contains
        if (req.query.incidentId) {
            where.incidentId = {
                contains: req.query.incidentId,
                mode: 'insensitive'
            };
        }
        if (req.query.instrumentId) {
            where.instrumentId = {
                contains: req.query.instrumentId,
                mode: 'insensitive'
            };
        }

        // Date range filter
        if (req.query.startDate || req.query.endDate) {
            where.createdAt = {};
            if (req.query.startDate) where.createdAt.gte = new Date(req.query.startDate);
            if (req.query.endDate) where.createdAt.lte = new Date(req.query.endDate);
        }

        const [items, totalItems] = await Promise.all([
            prisma.incident.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip: index,
                take: pageSize,
            }),
            prisma.incident.count({ where }),
        ]);

        return {
            items,
            pagination: {
                page,
                pageSize,
                totalItems,
                totalPages: Math.ceil(totalItems / pageSize),
            },
        };
    },

    //2. Get Incident By ID
    async getIncidentById(id) {
        const incident = await prisma.incident.findUnique({ where: { id } });
        if (!incident) throw new NotFoundException("Incident not found");
        return incident;
    },

    //3. Create Incident
    async createIncident(data, user) {
        const {
            instrumentId,
            instrumentName,
            type,
            severity,
            description,
            currentReading,
            threshold,
        } = data;

        // Validation
        if (!instrumentId)   throw new BadRequestException("instrumentId is required");
        if (!instrumentName) throw new BadRequestException("instrumentName is required");
        if (!type)           throw new BadRequestException("type is required");
        if (!severity)       throw new BadRequestException("severity is required");
        if (!description)    throw new BadRequestException("description is required");

        if (!VALID_TYPES.includes(type)) {
            throw new BadRequestException(
                `Invalid type. Must be one of: ${VALID_TYPES.join(", ")}`
            );
        }
        if (!VALID_SEVERITIES.includes(severity)) {
            throw new BadRequestException(
                `Invalid severity. Must be one of: ${VALID_SEVERITIES.join(", ")}`
            );
        }
        if (description.trim().length < 5) {
            throw new BadRequestException("description must be at least 5 characters");
        }

        const incidentId    = await this.generateIncidentId();
        const createdByName = user?.fullName || "System Auto-Detection";
        const createdById   = user?.id       || null;

        const incident = await prisma.incident.create({
            data: {
                incidentId,
                instrumentId,
                instrumentName,
                type,
                severity,
                status: "OPEN",
                description,
                currentReading: currentReading ?? null,
                threshold:      threshold      ?? null,
                createdById,
                createdByName,
            },
        });

        const io = getIO();
        if (io) {
            io.emit("dashboard:new_incident", {
                incident: {
                    id: incident.id,
                    incidentId: incident.incidentId,
                    instrumentId: incident.instrumentId,
                    instrumentName: incident.instrumentName,
                    type: incident.type,
                    severity: incident.severity,
                    status: incident.status,
                    description: incident.description,
                    currentReading: incident.currentReading,
                    threshold: incident.threshold,
                    createdAt: incident.createdAt,
                },
                createdBy: createdByName,
                timestamp: new Date().toISOString(),
            });
        }

        return incident;
    },

    //4. Acknowledge Incident (Engineer)
    async acknowledgeIncident(id, user) {
        const incident = await prisma.incident.findUnique({ where: { id } });
        if (!incident) throw new NotFoundException("Incident not found");

        if (incident.status !== "OPEN") {
            throw new BadRequestException("Only OPEN incidents can be acknowledged");
        }

        const updated = await prisma.incident.update({
            where: { id },
            data: {
                status:              "ACKNOWLEDGED",
                acknowledgedAt:      new Date(),
                acknowledgedById:    user.id,
                acknowledgedByName:  user.fullName,
            },
        });

        return updated;
    },

    //4a. Engineer submits repair result for supervisor verification
    async submitRepair(id, data, user) {
        const { rootCause, repairNotes, equipment } = data || {};

        if (!rootCause || String(rootCause).trim().length < 3) {
            throw new BadRequestException("rootCause is required");
        }

        if (!repairNotes || String(repairNotes).trim().length < 10) {
            throw new BadRequestException("repairNotes is required (minimum 10 characters)");
        }

        const incident = await prisma.incident.findUnique({ where: { id } });
        if (!incident) throw new NotFoundException("Incident not found");

        if (incident.status !== "ACKNOWLEDGED") {
            throw new BadRequestException("Only ACKNOWLEDGED incidents can be submitted for verification");
        }

        if (!incident.acknowledgedById || incident.acknowledgedById !== user.id) {
            throw new BadRequestException("You are not assigned to this incident");
        }

        const rawEquipmentList = Array.isArray(equipment) ? equipment : [];
        const requestedEquipment = [];

        for (const item of rawEquipmentList) {
            const warehouseRef = String(item?.warehouse || "").trim();
            const equipmentRef = String(item?.equipment || "").trim();
            const qty = Number(item?.qty);

            // Ignore untouched default row.
            if (!warehouseRef && !equipmentRef) {
                continue;
            }

            if (!warehouseRef || !equipmentRef) {
                throw new BadRequestException("Each equipment entry must include both warehouse and equipment");
            }

            if (!Number.isInteger(qty) || qty <= 0) {
                throw new BadRequestException("Equipment quantity must be a positive integer");
            }

            requestedEquipment.push({
                warehouseRef,
                equipmentRef,
                qty,
            });
        }

        const aggregatedMap = new Map();

        for (const item of requestedEquipment) {
            const warehouse = await findWarehouseByIdentifier(item.warehouseRef);
            if (!warehouse) {
                throw new NotFoundException(`Warehouse not found: ${item.warehouseRef}`);
            }

            const equipmentItem = await findEquipmentByIdentifier(item.equipmentRef);
            if (!equipmentItem) {
                throw new NotFoundException(`Equipment not found: ${item.equipmentRef}`);
            }

            const key = `${warehouse.id}:${equipmentItem.id}`;
            if (!aggregatedMap.has(key)) {
                aggregatedMap.set(key, {
                    warehouse,
                    equipment: equipmentItem,
                    warehouseRef: warehouse.warehouseId || warehouse.id,
                    equipmentRef: equipmentItem.equipmentId || equipmentItem.id,
                    qty: 0,
                });
            }

            aggregatedMap.get(key).qty += item.qty;
        }

        const aggregatedEquipment = Array.from(aggregatedMap.values());

        for (const item of aggregatedEquipment) {
            const inventoryRecord = await prisma.inventory.findUnique({
                where: {
                    warehouseId_equipmentId: {
                        warehouseId: item.warehouse.id,
                        equipmentId: item.equipment.id,
                    },
                },
            });

            if (!inventoryRecord) {
                throw new NotFoundException(
                    `Inventory not found for ${item.equipment.name} in ${item.warehouse.name}`
                );
            }

            if (inventoryRecord.quantity < item.qty) {
                throw new BadRequestException(
                    `Insufficient stock for ${item.equipment.name} in ${item.warehouse.name}. Available: ${inventoryRecord.quantity}, requested: ${item.qty}`
                );
            }

            item.inventory = inventoryRecord;
        }

        for (const item of aggregatedEquipment) {
            const newQty = item.inventory.quantity - item.qty;

            await prisma.inventory.update({
                where: { id: item.inventory.id },
                data: {
                    quantity: newQty,
                    stockStatus: calculateStockStatus(newQty),
                },
            });

            await prisma.inventoryLedger.create({
                data: {
                    inventoryId: item.inventory.id,
                    movementType: "DISPATCH",
                    quantity: item.qty,
                    destination: `INCIDENT:${incident.incidentId || incident.id}`,
                    receiverId: user.id,
                    notes: `Used for incident repair submission by ${user.fullName}`,
                    dateDispatched: new Date(),
                },
            });

            await prisma.equipment.update({
                where: { id: item.equipment.id },
                data: {
                    quantity: { decrement: item.qty },
                },
            });
        }

        const equipmentList = aggregatedEquipment.map((item) => ({
            warehouse: item.warehouseRef,
            warehouseName: item.warehouse.name,
            equipment: item.equipmentRef,
            equipmentCode: item.equipment.equipmentId,
            equipmentName: item.equipment.name,
            qty: item.qty,
        }));

        const actionTaken = JSON.stringify({
            submittedBy: user.fullName,
            submittedAt: new Date().toISOString(),
            rootCause: String(rootCause).trim(),
            repairNotes: String(repairNotes).trim(),
            equipment: equipmentList,
        });

        const updated = await prisma.incident.update({
            where: { id },
            data: {
                status: "PENDING_VERIFICATION",
                actionTaken,
                resolvedAt: null,
                resolvedById: null,
                resolvedByName: null,
            },
        });

        const supervisors = await prisma.user.findMany({
            where: {
                role: { name: { in: ["Supervisor", "Admin"] } },
                isActive: true,
            },
            select: { id: true },
        });

        const recipientIds = supervisors.map((item) => item.id);
        if (recipientIds.length > 0) {
            await notificationService.createBulkNotifications({
                recipientIds,
                title: "Incident Awaiting Verification",
                message: `${user.fullName} submitted repair for ${incident.incidentId || incident.id} (${incident.instrumentName}). Please verify and resolve.`,
                type: "INFO",
                category: "INCIDENT",
                relatedId: incident.id,
                link: "/action-approval",
                createdBy: user.id,
            });
        }

        return updated;
    },

    //4b. Get Available Engineers (prioritized for assignment)
    async getAvailableEngineers(incidentId) {
        const incident = await prisma.incident.findUnique({ where: { id: incidentId } });
        if (!incident) throw new NotFoundException("Incident not found");

        // Lấy Instrument (ObjectId) từ instrumentId string (INS-xxx)
        const instrument = await prisma.instrument.findFirst({
            where: {
                OR: [
                    { instrumentId: incident.instrumentId },
                    { id: /^[a-fA-F0-9]{24}$/.test(incident.instrumentId) ? incident.instrumentId : undefined },
                ].filter(Boolean),
                isDeleted: false,
            },
            select: { id: true, instrumentId: true, name: true },
        });

        // Lấy danh sách Engineer đang assign cho Instrument này
        const assignedEngineerIds = new Set();
        if (instrument) {
            const assignments = await prisma.instrumentEngineer.findMany({
                where: { instrumentId: instrument.id },
                select: { engineerId: true },
            });
            assignments.forEach((a) => assignedEngineerIds.add(a.engineerId));
        }

        // Lấy danh sách Engineer đang handle incident active (OPEN/ACKNOWLEDGED/IN_PROGRESS)
        const busyIncidents = await prisma.incident.findMany({
            where: {
                status: { in: ACTIVE_INCIDENT_STATUSES },
                acknowledgedById: { not: null },
            },
            select: { acknowledgedById: true },
        });
        const busyEngineerIds = new Set(busyIncidents.map((i) => i.acknowledgedById));

        // Lấy tất cả Engineer active
        const engineers = await prisma.user.findMany({
            where: {
                role: { name: "Engineer" },
                isActive: true,
                status: "ACTIVE",
            },
            select: {
                id: true,
                fullName: true,
                email: true,
            },
        });

        // Phân loại và sắp xếp ưu tiên
        const prioritized = engineers.map((eng) => {
            const isAssignedToRig = assignedEngineerIds.has(eng.id);
            const isBusy = busyEngineerIds.has(eng.id);
            // Priority: 1 = assigned to rig + free, 2 = free, 3 = assigned to rig + busy, 4 = busy
            let priority = 4;
            if (isAssignedToRig && !isBusy) priority = 1;
            else if (!isAssignedToRig && !isBusy) priority = 2;
            else if (isAssignedToRig && isBusy) priority = 3;

            return {
                id: eng.id,
                fullName: eng.fullName,
                email: eng.email,
                isAssignedToRig,
                isBusy,
                priority,
            };
        });

        prioritized.sort((a, b) => a.priority - b.priority);

        return {
            incidentId: incident.id,
            instrumentId: incident.instrumentId,
            instrumentName: incident.instrumentName,
            engineers: prioritized,
        };
    },

    //4c. Assign Engineer to Incident (Supervisor)
    async assignEngineerToIncident(incidentId, data, user) {
        const { engineerId } = data;
        if (!engineerId) throw new BadRequestException("engineerId is required");

        const incident = await prisma.incident.findUnique({ where: { id: incidentId } });
        if (!incident) throw new NotFoundException("Incident not found");

        if (incident.status === "RESOLVED") {
            throw new BadRequestException("Cannot assign engineer to a resolved incident");
        }
        if (incident.acknowledgedById) {
            throw new BadRequestException("This incident already has an assigned engineer");
        }

        // Validate engineer
        const engineer = await prisma.user.findUnique({
            where: { id: engineerId },
            include: { role: true },
        });
        if (!engineer) throw new NotFoundException("Engineer not found");
        if (engineer.role.name !== "Engineer") {
            throw new BadRequestException("Selected user is not an Engineer");
        }

        const updated = await prisma.incident.update({
            where: { id: incidentId },
            data: {
                status:             "ACKNOWLEDGED",
                acknowledgedAt:     new Date(),
                acknowledgedById:   engineer.id,
                acknowledgedByName: engineer.fullName,
            },
        });

        // Notification cho Engineer được chỉ định
        await notificationService.createBulkNotifications({
            recipientIds: [engineer.id],
            title: "Incident Assigned to You",
            message: `Supervisor ${user.fullName} has assigned you to handle incident ${incident.incidentId || incident.id} on ${incident.instrumentName} (${incident.instrumentId}). Severity: ${incident.severity}.`,
            type: incident.severity === "FATAL" ? "ERROR" : incident.severity === "CRITICAL" ? "WARNING" : "INFO",
            category: "INCIDENT",
            relatedId: incident.id,
            link: "/realtime-alerts",
            createdBy: user.id,
        });

        // Socket event cho real-time sync
        const io = getIO();
        if (io) {
            io.emit("engineer_assigned_to_incident", {
                incidentId: incident.id,
                engineerId: engineer.id,
                engineerName: engineer.fullName,
                assignedBy: user.fullName,
                timestamp: new Date().toISOString(),
            });
        }

        return updated;
    },

    // 5. Respond to Incident (Supervisor)
    async respondToIncident(id, data, user) {
        const { status } = data;

        // --- Validation ---
        if (!status || !SUPERVISOR_RESPONSE_STATUSES.includes(status)) {
            throw new BadRequestException(
                "status must be PENDING_VERIFICATION, IN_PROGRESS or RESOLVED"
            );
        }

        const incident = await prisma.incident.findUnique({ where: { id } });
        if (!incident) throw new NotFoundException("Incident not found");

        if (incident.status === "RESOLVED") {
            throw new BadRequestException("Cannot respond to a resolved incident");
        }

        // Supervisor response only updates workflow state and keeps engineer actionTaken intact.
        const updateData = { status };

        if (status === "RESOLVED") {
            updateData.resolvedAt      = new Date();
            updateData.resolvedById    = user.id;
            updateData.resolvedByName  = user.fullName;
        }

        const updated = await prisma.incident.update({
            where: { id },
            data: updateData,
        });

        //Recovery: Khi RESOLVED → kiểm tra Instrument có cần về Active không
        if (status === "RESOLVED" && incident.instrumentId) {
            this._recoverInstrumentStatus(incident.instrumentId)
                .catch((err) => console.error('[IncidentResolve] Instrument recovery failed:', err));
        }

        // if (status === "RESOLVED" && incident.instrumentId) {
        //     this._rescanAfterResolve(incident, user)
        //         .catch((err) => console.error('[IncidentRescan] Post-resolve scan failed:', err));
        // }

        return updated;
    },

    async _recoverInstrumentStatus(instrumentIdStr) {
        const instrument = await prisma.instrument.findFirst({
            where: {
                OR: [
                    { instrumentId: instrumentIdStr },
                    { id: /^[a-fA-F0-9]{24}$/.test(instrumentIdStr) ? instrumentIdStr : undefined },
                ].filter(Boolean),
                isDeleted: false,
            },
            select: { id: true, instrumentId: true, status: true },
        });

        if (!instrument || instrument.status !== 'Maintenance') return;

        const remainingActive = await prisma.incident.count({
            where: {
                instrumentId: instrument.instrumentId,
                status: { in: ACTIVE_INCIDENT_STATUSES },
            },
        });

        if (remainingActive === 0) {
            await prisma.instrument.update({
                where: { id: instrument.id },
                data: { status: 'Active' },
            });
        }
    },

    async reconcileInstrumentStatuses() {
        const maintenanceInstruments = await prisma.instrument.findMany({
            where: { status: 'Maintenance', isDeleted: false },
            select: { id: true, instrumentId: true, name: true },
        });

        if (maintenanceInstruments.length === 0) return;

        let recoveredCount = 0;

        for (const ins of maintenanceInstruments) {
            const activeIncidentCount = await prisma.incident.count({
                where: {
                    instrumentId: ins.instrumentId,
                    status: { in: ACTIVE_INCIDENT_STATUSES },
                },
            });

            if (activeIncidentCount === 0) {
                await prisma.instrument.update({
                    where: { id: ins.id },
                    data: { status: 'Active' },
                });
                recoveredCount++;
                console.log(`[StartupCheck] ${ins.instrumentId} (${ins.name}): Maintenance → Active (no active incidents)`);
            }
        }

        if (recoveredCount > 0) {
            console.log(`[StartupCheck] Recovered ${recoveredCount}/${maintenanceInstruments.length} instruments from Maintenance → Active`);
        }
    },

    async _rescanAfterResolve(resolvedIncident, user) {
        const { instrumentId } = resolvedIncident;

        // Lấy threshold hiện tại
        const configRow = await prisma.systemConfig.findUnique({ where: { key: CONFIG_KEY } });
        const thresholds = configRow ? JSON.parse(configRow.value) : DEFAULT_THRESHOLDS;
        const { pressureLimit, tempLimit } = thresholds;

        // Lấy Instrument
        const instrument = await prisma.instrument.findFirst({
            where: { instrumentId, isDeleted: false },
            select: { id: true, instrumentId: true, name: true, status: true },
        });
        if (!instrument) return;

        // Lấy tất cả Equipment thuộc Instrument này
        const equipments = await prisma.equipment.findMany({
            where: {
                instrumentId: instrument.id,
                isDeleted: false,
                status: { not: 'Inactive' },
            },
            select: { equipmentId: true, name: true, specifications: true },
        });

        // Kiểm tra readings vượt ngưỡng
        const violations = [];
        for (const eq of equipments) {
            if (!eq.specifications) continue;
            const specs = typeof eq.specifications === 'string'
                ? JSON.parse(eq.specifications) : eq.specifications;

            const pressure    = parseNumericValue(specs.pressure);
            const temperature = parseNumericValue(specs.temperature);

            if (pressure !== null && pressure > pressureLimit) {
                violations.push({ type: 'PRESSURE_ANOMALY', reading: pressure, limit: pressureLimit, eq });
            }
            if (temperature !== null && temperature > tempLimit) {
                violations.push({ type: 'TEMPERATURE_ANOMALY', reading: temperature, limit: tempLimit, eq });
            }
        }

        // Kiểm tra incident active còn lại (ngoài incident vừa resolve)
        const remainingActive = await prisma.incident.findMany({
            where: {
                instrumentId,
                status: { in: ACTIVE_INCIDENT_STATUSES },
            },
            select: { type: true },
        });
        const activeTypes = new Set(remainingActive.map((i) => i.type));

        // Tạo incident mới cho từng vi phạm chưa có incident active cùng type
        for (const v of violations) {
            if (activeTypes.has(v.type)) continue;
            activeTypes.add(v.type);

            const ratio = v.reading / v.limit;
            const severity = ratio >= 1.5 ? 'FATAL' : ratio >= 1.2 ? 'CRITICAL' : 'WARNING';

            try {
                await this.createIncident(
                    {
                        instrumentId,
                        instrumentName: instrument.name,
                        type: v.type,
                        severity,
                        description: `Auto-detected after resolve: ${v.eq.name} (${v.eq.equipmentId}) reading ${v.reading} still exceeds threshold ${v.limit}.`,
                        currentReading: v.reading,
                        threshold: v.limit,
                    },
                    { id: user.id, fullName: 'System Re-scan' }
                );
            } catch (err) {
                console.error(`[IncidentRescan] Failed to create incident for ${instrumentId}:`, err.message);
            }
        }

        // Nếu không còn vi phạm VÀ không còn incident active → chuyển về Active
        if (violations.length === 0 && remainingActive.length === 0) {
            if (instrument.status === 'Maintenance') {
                await prisma.instrument.update({
                    where: { id: instrument.id },
                    data: { status: 'Active' },
                });
            }
        }
    },

    //6. Active Alerts
    async getActiveAlerts() {
        const items = await prisma.incident.findMany({
            where: { status: { in: ["OPEN", "ACKNOWLEDGED"] } },
            orderBy: { createdAt: "desc" },
        });

        // Sort by severity desc, then createdAt desc
        items.sort((a, b) => {
            const severityDiff =
                (SEVERITY_ORDER[b.severity] || 0) - (SEVERITY_ORDER[a.severity] || 0);
            if (severityDiff !== 0) return severityDiff;
            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        const hasHighSeverity = items.some(
            (i) => i.severity === "CRITICAL" || i.severity === "FATAL"
        );

        return {
            items,
            count: items.length,
            hasHighSeverity,
        };
    },

    //7. Manual Fault Report (Supervisor only)
    async reportManualIncident(data, user) {
        const {
            instrumentId,
            instrumentName,
            type,
            severity,
            description,
        } = data;

        if (!instrumentId)   throw new BadRequestException("instrumentId is required");
        if (!instrumentName) throw new BadRequestException("instrumentName is required");
        if (!type)           throw new BadRequestException("type is required");
        if (!severity)       throw new BadRequestException("severity is required");
        if (!description)    throw new BadRequestException("description is required");

        if (!VALID_TYPES.includes(type)) {
            throw new BadRequestException(
                `Invalid type. Must be one of: ${VALID_TYPES.join(", ")}`
            );
        }
        if (!VALID_SEVERITIES.includes(severity)) {
            throw new BadRequestException(
                `Invalid severity. Must be one of: ${VALID_SEVERITIES.join(", ")}`
            );
        }
        if (description.trim().length < 10) {
            throw new BadRequestException("Description must be at least 10 characters for manual reports");
        }

        // Kiểm tra instrument tồn tại
        const instrument = await prisma.instrument.findFirst({
            where: {
              OR: [
                { instrumentId },
                { id: /^[a-fA-F0-9]{24}$/.test(instrumentId) ? instrumentId : undefined },
              ].filter(Boolean),
              isDeleted: false,
            },
        });

        if (!instrument) {
            throw new NotFoundException("Instrument not found");
        }

        const incidentId    = await this.generateIncidentId();
        const createdByName = user?.fullName || "Unknown";
        const createdById   = user?.id       || null;

        const incident = await prisma.incident.create({
            data: {
                incidentId,
                instrumentId: instrument.instrumentId,
                instrumentName: instrument.name,
                type,
                severity,
                status: "OPEN",
                description: `[Manual Report] ${description}`,
                currentReading: null,
                threshold:      null,
                createdById,
                createdByName,
            },
        });

        // Chuyển Instrument sang Maintenance nếu chưa phải
        if (instrument.status !== 'Maintenance' && instrument.status !== 'Decommissioned') {
            await prisma.instrument.update({
                where: { id: instrument.id },
                data: { status: 'Maintenance' },
            });
        }

        //Notification cho Supervisor & Engineer
        const recipients = await prisma.user.findMany({
            where: {
                role: { name: { in: ['Supervisor', 'Engineer', 'Admin'] } },
                isActive: true,
            },
            select: { id: true },
        });

        const recipientIds = recipients.map((u) => u.id);

        if (recipientIds.length > 0) {
            await notificationService.createBulkNotifications({
                recipientIds,
                title: 'Manual Fault Report',
                message: `${createdByName} reported a fault on ${instrument.name} (${instrument.instrumentId}). Severity: ${severity}. Incident ${incidentId} created — pending review.`,
                type: severity === 'FATAL' ? 'ERROR' : severity === 'CRITICAL' ? 'WARNING' : 'INFO',
                category: 'INCIDENT',
                relatedId: incident.id,
                link: '/realtime-alerts',
                createdBy: createdById,
            });
        }

        //Socket event cho real-time sync
        const io = getIO();
        if (io) {
            io.emit('manual_fault_reported', {
                incident: {
                    id: incident.id,
                    incidentId,
                    instrumentId: instrument.instrumentId,
                    instrumentName: instrument.name,
                    type,
                    severity,
                    status: 'OPEN',
                },
                reportedBy: createdByName,
                timestamp: new Date().toISOString(),
            });
        }

        return incident;
    },
};
