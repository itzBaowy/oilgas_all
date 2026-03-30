import prisma from "../prisma/connect.prisma.js";
import { BadRequestException, NotFoundException } from "../common/helpers/exception.helper.js";
import { getIO } from "../common/socket/init.socket.js";
import cloudinary from "../common/cloudinary/init.cloudinary.js";

const ROOM_TYPE = {
    DIRECT: "DIRECT",
    GROUP: "GROUP",
};
const EMOJI_API_URL = process.env.EMOJI_API_URL;
const EMOJI_API_KEY = process.env.EMOJI_API_KEY;
const EMOJI_API_TIMEOUT_MS = Math.max(Number(process.env.EMOJI_API_TIMEOUT_MS) || 8000, 1000);
const DEFAULT_ICONS_PER_GROUP = 28;

const ICON_GROUPS = [
    { key: "smileys", label: "Smileys & Emotion" },
    { key: "people", label: "People & Body" },
    { key: "animals", label: "Animals & Nature" },
    { key: "food", label: "Food & Drink" },
    { key: "travel", label: "Travel & Places" },
    { key: "activities", label: "Activities" },
    { key: "objects", label: "Objects" },
    { key: "symbols", label: "Symbols" },
];

const mapEmojiApiGroupToLocalKey = (groupText) => {
    const normalized = normalizeText(groupText).toLowerCase();

    if (normalized.includes("smile")) return "smileys";
    if (normalized.includes("people") || normalized.includes("body")) return "people";
    if (normalized.includes("animal") || normalized.includes("nature")) return "animals";
    if (normalized.includes("food") || normalized.includes("drink")) return "food";
    if (normalized.includes("travel") || normalized.includes("place")) return "travel";
    if (normalized.includes("activity")) return "activities";
    if (normalized.includes("object")) return "objects";
    if (normalized.includes("symbol") || normalized.includes("flag")) return "symbols";

    return "objects";
};

const normalizeIconsPerGroup = (requestedLimit) => {
    const limit = Number(requestedLimit);
    if (Number.isNaN(limit)) return DEFAULT_ICONS_PER_GROUP;
    return Math.min(Math.max(limit, 8), 60);
};

const fetchEmojiApiItems = async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), EMOJI_API_TIMEOUT_MS);

    try {
       
        if (!EMOJI_API_URL) {
            throw new Error("EMOJI_API_URL is required in .env");
        }

        const searchParams = new URLSearchParams();
        if (EMOJI_API_KEY) {
            searchParams.set("access_key", EMOJI_API_KEY);
        }

        const url = `${EMOJI_API_URL}/emojis${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

        const response = await fetch(url, {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
            signal: controller.signal,
        });

        if (!response.ok) {
            throw new Error(`Emoji API request failed with status ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error("Emoji API response format is invalid");
        }

        return data;
    } finally {
        clearTimeout(timeout);
    }
};

const buildGroupedIcons = (items, perGroup) => {
    const grouped = ICON_GROUPS.map((group) => ({
        ...group,
        icons: [],
    }));

    const keyToIndex = grouped.reduce((acc, group, index) => {
        acc[group.key] = index;
        return acc;
    }, {});

    for (const item of items) {
        const icon = normalizeText(item?.character);
        if (!icon) continue;

        const mappedKey = mapEmojiApiGroupToLocalKey(item?.group);
        const targetIndex = keyToIndex[mappedKey];
        if (targetIndex === undefined) continue;

        const targetGroup = grouped[targetIndex];
        if (targetGroup.icons.length >= perGroup) continue;
        if (targetGroup.icons.includes(icon)) continue;

        targetGroup.icons.push(icon);
    }

    return grouped.filter((group) => group.icons.length > 0);
};

const ROOM_PREFIX = "room:";
const CHAT_FILE_FOLDER = "public/chat-room";
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

const isChatFileCloudId = (cloudId) => {
    const value = normalizeText(cloudId);
    return value.startsWith(`${CHAT_FILE_FOLDER}/`);
};

const parseUploadedAttachment = (rawAttachment) => {
    if (!rawAttachment) return null;

    const parsed = typeof rawAttachment === "string"
        ? JSON.parse(rawAttachment)
        : rawAttachment;

    if (!parsed || typeof parsed !== "object") return null;

    if (!normalizeText(parsed.url) || !normalizeText(parsed.cloudId)) return null;

    return {
        url: normalizeText(parsed.url),
        cloudId: normalizeText(parsed.cloudId),
        name: normalizeText(parsed.name || "attachment"),
        mimeType: normalizeText(parsed.mimeType || "application/octet-stream"),
        size: Number(parsed.size) || 0,
    };
};

const uploadChatFile = async (file, { forceImage = false } = {}) => {
    if (!file) {
        throw new BadRequestException("file is required");
    }

    const isImage = file.mimetype?.startsWith("image/");
    if (forceImage && !isImage) {
        throw new BadRequestException("Only image files are allowed");
    }

    const sizeLimit = isImage ? MAX_IMAGE_SIZE_BYTES : MAX_FILE_SIZE_BYTES;
    if (file.size > sizeLimit) {
        const limitMB = isImage ? 5 : 10;
        throw new BadRequestException(`File size must not exceed ${limitMB}MB`);
    }

    const resourceType = isImage ? "image" : "raw";

    const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader
            .upload_stream(
                {
                    folder: CHAT_FILE_FOLDER,
                    resource_type: resourceType,
                },
                (error, result) => {
                    if (error) {
                        return reject(error);
                    }
                    return resolve(result);
                }
            )
            .end(file.buffer);
    });

    const originalName = file.originalname || "attachment";

    return {
        url: uploadResult.secure_url,
        cloudId: uploadResult.public_id,
        name: originalName,
        mimeType: file.mimetype || "application/octet-stream",
        size: file.size,
    };
};

const parsePaging = (query) => {
    const page = Math.max(Number(query?.page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(query?.pageSize) || 20, 1), 100);
    const skip = (page - 1) * pageSize;
    return { page, pageSize, skip };
};

const normalizeText = (value) => String(value || "").trim();

const parseAttachmentContent = (rawContent) => {
    const content = normalizeText(rawContent);
    if (!content) return null;

    try {
        const parsed = JSON.parse(content);
        if (!parsed || typeof parsed !== "object") return null;

        return {
            name: normalizeText(parsed.name || ""),
            caption: normalizeText(parsed.caption || ""),
        };
    } catch {
        return null;
    }
};

const formatLastMessagePreview = (message) => {
    if (!message) return "";

    if (message.messageType === "IMAGE") {
        const attachment = parseAttachmentContent(message.content);
        return attachment?.caption || "Image attachment";
    }

    if (message.messageType === "FILE") {
        const attachment = parseAttachmentContent(message.content);
        return attachment?.name
            ? `File attachment: ${attachment.name}`
            : "File attachment";
    }

    return normalizeText(message.content);
};

const computeDeliveryStatus = ({ message, members, currentUserId }) => {
    if (!message || message.senderId !== currentUserId) return null;

    const recipients = members.filter((member) => member.userId !== currentUserId);
    if (!recipients.length) return "SENT";

    const readCount = recipients.filter((member) => {
        if (!member.lastReadAt) return false;
        return new Date(member.lastReadAt).getTime() >= new Date(message.createdAt).getTime();
    }).length;

    if (readCount === 0) return "SENT";
    if (readCount < recipients.length) return "READ";
    return "SEEN";
};

const enrichMessageWithStatus = ({ message, members, currentUserId }) => {
    return {
        ...message,
        deliveryStatus: computeDeliveryStatus({ message, members, currentUserId }),
    };
};

const getRoomInclude = () => ({
    members: {
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    avatarCloudId: true,
                    status: true,
                },
            },
        },
    },
    messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: {
            sender: {
                select: {
                    id: true,
                    fullName: true,
                    avatarCloudId: true,
                },
            },
        },
    },
});

const buildRoomDisplay = (room, currentUserId) => {
    const isGroup = room.type === ROOM_TYPE.GROUP;
    const otherMember = room.members.find((member) => member.userId !== currentUserId)?.user;
    const latestMessage = room.messages?.[0] || null;

    return {
        id: room.id,
        type: room.type,
        isGroup,
        name: isGroup ? room.name || "Unnamed Group" : otherMember?.fullName || "Direct Message",
        directUserId: isGroup ? null : otherMember?.id || null,
        directUserEmail: isGroup ? null : otherMember?.email || null,
        avatarCloudId: isGroup ? room.avatarCloudId || null : otherMember?.avatarCloudId || null,
        status: isGroup ? "online" : (otherMember?.status === "ACTIVE" ? "online" : "offline"),
        members: room.members.length,
        memberUserIds: room.members.map((member) => member.userId),
        lastMessage: latestMessage
            ? {
                id: latestMessage.id,
                content: formatLastMessagePreview(latestMessage),
                messageType: latestMessage.messageType,
                createdAt: latestMessage.createdAt,
                senderId: latestMessage.senderId,
                senderName: latestMessage.sender?.fullName || "Unknown",
            }
            : null,
        lastMessageAt: room.lastMessageAt || latestMessage?.createdAt || room.updatedAt,
        updatedAt: room.updatedAt,
    };
};

const ensureRoomMembership = async ({ roomId, userId }) => {
    const membership = await prisma.chatRoomMember.findFirst({
        where: {
            roomId,
            userId,
            room: { is: { isArchived: false } },
        },
        include: {
            room: {
                include: getRoomInclude(),
            },
        },
    });

    if (!membership) {
        throw new NotFoundException("Chat room not found or access denied");
    }

    return membership;
};

const computeUnreadCount = async ({ roomId, userId, lastReadAt }) => {
    const where = {
        roomId,
        senderId: { not: userId },
    };

    if (lastReadAt) {
        where.createdAt = { gt: lastReadAt };
    }

    return prisma.chatRoomMessage.count({ where });
};

export const chatRoomService = {
    async getBasicIcons(req) {
        const perGroup = normalizeIconsPerGroup(req?.query?.limit);

        try {
            const emojiApiItems = await fetchEmojiApiItems();
            const groups = buildGroupedIcons(emojiApiItems, perGroup);
            const totalItem = groups.reduce((total, group) => total + group.icons.length, 0);

            if (!groups.length) {
                const noDataError = new Error("emoji-api.com returned no emoji data");
                noDataError.code = 502;
                throw noDataError;
            }

            return {
                source: "emoji-api.com",
                totalItem,
                items: groups,
            };
        } catch (error) {
            const serviceError = new Error(`Cannot fetch emojis from emoji-api.com: ${error.message}`);
            serviceError.code = 502;
            throw serviceError;
        }
    },

    async uploadTempAttachment(req) {
        const file = req.file;
        const forceImage = String(req.body?.forceImage || "false").toLowerCase() === "true";

        const uploaded = await uploadChatFile(file, { forceImage });

        return {
            ...uploaded,
            isTemp: true,
        };
    },

    async removeTempAttachment(req) {
        const cloudId = normalizeText(req.body?.cloudId);
        const mimeType = normalizeText(req.body?.mimeType || "");

        if (!cloudId) {
            throw new BadRequestException("cloudId is required");
        }

        if (!isChatFileCloudId(cloudId)) {
            throw new BadRequestException("Invalid cloudId");
        }

        const resourceType = mimeType.startsWith("image/") ? "image" : "raw";

        await cloudinary.uploader.destroy(cloudId, {
            resource_type: resourceType,
        });

        return {
            cloudId,
            deleted: true,
        };
    },

    async searchUsersByEmail(req) {
        const currentUserId = req.user.id;
        const email = normalizeText(req.query?.email);

        if (!email || email.length < 3) {
            throw new BadRequestException("email must have at least 3 characters");
        }

        const users = await prisma.user.findMany({
            where: {
                id: { not: currentUserId },
                email: {
                    contains: email,
                    mode: "insensitive",
                },
            },
            select: {
                id: true,
                email: true,
                fullName: true,
                avatarCloudId: true,
                status: true,
            },
            orderBy: {
                email: "asc",
            },
            take: 20,
        });

        return {
            items: users,
            totalItem: users.length,
        };
    },

    async createRoom(req) {
        const currentUserId = req.user.id;
        const targetUserIds = Array.isArray(req.body?.targetUserIds) ? req.body.targetUserIds : [];
        const name = normalizeText(req.body?.name);

        const memberIds = Array.from(
            new Set([
                ...targetUserIds.map((id) => normalizeText(id)).filter(Boolean),
                currentUserId,
            ])
        );

        if (memberIds.length < 2) {
            throw new BadRequestException("A room needs at least 2 members");
        }

        const existingUsers = await prisma.user.findMany({
            where: { id: { in: memberIds } },
            select: { id: true },
        });

        if (existingUsers.length !== memberIds.length) {
            throw new BadRequestException("Some target users do not exist");
        }

        let room;
        let createdNewRoom = false;
        if (memberIds.length === 2) {
            const [userA, userB] = memberIds;
            room = await prisma.chatRoom.findFirst({
                where: {
                    type: ROOM_TYPE.DIRECT,
                    isArchived: false,
                    AND: [
                        { members: { some: { userId: userA } } },
                        { members: { some: { userId: userB } } },
                        { members: { every: { userId: { in: [userA, userB] } } } },
                    ],
                },
                include: getRoomInclude(),
            });
        }

        if (!room) {
            createdNewRoom = true;
            const type = memberIds.length === 2 ? ROOM_TYPE.DIRECT : ROOM_TYPE.GROUP;

            if (type === ROOM_TYPE.GROUP && !name) {
                throw new BadRequestException("Group name is required when creating a group room");
            }

            room = await prisma.chatRoom.create({
                data: {
                    type,
                    name: type === ROOM_TYPE.GROUP ? name : null,
                    ownerId: currentUserId,
                    members: {
                        create: memberIds.map((userId) => ({
                            userId,
                            role: userId === currentUserId ? "OWNER" : "MEMBER",
                            lastReadAt: userId === currentUserId ? new Date() : null,
                        })),
                    },
                },
                include: getRoomInclude(),
            });
        }

        if (createdNewRoom) {
            const io = getIO();
            if (io) {
                for (const memberId of memberIds) {
                    io.to(memberId).emit("chat:room_created", {
                        roomId: room.id,
                        createdBy: currentUserId,
                    });
                }
            }
        }

        return buildRoomDisplay(room, currentUserId);
    },

    async getConversations(req) {
        const currentUserId = req.user.id;
        const tab = normalizeText(req.query?.tab || "All").toLowerCase();
        const search = normalizeText(req.query?.search).toLowerCase();

        const memberships = await prisma.chatRoomMember.findMany({
            where: {
                userId: currentUserId,
                room: { is: { isArchived: false } },
            },
            include: {
                room: {
                    include: getRoomInclude(),
                },
            },
            orderBy: { updatedAt: "desc" },
        });

        const roomsWithUnread = await Promise.all(
            memberships.map(async (membership) => {
                const unread = await computeUnreadCount({
                    roomId: membership.roomId,
                    userId: currentUserId,
                    lastReadAt: membership.lastReadAt,
                });

                const roomItem = buildRoomDisplay(membership.room, currentUserId);
                return {
                    ...roomItem,
                    unread,
                };
            })
        );

        let filtered = roomsWithUnread;
        if (tab === "groups") {
            filtered = filtered.filter((item) => item.isGroup);
        } else if (tab === "unread") {
            filtered = filtered.filter((item) => item.unread > 0);
        }

        if (search) {
            filtered = filtered.filter((item) => item.name.toLowerCase().includes(search));
        }

        filtered.sort((a, b) => new Date(b.lastMessageAt || b.updatedAt).getTime() - new Date(a.lastMessageAt || a.updatedAt).getTime());

        return {
            items: filtered,
            totalItem: filtered.length,
        };
    },

    async getMessages(req) {
        const currentUserId = req.user.id;
        const roomId = req.params.roomId;
        const { page, pageSize, skip } = parsePaging(req.query);

        await ensureRoomMembership({ roomId, userId: currentUserId });

        const where = { roomId };

        const [totalItem, messages, members] = await Promise.all([
            prisma.chatRoomMessage.count({ where }),
            prisma.chatRoomMessage.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: pageSize,
                include: {
                    sender: {
                        select: {
                            id: true,
                            fullName: true,
                            avatarCloudId: true,
                        },
                    },
                },
            }),
            prisma.chatRoomMember.findMany({
                where: { roomId },
                select: {
                    userId: true,
                    lastReadAt: true,
                },
            }),
        ]);

        const readAt = new Date();
        await prisma.chatRoomMember.updateMany({
            where: { roomId, userId: currentUserId },
            data: { lastReadAt: readAt },
        });

        const items = messages
            .reverse()
            .map((message) => enrichMessageWithStatus({ message, members, currentUserId }));

        return {
            page,
            pageSize,
            totalItem,
            totalPage: Math.ceil(totalItem / pageSize),
            items,
        };
    },

    async sendMessage(req) {
        const currentUserId = req.user.id;
        const roomId = req.params.roomId;
        const content = normalizeText(req.body?.content || req.body?.message);
        const file = req.file;
        const forceImage = String(req.body?.forceImage || "false").toLowerCase() === "true";
        const uploadedAttachment = parseUploadedAttachment(req.body?.uploadedAttachment);

        if (!content && !file && !uploadedAttachment) {
            throw new BadRequestException("content or file is required");
        }

        await ensureRoomMembership({ roomId, userId: currentUserId });

        let messageType = "TEXT";
        let finalContent = content;

        if (uploadedAttachment) {
            if (!isChatFileCloudId(uploadedAttachment.cloudId)) {
                throw new BadRequestException("Invalid uploaded attachment");
            }

            const isImage = uploadedAttachment.mimeType.startsWith("image/");
            messageType = isImage ? "IMAGE" : "FILE";
            finalContent = JSON.stringify({
                ...uploadedAttachment,
                caption: content || null,
            });
        }

        if (file) {
            const uploaded = await uploadChatFile(file, { forceImage });
            const isImage = uploaded.mimeType.startsWith("image/");
            messageType = isImage ? "IMAGE" : "FILE";
            finalContent = JSON.stringify({
                ...uploaded,
                caption: content || null,
            });
        }

        const createdMessage = await prisma.chatRoomMessage.create({
            data: {
                roomId,
                senderId: currentUserId,
                content: finalContent,
                messageType,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        fullName: true,
                        avatarCloudId: true,
                    },
                },
            },
        });

        await Promise.all([
            prisma.chatRoom.update({
                where: { id: roomId },
                data: {
                    lastMessageAt: createdMessage.createdAt,
                },
            }),
            prisma.chatRoomMember.updateMany({
                where: { roomId, userId: currentUserId },
                data: { lastReadAt: createdMessage.createdAt },
            }),
        ]);

        const members = await prisma.chatRoomMember.findMany({
            where: { roomId },
            select: {
                userId: true,
                lastReadAt: true,
            },
        });

        const io = getIO();
        if (io) {
            const payload = {
                id: createdMessage.id,
                roomId,
                senderId: createdMessage.senderId,
                senderName: createdMessage.sender?.fullName || "Unknown",
                senderAvatarCloudId: createdMessage.sender?.avatarCloudId || null,
                content: createdMessage.content,
                messageType: createdMessage.messageType,
                createdAt: createdMessage.createdAt,
            };

            io.to(`${ROOM_PREFIX}${roomId}`).emit("chat:message_created", payload);
            io.to(roomId).emit("chat:message_created", payload);

            for (const member of members) {
                io.to(member.userId).emit("chat:conversation_updated", {
                    roomId,
                    messageId: createdMessage.id,
                    senderId: createdMessage.senderId,
                    createdAt: createdMessage.createdAt,
                });
            }
        }

        return enrichMessageWithStatus({
            message: createdMessage,
            members,
            currentUserId,
        });
    },

    async markAsRead(req) {
        const currentUserId = req.user.id;
        const roomId = req.params.roomId;

        await ensureRoomMembership({ roomId, userId: currentUserId });

        const readAt = new Date();
        await prisma.chatRoomMember.updateMany({
            where: { roomId, userId: currentUserId },
            data: { lastReadAt: readAt },
        });

        const members = await prisma.chatRoomMember.findMany({
            where: { roomId },
            select: { userId: true },
        });

        const io = getIO();
        if (io) {
            for (const member of members) {
                io.to(member.userId).emit("chat:read_updated", {
                    roomId,
                    userId: currentUserId,
                    readAt,
                });
            }
        }

        return { roomId, read: true };
    },
};
