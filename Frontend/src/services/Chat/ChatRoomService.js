import api from "@/configs/axiosConfig";

export const getChatRoomsService = (params) => {
    return api.get("/api/chat-rooms", { params });
};

export const createChatRoomService = (payload) => {
    return api.post("/api/chat-rooms", payload);
};

export const searchChatUsersByEmailService = (email) => {
    return api.get("/api/chat-rooms/users/search", {
        params: { email },
    });
};

export const getChatBasicIconsService = () => {
    return api.get("/api/chat-rooms/icons/basic");
};

export const getChatRoomMessagesService = (roomId, params) => {
    return api.get(`/api/chat-rooms/${roomId}/messages`, { params });
};

export const sendChatRoomMessageService = (roomId, payload) => {
    const isFormData = typeof FormData !== "undefined" && payload instanceof FormData;

    if (isFormData) {
        return api.post(`/api/chat-rooms/${roomId}/messages`, payload, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
    }

    return api.post(`/api/chat-rooms/${roomId}/messages`, payload);
};

export const uploadTempChatAttachmentService = (payload) => {
    return api.post("/api/chat-rooms/attachments/temp", payload, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const removeTempChatAttachmentService = (payload) => {
    return api.delete("/api/chat-rooms/attachments/temp", {
        data: payload,
    });
};

export const markChatRoomAsReadService = (roomId) => {
    return api.patch(`/api/chat-rooms/${roomId}/read`);
};
