import React from 'react';
import { Check, X, Compass } from 'lucide-react';

export default function SkillBadge({ name, status = 'default' }) {
  let classes = 'text-xs font-semibold px-3 py-1 rounded-full border ';
  let Icon = null;

  switch (status) {
    case 'matching':
    case 'highlight':
      classes += 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      Icon = Check;
      break;
    case 'missing':
      classes += 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      Icon = X;
      break;
    case 'related':
    case 'bridge':
      classes += 'bg-brand-500/10 text-brand-400 border-brand-500/20';
      Icon = Compass;
      break;
    default:
      classes += 'bg-dark-800/40 text-dark-300 border-dark-700/30';
  }

  return (
    <span className={`inline-flex items-center space-x-1 ${classes}`}>
      {Icon && <Icon className="w-3.5 h-3.5" />}
      <span>{name}</span>
    </span>
  );
}
