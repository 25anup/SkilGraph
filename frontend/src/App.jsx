import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Candidates from './pages/Candidates';
import CandidateDetails from './pages/CandidateDetails';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import CandidateProfile from './pages/CandidateProfile';
import CandidateRecommendations from './pages/CandidateRecommendations';
import CandidateApplications from './pages/CandidateApplications';
import HrDashboard from './pages/HrDashboard';
import AuthModal from './components/AuthModal';
import { api, getStoredUser, setStoredUser, clearAuthToken } from './services/api';
import ErrorState from './components/ErrorState';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [activePage, setActivePage] = useState(() => {
    const user = getStoredUser();
    if (user?.role === 'candidate') return 'recommended-jobs';
    if (user?.role === 'hr') return 'hr-dashboard';
    return 'dashboard';
  });

  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [selectedJobId, setSelectedJobId] = useState(null);
  
  // Auth Modal
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authRole, setAuthRole] = useState('candidate');

  // Connection states
  const [isDbConnected, setIsDbConnected] = useState(true);
  const [connectionChecked, setConnectionChecked] = useState(false);

  // Verify backend health on start
  const verifyHealth = async () => {
    try {
      const data = await api.getHealth();
      setIsDbConnected(data.database === 'connected');
    } catch (err) {
      setIsDbConnected(false);
    } finally {
      setConnectionChecked(true);
    }
  };

  // Restore current user session from API
  const checkUserSession = async () => {
    try {
      const res = await api.getMe();
      if (res?.user) {
        setCurrentUser(res.user);
        setStoredUser(res.user);
      }
    } catch {
      // If token expired, clear
      clearAuthToken();
      setCurrentUser(null);
    }
  };

  useEffect(() => {
    verifyHealth();
    checkUserSession();
    // Poll health status every 30 seconds
    const interval = setInterval(verifyHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleOpenAuth = (role = 'candidate') => {
    setAuthRole(role);
    setIsAuthOpen(true);
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    if (user.role === 'candidate') {
      setActivePage('recommended-jobs');
    } else if (user.role === 'hr') {
      setActivePage('hr-dashboard');
    }
  };

  const handleLogout = () => {
    clearAuthToken();
    setCurrentUser(null);
    setActivePage('dashboard');
  };

  const renderActivePage = () => {
    // If the database is disconnected, show a friendly warning overlay block
    if (!isDbConnected && connectionChecked) {
      return (
        <ErrorState 
          title="Database Connection Lost" 
          message="Unable to connect to CognoDB. Please verify that CognoDB is running and environment credentials are configured."
          onRetry={verifyHealth}
        />
      );
    }

    switch (activePage) {
      case 'dashboard':
        return (
          <Dashboard 
            setActivePage={setActivePage} 
            setSelectedCandidateId={setSelectedCandidateId} 
          />
        );
      case 'candidates':
        return (
          <Candidates 
            setActivePage={setActivePage} 
            setSelectedCandidateId={setSelectedCandidateId} 
          />
        );
      case 'candidate-details':
        return (
          <CandidateDetails 
            candidateId={selectedCandidateId}
            setActivePage={setActivePage}
            setSelectedCandidateId={setSelectedCandidateId}
            setSelectedJobId={setSelectedJobId}
          />
        );
      case 'candidate-profile':
        return (
          <CandidateProfile 
            setActivePage={setActivePage}
          />
        );
      case 'recommended-jobs':
        return (
          <CandidateRecommendations 
            setActivePage={setActivePage}
            setSelectedJobId={setSelectedJobId}
          />
        );
      case 'candidate-applications':
        return (
          <CandidateApplications 
            setActivePage={setActivePage}
            setSelectedJobId={setSelectedJobId}
          />
        );
      case 'hr-dashboard':
        return (
          <HrDashboard 
            setActivePage={setActivePage}
            setSelectedCandidateId={setSelectedCandidateId}
            setSelectedJobId={setSelectedJobId}
          />
        );
      case 'jobs':
        return (
          <Jobs 
            setActivePage={setActivePage} 
            setSelectedJobId={setSelectedJobId}
            selectedCandidateId={selectedCandidateId}
          />
        );
      case 'job-details':
        return (
          <JobDetails 
            jobId={selectedJobId}
            candidateId={selectedCandidateId}
            setActivePage={setActivePage}
            setSelectedCandidateId={setSelectedCandidateId}
          />
        );
      default:
        return <Dashboard setActivePage={setActivePage} setSelectedCandidateId={setSelectedCandidateId} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-dark-950 text-dark-100">
      {/* Navigation bar */}
      <Navbar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        isDbConnected={isDbConnected}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      {/* Main Container Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderActivePage()}
      </main>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        initialRole={authRole}
      />

      {/* Footer */}
      <footer className="w-full border-t border-dark-900 bg-dark-950/40 py-6 text-center text-xs text-dark-500 font-medium">
        <p>© {new Date().getFullYear()} SkillGraph. Backed by CognoDB Graph Database & Dynamic Matching Engine.</p>
      </footer>
    </div>
  );
}
