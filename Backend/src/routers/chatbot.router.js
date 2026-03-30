import express from 'express';
import { chatbotController } from '../controllers/chatbot.controller.js';
import { protect } from '../common/middlewares/protect.middleware.js';

const chatbotRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Chatbot
 *   description: AI chatbot APIs powered by Gemini
 */

/**
 * @swagger
 * /api/chatbot/history:
 *   get:
 *     summary: Get current user's chat history
 *     tags: [Chatbot]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *           minimum: 1
 *           maximum: 200
 *     responses:
 *       200:
 *         description: Retrieved history successfully
 *       401:
 *         description: Unauthorized
 */
chatbotRouter.get('/history', protect, chatbotController.getHistory);

/**
 * @swagger
 * /api/chatbot/history:
 *   delete:
 *     summary: Delete all chat history of current user
 *     tags: [Chatbot]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Deleted history successfully
 *       401:
 *         description: Unauthorized
 */
chatbotRouter.delete('/history', protect, chatbotController.clearHistory);

/**
 * @swagger
 * /api/chatbot/learning:
 *   delete:
 *     summary: Delete chatbot learning data (feedback + memory) of current user
 *     tags: [Chatbot]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Deleted learning data successfully
 *       401:
 *         description: Unauthorized
 */
chatbotRouter.delete('/learning', protect, chatbotController.clearLearning);

/**
 * @swagger
 * /api/chatbot/generate:
 *   post:
 *     summary: Generate AI response from Gemini model
 *     tags: [Chatbot]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message]
 *             properties:
 *               message:
 *                 type: string
 *                 example: Give me a summary of today's incident trends
 *               history:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     role:
 *                       type: string
 *                       enum: [user, assistant]
 *                     content:
 *                       type: string
 *     responses:
 *       200:
 *         description: Generated response successfully
 *       400:
 *         description: Invalid request body
 *       401:
 *         description: Unauthorized
 */
chatbotRouter.post('/generate', protect, chatbotController.generateReply);

/**
 * @swagger
 * /api/chatbot/feedback:
 *   post:
 *     summary: Submit feedback for an assistant reply
 *     tags: [Chatbot]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [messageId, isPositive]
 *             properties:
 *               messageId:
 *                 type: string
 *               isPositive:
 *                 type: boolean
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Feedback submitted successfully
 *       400:
 *         description: Invalid request body
 *       401:
 *         description: Unauthorized
 */
chatbotRouter.post('/feedback', protect, chatbotController.submitFeedback);

export default chatbotRouter;
