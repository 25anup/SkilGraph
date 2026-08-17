import React from 'react';
import { GitBranch, LayoutDashboard, Users, Briefcase, Award, ShieldAlert } from 'lucide-react';

export default function Navbar({ activePage, setActivePage, isDbConnected }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'candidates', label: 'Candidates', icon: Users },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-dark-800/80 bg-dark-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo Brand */}
          <div 
            onClick={() => setActivePage('dashboard')} 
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
                WEXA AI Recommendation
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-1 sm:space-x-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id || (item.id === 'candidates' && activePage === 'candidate-details') || (item.id === 'jobs' && activePage === 'job-details');
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 active:scale-95 ${
                    isActive
                      ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                      : 'text-dark-400 hover:text-dark-200 hover:bg-dark-900/60 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Status Indicator */}
          <div className="hidden sm:flex items-center space-x-2">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isDbConnected ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isDbConnected ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
            </span>
            <span className="text-xs font-semibold tracking-wider text-dark-400 uppercase">
              {isDbConnected ? 'DB Connected' : 'DB Disconnected'}
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}
