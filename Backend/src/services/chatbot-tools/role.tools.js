import { tool } from '@langchain/core/tools';
import prisma from '../../prisma/connect.prisma.js';
import { z } from 'zod';

const DEFAULT_ROLE_PERMISSION = 'VIEW_DASHBOARD';

const normalizePermissionToken = (value) =>
    String(value || '')
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '_');

const normalizePermissions = (permissions) => {
    const normalized = Array.from(
        new Set(
            (permissions || [])
                .map((permission) => normalizePermissionToken(permission))
                .filter(Boolean)
        )
    );

    if (!normalized.includes(DEFAULT_ROLE_PERMISSION)) {
        normalized.push(DEFAULT_ROLE_PERMISSION);
    }

    return normalized;
};

const extractRoleNameFromMessage = (message) => {
    const roleByPrefix = message.match(/role\s*[:=]?\s*([\w\s-]{2,50})/i)?.[1]?.trim();
    if (roleByPrefix) return roleByPrefix;

    const roleByVerb = message.match(/(?:tao|tạo|create|add)\s+(?:them\s+)?role\s+([\w-]{2,50})/i)?.[1]?.trim();
    if (roleByVerb) return roleByVerb;

    return null;
};

const extractPermissionsFromMessage = (message) => {
    const matchedSegment =
        message.match(/(?:permission|permissions|quyen|quyền)\s*[:=]?\s*([^.;\n]+)/i)?.[1] || '';

    if (!matchedSegment) {
        return [];
    }

    return matchedSegment
        .split(/,|\band\b|\bva\b|\&/i)
        .map((item) => normalizePermissionToken(item))
        .filter(Boolean);
};

const createOrUpdateRoleWithPermissions = async ({ roleName, permissions, description }) => {
    const normalizedRoleName = String(roleName || '').trim();
    if (!normalizedRoleName) {
        return {
            ok: false,
            message: 'Thieu roleName de tao/cap nhat role.',
        };
    }

    const normalizedPermissions = normalizePermissions(permissions);

    const existingRole = await prisma.role.findUnique({
        where: { name: normalizedRoleName },
    });

    if (existingRole) {
        const samePermissions =
            existingRole.permissions.length === normalizedPermissions.length &&
            existingRole.permissions.every((permission) => normalizedPermissions.includes(permission));
        const sameDescription = (existingRole.description || '') === (description || existingRole.description || '');

        if (samePermissions && sameDescription) {
            return {
                created: false,
                unchanged: true,
                message: `Role ${normalizedRoleName} da ton tai voi dung permissions yeu cau.`,
                role: existingRole,
            };
        }

        const updatedRole = await prisma.role.update({
            where: { id: existingRole.id },
            data: {
                permissions: normalizedPermissions,
                description: description !== undefined ? description : existingRole.description,
            },
        });

        return {
            created: false,
            updated: true,
            message: `Da cap nhat role ${normalizedRoleName} theo permissions moi.`,
            role: updatedRole,
            enforcedDefaultPermission: DEFAULT_ROLE_PERMISSION,
        };
    }

    const createdRole = await prisma.role.create({
        data: {
            name: normalizedRoleName,
            description: description || null,
            permissions: normalizedPermissions,
        },
    });

    return {
        created: true,
        message: `Da tao role ${normalizedRoleName} thanh cong.`,
        role: createdRole,
        enforcedDefaultPermission: DEFAULT_ROLE_PERMISSION,
    };
};

export const buildRoleDomainTools = ({ requester, message, safeToolResponse }) => [
    tool(
        async ({ roleName, permissions, description, message: inputMessage }) => {
            const requesterRoleName = requester?.role?.name || '';
            if (!/admin/i.test(requesterRoleName)) {
                return safeToolResponse(
                    'createOrUpdateRoleWithPermissions',
                    { roleName, permissions, description },
                    async () => ({
                        ok: false,
                        message: 'Chi Admin moi co the tao/cap nhat role tu chatbot.',
                    })
                );
            }

            const fallbackMessage = String(inputMessage || message || '').trim();
            const resolvedRoleName = String(roleName || '').trim() || extractRoleNameFromMessage(fallbackMessage);
            const resolvedPermissions =
                Array.isArray(permissions) && permissions.length
                    ? permissions
                    : extractPermissionsFromMessage(fallbackMessage);

            if (!resolvedRoleName) {
                return safeToolResponse('createOrUpdateRoleWithPermissions', { roleName, permissions, description }, async () => ({
                    ok: false,
                    message: 'Khong xac dinh duoc ten role. Vui long cung cap roleName.',
                }));
            }

            if (!resolvedPermissions.length) {
                return safeToolResponse('createOrUpdateRoleWithPermissions', { roleName, permissions, description }, async () => ({
                    ok: false,
                    message: 'Khong xac dinh duoc permissions. Vui long cung cap danh sach quyen.',
                }));
            }

            return safeToolResponse(
                'createOrUpdateRoleWithPermissions',
                {
                    roleName: resolvedRoleName,
                    permissions: resolvedPermissions,
                    description,
                },
                () =>
                    createOrUpdateRoleWithPermissions({
                        roleName: resolvedRoleName,
                        permissions: resolvedPermissions,
                        description,
                    })
            );
        },
        {
            name: 'create_or_update_role_with_permissions',
            description:
                'Tao hoac cap nhat role voi danh sach permissions. Luon tu dong them VIEW_DASHBOARD vao role.',
            schema: z.object({
                roleName: z.string().min(2).max(50).optional(),
                permissions: z.array(z.string().min(2).max(80)).min(1).optional(),
                description: z.string().max(300).optional(),
                message: z.string().optional(),
            }),
        }
    ),
];
