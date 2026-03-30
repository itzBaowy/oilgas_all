import { tool } from '@langchain/core/tools';
import prisma from '../../prisma/connect.prisma.js';
import { z } from 'zod';
import { MAX_RECENT_LIMIT, toSafeNumber } from './shared.js';

const getInventoryAlerts = async ({ limit }) => {
    const items = await prisma.inventory.findMany({
        where: {
            stockStatus: {
                in: ['LOW', 'OUT_OF_STOCK'],
            },
        },
        orderBy: [{ stockStatus: 'desc' }, { updatedAt: 'desc' }],
        take: limit,
        select: {
            quantity: true,
            stockStatus: true,
            updatedAt: true,
            equipment: {
                select: {
                    name: true,
                    equipmentId: true,
                },
            },
            warehouse: {
                select: {
                    name: true,
                    location: true,
                },
            },
        },
    });

    return {
        totalAlerts: items.length,
        alerts: items,
        generatedAt: new Date().toISOString(),
    };
};

export const buildInventoryDomainTools = ({ defaultLimit, safeToolResponse }) => [
    tool(
        async ({ limit }) => {
            const args = { limit: toSafeNumber(limit, defaultLimit, 1, MAX_RECENT_LIMIT) };
            return safeToolResponse('getInventoryAlerts', args, () => getInventoryAlerts(args));
        },
        {
            name: 'get_inventory_alerts',
            description: 'Lay canh bao ton kho thap hoac het hang.',
            schema: z.object({
                limit: z.number().int().min(1).max(MAX_RECENT_LIMIT).optional(),
            }),
        }
    ),
];
