import React from 'react';

export default function LoadingState({ message = 'Loading details...', type = 'card' }) {
  if (type === 'spinner') {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-dark-400 font-medium text-sm animate-pulse">{message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 w-full animate-pulse p-4">
      <div className="h-6 bg-dark-800 rounded-lg w-1/3"></div>
      <div className="space-y-3">
        <div className="h-24 bg-dark-900/60 border border-dark-800/80 rounded-xl"></div>
        <div className="h-24 bg-dark-900/60 border border-dark-800/80 rounded-xl"></div>
        <div className="h-24 bg-dark-900/60 border border-dark-800/80 rounded-xl"></div>
      </div>
    </div>
  );
}
