import { responseSuccess } from "../common/helpers/function.helper.js";
import { chatRoomService } from "../services/chatRoom.service.js";

export const chatRoomController = {
    async getBasicIcons(req, res, next) {
        try {
            const result = await chatRoomService.getBasicIcons(req);
            const response = responseSuccess(result, "Get chat basic icons successfully");
            res.status(response.statusCode).json(response);
        } catch (error) {
            next(error);
        }
    },

    async uploadTempAttachment(req, res, next) {
        try {
            const result = await chatRoomService.uploadTempAttachment(req);
            const response = responseSuccess(result, "Upload temp attachment successfully", 201);
            res.status(response.statusCode).json(response);
        } catch (error) {
            next(error);
        }
    },

    async removeTempAttachment(req, res, next) {
        try {
            const result = await chatRoomService.removeTempAttachment(req);
            const response = responseSuccess(result, "Remove temp attachment successfully");
            res.status(response.statusCode).json(response);
        } catch (error) {
            next(error);
        }
    },

    async searchUsersByEmail(req, res, next) {
        try {
            const result = await chatRoomService.searchUsersByEmail(req);
            const response = responseSuccess(result, "Search users by email successfully");
            res.status(response.statusCode).json(response);
        } catch (error) {
            next(error);
        }
    },

    async createRoom(req, res, next) {
        try {
            const result = await chatRoomService.createRoom(req);
            const response = responseSuccess(result, "Create room successfully", 201);
            res.status(response.statusCode).json(response);
        } catch (error) {
            next(error);
        }
    },

    async getConversations(req, res, next) {
        try {
            const result = await chatRoomService.getConversations(req);
            const response = responseSuccess(result, "Get conversations successfully");
            res.status(response.statusCode).json(response);
        } catch (error) {
            next(error);
        }
    },

    async getMessages(req, res, next) {
        try {
            const result = await chatRoomService.getMessages(req);
            const response = responseSuccess(result, "Get room messages successfully");
            res.status(response.statusCode).json(response);
        } catch (error) {
            next(error);
        }
    },

    async sendMessage(req, res, next) {
        try {
            const result = await chatRoomService.sendMessage(req);
            const response = responseSuccess(result, "Send message successfully", 201);
            res.status(response.statusCode).json(response);
        } catch (error) {
            next(error);
        }
    },

    async markAsRead(req, res, next) {
        try {
            const result = await chatRoomService.markAsRead(req);
            const response = responseSuccess(result, "Mark room as read successfully");
            res.status(response.statusCode).json(response);
        } catch (error) {
            next(error);
        }
    },
};
