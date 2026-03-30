import prisma from '../prisma/connect.prisma.js';
import { buildQueryPrisma } from '../common/helpers/build_query_prisma.js';
import { generateApiLogsPdfBuffer } from '../common/helpers/pdf.helper.js';
import { generateApiLogsCsvBuffer } from '../common/helpers/csv.helper.js';

export const logService = {
  async createLog(logData) {
    return await prisma.apiLog.create({
      data: logData,
    });
  },

  async getLogs(req) {
    const { page, pageSize, where, index } = buildQueryPrisma(req.query);

    const resultPrismaPromise = prisma.apiLog.findMany({
      where: where,
      skip: index,
      take: pageSize,
      orderBy: { createdAt: 'desc' }, // Mới nhất trước
    });

    const totalItemPromise = prisma.apiLog.count({
      where: where,
    });

    const [resultPrisma, totalItem] = await Promise.all([resultPrismaPromise, totalItemPromise]);

    return {
      page: page,
      pageSize: pageSize,
      totalItem: totalItem,
      totalPage: Math.ceil(totalItem / pageSize),
      items: resultPrisma,
    };
  },

  async getLogById(req) {
    const { id } = req.params;
    
    return await prisma.apiLog.findUnique({
      where: { id },
    });
  },

  async deleteLog(req) {
    const { id } = req.params;
    
    return await prisma.apiLog.delete({
      where: { id },
    });
  },

  async exportLogsToPdf(req) {
    const { where } = buildQueryPrisma(req.query);

    const parsedLimit = Number(req.query.limit);
    const limit = Number.isFinite(parsedLimit)
      ? Math.min(Math.max(parsedLimit, 1), 5000)
      : 1000;

    const logs = await prisma.apiLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return generateApiLogsPdfBuffer(logs);
  },

  async exportLogsToCsv(req) {
    const { where } = buildQueryPrisma(req.query);

    const parsedLimit = Number(req.query.limit);
    const limit = Number.isFinite(parsedLimit)
      ? Math.min(Math.max(parsedLimit, 1), 5000)
      : 1000;

    const logs = await prisma.apiLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return generateApiLogsCsvBuffer(logs);
  },

};
