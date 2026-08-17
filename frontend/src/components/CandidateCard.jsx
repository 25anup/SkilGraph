import React from 'react';
import { User, MapPin, Briefcase, Award, ArrowRight } from 'lucide-react';

export default function CandidateCard({ candidate, onClick }) {
  const { id, name, title, experienceYears, location, skillCount } = candidate;

  return (
    <div 
      onClick={() => onClick(id)}
      className="glass-card p-6 flex flex-col justify-between cursor-pointer group hover:scale-[1.01]"
    >
      <div className="space-y-4">
        {/* Profile Header */}
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-brand-500/10 border border-brand-500/20 text-brand-400 rounded-xl group-hover:bg-brand-500 group-hover:text-white group-hover:border-brand-500 transition-all duration-300">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white group-hover:text-brand-400 transition-colors">
              {name}
            </h3>
            <p className="text-sm text-dark-400 font-medium">
              {title}
            </p>
          </div>
        </div>

        {/* Details Row */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-dark-800/40 text-xs text-dark-400">
          <div className="flex items-center space-x-1.5">
            <Briefcase className="w-3.5 h-3.5 text-dark-500" />
            <span>{experienceYears} Year{experienceYears !== 1 ? 's' : ''} Exp</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <MapPin className="w-3.5 h-3.5 text-dark-500" />
            <span className="truncate">{location}</span>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-dark-800/40">
        <span className="flex items-center space-x-1 text-xs font-semibold text-brand-400 bg-brand-500/10 px-2.5 py-1 rounded-full border border-brand-500/20">
          <Award className="w-3.5 h-3.5" />
          <span>{skillCount} Skills</span>
        </span>
        
        <span className="flex items-center space-x-1 text-xs text-brand-500 group-hover:text-brand-400 font-semibold transition-colors">
          <span>View Profile</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </span>
      </div>
    </div>
  );
}
