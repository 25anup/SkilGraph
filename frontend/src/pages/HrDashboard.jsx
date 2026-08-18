import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Building2, Briefcase, Plus, Users, Search, Award, CheckCircle2, 
  MapPin, Clock, Edit3, X, Zap, ChevronRight, Eye, UserCheck, AlertCircle, Filter, Compass
} from 'lucide-react';
import MatchScore from '../components/MatchScore';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import MatchBreakdownModal from '../components/MatchBreakdownModal';

export default function HrDashboard({ setActivePage, setSelectedCandidateId, setSelectedJobId }) {
  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' | 'search'
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [allCandidates, setAllCandidates] = useState([]);
  
  // Job sub-view: candidates or applications
  const [jobSubTab, setJobSubTab] = useState('candidates'); // 'candidates' | 'applications'
  const [bestCandidates, setBestCandidates] = useState([]);
  const [applications, setApplications] = useState([]);
  
  // Create / Edit Job Modal State
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const [roleName, setRoleName] = useState('');
  const [companyName, setCompanyName] = useState('TechNova');
  const [jobDescription, setJobDescription] = useState('');
  const [minExp, setMinExp] = useState('1.0');
  const [maxExp, setMaxExp] = useState('3.0');
  const [city, setCity] = useState('Mumbai');
  const [country, setCountry] = useState('India');
  const [workMode, setWorkMode] = useState('Hybrid');
  const [employmentType, setEmploymentType] = useState('Full-time');
  const [salaryRange, setSalaryRange] = useState('₹12L - ₹18L');
  
  // Skills pickers
  const [allSkills, setAllSkills] = useState([]);
  const [requiredSkills, setRequiredSkills] = useState(['Python', 'Selenium', 'PyTest', 'API Testing', 'Git']);
  const [preferredSkills, setPreferredSkills] = useState(['Playwright', 'Docker']);
  const [newReqSkill, setNewReqSkill] = useState('');
  const [newPrefSkill, setNewPrefSkill] = useState('');

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSkill, setSearchSkill] = useState('');
  const [searchRole, setSearchRole] = useState('');
  const [searchLoc, setSearchLoc] = useState('');
  const [searchExp, setSearchExp] = useState('0');
  const [searchResults, setSearchResults] = useState([]);

  // Match Modal
  const [selectedBreakdown, setSelectedBreakdown] = useState(null);

  // Candidate Profile Preview Modal
  const [previewCandidate, setPreviewCandidate] = useState(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const fetchHrData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [jobsList, skillsList, candsList] = await Promise.all([
        api.getHrJobs(),
        api.getSkills().catch(() => []),
        api.getCandidates().catch(() => [])
      ]);
      setJobs(jobsList || []);
      setAllSkills(skillsList || []);
      setAllCandidates(candsList || []);

      if (jobsList && jobsList.length > 0) {
        handleSelectJob(jobsList[0]);
      }
    } catch (err) {
      setError(err.message || 'Failed to load HR Dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHrData();
  }, []);

  const handleSelectJob = async (job) => {
    setSelectedJob(job);
    try {
      const [cands, apps] = await Promise.all([
        api.getBestCandidatesForJob(job.id),
        api.getJobApplications(job.id)
      ]);
      setBestCandidates(cands || []);
      setApplications(apps || []);
    } catch (err) {
      console.error('Failed to load candidates/apps for job', err);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingJobId(null);
    setJobTitle('');
    setRoleName('');
    setCompanyName('TechNova');
    setJobDescription('');
    setMinExp('1.0');
    setMaxExp('3.0');
    setCity('Mumbai');
    setCountry('India');
    setWorkMode('Hybrid');
    setEmploymentType('Full-time');
    setSalaryRange('Competitive');
    setRequiredSkills(['Python', 'Selenium', 'PyTest', 'API Testing', 'Git']);
    setPreferredSkills(['Playwright', 'Docker']);
    setIsJobModalOpen(true);
  };

  const handleOpenEditModal = (job) => {
    setEditingJobId(job.id);
    setJobTitle(job.title || '');
    setRoleName(job.roleName || job.title || '');
    setCompanyName(job.companyName || 'Company');
    setJobDescription(job.description || '');
    setMinExp(String(job.experienceMin || '0'));
    setMaxExp(String(job.experienceMax || '5'));
    setCity(job.city || '');
    setCountry(job.country || '');
    setWorkMode(job.workMode || 'Hybrid');
    setEmploymentType(job.employmentType || 'Full-time');
    setSalaryRange(job.salaryRange || 'Competitive');
    setRequiredSkills(job.requiredSkills || []);
    setPreferredSkills(job.preferredSkills || []);
    setIsJobModalOpen(true);
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      const jobData = {
        title: jobTitle,
        roleName: roleName || jobTitle,
        companyName,
        description: jobDescription,
        experienceMin: parseFloat(minExp) || 0,
        experienceMax: parseFloat(maxExp) || 5,
        location: [city, country].filter(Boolean).join(', ') || 'Remote',
        city,
        country,
        workMode,
        employmentType,
        salaryRange,
        requiredSkills,
        preferredSkills
      };

      if (editingJobId) {
        const updated = await api.updateJob(editingJobId, jobData);
        setSuccessMsg(`Job "${jobTitle}" updated! Match scores recalculated.`);
        setIsJobModalOpen(false);
        fetchHrData();
      } else {
        const created = await api.createJob(jobData);
        setSuccessMsg(`New Job "${jobTitle}" published to CognoDB graph!`);
        setIsJobModalOpen(false);
        fetchHrData();
      }
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to save job opening.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloseJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to close this job opening?')) return;
    try {
      await api.closeJob(jobId);
      setSuccessMsg('Job closed successfully.');
      fetchHrData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setError(err.message || 'Failed to close job.');
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await api.updateApplicationStatus(applicationId, newStatus);
      setApplications(prev => prev.map(a => a.applicationId === applicationId ? { ...a, status: newStatus } : a));
      setSuccessMsg(`Application status updated to "${newStatus}"!`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update application status.');
    }
  };

  const handleSearchCandidates = async (e) => {
    if (e) e.preventDefault();
    try {
      const results = await api.searchCandidates({
        query: searchQuery,
        skill: searchSkill,
        role: searchRole,
        location: searchLoc,
        minExperience: searchExp
      });
      setSearchResults(results || []);
    } catch (err) {
      setError(err.message || 'Candidate search failed.');
    }
  };

  const addSkillToReq = (name) => {
    const clean = name.trim();
    if (clean && !requiredSkills.includes(clean)) {
      setRequiredSkills([...requiredSkills, clean]);
      setPreferredSkills(preferredSkills.filter(s => s !== clean));
      setNewReqSkill('');
    }
  };

  const addSkillToPref = (name) => {
    const clean = name.trim();
    if (clean && !preferredSkills.includes(clean)) {
      setPreferredSkills([...preferredSkills, clean]);
      setRequiredSkills(requiredSkills.filter(s => s !== clean));
      setNewPrefSkill('');
    }
  };

  if (loading) return <LoadingState message="Connecting to Recruiter Hub & CognoDB..." type="spinner" />;

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
      
      {/* Top Banner & Stats */}
      <div className="glass-panel p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-indigo-500/20 bg-gradient-to-r from-dark-900/90 via-dark-900/60 to-indigo-950/20">
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-indigo-400" />
              <h1 className="text-2xl font-black text-white">Recruiter & Hiring Portal</h1>
            </div>
            <p className="text-xs text-dark-400">
              Publish graph job requirement models, discover ranked talent matches, and manage hiring workflows.
            </p>
          </div>

          {/* Analyze Candidate Career Path Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 pt-1">
            <span className="text-xs font-bold text-dark-200 flex items-center space-x-1.5">
              <Compass className="w-4 h-4 text-indigo-400" />
              <span>Analyze Candidate Career Path:</span>
            </span>
            <select
              onChange={(e) => {
                const cid = e.target.value;
                if (cid) {
                  setSelectedCandidateId(cid);
                  setActivePage('candidate-details');
                }
              }}
              defaultValue=""
              className="bg-dark-950 border border-dark-700/80 hover:border-indigo-500/80 text-white text-xs font-semibold rounded-xl px-4 py-2.5 outline-none cursor-pointer focus:ring-1 focus:ring-indigo-500 transition-all"
            >
              <option value="" disabled>[ Select Candidate to Explore ]</option>
              {allCandidates.map((cand) => (
                <option key={cand.id} value={cand.id}>
                  {cand.name} — {cand.title || cand.desiredRole || 'Candidate'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <button
            onClick={handleOpenCreateModal}
            className="flex-1 md:flex-initial px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/25 flex items-center justify-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Job Opening</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="flex items-center space-x-2 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center space-x-2 p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 animate-fade-in">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Tabs */}
      <div className="flex items-center space-x-2 border-b border-dark-800 pb-3">
        <button
          onClick={() => setActiveTab('jobs')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'jobs'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40'
              : 'text-dark-400 hover:text-white'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Job Openings & Talent Matching ({jobs.length})</span>
        </button>

        <button
          onClick={() => { setActiveTab('search'); handleSearchCandidates(); }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'search'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40'
              : 'text-dark-400 hover:text-white'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Dynamic Candidate Search</span>
        </button>
      </div>

      {/* Tab 1: Jobs & Matches */}
      {activeTab === 'jobs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Job Openings List (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between pb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-dark-400">
                Active Job Openings
              </span>
              <button 
                onClick={handleOpenCreateModal}
                className="text-xs text-indigo-400 hover:underline font-bold flex items-center space-x-1"
              >
                <Plus className="w-3 h-3" />
                <span>New</span>
              </button>
            </div>

            {jobs.length === 0 ? (
              <div className="glass-panel p-6 text-center text-xs text-dark-400">
                No jobs posted yet. Create a job to match candidates!
              </div>
            ) : (
              jobs.map((job) => {
                const isSelected = selectedJob && selectedJob.id === job.id;
                return (
                  <div
                    key={job.id}
                    onClick={() => handleSelectJob(job)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-indigo-950/40 border-indigo-500/60 shadow-lg shadow-indigo-950/40'
                        : 'bg-dark-900/60 border-dark-800/60 hover:border-dark-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-white">{job.title}</h4>
                        <span className="text-xs text-dark-400 font-medium">{job.companyName}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${
                        job.status === 'Closed' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}>
                        {job.status || 'Active'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-dark-400 pt-2 border-t border-dark-800/40">
                      <span>{job.location}</span>
                      <span className="text-indigo-400 font-semibold">{job.applicationCount || 0} Applicants</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: Selected Job Match Analytics & Applications (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {selectedJob ? (
              <div className="glass-panel p-6 space-y-6">
                
                {/* Header for Selected Job */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-dark-800/60 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h2 className="text-xl font-bold text-white">{selectedJob.title}</h2>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-dark-800 text-dark-300 border border-dark-700">
                        {selectedJob.experienceMin}–{selectedJob.experienceMax} yrs exp
                      </span>
                    </div>
                    <p className="text-xs text-dark-400">
                      {selectedJob.companyName} • {selectedJob.location} ({selectedJob.workMode})
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleOpenEditModal(selectedJob)}
                      className="px-3 py-1.5 bg-dark-850 hover:bg-dark-800 text-dark-200 hover:text-white border border-dark-700 rounded-xl text-xs font-semibold flex items-center space-x-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Requirements</span>
                    </button>
                    <button
                      onClick={() => handleCloseJob(selectedJob.id)}
                      className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-semibold"
                    >
                      Close Job
                    </button>
                  </div>
                </div>

                {/* Sub-tabs: Best Matching Candidates vs Applications */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 p-1 bg-dark-950 rounded-xl border border-dark-800 text-xs font-bold">
                    <button
                      onClick={() => setJobSubTab('candidates')}
                      className={`px-3 py-1.5 rounded-lg transition-all ${
                        jobSubTab === 'candidates'
                          ? 'bg-indigo-600 text-white'
                          : 'text-dark-400 hover:text-white'
                      }`}
                    >
                      Best Matching Candidates ({bestCandidates.length})
                    </button>
                    <button
                      onClick={() => setJobSubTab('applications')}
                      className={`px-3 py-1.5 rounded-lg transition-all ${
                        jobSubTab === 'applications'
                          ? 'bg-indigo-600 text-white'
                          : 'text-dark-400 hover:text-white'
                      }`}
                    >
                      Submitted Applications ({applications.length})
                    </button>
                  </div>
                </div>

                {/* Sub-view 1: Best Candidates */}
                {jobSubTab === 'candidates' && (
                  <div className="space-y-3">
                    {bestCandidates.length === 0 ? (
                      <p className="text-xs text-dark-400 italic text-center py-8">
                        No candidates found in graph. Candidates will appear automatically upon signup.
                      </p>
                    ) : (
                      bestCandidates.map((cand, idx) => (
                        <div 
                          key={cand.candidateId}
                          className="glass-card p-4 border-dark-800/60 hover:border-indigo-500/40 space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className="text-xs font-bold text-indigo-400">#{idx + 1}</span>
                                <h4 className="text-sm font-bold text-white hover:text-indigo-400 cursor-pointer"
                                  onClick={() => setPreviewCandidate(cand)}
                                >
                                  {cand.name}
                                </h4>
                                <span className={`px-2 py-0.2 rounded-full text-[10px] font-extrabold border ${
                                  cand.matchPercentage >= 80 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                                  cand.matchPercentage >= 60 ? 'bg-brand-500/10 text-brand-400 border-brand-500/30' :
                                  'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                }`}>
                                  {cand.recommendation}
                                </span>
                              </div>
                              <p className="text-xs text-dark-400">
                                {cand.title} • {cand.experienceYears} yrs exp • {cand.location}
                              </p>
                            </div>

                            <div className="flex items-center space-x-3 self-end sm:self-center">
                              <MatchScore score={cand.matchPercentage} />
                              <button
                                onClick={() => setSelectedBreakdown({
                                  ...cand,
                                  jobTitle: selectedJob.title,
                                  companyName: selectedJob.companyName
                                })}
                                className="px-3 py-1.5 bg-dark-850 hover:bg-dark-800 text-dark-200 hover:text-white border border-dark-700 rounded-xl text-xs font-semibold"
                              >
                                View Match Breakdown
                              </button>
                            </div>
                          </div>

                          {/* Skill Tags */}
                          <div className="pt-2 border-t border-dark-800/30 flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="text-[10px] uppercase font-bold text-dark-500 mr-1">Skills:</span>
                            {(cand.matchedRequiredSkills || []).map((skill, sIdx) => (
                              <span key={`m-${sIdx}`} className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-semibold">
                                ✓ {skill}
                              </span>
                            ))}
                            {(cand.missingRequiredSkills || []).map((skill, sIdx) => (
                              <span key={`mis-${sIdx}`} className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20 text-[10px] font-semibold">
                                ✗ {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Sub-view 2: Applications */}
                {jobSubTab === 'applications' && (
                  <div className="space-y-3">
                    {applications.length === 0 ? (
                      <p className="text-xs text-dark-400 italic text-center py-8">
                        No applications received for this job yet.
                      </p>
                    ) : (
                      applications.map((app) => (
                        <div 
                          key={app.applicationId}
                          className="glass-card p-4 border-dark-800/60 space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <h4 className="text-sm font-bold text-white">{app.candidate.name}</h4>
                                <span className="text-xs text-dark-400 font-medium">({app.candidate.title})</span>
                              </div>
                              <p className="text-xs text-dark-400">
                                {app.candidate.email} • {app.candidate.experienceYears} yrs exp • {app.candidate.location}
                              </p>
                            </div>

                            <div className="flex items-center space-x-3 self-end sm:self-center">
                              {app.match && <MatchScore score={app.match.matchPercentage} />}
                              
                              <select
                                value={app.status}
                                onChange={(e) => handleStatusChange(app.applicationId, e.target.value)}
                                className="bg-dark-950 border border-indigo-500/40 text-indigo-300 rounded-xl px-2.5 py-1.5 text-xs font-bold outline-none cursor-pointer"
                              >
                                <option value="Applied">Applied</option>
                                <option value="Under Review">Under Review</option>
                                <option value="Shortlisted">Shortlisted</option>
                                <option value="Interview">Interview</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Hired">Hired</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

              </div>
            ) : (
              <div className="glass-panel p-12 text-center text-dark-400">
                Select a job opening to view best matching candidates.
              </div>
            )}
          </div>

        </div>
      )}

      {/* Tab 2: Dynamic Candidate Search */}
      {activeTab === 'search' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 space-y-4">
            <form onSubmit={handleSearchCandidates} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs font-medium">
              <div>
                <label className="block text-dark-400 mb-1 font-semibold">Search Keywords</label>
                <input
                  type="text"
                  placeholder="Name, title, summary..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div>
                <label className="block text-dark-400 mb-1 font-semibold">Skill (Graph Node)</label>
                <input
                  type="text"
                  placeholder="e.g. Selenium, Python..."
                  value={searchSkill}
                  onChange={(e) => setSearchSkill(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div>
                <label className="block text-dark-400 mb-1 font-semibold">Role</label>
                <input
                  type="text"
                  placeholder="e.g. SDET, Frontend..."
                  value={searchRole}
                  onChange={(e) => setSearchRole(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div>
                <label className="block text-dark-400 mb-1 font-semibold">Location</label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai, India..."
                  value={searchLoc}
                  onChange={(e) => setSearchLoc(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-md flex items-center justify-center space-x-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search Graph</span>
                </button>
              </div>
            </form>
          </div>

          {/* Results */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-dark-400 block">
              Search Results ({searchResults.length})
            </span>

            {searchResults.length === 0 ? (
              <div className="glass-panel p-8 text-center text-xs text-dark-400">
                No candidates matched your search criteria.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {searchResults.map((cand) => (
                  <div key={cand.id} className="glass-card p-5 border-dark-800/60 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-base font-bold text-white">{cand.name}</h4>
                        <p className="text-xs text-dark-400">{cand.title} • {cand.experienceYears} yrs exp</p>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-dark-800 text-dark-300">
                        {cand.location}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-2 border-t border-dark-800/40">
                      {(cand.skills || []).map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-brand-500/10 text-brand-300 border border-brand-500/20 text-[10px] font-semibold">
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Job Modal */}
      {isJobModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-dark-900 border border-dark-800/80 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto my-auto">
            
            <button 
              onClick={() => setIsJobModalOpen(false)}
              className="absolute top-5 right-5 text-dark-400 hover:text-white p-1 rounded-lg hover:bg-dark-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-dark-800/60 pb-3">
              <h2 className="text-lg font-black text-white">
                {editingJobId ? 'Edit Job Opening' : 'Create Job Opening'}
              </h2>
              <p className="text-xs text-dark-400">
                Define the skills graph, role requirements, and experience criteria.
              </p>
            </div>

            <form onSubmit={handleSaveJob} className="space-y-4 text-xs font-medium">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Job Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SDET"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Role Specialization</label>
                  <input
                    type="text"
                    placeholder="e.g. Software Development Engineer in Test"
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Company Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TechNova"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Work Mode</label>
                  <select
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none cursor-pointer"
                  >
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Min Experience (Years)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={minExp}
                    onChange={(e) => setMinExp(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Max Experience (Years)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={maxExp}
                    onChange={(e) => setMaxExp(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">City</label>
                  <input
                    type="text"
                    placeholder="e.g. Mumbai"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Country</label>
                  <input
                    type="text"
                    placeholder="e.g. India"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-dark-300 mb-1 font-semibold">Job Description</label>
                <textarea
                  rows={2}
                  placeholder="Describe key responsibilities and expectations..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none focus:border-indigo-500"
                />
              </div>

              {/* Required Skills Tag Picker */}
              <div className="space-y-2 pt-2 border-t border-dark-800/60">
                <label className="block text-dark-300 font-bold">
                  Required Skills (Weight: 50% in Matching Engine)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {requiredSkills.map((skill, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center space-x-1">
                      <span>{skill}</span>
                      <button 
                        type="button" 
                        onClick={() => setRequiredSkills(requiredSkills.filter(s => s !== skill))}
                        className="hover:text-rose-400 ml-1"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Type skill name (e.g. Python, Selenium)..."
                    value={newReqSkill}
                    onChange={(e) => setNewReqSkill(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkillToReq(newReqSkill); } }}
                    className="flex-1 bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => addSkillToReq(newReqSkill)}
                    className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs"
                  >
                    + Add Required
                  </button>
                </div>
              </div>

              {/* Preferred Skills Tag Picker */}
              <div className="space-y-2 pt-2 border-t border-dark-800/60">
                <label className="block text-dark-300 font-bold">
                  Preferred / Bonus Skills (Weight: 15% in Matching Engine)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {preferredSkills.map((skill, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-300 border border-brand-500/30 text-xs font-semibold flex items-center space-x-1">
                      <span>{skill}</span>
                      <button 
                        type="button" 
                        onClick={() => setPreferredSkills(preferredSkills.filter(s => s !== skill))}
                        className="hover:text-rose-400 ml-1"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Type preferred skill (e.g. Playwright, Docker)..."
                    value={newPrefSkill}
                    onChange={(e) => setNewPrefSkill(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkillToPref(newPrefSkill); } }}
                    className="flex-1 bg-dark-950 border border-dark-700 text-white rounded-xl px-3 py-2 outline-none text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => addSkillToPref(newPrefSkill)}
                    className="px-3 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold text-xs"
                  >
                    + Add Preferred
                  </button>
                </div>
              </div>

              {/* Submit */}
              <div className="pt-4 border-t border-dark-800/60 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsJobModalOpen(false)}
                  className="px-4 py-2.5 bg-dark-800 hover:bg-dark-700 text-dark-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/25 disabled:opacity-50"
                >
                  {actionLoading ? 'Saving to CognoDB...' : (editingJobId ? 'Update Job Requirements' : 'Publish Job Opening')}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Match Breakdown Modal */}
      {selectedBreakdown && (
        <MatchBreakdownModal
          isOpen={Boolean(selectedBreakdown)}
          onClose={() => setSelectedBreakdown(null)}
          matchData={selectedBreakdown}
        />
      )}

    </div>
  );
}
