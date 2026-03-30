import { tool } from '@langchain/core/tools';
import prisma from '../../prisma/connect.prisma.js';
import { z } from 'zod';
import { MAX_RECENT_LIMIT, summarizeByKey, toSafeNumber } from './shared.js';

const getOilTransactionSummary = async ({ days, limit }) => {
    const now = Date.now();
    const since = new Date(now - days * 24 * 60 * 60 * 1000);

    const transactions = await prisma.oilTransaction.findMany({
        where: {
            createdAt: {
                gte: since,
            },
        },
        orderBy: { createdAt: 'desc' },
        select: {
            transactionId: true,
            transactionType: true,
            oilType: true,
            quantity: true,
            status: true,
            createdAt: true,
        },
    });

    const totalVolume = transactions.reduce((acc, item) => acc + Number(item.quantity || 0), 0);

    return {
        windowDays: days,
        totalTransactions: transactions.length,
        totalVolume: Math.round(totalVolume * 100) / 100,
        byType: summarizeByKey(transactions, 'transactionType'),
        byStatus: summarizeByKey(transactions, 'status'),
        recentTransactions: transactions.slice(0, limit),
        generatedAt: new Date().toISOString(),
    };
};

export const buildOilDomainTools = ({ defaultDays, defaultLimit, safeToolResponse }) => [
    tool(
        async ({ days, limit }) => {
            const args = {
                days: toSafeNumber(days, defaultDays, 1, 365),
                limit: toSafeNumber(limit, defaultLimit, 1, MAX_RECENT_LIMIT),
            };
            return safeToolResponse('getOilTransactionSummary', args, () => getOilTransactionSummary(args));
        },
        {
            name: 'get_oil_transaction_summary',
            description: 'Lay tong hop giao dich dau khi theo thoi gian, loai va trang thai.',
            schema: z.object({
                days: z.number().int().min(1).max(365).optional(),
                limit: z.number().int().min(1).max(MAX_RECENT_LIMIT).optional(),
            }),
        }
    ),
];
