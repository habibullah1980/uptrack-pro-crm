'use client';

import React, { useState, useRef, useEffect } from 'react';
import { getLocalProfile } from '@/lib/localStorageDb';

type Message = {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
};

export default function AIPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'ai',
      content: 'Hello! I am your UpTrack Pro AI Assistant. How can I help you analyze your sales, team performance, or targets today?',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI Response
    setTimeout(() => {
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: `I've analyzed your request regarding "${userMsg.content}". Based on the current ledger and targets, your sales velocity is strong, and your team is on track to hit the quarterly goals. Do you want me to generate a detailed breakdown report?`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1500);
  };

  const userAvatar = getLocalProfile().avatar || `https://api.dicebear.com/7.x/initials/svg?seed=User`;

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] max-w-5xl mx-auto page-enter">
      
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-[32px] font-bold text-primary leading-[1.2] tracking-[-0.02em] flex items-center gap-3">
            <span className="material-symbols-outlined text-[36px] text-surface-tint">smart_toy</span>
            AI Assistant
          </h2>
          <p className="text-body-lg text-on-surface-variant mt-1">Chat with your intelligent data analyst.</p>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="flex-1 glass-card rounded-2xl flex flex-col overflow-hidden shadow-sm border border-outline-variant">
        
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
              
              {/* Avatar */}
              <div className="flex-shrink-0 w-10 h-10 rounded-full border border-outline-variant overflow-hidden flex items-center justify-center bg-surface-container-low shadow-sm">
                {msg.role === 'ai' ? (
                  <span className="material-symbols-outlined text-surface-tint">psychology</span>
                ) : (
                  <img src={userAvatar} alt="User" className="w-full h-full object-cover" />
                )}
              </div>

              {/* Message Bubble */}
              <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`px-5 py-3.5 rounded-2xl shadow-sm text-body-md leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-primary text-on-primary rounded-tr-sm' 
                    : 'bg-surface-container-low text-on-surface rounded-tl-sm border border-outline-variant'
                }`}>
                  {msg.content}
                </div>
                <span className="text-[11px] font-medium text-on-surface-variant mt-1.5 px-1">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex gap-4 max-w-[85%]">
              <div className="flex-shrink-0 w-10 h-10 rounded-full border border-outline-variant bg-surface-container-low shadow-sm flex items-center justify-center">
                <span className="material-symbols-outlined text-surface-tint animate-pulse">psychology</span>
              </div>
              <div className="bg-surface-container-low border border-outline-variant px-5 py-4 rounded-2xl rounded-tl-sm flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-surface-container-lowest border-t border-outline-variant">
          <form onSubmit={handleSend} className="relative flex items-center max-w-4xl mx-auto">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask the AI about your sales, team, or generate a report..."
              className="w-full bg-surface-container-low border border-outline-variant rounded-full py-4 pl-6 pr-14 text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all shadow-sm"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary text-on-primary rounded-full flex items-center justify-center hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-xl">send</span>
            </button>
          </form>
          <div className="text-center mt-3 text-[11px] text-on-surface-variant font-medium">
            AI Assistant can make mistakes. Always verify important sales data.
          </div>
        </div>

      </div>
    </div>
  );
}
