export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt?: string;
};

type ChatApiResponse = {
  success?: boolean;
  message?: string;
};

type ChatHistoryApiResponse = {
  success?: boolean;
  data?: ChatMessage[];
  meta?: {
    total?: number;
    limit?: number;
    offset?: number;
    hasMore?: boolean;
  };
};

export type ChatHistoryResult = {
  messages: ChatMessage[];
  meta: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
};

export const getChatHistory = async ({ limit = 30, offset = 0 }: { limit?: number; offset?: number } = {}): Promise<ChatHistoryResult> => {
  let response: Response;

  try {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    });

    response = await fetch(`/api/chat?${params.toString()}`);
  } catch {
    throw new Error('No se pudo cargar el historial del chat. Intenta nuevamente en unos instantes.');
  }

  if (!response.ok) {
    throw new Error('No se pudo obtener el historial del chat. Intenta nuevamente en unos instantes.');
  }

  const data = (await response.json()) as ChatHistoryApiResponse;
  return {
    messages: data.data ?? [],
    meta: {
      total: data.meta?.total ?? 0,
      limit: data.meta?.limit ?? limit,
      offset: data.meta?.offset ?? offset,
      hasMore: data.meta?.hasMore ?? false,
    },
  };
};

export const clearChatHistory = async (): Promise<void> => {
  let response: Response;

  try {
    response = await fetch('/api/chat', {
      method: 'DELETE',
    });
  } catch {
    throw new Error('No se pudo limpiar el historial del chat. Intenta nuevamente en unos instantes.');
  }

  if (!response.ok) {
    throw new Error('No se pudo limpiar el historial del chat. Intenta nuevamente en unos instantes.');
  }
};

export const sendChatMessage = async (message: string): Promise<string> => {
  let response: Response;

  try {
    response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });
  } catch {
    throw new Error('No se pudo enviar el mensaje. Intenta nuevamente en unos instantes.');
  }

  if (!response.ok) {
    throw new Error('No se pudo obtener respuesta del asistente. Intenta nuevamente en unos instantes.');
  }

  let data: ChatApiResponse;

  try {
    data = (await response.json()) as ChatApiResponse;
  } catch {
    throw new Error('No se pudo procesar la respuesta del chat. Intenta nuevamente.');
  }

  return data.message ?? 'Respuesta recibida sin contenido.';
};