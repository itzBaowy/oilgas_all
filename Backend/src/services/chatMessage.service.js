import { buildQueryPrisma } from "../common/helpers/build_query_prisma.js";
import prisma from "../prisma/connect.prisma.js";
import { BadRequestException, NotFoundException } from "../common/helpers/exception.helper.js";

const ALLOWED_ROLES = ["user", "assistant"];

const isAdmin = (req) => req?.user?.role?.name === "Admin";

export const chatMessageService = {
    async createChatMessage(req) {
        const userId = req?.user?.id;
        const content = String(req?.body?.content || "").trim();
        const role = String(req?.body?.role || "user").trim().toLowerCase();
        const model = req?.body?.model ? String(req.body.model).trim() : null;

        if (!userId) {
            throw new BadRequestException("User is required");
        }
        if (!content) {
            throw new BadRequestException("content is required");
        }
        if (!ALLOWED_ROLES.includes(role)) {
            throw new BadRequestException(`role must be one of: ${ALLOWED_ROLES.join(", ")}`);
        }

        return prisma.chatMessage.create({
            data: {
                userId,
                role,
                content,
                model,
            },
        });
    },

    async getAllChatMessages(req) {
        const { page, pageSize, index } = buildQueryPrisma(req.query);
        const where = {};

        if (isAdmin(req) && req.query.userId) {
            where.userId = String(req.query.userId).trim();
        } else if (req?.user?.id) {
            where.userId = req.user.id;
        }

        if (req.query.role) {
            where.role = String(req.query.role).trim().toLowerCase();
        }

        if (req.query.content) {
            where.content = {
                contains: String(req.query.content).trim(),
                mode: "insensitive",
            };
        }

        if (req.query.model) {
            where.model = {
                contains: String(req.query.model).trim(),
                mode: "insensitive",
            };
        }

        if (req.query.fromDate || req.query.toDate) {
            where.createdAt = {};
            if (req.query.fromDate) {
                where.createdAt.gte = new Date(req.query.fromDate);
            }
            if (req.query.toDate) {
                where.createdAt.lte = new Date(req.query.toDate);
            }
        }

        const resultPrismaPromise = prisma.chatMessage.findMany({
            where,
            skip: index,
            take: pageSize,
            orderBy: {
                createdAt: "desc",
            },
            include: {
                feedback: true,
            },
        });

        const totalItemPromise = prisma.chatMessage.count({
            where,
        });

        const [resultPrisma, totalItem] = await Promise.all([resultPrismaPromise, totalItemPromise]);
        return {
            page,
            pageSize,
            totalItem,
            totalPage: Math.ceil(totalItem / pageSize),
            items: resultPrisma,
        };
    },

    async getChatMessageById(req) {
        const where = { id: req.params.id };
        if (!isAdmin(req) && req?.user?.id) {
            where.userId = req.user.id;
        }

        const message = await prisma.chatMessage.findFirst({
            where,
            include: {
                feedback: true,
            },
        });

        if (!message) {
            throw new NotFoundException("Chat message not found");
        }

        return message;
    },

    async updateChatMessage(req) {
        const data = {};

        if (req.body.content !== undefined) {
            const content = String(req.body.content || "").trim();
            if (!content) {
                throw new BadRequestException("content cannot be empty");
            }
            data.content = content;
        }

        if (req.body.model !== undefined) {
            const model = String(req.body.model || "").trim();
            data.model = model || null;
        }

        if (req.body.role !== undefined) {
            const role = String(req.body.role || "").trim().toLowerCase();
            if (!ALLOWED_ROLES.includes(role)) {
                throw new BadRequestException(`role must be one of: ${ALLOWED_ROLES.join(", ")}`);
            }
            data.role = role;
        }

        if (!Object.keys(data).length) {
            throw new BadRequestException("No valid field to update");
        }

        const where = { id: req.params.id };
        if (!isAdmin(req) && req?.user?.id) {
            where.userId = req.user.id;
        }

        const existing = await prisma.chatMessage.findFirst({ where });
        if (!existing) {
            throw new NotFoundException("Chat message not found");
        }

        return prisma.chatMessage.update({
            where: { id: req.params.id },
            data,
        });
    },

    async deleteChatMessage(req) {
        const where = { id: req.params.id };
        if (!isAdmin(req) && req?.user?.id) {
            where.userId = req.user.id;
        }

        const existing = await prisma.chatMessage.findFirst({ where });
        if (!existing) {
            throw new NotFoundException("Chat message not found");
        }

        await prisma.chatMessage.delete({ where: { id: req.params.id } });

        return {
            id: req.params.id,
            deleted: true,
        };
    },

    async create(req) {
        return this.createChatMessage(req);
    },

    async findAll(req) {
        return this.getAllChatMessages(req);
    },

    async findOne(req) {
        return this.getChatMessageById(req);
    },

    async update(req) {
        return this.updateChatMessage(req);
    },

    async remove(req) {
        return this.deleteChatMessage(req);
    },
};