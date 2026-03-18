import { generateChatReply } from '../services/chat.service.js';
import { clearChatHistory, createChatExchange, getChatHistory } from '../services/chat-history.service.js';

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const chatController = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      throw createHttpError('message es obligatorio y debe ser un string no vacío.', 400);
    }

    const reply = await generateChatReply(message.trim());
    await createChatExchange({ userMessage: message.trim(), assistantMessage: reply });

    res.status(200).json({
      success: true,
      message: reply,
    });
  } catch (error) {
    next(error);
  }
};

export const getChatHistoryController = async (_req, res, next) => {
  try {
    const history = await getChatHistory({
      limit: _req.query.limit,
      offset: _req.query.offset,
    });

    res.status(200).json({
      success: true,
      data: history.messages,
      meta: history.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const clearChatHistoryController = async (_req, res, next) => {
  try {
    await clearChatHistory();

    res.status(200).json({
      success: true,
      message: 'Historial eliminado correctamente.',
    });
  } catch (error) {
    next(error);
  }
};