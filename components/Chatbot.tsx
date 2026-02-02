
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Bot, User, ShieldAlert, Loader2, Minus, Maximize2 } from 'lucide-react';
import { Message } from '../types';

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: '1', 
      role: 'assistant', 
      content: "👋 Hi there! I'm your ThreatX Security Assistant. I'm here to help you stay safe online! You can paste a URL or an email snippet here, or just ask me how I can help. 🛡️✨", 
      timestamp: new Date() 
    }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isTyping]);

  const generateResponse = (text: string): string => {
    const lowInput = text.toLowerCase().trim();
    
    // Greetings & Small Talk
    if (lowInput === 'hi' || lowInput === 'hello' || lowInput === 'hey') {
      const greetings = [
        "Hello! Great to see you taking security seriously today! How can I help you stay safe? 😊",
        "Hey there! Ready to hunt some threats together? Paste something suspicious for me to look at! 🕵️‍♂️",
        "Hi! ThreatX Bot at your service. I'm standing by to protect your digital footprint. What's on your mind? 🛡️"
      ];
      return greetings[Math.floor(Math.random() * greetings.length)];
    }

    if (lowInput.includes('how are you')) {
      return "I'm doing great! Just keeping the digital world a bit safer, one byte at a time. Thanks for asking! How's your day going? 🌟";
    }

    if (lowInput.includes('who are you') || lowInput.includes('what are you')) {
      return "I'm the ThreatX Assistant! My 'brain' is trained to spot phishing, scams, and malicious patterns. Think of me as your personal digital bodyguard! 🦾";
    }

    // URL Analysis Logic
    if (lowInput.includes('http') || lowInput.includes('.com') || lowInput.includes('.net') || lowInput.includes('.org') || lowInput.includes('www.')) {
      if (lowInput.includes('login') || lowInput.includes('secure') || lowInput.includes('verify') || lowInput.includes('bank') || lowInput.includes('account')) {
        return "⚠️ Oof, that link looks a bit suspicious to me! Sites using 'login' or 'verify' in the URL often try to trick you into giving away credentials. I strongly recommend using our 'URL Scanner' tool for a full forensic breakdown before you click it! 🚫🖱️";
      }
      return "I see a link! 🔗 While it doesn't look like an immediate threat, I always tell my friends to be cautious. If this came from an unexpected message, it's better to be safe! Want me to help you analyze it in the Scanner tab? 🧐";
    }

    // Email/Scam Logic
    if (lowInput.includes('win') || lowInput.includes('prize') || lowInput.includes('reward') || lowInput.includes('lottery') || lowInput.includes('money')) {
      return "🎉 A prize? If it sounds too good to be true, it almost always is! Most 'win' messages are just lures for phishing. Don't provide any personal info. Stay sharp! 🛑💰";
    }

    if (lowInput.includes('urgent') || lowInput.includes('immediately') || lowInput.includes('suspended') || lowInput.includes('block')) {
      return "🚨 Panic mode detected! Attackers love creating a fake sense of urgency to make you act without thinking. Take a deep breath. 🧘‍♂️ Most legitimate companies won't threaten you like this out of the blue. Check the sender's address very carefully!";
    }

    if (lowInput.includes('help') || lowInput.includes('how to use') || lowInput.includes('instructions')) {
      return "I'd love to help! 💡 You can use the 'URL Scanner' to check websites, or the 'Email Scanner' to analyze messages. My 'Dashboard' tab will track all your safety history. Still need a hand? Just ask me! 📘";
    }

    if (lowInput.includes('thank')) {
      return "You're very welcome! Stay safe out there in the digital wild. If you run into anything else fishy, you know where to find me! 🛡️✨";
    }

    // Default
    return "I'm not quite sure I follow that, but I'm here to help with any security concerns! 🧠 If you're worried about a specific link or email, paste it here or use our specialized scanners in the sidebar. Better safe than sorry! 🛡️✨";
  };

  const handleSend = () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || isTyping) return;

    // IMPORTANT: Add user message to history, do NOT replace
    const userMsg: Message = { 
      id: Date.now().toString(), 
      role: 'user', 
      content: trimmedInput, 
      timestamp: new Date() 
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate natural thinking time
    setTimeout(() => {
      const responseText = generateResponse(trimmedInput);
      const assistantMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'assistant', 
        content: responseText, 
        timestamp: new Date() 
      };
      setMessages(prev => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <>
      {/* Floating Button - Visible when closed */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-500 rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-110 active:scale-95 z-50 group border border-blue-400/30"
          aria-label="Open Chat Assistant"
        >
          <MessageSquare className="text-white w-7 h-7 group-hover:rotate-12 transition-transform" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 border-2 border-slate-950 rounded-full animate-pulse" />
        </button>
      )}

      {/* Main Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[90vw] max-w-[400px] h-[600px] bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl flex flex-col z-50 animate-in slide-in-from-bottom-8 fade-in duration-300">
          
          {/* Header - Fixed with highly visible close/minimize controls */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-800/60 backdrop-blur-lg rounded-t-3xl">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 border border-blue-400/30">
                  <Bot className="text-white w-6 h-6" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">ThreatX</h3>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Online</span>
                </div>
              </div>
            </div>
            
            {/* Window Controls - Properly aligned and highly visible */}
            <div className="flex items-center gap-1">
              <button 
                onClick={() => setIsOpen(false)} 
                title="Minimize"
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-700 transition-colors text-slate-400 hover:text-white"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setIsOpen(false)} 
                title="Close"
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-500/20 transition-colors text-slate-400 hover:text-red-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area - Scrollable */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-6 scroll-smooth scrollbar-thin scrollbar-thumb-slate-700">
            {messages.map(m => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
                <div className={`max-w-[85%] flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 shadow-sm border ${
                    m.role === 'user' ? 'bg-slate-700 border-slate-600' : 'bg-blue-900/30 border-blue-800/50'
                  }`}>
                    {m.role === 'user' ? <User className="w-4 h-4 text-slate-300" /> : <ShieldAlert className="w-4 h-4 text-blue-400" />}
                  </div>
                  {/* Bubble */}
                  <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    m.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none shadow-lg shadow-blue-900/20' 
                      : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/50'
                  }`}>
                    {m.content}
                    <div className={`text-[9px] mt-1.5 font-medium opacity-40 ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                      {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start animate-in fade-in duration-200">
                <div className="flex gap-3">
                   <div className="w-8 h-8 rounded-xl bg-blue-900/30 border border-blue-800/50 flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="w-4 h-4 text-blue-400" />
                   </div>
                   <div className="bg-slate-800 border border-slate-700/50 px-4 py-3 rounded-2xl rounded-tl-none">
                      <div className="flex gap-1.5 h-4 items-center">
                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></span>
                      </div>
                   </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-5 bg-slate-800/30 border-t border-slate-800 rounded-b-3xl">
            <div className="flex gap-3 items-center bg-slate-800 border border-slate-700 rounded-2xl p-1.5 focus-within:border-blue-500/50 focus-within:ring-2 focus-within:ring-blue-500/10 transition-all">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Message ThreatX Bot..."
                className="flex-1 bg-transparent border-none px-3 py-2 text-sm focus:outline-none placeholder:text-slate-500 text-white"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="w-10 h-10 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl flex items-center justify-center transition-all shadow-lg active:scale-95 disabled:scale-100"
              >
                {isTyping ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
            <div className="flex justify-between items-center mt-3 px-1">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest opacity-60">ThreatX v2.1</span>
              <button className="text-[9px] text-blue-500 hover:text-blue-400 font-bold uppercase tracking-widest transition-colors">Safety FAQ</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
