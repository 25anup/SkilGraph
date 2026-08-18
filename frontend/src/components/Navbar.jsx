import React from 'react';
import { 
  GitBranch, LayoutDashboard, Users, Briefcase, Award, 
  Sparkles, User, Building2, LogOut, LogIn, FileText, Compass
} from 'lucide-react';

export default function Navbar({ 
  activePage, 
  setActivePage, 
  isDbConnected, 
  currentUser, 
  onOpenAuth, 
  onLogout 
}) {
  // Determine navigation items depending on whether user is Candidate, HR, or Guest
  let navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'candidates', label: 'Candidates', icon: Users },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
  ];

  if (currentUser?.role === 'candidate') {
    navItems = [
      { id: 'recommended-jobs', label: 'Recommended Jobs', icon: Sparkles },
      { id: 'candidate-profile', label: 'My Skills Profile', icon: User },
      { id: 'candidate-applications', label: 'My Applications', icon: FileText },
      { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
      { id: 'jobs', label: 'All Jobs', icon: Briefcase },
    ];
  } else if (currentUser?.role === 'hr') {
    navItems = [
      { id: 'hr-dashboard', label: 'Recruiter Hub', icon: Building2 },
      { id: 'candidates', label: 'Candidates Graph', icon: Users },
      { id: 'jobs', label: 'Jobs Board', icon: Briefcase },
      { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    ];
  }

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-dark-800/80 bg-dark-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo Brand */}
          <div 
            onClick={() => setActivePage(currentUser?.role === 'candidate' ? 'recommended-jobs' : (currentUser?.role === 'hr' ? 'hr-dashboard' : 'dashboard'))} 
            className="flex items-center space-x-2.5 cursor-pointer select-none group"
          >
            <div className="p-2 bg-brand-500/10 border border-brand-500/30 rounded-xl group-hover:bg-brand-500/20 group-hover:border-brand-500/50 transition-all">
              <GitBranch className="w-5 h-5 text-brand-400 rotate-90" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-white group-hover:text-brand-400 transition-colors">
                SkillGraph
              </span>
              <span className="text-[10px] text-dark-500 font-medium tracking-wider uppercase -mt-1">
                CognoDB Talent Engine
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1 sm:space-x-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id || 
                (item.id === 'candidates' && activePage === 'candidate-details') || 
                (item.id === 'jobs' && activePage === 'job-details');
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    isActive
                      ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30 shadow-sm shadow-brand-500/10'
                      : 'text-dark-400 hover:text-dark-100 hover:bg-dark-900/60 border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* User Auth Chip & Status Indicator */}
          <div className="flex items-center space-x-3">
            
            {/* Status Indicator */}
            <div className="hidden lg:flex items-center space-x-2">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isDbConnected ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${isDbConnected ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
              </span>
              <span className="text-[11px] font-semibold tracking-wider text-dark-400 uppercase">
                {isDbConnected ? 'CognoDB Active' : 'Offline'}
              </span>
            </div>

            {/* Auth Controls */}
            {currentUser ? (
              <div className="flex items-center space-x-2 bg-dark-900/90 border border-dark-800 rounded-xl p-1 pl-2.5">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-bold text-white leading-tight truncate max-w-[120px]">
                    {currentUser.name || currentUser.email}
                  </span>
                  <span className={`text-[9px] font-extrabold uppercase tracking-wider ${
                    currentUser.role === 'hr' ? 'text-indigo-400' : 'text-brand-400'
                  }`}>
                    {currentUser.role === 'hr' ? 'HR Recruiter' : 'Candidate'}
                  </span>
                </div>

                <button
                  onClick={onLogout}
                  className="p-1.5 text-dark-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onOpenAuth('candidate')}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-dark-900 hover:bg-dark-850 text-dark-200 border border-dark-700 transition-all flex items-center space-x-1.5"
                >
                  <User className="w-3.5 h-3.5 text-brand-400" />
                  <span>Candidate Sign In</span>
                </button>

                <button
                  onClick={() => onOpenAuth('hr')}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition-all flex items-center space-x-1.5"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Recruiter Portal</span>
                </button>
              </div>
            )}

          </div>

        </div>
      </div>
    </nav>
  );
}
