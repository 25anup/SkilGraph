import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Building2, MapPin, Briefcase, Award, CheckCircle2, 
  HelpCircle, ChevronRight, User, GitCommit, ArrowLeft,
  Compass, Zap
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
  const [job, setJob] = useState(null);
  const [company, setCompany] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  
  // If no candidate context exists, let user select one
  const [candidatesList, setCandidatesList] = useState([]);
  const [selectedContextId, setSelectedContextId] = useState(candidateId || '');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

      // If we have a candidate context, compute skill gap
      if (selectedContextId) {
        const gapData = await api.getSkillGap(selectedContextId, jobId);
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
    setSelectedCandidateId(cid); // keep context global
  };

  const handleBackClick = () => {
    if (candidateId) {
      setActivePage('candidate-details');
    } else {
      setActivePage('jobs');
    }
  };

  if (loading) return <LoadingState message="Fetching role requirements..." type="spinner" />;
  if (error || !job) return <ErrorState message={error || 'Job not found'} onRetry={fetchJobDetails} />;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Back navigation */}
      <button 
        onClick={handleBackClick}
        className="flex items-center space-x-1 text-sm font-semibold text-dark-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{candidateId ? 'Back to Candidate Profile' : 'Back to Jobs Board'}</span>
      </button>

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
                {job.requiredSkills.map((skill, idx) => (
                  <SkillBadge key={idx} name={skill} status="default" />
                ))}
              </div>
            </div>
          </div>

          {/* Company Profile (Fictional Card) */}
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

              {company.technologies && company.technologies.length > 0 && (
                <div className="pt-3 border-t border-dark-800/20">
                  <span className="text-[10px] uppercase font-bold text-dark-500 block mb-2">Internal Tech Stack</span>
                  <div className="flex flex-wrap gap-1.5">
                    {company.technologies.map((tech, idx) => (
                      <span 
                        key={idx} 
                        className="text-[11px] font-semibold text-brand-300 bg-brand-500/5 border border-brand-500/10 px-2 py-0.5 rounded"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right Column (Skill Gap Analysis Module) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Candidate Context Dropdown/Info Header */}
          <div className="glass-panel p-6 space-y-6">
            <div className="flex items-center space-x-2 text-brand-400">
              <User className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Career Alignment Fit</h3>
            </div>

            {!selectedContextId ? (
              <div className="space-y-4 pt-1">
                <p className="text-xs text-dark-400">
                  Select a candidate to calculate skill gap analytics and query relationship pathways.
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
                  </div>

                  {/* Match Score */}
                  <MatchScore score={analysis.matchPercentage} />

                  {/* Gaps Checklist */}
                  <div className="space-y-3 pt-4 border-t border-dark-800/40">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-dark-500 block">Skills Matrix Breakdown</span>
                    
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {/* Matching */}
                      {analysis.matchingSkills.map((s, idx) => (
                        <div key={`match-${idx}`} className="flex items-center space-x-2 text-xs">
                          <span className="text-emerald-400 font-bold bg-emerald-500/10 p-0.5 rounded border border-emerald-500/20">✓</span>
                          <span className="text-dark-200 font-medium">{s}</span>
                          <span className="text-[10px] text-emerald-500/80 font-medium ml-auto">Direct Match</span>
                        </div>
                      ))}

                      {/* Missing */}
                      {analysis.missingSkills.map((s, idx) => {
                        // Check if there is a bridge skill for this missing skill
                        const hasBridge = analysis.bridges.some(b => b.missingSkill === s);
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
                    <span className="font-bold text-white block">Career Alignment Logic:</span>
                    <p>
                      Candidate possesses <strong className="text-emerald-400">{analysis.matchingSkills.length}</strong> of the <strong className="text-white">{job.requiredSkills.length}</strong> required skills directly.
                    </p>
                    {analysis.bridges.length > 0 && (
                      <p className="text-brand-300">
                        💡 Graph traversal shows related skills can bridge the gap for: {analysis.bridges.map(b => b.missingSkill).join(', ')}.
                      </p>
                    )}
                  </div>
                </div>
              )
            )}
          </div>

          {/* Graph Pathway visual Explorer (Multi-Hop Traversal UI) */}
          {selectedContextId && analysis && analysis.bridges.length > 0 && (
            <div className="glass-panel p-6 space-y-4">
              <div className="flex items-center space-x-2 text-brand-400">
                <Compass className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">Relationship Pathway Explorer</h3>
              </div>
              <p className="text-xs text-dark-400 leading-relaxed">
                Graph database discovery displaying multi-hop skills overlap:
              </p>

              {/* Pathway Flow Diagram */}
              <div className="space-y-4 pt-2">
                {analysis.bridges.map((b, idx) => (
                  <div key={idx} className="p-3 bg-dark-900/40 border border-dark-850 rounded-xl space-y-3">
                    <div className="text-[10px] font-bold text-brand-400 uppercase tracking-wider flex items-center space-x-1.5">
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>Pathway {idx + 1}: Bridge for {b.missingSkill}</span>
                    </div>

                    <div className="flex flex-col space-y-1 text-xs pl-2 border-l border-brand-500/25">
                      {/* Hop 1 */}
                      <div className="flex items-center space-x-2 text-white font-semibold">
                        <span className="p-1 bg-brand-500/20 rounded border border-brand-500/30 text-[10px] font-bold">{analysis.candidateName}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-dark-500" />
                        <span className="text-brand-300">has skill</span>
                        <ChevronRight className="w-3.5 h-3.5 text-dark-500" />
                        <span className="text-emerald-400">{b.bridgeSkill}</span>
                      </div>

                      {/* Hop 2 */}
                      <div className="flex items-center space-x-2 pl-4 text-dark-400 mt-1">
                        <span className="text-emerald-400 font-semibold">{b.bridgeSkill}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-dark-500" />
                        <span className="text-amber-400 font-bold">is related to</span>
                        <ChevronRight className="w-3.5 h-3.5 text-dark-500" />
                        <span className="text-rose-400 font-bold">{b.missingSkill}</span>
                      </div>

                      {/* Hop 3 */}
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
