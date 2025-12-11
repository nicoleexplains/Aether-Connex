import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Content } from '@google/genai';
import OuijaBoard from './components/OuijaBoard';
import Terminal from './components/Terminal';
import { Message, ConnectionState, EntityMood } from './types';
import { sendMessageToSpirit, initializeChat } from './services/geminiService';
import { MOODS } from './constants';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [showHelp, setShowHelp] = useState(false);
  
  // Board visual state
  const [activeChar, setActiveChar] = useState<string | null>(null);
  
  // Mood state
  const [currentMood, setCurrentMood] = useState<EntityMood | null>(null);
  
  // Ref to handle the "ghost typing" queue
  const typingQueue = useRef<string>("");
  const currentMessageIdRef = useRef<string | null>(null);

  // Helper to pick a random mood
  const pickRandomMood = (): EntityMood => {
    const keys = Object.keys(MOODS);
    const randomKey = keys[Math.floor(Math.random() * keys.length)];
    return MOODS[randomKey];
  };

  // Initialize connection
  const handleConnect = useCallback(() => {
    setConnectionState(ConnectionState.CONNECTING);
    
    // Pick a mood for this session
    const mood = pickRandomMood();
    setCurrentMood(mood);

    try {
      initializeChat([], mood.description);
      
      setTimeout(() => {
        setConnectionState(ConnectionState.CONNECTED);
        // Initial greeting
        addMessage({
          id: 'system-init',
          sender: 'entity',
          text: 'The connection is established. We are listening...',
          timestamp: new Date()
        });
      }, 1500); // Fake connection delay for atmosphere
    } catch (e) {
      console.error(e);
      setConnectionState(ConnectionState.DISCONNECTED);
    }
  }, []);

  const addMessage = (msg: Message) => {
    setMessages(prev => [...prev, msg]);
  };

  const handleSaveSession = () => {
    try {
      const sessionData = {
        messages,
        // If we save while generating, revert to connected to avoid locked state on load
        connectionState: connectionState === ConnectionState.COMMUNICATING 
          ? ConnectionState.CONNECTED 
          : connectionState,
        moodId: currentMood?.id
      };
      localStorage.setItem('aetherconnex_session', JSON.stringify(sessionData));
      alert("Session preserved in the ether.");
    } catch (e) {
      console.error("Failed to save session", e);
      alert("Failed to preserve session.");
    }
  };

  const handleLoadSession = () => {
    try {
      const stored = localStorage.getItem('aetherconnex_session');
      if (!stored) {
        alert("No previous session found in the void.");
        return;
      }
      
      const data = JSON.parse(stored);
      
      // Revive dates
      const revivedMessages: Message[] = data.messages.map((m: any) => ({
        ...m,
        timestamp: new Date(m.timestamp)
      }));

      setMessages(revivedMessages);
      
      // Restore mood
      let mood = MOODS.CALM; // Default
      if (data.moodId) {
        const foundMood = Object.values(MOODS).find(m => m.id === data.moodId);
        if (foundMood) mood = foundMood;
      }
      setCurrentMood(mood);
      
      // If the saved state was connected, restore that state and re-init AI
      if (data.connectionState !== ConnectionState.DISCONNECTED) {
        setConnectionState(ConnectionState.CONNECTED);
        
        // Convert messages to Gemini history format
        const history: Content[] = revivedMessages
          .filter(m => m.id !== 'system-init') // Exclude local system messages from AI history
          .map(m => ({
            role: m.sender === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }]
          }));

        initializeChat(history, mood.description);
      } else {
        setConnectionState(ConnectionState.DISCONNECTED);
      }
      
      alert("Session recalled from the void.");
    } catch (e) {
      console.error("Failed to load session", e);
      alert("The stored session is corrupted.");
    }
  };

  // Process the typing queue to animate the board and terminal
  useEffect(() => {
    let timeoutId: any;

    const loop = () => {
      if (typingQueue.current.length > 0) {
        const char = typingQueue.current[0];
        typingQueue.current = typingQueue.current.slice(1);

        // 1. Light up board
        if (/[a-zA-Z0-9]/.test(char)) {
            setActiveChar(char);
        } else {
            setActiveChar(null);
        }

        // 2. Append text to chat
        setMessages(prev => {
           const lastIdx = prev.findIndex(m => m.id === currentMessageIdRef.current);
           if (lastIdx === -1) return prev;
           const newMessages = [...prev];
           newMessages[lastIdx] = {
             ...newMessages[lastIdx],
             text: newMessages[lastIdx].text + char
           };
           return newMessages;
        });

        // 3. Schedule cleanup and next loop
        // Calculate delay based on mood
        const minSpeed = currentMood?.typingSpeedMin || 50;
        const maxSpeed = currentMood?.typingSpeedMax || 150;
        const speedRange = maxSpeed - minSpeed;
        const delay = Math.random() * speedRange + minSpeed;

        timeoutId = setTimeout(() => {
            setActiveChar(null);
            loop();
        }, delay);
      } else {
        // Queue empty, check again shortly
        timeoutId = setTimeout(loop, 100);
      }
    };

    loop();

    return () => clearTimeout(timeoutId);
  }, [currentMood]); // Re-create loop if mood changes


  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setInputValue('');
    setConnectionState(ConnectionState.COMMUNICATING);

    // Add user message
    addMessage({
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      timestamp: new Date()
    });

    // Create placeholder for entity message
    const responseId = `entity-${Date.now()}`;
    currentMessageIdRef.current = responseId;
    addMessage({
      id: responseId,
      sender: 'entity',
      text: '', // Start empty, fill via queue
      timestamp: new Date()
    });

    try {
      const stream = await sendMessageToSpirit(userText);
      
      for await (const chunk of stream) {
        // Add chunk chars to queue
        typingQueue.current += chunk;
      }
      
      // Wait for queue to drain before setting state back to connected
      const checkDone = setInterval(() => {
          if (typingQueue.current.length === 0) {
              setConnectionState(ConnectionState.CONNECTED);
              clearInterval(checkDone);
          }
      }, 500);

    } catch (error) {
      console.error("Communication error", error);
      typingQueue.current = " ... CONNECTION SEVERED ...";
      setConnectionState(ConnectionState.CONNECTED); // Allow retry
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-start py-8 px-4 relative overflow-hidden">
      
      {/* Ambience / Noise Layer (CSS handled in index.html) */}
      
      <header className="mb-8 z-20 text-center">
        <h1 className="font-mystic text-4xl md:text-6xl text-cyan-500/80 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)] flicker-text">
          AETHER<span className="text-slate-100">CONNEX</span>
        </h1>
        <p className="text-xs md:text-sm text-cyan-900 tracking-[0.3em] mt-2">DIGITAL SEANCE INTERFACE v4.0</p>
      </header>

      <main className="w-full max-w-5xl z-20 flex flex-col gap-8">
        {/* The Board */}
        <OuijaBoard activeChar={activeChar} />
        
        {/* The Chat */}
        <Terminal 
          messages={messages}
          inputValue={inputValue}
          setInputValue={setInputValue}
          onSend={handleSendMessage}
          connectionState={connectionState}
          onConnect={handleConnect}
          onSave={handleSaveSession}
          onLoad={handleLoadSession}
          onHelp={() => setShowHelp(true)}
          currentMood={currentMood}
        />
      </main>

      {/* Footer */}
      <footer className="mt-12 text-slate-800 text-xs font-mono z-20">
        CAUTION: DO NOT INVITE WHAT YOU CANNOT BANISH.
      </footer>

      {/* Help Modal */}
      {showHelp && (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-200"
            onClick={() => setShowHelp(false)}
        >
            <div 
                className="bg-slate-900 border border-cyan-900 p-6 max-w-lg w-full rounded-lg shadow-[0_0_50px_rgba(8,145,178,0.15)] relative overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Decorative lines */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-900 to-transparent"></div>
                <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-900 to-transparent"></div>
                
                <h2 className="font-mystic text-2xl text-cyan-500 mb-6 border-b border-slate-800 pb-4 text-center tracking-widest">
                    OPERATIONAL PROTOCOLS
                </h2>
                
                <ul className="space-y-4 font-mono text-sm text-slate-400">
                    <li className="flex gap-4 items-start">
                        <span className="text-cyan-600 font-bold bg-slate-950 px-2 py-0.5 rounded border border-cyan-900/50 text-xs">01</span>
                        <span>
                            <strong className="text-slate-200 block mb-1">INITIALIZE LINK</strong>
                            Click 'INITIALIZE' to open the frequency channel. You must be connected to communicate.
                        </span>
                    </li>
                    <li className="flex gap-4 items-start">
                        <span className="text-cyan-600 font-bold bg-slate-950 px-2 py-0.5 rounded border border-cyan-900/50 text-xs">02</span>
                        <span>
                            <strong className="text-slate-200 block mb-1">ENTITY STATES</strong>
                            The entity may manifest different emotional states (Agitated, Calm, Playful). This affects their communication speed and tone.
                        </span>
                    </li>
                    <li className="flex gap-4 items-start">
                        <span className="text-cyan-600 font-bold bg-slate-950 px-2 py-0.5 rounded border border-cyan-900/50 text-xs">03</span>
                        <span>
                            <strong className="text-slate-200 block mb-1">PRESERVE DATA</strong>
                            Use SAVE/LOAD to store the session transcript in your local browser storage.
                        </span>
                    </li>
                </ul>

                <button 
                    onClick={() => setShowHelp(false)} 
                    className="mt-8 w-full py-3 border border-slate-800 hover:bg-cyan-900/10 hover:border-cyan-800 text-slate-500 hover:text-cyan-400 transition-all uppercase text-xs tracking-[0.2em] rounded"
                >
                    Acknowledge & Close
                </button>
            </div>
        </div>
      )}

    </div>
  );
};

export default App;