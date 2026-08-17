import React from 'react';
import { Briefcase, MapPin, Building2, CheckCircle2, ArrowRight } from 'lucide-react';
import MatchScore from './MatchScore';
import SkillBadge from './SkillBadge';

export default function JobCard({ job, onClick, candidateContext = false }) {
  const { 
    id, 
    title, 
    companyName, 
    location, 
    experienceMin, 
    experienceMax, 
    requiredSkills,
    matchPercentage, 
    matchingSkills = [] 
  } = job;

  // Compute skills list depending on context
  const displayedSkills = candidateContext ? matchingSkills : requiredSkills;

  return (
    <div className="glass-card p-6 flex flex-col justify-between group">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white group-hover:text-brand-400 transition-colors">
              {title}
            </h3>
            <div className="flex items-center space-x-2 text-sm text-dark-400 font-medium">
              <Building2 className="w-4 h-4 text-dark-500" />
              <span>{companyName}</span>
            </div>
          </div>
          
          {/* Match Score (Optional context indicator) */}
          {candidateContext && matchPercentage !== undefined && (
            <MatchScore score={matchPercentage} size="sm" />
          )}
        </div>

        {/* Location & Exp Row */}
        <div className="flex flex-wrap gap-4 text-xs text-dark-400 pb-3 border-b border-dark-800/40">
          <div className="flex items-center space-x-1.5">
            <MapPin className="w-3.5 h-3.5 text-dark-500" />
            <span>{location}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Briefcase className="w-3.5 h-3.5 text-dark-500" />
            <span>
              {experienceMin}–{experienceMax} Yrs Exp Required
            </span>
          </div>
        </div>

        {/* Skills Snippet */}
        {displayedSkills && displayedSkills.length > 0 && (
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-dark-500 block">
              {candidateContext ? 'Your Matching Skills' : 'Required Skills'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {displayedSkills.slice(0, 4).map((skill, idx) => (
                <SkillBadge 
                  key={idx} 
                  name={skill} 
                  highlight={candidateContext} 
                />
              ))}
              {displayedSkills.length > 4 && (
                <span className="text-[10px] text-dark-400 font-medium px-2 py-0.5 bg-dark-800/40 rounded-full border border-dark-700/20">
                  +{displayedSkills.length - 4} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <button 
        onClick={() => onClick(id)}
        className="mt-6 flex items-center justify-center space-x-2 w-full py-2.5 bg-dark-800/60 hover:bg-brand-600 hover:text-white border border-dark-700/60 hover:border-brand-500 text-dark-200 text-xs font-semibold rounded-xl transition-all duration-300 active:scale-95 shadow-md hover:shadow-brand-500/10"
      >
        <span>View Details & Skill Gap</span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
      </button>
    </div>
  );
}
