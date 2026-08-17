import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({ 
  title = 'No results found', 
  message = 'We couldn\'t find any records matching your request.', 
  suggestion = 'Try exploring other candidates, adding skills, or checking back later.' 
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center glass-panel">
      <div className="p-4 bg-dark-800/40 rounded-full text-dark-500 mb-4 border border-dark-700/30">
        <Inbox className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-dark-200 mb-1">{title}</h3>
      <p className="text-dark-400 text-sm max-w-md mb-3">{message}</p>
      {suggestion && (
        <span className="text-xs text-brand-400 font-medium px-3 py-1 bg-brand-500/10 border border-brand-500/20 rounded-full">
          💡 {suggestion}
        </span>
      )}
    </div>
  );
}
