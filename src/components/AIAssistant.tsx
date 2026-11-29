import React, { useState } from 'react';
import { MessageSquare, X, Send, Activity, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello! I am your Nutri Mind AI. How can I help you with your nutrition today?' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessages = [...messages, { role: 'user', text: input }];
    setMessages(newMessages);
    setInput('');

    // Simulate AI response
    setTimeout(() => {
      setMessages([...newMessages, { 
        role: 'assistant', 
        text: 'Based on your goal of Muscle Gain, I recommend increasing your leucine intake by 2g today. Try adding a scoop of whey or 150g of chicken breast to your dinner.' 
      }]);
    }, 1000);
  };

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000 }}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="glass"
            style={{
              width: '350px',
              height: '500px',
              borderRadius: 'var(--radius-lg)',
              marginBottom: '1rem',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
              overflow: 'hidden'
            }}
          >
            <div style={{ padding: '1.25rem', background: 'var(--bg-surface-elevated)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ padding: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '50%' }}>
                  <Sparkles size={18} color="var(--accent-primary)" />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem' }}>Nutri Mind Assistant</h4>
                  <p style={{ fontSize: '0.7rem', color: 'var(--success)' }}>Online • AI Powered</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} style={{ color: 'var(--text-dim)' }}><X size={20} /></button>
            </div>

            <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {messages.map((m, i) => (
                <div key={i} style={{ 
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: m.role === 'user' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.03)',
                  fontSize: '0.875rem',
                  color: m.role === 'user' ? 'white' : 'var(--text-main)',
                  border: m.role === 'user' ? 'none' : '1px solid var(--border-subtle)'
                }}>
                  {m.text}
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} style={{ padding: '1.25rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '0.75rem' }}>
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything..." 
                style={{ flex: 1, background: 'var(--bg-main)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '0.75rem', color: 'white', outline: 'none' }}
              />
              <button type="submit" style={{ padding: '0.75rem', background: 'var(--accent-primary)', color: 'white', borderRadius: 'var(--radius-md)' }}>
                <Send size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          width: '60px', 
          height: '60px', 
          borderRadius: '50%', 
          background: 'var(--accent-primary)', 
          color: 'white', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          boxShadow: '0 8px 30px rgba(59, 130, 246, 0.4)',
          border: 'none'
        }}
      >
        {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
      </button>
    </div>
  );
};

export default AIAssistant;
