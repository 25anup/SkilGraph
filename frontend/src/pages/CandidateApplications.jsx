import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Briefcase, Building2, MapPin, Calendar, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';

export default function CandidateApplications({ setActivePage, setSelectedJobId }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchApplications = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getMyApplications();
      setApplications(data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch your applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Shortlisted':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Interview':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'Hired':
        return 'bg-teal-500/10 text-teal-400 border-teal-500/30';
      case 'Under Review':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Rejected':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      default:
        return 'bg-brand-500/10 text-brand-400 border-brand-500/30';
    }
  };

  const handleJobClick = (jobId) => {
    setSelectedJobId(jobId);
    setActivePage('job-details');
  };

  if (loading) return <LoadingState message="Fetching application statuses..." type="spinner" />;
  if (error) return <ErrorState message={error} onRetry={fetchApplications} />;

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 flex items-center justify-between border-brand-500/20">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Briefcase className="w-5 h-5 text-brand-400" />
            <h1 className="text-2xl font-black text-white">My Job Applications</h1>
          </div>
          <p className="text-xs text-dark-400">
            Track submitted applications, reviewer notes, and interview stages in real-time.
          </p>
        </div>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          title="No Applications Submitted Yet"
          message="Discover roles matching your skills graph and apply with a single click."
          actionText="Explore Recommended Jobs"
          onAction={() => setActivePage('recommended-jobs')}
        />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <div
              key={app.applicationId}
              className="glass-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-dark-800/60 hover:border-brand-500/30"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center space-x-3">
                  <h3
                    onClick={() => handleJobClick(app.jobId)}
                    className="text-base font-bold text-white hover:text-brand-400 cursor-pointer transition-colors"
                  >
                    {app.jobTitle}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${getStatusBadge(app.status)}`}>
                    {app.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-dark-400 font-medium">
                  <div className="flex items-center space-x-1">
                    <Building2 className="w-3.5 h-3.5 text-dark-500" />
                    <span className="text-dark-200 font-semibold">{app.companyName}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-dark-500" />
                    <span>{app.location}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-dark-500" />
                    <span>Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleJobClick(app.jobId)}
                className="px-4 py-2 bg-dark-850 hover:bg-dark-800 text-dark-300 hover:text-white border border-dark-700 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1 self-end sm:self-center"
              >
                <span>View Job</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
