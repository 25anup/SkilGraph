import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Candidates from './pages/Candidates';
import CandidateDetails from './pages/CandidateDetails';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import { api } from './services/api';
import ErrorState from './components/ErrorState';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [selectedJobId, setSelectedJobId] = useState(null);
  
  // Connection states
  const [isDbConnected, setIsDbConnected] = useState(true);
  const [connectionChecked, setConnectionChecked] = useState(false);

  // Check backend health on start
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

  useEffect(() => {
    verifyHealth();
    // Poll health status every 20 seconds
    const interval = setInterval(verifyHealth, 20000);
    return () => clearInterval(interval);
  }, []);

  const renderActivePage = () => {
    // If the database is disconnected, show a friendly warning overlay block
    if (!isDbConnected && connectionChecked) {
      return (
        <ErrorState 
          title="Database Connection Lost" 
          message="Unable to connect to the database. Please verify that CognoDB is running and credentials in your environment configuration are correct."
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
      />

      {/* Main Container Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderActivePage()}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-dark-900 bg-dark-950/40 py-6 text-center text-xs text-dark-500 font-medium">
        <p>© {new Date().getFullYear()} SkillGraph. Backed by CognoDB & WEXA AI recommendation engine.</p>
      </footer>
    </div>
  );
}
