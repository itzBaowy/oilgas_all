import { Server } from "socket.io";
import prisma from "../../prisma/connect.prisma.js";
import { tokenService } from "../../services/token.service.js";

let io;
// Map để lưu userId -> { socketId, deviceId }
const userDeviceMap = new Map();
// roomId -> { roomId, callType, memberUserIds, participantUserIds:Set<string>, participantNames:Record<string,string>, roomName, startedByUserId, updatedAt }
const activeGroupMeetings = new Map();

const ROOM_PREFIX = "room:";

const normalizeText = (value) => String(value || "").trim();

const computeDeliveryStatus = ({ message, members, senderId }) => {
  if (!message || message.senderId !== senderId) return null;

  const recipients = members.filter((member) => member.userId !== senderId);
  if (!recipients.length) return "SENT";

  const readCount = recipients.filter((member) => {
    if (!member.lastReadAt) return false;
    return new Date(member.lastReadAt).getTime() >= new Date(message.createdAt).getTime();
  }).length;

  if (readCount === 0) return "SENT";
  if (readCount < recipients.length) return "READ";
  return "SEEN";
};

const safeCallback = (cb, payload) => {
  if (typeof cb === "function") {
    cb(payload);
  }
};

const parseUserIdFromToken = (accessToken) => {
  if (!accessToken) {
    throw new Error("Missing accessToken");
  }
  const { userId } = tokenService.verifyAccessToken(accessToken, {
    ignoreExpiration: true,
  });

  if (!userId) {
    throw new Error("Invalid accessToken payload");
  }

  return userId;
};

const ensureMembership = async ({ roomId, userId }) => {
  const membership = await prisma.chatRoomMember.findFirst({
    where: {
      roomId,
      userId,
      room: { is: { isArchived: false } },
    },
  });

  if (!membership) {
    throw new Error("Room not found or access denied");
  }

  return membership;
};

const normalizeMemberIds = (memberUserIds = []) => {
  return Array.from(new Set((memberUserIds || []).map((id) => normalizeText(id)).filter(Boolean)));
};

const getMeetingPayload = (meeting) => {
  if (!meeting) return null;

  return {
    roomId: meeting.roomId,
    callType: meeting.callType,
    memberUserIds: meeting.memberUserIds,
    participantUserIds: Array.from(meeting.participantUserIds),
    participantProfiles: Array.from(meeting.participantUserIds).map((userId) => ({
      userId,
      userName: meeting.participantNames?.[userId] || userId,
    })),
    roomName: meeting.roomName || "Group",
    startedByUserId: meeting.startedByUserId || null,
    updatedAt: meeting.updatedAt,
  };
};

const emitMeetingState = (meeting) => {
  if (!io || !meeting) return;

  const payload = getMeetingPayload(meeting);
  meeting.memberUserIds.forEach((memberId) => {
    io.to(memberId).emit("chat:group_meeting_state", payload);
  });
};

const closeMeetingIfEmpty = (roomId) => {
  const meeting = activeGroupMeetings.get(roomId);
  if (!meeting) return;

  if (meeting.participantUserIds.size > 0) {
    meeting.updatedAt = Date.now();
    emitMeetingState(meeting);
    return;
  }

  const payload = getMeetingPayload(meeting);
  activeGroupMeetings.delete(roomId);

  if (!io) return;
  meeting.memberUserIds.forEach((memberId) => {
    io.to(memberId).emit("chat:group_meeting_ended", {
      ...payload,
      endedAt: Date.now(),
    });
  });
};

const removeUserFromAllMeetings = (userId) => {
  if (!userId) return;

  for (const [roomId, meeting] of activeGroupMeetings.entries()) {
    if (!meeting.participantUserIds.has(userId)) continue;

    meeting.participantUserIds.delete(userId);
    meeting.updatedAt = Date.now();

    if (io) {
      meeting.memberUserIds.forEach((memberId) => {
        io.to(memberId).emit("chat:call_participant_left", {
          roomId,
          userId,
          participantUserIds: Array.from(meeting.participantUserIds),
          memberUserIds: meeting.memberUserIds,
          callType: meeting.callType,
          createdAt: new Date().toISOString(),
        });
      });
    }

    closeMeetingIfEmpty(roomId);
  }
};

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    // Client gửi userId và deviceId khi kết nối
    socket.on("register_user", ({ userId, deviceId }, cb) => {
      if (userId) {
        // Kiểm tra nếu user đã có socket từ device khác
        const existingData = userDeviceMap.get(userId);
        if (existingData && existingData.deviceId !== deviceId) {
          // Chỉ force logout nếu deviceId khác nhau (login từ browser/device khác)
          const existingSocket = io.sockets.sockets.get(existingData.socketId);
          if (existingSocket) {
            console.log(
              `Force logout user ${userId} from device ${existingData.deviceId} (socket ${existingData.socketId})`,
            );
            existingSocket.emit("force_logout", {
              message: "Your account has been logged in from another device",
            });
            existingSocket.disconnect(true);
          }
        } else if (existingData && existingData.deviceId === deviceId) {
          console.log(
            `User ${userId} reconnected from same device ${deviceId}, updating socket`,
          );
        }

        // Lưu userId, deviceId và socketId vào map
        socket.userId = userId;
        socket.deviceId = deviceId;
        // Join room theo userId để dễ emit notification
        socket.join(userId);
        userDeviceMap.set(userId, { socketId: socket.id, deviceId });
        console.log(
          `User ${userId} registered with socket ${socket.id}, device ${deviceId}, joined room ${userId}`,
        );

        io.emit("chat:user_presence_changed", {
          userId,
          isOnline: true,
        });

        safeCallback(cb, {
          status: "success",
          data: {
            userId,
            isOnline: true,
          },
        });
      }
    });

    socket.on("chat:get_online_users", (_payload, cb) => {
      safeCallback(cb, {
        status: "success",
        data: {
          userIds: Array.from(userDeviceMap.keys()),
        },
      });
    });

    socket.on("CALL_GROUP_MEETINGS", async (data, cb) => {
      try {
        const { accessToken } = data || {};
        const userId = parseUserIdFromToken(accessToken);

        const items = [];
        for (const meeting of activeGroupMeetings.values()) {
          if (!meeting.memberUserIds.includes(userId)) continue;
          items.push(getMeetingPayload(meeting));
        }

        safeCallback(cb, {
          status: "success",
          data: {
            items,
          },
        });
      } catch (error) {
        safeCallback(cb, {
          status: "error",
          message: error.message || "Cannot fetch active group meetings",
        });
      }
    });

    // Lắng nghe sự kiện send_message từ client
    socket.on("send_message", (message) => {
      console.log("Received message:", message);
      // Gửi lại tin nhắn cho tất cả clients
      io.emit("receive_message", message);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      // Xóa khỏi map khi disconnect (chỉ xóa nếu socket id khớp)
      if (socket.userId) {
        const existingData = userDeviceMap.get(socket.userId);
        if (existingData && existingData.socketId === socket.id) {
          userDeviceMap.delete(socket.userId);
          console.log(`Removed user ${socket.userId} from map`);

          io.emit("chat:user_presence_changed", {
            userId: socket.userId,
            isOnline: false,
          });

          removeUserFromAllMeetings(socket.userId);
        }
      }
    });

    socket.on("CREATE_ROOM", async (data, cb) => {
      try {
        const { targetUserIds = [], accessToken, name } = data || {};
        const userId = parseUserIdFromToken(accessToken);

        const memberIds = Array.from(
          new Set([
            ...targetUserIds.map((id) => normalizeText(id)).filter(Boolean),
            userId,
          ])
        );

        if (memberIds.length < 2) {
          throw new Error("A room needs at least 2 members");
        }

        const existingUsers = await prisma.user.findMany({
          where: { id: { in: memberIds } },
          select: { id: true },
        });

        if (existingUsers.length !== memberIds.length) {
          throw new Error("Some target users do not exist");
        }

        let room;
        let createdNewRoom = false;
        if (memberIds.length === 2) {
          const [userA, userB] = memberIds;
          room = await prisma.chatRoom.findFirst({
            where: {
              type: "DIRECT",
              isArchived: false,
              AND: [
                { members: { some: { userId: userA } } },
                { members: { some: { userId: userB } } },
                { members: { every: { userId: { in: [userA, userB] } } } },
              ],
            },
          });
        }

        if (!room) {
          createdNewRoom = true;
          const type = memberIds.length === 2 ? "DIRECT" : "GROUP";
          if (type === "GROUP" && !normalizeText(name)) {
            throw new Error("Group name is required");
          }

          room = await prisma.chatRoom.create({
            data: {
              type,
              name: type === "GROUP" ? normalizeText(name) : null,
              ownerId: userId,
              members: {
                create: memberIds.map((memberId) => ({
                  userId: memberId,
                  role: memberId === userId ? "OWNER" : "MEMBER",
                  lastReadAt: memberId === userId ? new Date() : null,
                })),
              },
            },
          });
        }

        socket.join(`${ROOM_PREFIX}${room.id}`);

        if (createdNewRoom) {
          for (const memberId of memberIds) {
            io.to(memberId).emit("chat:room_created", {
              roomId: room.id,
              createdBy: userId,
            });
          }
        }

        safeCallback(cb, {
          status: "success",
          message: "Create room successfully",
          data: {
            roomId: room.id,
            type: room.type,
            name: room.name,
          },
        });
      } catch (error) {
        safeCallback(cb, {
          status: "error",
          message: error.message || "Create room failed",
        });
      }
    });

    socket.on("JOIN_ROOM", async (data, cb) => {
      try {
        const { roomId, chatRoomId, accessToken } = data || {};
        const targetRoomId = roomId || chatRoomId;
        const userId = parseUserIdFromToken(accessToken);

        if (!targetRoomId) {
          throw new Error("roomId is required");
        }

        await ensureMembership({ roomId: targetRoomId, userId });
        socket.join(`${ROOM_PREFIX}${targetRoomId}`);

        safeCallback(cb, {
          status: "success",
          message: "Join room successfully",
          data: { roomId: targetRoomId },
        });
      } catch (error) {
        safeCallback(cb, {
          status: "error",
          message: error.message || "Join room failed",
        });
      }
    });

    socket.on("SEND_MESSAGE", async (data, cb) => {
      try {
        const { message, content, accessToken, roomId, chatRoomId } = data || {};
        const targetRoomId = roomId || chatRoomId;
        const userId = parseUserIdFromToken(accessToken);
        const messageContent = normalizeText(content || message);

        if (!targetRoomId) {
          throw new Error("roomId is required");
        }
        if (!messageContent) {
          throw new Error("message is required");
        }

        await ensureMembership({ roomId: targetRoomId, userId });

        const createdMessage = await prisma.chatRoomMessage.create({
          data: {
            roomId: targetRoomId,
            senderId: userId,
            content: messageContent,
            messageType: "TEXT",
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
            where: { id: targetRoomId },
            data: { lastMessageAt: createdMessage.createdAt },
          }),
          prisma.chatRoomMember.updateMany({
            where: { roomId: targetRoomId, userId },
            data: { lastReadAt: createdMessage.createdAt },
          }),
        ]);

        const payload = {
          id: createdMessage.id,
          roomId: targetRoomId,
          senderId: createdMessage.senderId,
          senderName: createdMessage.sender?.fullName || "Unknown",
          senderAvatarCloudId: createdMessage.sender?.avatarCloudId || null,
          content: createdMessage.content,
          messageType: createdMessage.messageType,
          createdAt: createdMessage.createdAt,
        };

        const members = await prisma.chatRoomMember.findMany({
          where: { roomId: targetRoomId },
          select: {
            userId: true,
            lastReadAt: true,
          },
        });

        const deliveryStatus = computeDeliveryStatus({
          message: createdMessage,
          members,
          senderId: userId,
        });

        io.to(`${ROOM_PREFIX}${targetRoomId}`).emit("chat:message_created", payload);
        io.to(targetRoomId).emit("chat:message_created", payload);

        for (const member of members) {
          io.to(member.userId).emit("chat:conversation_updated", {
            roomId: targetRoomId,
            messageId: createdMessage.id,
            senderId: createdMessage.senderId,
            createdAt: createdMessage.createdAt,
          });
        }

        safeCallback(cb, {
          status: "success",
          message: "Send message successfully",
          data: {
            ...payload,
            deliveryStatus,
          },
        });
      } catch (error) {
        safeCallback(cb, {
          status: "error",
          message: error.message || "Send message failed",
        });
      }
    });

    socket.on("CALL_INVITE", async (data, cb) => {
      try {
        const { accessToken, roomId, targetUserId, callType = "audio", isGroup = false, memberUserIds = [] } = data || {};
        const userId = parseUserIdFromToken(accessToken);

        if (!roomId || !targetUserId) {
          throw new Error("roomId and targetUserId are required");
        }

        await ensureMembership({ roomId, userId });
        await ensureMembership({ roomId, userId: targetUserId });

        const caller = await prisma.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        });

        if (isGroup) {
          const normalizedMemberIds = normalizeMemberIds(memberUserIds);
          const meetingMemberIds = normalizedMemberIds.length ? normalizedMemberIds : [userId, targetUserId];

          let meeting = activeGroupMeetings.get(roomId);
          if (!meeting) {
            const roomInfo = await prisma.chatRoom.findUnique({
              where: { id: roomId },
              select: { name: true },
            });

            meeting = {
              roomId,
              callType,
              memberUserIds: meetingMemberIds,
              participantUserIds: new Set([userId]),
              participantNames: {
                [userId]: caller?.fullName || caller?.email || userId,
              },
              roomName: roomInfo?.name || "Group",
              startedByUserId: userId,
              updatedAt: Date.now(),
            };
            activeGroupMeetings.set(roomId, meeting);
          }

          emitMeetingState(meeting);
        }

        io.to(targetUserId).emit("chat:call_incoming", {
          roomId,
          fromUserId: userId,
          fromUserName: caller?.fullName || caller?.email || "Unknown",
          callType,
          isGroup: Boolean(isGroup),
          memberUserIds: normalizeMemberIds(memberUserIds),
          createdAt: new Date().toISOString(),
        });

        safeCallback(cb, {
          status: "success",
          message: "Call invitation sent",
        });
      } catch (error) {
        safeCallback(cb, {
          status: "error",
          message: error.message || "Call invitation failed",
        });
      }
    });

    socket.on("CALL_ACCEPT", async (data, cb) => {
      try {
        const {
          accessToken,
          roomId,
          toUserId,
          callType = "audio",
          isGroup = false,
          memberUserIds = [],
        } = data || {};
        const userId = parseUserIdFromToken(accessToken);

        if (!roomId || !toUserId) {
          throw new Error("roomId and toUserId are required");
        }

        await ensureMembership({ roomId, userId });
        await ensureMembership({ roomId, userId: toUserId });

        io.to(toUserId).emit("chat:call_accepted", {
          roomId,
          fromUserId: userId,
          callType,
          isGroup: Boolean(isGroup),
          memberUserIds: Array.isArray(memberUserIds) ? memberUserIds : [],
          createdAt: new Date().toISOString(),
        });

        if (isGroup && Array.isArray(memberUserIds) && memberUserIds.length) {
          const normalizedMemberIds = normalizeMemberIds(memberUserIds);

          let meeting = activeGroupMeetings.get(roomId);
          if (!meeting) {
            const roomInfo = await prisma.chatRoom.findUnique({
              where: { id: roomId },
              select: { name: true },
            });

            meeting = {
              roomId,
              callType,
              memberUserIds: normalizedMemberIds,
              participantUserIds: new Set(),
              participantNames: {},
              roomName: roomInfo?.name || "Group",
              startedByUserId: toUserId,
              updatedAt: Date.now(),
            };
            activeGroupMeetings.set(roomId, meeting);
          }

          const acceptedUser = await prisma.user.findUnique({
            where: { id: userId },
            select: { fullName: true, email: true },
          });

          meeting.participantUserIds.add(userId);
          meeting.participantNames[userId] = acceptedUser?.fullName || acceptedUser?.email || userId;
          meeting.memberUserIds = normalizedMemberIds.length ? normalizedMemberIds : meeting.memberUserIds;
          meeting.callType = callType || meeting.callType;
          meeting.updatedAt = Date.now();

          for (const memberId of normalizedMemberIds) {
            io.to(memberId).emit("chat:call_participant_joined", {
              roomId,
              userId,
              userName: acceptedUser?.fullName || acceptedUser?.email || userId,
              callType,
              memberUserIds: normalizedMemberIds,
              createdAt: new Date().toISOString(),
            });
          }

          emitMeetingState(meeting);
        }

        safeCallback(cb, {
          status: "success",
          message: "Call accepted",
        });
      } catch (error) {
        safeCallback(cb, {
          status: "error",
          message: error.message || "Call accept failed",
        });
      }
    });

    socket.on("CALL_REJECT", async (data, cb) => {
      try {
        const { accessToken, roomId, toUserId } = data || {};
        const userId = parseUserIdFromToken(accessToken);

        if (!roomId || !toUserId) {
          throw new Error("roomId and toUserId are required");
        }

        await ensureMembership({ roomId, userId });
        await ensureMembership({ roomId, userId: toUserId });

        io.to(toUserId).emit("chat:call_rejected", {
          roomId,
          fromUserId: userId,
          createdAt: new Date().toISOString(),
        });

        safeCallback(cb, {
          status: "success",
          message: "Call rejected",
        });
      } catch (error) {
        safeCallback(cb, {
          status: "error",
          message: error.message || "Call reject failed",
        });
      }
    });

    socket.on("CALL_SIGNAL", async (data, cb) => {
      try {
        const { accessToken, roomId, toUserId, signalType, signal } = data || {};
        const userId = parseUserIdFromToken(accessToken);

        if (!roomId || !toUserId || !signalType || !signal) {
          throw new Error("roomId, toUserId, signalType and signal are required");
        }

        await ensureMembership({ roomId, userId });
        await ensureMembership({ roomId, userId: toUserId });

        io.to(toUserId).emit("chat:call_signal", {
          roomId,
          fromUserId: userId,
          signalType,
          signal,
        });

        safeCallback(cb, {
          status: "success",
          message: "Signal relayed",
        });
      } catch (error) {
        safeCallback(cb, {
          status: "error",
          message: error.message || "Call signal failed",
        });
      }
    });

    socket.on("CALL_END", async (data, cb) => {
      try {
        const { accessToken, roomId, targetUserId } = data || {};
        const userId = parseUserIdFromToken(accessToken);

        if (!roomId || !targetUserId) {
          throw new Error("roomId and targetUserId are required");
        }

        await ensureMembership({ roomId, userId });
        await ensureMembership({ roomId, userId: targetUserId });

        io.to(targetUserId).emit("chat:call_ended", {
          roomId,
          fromUserId: userId,
          createdAt: new Date().toISOString(),
        });

        const meeting = activeGroupMeetings.get(roomId);
        if (meeting) {
          if (meeting.participantUserIds.has(userId)) {
            meeting.participantUserIds.delete(userId);
            delete meeting.participantNames[userId];
          }

          meeting.updatedAt = Date.now();
          meeting.memberUserIds.forEach((memberId) => {
            io.to(memberId).emit("chat:call_participant_left", {
              roomId,
              userId,
              participantUserIds: Array.from(meeting.participantUserIds),
              memberUserIds: meeting.memberUserIds,
              callType: meeting.callType,
              createdAt: new Date().toISOString(),
            });
          });

          closeMeetingIfEmpty(roomId);
        }

        safeCallback(cb, {
          status: "success",
          message: "Call ended",
        });
      } catch (error) {
        safeCallback(cb, {
          status: "error",
          message: error.message || "Call end failed",
        });
      }
    });

    socket.on("CALL_GROUP_JOIN", async (data, cb) => {
      try {
        const { accessToken, roomId } = data || {};
        const userId = parseUserIdFromToken(accessToken);

        if (!roomId) {
          throw new Error("roomId is required");
        }

        await ensureMembership({ roomId, userId });

        const meeting = activeGroupMeetings.get(roomId);
        if (!meeting) {
          throw new Error("No active group meeting");
        }

        const joinedUser = await prisma.user.findUnique({
          where: { id: userId },
          select: { fullName: true, email: true },
        });

        meeting.participantUserIds.add(userId);
        meeting.participantNames[userId] = joinedUser?.fullName || joinedUser?.email || userId;
        meeting.updatedAt = Date.now();

        const participants = Array.from(meeting.participantUserIds);
        meeting.memberUserIds.forEach((memberId) => {
          io.to(memberId).emit("chat:call_participant_joined", {
            roomId,
            userId,
            userName: joinedUser?.fullName || joinedUser?.email || userId,
            callType: meeting.callType,
            memberUserIds: meeting.memberUserIds,
            participantUserIds: participants,
            createdAt: new Date().toISOString(),
          });
        });

        emitMeetingState(meeting);

        safeCallback(cb, {
          status: "success",
          message: "Joined group meeting",
          data: getMeetingPayload(meeting),
        });
      } catch (error) {
        safeCallback(cb, {
          status: "error",
          message: error.message || "Join group meeting failed",
        });
      }
    });

    socket.on("CALL_GROUP_LEAVE", async (data, cb) => {
      try {
        const { accessToken, roomId } = data || {};
        const userId = parseUserIdFromToken(accessToken);

        if (!roomId) {
          throw new Error("roomId is required");
        }

        await ensureMembership({ roomId, userId });

        const meeting = activeGroupMeetings.get(roomId);
        if (!meeting) {
          safeCallback(cb, {
            status: "success",
            message: "Meeting already closed",
          });
          return;
        }

        if (meeting.participantUserIds.has(userId)) {
          meeting.participantUserIds.delete(userId);
          delete meeting.participantNames[userId];
          meeting.updatedAt = Date.now();

          meeting.memberUserIds.forEach((memberId) => {
            io.to(memberId).emit("chat:call_participant_left", {
              roomId,
              userId,
              participantUserIds: Array.from(meeting.participantUserIds),
              memberUserIds: meeting.memberUserIds,
              callType: meeting.callType,
              createdAt: new Date().toISOString(),
            });
          });
        }

        closeMeetingIfEmpty(roomId);

        safeCallback(cb, {
          status: "success",
          message: "Left group meeting",
        });
      } catch (error) {
        safeCallback(cb, {
          status: "error",
          message: error.message || "Leave group meeting failed",
        });
      }
    });
  });
};

export const getIO = () => io;

export const getUserDeviceMap = () => userDeviceMap;
