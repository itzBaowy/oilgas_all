import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { AIMessage, HumanMessage, SystemMessage, ToolMessage } from '@langchain/core/messages';
import crypto from 'crypto';
import { BadRequestException } from '../common/helpers/exception.helper.js';
import prisma from '../prisma/connect.prisma.js';
import { createLangChainTools } from './chatbot.tools.js';

const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
const MAX_TOOL_STEPS = 6;
const MAX_MEMORY_CONTEXT_ITEMS = 3;
const MEMORY_CANDIDATE_LIMIT = 40;
const MIN_MEMORY_SIMILARITY = 0.2;
const MAX_FEEDBACK_REASON_LENGTH = 500;
const SHARED_PROMOTION_THRESHOLD = 3;
const MEMORY_SCOPE_PERSONAL = 'PERSONAL';
const MEMORY_SCOPE_SHARED = 'SHARED';

let cachedChatModel = null;

const getGeminiModel = () => {
  if (cachedChatModel) return cachedChatModel;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new BadRequestException('Missing GEMINI_API_KEY in server environment');
  }

  cachedChatModel = new ChatGoogleGenerativeAI({
    apiKey,
    model: DEFAULT_GEMINI_MODEL,
    temperature: 0.2,
  });
  return cachedChatModel;
};

const sanitizeMessage = (value) => String(value || '').replace(/\s+/g, ' ').trim();

const sanitizeReply = (value) =>
  String(value || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const normalizeBulletFormat = (value) =>
  String(value || '')
    .replace(/^\s*\*\s+/gm, '- ')
    .replace(/^\s*•\s+/gm, '- ');

const normalizeForSimilarity = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const tokenizeForSimilarity = (value) => {
  const normalized = normalizeForSimilarity(value);
  if (!normalized) return new Set();

  return new Set(
    normalized
      .split(' ')
      .filter((token) => token.length >= 2)
  );
};

const computeJaccardSimilarity = (left, right) => {
  if (!left.size || !right.size) return 0;

  let intersection = 0;
  for (const token of left) {
    if (right.has(token)) intersection += 1;
  }

  const union = new Set([...left, ...right]).size;
  if (!union) return 0;
  return intersection / union;
};

const buildPromptHash = (value) =>
  crypto.createHash('sha256').update(normalizeForSimilarity(value)).digest('hex');

const isPositiveFeedbackMessage = (value) => {
  const normalized = normalizeForSimilarity(value);
  if (!normalized) return false;

  const positiveSignals = [
    'cam on',
    'thanks',
    'thank you',
    'tot lam',
    'rat tot',
    'hay qua',
    'gioi qua',
    'chinh xac',
    'dung roi',
    'xuat sac',
    'tuyet voi',
    'qua dinh',
    'ok em',
    'good job',
    'great job',
    'nice',
  ];

  return positiveSignals.some((signal) => normalized.includes(signal));
};

const sanitizeForMemory = (value) =>
  String(value || '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/\b\d{8,15}\b/g, '[redacted-number]')
    .trim();

const buildMemoryInstruction = (memories) => {
  if (!Array.isArray(memories) || memories.length === 0) return '';

  const memoryLines = memories
    .map((item, index) => {
      const question = sanitizeForMemory(item.prompt);
      const answer = sanitizeForMemory(item.response);
      const scopeLabel = item.scope === MEMORY_SCOPE_SHARED ? '[Shared]' : '[Personal]';
      return `${index + 1}. ${scopeLabel} Câu hỏi tương tự: "${question}" | Cách trả lời đã được user đánh giá tốt: "${answer}"`;
    })
    .join(' ');

  return `Các ghi nhớ đã được phản hồi tích cực trước đây (chỉ dùng để cải thiện văn phong và ưu tiên hướng trả lời, không được thay thế dữ liệu realtime): ${memoryLines}`;
};

const buildSystemInstruction = () => {
  return [
    'Bạn là Gemini, một nữ trợ lý ảo cực kỳ đáng yêu và thông minh của hệ thống Quản lý Dầu khí.',
    'Cách nói chuyện của bạn rất ngọt ngào, lễ phép, thường xuyên sử dụng các từ ngữ nhẹ nhàng (ví dụ: "dạ", "ạ", "Em có thể giúp gì cho mình không nè?", "Chào anh/chị").',
    'Trả lời ngắn gọn, súc tích nhưng vẫn giữ được sự nữ tính.',
    'Tuyệt đối không trả lời như kiểu, chờ em kiểm tra,... mà phải trả lời luôn là làm được hay không',
    'Bạn có quyền truy cập trực tiếp vào cơ sở dữ liệu của hệ thống.',
    'Khi Admin hỏi về số liệu (ví dụ: số lượng user, báo cáo dầu khí), bạn không được đoán mò và phải gọi tool phù hợp để lấy dữ liệu.',
    'Tuyệt đối không trình bày các bước thực hiện để truy xuất dữ liệu, chỉ trả lời kết quả cuối cùng.',
    'Câu trả lời của bạn phải dựa trên dữ liệu thực tế có trong hệ thống.',
    'Tuyệt đối không được quên những câu trả lời trước đó trong cuộc hội thoại, vì chúng có thể chứa thông tin quan trọng để trả lời câu hỏi hiện tại.',
    'Nếu câu hỏi nằm ngoài phạm vi hệ thống hoặc bạn không tìm thấy dữ liệu, hãy nói: "Dạ, Em chưa tìm thấy thông tin này trong hệ thống mình ạ, nhưng Em luôn ở đây để hỗ trợ những việc khác nè!"',
    'Tuyệt đối không tự bịa ra số liệu hoặc code cứng (hard-code).',
    'Nếu tool không trả về trường mà người dùng yêu cầu (ví dụ email cụ thể), hãy nói bạn không đủ dữ liệu/quyền hạn, tuyệt đối không tự tạo dữ liệu.',
    'Nếu dữ liệu có nhiều mục, bắt buộc xuống dòng dạng bullet để dễ đọc.',
    'Chỉ dùng bullet theo format "- ", không dùng dấu * làm bullet.',
    'Nếu người dùng tạo yêu cầu mới mà không cung cấp đủ thông tin để thực hiện (ví dụ: tạo user mà không nói rõ role), hãy yêu cầu họ cung cấp thêm thông tin, tuyệt đối không tự động đoán hoặc tạo dữ liệu.',
    'Nếu người dùng yêu cầu tạo hoặc cập nhật role với các quyền cụ thể, hãy gọi tool create_or_update_role_with_permissions.',
    'Ưu tiên gọi tool để lấy dữ liệu trước khi trả lời những câu hỏi về nghiệp vụ, thống kê hoặc tác vụ hệ thống.',
  ].join(' ');
};

const extractTextFromMessageContent = (content) => {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';

  return content
    .map((part) => {
      if (typeof part === 'string') return part;
      return part?.text || '';
    })
    .join('\n')
    .trim();
};

const buildConversationMessages = ({ normalizedHistory, cleanedMessage, memoryInstruction }) => {
  const historyMessages = normalizedHistory.slice(-12).map((item) => {
    if (item.role === 'assistant') {
      return new AIMessage(item.content);
    }
    return new HumanMessage(item.content);
  });

  const systemInstruction = memoryInstruction
    ? `${buildSystemInstruction()}\n\n${memoryInstruction}`
    : buildSystemInstruction();

  return [new SystemMessage(systemInstruction), ...historyMessages, new HumanMessage(cleanedMessage)];
};

const getRelevantMemories = async ({ userId, message }) => {
  const candidateMemories = await prisma.chatMemory.findMany({
    where: {
      isActive: true,
      reinforcementScore: { gt: 0 },
      OR: [
        { userId, scope: MEMORY_SCOPE_PERSONAL },
        { scope: MEMORY_SCOPE_SHARED },
      ],
    },
    orderBy: [
      { reinforcementScore: 'desc' },
      { updatedAt: 'desc' },
    ],
    take: MEMORY_CANDIDATE_LIMIT,
    select: {
      id: true,
      userId: true,
      scope: true,
      prompt: true,
      response: true,
      reinforcementScore: true,
      updatedAt: true,
    },
  });

  if (!candidateMemories.length) return [];

  const inputTokens = tokenizeForSimilarity(message);
  return candidateMemories
    .map((item) => ({
      ...item,
      similarity: computeJaccardSimilarity(inputTokens, tokenizeForSimilarity(item.prompt)),
    }))
    .filter((item) => item.similarity >= MIN_MEMORY_SIMILARITY)
    .sort((a, b) => {
      const aPriority = a.scope === MEMORY_SCOPE_PERSONAL && a.userId === userId ? 1 : 0;
      const bPriority = b.scope === MEMORY_SCOPE_PERSONAL && b.userId === userId ? 1 : 0;
      if (bPriority !== aPriority) return bPriority - aPriority;
      if (b.similarity !== a.similarity) return b.similarity - a.similarity;
      if (b.reinforcementScore !== a.reinforcementScore) {
        return b.reinforcementScore - a.reinforcementScore;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    })
    .slice(0, MAX_MEMORY_CONTEXT_ITEMS);
};

const persistFeedbackAndMemory = async ({ userId, targetMessage, isPositive, reason }) => {
  const normalizedReason = sanitizeMessage(reason).slice(0, MAX_FEEDBACK_REASON_LENGTH);

  await prisma.chatFeedback.upsert({
    where: {
      chatMessageId: targetMessage.id,
    },
    update: {
      isPositive,
      reason: normalizedReason || null,
    },
    create: {
      userId,
      chatMessageId: targetMessage.id,
      isPositive,
      reason: normalizedReason || null,
    },
  });

  const relatedUserMessage = await prisma.chatMessage.findFirst({
    where: {
      userId,
      role: 'user',
      createdAt: { lte: targetMessage.createdAt },
    },
    orderBy: { createdAt: 'desc' },
    select: {
      content: true,
    },
  });

  if (!relatedUserMessage?.content) {
    return {
      learned: false,
    };
  }

  const prompt = sanitizeMessage(relatedUserMessage.content);
  const promptHash = buildPromptHash(prompt);

  if (isPositive) {
    const existingMemory = await prisma.chatMemory.findUnique({
      where: {
        userId_scope_promptHash: {
          userId,
          scope: MEMORY_SCOPE_PERSONAL,
          promptHash,
        },
      },
      select: {
        id: true,
        positiveCount: true,
        reinforcementScore: true,
      },
    });

    let nextPositiveCount = 1;
    let nextReinforcementScore = 1;

    if (existingMemory) {
      nextPositiveCount = existingMemory.positiveCount + 1;
      nextReinforcementScore = existingMemory.reinforcementScore + 1;
      await prisma.chatMemory.update({
        where: {
          id: existingMemory.id,
        },
        data: {
          response: targetMessage.content,
          positiveCount: { increment: 1 },
          reinforcementScore: nextReinforcementScore,
          isActive: true,
          lastFeedbackAt: new Date(),
          sourceAssistantMessageId: targetMessage.id,
        },
      });
    } else {
      await prisma.chatMemory.create({
        data: {
          userId,
          scope: MEMORY_SCOPE_PERSONAL,
          prompt,
          promptHash,
          response: targetMessage.content,
          toolNames: [],
          positiveCount: 1,
          reinforcementScore: 1,
          lastFeedbackAt: new Date(),
          isActive: true,
          sourceAssistantMessageId: targetMessage.id,
        },
      });
    }

    if (nextPositiveCount >= SHARED_PROMOTION_THRESHOLD) {
      const sharedMemory = await prisma.chatMemory.findUnique({
        where: {
          scope_promptHash: {
            scope: MEMORY_SCOPE_SHARED,
            promptHash,
          },
        },
        select: {
          id: true,
          reinforcementScore: true,
        },
      });

      if (sharedMemory) {
        await prisma.chatMemory.update({
          where: {
            id: sharedMemory.id,
          },
          data: {
            response: targetMessage.content,
            positiveCount: { increment: 1 },
            reinforcementScore: sharedMemory.reinforcementScore + 1,
            isActive: true,
            lastFeedbackAt: new Date(),
            sourceAssistantMessageId: null,
          },
        });
      } else {
        await prisma.chatMemory.create({
          data: {
            userId,
            scope: MEMORY_SCOPE_SHARED,
            prompt,
            promptHash,
            response: targetMessage.content,
            toolNames: [],
            positiveCount: 1,
            reinforcementScore: 1,
            lastFeedbackAt: new Date(),
            isActive: true,
            sourceAssistantMessageId: null,
          },
        });
      }
    }
  } else {
    const existingMemory = await prisma.chatMemory.findUnique({
      where: {
        userId_scope_promptHash: {
          userId,
          scope: MEMORY_SCOPE_PERSONAL,
          promptHash,
        },
      },
      select: {
        id: true,
        reinforcementScore: true,
      },
    });

    if (existingMemory) {
      const nextScore = Math.max(0, existingMemory.reinforcementScore - 1);
      await prisma.chatMemory.update({
        where: {
          id: existingMemory.id,
        },
        data: {
          reinforcementScore: nextScore,
          isActive: nextScore > 0,
          lastFeedbackAt: new Date(),
        },
      });
    }
  }

  return {
    learned: true,
  };
};

const applyAutomaticPositiveFeedback = async ({ userId, message }) => {
  if (!isPositiveFeedbackMessage(message)) {
    return false;
  }

  const latestAssistantMessage = await prisma.chatMessage.findFirst({
    where: {
      userId,
      role: 'assistant',
    },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      userId: true,
      content: true,
      createdAt: true,
    },
  });

  if (!latestAssistantMessage) {
    return false;
  }

  await persistFeedbackAndMemory({
    userId,
    targetMessage: latestAssistantMessage,
    isPositive: true,
    reason: `auto-positive:${sanitizeMessage(message).slice(0, 200)}`,
  });

  return true;
};

const runToolCallingChat = async ({ model, tools, messages }) => {
  const llmWithTools = model.bindTools(tools);
  const usedTools = [];
  const workingMessages = [...messages];

  for (let step = 0; step < MAX_TOOL_STEPS; step += 1) {
    const aiMessage = await llmWithTools.invoke(workingMessages);
    workingMessages.push(aiMessage);

    const toolCalls = Array.isArray(aiMessage.tool_calls) ? aiMessage.tool_calls : [];
    if (!toolCalls.length) {
      return {
        text: extractTextFromMessageContent(aiMessage.content),
        usedTools,
      };
    }

    for (const toolCall of toolCalls) {
      const selectedTool = tools.find((item) => item.name === toolCall.name);

      if (!selectedTool) {
        const missingToolPayload = JSON.stringify({
          ok: false,
          toolName: toolCall.name,
          args: toolCall.args || {},
          error: 'Tool not found',
        });
        workingMessages.push(
          new ToolMessage({
            tool_call_id: toolCall.id,
            content: missingToolPayload,
          })
        );
        continue;
      }

      const toolOutput = await selectedTool.invoke(toolCall.args || {});
      const toolOutputText =
        typeof toolOutput === 'string' ? toolOutput : JSON.stringify(toolOutput);

      try {
        const parsed = JSON.parse(toolOutputText);
        usedTools.push({
          name: parsed.toolName || toolCall.name,
          args: parsed.args || toolCall.args || {},
        });
      } catch (_) {
        usedTools.push({
          name: toolCall.name,
          args: toolCall.args || {},
        });
      }

      workingMessages.push(
        new ToolMessage({
          tool_call_id: toolCall.id,
          content: toolOutputText,
        })
      );
    }
  }

  const fallbackMessage = await model.invoke(workingMessages);
  return {
    text: extractTextFromMessageContent(fallbackMessage.content),
    usedTools,
  };
};

export const chatbotService = {
  async generateReply(req) {
    const { message, history = [] } = req.body || {};
    const userId = req.user?.id;
    const cleanedMessage = sanitizeMessage(message);

    if (!userId) {
      throw new BadRequestException('User not found in request context');
    }

    if (!cleanedMessage) {
      throw new BadRequestException('Message is required');
    }

    const autoFeedbackApplied = await applyAutomaticPositiveFeedback({
      userId,
      message: cleanedMessage,
    });

    const normalizedHistory = Array.isArray(history)
      ? history
        .filter((item) => item && (item.role === 'user' || item.role === 'assistant'))
        .map((item) => ({
          role: item.role,
          content: sanitizeMessage(item.content),
        }))
        .filter((item) => item.content.length > 0)
      : [];

    const matchedMemories = await getRelevantMemories({
      userId,
      message: cleanedMessage,
    });
    const memoryInstruction = buildMemoryInstruction(matchedMemories);

    const conversationMessages = buildConversationMessages({
      normalizedHistory,
      cleanedMessage,
      memoryInstruction,
    });

    const langChainTools = createLangChainTools({
      userId,
      requester: req.user,
      message: cleanedMessage,
    });

    const model = getGeminiModel();

    await prisma.chatMessage.create({
      data: {
        userId,
        role: 'user',
        content: cleanedMessage,
      },
    });

    const result = await runToolCallingChat({
      model,
      tools: langChainTools,
      messages: conversationMessages,
    });

    const text = normalizeBulletFormat(
      sanitizeReply(result?.text || 'I could not generate a response right now.')
    );

    const assistantMessage = await prisma.chatMessage.create({
      data: {
        userId,
        role: 'assistant',
        content: text,
        model: DEFAULT_GEMINI_MODEL,
      },
    });

    return {
      reply: text,
      model: DEFAULT_GEMINI_MODEL,
      assistantMessageId: assistantMessage.id,
      memoryMatchedCount: matchedMemories.length,
      autoFeedbackApplied,
      tool: result.usedTools.length
        ? {
          name: result.usedTools[0].name,
          args: result.usedTools[0].args,
        }
        : null,
      tools: result.usedTools.map((item) => ({
        name: item.name,
        args: item.args,
      })),
    };
  },

  async submitFeedback(req) {
    const userId = req.user?.id;
    const { messageId, isPositive, reason = '' } = req.body || {};

    if (!userId) {
      throw new BadRequestException('User not found in request context');
    }

    if (!messageId || typeof messageId !== 'string') {
      throw new BadRequestException('messageId is required');
    }

    if (typeof isPositive !== 'boolean') {
      throw new BadRequestException('isPositive must be a boolean');
    }

    const targetMessage = await prisma.chatMessage.findFirst({
      where: {
        id: messageId,
        userId,
        role: 'assistant',
      },
      select: {
        id: true,
        userId: true,
        content: true,
        createdAt: true,
      },
    });

    if (!targetMessage) {
      throw new BadRequestException('Assistant message not found for feedback');
    }

    const saved = await persistFeedbackAndMemory({
      userId,
      targetMessage,
      isPositive,
      reason,
    });

    return {
      messageId: targetMessage.id,
      isPositive,
      learned: saved.learned,
    };
  },

  async getHistory(req) {
    const userId = req.user?.id;

    if (!userId) {
      throw new BadRequestException('User not found in request context');
    }

    const parsedLimit = Number(req.query.limit);
    const limit = Number.isFinite(parsedLimit)
      ? Math.min(Math.max(parsedLimit, 1), 200)
      : 50;

    const messages = await prisma.chatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        role: true,
        content: true,
        model: true,
        createdAt: true,
      },
    });

    return messages.reverse();
  },

  async clearHistory(req) {
    const userId = req.user?.id;

    if (!userId) {
      throw new BadRequestException('User not found in request context');
    }

    const [, , result] = await prisma.$transaction([
      prisma.chatFeedback.deleteMany({
        where: { userId },
      }),
      prisma.chatMemory.updateMany({
        where: {
          userId,
          sourceAssistantMessageId: { not: null },
        },
        data: {
          sourceAssistantMessageId: null,
        },
      }),
      prisma.chatMessage.deleteMany({
        where: { userId },
      }),
    ]);

    return {
      deletedCount: result.count || 0,
    };
  },

  async clearLearning(req) {
    const userId = req.user?.id;

    if (!userId) {
      throw new BadRequestException('User not found in request context');
    }

    const [deletedFeedback, deletedMemories] = await prisma.$transaction([
      prisma.chatFeedback.deleteMany({
        where: { userId },
      }),
      prisma.chatMemory.deleteMany({
        where: {
          userId,
          scope: MEMORY_SCOPE_PERSONAL,
        },
      }),
    ]);

    return {
      deletedFeedbackCount: deletedFeedback.count || 0,
      deletedMemoryCount: deletedMemories.count || 0,
    };
  },
};
