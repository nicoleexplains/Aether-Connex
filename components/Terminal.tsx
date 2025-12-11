import React, { useRef, useEffect } from 'react';
import { Message, ConnectionState, EntityMood } from '../types';
import { Send, Power, Ghost, Save, Upload, CircleHelp, Activity } from 'lucide-react';

interface TerminalProps {
  messages: Message[];
  inputValue: string;
  setInputValue: (val: string) => void;
  onSend: () => void;
  connectionState: ConnectionState;
  onConnect: () => void;
  onSave: () => void;
  onLoad: () => void;
  onHelp: () => void;
  currentMood: EntityMood | null;
}

const Terminal: React.FC<TerminalProps> = ({ 
  messages, 
  inputValue, 
  setInputValue, 
  onSend, 
  connectionState,
  onConnect,
  onSave,
  onLoad,
  onHelp,
  currentMood
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const getMoodEffectClass = () => {
    if (!currentMood) return '';
    switch (currentMood.id) {
      case 'calm': return 'mood-fx-calm';
      case 'agitated': return 'mood-fx-agitated';
      case 'playful': return 'mood-fx-playful';
      case 'confused': return 'mood-fx-confused';
      case 'dark': return 'mood-fx-dark';
      default: return '';
    }
  };

  const isConnected = connectionState !== ConnectionState.DISCONNECTED;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col h-[400px] md:h-[500px] bg-slate-950/80 border border-slate-800 rounded-lg overflow-hidden backdrop-blur-sm shadow-2xl relative">
      
      {/* Mood Visual Overlay */}
      <div className={`absolute inset-0 pointer-events-none z-0 transition-all duration-1000 ${getMoodEffectClass()}`} />

      {/* Header */}
      <div className="relative z-10 bg-slate-900/90 p-3 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-900'}`} />
            <span className="text-xs text-slate-400 tracking-widest uppercase hidden sm:inline">
              {connectionState === ConnectionState.DISCONNECTED ? 'Link Severed' : 'Channel Open'}
            </span>
          </div>

          {/* Mood Indicator */}
          {isConnected && currentMood && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
              <Activity size={10} className={currentMood.color} />
              <span className={`text-[10px] tracking-widest uppercase font-bold ${currentMood.color}`}>
                {currentMood.label}
              </span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2 ml-auto">
           <button 
            onClick={onHelp}
            title="Read Protocols"
            className="text-xs px-2 py-1 rounded border border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-cyan-400 transition-colors flex items-center gap-1"
          >
            <CircleHelp size={12} />
            <span className="hidden md:inline">HELP</span>
          </button>

          <button 
            onClick={onSave}
            title="Save Session"
            className="text-xs px-2 py-1 rounded border border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-cyan-400 transition-colors flex items-center gap-1"
          >
            <Save size={12} />
            <span className="hidden md:inline">SAVE</span>
          </button>
          
          <button 
            onClick={onLoad}
            title="Load Session"
            className="text-xs px-2 py-1 rounded border border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-cyan-400 transition-colors flex items-center gap-1"
          >
            <Upload size={12} />
            <span className="hidden md:inline">LOAD</span>
          </button>

          <div className="w-px h-4 bg-slate-800 mx-1"></div>

          <button 
            onClick={onConnect}
            disabled={isConnected}
            className={`text-xs px-3 py-1 rounded border transition-colors flex items-center gap-2
              ${isConnected 
                ? 'border-green-900/30 text-green-700 cursor-default' 
                : 'border-cyan-500/50 text-cyan-400 hover:bg-cyan-900/20'}`}
          >
            <Power size={12} />
            {isConnected ? 'ACTIVE' : 'INITIALIZE'}
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="relative z-10 flex-1 overflow-y-auto p-4 space-y-4 font-mono scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {messages.length === 0 && (
          <div className="text-center text-slate-600 mt-20 italic">
            <Ghost className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>The veil is thick...</p>
            <p className="text-sm mt-2">Initialize connection to begin.</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[80%] p-3 rounded-lg text-sm md:text-base leading-relaxed animate-in fade-in slide-in-from-bottom-2
                ${msg.sender === 'user' 
                  ? 'bg-slate-800/50 text-slate-200 border border-slate-700' 
                  : 'bg-transparent text-cyan-100 border-l-2 border-cyan-500/50 pl-4'
                }`}
            >
              <span className={`block text-[10px] uppercase tracking-wider mb-1 opacity-50 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                {msg.sender === 'user' ? 'You' : 'Entity'}
              </span>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="relative z-10 p-4 bg-slate-900/50 border-t border-slate-800">
        <div className="relative flex items-center gap-2">
           <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!isConnected || connectionState === ConnectionState.COMMUNICATING}
            placeholder={isConnected ? "Ask the spirits..." : "Connection required..."}
            className="w-full bg-slate-950 border border-slate-700 rounded p-3 pr-12 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-700 focus:ring-1 focus:ring-cyan-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            onClick={onSend}
            disabled={!inputValue.trim() || connectionState === ConnectionState.COMMUNICATING || !isConnected}
            className="absolute right-2 p-2 text-cyan-500 hover:text-cyan-300 disabled:text-slate-700 transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Terminal;