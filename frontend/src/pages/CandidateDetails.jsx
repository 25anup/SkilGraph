import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { MapPin, Briefcase, Mail, Award, Users, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';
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
        api.getSimilarCandidates(candidateId)
      ]);

      setProfile(candProfile);
      setSkills(candSkills);
      // Backend recommendations response includes { candidate, recommendations }
      setRecommendations(candRecs.recommendations || []);
      setSimilar(candSimilar);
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
    // Keep candidate context set! App.jsx will know candidate context is active because candidateId is set
    setActivePage('job-details');
  };

  const handleSimilarClick = (similarId) => {
    setSelectedCandidateId(similarId);
    // Reloads details for new candidate
  };

  if (loading) return <LoadingState message="Fetching candidate profile analytics..." type="spinner" />;
  if (error || !profile) return <ErrorState message={error || 'Profile not found'} onRetry={fetchDetails} />;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Back Button */}
      <button 
        onClick={() => {
          setSelectedCandidateId(null);
          setActivePage('candidates');
        }}
        className="flex items-center space-x-1 text-sm font-semibold text-dark-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Candidates</span>
      </button>

      {/* Main Grid: Left Side Profile & Skills, Right Side Recommendations & Network */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Profile Info Card) */}
        <div className="space-y-6 lg:col-span-1">
          {/* Card Details */}
          <div className="glass-panel p-6 space-y-6">
            <div className="space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center font-bold text-2xl">
                {profile.name.charAt(0)}
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">{profile.name}</h1>
                <p className="text-sm text-dark-400 font-medium">{profile.title}</p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-dark-800/40 text-sm text-dark-300">
              <div className="flex items-center space-x-2.5">
                <Briefcase className="w-4 h-4 text-dark-500" />
                <span>{profile.experienceYears} Year{profile.experienceYears !== 1 ? 's' : ''} Experience</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <MapPin className="w-4 h-4 text-dark-500" />
                <span>{profile.location}</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-dark-500 text-gradient" />
                <span className="truncate">{profile.email}</span>
              </div>
            </div>
          </div>

          {/* Skills Checklist Card */}
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center space-x-2 border-b border-dark-800/40 pb-3">
              <Award className="w-5 h-5 text-brand-400" />
              <h3 className="text-base font-bold text-white">Direct Skills Profile</h3>
            </div>
            
            {skills.length === 0 ? (
              <p className="text-xs text-dark-500">No skills currently listed.</p>
            ) : (
              <div className="flex flex-wrap gap-2 pt-1">
                {skills.map((skill) => (
                  <SkillBadge key={skill.id} name={skill.name} status="default" />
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
                Sorted by Match Percentage
              </span>
            </div>

            {recommendations.length === 0 ? (
              <EmptyState 
                title="No Job Recommendations" 
                message="No jobs match this candidate's current skills." 
                suggestion="Try seeding additional job descriptions or skills."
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
                        <h4 className="text-base font-bold text-white group-hover:text-brand-400 transition-colors">
                          {rec.title}
                        </h4>
                        <p className="text-xs text-dark-400 font-medium">
                          {rec.company}
                        </p>
                      </div>
                      
                      {/* Highlight Direct matching vs Bridges */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {rec.matchingSkills.map((s, idx) => (
                          <SkillBadge key={idx} name={s} status="matching" />
                        ))}
                        
                        {/* Bridge skills (related skills they have that connect to missing skills) */}
                        {rec.bridges && rec.bridges.slice(0, 3).map((b, idx) => (
                          <SkillBadge 
                            key={idx} 
                            name={`${b.bridgeSkill} → ${b.missingSkill}`} 
                            status="related" 
                          />
                        ))}

                        {rec.missingSkills && rec.missingSkills.length > 0 && rec.bridges.length === 0 && (
                          <span className="text-[10px] text-dark-500 flex items-center font-medium bg-dark-800/20 px-2 py-0.5 rounded-full border border-dark-850">
                            Missing: {rec.missingSkills.slice(0, 2).join(', ')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 self-stretch md:self-auto justify-between md:justify-end border-t md:border-t-0 border-dark-800/40 pt-4 md:pt-0">
                      <MatchScore score={rec.matchPercentage} size="sm" />
                      <button
                        onClick={() => handleJobClick(rec.jobId)}
                        className="flex items-center space-x-1.5 px-4 py-2 bg-brand-500/10 hover:bg-brand-500 text-brand-400 hover:text-white border border-brand-500/20 rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95 shadow-md shadow-brand-950/20"
                      >
                        <span>View Gap</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Similar Candidates Network Card */}
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center space-x-2 border-b border-dark-800/40 pb-3">
              <Users className="w-5 h-5 text-brand-400" />
              <h3 className="text-base font-bold text-white">Similar Candidates Network</h3>
            </div>

            {similar.length === 0 ? (
              <p className="text-xs text-dark-500 pt-1">No overlapping profiles discovered.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {similar.map((sim) => (
                  <div 
                    key={sim.id}
                    onClick={() => handleSimilarClick(sim.id)}
                    className="p-4 rounded-xl bg-dark-900/30 hover:bg-dark-900/60 border border-dark-850 hover:border-brand-500/20 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-brand-400 transition-colors">
                        {sim.name}
                      </h4>
                      <p className="text-xs text-dark-400 font-medium truncate">{sim.title}</p>
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-dark-800/20">
                      <span className="text-[10px] font-semibold text-brand-400 bg-brand-500/5 px-2 py-0.5 rounded-full border border-brand-500/10">
                        {sim.sharedSkillsCount} Shared Skill{sim.sharedSkillsCount !== 1 ? 's' : ''}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-dark-500 group-hover:text-brand-400 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
