import { tool } from '@langchain/core/tools';
import prisma from '../../prisma/connect.prisma.js';
import { z } from 'zod';
import { MAX_RECENT_LIMIT, summarizeByKey, toSafeNumber } from './shared.js';

const getIncidentSummary = async ({ days, limit }) => {
    const now = Date.now();
    const since = new Date(now - days * 24 * 60 * 60 * 1000);

    const incidents = await prisma.incident.findMany({
        where: {
            createdAt: {
                gte: since,
            },
        },
        orderBy: { createdAt: 'desc' },
        select: {
            incidentId: true,
            instrumentName: true,
            type: true,
            severity: true,
            status: true,
            description: true,
            createdAt: true,
        },
    });

    return {
        windowDays: days,
        totalIncidents: incidents.length,
        bySeverity: summarizeByKey(incidents, 'severity'),
        byStatus: summarizeByKey(incidents, 'status'),
        byType: summarizeByKey(incidents, 'type'),
        recentIncidents: incidents.slice(0, limit),
        generatedAt: new Date().toISOString(),
    };
};

export const buildIncidentDomainTools = ({ defaultDays, defaultLimit, safeToolResponse }) => [
    tool(
        async ({ days, limit }) => {
            const args = {
                days: toSafeNumber(days, defaultDays, 1, 365),
                limit: toSafeNumber(limit, defaultLimit, 1, MAX_RECENT_LIMIT),
            };
            return safeToolResponse('getIncidentSummary', args, () => getIncidentSummary(args));
        },
        {
            name: 'get_incident_summary',
            description: 'Lay thong ke su co theo khoang thoi gian va danh sach su co gan day.',
            schema: z.object({
                days: z.number().int().min(1).max(365).optional(),
                limit: z.number().int().min(1).max(MAX_RECENT_LIMIT).optional(),
            }),
        }
    ),
];
