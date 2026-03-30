import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  clearChatbotHistoryService,
  generateChatbotReplyService,
  getChatbotHistoryService,
} from "@/services/AI/ChatbotService";
import { Loader2, Send, Sparkles } from "lucide-react";
import { useNotification } from "./NotificationStack";

const INITIAL_MESSAGE = {
  role: "assistant",
  content: "Dạ chào anh, em là trợ lý ảo Gemini, có thể giúp gì cho anh hôm nay ạ?",
};

export function AIChatDialog({ open, closeDialog }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isClearingHistory, setIsClearingHistory] = useState(false);
  const { showError, showSuccess } = useNotification();
  const messagesEndRef = useRef(null);

  const scrollToBottom = (behavior = "auto") => {
    messagesEndRef.current?.scrollIntoView({ behavior, block: "end" });
  };

  useEffect(() => {
    const fetchHistory = async () => {
      if (!open) return;

      try {
        setMessages([]);
        setIsLoadingHistory(true);
        const response = await getChatbotHistoryService({ limit: 80 });
        const history = Array.isArray(response?.data?.data) ? response.data.data : [];

        if (history.length === 0) {
          setMessages([INITIAL_MESSAGE]);
          return;
        }

        const normalized = history
          .filter((item) => item?.role && item?.content)
          .map((item) => ({
            role: item.role,
            content: item.content,
          }));

        setMessages(normalized.length > 0 ? normalized : [INITIAL_MESSAGE]);
      } catch (error) {
        setMessages([INITIAL_MESSAGE]);
        showError("Load Chat History Failed", error?.response?.data?.message || error.message);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    fetchHistory();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const rafId = requestAnimationFrame(() => scrollToBottom("auto"));
    return () => cancelAnimationFrame(rafId);
  }, [open, messages, isSending, isLoadingHistory]);

  const conversation = useMemo(
    () =>
      messages
        .filter((item) => item.role === "user" || item.role === "assistant")
        .map((item) => ({ role: item.role, content: item.content })),
    [messages]
  );

  const handleSend = async (event) => {
    event.preventDefault();

    const content = input.trim();
    if (!content || isSending) return;

    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const response = await generateChatbotReplyService({
        message: content,
        history: conversation,
      });

      const reply =
        response?.data?.data?.reply ||
        "Em chưa thể trả lời lúc này, anh vui lòng thử lại sau nhé !";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "He thong AI tam thoi gap loi. Ban vui long thu lai sau.",
        },
      ]);
      showError("AI Chat Error", error?.response?.data?.message || error.message);
    } finally {
      setIsSending(false);
    }
  };

  const handleClear = async () => {
    if (isClearingHistory) return;

    try {
      setIsClearingHistory(true);
      await clearChatbotHistoryService();
      setMessages([INITIAL_MESSAGE]);
      setInput("");
      showSuccess("Clear History", "Chat history has been cleared");
    } catch (error) {
      showError("Clear History Failed", error?.response?.data?.message || error.message);
    } finally {
      setIsClearingHistory(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={closeDialog}>
      <DialogContent
        className="sm:max-w-2xl h-[80vh] flex flex-col"
        classOverlay="fixed inset-0 z-50 bg-black/20 backdrop-blur-md"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles size={18} />
            AI Assistant (Gemini)
          </DialogTitle>
          <DialogDescription>
            Ask anything about operations, incidents, inventory, or system workflows.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto border rounded-xl p-3 bg-slate-50 space-y-3">
          {isLoadingHistory && (
            <div className="text-xs text-slate-500">Loading chat history...</div>
          )}

          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                  message.role === "user"
                    ? "bg-orange-500 text-white"
                    : "bg-white text-slate-800 border"
                }`}
              >
                {message.content}
              </div>
            </div>
          ))}

          {isSending && (
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl px-3 py-2 text-sm bg-white text-slate-800 border flex items-center gap-2">
                <Loader2 size={14} className="animate-spin" />
                AI is thinking...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSend} className="flex items-center gap-2 mt-3">
          <Input
            placeholder="Type your message..."
            value={input}
            onChange={(event) => setInput(event.target.value)}
            disabled={isSending || isLoadingHistory || isClearingHistory}
          />
          <Button
            type="submit"
            disabled={isSending || isLoadingHistory || isClearingHistory || !input.trim()}
          >
            <Send size={16} />
          </Button>
        </form>

        <DialogFooter className="flex sm:justify-between items-center">
          <Button
            variant="outline"
            onClick={handleClear}
            type="button"
            disabled={isClearingHistory || isLoadingHistory}
          >
            {isClearingHistory ? "Clearing..." : "Clear"}
          </Button>
          <DialogClose asChild>
            <Button variant="outline" type="button">
              Close
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
