import React, { useState, useEffect } from 'react';
import { ModelProvider, RequestStatus, ComparisonState, ServiceResponse } from './types';
import { getGeminiResponse } from './services/geminiService';
import { getOpenAIResponse } from './services/openaiService';
import { getGrokResponse } from './services/grokService';
import { getClaudeResponse } from './services/claudeService';
import { getLlamaResponse } from './services/llamaService';
import { getMistralResponse } from './services/mistralService';
import { getDeepSeekResponse } from './services/deepseekService';
import { getCopilotResponse } from './services/copilotService';
import InputArea from './components/InputArea';
import ResponseCard from './components/ResponseCard';

// Icons
const GeminiIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400">
    <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
    <path d="M8.5 8.5a2.12 2.12 0 1 1 3 3 2.12 2.12 0 0 1-3-3" />
    <path d="M4 15.5a4 4 0 0 1 5-5" />
  </svg>
);

const OpenAIIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-400">
    <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const GrokIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
    <path d="M4 4l16 16" />
    <path d="M4 20l16-16" />
  </svg>
);

const ClaudeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-300">
    <circle cx="12" cy="12" r="10" />
    <path d="M8 12h8" />
    <path d="M12 8v8" />
  </svg>
);

const LlamaIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
    <path d="M12 2l4 8l-4 8l-4-8z" />
    <circle cx="12" cy="18" r="2" />
  </svg>
);

const MistralIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-400">
     <path d="M3 12h18M3 6h18M3 18h18" />
  </svg>
);

const DeepSeekIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <path d="M12 3v18" />
  </svg>
);

const CopilotIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-pink-400">
    <circle cx="12" cy="12" r="10" />
    <path d="M8 12a4 4 0 0 1 8 0" />
    <path d="M12 8a4 4 0 0 1 0 8" />
  </svg>
);


const INITIAL_STATE: ComparisonState = {
  [ModelProvider.GEMINI]: { provider: ModelProvider.GEMINI, content: '', status: RequestStatus.IDLE },
  [ModelProvider.OPENAI]: { provider: ModelProvider.OPENAI, content: '', status: RequestStatus.IDLE },
  [ModelProvider.GROK]: { provider: ModelProvider.GROK, content: '', status: RequestStatus.IDLE },
  [ModelProvider.CLAUDE]: { provider: ModelProvider.CLAUDE, content: '', status: RequestStatus.IDLE },
  [ModelProvider.LLAMA]: { provider: ModelProvider.LLAMA, content: '', status: RequestStatus.IDLE },
  [ModelProvider.MISTRAL]: { provider: ModelProvider.MISTRAL, content: '', status: RequestStatus.IDLE },
  [ModelProvider.DEEPSEEK]: { provider: ModelProvider.DEEPSEEK, content: '', status: RequestStatus.IDLE },
  [ModelProvider.COPILOT]: { provider: ModelProvider.COPILOT, content: '', status: RequestStatus.IDLE },
};

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [results, setResults] = useState<ComparisonState>(INITIAL_STATE);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSearch = async () => {
    if (!prompt.trim()) return;

    setIsThinking(true);
    
    const providers = Object.values(ModelProvider);
    
    // Reset all to loading
    setResults(prev => {
      const next = { ...prev };
      providers.forEach(p => {
        next[p] = { ...prev[p], status: RequestStatus.LOADING, content: '', errorMessage: undefined, isSimulated: false };
      });
      return next;
    });

    const fetchModel = async (
      provider: ModelProvider, 
      apiCall: (p: string) => Promise<ServiceResponse>
    ) => {
      const startTime = performance.now();
      try {
        const result = await apiCall(prompt);
        const endTime = performance.now();
        setResults(prev => ({
          ...prev,
          [provider]: {
            provider,
            content: result.content,
            isSimulated: result.isSimulated,
            status: RequestStatus.SUCCESS,
            executionTime: endTime - startTime
          }
        }));
      } catch (error: any) {
        setResults(prev => ({
          ...prev,
          [provider]: {
            provider,
            content: '',
            status: RequestStatus.ERROR,
            errorMessage: error.message || 'Unknown error occurred'
          }
        }));
      }
    };

    // Helper to map provider to service
    const getService = (p: ModelProvider) => {
      switch(p) {
        case ModelProvider.GEMINI: return getGeminiResponse;
        case ModelProvider.OPENAI: return getOpenAIResponse;
        case ModelProvider.GROK: return getGrokResponse;
        case ModelProvider.CLAUDE: return getClaudeResponse;
        case ModelProvider.LLAMA: return getLlamaResponse;
        case ModelProvider.MISTRAL: return getMistralResponse;
        case ModelProvider.DEEPSEEK: return getDeepSeekResponse;
        case ModelProvider.COPILOT: return getCopilotResponse;
        default: return getGeminiResponse;
      }
    };

    // Execute in parallel
    await Promise.allSettled(
      providers.map(p => fetchModel(p, getService(p)))
    );

    setIsThinking(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans selection:bg-indigo-500/30">
      
      {/* Navbar */}
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-blue-600 to-purple-600 p-2 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                  <rect width="7" height="7" x="3" y="3" rx="1" />
                  <rect width="7" height="7" x="14" y="3" rx="1" />
                  <rect width="7" height="7" x="14" y="14" rx="1" />
                  <rect width="7" height="7" x="3" y="14" rx="1" />
                </svg>
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                AI Arena
              </h1>
            </div>
            
            <div className="hidden md:flex items-center gap-4 text-xs text-gray-500 font-mono">
              <span>8 Models</span>
              <span>•</span>
              <span>Concurrent Execution</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-[1920px] mx-auto px-4 py-6 flex flex-col h-[calc(100vh-64px)]">
        
        {/* Input Section */}
        <div className="flex-none mb-6">
          <InputArea 
            prompt={prompt} 
            setPrompt={setPrompt} 
            onSubmit={handleSearch} 
            isThinking={isThinking} 
          />
        </div>

        {/* Results Grid - Responsive Layout */}
        <div className={`flex-1 min-h-0 pb-6`}>
          <div className={`
            ${isMobile 
              ? 'flex flex-col gap-3 h-auto overflow-y-auto px-1 scrollbar-hide pb-20' 
              : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 h-full overflow-y-auto pr-2 pb-2'
            }
          `}>
            {/* 1. Gemini */}
            <ResponseCard 
              response={results[ModelProvider.GEMINI]} 
              icon={<GeminiIcon />}
              colorClass="bg-blue-500"
              isMobile={isMobile}
            />
            {/* 2. ChatGPT */}
            <ResponseCard 
              response={results[ModelProvider.OPENAI]} 
              icon={<OpenAIIcon />}
              colorClass="bg-green-500"
              isMobile={isMobile}
            />
            {/* 3. Grok */}
            <ResponseCard 
              response={results[ModelProvider.GROK]} 
              icon={<GrokIcon />}
              colorClass="bg-gray-100"
              isMobile={isMobile}
            />
            {/* 4. Copilot */}
            <ResponseCard 
              response={results[ModelProvider.COPILOT]} 
              icon={<CopilotIcon />}
              colorClass="bg-pink-600"
              isMobile={isMobile}
            />
            {/* 5. DeepSeek */}
            <ResponseCard 
              response={results[ModelProvider.DEEPSEEK]} 
              icon={<DeepSeekIcon />}
              colorClass="bg-purple-600"
              isMobile={isMobile}
            />
            {/* 6. Claude */}
            <ResponseCard 
              response={results[ModelProvider.CLAUDE]} 
              icon={<ClaudeIcon />}
              colorClass="bg-orange-700"
              isMobile={isMobile}
            />
            {/* 7. Llama */}
            <ResponseCard 
              response={results[ModelProvider.LLAMA]} 
              icon={<LlamaIcon />}
              colorClass="bg-blue-600"
              isMobile={isMobile}
            />
            {/* 8. Mistral */}
            <ResponseCard 
              response={results[ModelProvider.MISTRAL]} 
              icon={<MistralIcon />}
              colorClass="bg-yellow-600"
              isMobile={isMobile}
            />
          </div>
        </div>
      </main>
    </div>
  );
}