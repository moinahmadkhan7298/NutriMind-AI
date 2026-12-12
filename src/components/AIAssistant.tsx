import React, { useState } from 'react';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! Ask me about daily protein targets, calorie balance, or food swaps.',
    },
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessages = [...messages, { role: 'user', text: input }];
    setMessages(newMessages);
    setInput('');

    setTimeout(() => {
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          text: 'Prioritize 25–35g of high-quality protein per meal (such as Greek yogurt, eggs, paneer, tofu, or chicken breast) and pair carbohydrates with fiber for steady energy.',
        },
      ]);
    }, 500);
  };

  return (
    <div style={{ position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 1000 }}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="card"
            style={{
              width: '340px',
              height: '460px',
              padding: 0,
              marginBottom: '0.85rem',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: 'var(--shadow-lg)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '1rem 1.15rem',
                background: 'var(--bg-surface)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div
                  style={{
                    padding: '0.45rem',
                    background: 'var(--bg-tint)',
                    borderRadius: '50%',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <Sparkles size={16} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.9rem' }}>Nutrition Guide</h4>
                  <p style={{ fontSize: '0.72rem', color: 'var(--success)' }}>Ready</p>
                </div>
              </div>
              <button type="button" onClick={() => setIsOpen(false)} style={{ color: 'var(--text-dim)' }}>
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                flex: 1,
                padding: '1rem',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              {messages.map((m, i) => (
                <div
                  key={i}
                  style={{
                    alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    padding: '0.65rem 0.9rem',
                    borderRadius: 'var(--radius-md)',
                    background: m.role === 'user' ? 'var(--cta-bg)' : 'var(--bg-surface)',
                    fontSize: '0.84rem',
                    color: m.role === 'user' ? 'var(--cta-text)' : 'var(--text-main)',
                    border: m.role === 'user' ? 'none' : '1px solid var(--border-subtle)',
                  }}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSend}
              style={{
                padding: '0.85rem',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                gap: '0.5rem',
              }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a nutrition question..."
                style={{
                  flex: 1,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.6rem 0.8rem',
                  fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '0.6rem 0.85rem',
                  background: 'var(--cta-bg)',
                  color: 'var(--cta-text)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle nutrition assistant"
        style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          background: 'var(--cta-bg)',
          color: 'var(--cta-text)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {isOpen ? <X size={22} /> : <MessageSquare size={22} />}
      </button>
    </div>
  );
};

export default AIAssistant;
