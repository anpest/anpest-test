import React, { useState, useRef, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Sidebar } from './components/Sidebar';
import { MessageBubble } from './components/MessageBubble';
import { SendIcon } from './components/Icon';
import { Message, Role } from './types';
import { streamABAPResponse } from './services/geminiService';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // Default closed on mobile, open logic handled by media query CSS often, but state is good for toggle.
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Initial welcome message
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        role: Role.MODEL,
        content: "Hello! I am ABAP Forge, your intelligent SAP development assistant. \n\nI can help you write modern ABAP code, debug issues, or create CDS views. \n\nTry asking: **'Write a report to select materials'** or **'ты можешь писать на абап?'**",
        timestamp: new Date()
      }
    ]);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsgText = input.trim();
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    const newMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content: userMsgText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setIsLoading(true);

    try {
      // Create a placeholder for the response
      const responseId = (Date.now() + 1).toString();
      setMessages(prev => [
        ...prev,
        {
          id: responseId,
          role: Role.MODEL,
          content: '',
          timestamp: new Date()
        }
      ]);

      // Stream response
      await streamABAPResponse(
        [...messages, newMessage], 
        userMsgText,
        (text) => {
          setMessages(prev => prev.map(msg => 
            msg.id === responseId 
              ? { ...msg, content: text } 
              : msg
          ));
        }
      );

    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          role: Role.MODEL,
          content: "Sorry, I encountered an error connecting to the SAP Knowledge Base (Gemini API). Please check your connection or API key.",
          timestamp: new Date(),
          isError: true
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handlePromptSelect = (prompt: string) => {
    setInput(prompt);
    // Optional: Auto submit or just fill
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="flex h-screen bg-sap-shell font-sans overflow-hidden text-slate-800">
      
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-10 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar onSelectPrompt={handlePromptSelect} isOpen={sidebarOpen} />
      
      {/* Desktop Sidebar (always visible on md+) is handled by Sidebar component styles + md:relative */}
      <div className="hidden md:block">
          <Sidebar onSelectPrompt={handlePromptSelect} isOpen={true} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col w-full relative">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-8 shadow-sm z-10">
          <div className="flex items-center gap-4">
             <button onClick={toggleSidebar} className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-md">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
             </button>
             <h2 className="text-lg font-semibold text-sap-dark">ABAP Workbench AI</h2>
          </div>
          <div className="text-xs font-mono text-gray-400 bg-gray-50 px-2 py-1 rounded border">
            System: Connected
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-4xl mx-auto">
            {messages.map(msg => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && (
              <div className="flex justify-start w-full mb-6">
                 <div className="flex flex-row max-w-[85%] gap-4">
                    <div className="w-10 h-10 rounded-full bg-white border border-blue-100 flex items-center justify-center shadow-sm">
                       {/* Loading Spinner */}
                       <div className="w-5 h-5 border-2 border-sap-blue border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <div className="bg-white px-5 py-4 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 flex items-center">
                        <span className="text-gray-400 text-sm animate-pulse">Generating ABAP logic...</span>
                    </div>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-200">
          <div className="max-w-4xl mx-auto relative">
            <form onSubmit={handleSubmit} className="relative flex items-end gap-2 bg-white border border-gray-300 rounded-xl shadow-sm focus-within:ring-2 focus-within:ring-sap-blue focus-within:border-transparent transition-all p-2">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
                }}
                onKeyDown={handleKeyDown}
                placeholder="Ask about ABAP (e.g., 'How to use FOR ALL ENTRIES')..."
                className="w-full max-h-[150px] py-3 px-3 text-gray-700 placeholder-gray-400 bg-transparent border-none focus:ring-0 resize-none custom-scrollbar"
                rows={1}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className={`p-3 rounded-lg mb-0.5 transition-colors ${
                  input.trim() && !isLoading
                    ? 'bg-sap-blue text-white hover:bg-blue-700 shadow-md' 
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <SendIcon />
              </button>
            </form>
            <div className="text-center mt-2">
               <span className="text-[10px] text-gray-400">AI can make mistakes. Verify code in SE80 before activation.</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;
