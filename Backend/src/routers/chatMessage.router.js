import express from 'express';
import { chatMessageController } from '../controllers/chatMessage.controller.js';
import { protect } from '../common/middlewares/protect.middleware.js';

const chatMessageRouter = express.Router();

chatMessageRouter.post('/', protect, chatMessageController.createChatMessage);
chatMessageRouter.get('/', protect, chatMessageController.getAllChatMessages);
chatMessageRouter.get('/:id', protect, chatMessageController.getChatMessageById);
chatMessageRouter.patch('/:id', protect, chatMessageController.updateChatMessage);
chatMessageRouter.delete('/:id', protect, chatMessageController.deleteChatMessage);

export default chatMessageRouter;