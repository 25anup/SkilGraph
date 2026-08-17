import React from 'react';

export default function MatchScore({ score = 0, size = 'md' }) {
  const percentage = Math.min(100, Math.max(0, score));

  // Determine color coding based on threshold
  let strokeColor = 'stroke-rose-500';
  let textColor = 'text-rose-400';
  let bgColor = 'bg-rose-500/10';
  let barColor = 'bg-rose-500';

  if (percentage >= 75) {
    strokeColor = 'stroke-emerald-500';
    textColor = 'text-emerald-400';
    bgColor = 'bg-emerald-500/10';
    barColor = 'bg-emerald-500';
  } else if (percentage >= 50) {
    strokeColor = 'stroke-amber-500';
    textColor = 'text-amber-400';
    bgColor = 'bg-amber-500/10';
    barColor = 'bg-amber-500';
  }

  if (size === 'sm') {
    return (
      <span className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-lg ${bgColor} ${textColor} border border-current/10`}>
        {percentage}% Match
      </span>
    );
  }

  // Circular gauge for medium/large displays
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex items-center space-x-3 bg-dark-900/40 border border-dark-850 px-4 py-3 rounded-xl">
      {/* Circle Ring Progress SVG */}
      <div className="relative flex items-center justify-center w-14 h-14">
        <svg className="w-full h-full transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="28"
            cy="28"
            r={radius}
            className="stroke-dark-800"
            strokeWidth="3.5"
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx="28"
            cy="28"
            r={radius}
            className={`${strokeColor} transition-all duration-500 ease-out`}
            strokeWidth="3.5"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-sm font-extrabold text-white">
          {percentage}%
        </span>
      </div>
      <div>
        <p className="text-xs text-dark-400 font-bold uppercase tracking-wider">Fit Score</p>
        <p className="text-xs text-dark-500 font-medium">Based on required skills</p>
      </div>
    </div>
  );
}
