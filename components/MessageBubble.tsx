import React from 'react';
import { Message, Role } from '../types';
import { RobotIcon, UserIcon, CopyIcon } from './Icon';

interface MessageBubbleProps {
  message: Message;
}

const CodeBlock: React.FC<{ code: string; language?: string }> = ({ code, language }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
  };

  return (
    <div className="my-4 rounded-lg overflow-hidden bg-abap-bg border border-gray-700 shadow-md">
      <div className="flex justify-between items-center px-4 py-2 bg-gray-800 border-b border-gray-700">
        <span className="text-xs font-mono text-gray-400 uppercase">{language || 'text'}</span>
        <button 
          onClick={handleCopy}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors"
          title="Copy code"
        >
          <CopyIcon /> Copy
        </button>
      </div>
      <div className="p-4 overflow-x-auto custom-scrollbar">
        <pre className="text-sm font-mono text-gray-200 whitespace-pre">
            {code}
        </pre>
      </div>
    </div>
  );
};

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isModel = message.role === Role.MODEL;

  // Simple Markdown-like parser for code blocks
  const renderContent = (content: string) => {
    const parts = content.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const match = part.match(/```(\w+)?\n([\s\S]*?)```/);
        if (match) {
          const [, language, code] = match;
          return <CodeBlock key={index} code={code} language={language} />;
        }
      }
      // Render standard text with line breaks
      return (
        <span key={index} className="whitespace-pre-wrap">
          {part}
        </span>
      );
    });
  };

  return (
    <div className={`flex w-full mb-6 ${isModel ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-4 ${isModel ? 'flex-row' : 'flex-row-reverse'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border shadow-sm ${isModel ? 'bg-white border-blue-100' : 'bg-gray-100 border-gray-200'}`}>
          {isModel ? <RobotIcon /> : <UserIcon />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col`}>
           <div className={`px-5 py-4 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed ${
            isModel 
              ? 'bg-white text-gray-800 border border-gray-100 rounded-tl-none' 
              : 'bg-sap-blue text-white rounded-tr-none'
          }`}>
             {isModel ? (
               <div className="markdown-body">
                 {renderContent(message.content)}
               </div>
             ) : (
               message.content
             )}
           </div>
           <span className={`text-xs text-gray-400 mt-1 ${isModel ? 'text-left ml-2' : 'text-right mr-2'}`}>
             {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
           </span>
        </div>
      </div>
    </div>
  );
};
