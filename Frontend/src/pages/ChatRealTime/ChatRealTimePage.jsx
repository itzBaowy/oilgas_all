import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SidebarChat from "./SidebarChat";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Phone, Video, Info, Paperclip, Image as ImageIcon, Send, Smile, Search, ChevronLeft, ChevronDown, ZoomIn, ZoomOut, X } from "lucide-react";
import * as S from "./styles/ChatRealTimePage.styled";
import { useUserStore } from "@/store/UserStore";
import {
  createChatRoomService,
  getChatBasicIconsService,
  getChatRoomMessagesService,
  getChatRoomsService,
  markChatRoomAsReadService,
  removeTempChatAttachmentService,
  sendChatRoomMessageService,
  uploadTempChatAttachmentService,
} from "@/services/Chat/ChatRoomService";
import { getAvatarImageSrc } from "@/utils/avatarConstants";
import { useSearchChatUsers } from "@/hooks/SystemHooks/useSearchChatUsers";
import { socket } from "@/socket";
import { authCookie } from "@/utils/AuthCookie";
import { useGlobalCall } from "@/context/GlobalCallContext";
import { toast } from "sonner";

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MIN_IMAGE_PREVIEW_ZOOM = 0.5;
const MAX_IMAGE_PREVIEW_ZOOM = 4;

const clampZoom = (zoom) => Math.min(MAX_IMAGE_PREVIEW_ZOOM, Math.max(MIN_IMAGE_PREVIEW_ZOOM, zoom));

const formatBytes = (bytes) => {
  const size = Number(bytes) || 0;
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
};

const formatMessageTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
};

const toAvatarUrl = (avatarCloudId, seed) => {
  if (avatarCloudId) {
    return getAvatarImageSrc(avatarCloudId);
  }
  return `https://i.pravatar.cc/150?u=${seed}`;
};

const toMessageStatusText = (message, { isLatestOwnMessage = false } = {}) => {
  if (message?.localStatus === "SENDING") return "Sending...";
  if (message?.localStatus === "FAILED") return "Failed";

  if (message?.deliveryStatus === "SEEN" && !isLatestOwnMessage) {
    return "Read";
  }

  switch (message?.deliveryStatus) {
    case "SEEN":
      return "Seen";
    case "READ":
      return "Read";
    case "SENT":
      return "Sent";
    default:
      return "Sent";
  }
};

const parseAttachmentContent = (content) => {
  if (!content) return null;

  try {
    const parsed = JSON.parse(content);
    if (parsed && typeof parsed === "object") {
      return parsed;
    }
    return null;
  } catch (_) {
    return null;
  }
};

const ChatRealTimePage = () => {
  const user = useUserStore((state) => state.user);

  const [conversations, setConversations] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);
  const [messageInput, setMessageInput] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [onlineUserMap, setOnlineUserMap] = useState({});
  const [userSearchOpen, setUserSearchOpen] = useState(false);
  const [userSearchKeyword, setUserSearchKeyword] = useState("");
  const [userSearchMode, setUserSearchMode] = useState("direct");
  const [groupNameInput, setGroupNameInput] = useState("");
  const [selectedGroupUsers, setSelectedGroupUsers] = useState([]);
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [showScrollDownButton, setShowScrollDownButton] = useState(false);
  const [hasUnreadLatestMessage, setHasUnreadLatestMessage] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [emojiGroups, setEmojiGroups] = useState([]);
  const [isEmojiLoading, setIsEmojiLoading] = useState(false);
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState(null);
  const [imagePreviewState, setImagePreviewState] = useState({
    isOpen: false,
    url: "",
    name: "",
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    isDragging: false,
  });

  const {
    startCall,
    startGroupCall,
    reconnectGroupCall,
    hasOngoingCall,
    activeCall,
    groupCallRooms,
  } = useGlobalCall();

  const messagesAreaRef = useRef(null);
  const messageInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const onlineUserMapRef = useRef({});
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const pendingAttachmentRef = useRef(null);

  const { data: usersByEmail, isFetching: userSearchLoading } = useSearchChatUsers(userSearchKeyword);

  const userSearchResults = usersByEmail?.items || [];

  const withPresenceStatus = useCallback((items, map) => {
    return items.map((item) => {
      if (item?.isGroup || !item?.directUserId) {
        return item;
      }

      const isOnline = Boolean(map[item.directUserId]);
      return {
        ...item,
        status: isOnline ? "online" : "offline",
      };
    });
  }, []);

  const fetchConversations = useCallback(async () => {
    if (!user?.id) return;

    const response = await getChatRoomsService({
      tab: activeTab,
      search: searchKeyword,
    });

    const items = response?.data?.data?.items || [];
    const normalizedItems = withPresenceStatus(items, onlineUserMapRef.current);
    setConversations(normalizedItems);

    setSelectedChat((prevSelected) => {
      if (!prevSelected) return prevSelected;

      const latestSelected = normalizedItems.find((item) => item.id === prevSelected.id);
      if (!latestSelected) return prevSelected;

      const changed =
        latestSelected.lastMessageAt !== prevSelected.lastMessageAt ||
        latestSelected.unread !== prevSelected.unread ||
        latestSelected.name !== prevSelected.name ||
        latestSelected.avatarCloudId !== prevSelected.avatarCloudId ||
        latestSelected.status !== prevSelected.status;

      return changed ? latestSelected : prevSelected;
    });

    return normalizedItems;
  }, [activeTab, searchKeyword, user?.id, withPresenceStatus]);

  const fetchAllConversations = useCallback(async () => {
    if (!user?.id) return [];

    const response = await getChatRoomsService({
      tab: "All",
      search: "",
    });

    const items = response?.data?.data?.items || [];
    return withPresenceStatus(items, onlineUserMapRef.current);
  }, [user?.id, withPresenceStatus]);

  useEffect(() => {
    onlineUserMapRef.current = onlineUserMap;

    setConversations((prev) => withPresenceStatus(prev, onlineUserMap));
    setSelectedChat((prev) => {
      if (!prev) return prev;

      const [next] = withPresenceStatus([prev], onlineUserMap);
      return next;
    });
  }, [onlineUserMap, withPresenceStatus]);

  useEffect(() => {
    if (!user?.id) return;

    const applyOnlineList = (ids = []) => {
      const nextMap = {};
      ids.forEach((id) => {
        if (id) {
          nextMap[id] = true;
        }
      });
      setOnlineUserMap(nextMap);
    };

    const requestOnlineUsers = () => {
      socket.emit("chat:get_online_users", {}, (ack) => {
        if (!ack || ack.status !== "success") return;
        applyOnlineList(ack?.data?.userIds || []);
      });
    };

    const handlePresenceChanged = (payload) => {
      const targetUserId = payload?.userId;
      if (!targetUserId) return;

      setOnlineUserMap((prev) => {
        const next = { ...prev };
        if (payload?.isOnline) {
          next[targetUserId] = true;
        } else {
          delete next[targetUserId];
        }
        return next;
      });
    };

    if (socket.connected) {
      requestOnlineUsers();
    }

    socket.on("connect", requestOnlineUsers);
    socket.on("chat:user_presence_changed", handlePresenceChanged);

    return () => {
      socket.off("connect", requestOnlineUsers);
      socket.off("chat:user_presence_changed", handlePresenceChanged);
    };
  }, [user?.id]);

  const ensureRoomSelected = useCallback(async (roomId) => {
    if (!roomId) return;
    if (selectedChat?.id === roomId) return true;

    let matchedRoom = conversations.find((item) => item.id === roomId);
    if (!matchedRoom) {
      const latestItems = await fetchConversations();
      matchedRoom = (latestItems || []).find((item) => item.id === roomId);
    }

    if (!matchedRoom) {
      const allItems = await fetchAllConversations();
      matchedRoom = allItems.find((item) => item.id === roomId);

      if (allItems.length) {
        setConversations((prev) => {
          const byId = new Map(prev.map((item) => [item.id, item]));
          allItems.forEach((item) => byId.set(item.id, item));
          return Array.from(byId.values());
        });
      }
    }

    if (matchedRoom) {
      setSelectedChat(matchedRoom);
      return true;
    }

    return false;
  }, [selectedChat?.id, conversations, fetchConversations, fetchAllConversations]);

  const fetchMessages = useCallback(async (roomId) => {
    const response = await getChatRoomMessagesService(roomId, {
      page: 1,
      pageSize: 100,
    });
    const items = response?.data?.data?.items || [];
    setMessages(items);
    await markChatRoomAsReadService(roomId);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchConversations().catch((error) => {
        console.error("Failed to load conversations", error);
      });
    }, 250);

    return () => clearTimeout(timeout);
  }, [fetchConversations]);

  const selectedChatAvatar = useMemo(() => {
    if (!selectedChat) return "";
    return toAvatarUrl(selectedChat.avatarCloudId, selectedChat.id);
  }, [selectedChat]);

  const selectedGroupMeeting = useMemo(() => {
    if (!selectedChat?.isGroup || !selectedChat?.id) return null;
    return groupCallRooms?.[selectedChat.id] || null;
  }, [groupCallRooms, selectedChat?.id, selectedChat?.isGroup]);

  const canReconnectGroupCall = useMemo(() => {
    if (!selectedGroupMeeting || !selectedChat?.isGroup) return false;
    if (!selectedChat?.memberUserIds?.length) return false;

    if (!activeCall) return true;
    return activeCall.isGroup && activeCall.roomId === selectedChat.id;
  }, [activeCall, selectedChat?.id, selectedChat?.isGroup, selectedChat?.memberUserIds, selectedGroupMeeting]);

  const latestOwnMessageId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i]?.senderId === user?.id) {
        return messages[i].id;
      }
    }

    return null;
  }, [messages, user?.id]);

  const isNearBottom = useCallback(() => {
    const container = messagesAreaRef.current;
    if (!container) return true;

    const threshold = 80;
    return container.scrollHeight - container.scrollTop - container.clientHeight <= threshold;
  }, []);

  const scrollToLatestMessage = useCallback((smooth = true) => {
    const container = messagesAreaRef.current;
    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });

    setShowScrollDownButton(false);
    setHasUnreadLatestMessage(false);
  }, []);

  const handleMessagesScroll = useCallback(() => {
    const nearBottom = isNearBottom();
    if (nearBottom) {
      setHasUnreadLatestMessage(false);
      setShowScrollDownButton(false);
      return;
    }

    setShowScrollDownButton(true);
  }, [isNearBottom]);

  const handleStartCall = useCallback(async (callType) => {
    if (!selectedChat?.id) return;

    if (selectedChat.isGroup) {
      await startGroupCall({
        roomId: selectedChat.id,
        memberUserIds: selectedChat.memberUserIds || [],
        roomName: selectedChat.name,
        callType,
      });
      return;
    }

    if (!selectedChat?.directUserId) return;

    await startCall({
      roomId: selectedChat.id,
      peerUserId: selectedChat.directUserId,
      peerUserName: selectedChat.name,
      callType,
    });
  }, [selectedChat, startCall, startGroupCall]);

  useEffect(() => {
    if (!selectedChat?.id || !user?.id) return;

    const accessToken = authCookie.getAccessToken?.();
    if (!accessToken) return;

    const joinRoom = () => {
      socket.emit("JOIN_ROOM", {
        roomId: selectedChat.id,
        accessToken,
      });
    };

    if (socket.connected) {
      joinRoom();
    }

    socket.on("connect", joinRoom);

    return () => {
      socket.off("connect", joinRoom);
    };
  }, [selectedChat?.id, user?.id]);

  useEffect(() => {
    const raw = sessionStorage.getItem("pendingIncomingCall");
    if (!raw) return;
    if (!user?.id) return;

    try {
      const pendingCall = JSON.parse(raw);
      if (!pendingCall?.roomId || !pendingCall?.fromUserId) return;

      if (!selectedChat) {
        setIsMessagesLoading(true);
        ensureRoomSelected(pendingCall.roomId)
          .then((isSelected) => {
            if (!isSelected) {
              throw new Error("Cannot resolve incoming call room");
            }

            return fetchMessages(pendingCall.roomId);
          })
          .then(() => {
            sessionStorage.removeItem("pendingIncomingCall");
          })
          .catch((error) => {
            console.error("Failed to load pending incoming call conversation", error);
            setMessages([]);
          })
          .finally(() => {
            setIsMessagesLoading(false);
          });
      } else {
        sessionStorage.removeItem("pendingIncomingCall");
      }
    } catch (error) {
      console.error("Invalid pending incoming call payload", error);
      sessionStorage.removeItem("pendingIncomingCall");
    }
  }, [user?.id, selectedChat, ensureRoomSelected, fetchMessages]);

  useEffect(() => {
    const handleMessageCreated = (payload) => {
      if (!payload?.roomId) return;

      if (selectedChat?.id === payload.roomId) {
        setMessages((prev) => {
          if (prev.some((item) => item.id === payload.id)) return prev;

          const senderName = payload.senderName || "Unknown";
          const nextMessage = {
            id: payload.id,
            roomId: payload.roomId,
            senderId: payload.senderId,
            content: payload.content,
            messageType: payload.messageType,
            createdAt: payload.createdAt,
            deliveryStatus: payload.deliveryStatus || "SENT",
            sender: {
              id: payload.senderId,
              fullName: senderName,
              avatarCloudId: payload.senderAvatarCloudId || null,
            },
          };

          if (payload.senderId === user?.id) {
            const pendingIndex = prev.findIndex(
              (item) =>
                item.localStatus === "SENDING" &&
                item.senderId === payload.senderId &&
                item.content === payload.content
            );

            if (pendingIndex >= 0) {
              const cloned = [...prev];
              cloned[pendingIndex] = nextMessage;
              return cloned;
            }
          }

          return [...prev, nextMessage];
        });

        markChatRoomAsReadService(payload.roomId).catch(() => {});
      }

      fetchConversations().catch(() => {});
    };

    socket.on("chat:message_created", handleMessageCreated);

    return () => {
      socket.off("chat:message_created", handleMessageCreated);
    };
  }, [selectedChat?.id, fetchConversations]);

  useEffect(() => {
    const handleReadUpdated = (payload) => {
      if (!payload?.roomId || selectedChat?.id !== payload.roomId) return;
      if (payload.userId === user?.id) return;

      setMessages((prev) =>
        prev.map((item) => {
          if (item.senderId !== user?.id) return item;
          if (!item.createdAt || !payload.readAt) return item;

          const messageTime = new Date(item.createdAt).getTime();
          const readTime = new Date(payload.readAt).getTime();
          if (Number.isNaN(messageTime) || Number.isNaN(readTime)) return item;

          if (readTime >= messageTime) {
            return {
              ...item,
              deliveryStatus: "SEEN",
            };
          }

          return item;
        })
      );

      fetchConversations().catch(() => {});
    };

    socket.on("chat:read_updated", handleReadUpdated);

    return () => {
      socket.off("chat:read_updated", handleReadUpdated);
    };
  }, [selectedChat?.id, user?.id, fetchConversations]);

  useEffect(() => {
    const handleRoomCreated = () => {
      fetchConversations().catch(() => {});
    };

    socket.on("chat:room_created", handleRoomCreated);

    return () => {
      socket.off("chat:room_created", handleRoomCreated);
    };
  }, [fetchConversations]);

  useEffect(() => {
    const handleConversationUpdated = () => {
      fetchConversations().catch(() => {});
    };

    socket.on("chat:conversation_updated", handleConversationUpdated);

    return () => {
      socket.off("chat:conversation_updated", handleConversationUpdated);
    };
  }, [fetchConversations]);

  const handleSelectConversation = async (chat) => {
    if (!chat?.id) return;
    if (selectedChat?.id === chat.id) return;

    setIsMessagesLoading(true);
    setShowScrollDownButton(false);
    setHasUnreadLatestMessage(false);
    setConversations((prev) =>
      prev.map((item) =>
        item.id === chat.id
          ? {
              ...item,
              unread: 0,
            }
          : item
      )
    );
    setSelectedChat(chat);
    try {
      await fetchMessages(chat.id);
      await fetchConversations();
    } catch (error) {
      console.error("Failed to load messages", error);
      setMessages([]);
    } finally {
      setIsMessagesLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!selectedChat) return;

    const content = messageInput.trim();
    if (!content && !pendingAttachment) return;

    if (pendingAttachment) {
      if (pendingAttachment.status === "uploading") {
        toast.info("Please wait for upload to finish");
        return;
      }

      if (pendingAttachment.status === "failed" || !pendingAttachment.uploaded) {
        toast.error("Attachment upload failed");
        return;
      }

      try {
        setIsUploadingAttachment(true);

        setMessageInput("");

        const response = await sendChatRoomMessageService(selectedChat.id, {
          content,
          uploadedAttachment: pendingAttachment.uploaded,
        });
        const createdMessage = response?.data?.data;

        if (createdMessage && !socket.connected) {
          setMessages((prev) => [...prev, createdMessage]);
        }

        setPendingAttachment((prev) => {
          if (prev?.previewUrl) {
            window.URL.revokeObjectURL(prev.previewUrl);
          }
          return null;
        });

        await fetchConversations();
      } catch (error) {
        console.error("Failed to send attachment", error);
        toast.error("Cannot upload attachment");
      } finally {
        setIsUploadingAttachment(false);
      }

      return;
    }

    try {
      setMessageInput("");

      const tempId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const optimisticMessage = {
        id: tempId,
        roomId: selectedChat.id,
        senderId: user?.id,
        content,
        messageType: "TEXT",
        createdAt: new Date().toISOString(),
        localStatus: "SENDING",
        sender: {
          id: user?.id,
          fullName: user?.fullName || "You",
          avatarCloudId: user?.avatarCloudId || null,
        },
      };

      setMessages((prev) => [...prev, optimisticMessage]);

      const accessToken = authCookie.getAccessToken?.();

      if (socket.connected && accessToken) {
        socket.emit(
          "SEND_MESSAGE",
          {
            roomId: selectedChat.id,
            content,
            accessToken,
          },
          (ack) => {
            if (!ack || ack.status === "success") return;

            setMessages((prev) =>
              prev.map((item) =>
                item.id === tempId
                  ? {
                      ...item,
                      localStatus: "FAILED",
                    }
                  : item
              )
            );
          }
        );
      } else {
        const response = await sendChatRoomMessageService(selectedChat.id, { content });
        const createdMessage = response?.data?.data;

        if (createdMessage) {
          setMessages((prev) =>
            prev.map((item) =>
              item.id === tempId
                ? {
                    ...createdMessage,
                    sender: createdMessage.sender || optimisticMessage.sender,
                  }
                : item
            )
          );
        } else {
          setMessages((prev) =>
            prev.map((item) =>
              item.id === tempId
                ? {
                    ...item,
                    localStatus: "FAILED",
                  }
                : item
            )
          );
        }

        await fetchConversations();
      }
    } catch (error) {
      console.error("Failed to send message", error);
    }
  };

  const validateAttachmentFile = useCallback((file, { imageOnly = false } = {}) => {
    if (!file) return false;

    const isImage = String(file.type || "").startsWith("image/");
    if (imageOnly && !isImage) {
      toast.error("Only image files are allowed");
      return false;
    }

    const limitBytes = isImage ? MAX_IMAGE_SIZE_BYTES : MAX_FILE_SIZE_BYTES;
    if (file.size > limitBytes) {
      toast.error(isImage ? "Image must not exceed 5MB" : "File must not exceed 10MB");
      return false;
    }

    return true;
  }, []);

  const removeUploadedTempAttachment = useCallback(async (uploaded, { keepalive = false } = {}) => {
    if (!uploaded?.cloudId) return;

    const mimeType = uploaded?.mimeType || "application/octet-stream";
    const accessToken = authCookie.getAccessToken?.();

    if (keepalive && accessToken) {
      const baseUrl = import.meta.env.VITE_BASE_URL || "";
      try {
        await fetch(`${baseUrl}/api/chat-rooms/attachments/temp`, {
          method: "DELETE",
          keepalive: true,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ cloudId: uploaded.cloudId, mimeType }),
        });
        return;
      } catch (_) {
        // fallback to axios below
      }
    }

    try {
      await removeTempChatAttachmentService({
        cloudId: uploaded.cloudId,
        mimeType,
      });
    } catch (error) {
      console.error("Failed to cleanup temp attachment", error);
    }
  }, []);

  const clearPendingAttachment = useCallback(async () => {
    const current = pendingAttachment;

    if (current?.previewUrl) {
      window.URL.revokeObjectURL(current.previewUrl);
    }

    setPendingAttachment(null);

    if (current?.uploaded) {
      await removeUploadedTempAttachment(current.uploaded);
    }
  }, [pendingAttachment, removeUploadedTempAttachment]);

  const uploadAttachmentDraft = useCallback(async (file, { imageOnly = false } = {}) => {
    if (!validateAttachmentFile(file, { imageOnly })) return;

    const kind = imageOnly ? "image" : "file";
    const nextPreviewUrl = String(file.type || "").startsWith("image/")
      ? window.URL.createObjectURL(file)
      : null;

    if (pendingAttachment?.previewUrl) {
      window.URL.revokeObjectURL(pendingAttachment.previewUrl);
    }
    if (pendingAttachment?.uploaded) {
      await removeUploadedTempAttachment(pendingAttachment.uploaded);
    }

    setPendingAttachment({
      kind,
      fileName: file.name,
      fileSize: file.size,
      previewUrl: nextPreviewUrl,
      status: "uploading",
      uploaded: null,
    });

    try {
      setIsUploadingAttachment(true);

      const formData = new FormData();
      formData.append("file", file);
      if (imageOnly) {
        formData.append("forceImage", "true");
      }

      const response = await uploadTempChatAttachmentService(formData);
      const uploaded = response?.data?.data;

      if (!uploaded?.cloudId || !uploaded?.url) {
        throw new Error("Invalid uploaded payload");
      }

      setPendingAttachment((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          status: "ready",
          uploaded,
        };
      });
    } catch (error) {
      console.error("Failed to upload temp attachment", error);
      setPendingAttachment((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          status: "failed",
        };
      });
      toast.error("Cannot upload attachment");
    } finally {
      setIsUploadingAttachment(false);
    }
  }, [pendingAttachment, removeUploadedTempAttachment, validateAttachmentFile]);

  const handleSelectFile = useCallback((event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    uploadAttachmentDraft(file, { imageOnly: false });
  }, [uploadAttachmentDraft]);

  const handleSelectImage = useCallback((event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    uploadAttachmentDraft(file, { imageOnly: true });
  }, [uploadAttachmentDraft]);

  const handlePasteImage = useCallback((event) => {
    const items = Array.from(event.clipboardData?.items || []);
    const imageItem = items.find((item) => item.type?.startsWith("image/"));
    if (!imageItem) return;

    const file = imageItem.getAsFile();
    if (!file) return;

    event.preventDefault();
    uploadAttachmentDraft(file, { imageOnly: true });
  }, [uploadAttachmentDraft]);

  const loadBasicIcons = useCallback(async () => {
    if (emojiGroups.length > 0 || isEmojiLoading) return;

    setIsEmojiLoading(true);
    try {
      const response = await getChatBasicIconsService();
      const items = response?.data?.data?.items;
      if (Array.isArray(items)) {
        setEmojiGroups(items);
      }
    } catch (error) {
      console.error("Failed to load chat icons", error);
      toast.error("Cannot load emojis");
    } finally {
      setIsEmojiLoading(false);
    }
  }, [emojiGroups.length, isEmojiLoading]);

  const handleToggleEmojiPicker = useCallback(() => {
    setIsEmojiPickerOpen((prev) => {
      const next = !prev;
      if (next) {
        loadBasicIcons().catch(() => {});
      }
      return next;
    });
  }, [loadBasicIcons]);

  const handlePickEmoji = useCallback((emoji) => {
    if (!emoji) return;

    const inputElement = messageInputRef.current;
    if (!inputElement) {
      setMessageInput((prev) => `${prev}${emoji}`);
      return;
    }

    const start = inputElement.selectionStart ?? messageInput.length;
    const end = inputElement.selectionEnd ?? start;

    setMessageInput((prev) => {
      const nextValue = `${prev.slice(0, start)}${emoji}${prev.slice(end)}`;

      setTimeout(() => {
        inputElement.focus();
        const caret = start + emoji.length;
        inputElement.setSelectionRange(caret, caret);
      }, 0);

      return nextValue;
    });
  }, [messageInput.length]);

  useEffect(() => {
    if (!isEmojiPickerOpen) return;

    const handleOutsideClick = (event) => {
      if (!emojiPickerRef.current) return;
      if (emojiPickerRef.current.contains(event.target)) return;

      setIsEmojiPickerOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isEmojiPickerOpen]);

  const openImagePreview = useCallback((url, name) => {
    if (!url) return;
    setImagePreviewState({
      isOpen: true,
      url,
      name: name || "image",
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      isDragging: false,
    });
  }, []);

  const closeImagePreview = useCallback(() => {
    setImagePreviewState((prev) => ({ ...prev, isOpen: false, isDragging: false }));
  }, []);

  const setImageZoom = useCallback((nextZoom) => {
    setImagePreviewState((prev) => ({
      ...prev,
      zoom: clampZoom(nextZoom),
    }));
  }, []);

  const zoomInImage = useCallback(() => {
    setImagePreviewState((prev) => ({
      ...prev,
      zoom: clampZoom(prev.zoom + 0.1),
    }));
  }, []);

  const zoomOutImage = useCallback(() => {
    setImagePreviewState((prev) => ({
      ...prev,
      zoom: clampZoom(prev.zoom - 0.1),
    }));
  }, []);

  const resetImageZoom = useCallback(() => {
    setImagePreviewState((prev) => ({
      ...prev,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      isDragging: false,
    }));
  }, []);

  const handlePreviewMouseDown = useCallback((event) => {
    if (event.button !== 0) return;

    setImagePreviewState((prev) => {
      if (prev.zoom <= 1) return prev;

      return {
        ...prev,
        isDragging: true,
        dragStartX: event.clientX - prev.offsetX,
        dragStartY: event.clientY - prev.offsetY,
      };
    });
  }, []);

  const handlePreviewMouseMove = useCallback((event) => {
    setImagePreviewState((prev) => {
      if (!prev.isDragging) return prev;

      return {
        ...prev,
        offsetX: event.clientX - (prev.dragStartX || 0),
        offsetY: event.clientY - (prev.dragStartY || 0),
      };
    });
  }, []);

  const handlePreviewMouseUp = useCallback(() => {
    setImagePreviewState((prev) => {
      if (!prev.isDragging) return prev;
      return {
        ...prev,
        isDragging: false,
      };
    });
  }, []);

  const handleDownloadAttachment = useCallback(async (url, fileName) => {
    if (!url) return;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Download failed with status ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName || "attachment";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Failed to download attachment", error);
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }, []);

  const handlePreviewWheel = useCallback((event) => {
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.1 : -0.1;

    setImagePreviewState((prev) => ({
      ...prev,
      zoom: clampZoom(prev.zoom + delta),
    }));
  }, []);

  useEffect(() => {
    pendingAttachmentRef.current = pendingAttachment;
  }, [pendingAttachment]);

  useEffect(() => {
    if (!imagePreviewState.isOpen) return;

    const handleEsc = (event) => {
      if (event.key === "Escape") {
        closeImagePreview();
      }
    };

    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, [imagePreviewState.isOpen, closeImagePreview]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (!pendingAttachment?.uploaded) return;
      removeUploadedTempAttachment(pendingAttachment.uploaded, { keepalive: true });
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [pendingAttachment?.uploaded, removeUploadedTempAttachment]);

  useEffect(() => {
    return () => {
      const latest = pendingAttachmentRef.current;
      if (latest?.previewUrl) {
        window.URL.revokeObjectURL(latest.previewUrl);
      }

      if (latest?.uploaded) {
        removeUploadedTempAttachment(latest.uploaded, { keepalive: true });
      }
    };
  }, [removeUploadedTempAttachment]);

  useEffect(() => {
    if (!selectedChat?.id || isMessagesLoading) return;
    scrollToLatestMessage(false);
  }, [selectedChat?.id, isMessagesLoading, scrollToLatestMessage]);

  useEffect(() => {
    if (!messages.length || isMessagesLoading) return;

    const lastMessage = messages[messages.length - 1];
    const mine = lastMessage?.senderId === user?.id;
    const nearBottom = isNearBottom();

    if (nearBottom || mine) {
      scrollToLatestMessage(mine);
      return;
    }

    setHasUnreadLatestMessage(true);
    setShowScrollDownButton(true);
  }, [messages, isMessagesLoading, user?.id, isNearBottom, scrollToLatestMessage]);

  const resetUserSearchPanel = useCallback(() => {
    setUserSearchKeyword("");
    setUserSearchMode("direct");
    setGroupNameInput("");
    setSelectedGroupUsers([]);
  }, []);

  const handleToggleUserSearch = useCallback(() => {
    setUserSearchOpen((prev) => {
      const next = !prev;
      if (!next) {
        resetUserSearchPanel();
      }
      return next;
    });
  }, [resetUserSearchPanel]);

  const handlePickUserToChat = useCallback(async (targetUser) => {
    if (userSearchMode === "group") {
      setSelectedGroupUsers((prev) => {
        const exists = prev.some((item) => item.id === targetUser.id);
        if (exists) {
          return prev.filter((item) => item.id !== targetUser.id);
        }
        return [...prev, targetUser];
      });
      return;
    }

    try {
      const response = await createChatRoomService({
        targetUserIds: [targetUser.id],
      });

      const createdOrExistingRoom = response?.data?.data;
      await fetchConversations();

      if (createdOrExistingRoom?.id) {
        const roomResponse = await getChatRoomsService({ tab: "All", search: "" });
        const rooms = roomResponse?.data?.data?.items || [];
        const matchedRoom = rooms.find((item) => item.id === createdOrExistingRoom.id);
        if (matchedRoom) {
          await handleSelectConversation(matchedRoom);
        }
      }

      setUserSearchOpen(false);
      resetUserSearchPanel();
    } catch (error) {
      console.error("Failed to create/open direct chat", error);
    }
  }, [fetchConversations, resetUserSearchPanel, userSearchMode]);

  const handleCreateGroupChat = useCallback(async () => {
    if (isCreatingGroup) return;

    const trimmedGroupName = groupNameInput.trim();
    if (!trimmedGroupName) {
      toast.error("Please enter a group name");
      return;
    }

    if (selectedGroupUsers.length < 2) {
      toast.error("Please select at least 2 members");
      return;
    }

    setIsCreatingGroup(true);
    try {
      const response = await createChatRoomService({
        name: trimmedGroupName,
        targetUserIds: selectedGroupUsers.map((item) => item.id),
      });

      const createdRoom = response?.data?.data;
      const latestItems = await fetchConversations();

      if (createdRoom?.id) {
        const matchedRoom = (latestItems || []).find((item) => item.id === createdRoom.id);
        if (matchedRoom) {
          await handleSelectConversation(matchedRoom);
        } else {
          await ensureRoomSelected(createdRoom.id);
          await fetchMessages(createdRoom.id);
        }
      }

      setUserSearchOpen(false);
      resetUserSearchPanel();
      toast.success("Group created successfully");
    } catch (error) {
      console.error("Failed to create group chat", error);
      toast.error(error?.response?.data?.message || "Cannot create group right now");
    } finally {
      setIsCreatingGroup(false);
    }
  }, [ensureRoomSelected, fetchConversations, fetchMessages, groupNameInput, handleSelectConversation, isCreatingGroup, resetUserSearchPanel, selectedGroupUsers]);

  const handleReconnectGroupCall = useCallback(async () => {
    if (!selectedChat?.isGroup || !selectedChat?.id) return;

    const success = await reconnectGroupCall({
      roomId: selectedChat.id,
      memberUserIds: selectedChat.memberUserIds || selectedGroupMeeting?.memberUserIds || [],
      roomName: selectedChat.name,
      callType: selectedGroupMeeting?.callType || "video",
    });

    if (!success) {
      toast.error("Cannot join this group meeting right now");
    }
  }, [reconnectGroupCall, selectedChat, selectedGroupMeeting?.callType, selectedGroupMeeting?.memberUserIds]);

  return (
    <S.PageContainer>
      <S.SidebarWrapper $isOpen={!selectedChat}>
        <SidebarChat 
          onSelectConversation={handleSelectConversation}
          selectedId={selectedChat?.id} 
          conversations={conversations}
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          searchKeyword={searchKeyword}
          onSearchKeywordChange={setSearchKeyword}
          userSearchOpen={userSearchOpen}
          onToggleUserSearch={handleToggleUserSearch}
          userSearchKeyword={userSearchKeyword}
          onUserSearchKeywordChange={setUserSearchKeyword}
          userSearchMode={userSearchMode}
          onUserSearchModeChange={setUserSearchMode}
          groupName={groupNameInput}
          onGroupNameChange={setGroupNameInput}
          selectedGroupUsers={selectedGroupUsers}
          userSearchResults={userSearchResults}
          userSearchLoading={userSearchLoading}
          onPickUser={handlePickUserToChat}
          onCreateGroupChat={handleCreateGroupChat}
          isCreatingGroup={isCreatingGroup}
          activeMeetingRoomIds={Object.keys(groupCallRooms || {})}
        />
      </S.SidebarWrapper>

      {selectedChat ? (
        <S.MainChatArea $isOpen={!!selectedChat}>
          <S.Header>
            <S.HeaderUserInfo>
              <S.BackButton onClick={() => setSelectedChat(null)}>
                <ChevronLeft size={24} />
              </S.BackButton>
              <Avatar className="h-10 w-10 border border-border">
                <AvatarImage src={selectedChatAvatar} />
                <AvatarFallback className="bg-primary text-primary-foreground font-bold">
                  {selectedChat.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <S.UserDetails>
                <S.UserName>{selectedChat.name}</S.UserName>
                {selectedChat.isGroup && (
                  <S.UserStatus>{selectedChat.members} members</S.UserStatus>
                )}
              </S.UserDetails>
            </S.HeaderUserInfo>

            <S.HeaderActions>
              <S.ActionButton
                onClick={() => handleStartCall("audio")}
                disabled={hasOngoingCall || (!selectedChat?.isGroup && !selectedChat?.directUserId)}
              >
                <Phone size={20} />
              </S.ActionButton>
              <S.ActionButton
                onClick={() => handleStartCall("video")}
                disabled={hasOngoingCall || (!selectedChat?.isGroup && !selectedChat?.directUserId)}
              >
                <Video size={20} />
              </S.ActionButton>
              <S.ActionButton><Info size={20} /></S.ActionButton>
            </S.HeaderActions>
          </S.Header>

          {selectedChat.isGroup && selectedGroupMeeting && (
            <div
              style={{
                margin: "10px 16px 0",
                border: "1px solid var(--border)",
                borderRadius: 10,
                padding: "10px 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                background: "var(--secondary)",
              }}
            >
              <div style={{ fontSize: 13, color: "var(--foreground)", fontWeight: 700 }}>
                Group meeting is ongoing
              </div>
              <button
                type="button"
                onClick={handleReconnectGroupCall}
                disabled={!canReconnectGroupCall}
                style={{
                  border: "none",
                  borderRadius: 9999,
                  padding: "6px 12px",
                  cursor: canReconnectGroupCall ? "pointer" : "not-allowed",
                  background: "var(--primary)",
                  color: "var(--primary-foreground)",
                  fontWeight: 700,
                  opacity: canReconnectGroupCall ? 1 : 0.6,
                }}
              >
                Join now
              </button>
            </div>
          )}

          <S.MessagesArea ref={messagesAreaRef} onScroll={handleMessagesScroll}>
            {isMessagesLoading ? (
              <S.LoadingState>
                <S.LoadingSpinner />
                <S.LoadingText>Loading conversation...</S.LoadingText>
              </S.LoadingState>
            ) : messages.length === 0 ? (
              <S.DateDivider>
                <S.DateLabel>No messages yet</S.DateLabel>
              </S.DateDivider>
            ) : (
              messages.map((message) => {
                const isMe = message.senderId === user?.id;
                const senderName = message.sender?.fullName || "Unknown";
                const senderAvatar = toAvatarUrl(message.sender?.avatarCloudId, message.senderId || senderName);
                const isImageMessage = message.messageType === "IMAGE";
                const isFileMessage = message.messageType === "FILE";
                const attachment = isImageMessage || isFileMessage
                  ? parseAttachmentContent(message.content)
                  : null;
                const attachmentUrl = attachment?.url || null;
                const attachmentName = attachment?.name || (isImageMessage ? "image" : "file");
                const attachmentCaption = attachment?.caption || "";

                return (
                  <S.MessageGroup key={message.id} $isMe={isMe}>
                    {!isMe && (
                      <Avatar className="h-8 w-8 mt-1 border border-border">
                        <AvatarImage src={senderAvatar} />
                        <AvatarFallback className="bg-muted text-xs text-muted-foreground">
                          {senderName.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    )}

                    <S.MessageContentWrapper $isMe={isMe}>
                      <S.SenderName $isMe={isMe}>
                        {isMe ? formatMessageTime(message.createdAt) : senderName}
                      </S.SenderName>
                      <S.MessageBubble $isMe={isMe}>
                        {isImageMessage && attachmentUrl ? (
                          <div>
                            <button
                              type="button"
                              onClick={() => openImagePreview(attachmentUrl, attachmentName)}
                              style={{
                                padding: 0,
                                border: "none",
                                background: "transparent",
                                cursor: "zoom-in",
                              }}
                            >
                              <img
                                src={attachmentUrl}
                                alt={attachmentName}
                                style={{
                                  maxWidth: 260,
                                  width: "100%",
                                  borderRadius: 10,
                                  display: "block",
                                }}
                              />
                            </button>
                            {attachmentCaption ? (
                              <div style={{ marginTop: 6 }}>{attachmentCaption}</div>
                            ) : null}
                          </div>
                        ) : null}

                        {isFileMessage && attachmentUrl ? (
                          <button
                            type="button"
                            onClick={() => handleDownloadAttachment(attachmentUrl, attachmentName)}
                            style={{
                              textDecoration: "underline",
                              fontWeight: 600,
                              background: "transparent",
                              border: "none",
                              padding: 0,
                              cursor: "pointer",
                              color: "inherit",
                            }}
                          >
                            📎 {attachmentName}
                          </button>
                        ) : null}

                        {!isImageMessage && !isFileMessage ? message.content : null}
                      </S.MessageBubble>
                      {isMe && message.id === latestOwnMessageId && (
                        <S.MessageStatus>
                          {toMessageStatusText(message, {
                            isLatestOwnMessage: message.id === latestOwnMessageId,
                          })}
                        </S.MessageStatus>
                      )}
                    </S.MessageContentWrapper>
                  </S.MessageGroup>
                );
              })
            )}
          </S.MessagesArea>

          {showScrollDownButton && (
            <S.ScrollDownButton onClick={() => scrollToLatestMessage(true)}>
              <ChevronDown size={18} />
              {hasUnreadLatestMessage ? <S.ScrollDownDot /> : null}
            </S.ScrollDownButton>
          )}

          <S.InputArea>
            {pendingAttachment ? (
              <div
                style={{
                  margin: "0 16px 8px",
                  border: "1px solid var(--border)",
                  borderRadius: 10,
                  padding: 10,
                  background: "var(--secondary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "var(--foreground)" }}>
                    {pendingAttachment.status === "uploading"
                      ? (pendingAttachment.kind === "image" ? "Uploading image..." : "Uploading file...")
                      : pendingAttachment.status === "failed"
                        ? "Upload failed"
                        : (pendingAttachment.kind === "image" ? "Image ready" : "File ready")}
                  </div>
                  <div
                    style={{
                      marginTop: 2,
                      fontSize: 12,
                      color: "var(--muted-foreground)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      maxWidth: "100%",
                    }}
                    title={pendingAttachment.fileName}
                  >
                    {pendingAttachment.fileName} • {formatBytes(pendingAttachment.fileSize)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={clearPendingAttachment}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "var(--muted-foreground)",
                    cursor: "pointer",
                    padding: 4,
                    flexShrink: 0,
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            ) : null}

            <S.InputWrapper>
              <input
                ref={fileInputRef}
                type="file"
                style={{ display: "none" }}
                onChange={handleSelectFile}
              />
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleSelectImage}
              />

              <S.EmojiPickerWrapper ref={emojiPickerRef}>
                <S.InputButton type="button" onClick={handleToggleEmojiPicker} $active={isEmojiPickerOpen}>
                  <Smile size={20} />
                </S.InputButton>

                {isEmojiPickerOpen && (
                  <S.EmojiPickerPanel>
                    {isEmojiLoading ? (
                      <S.EmojiLoadingText>Loading icons...</S.EmojiLoadingText>
                    ) : emojiGroups.length === 0 ? (
                      <S.EmojiEmptyText>No icons available</S.EmojiEmptyText>
                    ) : (
                      emojiGroups.map((group) => (
                        <S.EmojiGroup key={group.key || group.label}>
                          <S.EmojiGroupTitle>{group.label}</S.EmojiGroupTitle>
                          <S.EmojiGrid>
                            {(group.icons || []).map((icon) => (
                              <S.EmojiItem
                                key={`${group.key || group.label}-${icon}`}
                                onClick={() => handlePickEmoji(icon)}
                                type="button"
                              >
                                {icon}
                              </S.EmojiItem>
                            ))}
                          </S.EmojiGrid>
                        </S.EmojiGroup>
                      ))
                    )}
                  </S.EmojiPickerPanel>
                )}
              </S.EmojiPickerWrapper>
              <S.InputButton
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingAttachment}
              >
                <Paperclip size={20} />
              </S.InputButton>
              <S.InputButton
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={isUploadingAttachment}
              >
                <ImageIcon size={20} />
              </S.InputButton>
              
              <S.MessageInput 
                type="text" 
                placeholder="Type a message..." 
                value={messageInput}
                ref={messageInputRef}
                disabled={isMessagesLoading}
                onChange={(event) => setMessageInput(event.target.value)}
                onPaste={handlePasteImage}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleSendMessage();
                  }
                }}
              />
              
              <S.SendButton onClick={handleSendMessage} disabled={isMessagesLoading || isUploadingAttachment}>
                <Send size={18} className="ml-1" />
              </S.SendButton>
            </S.InputWrapper>
          </S.InputArea>

          {imagePreviewState.isOpen ? (
            <div
              role="dialog"
              aria-modal="true"
              onClick={closeImagePreview}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0, 0, 0, 0.82)",
                zIndex: 5000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
              }}
            >
              <div
                onClick={(event) => event.stopPropagation()}
                style={{
                  width: "min(94vw, 1100px)",
                  maxHeight: "92vh",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    color: "#fff",
                  }}
                >
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      paddingRight: 12,
                    }}
                  >
                    {imagePreviewState.name}
                  </div>
                  <button
                    type="button"
                    onClick={closeImagePreview}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "#fff",
                      cursor: "pointer",
                      padding: 4,
                    }}
                  >
                    <X size={18} />
                  </button>
                </div>

                <div
                  onWheel={handlePreviewWheel}
                  onMouseDown={handlePreviewMouseDown}
                  onMouseMove={handlePreviewMouseMove}
                  onMouseUp={handlePreviewMouseUp}
                  onMouseLeave={handlePreviewMouseUp}
                  style={{
                    flex: 1,
                    minHeight: 0,
                    overflow: "auto",
                    borderRadius: 10,
                    background: "rgba(255,255,255,0.06)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 24,
                    cursor: imagePreviewState.zoom > 1
                      ? (imagePreviewState.isDragging ? "grabbing" : "grab")
                      : "default",
                  }}
                >
                  <img
                    src={imagePreviewState.url}
                    alt={imagePreviewState.name}
                    style={{
                      maxWidth: "100%",
                      maxHeight: "100%",
                      transform: `translate(${imagePreviewState.offsetX}px, ${imagePreviewState.offsetY}px) scale(${imagePreviewState.zoom})`,
                      transformOrigin: "center center",
                      transition: "transform 0.1s linear",
                      userSelect: "none",
                      pointerEvents: "none",
                    }}
                    draggable={false}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    color: "#fff",
                  }}
                >
                  <button
                    type="button"
                    onClick={zoomOutImage}
                    style={{
                      border: "1px solid rgba(255,255,255,0.35)",
                      borderRadius: 9999,
                      background: "transparent",
                      color: "#fff",
                      cursor: "pointer",
                      padding: "6px 10px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <ZoomOut size={14} />
                    Out
                  </button>
                  <button
                    type="button"
                    onClick={zoomInImage}
                    style={{
                      border: "1px solid rgba(255,255,255,0.35)",
                      borderRadius: 9999,
                      background: "transparent",
                      color: "#fff",
                      cursor: "pointer",
                      padding: "6px 10px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <ZoomIn size={14} />
                    In
                  </button>
                  <button
                    type="button"
                    onClick={resetImageZoom}
                    style={{
                      border: "1px solid rgba(255,255,255,0.35)",
                      borderRadius: 9999,
                      background: "transparent",
                      color: "#fff",
                      cursor: "pointer",
                      padding: "6px 10px",
                    }}
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </S.MainChatArea>
      ) : (
        <S.EmptyState>
          <S.EmptyStateContent>
            <S.EmptyStateIcon>
              <Search size={32} />
            </S.EmptyStateIcon>
            <p className="text-lg font-medium text-muted-foreground">Select a conversation</p>
            <p className="text-sm text-muted-foreground">Choose someone from the list to start chatting</p>
          </S.EmptyStateContent>
        </S.EmptyState>
      )}
    </S.PageContainer>
  );
};

export default ChatRealTimePage;
