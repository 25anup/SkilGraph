import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  MapPin, Briefcase, Mail, Award, Users, AlertCircle, ArrowLeft, 
  ArrowRight, Globe, Sparkles, CheckCircle2
} from 'lucide-react';
import { Linkedin, Github } from '../components/Icons';
import SkillBadge from '../components/SkillBadge';
import MatchScore from '../components/MatchScore';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';

export default function CandidateDetails({ 
  candidateId, 
  setActivePage, 
  setSelectedCandidateId,
  setSelectedJobId 
}) {
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [similar, setSimilar] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDetails = async () => {
    if (!candidateId) return;
    setLoading(true);
    setError(null);
    try {
      const [candProfile, candSkills, candRecs, candSimilar] = await Promise.all([
        api.getCandidateById(candidateId),
        api.getCandidateSkills(candidateId),
        api.getRecommendations(candidateId),
        api.getSimilarCandidates(candidateId).catch(() => [])
      ]);

      setProfile(candProfile);
      setSkills(candSkills || []);
      setRecommendations(candRecs?.recommendations || []);
      setSimilar(candSimilar || []);
    } catch (err) {
      setError('Failed to fetch detailed profile. Database connectivity lost.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [candidateId]);

  const handleJobClick = (jobId) => {
    setSelectedJobId(jobId);
    setActivePage('job-details');
  };

  const handleSimilarClick = (similarId) => {
    setSelectedCandidateId(similarId);
  };

  if (loading) return <LoadingState message="Fetching candidate profile analytics..." type="spinner" />;
  if (error || !profile) return <ErrorState message={error || 'Profile not found'} onRetry={fetchDetails} />;

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      {/* Back Button */}
      <button 
        onClick={() => {
          setSelectedCandidateId(null);
          setActivePage('candidates');
        }}
        className="flex items-center space-x-1 text-sm font-semibold text-dark-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Candidates Directory</span>
      </button>

      {/* Main Grid: Left Side Profile & Skills, Right Side Recommendations & Network */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Profile Info Card) */}
        <div className="space-y-6 lg:col-span-1">
          {/* Card Details */}
          <div className="glass-panel p-6 space-y-6">
            <div className="space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center font-bold text-2xl shadow-lg shadow-brand-500/10">
                {profile.name ? profile.name.charAt(0) : 'C'}
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">{profile.name}</h1>
                <p className="text-sm text-dark-400 font-medium">{profile.title || profile.desiredRole}</p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-dark-800/40 text-sm text-dark-300">
              <div className="flex items-center space-x-2.5">
                <Briefcase className="w-4 h-4 text-dark-500" />
                <span>{profile.experienceYears} Year{profile.experienceYears !== 1 ? 's' : ''} Experience</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <MapPin className="w-4 h-4 text-dark-500" />
                <span>{profile.location || 'Remote'}</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-dark-500 text-gradient" />
                <span className="truncate">{profile.email}</span>
              </div>
            </div>

            {profile.summary && (
              <div className="pt-3 border-t border-dark-800/40 text-xs text-dark-300 space-y-1">
                <span className="text-[10px] font-bold text-dark-500 uppercase tracking-wider block">Summary</span>
                <p className="leading-relaxed">{profile.summary}</p>
              </div>
            )}

            {(profile.linkedin || profile.github || profile.portfolio) && (
              <div className="pt-3 border-t border-dark-800/40 flex items-center space-x-3 text-dark-400">
                {profile.linkedin && (
                  <a href={profile.linkedin} target="_blank" rel="noreferrer" className="hover:text-brand-400">
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {profile.github && (
                  <a href={profile.github} target="_blank" rel="noreferrer" className="hover:text-white">
                    <Github className="w-4 h-4" />
                  </a>
                )}
                {profile.portfolio && (
                  <a href={profile.portfolio} target="_blank" rel="noreferrer" className="hover:text-emerald-400">
                    <Globe className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Skills Checklist Card */}
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center space-x-2 border-b border-dark-800/40 pb-3">
              <Award className="w-5 h-5 text-brand-400" />
              <h3 className="text-base font-bold text-white">Skills Profile ({skills.length})</h3>
            </div>
            
            {skills.length === 0 ? (
              <p className="text-xs text-dark-500">No skills currently listed.</p>
            ) : (
              <div className="flex flex-wrap gap-2 pt-1">
                {skills.map((skill) => (
                  <span 
                    key={skill.id || skill.name} 
                    className="px-2.5 py-1 rounded-lg bg-dark-900/80 border border-dark-700 text-xs font-semibold text-dark-200 flex items-center space-x-1.5"
                  >
                    <span>{skill.name}</span>
                    {skill.proficiency && (
                      <span className="text-[9px] text-brand-400 font-bold">
                        ({skill.proficiency})
                      </span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Recommendations & Similar Network) */}
        <div className="space-y-6 lg:col-span-2">
          
          {/* Job Recommendations Section */}
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-dark-800/40 pb-3">
              <div className="flex items-center space-x-2">
                <Briefcase className="w-5 h-5 text-brand-400 animate-glow" />
                <h3 className="text-base font-bold text-white">Recommended Jobs</h3>
              </div>
              <span className="text-xs font-semibold text-dark-400">
                Sorted by CognoDB Match Percentage
              </span>
            </div>

            {recommendations.length === 0 ? (
              <EmptyState 
                title="No Job Recommendations" 
                message="No jobs currently match this candidate's skills profile." 
              />
            ) : (
              <div className="space-y-4 pt-1">
                {recommendations.map((rec) => (
                  <div 
                    key={rec.jobId}
                    className="p-5 rounded-2xl bg-dark-900/30 hover:bg-dark-900/60 border border-dark-800/80 hover:border-brand-500/30 transition-all duration-300 group flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                  >
                    <div className="space-y-3 max-w-lg">
                      <div>
                        <h4 
                          onClick={() => handleJobClick(rec.jobId)}
                          className="text-base font-bold text-white group-hover:text-brand-400 cursor-pointer transition-colors"
                        >
                          {rec.title}
                        </h4>
                        <p className="text-xs font-medium text-dark-400 mt-0.5">
                          {rec.company}
                        </p>
                      </div>

                      {/* Matching Skills vs Missing */}
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap gap-1.5 items-center">
                          <span className="text-[10px] uppercase font-bold text-dark-500 mr-1">Matching:</span>
                          {(rec.matchingSkills || rec.matchedRequiredSkills || []).map((skill, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-semibold">
                              ✓ {skill}
                            </span>
                          ))}
                        </div>

                        {(rec.missingSkills || rec.missingRequiredSkills || []).length > 0 && (
                          <div className="flex flex-wrap gap-1.5 items-center">
                            <span className="text-[10px] uppercase font-bold text-dark-500 mr-1">Missing:</span>
                            {(rec.missingSkills || rec.missingRequiredSkills || []).map((skill, idx) => (
                              <span key={idx} className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20 text-[10px] font-semibold">
                                ✗ {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 self-end md:self-center">
                      <MatchScore score={rec.matchPercentage} />
                      <button
                        onClick={() => handleJobClick(rec.jobId)}
                        className="p-2 rounded-xl bg-dark-800/60 hover:bg-brand-500/20 text-dark-400 hover:text-brand-400 border border-dark-700/60 hover:border-brand-500/40 transition-all"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Similar Candidates Network */}
          {similar.length > 0 && (
            <div className="glass-panel p-6 space-y-4">
              <div className="flex items-center space-x-2 border-b border-dark-800/40 pb-3">
                <Users className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Similar Peer Network</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {similar.map((cand) => (
                  <div
                    key={cand.id}
                    onClick={() => handleSimilarClick(cand.id)}
                    className="p-3 bg-dark-900/40 hover:bg-dark-900/80 border border-dark-800/60 hover:border-indigo-500/40 rounded-xl cursor-pointer transition-all space-y-1"
                  >
                    <h5 className="text-xs font-bold text-white hover:text-indigo-400">{cand.name}</h5>
                    <p className="text-[11px] text-dark-400">{cand.title}</p>
                    <span className="text-[10px] text-indigo-400 font-semibold block">
                      {cand.sharedSkillsCount} shared skills
                    </span>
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
