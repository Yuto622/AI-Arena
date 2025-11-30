import React, { useState, useEffect } from 'react';
import { ModelProvider, ModelResponse, RequestStatus } from '../types';

interface ResponseCardProps {
  response: ModelResponse;
  icon: React.ReactNode;
  colorClass: string;
  isMobile?: boolean;
}

const ResponseCard: React.FC<ResponseCardProps> = ({ response, icon, colorClass, isMobile = false }) => {
  const isError = response.status === RequestStatus.ERROR;
  const isLoading = response.status === RequestStatus.LOADING;
  const isIdle = response.status === RequestStatus.IDLE;
  const isSimulated = response.isSimulated;
  
  const [isOpen, setIsOpen] = useState(false);

  // Auto-open if not mobile, or if mobile but not idle/loading to show results? 
  // User requested "tap to open", so default closed on mobile.
  // On desktop, we want it always open (conceptually), or just not using the accordion logic.

  useEffect(() => {
    if (!isMobile) {
      setIsOpen(true);
    } else {
        // On mobile, maybe close it when a new request starts?
        // Or keep it closed.
        if (isLoading) setIsOpen(false);
    }
  }, [isMobile, isLoading]);

  const toggleOpen = () => {
    if (isMobile) {
      setIsOpen(!isOpen);
    }
  };

  const MobileLayout = () => (
    <div className={`bg-gray-900 border border-gray-800 rounded-xl overflow-hidden transition-all duration-300 ${isOpen ? 'ring-1 ring-gray-700' : ''}`}>
      {/* Header / Trigger */}
      <div 
        onClick={toggleOpen}
        className="flex items-center justify-between p-3 cursor-pointer active:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${colorClass} bg-opacity-20`}>
            {icon}
          </div>
          <div className="flex flex-col">
            <h3 className="font-semibold text-gray-200 text-sm md:text-base">{response.provider}</h3>
            {isSimulated && (
              <span className="text-[10px] font-bold text-yellow-500 tracking-wider uppercase">Simulated</span>
            )}
            {!isSimulated && isLoading && (
                 <span className="text-[10px] font-bold text-blue-400 tracking-wider uppercase animate-pulse">Thinking...</span>
            )}
            {!isSimulated && isError && (
                 <span className="text-[10px] font-bold text-red-500 tracking-wider uppercase">Failed</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
           {response.executionTime && !isLoading && (
              <span className="text-xs text-gray-500 font-mono">
                {(response.executionTime / 1000).toFixed(2)}s
              </span>
           )}
           {/* Chevron */}
           <div className={`text-gray-600 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6"/>
             </svg>
           </div>
        </div>
      </div>

      {/* Accordion Content */}
      {isOpen && (
        <div className="border-t border-gray-800 bg-gray-900/50 p-4 animate-in slide-in-from-top-2 duration-200">
           {renderContent()}
        </div>
      )}
    </div>
  );

  const DesktopLayout = () => (
    <div className={`flex flex-col h-full bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-lg transition-all duration-300 hover:border-gray-700`}>
      {/* Header */}
      <div className={`px-4 py-3 border-b border-gray-800 flex items-center justify-between bg-gray-900/50 backdrop-blur-sm`}>
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${colorClass} bg-opacity-20`}>
            {icon}
          </div>
          <div className="flex flex-col">
            <h3 className="font-semibold text-gray-200 tracking-wide leading-tight">{response.provider}</h3>
            {isSimulated && !isLoading && !isError && (
              <span className="text-[10px] uppercase font-bold text-yellow-500/80 tracking-wider">Simulated</span>
            )}
          </div>
        </div>
        {response.executionTime && !isLoading && (
          <span className="text-xs text-gray-500 font-mono">
            {(response.executionTime / 1000).toFixed(2)}s
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-5 overflow-y-auto min-h-[300px] max-h-[600px] bg-gray-900/30">
        {renderContent()}
      </div>
    </div>
  );

  const renderContent = () => {
      if (isLoading) {
        return (
            <div className={`flex flex-col items-center justify-center ${isMobile ? 'py-8' : 'h-full'} space-y-4 animate-pulse`}>
                <div className={`w-8 h-8 border-2 border-t-transparent rounded-full animate-spin ${colorClass.replace('bg-', 'border-')}`}></div>
                <p className="text-sm text-gray-500">Generating response...</p>
            </div>
        );
      }

      if (isError) {
          return (
            <div className={`flex flex-col items-center justify-center ${isMobile ? 'py-8' : 'h-full'} text-center p-4`}>
                <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-red-500 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <p className="text-red-400 font-medium">Request Failed</p>
                <p className="text-xs text-gray-500 mt-1 max-w-[80%] break-words">{response.errorMessage}</p>
            </div>
          );
      }

      if (isIdle) {
          return (
            <div className={`flex items-center justify-center ${isMobile ? 'py-8' : 'h-full'} text-gray-600`}>
                <p className="text-sm italic">Waiting for input...</p>
            </div>
          );
      }

      return (
        <div className="prose prose-invert prose-sm max-w-none">
            <div className="whitespace-pre-wrap text-gray-300 leading-relaxed font-light">
                {response.content}
            </div>
            {isSimulated && (
                <div className="mt-6 pt-4 border-t border-gray-800">
                    <p className="text-xs text-gray-500 italic flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                        Generated by Gemini (simulating {response.provider})
                    </p>
                </div>
            )}
        </div>
      );
  };

  return isMobile ? <MobileLayout /> : <DesktopLayout />;
};

export default ResponseCard;