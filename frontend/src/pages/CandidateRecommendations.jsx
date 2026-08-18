import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Building2, MapPin, Briefcase, Award, CheckCircle2, 
  Sparkles, ArrowRight, Zap, AlertCircle, RefreshCw
} from 'lucide-react';
import SkillBadge from '../components/SkillBadge';
import MatchScore from '../components/MatchScore';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import MatchBreakdownModal from '../components/MatchBreakdownModal';

export default function CandidateRecommendations({ setActivePage, setSelectedJobId }) {
  const [recommendations, setRecommendations] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [selectedMatch, setSelectedMatch] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);

  const fetchRecommendations = async () => {
    setError(null);
    try {
      const [recs, apps] = await Promise.all([
        api.getMyRecommendations(),
        api.getMyApplications().catch(() => [])
      ]);

      setRecommendations(recs || []);
      const appliedSet = new Set((apps || []).map(a => a.jobId));
      setAppliedJobIds(appliedSet);
    } catch (err) {
      setError(err.message || 'Failed to fetch graph job recommendations.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleApply = async (jobId, jobTitle) => {
    try {
      await api.applyToJob(jobId);
      setAppliedJobIds(prev => new Set([...prev, jobId]));
      setActionMsg(`Application for "${jobTitle}" submitted successfully!`);
      if (selectedMatch && selectedMatch.jobId === jobId) {
        setSelectedMatch(null);
      }
      setTimeout(() => setActionMsg(null), 4000);
    } catch (err) {
      setActionMsg(err.message || 'Failed to submit application.');
      setTimeout(() => setActionMsg(null), 4000);
    }
  };

  const handleViewJobDetails = (jobId) => {
    setSelectedJobId(jobId);
    setActivePage('job-details');
  };

  if (loading) return <LoadingState message="Querying CognoDB Graph Recommendation Engine..." type="spinner" />;
  if (error) return <ErrorState message={error} onRetry={fetchRecommendations} />;

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      
      {/* Top Banner */}
      <div className="glass-panel p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-brand-500/20 bg-gradient-to-r from-dark-900/90 via-dark-900/60 to-brand-950/20">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h1 className="text-2xl font-black text-white">Recommended Job Openings</h1>
          </div>
          <p className="text-xs text-dark-400">
            Real-time graph matching based on your skills, experience, target role, and location compatibility.
          </p>
        </div>

        <button
          onClick={() => { setRefreshing(true); fetchRecommendations(); }}
          disabled={refreshing}
          className="px-4 py-2.5 bg-dark-900 hover:bg-dark-800 border border-dark-700 text-white rounded-xl text-xs font-bold transition-all flex items-center space-x-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Matches</span>
        </button>
      </div>

      {/* Action Notification */}
      {actionMsg && (
        <div className="flex items-center space-x-2 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
          <span className="font-semibold">{actionMsg}</span>
        </div>
      )}

      {/* Recommendations List */}
      {recommendations.length === 0 ? (
        <EmptyState 
          title="No Matching Jobs Found"
          message="Try adding more skills or updating your target role in your profile to discover opportunities."
          actionText="Edit Profile & Skills"
          onAction={() => setActivePage('candidate-profile')}
        />
      ) : (
        <div className="space-y-4">
          {recommendations.map((job) => {
            const isApplied = appliedJobIds.has(job.jobId);
            return (
              <div 
                key={job.jobId}
                className="glass-card p-6 border-dark-800/60 hover:border-brand-500/40 space-y-4"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  
                  {/* Job Meta */}
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 
                        onClick={() => handleViewJobDetails(job.jobId)}
                        className="text-lg font-bold text-white hover:text-brand-400 cursor-pointer transition-colors"
                      >
                        {job.title}
                      </h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        job.matchPercentage >= 80 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                        job.matchPercentage >= 60 ? 'bg-brand-500/10 text-brand-400 border-brand-500/30' :
                        'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}>
                        {job.recommendation || `${job.matchPercentage}% Match`}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-dark-400 font-medium">
                      <div className="flex items-center space-x-1">
                        <Building2 className="w-3.5 h-3.5 text-dark-500" />
                        <span className="text-dark-200 font-semibold">{job.company}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 text-dark-500" />
                        <span>{job.location} ({job.workMode || 'Hybrid'})</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Briefcase className="w-3.5 h-3.5 text-dark-500" />
                        <span>{job.experienceMin}–{job.experienceMax} yrs exp</span>
                      </div>
                    </div>
                  </div>

                  {/* Score & Actions */}
                  <div className="flex items-center space-x-4 w-full sm:w-auto justify-between sm:justify-end">
                    <MatchScore score={job.matchPercentage} />
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedMatch(job)}
                        className="px-3.5 py-2 bg-dark-850 hover:bg-dark-800 text-dark-200 hover:text-white border border-dark-700 rounded-xl text-xs font-semibold transition-all"
                      >
                        Why this match?
                      </button>
                      <button
                        onClick={() => handleApply(job.jobId, job.title)}
                        disabled={isApplied}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
                          isApplied
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                            : 'bg-brand-500 hover:bg-brand-600 text-white shadow-brand-500/20 active:scale-95'
                        }`}
                      >
                        {isApplied ? '✓ Applied' : 'Apply'}
                      </button>
                    </div>
                  </div>

                </div>

                {/* Skills Match Overview */}
                <div className="pt-3 border-t border-dark-800/40 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[10px] uppercase font-bold text-dark-500 mr-1">Required Skills:</span>
                  {(job.matchedRequiredSkills || []).map((skill, idx) => (
                    <span key={`m-${idx}`} className="px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[11px] font-semibold flex items-center space-x-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>{skill}</span>
                    </span>
                  ))}
                  {(job.missingRequiredSkills || []).map((skill, idx) => {
                    const hasBridge = (job.bridges || []).some(b => b.missingSkill === skill);
                    return (
                      <span key={`miss-${idx}`} className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold border flex items-center space-x-1 ${
                        hasBridge ? 'bg-amber-500/10 text-amber-300 border-amber-500/20' : 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                      }`}>
                        <span>{hasBridge ? '!' : '✗'}</span>
                        <span>{skill}</span>
                        {hasBridge && <span className="text-[9px] text-amber-400 font-bold ml-1">(Bridged)</span>}
                      </span>
                    );
                  })}
                </div>

                {/* Bridge highlight callout if any */}
                {job.bridges && job.bridges.length > 0 && (
                  <div className="p-2.5 bg-brand-500/5 border border-brand-500/15 rounded-xl flex items-center space-x-2 text-xs text-brand-300">
                    <Zap className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <span>
                      Graph insight: Your skill <strong className="text-emerald-400">{job.bridges[0].bridgeSkill}</strong> is related to missing requirement <strong className="text-amber-400">{job.bridges[0].missingSkill}</strong>.
                    </span>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* Match Breakdown Modal */}
      {selectedMatch && (
        <MatchBreakdownModal
          isOpen={Boolean(selectedMatch)}
          onClose={() => setSelectedMatch(null)}
          matchData={selectedMatch}
          onApply={() => handleApply(selectedMatch.jobId, selectedMatch.title)}
          applied={appliedJobIds.has(selectedMatch.jobId)}
        />
      )}

    </div>
  );
}
