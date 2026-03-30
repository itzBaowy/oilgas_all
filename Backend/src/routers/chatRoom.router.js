import express from "express";
import { protect } from "../common/middlewares/protect.middleware.js";
import { chatRoomController } from "../controllers/chatRoom.controller.js";
import { uploadMemory } from "../common/multer/memory.multer.js";

const chatRoomRouter = express.Router();

chatRoomRouter.get("/icons/basic", protect, chatRoomController.getBasicIcons);
chatRoomRouter.post("/attachments/temp", protect, uploadMemory.single("file"), chatRoomController.uploadTempAttachment);
chatRoomRouter.delete("/attachments/temp", protect, chatRoomController.removeTempAttachment);
chatRoomRouter.get("/users/search", protect, chatRoomController.searchUsersByEmail);
chatRoomRouter.post("/", protect, chatRoomController.createRoom);
chatRoomRouter.get("/", protect, chatRoomController.getConversations);
chatRoomRouter.get("/:roomId/messages", protect, chatRoomController.getMessages);
chatRoomRouter.post("/:roomId/messages", protect, uploadMemory.single("file"), chatRoomController.sendMessage);
chatRoomRouter.patch("/:roomId/read", protect, chatRoomController.markAsRead);

export default chatRoomRouter;
