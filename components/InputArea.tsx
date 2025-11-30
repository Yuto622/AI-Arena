import React, { KeyboardEvent } from 'react';

interface InputAreaProps {
  prompt: string;
  setPrompt: (value: string) => void;
  onSubmit: () => void;
  isThinking: boolean;
}

const InputArea: React.FC<InputAreaProps> = ({ prompt, setPrompt, onSubmit, isThinking }) => {
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (prompt.trim()) {
        onSubmit();
      }
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto mb-8">
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative flex items-end gap-2 bg-gray-900 rounded-xl p-2 border border-gray-800 shadow-2xl">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question to compare AI models..."
            className="w-full bg-transparent text-gray-100 placeholder-gray-500 border-none outline-none resize-none p-3 min-h-[60px] max-h-[200px] scrollbar-hide focus:ring-0"
            rows={2}
            disabled={isThinking}
          />
          <button
            onClick={onSubmit}
            disabled={!prompt.trim() || isThinking}
            className={`mb-1 p-3 rounded-lg flex-shrink-0 transition-all duration-200 ${
              !prompt.trim() || isThinking
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/20'
            }`}
          >
            {isThinking ? (
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            )}
          </button>
        </div>
      </div>
      <div className="mt-2 text-center">
        <p className="text-xs text-gray-500">
          Press <span className="font-mono bg-gray-800 px-1 rounded">Enter</span> to send, <span className="font-mono bg-gray-800 px-1 rounded">Shift + Enter</span> for new line
        </p>
      </div>
    </div>
  );
};

export default InputArea;