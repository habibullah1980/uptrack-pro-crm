'use client';

import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { getLocalProfile, getLocalMembers, getLocalSales, type Member } from '@/lib/localStorageDb';

type ChatMessage = {
  id: string;
  sender: string;
  avatar: string;
  content: string;
  timestamp: string;
  isSelf: boolean;
  type?: 'text' | 'image' | 'link';
  attachmentUrl?: string;
};

// Clean channel store — no seed messages in production
const INITIAL_DB: Record<string, ChatMessage[]> = {
  '#general': [],
  '#sales-updates': [],
  '#design-team': [],
  '#random': [],
};

export default function ChatPage() {
  const [activeChannel, setActiveChannel] = useState('#general');
  const [input, setInput] = useState('');
  const [messagesDB, setMessagesDB] = useState<Record<string, ChatMessage[]>>(INITIAL_DB);
  const [isUploading, setIsUploading] = useState(false);
  const [teamMembers, setTeamMembers] = useState<Member[]>([]);
  
  const currentUser = getLocalProfile();
  
  const messages = messagesDB[activeChannel] || [];
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeChannel]);

  useEffect(() => {
    setTeamMembers(getLocalMembers().filter(m => m.name !== currentUser.name));
  }, [currentUser.name]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    let type: 'text' | 'link' = 'text';
    let attachmentUrl = undefined;

    // Auto-detect links
    if (input.match(/^https?:\/\//)) {
      type = 'link';
      attachmentUrl = input.trim();
    }

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: currentUser.name,
      avatar: currentUser.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.name}`,
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSelf: true,
      type,
      attachmentUrl
    };

    setMessagesDB(prev => ({
      ...prev,
      [activeChannel]: [...(prev[activeChannel] || []), newMsg]
    }));
    setInput('');

    // AI Assistant auto-reply
    if (activeChannel === 'AI Assistant') {
      setTimeout(() => {
        const aiMsg: ChatMessage = {
          id: Date.now().toString() + '_ai',
          sender: 'AI Assistant',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=ai-bot',
          content: generateAIResponse(input.trim()),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isSelf: false,
          type: 'text'
        };
        setMessagesDB(prev => ({
          ...prev,
          [activeChannel]: [...(prev[activeChannel] || []), aiMsg]
        }));
      }, 800);
    }
  };

  const generateAIResponse = (query: string): string => {
    const sales = getLocalSales();
    const members = getLocalMembers();
    const q = query.toLowerCase();

    // Intent: Team Performance
    if (q.includes('performance') || q.includes('team') || q.includes('top') || q.includes('best')) {
      const salerStats = sales.reduce((acc, sale) => {
        acc[sale.salerName] = (acc[sale.salerName] || 0) + sale.netAmount;
        return acc;
      }, {} as Record<string, number>);
      
      const sortedSalers = Object.entries(salerStats).sort((a, b) => b[1] - a[1]);
      
      if (sortedSalers.length === 0) return "I checked the database, but we don't have any sales data yet to analyze performance. Let's close some deals!";
      
      let response = `### 📊 Team Performance Analysis\n\nHere is the current leaderboard based on Net Revenue generated:\n\n`;
      sortedSalers.forEach(([name, amount], index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🔹';
        response += `${medal} **${name}**: $${amount.toLocaleString(undefined, {minimumFractionDigits: 2})}\n`;
      });
      response += `\n**${sortedSalers[0][0]}** is currently leading the company! 🚀`;
      return response;
    }

    // Intent: Sales & Revenue Overview
    if (q.includes('sales') || q.includes('revenue') || q.includes('total') || q.includes('money')) {
      const totalGross = sales.reduce((sum, s) => sum + s.grossAmount, 0);
      const totalNet = sales.reduce((sum, s) => sum + s.netAmount, 0);
      const pendingSales = sales.filter(s => s.projectStatus === 'Pending').length;
      const completedSales = sales.filter(s => s.projectStatus === 'Completed').length;
      
      return `### 💰 Revenue Overview\n\nI've analyzed the current sales ledger. Here is our financial standing:\n\n- **Total Gross Revenue:** $${totalGross.toLocaleString(undefined, {minimumFractionDigits: 2})}\n- **Total Net Revenue:** $${totalNet.toLocaleString(undefined, {minimumFractionDigits: 2})}\n- **Completed Deals:** ${completedSales}\n- **Pending Deals:** ${pendingSales}\n\nWe are currently tracking **${sales.length}** total transactions in the system. Keep pushing!`;
    }

    // Intent: System / CRM Overview
    if (q.includes('system') || q.includes('overview') || q.includes('crm') || q.includes('company')) {
       return `### 🏢 UpTrack CRM Overview\n\n- **Active Team Members:** ${members.length}\n- **Total Recorded Sales:** ${sales.length}\n\nI am continuously monitoring the \`localStorageDb\` instance. If you need OpenAI connected for advanced generative text, please provide an API key. Otherwise, I am fully equipped to run real-time analytical queries!`;
    }

    // Default Fallback
    return `Hello! I am the **UpTrack Analytical AI**. I am directly connected to your CRM database.\n\nI can analyze real-time data for you. Try asking me:\n- *"Analyze team performance"* \n- *"Calculate total sales revenue"*\n- *"Give me a company overview"*`;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    // Simulate upload delay
    setTimeout(() => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newMsg: ChatMessage = {
          id: Date.now().toString(),
          sender: currentUser.name,
          avatar: currentUser.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.name}`,
          content: 'Shared an image',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isSelf: true,
          type: 'image',
          attachmentUrl: reader.result as string
        };
        setMessagesDB(prev => ({
          ...prev,
          [activeChannel]: [...(prev[activeChannel] || []), newMsg]
        }));
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }, 800);
  };

  const renderMessageContent = (msg: ChatMessage) => {
    if (msg.type === 'image' && msg.attachmentUrl) {
      return (
        <div className="mt-2">
          <p className="text-body-md text-on-surface mb-2">{msg.content}</p>
          <img src={msg.attachmentUrl} alt="attachment" className="max-w-[300px] max-h-[300px] rounded-lg border border-outline-variant shadow-sm object-cover cursor-pointer hover:opacity-90 transition-opacity" />
        </div>
      );
    }
    if (msg.type === 'link' && msg.attachmentUrl) {
      return (
        <div className="mt-1">
          <p className="text-body-md text-on-surface">{msg.content !== msg.attachmentUrl ? msg.content : ''}</p>
          <a href={msg.attachmentUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 mt-2 bg-primary/10 text-primary rounded-lg text-body-sm font-medium hover:bg-primary/20 transition-colors border border-primary/20">
            <span className="material-symbols-outlined text-[16px]">link</span>
            {msg.attachmentUrl}
          </a>
        </div>
      );
    }
    
    // Auto-linkify text content minimally
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    if (msg.content.match(urlRegex)) {
      const parts = msg.content.split(urlRegex);
      return (
        <div className="text-body-md text-on-surface leading-relaxed mt-0.5 whitespace-pre-wrap">
          {parts.map((part, i) => 
            part.match(urlRegex) 
              ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{part}</a> 
              : part
          )}
        </div>
      );
    }

    return (
      <div className="text-body-md text-on-surface leading-relaxed mt-0.5 whitespace-pre-wrap">
        <ReactMarkdown 
          components={{
            h3: ({node, ...props}) => <h3 className="text-lg font-bold text-primary mb-2" {...props} />,
            p: ({node, ...props}) => <p className="mb-2" {...props} />,
            ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-2 space-y-1" {...props} />,
            li: ({node, ...props}) => <li className="" {...props} />,
            strong: ({node, ...props}) => <strong className="font-bold text-surface-tint" {...props} />,
          }}
        >
          {msg.content}
        </ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] page-enter gap-6">
      
      {/* Sidebar Channels */}
      <div className="w-64 glass-card rounded-xl flex flex-col overflow-hidden border border-outline-variant shadow-sm hidden md:flex">
        <div className="p-4 border-b border-outline-variant bg-surface-container-low/50">
          <h3 className="text-body-md font-bold text-on-surface">Team Chat</h3>
        </div>
        
        <div className="flex-1 overflow-y-auto py-2">
          <div className="px-4 py-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Channels</p>
            <div className="space-y-1">
              {['#general', '#sales-updates', '#design-team', '#random'].map(channel => (
                <button
                  key={channel}
                  onClick={() => setActiveChannel(channel)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-body-sm font-medium transition-colors ${
                    activeChannel === channel
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-variant hover:text-on-surface'
                  }`}
                >
                  {channel}
                </button>
              ))}
            </div>
          </div>
          
          <div className="px-4 py-2 mt-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Direct Messages</p>
            <div className="space-y-1">
              {/* AI Assistant Always at the top */}
              <button
                onClick={() => setActiveChannel('AI Assistant')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-body-sm font-medium transition-colors ${
                  activeChannel === 'AI Assistant'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-variant hover:text-on-surface'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <img src="https://api.dicebear.com/7.x/bottts/svg?seed=ai-bot" alt="AI" className="w-5 h-5 rounded-full bg-primary/20" />
                    <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-green-500 border-2 border-surface-container rounded-full"></span>
                  </div>
                  <span className="truncate max-w-[120px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-surface-tint">AI Assistant</span>
                </div>
              </button>

              {teamMembers.map(member => (
                <button
                  key={member.id}
                  onClick={() => setActiveChannel(member.name)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-body-sm font-medium transition-colors ${
                    activeChannel === member.name
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-variant hover:text-on-surface'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${member.name}`} alt={member.name} className="w-5 h-5 rounded-full" />
                      <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-green-500 border-2 border-surface-container rounded-full"></span>
                    </div>
                    <span className="truncate max-w-[120px]">{member.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 glass-card rounded-xl flex flex-col overflow-hidden border border-outline-variant shadow-sm relative">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-lowest flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-body-lg font-bold text-on-surface">
              {activeChannel.startsWith('#') ? activeChannel : `@${activeChannel}`}
            </span>
          </div>
          <div className="flex gap-2 text-on-surface-variant">
            <button className="p-1.5 hover:bg-surface-variant rounded-md transition-colors">
              <span className="material-symbols-outlined text-sm">search</span>
            </button>
            <button className="p-1.5 hover:bg-surface-variant rounded-md transition-colors">
              <span className="material-symbols-outlined text-sm">more_vert</span>
            </button>
          </div>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-surface-container-lowest/50">
          <div className="text-center my-6">
            <p className="text-label-sm text-on-surface-variant bg-surface-container-low px-3 py-1 rounded-full inline-block border border-outline-variant">
              Welcome to the beginning of the {activeChannel} chat.
            </p>
          </div>

          {messages.map((msg) => (
            <div key={msg.id} className="flex gap-4 group hover:bg-surface-variant/30 p-2 -mx-2 rounded-lg transition-colors">
              <div className="flex-shrink-0 mt-1">
                <img src={msg.avatar} alt={msg.sender} className="w-10 h-10 rounded-full border border-outline-variant shadow-sm object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-body-md font-bold text-on-surface">{msg.sender}</span>
                  <span className="text-[11px] font-medium text-on-surface-variant">{msg.timestamp}</span>
                </div>
                {renderMessageContent(msg)}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="p-4 bg-surface-container-lowest border-t border-outline-variant">
          {isUploading && <div className="text-[11px] text-surface-tint mb-2 font-medium animate-pulse">Uploading attachment...</div>}
          
          <form onSubmit={handleSend} className="relative flex items-center gap-2">
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleImageUpload}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 bg-surface-container-low text-on-surface-variant hover:text-primary hover:bg-surface-variant border border-outline-variant rounded-lg transition-colors flex items-center justify-center"
              title="Attach Image"
            >
              <span className="material-symbols-outlined text-[20px]">attach_file</span>
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message ${activeChannel}... (Type URLs to linkify)`}
              className="flex-1 bg-surface-container-low border border-outline-variant rounded-lg py-3.5 pl-4 pr-14 text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all shadow-sm"
            />
            
            <button
              type="submit"
              disabled={!input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-primary text-on-primary rounded-md flex items-center justify-center hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-sm">send</span>
            </button>
          </form>
        </div>
      </div>

    </div>
  );
}
