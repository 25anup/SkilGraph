import React from 'react';
import { X, CheckCircle2, XCircle, AlertCircle, Zap, Briefcase, MapPin, Compass, ShieldCheck } from 'lucide-react';
import MatchScore from './MatchScore';

export default function MatchBreakdownModal({ isOpen, onClose, matchData, onApply, applied }) {
  if (!isOpen || !matchData) return null;

  const {
    candidateName,
    jobTitle,
    companyName,
    matchPercentage,
    recommendation,
    matchedRequiredSkills = [],
    missingRequiredSkills = [],
    matchedPreferredSkills = [],
    missingPreferredSkills = [],
    bridges = [],
    experienceMatch,
    roleMatch,
    locationMatch,
    scoringBreakdown
  } = matchData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-dark-900 border border-dark-800/80 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto my-auto">
        
        {/* Close */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 text-dark-400 hover:text-white p-1 rounded-lg hover:bg-dark-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="border-b border-dark-800/60 pb-4 pr-8">
          <span className="text-[10px] uppercase font-bold text-brand-400 tracking-wider">CognoDB Graph Matching Engine</span>
          <h2 className="text-xl font-bold text-white mt-0.5">
            {candidateName ? `${candidateName} ↔ ${jobTitle}` : jobTitle}
          </h2>
          <p className="text-xs text-dark-400 font-medium">
            Company: <strong className="text-white">{companyName || 'Hiring Partner'}</strong>
          </p>
        </div>

        {/* Score & Recommendation Banner */}
        <div className="glass-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-dark-950/60">
          <div className="flex items-center space-x-4">
            <MatchScore score={matchPercentage} size="lg" />
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-white">Calculated Alignment</span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${
                  matchPercentage >= 80 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                  matchPercentage >= 60 ? 'bg-brand-500/10 text-brand-400 border-brand-500/30' :
                  'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}>
                  {recommendation || 'Moderate Match'}
                </span>
              </div>
              <p className="text-xs text-dark-400 mt-0.5">
                Dynamic 5-factor weighted graph score
              </p>
            </div>
          </div>

          {onApply && (
            <button
              onClick={onApply}
              disabled={applied}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-md ${
                applied
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                  : 'bg-brand-500 hover:bg-brand-600 text-white shadow-brand-500/20 active:scale-95'
              }`}
            >
              {applied ? '✓ Applied' : 'Apply for this Job'}
            </button>
          )}
        </div>

        {/* 5-Factor Weighted Score Summary */}
        {scoringBreakdown && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-dark-400 uppercase tracking-wider block">
              Multi-Factor Score Distribution
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
              <div className="p-2.5 bg-dark-950/70 border border-dark-800 rounded-xl">
                <span className="text-[10px] text-dark-400 block font-semibold">Req. Skills (50%)</span>
                <span className="text-sm font-bold text-white">{scoringBreakdown.requiredSkillsScore} pts</span>
              </div>
              <div className="p-2.5 bg-dark-950/70 border border-dark-800 rounded-xl">
                <span className="text-[10px] text-dark-400 block font-semibold">Pref. Skills (15%)</span>
                <span className="text-sm font-bold text-white">{scoringBreakdown.preferredSkillsScore} pts</span>
              </div>
              <div className="p-2.5 bg-dark-950/70 border border-dark-800 rounded-xl">
                <span className="text-[10px] text-dark-400 block font-semibold">Experience (15%)</span>
                <span className="text-sm font-bold text-white">{scoringBreakdown.experienceScore} pts</span>
              </div>
              <div className="p-2.5 bg-dark-950/70 border border-dark-800 rounded-xl">
                <span className="text-[10px] text-dark-400 block font-semibold">Role Fit (10%)</span>
                <span className="text-sm font-bold text-white">{scoringBreakdown.roleScore} pts</span>
              </div>
              <div className="p-2.5 bg-dark-950/70 border border-dark-800 rounded-xl col-span-2 sm:col-span-1">
                <span className="text-[10px] text-dark-400 block font-semibold">Location (10%)</span>
                <span className="text-sm font-bold text-white">{scoringBreakdown.locationScore} pts</span>
              </div>
            </div>
          </div>
        )}

        {/* Required Skills Matrix */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-dark-300">
              Required Skills Analysis ({matchedRequiredSkills.length}/{matchedRequiredSkills.length + missingRequiredSkills.length} Matched)
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {matchedRequiredSkills.map((skill, idx) => (
              <div key={`m-req-${idx}`} className="flex items-center space-x-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="font-semibold">{skill}</span>
                <span className="text-[10px] font-bold text-emerald-400 ml-auto uppercase">Matched</span>
              </div>
            ))}

            {missingRequiredSkills.map((skill, idx) => {
              const hasBridge = bridges.some(b => b.missingSkill === skill);
              return (
                <div key={`mis-req-${idx}`} className={`flex items-center space-x-2 p-2 rounded-lg border text-xs ${
                  hasBridge ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
                }`}>
                  {hasBridge ? (
                    <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  )}
                  <span className="font-semibold">{skill}</span>
                  <span className="text-[10px] font-bold ml-auto uppercase">
                    {hasBridge ? 'Bridged' : 'Missing'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Preferred Skills Matrix */}
        {(matchedPreferredSkills.length > 0 || missingPreferredSkills.length > 0) && (
          <div className="space-y-3 pt-2 border-t border-dark-800/60">
            <h4 className="text-xs font-bold uppercase tracking-wider text-dark-300">
              Preferred / Bonus Skills
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {matchedPreferredSkills.map((skill, idx) => (
                <div key={`m-pref-${idx}`} className="flex items-center space-x-2 p-2 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-300">
                  <CheckCircle2 className="w-4 h-4 text-brand-400 flex-shrink-0" />
                  <span className="font-semibold">{skill}</span>
                  <span className="text-[10px] font-bold text-brand-400 ml-auto uppercase">+Bonus</span>
                </div>
              ))}
              {missingPreferredSkills.map((skill, idx) => (
                <div key={`mis-pref-${idx}`} className="flex items-center space-x-2 p-2 rounded-lg bg-dark-950 border border-dark-800 text-dark-400">
                  <span className="w-4 h-4 rounded-full border border-dark-700 flex items-center justify-center text-[9px]">-</span>
                  <span>{skill}</span>
                  <span className="text-[10px] text-dark-500 ml-auto">Optional</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Multi-Hop Graph Bridge Insights */}
        {bridges.length > 0 && (
          <div className="p-4 bg-brand-500/5 border border-brand-500/20 rounded-xl space-y-3">
            <div className="flex items-center space-x-2 text-brand-400 text-xs font-bold">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Multi-Hop Graph Pathway Bridge</span>
            </div>
            <div className="space-y-2 text-xs">
              {bridges.map((b, idx) => (
                <div key={idx} className="flex items-center space-x-2 text-dark-300">
                  <span className="font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    {b.bridgeSkill}
                  </span>
                  <span className="text-dark-500 font-bold">→ related to →</span>
                  <span className="font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    {b.missingSkill}
                  </span>
                  <span className="text-[10px] text-dark-400 ml-auto">Partial match credit awarded</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Experience, Role & Location Match Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-dark-800/60 text-xs">
          {experienceMatch && (
            <div className="p-3 bg-dark-950/70 border border-dark-800 rounded-xl space-y-1">
              <div className="flex items-center space-x-1.5 text-dark-400 font-semibold">
                <Briefcase className="w-3.5 h-3.5 text-brand-400" />
                <span>Experience</span>
              </div>
              <p className="font-bold text-white">{experienceMatch.label}</p>
              <span className={`text-[10px] font-bold ${experienceMatch.matched ? 'text-emerald-400' : 'text-amber-400'}`}>
                {experienceMatch.score}/15 pts
              </span>
            </div>
          )}

          {roleMatch && (
            <div className="p-3 bg-dark-950/70 border border-dark-800 rounded-xl space-y-1">
              <div className="flex items-center space-x-1.5 text-dark-400 font-semibold">
                <Compass className="w-3.5 h-3.5 text-indigo-400" />
                <span>Role Alignment</span>
              </div>
              <p className="font-bold text-white">{roleMatch.label}</p>
              <span className={`text-[10px] font-bold ${roleMatch.matched ? 'text-emerald-400' : 'text-dark-400'}`}>
                {roleMatch.score}/10 pts
              </span>
            </div>
          )}

          {locationMatch && (
            <div className="p-3 bg-dark-950/70 border border-dark-800 rounded-xl space-y-1">
              <div className="flex items-center space-x-1.5 text-dark-400 font-semibold">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>Location</span>
              </div>
              <p className="font-bold text-white">{locationMatch.label}</p>
              <span className={`text-[10px] font-bold ${locationMatch.matched ? 'text-emerald-400' : 'text-amber-400'}`}>
                {locationMatch.score}/10 pts
              </span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
