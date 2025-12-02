import React from 'react';
import { PresetPrompt } from '../types';
import { CodeIcon } from './Icon';

interface SidebarProps {
  onSelectPrompt: (prompt: string) => void;
  isOpen: boolean;
}

const PRESETS: PresetPrompt[] = [
  {
    title: "Select with Inline Data",
    description: "Modern SQL select using inline declarations.",
    prompt: "Show me a modern ABAP Select example from MARA using inline data declaration."
  },
  {
    title: "ALV Grid Display",
    description: "Factory method ALV report structure.",
    prompt: "Write a complete ABAP report that displays flight data (SFLIGHT) using CL_SALV_TABLE."
  },
  {
    title: "CDS View Example",
    description: "Basic Core Data Services view definition.",
    prompt: "Create a simple CDS View example joining VBAK and VBAP."
  },
  {
    title: "Exception Class",
    description: "Creating a custom global exception class.",
    prompt: "How do I create a custom exception class in ABAP inheriting from CX_STATIC_CHECK?"
  }
];

export const Sidebar: React.FC<SidebarProps> = ({ onSelectPrompt, isOpen }) => {
  return (
    <div className={`${isOpen ? 'translate-x-0' : '-translate-x-full'} transform fixed md:relative z-20 w-64 h-full bg-sap-dark text-white transition-transform duration-300 ease-in-out flex flex-col border-r border-gray-700`}>
      <div className="p-6 border-b border-gray-600">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sap-blue rounded-lg">
             <CodeIcon />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">ABAP Forge</h1>
            <p className="text-xs text-gray-400">AI Coding Assistant</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 px-2">Quick Snippets</h3>
        <div className="space-y-2">
          {PRESETS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => onSelectPrompt(preset.prompt)}
              className="w-full text-left p-3 rounded-lg hover:bg-gray-700 transition-all group"
            >
              <div className="font-medium text-sm text-gray-200 group-hover:text-sap-gold transition-colors">{preset.title}</div>
              <div className="text-xs text-gray-400 mt-1 truncate">{preset.description}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-gray-600">
        <div className="text-xs text-gray-500 text-center">
          Powered by Gemini 3 Pro
        </div>
      </div>
    </div>
  );
};
