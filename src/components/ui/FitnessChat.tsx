import { useEffect, useMemo, useRef, useState } from 'react';
import { clearChatHistory, getChatHistory, sendChatMessage, type ChatMessage } from '../../services/chatService';
import { useUIStore } from '../../store/uiStore';

const CHAT_HISTORY_PAGE_SIZE = 20;

const matrixAlphabet = ['0', '1', '/', '<', '>', '+', '░', '▒', '█', '¥', '¤', 'Ξ', '∆', 'λ', '⊕', '⌁', '∎', '⋄'];

const createMessage = (role: ChatMessage['role'], content: string): ChatMessage => ({
  id: `${role}-${crypto.randomUUID()}`,
  role,
  content,
  createdAt: new Date().toISOString(),
});

const formatMessageTime = (timestamp?: string) => {
  if (!timestamp) {
    return 'Ahora';
  }

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return 'Ahora';
  }

  return new Intl.DateTimeFormat('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

const formatDayLabel = (timestamp?: string) => {
  if (!timestamp) {
    return 'Sesión actual';
  }

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return 'Sesión actual';
  }

  return new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
  }).format(date);
};

export const FitnessChat = () => {
  const messages = useUIStore((state) => state.chatMessages);
  const isLoading = useUIStore((state) => state.isChatLoading);
  const setMessages = useUIStore((state) => state.setChatMessages);
  const addMessage = useUIStore((state) => state.addChatMessage);
  const setLoading = useUIStore((state) => state.setChatLoading);
  const setError = useUIStore((state) => state.setChatError);
  const [input, setInput] = useState('');
  const [matrixGlyphs, setMatrixGlyphs] = useState(() =>
    Array.from({ length: 220 }, (_, index) => matrixAlphabet[index % matrixAlphabet.length]),
  );
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [isClearingHistory, setIsClearingHistory] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [historyOffset, setHistoryOffset] = useState(0);
  const [hasMoreHistory, setHasMoreHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const helperPrompt = useMemo(
    () => 'SYSTEM READY // Ask for training, nutrition, progression or recovery protocols.',
    [],
  );

  useEffect(() => {
    let isMounted = true;

    const loadHistory = async () => {
      try {
        const history = await getChatHistory({
          limit: CHAT_HISTORY_PAGE_SIZE,
          offset: 0,
        });

        if (!isMounted) {
          return;
        }

        if (history.messages.length > 0) {
          setMessages(history.messages);
          setHistoryOffset(history.messages.length);
          setHasMoreHistory(history.meta.hasMore);
        } else {
          setMessages([
            createMessage(
              'assistant',
              'Hola. Soy tu asistente fitness. Puedo ayudarte a ajustar entrenamiento, nutrición y adherencia con un estilo premium y claro.',
            ),
          ]);
        }
      } catch {
        if (!isMounted || messages.length > 0) {
          return;
        }

        setMessages([
          createMessage(
            'assistant',
            'Hola. Soy tu asistente fitness. Puedo ayudarte a ajustar entrenamiento, nutrición y adherencia con un estilo premium y claro.',
          ),
        ]);
        setHistoryOffset(0);
        setHasMoreHistory(false);
      } finally {
        if (isMounted) {
          setHistoryLoaded(true);
        }
      }
    };

    if (!historyLoaded) {
      void loadHistory();
    }

    return () => {
      isMounted = false;
    };
  }, [historyLoaded, messages.length, setMessages]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isLoading]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setMatrixGlyphs((current) =>
        current.map((glyph, index) =>
          Math.random() > 0.92 || index % 17 === 0
            ? matrixAlphabet[Math.floor(Math.random() * matrixAlphabet.length)]
            : glyph,
        ),
      );
    }, 900);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const content = input.trim();
    if (!content || isLoading) {
      return;
    }

    const userMessage = createMessage('user', content);

    addMessage(userMessage);
    setInput('');
    setError(null);

    try {
      setLoading(true);
      const assistantResponse = await sendChatMessage(content);
      addMessage(createMessage('assistant', assistantResponse));
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : 'Se produjo un error inesperado en el chat.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (isClearingHistory) {
      return;
    }

    try {
      setIsClearingHistory(true);
      setError(null);
      await clearChatHistory();

      setMessages([
        createMessage(
          'assistant',
          'Historial reiniciado. Estoy listo para una nueva conversación fitness.',
        ),
      ]);
      setHistoryOffset(0);
      setHasMoreHistory(false);
    } catch (clearError) {
      const message = clearError instanceof Error ? clearError.message : 'No se pudo limpiar el historial.';
      setError(message);
    } finally {
      setIsClearingHistory(false);
    }
  };

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMoreHistory) {
      return;
    }

    try {
      setIsLoadingMore(true);
      setError(null);

      const history = await getChatHistory({
        limit: CHAT_HISTORY_PAGE_SIZE,
        offset: historyOffset,
      });

      if (history.messages.length > 0) {
        setMessages([...history.messages, ...messages]);
        setHistoryOffset((currentOffset) => currentOffset + history.messages.length);
      }

      setHasMoreHistory(history.meta.hasMore);
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : 'No se pudo cargar más historial.';
      setError(message);
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <section className="rounded-[28px] border border-cyan-300/14 bg-[#0a1222]/78 p-6 shadow-[0_20px_70px_rgba(0,0,0,0.24),0_0_36px_rgba(91,240,255,0.05)] backdrop-blur-xl">
      <div className="border-b border-cyan-300/12 pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">AI coach chat</p>
        <h3 className="jp-glitch font-display mt-3 text-2xl font-semibold text-white" data-text="Asistente fitness">
          Asistente fitness
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Conversa con una experiencia estilo ChatGPT para resolver dudas de entrenamiento, dieta y progreso.
        </p>
        <p className="jp-console-line mt-3 text-xs uppercase tracking-[0.28em] text-fuchsia-200/80">{helperPrompt}</p>
          </div>

          <button
            type="button"
            onClick={handleClearHistory}
            disabled={isClearingHistory}
            className="rounded-2xl border border-fuchsia-400/20 bg-fuchsia-500/8 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-fuchsia-100 transition hover:bg-fuchsia-500/14 hover:shadow-[0_0_18px_rgba(217,70,239,0.10)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isClearingHistory ? 'Limpiando...' : 'Limpiar historial'}
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="jp-chat-shell mt-6 flex h-[420px] flex-col gap-4 overflow-y-auto rounded-3xl border border-cyan-300/12 bg-[#08101f] p-4"
      >
        <div className="jp-chat-shell__matrix jp-matrix" aria-hidden="true">
          {matrixGlyphs.map((glyph, index) => (
            <span key={`matrix-${index}`}>{glyph}</span>
          ))}
        </div>

        <div className="jp-chat-shell__overlay" aria-hidden="true" />

        {historyLoaded && hasMoreHistory ? (
          <div className="relative z-[1] flex justify-center">
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="rounded-full border border-cyan-300/16 bg-cyan-400/[0.04] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-cyan-100 transition hover:bg-cyan-400/[0.08] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoadingMore ? 'Cargando...' : 'Cargar más'}
            </button>
          </div>
        ) : null}

        {!historyLoaded ? (
          <div className="relative z-[1] rounded-3xl border border-cyan-300/12 bg-cyan-400/[0.04] px-4 py-4 text-sm text-slate-300">
            Cargando historial táctico del asistente...
          </div>
        ) : null}

        {messages.map((message, index) => {
          const previousMessage = messages[index - 1];
          const currentDayLabel = formatDayLabel(message.createdAt);
          const previousDayLabel = previousMessage ? formatDayLabel(previousMessage.createdAt) : null;
          const showDayDivider = index === 0 || currentDayLabel !== previousDayLabel;

          return (
            <div key={message.id} className="relative z-[1] flex flex-col gap-2">
              {showDayDivider ? (
                <div className="flex items-center gap-3 py-2">
                  <div className="h-px flex-1 bg-cyan-300/10" />
                  <span className="rounded-full border border-cyan-300/12 bg-cyan-400/[0.04] px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-cyan-100/80">
                    {currentDayLabel}
                  </span>
                  <div className="h-px flex-1 bg-fuchsia-400/10" />
                </div>
              ) : null}

              <div
                className={[
                  'relative max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-6 shadow-[0_8px_24px_rgba(0,0,0,0.18)] transition',
                  message.role === 'user'
                    ? 'ml-auto border border-fuchsia-400/24 bg-fuchsia-500/12 text-fuchsia-50 shadow-[0_0_22px_rgba(217,70,239,0.10)]'
                    : 'mr-auto border border-cyan-300/16 bg-cyan-400/[0.04] text-slate-100 shadow-[0_0_22px_rgba(91,240,255,0.06)]',
                ].join(' ')}
              >
                <div className="mb-2 flex items-center justify-between gap-4">
                  <p className="text-[11px] uppercase tracking-[0.25em] text-slate-400">
                    {message.role === 'user' ? 'Tú' : 'Coach AI'}
                  </p>
                  <span className="text-[10px] uppercase tracking-[0.24em] text-slate-500">
                    {formatMessageTime(message.createdAt)}
                  </span>
                </div>
                <p>{message.content}</p>
              </div>
            </div>
          );
        })}

        {isLoading ? (
          <div className="jp-typing-panel relative z-[1] mr-auto max-w-[85%] rounded-3xl border border-cyan-300/16 bg-cyan-400/[0.04] px-4 py-3 text-sm text-slate-200">
            <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-slate-500">Coach AI</p>
            <div className="flex gap-2">
              <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-cyan-200 [animation-delay:-0.2s]" />
              <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-fuchsia-200 [animation-delay:-0.1s]" />
              <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-cyan-200" />
            </div>
          </div>
        ) : null}
      </div>

      <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
        <div className="jp-input-shell flex min-h-12 flex-1 items-center rounded-2xl border border-cyan-300/16 bg-[#0b1224] px-4 transition focus-within:border-cyan-300/35 focus-within:shadow-[0_0_18px_rgba(91,240,255,0.08)]">
          <span className="mr-3 text-xs uppercase tracking-[0.3em] text-cyan-300/70">&gt; run</span>
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Escribe una pregunta sobre entrenamiento, nutrición o progreso..."
            className="min-h-12 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || input.trim().length === 0}
          className="jp-send-button inline-flex min-h-12 items-center justify-center rounded-2xl border border-fuchsia-400/24 bg-fuchsia-500/10 px-5 py-3 text-sm font-semibold text-fuchsia-100 transition hover:-translate-y-0.5 hover:bg-fuchsia-500/16 hover:shadow-[0_0_18px_rgba(217,70,239,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? 'Enviando…' : 'Enviar'}
        </button>
      </form>
    </section>
  );
};