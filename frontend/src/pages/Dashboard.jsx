import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Users, Briefcase, Award, Building2, UserSquare, Star, ArrowRight } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

export default function Dashboard({ setActivePage, setSelectedCandidateId }) {
  const [stats, setStats] = useState({
    candidates: 0,
    jobs: 0,
    skills: 0,
    companies: 0,
  });
  const [candidatesList, setCandidatesList] = useState([]);
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [popularSkills, setPopularSkills] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [candidates, jobs, skills, companies] = await Promise.all([
        api.getCandidates(),
        api.getJobs(),
        api.getSkills(),
        api.getCompanies()
      ]);

      setStats({
        candidates: candidates.length,
        jobs: jobs.length,
        skills: skills.length,
        companies: companies.length
      });

      setCandidatesList(candidates);
      setFeaturedJobs(jobs.slice(0, 3));
      
      // Calculate top skills (grouped by category or based on frequency, or just slice list)
      // Since skills are seeded, let's pick 6 skills
      setPopularSkills(skills.slice(0, 6));
    } catch (err) {
      setError('Unable to connect to the backend server. Please verify the API status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleSelectCandidate = (e) => {
    const candidateId = e.target.value;
    if (candidateId) {
      setSelectedCandidateId(candidateId);
      setActivePage('candidate-details');
    }
  };

  if (loading) return <LoadingState message="Loading platform metrics..." type="spinner" />;
  if (error) return <ErrorState message={error} onRetry={fetchDashboardData} />;

  const statCards = [
    { label: 'Total Candidates', value: stats.candidates, icon: Users, color: 'text-brand-400 bg-brand-500/10' },
    { label: 'Open Jobs', value: stats.jobs, icon: Briefcase, color: 'text-emerald-400 bg-emerald-500/10' },
    { label: 'Skills Tracked', value: stats.skills, icon: Award, color: 'text-amber-400 bg-amber-500/10' },
    { label: 'Companies', value: stats.companies, icon: Building2, color: 'text-purple-400 bg-purple-500/10' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="relative p-8 rounded-3xl glass-panel bg-gradient-to-br from-brand-950/20 via-dark-900/60 to-dark-950 overflow-hidden border border-brand-500/10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="relative z-10 space-y-4 max-w-2xl">
          <h1 className="text-3xl font-extrabold text-white tracking-tight leading-tight">
            Map Skills, Align Talent, & <span className="text-gradient">Bridge Gaps</span>
          </h1>
          <p className="text-dark-300 text-base leading-relaxed">
            SkillGraph is a graph-centric intelligence portal. Traverse connections between candidates, skills, and company requirements to discover optimal career alignments.
          </p>

          {/* Quick Explore Dropdown */}
          <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 pt-2">
            <span className="text-sm font-bold text-dark-200">Analyze Candidate Career Path:</span>
            <select
              onChange={handleSelectCandidate}
              defaultValue=""
              className="bg-dark-950 border border-dark-700/80 hover:border-brand-500/80 text-white text-sm font-medium rounded-xl px-4 py-2.5 outline-none cursor-pointer focus:ring-1 focus:ring-brand-500 transition-all"
            >
              <option value="" disabled>[ Select Candidate to Explore ]</option>
              {candidatesList.map((cand) => (
                <option key={cand.id} value={cand.id}>
                  {cand.name} — {cand.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="glass-panel p-6 flex items-center space-x-4">
              <div className={`p-3 rounded-2xl ${stat.color} border border-current/10`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-dark-500 block">
                  {stat.label}
                </span>
                <span className="text-2xl font-black text-white">
                  {stat.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Popular Skills list */}
        <div className="glass-panel p-6 lg:col-span-1 space-y-4">
          <div className="flex items-center space-x-2">
            <Star className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-bold text-white">Top Core Skills</h3>
          </div>
          <div className="space-y-3 pt-2">
            {popularSkills.map((skill) => (
              <div 
                key={skill.id} 
                className="flex items-center justify-between p-3 rounded-xl bg-dark-900/40 border border-dark-850 hover:border-brand-500/20 hover:bg-dark-900/60 transition-all cursor-pointer group"
                onClick={() => {
                  setSelectedCandidateId(null);
                  setActivePage('jobs');
                }}
              >
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-white group-hover:text-brand-400 transition-colors">{skill.name}</span>
                  <span className="text-[10px] text-dark-500 block font-medium">{skill.category}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-dark-500 group-hover:text-brand-400 group-hover:translate-x-0.5 transition-all" />
              </div>
            ))}
          </div>
        </div>

        {/* Featured Jobs list */}
        <div className="glass-panel p-6 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Briefcase className="w-5 h-5 text-brand-400" />
              <h3 className="text-lg font-bold text-white">Featured Open Roles</h3>
            </div>
            <button 
              onClick={() => setActivePage('jobs')}
              className="text-xs font-bold text-brand-400 hover:text-brand-300 flex items-center space-x-1"
            >
              <span>Explore all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3 pt-2">
            {featuredJobs.map((job) => (
              <div 
                key={job.id} 
                className="flex items-center justify-between p-4 rounded-xl bg-dark-900/40 border border-dark-850 hover:border-brand-500/20 hover:bg-dark-900/60 transition-all cursor-pointer group"
                onClick={() => {
                  // Set active job view
                  setSelectedCandidateId(null);
                  setActivePage('jobs');
                }}
              >
                <div>
                  <h4 className="text-sm font-bold text-white group-hover:text-brand-400 transition-colors">{job.title}</h4>
                  <div className="flex items-center space-x-2 text-xs text-dark-400 mt-1">
                    <span className="font-semibold text-dark-300">{job.companyName}</span>
                    <span>•</span>
                    <span>{job.location}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] px-2 py-0.5 bg-dark-800 text-dark-400 rounded-full font-medium border border-dark-700/50">
                    {job.requiredSkills.length} Required Skills
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
