import { tool } from '@langchain/core/tools';
import prisma from '../../prisma/connect.prisma.js';
import bcrypt from 'bcryptjs';
import { validateEmail, validatePassword } from '../../common/helpers/validate.helper.js';
import { z } from 'zod';
import { MAX_RECENT_LIMIT, sanitizeMessage, toSafeNumber } from './shared.js';

const extractRoleFromMessage = (message) => {
    const roleByPrefix = message.match(/role\s*[:=]?\s*([\w\s-]{2,50})/i)?.[1]?.trim();
    if (roleByPrefix) return roleByPrefix;

    if (/\badmin\b/i.test(message)) return 'Admin';
    if (/\bengineer\b|kỹ sư|ky su/i.test(message)) return 'Engineer';
    if (/\bsupervisor\b|giám sát|giam sat/i.test(message)) return 'Supervisor';
    return null;
};

const extractCreateUserPayload = (message) => {
    const extractField = (regex) => {
        const match = message.match(regex);
        return match?.[1] ? match[1].trim() : null;
    };

    const email = extractField(/email\s*[:=]?\s*([^\s,;]+)/i);
    const password = extractField(/(?:password|mật khẩu|mat khau)\s*[:=]?\s*([^\s,;]+)/i);
    const phoneRaw = extractField(
        /(?:phone|sdt|sđt|so dien thoai|số điện thoại|phone number)\s*[:=]?\s*([+\d][\d\s.-]{6,})/i
    );
    const roleName = extractRoleFromMessage(message);

    const fullNameQuoted = extractField(/(?:full\s*name|name|tên)\s*[:=]?\s*"([^"]+)"/i);
    const fullNameSingleQuoted = extractField(/(?:full\s*name|name|tên)\s*[:=]?\s*'([^']+)'/i);
    const fullNameUnquoted = extractField(
        /(?:full\s*name|name|tên)\s*[:=]?\s*([^,;]+?)(?=\s+(?:email|password|mật khẩu|mat khau|phone|sdt|sđt|role)\b|$)/i
    );

    return {
        fullName: fullNameQuoted || fullNameSingleQuoted || fullNameUnquoted,
        email,
        password,
        phoneNumber: phoneRaw ? phoneRaw.replace(/[\s.-]/g, '') : null,
        roleName,
    };
};

const randomDigits = (length) =>
    Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');

const generateRandomUserDraft = () => {
    const suffix = `${Date.now().toString().slice(-6)}${randomDigits(3)}`;
    return {
        fullName: `AI User ${suffix}`,
        email: `ai.user.${suffix}@autogen.local`,
        password: `Ai${suffix}aA1`,
        phoneNumber: `09${randomDigits(8)}`,
    };
};

const getUserStatistics = async () => {
    const users = await prisma.user.findMany({
        select: {
            id: true,
            status: true,
            isActive: true,
            role: {
                select: {
                    name: true,
                },
            },
        },
    });

    const roleBreakdown = users.reduce((acc, item) => {
        const roleName = item.role?.name || 'Unknown';
        acc[roleName] = (acc[roleName] || 0) + 1;
        return acc;
    }, {});

    const statusBreakdown = users.reduce((acc, item) => {
        const key = item.isActive && item.status === 'ACTIVE' ? 'ACTIVE' : item.status || 'UNKNOWN';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});

    return {
        totalUsers: users.length,
        activeUsers: users.filter((item) => item.isActive && item.status === 'ACTIVE').length,
        roleBreakdown,
        statusBreakdown,
        generatedAt: new Date().toISOString(),
    };
};

const getUsersByStatus = async ({ status, limit }) => {
    const normalizedStatus = status || 'INACTIVE';

    const where =
        normalizedStatus === 'ACTIVE'
            ? { status: 'ACTIVE', isActive: true }
            : {
                OR: [{ status: { not: 'ACTIVE' } }, { isActive: false }],
            };

    const [totalMatched, users] = await Promise.all([
        prisma.user.count({ where }),
        prisma.user.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: limit,
            select: {
                id: true,
                fullName: true,
                email: true,
                status: true,
                isActive: true,
                createdAt: true,
                role: {
                    select: {
                        name: true,
                    },
                },
            },
        }),
    ]);

    return {
        status: normalizedStatus,
        totalMatched,
        users,
        generatedAt: new Date().toISOString(),
    };
};

const createUser = async ({ message, requester }) => {
    const requesterRoleName = requester?.role?.name || '';
    if (!/admin/i.test(requesterRoleName)) {
        return {
            created: false,
            reason: 'Only Admin can create user via chatbot tool',
            guidance: 'Dạ, chức năng này chỉ dành cho Admin ạ.',
        };
    }

    const payload = extractCreateUserPayload(message);
    const roleName = payload.roleName;
    if (!roleName) {
        return {
            created: false,
            reason: 'Missing role for user creation',
            guidance:
                'Dạ, anh/chị vui lòng chỉ định role, ví dụ: "tạo user role Engineer" ạ.',
        };
    }

    const role = await prisma.role.findFirst({
        where: {
            name: {
                equals: roleName,
                mode: 'insensitive',
            },
        },
    });

    if (!role) {
        return {
            created: false,
            reason: `Role does not exist: ${roleName}`,
            guidance: 'Dạ, role này chưa tồn tại trong hệ thống ạ.',
        };
    }

    let randomDraft = generateRandomUserDraft();
    const finalDraft = {
        fullName: payload.fullName || randomDraft.fullName,
        email: payload.email || randomDraft.email,
        password: payload.password || randomDraft.password,
        phoneNumber: payload.phoneNumber || randomDraft.phoneNumber,
    };

    if (payload.email) {
        try {
            validateEmail(payload.email);
        } catch (error) {
            return {
                created: false,
                reason: sanitizeMessage(error?.message || 'Invalid email format'),
                guidance: 'Dạ, email chưa đúng định dạng rồi ạ. Mình nhập lại giúp em nha.',
            };
        }
    }

    if (payload.password) {
        try {
            validatePassword(payload.password);
        } catch (error) {
            return {
                created: false,
                reason: sanitizeMessage(error?.message || 'Invalid password format'),
                guidance: 'Dạ, mật khẩu chưa đạt chính sách bảo mật của hệ thống ạ.',
            };
        }
    }

    if (payload.email) {
        const existingUser = await prisma.user.findUnique({ where: { email: payload.email } });
        if (existingUser) {
            return {
                created: false,
                reason: 'Email already exists',
                guidance: 'Dạ, email này đã tồn tại rồi ạ. Mình dùng email khác giúp em nha.',
            };
        }
    }

    let newUser = null;
    let createDraft = { ...finalDraft };

    for (let i = 0; i < 5; i++) {
        if (!payload.email && i > 0) {
            randomDraft = generateRandomUserDraft();
            createDraft = {
                ...createDraft,
                email: randomDraft.email,
            };
        }

        const existingUser = await prisma.user.findUnique({ where: { email: createDraft.email } });
        if (existingUser) continue;

        const hashedPassword = bcrypt.hashSync(createDraft.password, 10);

        newUser = await prisma.user.create({
            data: {
                fullName: createDraft.fullName,
                email: createDraft.email,
                password: hashedPassword,
                phoneNumber: createDraft.phoneNumber,
                roleId: role.id,
                status: 'ACTIVE',
                isActive: true,
            },
            include: {
                role: {
                    select: {
                        name: true,
                    },
                },
            },
        });
        break;
    }

    if (!newUser) {
        return {
            created: false,
            reason: 'Unable to create user at this time',
            guidance: 'Dạ, em chưa tạo được user lúc này, mình thử lại giúp em nha ạ.',
        };
    }

    return {
        created: true,
        mode: payload.fullName || payload.email || payload.password || payload.phoneNumber
            ? 'mixed-input-with-random-fill'
            : 'random-by-role',
        user: {
            id: newUser.id,
            fullName: newUser.fullName,
            email: newUser.email,
            phoneNumber: newUser.phoneNumber,
            status: newUser.status,
            role: newUser.role?.name || null,
            createdAt: newUser.createdAt,
        },
        temporaryPassword: createDraft.password,
        inputApplied: {
            fullName: Boolean(payload.fullName),
            email: Boolean(payload.email),
            password: Boolean(payload.password),
            phoneNumber: Boolean(payload.phoneNumber),
            role: Boolean(payload.roleName),
        },
        generatedAt: new Date().toISOString(),
    };
};

export const buildUserDomainTools = ({ requester, message, defaultLimit, defaultStatus, safeToolResponse }) => [
    tool(async () => safeToolResponse('getUserStatistics', {}, () => getUserStatistics()), {
        name: 'get_user_statistics',
        description: 'Lay thong ke nguoi dung theo role va trang thai.',
        schema: z.object({}),
    }),
    tool(
        async ({ status, limit }) => {
            const args = {
                status: status || defaultStatus,
                limit: toSafeNumber(limit, defaultLimit, 1, MAX_RECENT_LIMIT),
            };
            return safeToolResponse('getUsersByStatus', args, () => getUsersByStatus(args));
        },
        {
            name: 'get_users_by_status',
            description: 'Lay danh sach user theo trang thai ACTIVE hoac INACTIVE.',
            schema: z.object({
                status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
                limit: z.number().int().min(1).max(MAX_RECENT_LIMIT).optional(),
            }),
        }
    ),
    tool(
        async ({ message: inputMessage }) => {
            const finalMessage = sanitizeMessage(inputMessage) || message;
            const args = { message: finalMessage };
            return safeToolResponse('createUser', args, () =>
                createUser({
                    message: finalMessage,
                    requester,
                })
            );
        },
        {
            name: 'create_user',
            description:
                'Tao user moi theo role. Chi dung khi user yeu cau tao user tai khoan. Yeu cau role bat buoc.',
            schema: z.object({
                message: z.string().optional(),
            }),
        }
    ),
];
