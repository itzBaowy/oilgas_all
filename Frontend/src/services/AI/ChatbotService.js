import api from "@/configs/axiosConfig";

export const generateChatbotReplyService = (payload) => {
  return api.post("/api/chatbot/generate", payload);
};

export const getChatbotHistoryService = (params) => {
  return api.get("/api/chatbot/history", { params });
};

export const clearChatbotHistoryService = () => {
  return api.delete("/api/chatbot/history");
};
