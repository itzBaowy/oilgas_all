import { responseSuccess } from '../common/helpers/function.helper.js';
import { chatbotService } from '../services/chatbot.service.js';

export const chatbotController = {
  async generateReply(req, res, next) {
    const result = await chatbotService.generateReply(req);
    const response = responseSuccess(result, 'Generate AI reply successfully');
    res.status(response.statusCode).json(response);
  },

  async getHistory(req, res, next) {
    const result = await chatbotService.getHistory(req);
    const response = responseSuccess(result, 'Get chat history successfully');
    res.status(response.statusCode).json(response);
  },

  async clearHistory(req, res, next) {
    const result = await chatbotService.clearHistory(req);
    const response = responseSuccess(result, 'Clear chat history successfully');
    res.status(response.statusCode).json(response);
  },

  async submitFeedback(req, res, next) {
    const result = await chatbotService.submitFeedback(req);
    const response = responseSuccess(result, 'Submit chatbot feedback successfully');
    res.status(response.statusCode).json(response);
  },

  async clearLearning(req, res, next) {
    const result = await chatbotService.clearLearning(req);
    const response = responseSuccess(result, 'Clear chatbot learning data successfully');
    res.status(response.statusCode).json(response);
  },
};
