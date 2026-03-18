import { prisma } from '../lib/prisma.js';

const mapChatMessage = (message) => ({
  id: message.id,
  role: message.role,
  content: message.content,
  createdAt: message.createdAt,
});

export const createChatMessage = async ({ role, content }) => {
  const message = await prisma.chatMessage.create({
    data: {
      role,
      content,
    },
  });

  return mapChatMessage(message);
};

export const createChatExchange = async ({ userMessage, assistantMessage }) => {
  const [userEntry, assistantEntry] = await prisma.$transaction([
    prisma.chatMessage.create({
      data: {
        role: 'user',
        content: userMessage,
      },
    }),
    prisma.chatMessage.create({
      data: {
        role: 'assistant',
        content: assistantMessage,
      },
    }),
  ]);

  return [mapChatMessage(userEntry), mapChatMessage(assistantEntry)];
};

export const getChatHistory = async ({ limit = 30, offset = 0 } = {}) => {
  const safeLimit = Math.min(Math.max(Number(limit) || 30, 1), 100);
  const safeOffset = Math.max(Number(offset) || 0, 0);

  const [total, messages] = await prisma.$transaction([
    prisma.chatMessage.count(),
    prisma.chatMessage.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      skip: safeOffset,
      take: safeLimit,
    }),
  ]);

  const normalizedMessages = messages.map(mapChatMessage).reverse();

  return {
    messages: normalizedMessages,
    meta: {
      total,
      limit: safeLimit,
      offset: safeOffset,
      hasMore: safeOffset + messages.length < total,
    },
  };
};

export const clearChatHistory = async () => {
  await prisma.chatMessage.deleteMany();
};