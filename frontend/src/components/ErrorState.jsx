import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({ 
  title = 'Connection Issue', 
  message = 'Unable to connect to the database. Please try again.', 
  onRetry 
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center glass-panel border-red-500/30 bg-red-950/5">
      <div className="p-4 bg-red-500/10 rounded-full text-red-400 mb-4 border border-red-500/20">
        <AlertCircle className="w-8 h-8 animate-glow" />
      </div>
      <h3 className="text-lg font-semibold text-red-200 mb-1">{title}</h3>
      <p className="text-dark-300 text-sm max-w-md mb-6">{message}</p>
      
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white font-medium text-sm rounded-xl shadow-lg shadow-red-950/20 transition-all active:scale-95 border border-red-500/20"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry Connection</span>
        </button>
      )}
    </div>
  );
}
