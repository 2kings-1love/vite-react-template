import { useState, useCallback } from 'react';
import type { Message, Mode } from '../types';

let msgIdCounter = 0;
const nextId = () => `msg-${Date.now()}-${++msgIdCounter}`;

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(async (content: string, mode: Mode) => {
    const userMsg: Message = {
      id: nextId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch('/a2a', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: userMsg.id,
          method: 'sendMessage',
          params: {
            message: { role: 'user', content },
            mode,
          },
        }),
      });

      const data = (await response.json()) as {
        result?: { content?: string; message?: string };
        error?: { message?: string };
      };

      const replyContent =
        data.result?.content ??
        data.result?.message ??
        data.error?.message ??
        'No response';

      const assistantMsg: Message = {
        id: nextId(),
        role: 'assistant',
        content: replyContent,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      const errorMsg: Message = {
        id: nextId(),
        role: 'assistant',
        content: `Error: ${err instanceof Error ? err.message : 'Request failed'}`,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearMessages = useCallback(() => setMessages([]), []);

  return { messages, isLoading, sendMessage, clearMessages };
}
