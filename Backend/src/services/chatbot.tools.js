import { tool } from '@langchain/core/tools';
import prisma from '../prisma/connect.prisma.js';
import { z } from 'zod';
import {
    MAX_RECENT_LIMIT,
    createSafeToolResponse,
    extractRecentDays,
    extractLimit,
    extractUserStatus,
    summarizeByKey,
    toSafeNumber,
} from './chatbot-tools/shared.js';
import { buildUserDomainTools } from './chatbot-tools/user.tools.js';
import { buildIncidentDomainTools } from './chatbot-tools/incident.tools.js';
import { buildInventoryDomainTools } from './chatbot-tools/inventory.tools.js';
import { buildOilDomainTools } from './chatbot-tools/oil.tools.js';
import { buildRoleDomainTools } from './chatbot-tools/role.tools.js';

const getSystemOverview = async ({ userId }) => {
    const [
        totalUsers,
        activeUsers,
        totalEquipments,
        activeEquipments,
        maintenanceEquipments,
        totalInstruments,
        activeInstruments,
        totalWarehouses,
        activeWarehouses,
        totalIncidents,
        openIncidents,
        resolvedIncidents,
        unreadNotifications,
    ] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { status: 'ACTIVE', isActive: true } }),
        prisma.equipment.count({ where: { isDeleted: false } }),
        prisma.equipment.count({ where: { isDeleted: false, status: 'Active' } }),
        prisma.equipment.count({ where: { isDeleted: false, status: 'Maintenance' } }),
        prisma.instrument.count({ where: { isDeleted: false } }),
        prisma.instrument.count({ where: { isDeleted: false, status: 'Active' } }),
        prisma.warehouse.count(),
        prisma.warehouse.count({ where: { status: 'ACTIVE' } }),
        prisma.incident.count(),
        prisma.incident.count({ where: { status: { in: ['OPEN', 'ACKNOWLEDGED', 'IN_PROGRESS'] } } }),
        prisma.incident.count({ where: { status: 'RESOLVED' } }),
        prisma.notification.count({ where: { recipientId: userId, isRead: false } }),
    ]);

    return {
        totalUsers,
        activeUsers,
        totalEquipments,
        activeEquipments,
        maintenanceEquipments,
        totalInstruments,
        activeInstruments,
        totalWarehouses,
        activeWarehouses,
        totalIncidents,
        openIncidents,
        resolvedIncidents,
        unreadNotifications,
        generatedAt: new Date().toISOString(),
    };
};

const getEquipmentSummary = async ({ limit }) => {
    const [totalEquipments, equipments] = await Promise.all([
        prisma.equipment.count({ where: { isDeleted: false } }),
        prisma.equipment.findMany({
            where: { isDeleted: false },
            orderBy: { updatedAt: 'desc' },
            take: limit,
            select: {
                equipmentId: true,
                name: true,
                status: true,
                location: true,
                quantity: true,
                nextMaintenanceDate: true,
                updatedAt: true,
            },
        }),
    ]);

    const statusBreakdown = summarizeByKey(equipments, 'status');
    const upcomingMaintenance = equipments
        .filter((item) => item.nextMaintenanceDate)
        .sort((a, b) => new Date(a.nextMaintenanceDate).getTime() - new Date(b.nextMaintenanceDate).getTime())
        .slice(0, limit);

    return {
        totalEquipments,
        statusBreakdown,
        recentEquipments: equipments,
        upcomingMaintenance,
        generatedAt: new Date().toISOString(),
    };
};

const getInstrumentSummary = async ({ limit }) => {
    const instruments = await prisma.instrument.findMany({
        where: { isDeleted: false },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        select: {
            instrumentId: true,
            name: true,
            status: true,
            location: true,
            tankCapacity: true,
            currentOilVolume: true,
            updatedAt: true,
        },
    });

    const totals = instruments.reduce(
        (acc, item) => {
            acc.totalTankCapacity += Number(item.tankCapacity || 0);
            acc.totalCurrentOilVolume += Number(item.currentOilVolume || 0);
            return acc;
        },
        { totalTankCapacity: 0, totalCurrentOilVolume: 0 }
    );

    return {
        totalInstruments: instruments.length,
        statusBreakdown: summarizeByKey(instruments, 'status'),
        totalTankCapacity: Math.round(totals.totalTankCapacity * 100) / 100,
        totalCurrentOilVolume: Math.round(totals.totalCurrentOilVolume * 100) / 100,
        recentInstruments: instruments,
        generatedAt: new Date().toISOString(),
    };
};

const getWarehouseOilSummary = async ({ limit }) => {
    const warehouses = await prisma.warehouse.findMany({
        orderBy: { updatedAt: 'desc' },
        take: limit,
        select: {
            warehouseId: true,
            name: true,
            location: true,
            status: true,
            oilCapacity: true,
            currentOilVolume: true,
            updatedAt: true,
        },
    });

    const totals = warehouses.reduce(
        (acc, item) => {
            acc.totalOilCapacity += Number(item.oilCapacity || 0);
            acc.totalCurrentOilVolume += Number(item.currentOilVolume || 0);
            return acc;
        },
        { totalOilCapacity: 0, totalCurrentOilVolume: 0 }
    );

    return {
        totalWarehouses: warehouses.length,
        statusBreakdown: summarizeByKey(warehouses, 'status'),
        totalOilCapacity: Math.round(totals.totalOilCapacity * 100) / 100,
        totalCurrentOilVolume: Math.round(totals.totalCurrentOilVolume * 100) / 100,
        recentWarehouses: warehouses,
        generatedAt: new Date().toISOString(),
    };
};

const getMyNotifications = async ({ userId, limit }) => {
    const [unreadCount, items] = await Promise.all([
        prisma.notification.count({ where: { recipientId: userId, isRead: false } }),
        prisma.notification.findMany({
            where: { recipientId: userId },
            orderBy: { createdAt: 'desc' },
            take: limit,
            select: {
                title: true,
                message: true,
                type: true,
                category: true,
                isRead: true,
                createdAt: true,
            },
        }),
    ]);

    return {
        unreadCount,
        recentNotifications: items,
        generatedAt: new Date().toISOString(),
    };
};

const buildCoreDomainTools = ({ userId, defaultLimit, safeToolResponse }) => [
    tool(async () => safeToolResponse('getSystemOverview', {}, () => getSystemOverview({ userId })), {
        name: 'get_system_overview',
        description: 'Lay thong tin tong quan he thong: user, thiet bi, su co, thong bao.',
        schema: z.object({}),
    }),
    tool(
        async ({ limit }) => {
            const args = { limit: toSafeNumber(limit, defaultLimit, 1, MAX_RECENT_LIMIT) };
            return safeToolResponse('getEquipmentSummary', args, () => getEquipmentSummary(args));
        },
        {
            name: 'get_equipment_summary',
            description: 'Lay tong hop tinh trang thiet bi va lich bao tri gan nhat.',
            schema: z.object({
                limit: z.number().int().min(1).max(MAX_RECENT_LIMIT).optional(),
            }),
        }
    ),
    tool(
        async ({ limit }) => {
            const args = { limit: toSafeNumber(limit, defaultLimit, 1, MAX_RECENT_LIMIT) };
            return safeToolResponse('getInstrumentSummary', args, () => getInstrumentSummary(args));
        },
        {
            name: 'get_instrument_summary',
            description: 'Lay tong hop trang thai gian khoan/instrument va san luong hien tai.',
            schema: z.object({
                limit: z.number().int().min(1).max(MAX_RECENT_LIMIT).optional(),
            }),
        }
    ),
    tool(
        async ({ limit }) => {
            const args = { limit: toSafeNumber(limit, defaultLimit, 1, MAX_RECENT_LIMIT) };
            return safeToolResponse('getWarehouseOilSummary', args, () => getWarehouseOilSummary(args));
        },
        {
            name: 'get_warehouse_oil_summary',
            description: 'Lay tong hop suc chua kho dau va luong dau hien tai.',
            schema: z.object({
                limit: z.number().int().min(1).max(MAX_RECENT_LIMIT).optional(),
            }),
        }
    ),
    tool(
        async ({ limit }) => {
            const args = { limit: toSafeNumber(limit, defaultLimit, 1, MAX_RECENT_LIMIT) };
            return safeToolResponse('getMyNotifications', args, () =>
                getMyNotifications({
                    userId,
                    limit: args.limit,
                })
            );
        },
        {
            name: 'get_my_notifications',
            description: 'Lay thong bao cua user hien tai, bao gom so luong chua doc.',
            schema: z.object({
                limit: z.number().int().min(1).max(MAX_RECENT_LIMIT).optional(),
            }),
        }
    ),
];

export const createLangChainTools = ({ userId, requester, message }) => {
    const defaultDays = extractRecentDays(message);
    const defaultLimit = extractLimit(message);
    const defaultStatus = extractUserStatus(message) || 'INACTIVE';
    const safeToolResponse = createSafeToolResponse();

    return [
        ...buildCoreDomainTools({ userId, defaultLimit, safeToolResponse }),
        ...buildUserDomainTools({
            requester,
            message,
            defaultLimit,
            defaultStatus,
            safeToolResponse,
        }),
        ...buildRoleDomainTools({
            requester,
            message,
            safeToolResponse,
        }),
        ...buildIncidentDomainTools({
            defaultDays,
            defaultLimit,
            safeToolResponse,
        }),
        ...buildInventoryDomainTools({
            defaultLimit,
            safeToolResponse,
        }),
        ...buildOilDomainTools({
            defaultDays,
            defaultLimit,
            safeToolResponse,
        }),
    ];
};
