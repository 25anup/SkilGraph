import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  User, Mail, Phone, MapPin, Briefcase, Award, Globe, 
  Plus, Trash2, CheckCircle2, AlertCircle, Save, Sparkles, Sliders
} from 'lucide-react';
import { Linkedin, Github } from '../components/Icons';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

export default function CandidateProfile({ setActivePage }) {
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [allExistingSkills, setAllExistingSkills] = useState([]);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [title, setTitle] = useState('');
  const [experienceYears, setExperienceYears] = useState(1.0);
  const [summary, setSummary] = useState('');
  const [company, setCompany] = useState('');
  const [desiredRole, setDesiredRole] = useState('');
  const [workPreference, setWorkPreference] = useState('Remote / Hybrid');
  const [expectedSalary, setExpectedSalary] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [portfolio, setPortfolio] = useState('');

  // Add Skill Form State
  const [searchSkill, setSearchSkill] = useState('');
  const [selectedProficiency, setSelectedProficiency] = useState('Intermediate');
  const [skillYears, setSkillYears] = useState(1.0);
  const [showSkillDropdown, setShowSkillDropdown] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [error, setError] = useState(null);

  const fetchProfileData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [profileData, skillsData, systemSkills] = await Promise.all([
        api.getMyProfile(),
        api.getMySkills(),
        api.getSkills().catch(() => [])
      ]);

      setProfile(profileData);
      setSkills(skillsData || []);
      setAllExistingSkills(systemSkills || []);

      // Populate Form Fields
      setName(profileData.name || '');
      setEmail(profileData.email || '');
      setPhone(profileData.phone || '');
      setCity(profileData.city || '');
      setCountry(profileData.country || '');
      setTitle(profileData.title || '');
      setExperienceYears(profileData.experienceYears || 0);
      setSummary(profileData.summary || '');
      setCompany(profileData.company || '');
      setDesiredRole(profileData.desiredRole || profileData.title || '');
      setWorkPreference(profileData.workPreference || 'Remote / Hybrid');
      setExpectedSalary(profileData.expectedSalary || '');
      setLinkedin(profileData.linkedin || '');
      setGithub(profileData.github || '');
      setPortfolio(profileData.portfolio || '');
    } catch (err) {
      setError(err.message || 'Failed to load profile. Please make sure you are logged in.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setError(null);
    try {
      const updated = await api.updateMyProfile({
        name,
        phone,
        city,
        country,
        location: [city, country].filter(Boolean).join(', ') || 'Remote',
        title,
        experienceYears: parseFloat(experienceYears) || 0,
        summary,
        company,
        desiredRole,
        workPreference,
        expectedSalary,
        linkedin,
        github,
        portfolio
      });
      setProfile(updated);
      setSuccessMsg('Profile updated successfully! Graph matches recalculated in real-time.');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async (skillToAdd) => {
    const skillName = (skillToAdd || searchSkill).trim();
    if (!skillName) return;

    try {
      const added = await api.addMySkill({
        skillName,
        proficiency: selectedProficiency,
        yearsExperience: parseFloat(skillYears) || 1.0
      });
      
      // Update local skills list
      setSkills(prev => {
        const filtered = prev.filter(s => s.name.toLowerCase() !== skillName.toLowerCase());
        return [...filtered, added];
      });

      setSearchSkill('');
      setShowSkillDropdown(false);
      setSuccessMsg(`Skill "${skillName}" connected to your profile graph!`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setError(err.message || 'Failed to add skill.');
    }
  };

  const handleRemoveSkill = async (skillId, skillName) => {
    try {
      await api.removeMySkill(skillId);
      setSkills(prev => prev.filter(s => s.id !== skillId && s.name !== skillName));
      setSuccessMsg(`Skill "${skillName}" detached from your profile.`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setError(err.message || 'Failed to remove skill.');
    }
  };

  const handleUpdateSkillProficiency = async (skillId, newProficiency, newYears) => {
    try {
      await api.updateMySkill(skillId, {
        proficiency: newProficiency,
        yearsExperience: parseFloat(newYears)
      });
      setSkills(prev => prev.map(s => s.id === skillId ? { ...s, proficiency: newProficiency, yearsExperience: newYears } : s));
    } catch (err) {
      setError(err.message || 'Failed to update skill proficiency.');
    }
  };

  if (loading) return <LoadingState message="Loading your CognoDB Graph Profile..." type="spinner" />;
  if (error && !profile) return <ErrorState message={error} onRetry={fetchProfileData} />;

  // Filter skills for autocomplete
  const filteredSuggestions = allExistingSkills.filter(s => 
    s.name.toLowerCase().includes(searchSkill.toLowerCase()) &&
    !skills.some(userSkill => userSkill.name.toLowerCase() === s.name.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-brand-500/20 bg-gradient-to-r from-dark-900/90 via-dark-900/60 to-brand-950/20">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/30 text-brand-400 flex items-center justify-center font-bold text-2xl shadow-lg shadow-brand-500/10">
            {name ? name.charAt(0) : 'C'}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-black text-white">{name || 'Your Profile'}</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/20 text-brand-400 border border-brand-500/30">
                Candidate Profile
              </span>
            </div>
            <p className="text-xs text-dark-400 mt-1">
              {title || 'Tech Professional'} • {experienceYears} Years Experience • {city || 'Remote'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <button
            onClick={() => setActivePage('recommended-jobs')}
            className="flex-1 md:flex-initial px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-brand-500/20 flex items-center justify-center space-x-1.5"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>View Matching Jobs</span>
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

      {/* Grid: Left Column Profile Info, Right Column Skills Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Profile Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSaveProfile} className="space-y-6">
            
            {/* Section 1: Personal Information */}
            <div className="glass-panel p-6 space-y-4">
              <div className="flex items-center space-x-2 text-brand-400 pb-2 border-b border-dark-800/40">
                <User className="w-4 h-4" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Personal Information</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl px-3 py-2.5 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Email Address (Read-only)</label>
                  <input
                    type="email"
                    disabled
                    value={email}
                    className="w-full bg-dark-900 border border-dark-800 text-dark-400 rounded-xl px-3 py-2.5 outline-none cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl px-3 py-2.5 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-dark-300 mb-1 font-semibold">City</label>
                    <input
                      type="text"
                      placeholder="e.g. Mumbai"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl px-3 py-2.5 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-dark-300 mb-1 font-semibold">Country</label>
                    <input
                      type="text"
                      placeholder="e.g. India"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl px-3 py-2.5 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Professional Information */}
            <div className="glass-panel p-6 space-y-4">
              <div className="flex items-center space-x-2 text-brand-400 pb-2 border-b border-dark-800/40">
                <Briefcase className="w-4 h-4" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Professional Information</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Current / Preferred Job Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SDET / Automation Tester"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl px-3 py-2.5 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Total Experience (Years)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="40"
                    required
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl px-3 py-2.5 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Current / Previous Company</label>
                  <input
                    type="text"
                    placeholder="e.g. Infosys, Freelance"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl px-3 py-2.5 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Work Preference</label>
                  <select
                    value={workPreference}
                    onChange={(e) => setWorkPreference(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl px-3 py-2.5 outline-none cursor-pointer"
                  >
                    <option value="Remote">Remote Only</option>
                    <option value="Remote / Hybrid">Remote / Hybrid</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-dark-300 mb-1 font-semibold">Desired Job Role (Target Position)</label>
                  <input
                    type="text"
                    placeholder="e.g. SDET, Software Development Engineer in Test"
                    value={desiredRole}
                    onChange={(e) => setDesiredRole(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl px-3 py-2.5 outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-dark-300 mb-1 font-semibold">Professional Summary</label>
                  <textarea
                    rows={3}
                    placeholder="Briefly describe your core expertise, test automation experience, and tech stack..."
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl px-3 py-2.5 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Social & Portfolio Links */}
            <div className="glass-panel p-6 space-y-4">
              <div className="flex items-center space-x-2 text-brand-400 pb-2 border-b border-dark-800/40">
                <Globe className="w-4 h-4" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Profile & Portfolio Links</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium">
                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">LinkedIn URL</label>
                  <div className="relative">
                    <Linkedin className="w-3.5 h-3.5 absolute left-3 top-3 text-dark-500" />
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/..."
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                      className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl pl-8 pr-3 py-2.5 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">GitHub URL</label>
                  <div className="relative">
                    <Github className="w-3.5 h-3.5 absolute left-3 top-3 text-dark-500" />
                    <input
                      type="url"
                      placeholder="https://github.com/..."
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl pl-8 pr-3 py-2.5 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-dark-300 mb-1 font-semibold">Portfolio / Website</label>
                  <div className="relative">
                    <Globe className="w-3.5 h-3.5 absolute left-3 top-3 text-dark-500" />
                    <input
                      type="url"
                      placeholder="https://myportfolio.dev"
                      value={portfolio}
                      onChange={(e) => setPortfolio(e.target.value)}
                      className="w-full bg-dark-950 border border-dark-700/80 focus:border-brand-500 text-white rounded-xl pl-8 pr-3 py-2.5 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-8 py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-brand-500/25 flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {saving ? (
                <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Profile Graph</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right 1 Col: Dynamic Skills Manager */}
        <div className="space-y-6">
          <div className="glass-panel p-6 space-y-6">
            
            <div className="flex items-center space-x-2 text-brand-400 pb-2 border-b border-dark-800/40">
              <Award className="w-4 h-4" />
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Dynamic Skills Graph</h3>
                <p className="text-[11px] text-dark-400 font-normal">
                  Linked directly to (:Skill) nodes in CognoDB
                </p>
              </div>
            </div>

            {/* Add Skill Form */}
            <div className="space-y-3 p-4 bg-dark-950/80 border border-dark-800/80 rounded-xl">
              <span className="text-[11px] font-bold text-white uppercase tracking-wider block">Add / Link Skill</span>
              
              {/* Autocomplete Input */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search or enter new skill (e.g. Docker, Playwright)..."
                  value={searchSkill}
                  onChange={(e) => {
                    setSearchSkill(e.target.value);
                    setShowSkillDropdown(true);
                  }}
                  onFocus={() => setShowSkillDropdown(true)}
                  className="w-full bg-dark-900 border border-dark-700/80 focus:border-brand-500 text-white text-xs rounded-xl px-3 py-2.5 outline-none"
                />

                {/* Dropdown suggestions */}
                {showSkillDropdown && searchSkill.trim() && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-dark-900 border border-dark-700 rounded-xl shadow-2xl z-30 max-h-48 overflow-y-auto p-1 text-xs">
                    {filteredSuggestions.length > 0 ? (
                      filteredSuggestions.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            setSearchSkill(item.name);
                            setShowSkillDropdown(false);
                          }}
                          className="p-2 hover:bg-brand-500/20 hover:text-brand-300 rounded-lg cursor-pointer flex items-center justify-between text-dark-200"
                        >
                          <span className="font-semibold">{item.name}</span>
                          <span className="text-[10px] text-dark-500">{item.category}</span>
                        </div>
                      ))
                    ) : (
                      <div 
                        onClick={() => setShowSkillDropdown(false)}
                        className="p-2 text-dark-400 text-center"
                      >
                        Press "Add Skill" to create and link new skill <strong className="text-white">"{searchSkill}"</strong>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Proficiency & Years */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-dark-500 mb-1">Proficiency</label>
                  <select
                    value={selectedProficiency}
                    onChange={(e) => setSelectedProficiency(e.target.value)}
                    className="w-full bg-dark-900 border border-dark-700 text-white rounded-lg p-1.5 text-xs outline-none cursor-pointer"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-dark-500 mb-1">Exp (Years)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.1"
                    max="30"
                    value={skillYears}
                    onChange={(e) => setSkillYears(e.target.value)}
                    className="w-full bg-dark-900 border border-dark-700 text-white rounded-lg p-1.5 text-xs outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAddSkill(searchSkill)}
                disabled={!searchSkill.trim()}
                className="w-full py-2 bg-brand-500/20 hover:bg-brand-500/30 text-brand-300 border border-brand-500/40 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add to My Graph</span>
              </button>
            </div>

            {/* Current Skills List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-dark-400">
                <span className="font-bold uppercase tracking-wider text-[10px]">Your Linked Skills ({skills.length})</span>
                <span>Proficiency & Exp</span>
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {skills.length === 0 ? (
                  <p className="text-xs text-dark-500 italic text-center py-6">
                    No skills added yet. Add Python, Selenium, Playwright etc. to start matching jobs!
                  </p>
                ) : (
                  skills.map((skill) => (
                    <div 
                      key={skill.id || skill.name} 
                      className="p-2.5 bg-dark-950/60 border border-dark-800/80 rounded-xl flex items-center justify-between gap-2 hover:border-brand-500/30 transition-all text-xs"
                    >
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-white">{skill.name}</span>
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold border ${
                            skill.proficiency === 'Expert' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                            skill.proficiency === 'Advanced' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            skill.proficiency === 'Intermediate' ? 'bg-brand-500/10 text-brand-400 border-brand-500/20' :
                            'bg-dark-800 text-dark-400 border-dark-700'
                          }`}>
                            {skill.proficiency || 'Intermediate'}
                          </span>
                        </div>
                        <span className="text-[10px] text-dark-400">
                          {skill.yearsExperience || 1.0} year{skill.yearsExperience !== 1 ? 's' : ''} exp
                        </span>
                      </div>

                      <button
                        onClick={() => handleRemoveSkill(skill.id, skill.name)}
                        className="text-dark-500 hover:text-rose-400 p-1 rounded transition-colors"
                        title="Remove skill"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
