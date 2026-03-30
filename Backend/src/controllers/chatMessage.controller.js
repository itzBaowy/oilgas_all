import { responseSuccess } from "../common/helpers/function.helper.js";
import { chatMessageService } from "../services/chatMessage.service.js";

export const chatMessageController = {
    async createChatMessage(req, res, next) {
        try {
            const result = await chatMessageService.createChatMessage(req);
            const response = responseSuccess(result, `Create chatMessage successfully`);
            res.status(response.statusCode).json(response);
        } catch (err) {
            next(err);
        }
    },

    async getAllChatMessages(req, res, next) {
        try {
            const result = await chatMessageService.getAllChatMessages(req);
            const response = responseSuccess(result, `Get all chatMessages successfully`);
            res.status(response.statusCode).json(response);
        } catch (err) {
            next(err);
        }
    },

    async getChatMessageById(req, res, next) {
        try {
            const result = await chatMessageService.getChatMessageById(req);
            const response = responseSuccess(result, `Get chatMessage #${req.params.id} successfully`);
            res.status(response.statusCode).json(response);
        } catch (err) {
            next(err);
        }
    },

    async updateChatMessage(req, res, next) {
        try {
            const result = await chatMessageService.updateChatMessage(req);
            const response = responseSuccess(result, `Update chatMessage #${req.params.id} successfully`);
            res.status(response.statusCode).json(response);
        } catch (err) {
            next(err);
        }
    },

    async deleteChatMessage(req, res, next) {
        try {
            const result = await chatMessageService.deleteChatMessage(req);
            const response = responseSuccess(result, `Delete chatMessage #${req.params.id} successfully`);
            res.status(response.statusCode).json(response);
        } catch (err) {
            next(err);
        }
    }
};