import { useState, useRef, useEffect } from 'react';
import { useChat } from '../hooks/useChat';
import type { Mode } from '../types';

interface ChatInterfaceProps {
  mode: Mode;
}

export function ChatInterface({ mode }: ChatInterfaceProps) {
  const { messages, isLoading, sendMessage, clearMessages } = useChat();
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput('');
    void sendMessage(text, mode);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="atlas-btn-ghost" onClick={clearMessages} style={{ fontSize: '0.8rem' }}>
          Clear
        </button>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          padding: '0.5rem',
          background: 'var(--atlas-surface)',
          borderRadius: '8px',
          minHeight: '300px',
          maxHeight: '500px',
        }}
      >
        {messages.length === 0 && (
          <p style={{ color: 'var(--atlas-muted)', textAlign: 'center', marginTop: '2rem' }}>
            Start a conversation in <strong>{mode}</strong> mode…
          </p>
        )}
        {messages.map(msg => (
          <div
            key={msg.id}
            style={{
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '75%',
              padding: '0.6rem 0.9rem',
              borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
              background: msg.role === 'user' ? 'var(--atlas-accent)' : 'var(--atlas-card)',
              color: msg.role === 'user' ? '#fff' : 'var(--atlas-text)',
              fontSize: '0.9rem',
              lineHeight: 1.5,
              whiteSpace: 'pre-wrap',
            }}
          >
            {msg.content}
          </div>
        ))}
        {isLoading && (
          <div style={{ alignSelf: 'flex-start', color: 'var(--atlas-muted)', fontSize: '0.85rem' }}>
            ● ● ●
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          className="atlas-input"
          style={{ flex: 1 }}
          placeholder="Type a message…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
          disabled={isLoading}
        />
        <button className="atlas-btn" onClick={handleSend} disabled={isLoading}>
          Send
        </button>
      </div>
    </div>
  );
}
