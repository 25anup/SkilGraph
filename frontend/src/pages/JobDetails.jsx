import React, { useState, useEffect } from 'react';
import { api, getStoredUser } from '../services/api';
import { 
  Building2, MapPin, Briefcase, Award, CheckCircle2, 
  HelpCircle, ChevronRight, User, GitCommit, ArrowLeft,
  Compass, Zap, Sparkles
} from 'lucide-react';
import SkillBadge from '../components/SkillBadge';
import MatchScore from '../components/MatchScore';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

export default function JobDetails({ 
  jobId, 
  candidateId, 
  setActivePage, 
  setSelectedCandidateId 
}) {
  const currentUser = getStoredUser();
  const [job, setJob] = useState(null);
  const [company, setCompany] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  
  // If no candidate context exists, let user select one or default to logged in candidate
  const [candidatesList, setCandidatesList] = useState([]);
  const [selectedContextId, setSelectedContextId] = useState(candidateId || currentUser?.candidateId || '');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applied, setApplied] = useState(false);
  const [applyMsg, setApplyMsg] = useState(null);

  const fetchJobDetails = async () => {
    if (!jobId) return;
    setLoading(true);
    setError(null);
    try {
      const jobData = await api.getJobById(jobId);
      setJob(jobData);

      // Fetch posting company details
      if (jobData && jobData.companyId) {
        const companyData = await api.getCompanies().then(list => 
          list.find(c => c.id === jobData.companyId)
        );
        setCompany(companyData);
      }

      // Check if current user already applied
      if (currentUser?.role === 'candidate') {
        const myApps = await api.getMyApplications().catch(() => []);
        if (myApps.some(a => a.jobId === jobId)) {
          setApplied(true);
        }
      }

      // If we have a candidate context, compute skill gap
      const effectiveCandidateId = selectedContextId || candidateId || currentUser?.candidateId;
      if (effectiveCandidateId) {
        const gapData = await api.getSkillGap(effectiveCandidateId, jobId);
        setAnalysis(gapData);
      } else {
        // Fetch candidates for select dropdown context
        const list = await api.getCandidates();
        setCandidatesList(list);
        setAnalysis(null);
      }
    } catch (err) {
      setError('Unable to fetch job details from database. Connection offline.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
  }, [jobId, selectedContextId]);

  const handleContextChange = (e) => {
    const cid = e.target.value;
    setSelectedContextId(cid);
    setSelectedCandidateId(cid);
  };

  const handleApply = async () => {
    try {
      await api.applyToJob(jobId);
      setApplied(true);
      setApplyMsg('Application submitted successfully!');
      setTimeout(() => setApplyMsg(null), 4000);
    } catch (err) {
      setApplyMsg(err.message || 'Failed to apply.');
      setTimeout(() => setApplyMsg(null), 4000);
    }
  };

  const handleBackClick = () => {
    if (candidateId) {
      setActivePage('candidate-details');
    } else if (currentUser?.role === 'candidate') {
      setActivePage('recommended-jobs');
    } else if (currentUser?.role === 'hr') {
      setActivePage('hr-dashboard');
    } else {
      setActivePage('jobs');
    }
  };

  if (loading) return <LoadingState message="Fetching role requirements..." type="spinner" />;
  if (error || !job) return <ErrorState message={error || 'Job not found'} onRetry={fetchJobDetails} />;

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      {/* Back navigation */}
      <div className="flex items-center justify-between">
        <button 
          onClick={handleBackClick}
          className="flex items-center space-x-1 text-sm font-semibold text-dark-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{candidateId ? 'Back to Candidate Profile' : (currentUser?.role === 'candidate' ? 'Back to Recommended Jobs' : 'Back to Jobs Board')}</span>
        </button>

        {currentUser?.role === 'candidate' && (
          <button
            onClick={handleApply}
            disabled={applied}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
              applied
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                : 'bg-brand-500 hover:bg-brand-600 text-white shadow-brand-500/25 active:scale-95'
            }`}
          >
            {applied ? '✓ Applied' : 'Apply for this Job'}
          </button>
        )}
      </div>

      {applyMsg && (
        <div className="flex items-center space-x-2 p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
          <span>{applyMsg}</span>
        </div>
      )}

      {/* Grid: Left Column Details & Company, Right Column Skill Gap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Job info & company) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Job Details */}
          <div className="glass-panel p-8 space-y-6">
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-black text-white">{job.title}</h1>
                <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2 text-sm text-dark-400 font-medium">
                  <div className="flex items-center space-x-1.5">
                    <Building2 className="w-4.5 h-4.5 text-dark-500" />
                    <span className="text-white font-bold">{job.companyName}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <MapPin className="w-4.5 h-4.5 text-dark-500" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Briefcase className="w-4.5 h-4.5 text-dark-500" />
                    <span>{job.employmentType}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-6 border-t border-dark-800/40">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Role Description</h3>
              <p className="text-sm text-dark-300 leading-relaxed">{job.description}</p>
            </div>

            <div className="space-y-3 pt-6 border-t border-dark-800/40">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Experience Range</h3>
              <p className="text-sm text-dark-300 font-semibold">
                Required Experience: {job.experienceMin} to {job.experienceMax} years.
              </p>
            </div>

            <div className="space-y-3 pt-6 border-t border-dark-800/40">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Required Skills Profile</h3>
              <div className="flex flex-wrap gap-2 pt-1">
                {(job.requiredSkills || []).map((skill, idx) => (
                  <SkillBadge key={idx} name={skill} status="default" />
                ))}
              </div>
            </div>

            {job.preferredSkills && job.preferredSkills.length > 0 && (
              <div className="space-y-3 pt-6 border-t border-dark-800/40">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Preferred / Bonus Skills</h3>
                <div className="flex flex-wrap gap-2 pt-1">
                  {job.preferredSkills.map((skill, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-300 border border-brand-500/20 text-xs font-semibold">
                      + {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Company Profile Card */}
          {company && (
            <div className="glass-panel p-6 space-y-4">
              <div className="flex items-center space-x-2.5 border-b border-dark-800/40 pb-3">
                <Building2 className="w-5 h-5 text-brand-400" />
                <h3 className="text-base font-bold text-white">About {company.name}</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-dark-300">
                <div>
                  <span className="text-[10px] uppercase font-bold text-dark-500 block">Industry</span>
                  <span className="font-semibold">{company.industry}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-dark-500 block">Headquarters</span>
                  <span>{company.location}</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Right Column (Skill Gap Analysis Module) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Candidate Context */}
          <div className="glass-panel p-6 space-y-6">
            <div className="flex items-center space-x-2 text-brand-400">
              <User className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Career Alignment Fit</h3>
            </div>

            {!selectedContextId && !currentUser?.candidateId ? (
              <div className="space-y-4 pt-1">
                <p className="text-xs text-dark-400">
                  Select a candidate to calculate real-time graph alignment analytics.
                </p>
                <select
                  value={selectedContextId}
                  onChange={handleContextChange}
                  className="w-full bg-dark-950 border border-dark-700/80 hover:border-brand-500/80 text-white text-xs font-semibold rounded-xl px-3 py-2.5 outline-none cursor-pointer"
                >
                  <option value="" disabled>-- Select Candidate --</option>
                  {candidatesList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              analysis && (
                <div className="space-y-6 pt-1">
                  {/* Profile Context */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">{analysis.candidateName}</h4>
                      <p className="text-[10px] text-dark-400 font-bold uppercase tracking-wider mt-0.5">Active Profile Context</p>
                    </div>
                    {!currentUser && (
                      <button
                        onClick={() => {
                          setSelectedContextId('');
                          setSelectedCandidateId(null);
                          setAnalysis(null);
                        }}
                        className="text-[10px] text-dark-500 hover:text-brand-400 font-semibold underline"
                      >
                        Clear context
                      </button>
                    )}
                  </div>

                  {/* Match Score */}
                  <MatchScore score={analysis.matchPercentage} />

                  {/* Gaps Checklist */}
                  <div className="space-y-3 pt-4 border-t border-dark-800/40">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-dark-500 block">Skills Matrix Breakdown</span>
                    
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {(analysis.matchingSkills || analysis.matchedRequiredSkills || []).map((s, idx) => (
                        <div key={`match-${idx}`} className="flex items-center space-x-2 text-xs">
                          <span className="text-emerald-400 font-bold bg-emerald-500/10 p-0.5 rounded border border-emerald-500/20">✓</span>
                          <span className="text-dark-200 font-medium">{s}</span>
                          <span className="text-[10px] text-emerald-500/80 font-medium ml-auto">Direct Match</span>
                        </div>
                      ))}

                      {(analysis.missingSkills || analysis.missingRequiredSkills || []).map((s, idx) => {
                        const hasBridge = (analysis.bridges || []).some(b => b.missingSkill === s);
                        return (
                          <div key={`miss-${idx}`} className="flex items-center space-x-2 text-xs">
                            <span className={`font-bold p-0.5 px-1.5 rounded border ${hasBridge ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                              {hasBridge ? '!' : '✗'}
                            </span>
                            <span className="text-dark-300 font-medium">{s}</span>
                            <span className={`text-[10px] font-medium ml-auto ${hasBridge ? 'text-amber-500/80' : 'text-rose-500/80'}`}>
                              {hasBridge ? 'Bridged' : 'Missing'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Explanation Block */}
                  <div className="bg-dark-900/50 border border-dark-850 p-4 rounded-xl text-xs space-y-1.5 text-dark-300">
                    <span className="font-bold text-white block">CognoDB Graph Logic:</span>
                    <p>
                      Candidate matches <strong className="text-emerald-400">{(analysis.matchingSkills || analysis.matchedRequiredSkills || []).length}</strong> of the <strong className="text-white">{(job.requiredSkills || []).length}</strong> required skills directly.
                    </p>
                    {analysis.bridges && analysis.bridges.length > 0 && (
                      <p className="text-brand-300">
                        💡 Graph traversal shows related skills can bridge: {analysis.bridges.map(b => b.missingSkill).join(', ')}.
                      </p>
                    )}
                  </div>
                </div>
              )
            )}
          </div>

          {/* Graph Pathway Visual Explorer */}
          {analysis && analysis.bridges && analysis.bridges.length > 0 && (
            <div className="glass-panel p-6 space-y-4">
              <div className="flex items-center space-x-2 text-brand-400">
                <Compass className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">Relationship Pathway Explorer</h3>
              </div>

              <div className="space-y-4 pt-2">
                {analysis.bridges.map((b, idx) => (
                  <div key={idx} className="p-3 bg-dark-900/40 border border-dark-850 rounded-xl space-y-3">
                    <div className="text-[10px] font-bold text-brand-400 uppercase tracking-wider flex items-center space-x-1.5">
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>Pathway {idx + 1}: Bridge for {b.missingSkill}</span>
                    </div>

                    <div className="flex flex-col space-y-1 text-xs pl-2 border-l border-brand-500/25">
                      <div className="flex items-center space-x-2 text-white font-semibold">
                        <span className="p-1 bg-brand-500/20 rounded border border-brand-500/30 text-[10px] font-bold">{analysis.candidateName}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-dark-500" />
                        <span className="text-brand-300">has skill</span>
                        <ChevronRight className="w-3.5 h-3.5 text-dark-500" />
                        <span className="text-emerald-400">{b.bridgeSkill}</span>
                      </div>

                      <div className="flex items-center space-x-2 pl-4 text-dark-400 mt-1">
                        <span className="text-emerald-400 font-semibold">{b.bridgeSkill}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-dark-500" />
                        <span className="text-amber-400 font-bold">is related to</span>
                        <ChevronRight className="w-3.5 h-3.5 text-dark-500" />
                        <span className="text-rose-400 font-bold">{b.missingSkill}</span>
                      </div>

                      <div className="flex items-center space-x-2 pl-8 text-dark-400 mt-1">
                        <span className="text-rose-400 font-semibold">{b.missingSkill}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-dark-500" />
                        <span className="text-white font-medium">required by</span>
                        <ChevronRight className="w-3.5 h-3.5 text-dark-500" />
                        <span className="p-1 bg-dark-850 rounded border border-dark-700 text-[10px] text-white font-bold">{job.title}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
